// The English sample of the jewelry template: "Goldwell", a jewelry store in Los Angeles.
// Prices come from the gold rate per gram, so every amount here is written straight in US dollars (no toDollars()).
import type { Product, ResumeData } from "@rb/schema";
import { withGoldPrice } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function zarinSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`zr-${n}`);
  const png = (n: string) => sampleImage(`zr-${n}`, "png");
  const soon = (days: number) => new Date(Date.now() + days * 86400000 + 5 * 3600000).toISOString();
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  // A sample rate in dollars per gram of 18K gold; the owner types the day's rate in the panel.
  const goldRate = { rate: 95, profit: 7, tax: 10, updatedAt: new Date(Date.now() - 2 * 3600000).toISOString() };
  const cats = [
    { id: "c1", name: "Necklaces", image: img("p3a") }, { id: "c2", name: "Rings", image: img("cat-rings") }, { id: "c3", name: "Bracelets", image: img("cat-bracelets") },
    { id: "c4", name: "Earrings", image: img("cat-earrings") }, { id: "c5", name: "Charms", image: img("cat-charms") }, { id: "c6", name: "Gift ideas", image: img("cat-gifts") },
  ];
  const ring = [{ name: "Size", values: ["5", "6", "7", "8"].map((label) => ({ label })) }];
  const specs = (color: string, karat = 18) => [{ label: "Material", value: `${karat}K gold` }, { label: "Color", value: color }, { label: "Guarantee", value: "Authenticity & buy-back guarantee" }];
  const text = (what: string) => `${what}, made in 18K gold and hand-finished in our own workshop, made for everyday wear.\nEvery piece ships with an invoice, an authenticity card and a gift box. For another size or color, add a note to your order or contact us.`;
  type G = { weight: number; karat?: number; wage: number; stone?: number; saleWage?: number };
  const gold = (g: G) => ({ karat: 18, ...g });
  const raw: Product[] = [
    { id: "z1", name: "“Noor” heart earrings", categoryId: "c4", price: 0, images: [img("p1a"), img("p1b"), img("p1c"), img("p1d")], featured: true, gold: gold({ weight: 2.8, wage: 18, stone: 45, saleWage: 12 }), saleEndsAt: soon(3), description: text("These stone-set heart earrings"), specs: specs("Rose gold") },
    { id: "z2", name: "“Moon” hoop earrings", categoryId: "c4", price: 0, images: [img("p2a"), img("p2b")], featured: true, badge: "Best seller", gold: gold({ weight: 3.6, wage: 15 }), description: text("Simple hoop earrings"), specs: specs("Yellow") },
    { id: "z3", name: "Love knot necklace", categoryId: "c1", price: 0, images: [img("p3a"), img("p3b"), img("p3c")], featured: true, gold: gold({ weight: 4.2, wage: 20 }), description: text("This necklace with a knot pendant"), specs: specs("White") },
    { id: "z4", name: "Stone-set branch ring", categoryId: "c2", price: 0, images: [img("p4a"), img("p4b")], featured: true, options: ring, gold: gold({ weight: 2.1, wage: 22, stone: 120, saleWage: 15 }), saleEndsAt: soon(5), description: text("A delicate branch ring"), specs: specs("Rose gold") },
    { id: "z5", name: "“Turquoise” enamel bracelet", categoryId: "c3", price: 0, images: [img("p5a"), img("p5b")], stock: 0, gold: gold({ weight: 6.5, wage: 25, stone: 60 }), description: text("A bracelet with enamel work"), specs: specs("Yellow") },
    { id: "z6", name: "Heart charm", categoryId: "c5", price: 0, images: [img("p6a"), img("p6b")], badge: "New", gold: gold({ weight: 1.6, wage: 16 }), description: text("A small heart charm"), specs: specs("White & yellow") },
    { id: "z7", name: "Four-leaf ring", categoryId: "c2", price: 0, images: [img("p7a"), img("p7b")], options: ring, gold: gold({ weight: 3, wage: 18 }), description: text("A ring with a leaf design"), specs: specs("White") },
    { id: "z8", name: "Gold bead necklace", categoryId: "c1", price: 0, images: [img("p8a"), img("p8b")], gold: gold({ weight: 5.4, wage: 14, karat: 21 }), description: text("A snake chain necklace with a gold bead"), specs: specs("White & yellow", 21) },
    { id: "z9", name: "“Promise” solitaire ring", categoryId: "c2", price: 0, images: [img("p9a"), img("p9b")], badge: "Special", options: ring, gold: gold({ weight: 3.3, wage: 20, stone: 300, saleWage: 14 }), saleEndsAt: soon(2), description: text("A solitaire engagement ring"), specs: specs("Yellow") },
    { id: "z10", name: "Link chain necklace", categoryId: "c1", price: 0, images: [img("p10a"), img("p10b")], stock: 2, gold: gold({ weight: 7.8, wage: 12 }), description: text("A chunky link chain"), specs: specs("Rose gold") },
    { id: "z11", name: "Rose gold bangle", categoryId: "c3", price: 0, images: [img("p11a"), img("p11b")], gold: gold({ weight: 8.9, wage: 13 }), description: text("A bangle with a bead clasp"), specs: specs("Rose gold") },
    { id: "z12", name: "Wave ring", categoryId: "c2", price: 0, images: [img("p12a"), img("p12b")], badge: "Best seller", options: ring, gold: gold({ weight: 4.4, wage: 19 }), description: text("A wavy ring"), specs: specs("Yellow") },
    { id: "z13", name: "Honeycomb earrings", categoryId: "c4", price: 0, images: [img("p13a"), img("p13b")], gold: gold({ weight: 3.1, wage: 21 }), description: text("Heart earrings with a honeycomb texture"), specs: specs("Yellow") },
    { id: "z14", name: "Simple rose gold bracelet", categoryId: "c3", price: 0, images: [img("p14a"), img("p14b")], gold: gold({ weight: 3.9, wage: 15 }), description: text("A simple rose gold bracelet"), specs: specs("Rose gold") },
    { id: "z15", name: "Venetian chain necklace", categoryId: "c1", price: 0, images: [img("p15a"), img("p15b")], gold: gold({ weight: 6.1, wage: 11, karat: 21 }), description: text("A fine Venetian chain"), specs: specs("Yellow", 21) },
    { id: "z16", name: "Royal rose ring", categoryId: "c2", price: 0, images: [img("p16a"), img("p16b")], options: ring, gold: gold({ weight: 5.2, wage: 23, stone: 150 }), description: text("A rose ring with tiny stones"), specs: specs("Rose gold") },
    { id: "z17", name: "Blue stone ring", categoryId: "c6", price: 0, images: [img("p17a"), img("p17b"), img("p17c"), img("p17d")], options: ring, gold: gold({ weight: 2.6, wage: 20, stone: 210 }), description: text("A ring with a blue stone"), specs: specs("White") },
    { id: "z18", name: "“Love” charm", categoryId: "c6", price: 0, images: [img("p18a"), img("p18b")], gold: gold({ weight: 1.9, wage: 17 }), description: text("A small heart-shaped charm"), specs: specs("Yellow") },
  ];
  const products = raw.map((p) => withGoldPrice(p, goldRate));
  const post = (t: string) => `${t}\n\nChoosing gold jewelry isn't only about price and weight; skin tone, style and the occasion matter too. Yellow gold looks best with warm colors and simple outfits, and rose gold shines next to light, pastel colors.\n\nFor every day, pick light, simple pieces; for an event, one statement piece is enough. Layering necklaces of different lengths is one of this season's trends.\n\nKeep gold away from perfume, lotion and cleaning products, and wash it now and then in warm water with mild soap to keep its shine.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Goldwell", jobTitle: "Gold & jewelry", avatarUrl: "", email: "hello@example.com", phone: "+1 (213) 555-0147", location: "120 Broadway, Los Angeles, CA",
      summary: "Goldwell jewelry gallery: 18K gold jewelry with an authenticity guarantee, handmade by master jewelers.",
      links: [{ id: "zl1", type: "instagram", url: "https://instagram.com/example" }, { id: "zl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    site: {
      ...base.site,
      address: "120 Broadway, Los Angeles, CA",
      contactNote: "Mon to Sat, 10 am to 9 pm",
      contactTitle: "Contact us",
      contactText: "For custom orders, ring resizing or any question, leave a message or visit the store; we reply the same day.",
      mapUrl: "https://www.openstreetmap.org/?mlat=34.0505&mlon=-118.2490#map=16/34.0505/-118.2490",
      styleTitle: "Hello, we're Goldwell\nsince 1998",
      styleText: "Since 1998 we've chosen gold and jewelry with care and made it by hand. Every Goldwell piece comes with an invoice, an authenticity guarantee and a buy-back option.",
      accentImage: img("since"), signatureImage: png("signature"), heroImage: img("about-1"), aboutImage: img("about-2"),
      aboutTitle: "About the Goldwell gallery",
      aboutText: "In our small workshop, we make every piece ourselves, from design to final polish. We buy gold only from trusted sources and test the karat of every piece before we sell it.\n\nToday Goldwell has a store and an online shop and ships nationwide, but just like on day one, we prepare every order with the same care.",
      gallery: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `zi${n}`, title: "Goldwell on Instagram", image: img(`ig${n}`) })),
      testimonials: [
        { id: "zt1", name: "Mary Adams", text: "Great craftsmanship and design; I wear my ring every day and it still shines like the first day.", image: img("about-quote"), rating: 5 },
        { id: "zt2", name: "Sarah Klein", text: "Each piece's price breakdown is clear and the gift box was really elegant. I'll definitely buy again.", image: img("edit-2"), rating: 5 },
      ],
      clients: [
        { id: "zm1", name: "Nick Brooks", text: "Founder & designer", image: img("team-1") }, { id: "zm2", name: "Kiana Miles", text: "Sales manager", image: img("team-2") },
        { id: "zm3", name: "Aaron Dale", text: "Master jeweler", image: img("team-3") }, { id: "zm4", name: "Paul Moran", text: "Product manager", image: img("team-4") },
      ],
      shop: {
        categories: cats,
        products,
        goldRate,
        announcements: ["Fall sale: up to 40% off making charges on selected pieces"],
        heroImage: img("shop-top"), newImage: img("mega"),
        heroKicker: "Jewelry chosen with care and made with love.",
        heroTitle: "Designed in Los Angeles, handmade by master jewelers",
        banners: [
          { id: "zb1", kicker: "Necklaces &", title: "Delicate jewelry", text: "The new fall collection for every day", image: img("hero-1") },
          { id: "zb2", kicker: "Just in", title: "Everyday rings", image: img("hero-2") },
          { id: "zb3", kicker: "Bracelets &", title: "Lovely charms", image: img("hero-3") },
          { id: "zb4", kicker: "See earrings", title: "Everyday earrings", text: "The newest designs for every day of the week.", image: img("edit-3") },
          { id: "zb5", kicker: "See charms", title: "Delicate charms", text: "A subtle sparkle next to simple necklaces.", image: img("edit-1") },
          { id: "zb6", kicker: "See gifts", title: "Gift ideas", text: "Timeless design for special moments.", image: img("edit-2") },
        ],
        showcaseTitle: "Our categories", showcaseText: "Our story",
        newTitle: "New collection", newText: "See the newest designs from the Goldwell workshop.",
        discountTitle: "Making charge sale",
        bestTitle: "Visit our store", bestText: "The Goldwell team",
        lookTitle: "Handmade",
        lookText: "Every piece is made by hand in our own workshop; from melting the gold to the final polish, each step is done by experienced jewelers.",
        lookImage: img("craft-1"), trendImage: img("craft-2"),
        promoTitle: "Why Goldwell?",
        promoText: "Since 1998 we've sold gold with guaranteed karat, fair making charges and a clear price breakdown. Every piece has an invoice and a guarantee card, and we buy it back at the day's rate whenever you like.",
        discoverTitle: "We started with a small workshop downtown, believing gold should be both beautiful and clearly priced.",
        discoverImage: img("about-mission"),
        newsletterTitle: "Join and get 10% off making charges",
        newsletterText: "Hear first about new collections, sales and gold rate changes.",
        stats: [
          { id: "zs1", value: "", label: "Our mission", text: "Quality gold jewelry with clear, fair prices, so buying gold is simple and safe for everyone." },
          { id: "zs2", value: "", label: "Our vision", text: "That every Goldwell piece lasts for years and is passed down the generations." },
        ],
        perks: [
          { id: "zk1", title: "Insured shipping", text: "Free insured shipping on orders over $2,000." },
          { id: "zk2", title: "Authenticity guarantee", text: "An invoice and a guarantee card for every piece." },
          { id: "zk3", title: "Safe payment", text: "Pay after we confirm your order by phone." },
          { id: "zk4", title: "7-day exchange", text: "Change the size or style within seven days of delivery." },
        ],
        trustLogos: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `zr${n}`, image: png(`brand-${n}`), title: "Partner brand" })),
        coupons: [
          { id: "zq1", code: "GOLD10", percent: 10, maxDiscount: 150, active: true },
          { id: "zq2", code: "GIFT", amount: 40, minTotal: 1500, categoryIds: ["c6"], active: true },
        ],
        faqTitle: "Frequently asked questions",
        faq: [
          { id: "zf1", q: "How are prices calculated?", a: "Each piece's price is its weight × the day's gold rate, plus the making charge, the seller margin and sales tax (on the charge and margin only). The breakdown is on every product page." },
          { id: "zf2", q: "Do you buy back?", a: "Yes, every Goldwell piece is bought back at the day's rate with its invoice." },
          { id: "zf3", q: "How do I choose my ring size?", a: "Pick the size on the product page; if you're not sure, we'll change it free within 7 days of delivery." },
        ],
        pages: [
          { id: "zp1", slug: "returns", title: "Shipping & returns", text: "Orders ship insured after we confirm by phone.\n\nWithin 7 days of delivery, we exchange an unused piece with its invoice." },
          { id: "zp2", slug: "terms", title: "Terms & conditions", text: "Each order's final price uses the gold rate on the day it's confirmed and is told to you before payment." },
        ],
        posts: [
          { id: "zw1", title: "A guide to gold gifts", image: img("post1"), date: ago(3), author: "The Goldwell team", category: "Gifts", excerpt: "What to buy for a birthday, an anniversary or an engagement? A few simple tips for choosing a gold gift.", text: post("What to buy for a birthday, an anniversary or an engagement?") },
          { id: "zw2", title: "How many rings to stack?", image: img("post2"), date: ago(10), author: "The Goldwell team", category: "Style", text: post("Stacking rings, done right, is this year's most charming trend.") },
          { id: "zw3", title: "Yellow gold or rose gold?", image: img("post3"), date: ago(18), author: "The Goldwell team", category: "Guides", text: post("The difference between yellow, white and rose gold isn't only the color.") },
          { id: "zw4", title: "Caring for gold jewelry", image: img("post4"), date: ago(30), author: "The Goldwell team", category: "Guides", text: post("Gold lasts, but its shine depends on the right care.") },
        ],
        shippingFee: 15,
        freeShippingFrom: 2000,
        paymentNote: "Payment is by bank transfer for now: after you order, we call you to confirm the day's rate and arrange shipping.",
        orderNote: "Your order is in. We'll call you soon to confirm the price at today's rate and arrange shipping.",
      },
    },
  };
}
