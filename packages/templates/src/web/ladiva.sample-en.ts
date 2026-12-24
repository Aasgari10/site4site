// The English sample of the beauty salon template: "La Diva", a salon in Los Angeles.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function ladivaSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`ld-${n}`);
  const item = (id: string, categoryId: string, name: string, usd: number): Product => ({ id, name, categoryId, price: $(usd), images: [] });
  const polish = (id: string, code: string, usd: number, extra: Partial<Product> = {}): Product => ({
    id, name: `Gel-effect polish ${code}`, categoryId: "pl", price: $(usd), images: [img(`polish-${code}`)],
    description: "Long-lasting polish with a gel shine, no UV lamp needed.\nApply two coats and finish with a top coat; it stays chip-free for up to ten days.", ...extra,
  });
  const products: Product[] = [
    item("h1", "hs", "Cut & style", 55), item("h2", "hs", "Blow-dry", 35), item("h3", "hs", "Updo", 120), item("h4", "hs", "Keratin treatment", 250), item("h5", "hs", "Hair mask & care", 45),
    item("c1", "hc", "Root color", 70), item("c2", "hc", "Full color", 120), item("c3", "hc", "Highlights & balayage", 220), item("c4", "hc", "Ombré", 190),
    item("n1", "nl", "La Diva signature manicure", 35), item("n2", "nl", "Organic manicure", 40), item("n3", "nl", "Gel manicure", 45), item("n4", "nl", "Nail extensions", 75), item("n5", "nl", "Spa manicure & massage", 60),
    item("m1", "mk", "Day makeup", 70), item("m2", "mk", "Evening makeup", 150), item("m3", "mk", "Bridal makeup & hair", 650),
    item("b1", "br", "Brow shaping", 22), item("b2", "br", "Lash lift", 65), item("b3", "br", "Lash extensions", 110),
    item("e1", "mn", "Men's haircut", 30), item("e2", "mn", "Beard trim", 18), item("e3", "mn", "Men's manicure", 28),
    polish("pl1", "165", 15, { salePrice: $(11) }), polish("pl2", "570", 15, { salePrice: $(13) }), polish("pl3", "680", 15, { stock: 0 }),
    polish("pl4", "768", 15), polish("pl5", "782", 15), polish("pl6", "883", 15),
  ];
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "La Diva", jobTitle: "Beauty salon", avatarUrl: "", email: "hello@example.com", phone: "+1 (310) 555-0164", summary: "",
      links: [{ id: "sl1", type: "instagram", url: "https://instagram.com/example" }, { id: "sl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    site: {
      ...base.site,
      tagline: "We're here for you, just as you trust us with your beauty. Let's turn the look you have in mind into reality, together.",
      aboutCaption: "A space for you",
      aboutTitle: "Beauty care made *just* for you",
      aboutText: "Let's start a journey toward calm and confidence. You deserve to feel and look your best, and we're here with a full range of services, from hair care to nails and makeup.\nWe made this space with you in mind, calm and welcoming; the time you spend here is time to rest.",
      aboutImage: img("i2"),
      styleTitle: "Nothing lifts your mood like a fresh *manicure*",
      styleText: "Our team is made of stylists and specialists with years of experience who keep training every year.\nWe only use trusted, organic and safe products, and every tool is sterilised after each client, because your health comes first.",
      contactTitle: "We only use quality products you can *trust*",
      bandText: "You won't find a better beauty salon in town.",
      clients: Array.from({ length: 10 }, (_, k) => ({ id: `lg${k + 1}`, name: `Magazine ${k + 1}`, image: sampleImage(`ld-logo${k + 1}`, "png") })),
      contactText: "We're here for you, just as you trust us with your beauty. Let's turn the look you have in mind into reality, together.",
      heroImage: img("hero2"), accentImage: img("p4"), signatureImage: img("s6"),
      address: "245 Sunset Boulevard, Los Angeles, CA",
      contactNote: "Mon to Sat: 9 am to 8 pm\nSunday: closed",
      mapUrl: "https://www.openstreetmap.org/?mlat=34.0980&mlon=-118.3260",
      gallery: [
        { id: "g1", title: "Hair color", image: img("g1") }, { id: "g2", title: "Nail art", image: img("g2") }, { id: "g3", title: "Hair styling", image: img("g3") },
        { id: "g4", title: "Makeup", image: img("g4") }, { id: "g5", title: "Nail extensions", image: img("g5") }, { id: "g6", title: "Updo by Sarah", image: img("p1") },
        { id: "g7", title: "Color by Nina", image: img("p2") },
        ...["i1", "i2", "i3", "i4", "i5", "i6"].map((n) => ({ id: n, title: "", image: img(n) })),
      ],
      testimonials: [
        { id: "t1", name: "Sienna L.", image: img("av1"), text: "I love this salon! Their luxury pedicure is amazing; the polish lasted almost six weeks and still shines." },
        { id: "t2", name: "Amelia R.", image: img("av2"), text: "Found it by chance and so glad I came. Warm people and top-quality work; I'm picky about nail shape and left happy." },
        { id: "t3", name: "Megan K.", image: img("av3"), text: "I'd give a hundred stars if I could! Spotless hygiene, and my gel nails stayed perfect for three weeks." },
        { id: "t4", name: "Hannah J.", image: img("av1"), text: "A beautiful, calm salon. My highlights came out exactly as I wanted." },
        { id: "t5", name: "Natalie M.", image: img("av2"), text: "I had my wedding makeup done here; it stayed perfect all night and everyone loved the photos." },
      ],
      shop: {
        heroTitle: "Your beauty,\n*from* head to toe",
        heroText: "A full range of services so your hair, nails, makeup, brows and lashes look flawless.",
        heroImage: img("hero1"),
        newTitle: "A range of quality *beauty* services",
        bestTitle: "Price guide",
        promoTitle: "All-in-one beauty *packages*",
        promoText: "We made this space with you in mind. With our packages, leave your hair, nails and skin to us in one day, and just relax.",
        newImage: img("home5"),
        discoverTitle: "Rated 4.8 from over 1,000 reviews",
        bandItems: ["Organic", "Non-toxic", "Eco-friendly"],
        slides: [{ id: "vd1", title: "Salon video", image: img("wide"), text: "" }],
        bestText: "Fixed, clear prices for all our beauty services",
        discountTitle: "Your beauty is our *priority*",
        showcaseTitle: "*Professional* products",
        showcaseText: "Buy your favorite products from our online shop.",
        lookImage: img("home6"), discoverImage: img("s4"), trendImage: img("p3"),
        stats: [
          { id: "st1", value: "5,000+", label: "happy clients a year", text: "Our specialists make sure you look and feel great, whatever service you choose." },
          { id: "st2", value: "1,325", label: "unique nail designs", text: "We can do any design you love, or create a new one just for you." },
        ],
        banners: [
          { id: "bn1", image: img("salon"), title: "Our locations", kicker: "Plan a visit" },
          { id: "bn2", image: img("gift"), title: "Gift cards & products", kicker: "Shop online" },
        ],
        perks: [
          { id: "pk1", title: "Sunset Boulevard", text: "245 Sunset Boulevard, Los Angeles · Mon to Sat, 9 am to 8 pm", image: img("salon") },
          { id: "pk2", title: "Santa Monica", text: "1120 Ocean Avenue, Santa Monica · Every day, 10 am to 9 pm", image: img("s5") },
        ],
        categories: [
          { id: "hs", name: "Hair styling", image: img("s1"), text: "From classic cuts to modern styles, our stylists suggest the best look for your face shape, hair type and lifestyle.\nIn a short consultation we talk about the look you have in mind, so the result is exactly what you want." },
          { id: "hc", name: "Hair color", image: img("s6"), text: "Color, highlights and balayage with ammonia-free colors that are gentler on your hair, plus after-color care so it lasts longer." },
          { id: "nl", name: "Nails", image: img("s3"), text: "Manicures, pedicures, gel and extensions with sterile tools and organic products, from simple to the most artistic designs." },
          { id: "mk", name: "Makeup", image: img("s4"), text: "Day, evening and bridal makeup with trusted, long-lasting products, matched to your skin tone and the occasion." },
          { id: "br", name: "Brows & lashes", image: img("s2"), text: "Brow shaping, lash lifts and extensions for a striking look, all by our brow and lash specialists." },
          { id: "mn", name: "Men's services", image: img("s5"), text: "Haircuts, beard trims and skin and nail care for men, in a calm, separate space." },
          { id: "pl", name: "Nail polish", image: "", sell: true },
        ],
        products,
        // Monday to Saturday, 9 to 20, one-hour appointments, three stylists at a time.
        schedule: { days: [1, 2, 3, 4, 5, 6], start: "09:00", end: "20:00", slot: 60, capacity: 3, ahead: 30, closed: [] },
        faq: [
          { id: "f1", q: "How long do gel nails last?", a: "Usually two to three weeks, depending on nail growth and care at home." },
          { id: "f2", q: "How can I pay?", a: "By card at the salon, and with a deposit for large bookings." },
          { id: "f3", q: "What if a nail breaks?", a: "Within a week of your appointment, fixing one nail is free; just book a visit." },
          { id: "f4", q: "Do you sell gift cards?", a: "Yes, at the salon or from our online shop." },
          { id: "f5", q: "How do I book?", a: "Fill in the form on the Book now page, or call the salon." },
        ],
        posts: [
          { id: "p1", title: "How to prepare for a hair color appointment", image: img("blog1"), date: "2026-10-20", category: "Tips & tricks", author: "The La Diva team", text: "A few simple steps make your color turn out much better. Don't wash your hair for two days before, so your scalp's natural oils protect it.\nBring a photo of the color you love and be honest about past colors; it helps your stylist choose the best formula.\nAfterwards, wait 48 hours before washing and use a shampoo for colored hair." },
          { id: "p2", title: "Six reasons for a regular salon manicure", image: img("blog2"), date: "2026-10-02", category: "News", author: "The La Diva team", text: "A manicure isn't only about looks; it also takes care of your nails and skin. At the salon, cuticles are tidied with sterile tools and nails get the right shape.\nA hand massage helps circulation, and half an hour of calm is the best gift to yourself." },
          { id: "p3", title: "Lash extensions: pros and cons", image: img("g4"), date: "2026-09-14", category: "Beauty", author: "The La Diva team", text: "Lash extensions save you time in the morning and make your eyes stand out without mascara, but they need a refill every three to four weeks.\nIf your eyes are sensitive, talk to our specialist first." },
        ],
        shippingFee: $(5),
        freeShippingFrom: $(60),
        coupons: [{ id: "cp1", code: "DIVA10", percent: 10, maxDiscount: $(6), active: true }],
        paymentNote: "Pay on delivery, or by bank transfer after we call you.",
        orderNote: "Your order is in. We'll call you soon to arrange delivery.",
      },
    },
  };
}
