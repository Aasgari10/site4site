// The English sample of the flower shop template: "Petalhouse", a florist in Portland.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function golsaraSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`gs-${n}`);
  const d = "Picked fresh from the flower market on the day you order and wrapped with care. If you have a colour or a flower in mind, add it to your order notes.";
  const care = [
    { label: "Vase life", value: "5 to 7 days" },
    { label: "Care", value: "Away from direct sun and heaters" },
    { label: "Water", value: "Change every two days" },
  ];
  const soon = (days: number) => new Date(Date.now() + days * 86400000 + 4 * 3600000).toISOString();
  const p = (id: string, name: string, categoryId: string, usd: number, pic: string, extra: Partial<Product> = {}): Product => ({ id, name, categoryId, price: $(usd), images: [img(pic)], description: d, specs: care, ...extra });
  const products: Product[] = [
    p("g1", "Peach Tulip Bouquet", "c4", 33, "p1", { salePrice: $(26), saleEndsAt: soon(2), badge: "Sale", featured: true }),
    p("g2", "Simple Spring Bouquet", "c5", 29, "p2", { featured: true }),
    p("g3", "Red Rose Box", "c2", 47, "p3", { featured: true }),
    p("g4", "Soft Pink Bouquet", "c5", 53, "p4", { salePrice: $(42), saleEndsAt: soon(4), badge: "Sale", featured: true }),
    p("g5", "White Rose Box", "c2", 58, "p5"),
    p("g6", "Purple Tulip Bouquet", "c4", 38, "p6"),
    p("g7", "Small Pink Rose Box", "c2", 32, "p7"),
    p("g8", "“Sweetheart” Rose Bouquet", "c3", 40, "p8"),
  ];
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Petalhouse",
      jobTitle: "Florist since 2001",
      email: "hello@example.com",
      phone: "+1 (503) 555-0142",
      location: "120 Maple Avenue, Portland, OR",
      summary: "Flowers make people happier. Fresh bouquets and flower boxes with same-day delivery across Portland.",
      links: [
        { id: "gl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "gl2", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      address: "120 Maple Avenue, Portland, OR",
      contactNote: "Every day, 8 am to 9 pm",
      contactTitle: "Get in touch",
      contactText: "For special orders, event flowers or any question, leave us a message. We answer the same day.",
      mapUrl: "https://www.openstreetmap.org/?mlat=45.52310&mlon=-122.67650#map=16/45.52310/-122.67650",
      styleTitle: "Your everyday florist",
      styleText: "Making beautiful things since 2001",
      heroImage: img("bride"),
      accentImage: img("front"),
      aboutTitle: "By your side for every kind of flower arranging",
      aboutText: "We sometimes forget the beautiful things around us: flowers, trees, birds and clouds. We started Petalhouse to bring you the best flowers and gifts, with warm and quick service.",
      aboutImage: img("shop"),
      signatureImage: img("shelf2"),
      gallery: [
        { id: "ga1", title: "Fresh flowers every day", image: img("gal1"), description: "Every morning we bring flowers fresh from the market, so your bouquet stays lovely for days." },
        { id: "ga2", title: "Arranged with taste", image: img("gal2"), description: "Each bouquet is made by hand, for your taste and your occasion." },
        { id: "ga3", title: "Fresh, special mixes", image: img("gal3"), description: "Seasonal mixes in soft colours, for gifts people remember." },
      ],
      shop: {
        categories: [
          { id: "c1", name: "Bouquets", image: "" },
          { id: "c2", name: "Flower boxes", image: "" },
          { id: "c3", name: "Roses", image: "" },
          { id: "c4", name: "Tulips", image: "" },
          { id: "c5", name: "Mixed flowers", image: "" },
        ],
        products,
        heroKicker: "Made with love",
        slides: [
          { id: "h1", title: "When words are not enough", text: "Ready-made and custom bouquets", image: img("hero") },
          { id: "h2", title: "Fresh flowers, same day", text: "Delivered in under three hours in Portland", image: img("gal3") },
        ],
        newTitle: "Bring the freshness of spring home",
        newText: "We sometimes forget the beautiful things around us: flowers, trees and clouds. Because we see them every day, we look at them less.",
        newImage: img("shelf1"),
        discoverTitle: "Flower arranging with\nskill, love, heart\nand soul",
        discoverImage: img("lily"),
        promoTitle: "Quality, guaranteed",
        promoText: "From picking the flowers to delivery, we take care at every step.",
        lookTitle: "Looking for something special? Call us",
        lookText: "Event flowers, gift boxes, dried and faux flowers and treat baskets: whatever you need, made with quality and warm service.",
        lookImage: img("story"),
        trendImage: img("vase"),
        showcaseTitle: "Got a question? Talk to us",
        showcaseText: "Write us a message and we will answer the same day, during opening hours.",
        bestTitle: "Let's talk",
        discountTitle: "Flower sale",
        perks: [
          { id: "k1", title: "Freshness promise", text: "If the flowers are not fresh, we replace them for free." },
          { id: "k2", title: "Quality", text: "The best flowers of the market, neatly wrapped." },
          { id: "k3", title: "Experience", text: "Over twenty years of flower arranging." },
          { id: "k4", title: "Professional", text: "Event flowers and corporate orders." },
        ],
        coupons: [
          { id: "q1", code: "PETAL10", percent: 10, maxDiscount: $(6), active: true },
          { id: "q2", code: "ROSE", amount: $(3), minTotal: $(30), categoryIds: ["c3", "c2"], active: true },
        ],
        faqTitle: "Frequently asked questions",
        faq: [
          { id: "f1", q: "How long do the flowers last?", a: "Most bouquets stay fresh for 5 to 7 days with the right care." },
          { id: "f2", q: "Do you deliver the same day?", a: "Yes. Orders placed by 6 pm are delivered the same day in Portland." },
          { id: "f3", q: "Can I add a message card?", a: "Yes, write the card's text in your order notes. It's free." },
        ],
        pages: [
          { id: "pg1", slug: "terms", title: "Terms & conditions", text: "Orders are prepared after we confirm them by phone. If a chosen flower is not available, we replace it with a similar one after checking with you." },
        ],
        shippingFee: $(2),
        freeShippingFrom: $(50),
        paymentNote: "Payment is by bank transfer for now: after you place your order, we call you with the details.",
        orderNote: "Your order is in. We will call you soon to set the delivery time.",
      },
    },
  };
}
