// The English sample of the psychologist's practice template: Dr. Sarah Mitchell, a clinical psychologist in Boston.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function therapySampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`cb-${n}`);
  const plan = (id: string, name: string, usd: number, badge?: string): Product => ({ id, name, price: $(usd), images: [], badge, description: "Individual therapy\nCouples & marriage counseling\nTeen counseling" });
  const edu = (id: string, institution: string, field: string, degree: string, year: string) => ({ id, institution, field, degree, period: { start: `${year}-01`, end: `${year}-06`, current: false }, highlights: [] });
  const post = (id: string, title: string, image: string, date: string, category: string) => ({
    id, title, image: img(image), date, category, author: "Dr. Mitchell",
    text: "Real health isn't possible without inner calm. Many of us look after our bodies for years but ignore our feelings, while stress slowly affects our sleep, focus and even our immune system.\nIn this post we go through a few simple, science-based ways to notice your feelings, cope with everyday stress and build calming habits.\nIf the pressure feels like more than you can handle, talking to a professional can be the first step to feeling better.",
  });
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Dr. Sarah Mitchell", jobTitle: "Clinical & family psychologist", avatarUrl: "", email: "hello@example.com", phone: "+1 (617) 555-0138", summary: "",
      links: [{ id: "sl1", type: "instagram", url: "https://instagram.com/example" }, { id: "sl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    education: [
      edu("e1", "Harvard Medical School", "Postgraduate training", "Certificate", "2019"),
      edu("e2", "Boston University", "Clinical psychology", "Master's degree", "2018"),
      edu("e3", "Tufts University", "Psychology", "Bachelor's degree", "2017"),
    ],
    site: {
      ...base.site,
      aboutCaption: "A clinical psychologist with years of experience in individual and family therapy",
      aboutText: "I'm a licensed clinical psychologist offering individual sessions for adults and couples in my private practice.\nI specialise in anxiety, depression and relationship issues, and I'm with you in every session as you move, step by step, toward more calm and self-understanding.",
      aboutImage: img("about1"), heroImage: img("about2"), accentImage: img("cta"), signatureImage: sampleImage("cb-icon", "png"),
      contactTitle: "Want to book a session or have a question?",
      contactNote: "Mon to Fri: 9 am to 5 pm\nSat & Sun: closed",
      address: "12 Beacon Street, Boston, MA",
      mapUrl: "https://www.openstreetmap.org/?mlat=42.3580&mlon=-71.0620",
      gallery: [],
      shop: {
        slides: [
          { id: "s1", text: "Not all of us can do great things, but", title: "we can do small things with great love", image: img("hero1") },
          { id: "s2", text: "Every small step is a new beginning", title: "Start finding calm from within", image: img("hero2") },
          { id: "s3", text: "I'm here with you", title: "Together we'll find the way to feel better", image: img("hero3") },
        ],
        newTitle: "My new books",
        newText: "A collection of inspiring stories and experiences drawn from case work and research",
        newImage: sampleImage("cb-book", "png"),
        perks: [
          { id: "f1", title: "Book of the year", text: "Children with special needs and how they adapt to the world; read the story of a small miracle." },
          { id: "f2", title: "Pills & therapies", text: "Unstable emotional states and the most effective ways to cope with them through therapy." },
          { id: "f3", title: "Your inner life", text: "Life transitions and chronic illness, social and inner identity, and personal beliefs." },
          { id: "f4", title: "Analytic therapy", text: "Working with clients to understand behaviour patterns and build new ones." },
        ],
        events: [
          { id: "v1", title: "Online conference on psychology and cognitive disorders", image: img("ev1"), start: "2026-12-10", end: "2027-01-20", price: $(120) },
          { id: "v2", title: "17th international conference on the psychology of language", image: img("ev2"), start: "2026-12-22", end: "2027-02-01", price: $(90) },
        ],
        products: [plan("p1", "Single session", 120), plan("p2", "Weekly", 300, "20% off"), plan("p3", "Monthly", 720)],
        promoTitle: "Get my new book",
        promoText: "Special offer: a free book for clients and newsletter subscribers",
        lookImage: img("band"), discoverImage: img("top"),
        categories: [
          { id: "h1", name: "Stress management", image: img("help1"), text: "Danger, threats, bad news or illness: many things can trigger stress." },
          { id: "h2", name: "Relationships & marriage", image: img("help2"), text: "Love for each other makes everyday disagreements easier to solve." },
          { id: "h3", name: "Self-esteem", image: img("help3"), text: "The most common and harmful sign of low self-esteem is negative self-talk." },
          { id: "h4", name: "Psychodynamic therapy", image: img("help4"), text: "Theory built on family relationships and careful assessment." },
        ],
        schedule: { days: [1, 2, 3, 4, 5], start: "09:00", end: "17:00", slot: 60, capacity: 1, ahead: 30, closed: [], breakStart: "13:00", breakEnd: "14:00" },
        posts: [
          post("b1", "Real health isn't possible without inner calm", "post1", "2026-10-02", "Cognitive psychology"),
          post("b2", "Finding calm in uncertain times", "post2", "2026-09-21", "Family therapy"),
          post("b3", "CBT for insomnia", "post3", "2026-09-10", "Cognitive psychology"),
          post("b4", "Family therapy and marriage counseling", "post4", "2026-08-28", "Family therapy"),
          post("b5", "Coping with severe trauma", "post5", "2026-08-15", "Psychotherapy"),
          post("b6", "Six key rules of parenting", "post6", "2026-08-01", "Family therapy"),
          post("b7", "Ten myths about optimism and pessimism", "post7", "2026-07-20", "Cognitive psychology"),
          post("b8", "Why a celebrity isn't a good role model", "post8", "2026-07-08", "Psychotherapy"),
        ],
        faq: [],
      },
    },
  };
}
