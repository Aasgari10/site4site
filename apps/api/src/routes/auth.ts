import { Router } from "express";
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { prisma } from "../db";
import { env } from "../env";
import { HttpError, asyncHandler, parseBody } from "../lib/http";
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_MS,
  OTP_TTL_MS,
  generateOtp,
  hashOtp,
  verifyOtpHash,
} from "../lib/otp";
import { normalizeIranPhone, toLatinDigits } from "../lib/phone";
import { SESSION_COOKIE, SESSION_TTL_MS, createSessionToken } from "../lib/session";
import { sendOtpSms } from "../lib/sms";
import { currentUserId, requireAuth } from "../middleware/auth";

export const authRouter = Router();

const phoneBody = z.object({ phone: z.string().max(30) });
const verifyBody = z.object({ phone: z.string().max(30), code: z.string().max(10) });

function requirePhone(raw: string): string {
  const phone = normalizeIranPhone(raw);
  if (!phone) throw new HttpError(400, "INVALID_PHONE", "شماره موبایل معتبر نیست");
  return phone;
}

const publicUser = (u: { id: string; phone: string; name: string | null; email: string | null; role: string }) => ({
  id: u.id,
  phone: u.phone,
  name: u.name,
  email: u.email,
  role: u.role,
});

/** POST /api/auth/request-otp  { phone } — sends a login code. */
authRouter.post(
  "/request-otp",
  asyncHandler(async (req, res) => {
    const phone = requirePhone(parseBody(phoneBody, req.body).phone);

    // Rate limit: one code per OTP_RESEND_MS per phone.
    const last = await prisma.otpCode.findFirst({
      where: { phone },
      orderBy: { createdAt: "desc" },
    });
    if (last) {
      const waitMs = last.createdAt.getTime() + OTP_RESEND_MS - Date.now();
      if (waitMs > 0) {
        throw new HttpError(429, "OTP_TOO_SOON", "کمی صبر کنید و دوباره امتحان کنید", {
          retryAfterSeconds: Math.ceil(waitMs / 1000),
        });
      }
    }

    const code = generateOtp();
    await prisma.otpCode.create({
      data: {
        phone,
        codeHash: hashOtp(phone, code, env.sessionSecret),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
    });
    await sendOtpSms(phone, code);

    res.json({
      ok: true,
      expiresInSeconds: OTP_TTL_MS / 1000,
      ...(env.otpDevEcho ? { devCode: code } : {}), // development only
    });
  })
);

/** POST /api/auth/verify-otp  { phone, code } — signs in (creating the user on first login) and sets the session cookie. */
authRouter.post(
  "/verify-otp",
  asyncHandler(async (req, res) => {
    const body = parseBody(verifyBody, req.body);
    const phone = requirePhone(body.phone);
    const code = toLatinDigits(body.code.trim()); // accept codes typed with a right-to-left keyboard

    const otp = await prisma.otpCode.findFirst({
      where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!otp) throw new HttpError(400, "OTP_EXPIRED", "کد منقضی شده؛ دوباره درخواست دهید");
    if (otp.attempts >= OTP_MAX_ATTEMPTS) {
      throw new HttpError(429, "OTP_LOCKED", "تلاش‌های زیادی انجام شد؛ کد جدید درخواست دهید");
    }

    if (!verifyOtpHash(phone, code, otp.codeHash, env.sessionSecret)) {
      await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
      throw new HttpError(400, "OTP_WRONG", "کد اشتباه است");
    }

    await prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });

    const user = await prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });

    signIn(res, user.id);
    res.json({ user: publicUser(user) });
  })
);

/** Starts a session for the user: the httpOnly cookie the API reads on every request. */
function signIn(res: import("express").Response, userId: string) {
  res.cookie(SESSION_COOKIE, createSessionToken(userId, env.sessionSecret), {
    httpOnly: true, // not readable from page scripts
    sameSite: "lax",
    secure: env.secureCookies, // HTTPS only once the site is on HTTPS
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
}

/** GET /api/auth/options — how the login page signs people in. */
authRouter.get("/options", (_req, res) => {
  res.json({ withoutCode: env.loginWithoutCode });
});

/** Equal-time comparison, so the answer time says nothing about how much of a password was right. */
function samePassword(given: string, expected: string): boolean {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

// Wrong admin passwords per phone: after ADMIN_TRIES within ADMIN_WINDOW_MS, wait. Kept in memory (one API process).
const ADMIN_TRIES = 5;
const ADMIN_WINDOW_MS = 15 * 60 * 1000;
const adminFails = new Map<string, { count: number; since: number }>();

const loginBody = z.object({ phone: z.string().max(30), password: z.string().max(200).optional() });

/**
 * POST /api/auth/login  { phone, password? } — while LOGIN_WITHOUT_CODE is on: signs in with the phone number
 * alone, creating the user on first login. An admin account also needs ADMIN_PASSWORD.
 */
authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    if (!env.loginWithoutCode) throw new HttpError(404, "NOT_FOUND", "ورود با کد پیامکی انجام می‌شود");
    const body = parseBody(loginBody, req.body);
    const phone = requirePhone(body.phone);
    const existing = await prisma.user.findUnique({ where: { phone } });

    if (existing?.role === "ADMIN") {
      if (!env.adminPassword) throw new HttpError(403, "ADMIN_LOCKED", "ورود مدیر بسته است: رمز مدیر روی سرور تنظیم نشده");
      const fails = adminFails.get(phone);
      if (fails && Date.now() - fails.since > ADMIN_WINDOW_MS) adminFails.delete(phone);
      if ((adminFails.get(phone)?.count ?? 0) >= ADMIN_TRIES) {
        throw new HttpError(429, "ADMIN_WAIT", "تلاش‌های زیادی انجام شد؛ ۱۵ دقیقه‌ی دیگر امتحان کنید");
      }
      if (!body.password) throw new HttpError(401, "PASSWORD_REQUIRED", "رمز مدیر را وارد کنید");
      if (!samePassword(body.password, env.adminPassword)) {
        const f = adminFails.get(phone) ?? { count: 0, since: Date.now() };
        adminFails.set(phone, { count: f.count + 1, since: f.since });
        throw new HttpError(401, "PASSWORD_WRONG", "رمز اشتباه است");
      }
      adminFails.delete(phone);
    }

    const user = existing ?? (await prisma.user.create({ data: { phone } }));
    signIn(res, user.id);
    res.json({ user: publicUser(user) });
  })
);

/** POST /api/auth/logout */
authRouter.post("/logout", (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
});

/** GET /api/auth/me — current user. */
authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: currentUserId(req) } });
    if (!user) throw new HttpError(401, "UNAUTHORIZED", "کاربر پیدا نشد");
    res.json({ user: publicUser(user) });
  })
);

const profileBody = z.object({
  // First and last name, both required once given: at least two words of two letters or more.
  name: z
    .string()
    .trim()
    .max(80)
    .refine((v) => v.split(/\s+/).filter((w) => w.length >= 2).length >= 2, "نام و نام خانوادگی را کامل بنویسید")
    .optional(),
  email: z.union([z.string().trim().email("ایمیل درست نیست").max(120), z.literal("")]).optional(),
});

/** PATCH /api/auth/me { name?, email? } — the user's own details (the phone is the login and stays). */
authRouter.patch(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = parseBody(profileBody, req.body);
    const user = await prisma.user.update({
      where: { id: currentUserId(req) },
      data: {
        ...(body.name !== undefined ? { name: body.name.replace(/\s+/g, " ") } : {}),
        ...(body.email !== undefined ? { email: body.email || null } : {}),
      },
    });
    res.json({ user: publicUser(user) });
  })
);
