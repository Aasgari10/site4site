// English sample for the home-appliance shop template ("Nestora"): its own names and wording.
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function homemartSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`hm-${n}`);
  const soon = (days: number) => new Date(Date.now() + days * 86400000 + 5 * 3600000).toISOString();
  const p = (id: string, name: string, categoryId: string, price: number, stock: number, pics: string[], description: string, extra: Partial<Product> = {}): Product => ({ id, name, categoryId, price, stock, images: pics.map(img), description, ...extra });
  const products: Product[] = [
    p("h1", "14-inch ultrabook laptop", "k4", 80000000, 79, ["asus", "asus3"], "A slim, light laptop with a sharp display and all-day battery.", { salePrice: 56000000, saleEndsAt: soon(13) }),
    p("h2", "Side-by-side fridge freezer", "k1", 46500000, 3, ["fridge"], "Spacious side-by-side fridge with a water dispenser and frost-free freezer."),
    p("h3", "Wooden dining table", "k6", 6125000, 5, ["table"], "Modern dining table in solid wood, seats six."),
    p("h4", "Leather tote", "k3", 3000000, 4, ["bag"], "Hand-stitched brown leather bag with room for a laptop."),
    p("h5", "12 kg washing machine", "k1", 23500000, 11, ["washer"], "Large-capacity washer with quick and eco programmes."),
    p("h6", "Digital microwave", "k2", 12000000, 20, ["microwave"], "Microwave with grill and one-touch programmes."),
    p("h7", "Cooker hood", "k2", 7300000, 10, ["hood"], "Powerful extraction with a quiet multi-layer filter."),
    p("h8", "Double steel sink", "k2", 2736000, 24, ["sink"], "Rust-proof stainless double sink, easy to clean."),
    p("h9", "Robot vacuum", "k4", 12500000, 7, ["robot"], "Smart robot vacuum with room mapping and app control."),
    p("h10", "Steam iron", "k4", 2100000, 0, ["iron"], "Ceramic soleplate and strong steam output."),
    p("h11", "Standing fan", "k4", 1450000, 0, ["fan"], "Strong airflow, low noise."),
    p("h12", "Classic wall mirror", "k3", 2400000, 18, ["mirror"], "Wall mirror in a classic wooden frame."),
    p("h13", "Ceramic vase", "k3", 890000, 30, ["vase"], "Handmade ceramic vase with a lovely glaze."),
    p("h14", "Modern canvas print", "k3", 1850000, 11, ["painting"], "Abstract modern art to brighten any wall."),
    p("h15", "Bedding set", "k5", 3200000, 20, ["bedding"], "Sheet, pillowcases and duvet cover in soft cotton."),
    p("h16", "Ergonomic pillow", "k5", 980000, 40, ["pillow"], "Cooling memory-foam pillow shaped for your neck."),
    p("h17", "Decorative bedside lamp", "k5", 420000, 49, ["lamp"], "A pretty lamp with soft, warm light."),
    p("h18", "Wooden double bed", "k6", 18750000, 8, ["bed"], "Minimal double bed frame in solid wood."),
    p("h19", "Wooden bookcase", "k6", 4200000, 19, ["shelf"], "Five-shelf bookcase in walnut."),
    p("h20", "Living-room sofa set", "k6", 25000000, 5, ["sofa"], "Comfortable sofa set with sturdy wooden frames.", { salePrice: 12500000, saleEndsAt: soon(29) }),
    p("h21", "Smartphone, 6.4-inch", "k7", 39500000, 4, ["s23"], "50 MP camera and a bright 120 Hz screen."),
    p("h22", "Mid-range smartphone", "k7", 21500000, 0, ["a55"], "Big battery in a sleek body."),
    p("h23", "Smartphone with fast charging", "k7", 18900000, 18, ["redmi"], "120 Hz display and super-fast charging."),
    p("h24", "Bluetooth headphones", "k4", 2800000, 25, ["headphone"], "Great sound and long battery life."),
    p("h25", "Wireless mouse", "k4", 1200000, 40, ["mouse"], "Ergonomic, precise and quiet."),
    p("h26", "Mechanical keyboard", "k4", 3150000, 15, ["keyboard"], "Quality switches with a satisfying feel."),
    p("h27", "4-burner gas hob", "k2", 10400000, 15, ["stove"], "Four-burner hob with a toughened glass top."),
  ];
  return {
    ...base,
    basics: { ...base.basics, fullName: "Nestora", email: "hello@example.com", phone: "+1 (312) 555-0158", location: "Chicago" },
    site: {
      ...base.site,
      gallery: [],
      tagline: "ALL THINGS HOME",
      aboutText: "A home-goods specialist with great quality and fair prices. Easy shopping, fast delivery and genuine products, guaranteed.",
      address: "123 Main St, Chicago, IL 60601",
      contactNote: "Sat–Thu, 9 am – 8 pm",
      testimonials: [
        { id: "q1", name: "Ryan Roberts", text: "Really good quality.", role: "Bought: laptop", rating: 5 },
        { id: "q2", name: "Sarah Kim", text: "Happy with my wooden sofa — the colour was a touch different from the photo, but the quality is great.", role: "Bought: sofa set", rating: 4 },
        { id: "q3", name: "Rachel Adams", text: "Super-fast delivery, fair prices and genuine products. I'll definitely buy again.", role: "Bought: washing machine", rating: 5 },
      ],
      contactText: "We'd love to hear your thoughts, ideas and questions. Get in touch.",
      shop: {
        heroKicker: "Genuine, quality and plenty of choice",
        faqTitle: "Questions & answers",
        faq: [
          { id: "f1", q: "How can I track my order?", a: "Sign in to “My account” — all your orders and their status are there." },
          { id: "f2", q: "How much is delivery?", a: "It's shown in your cart, and free on orders over $100." },
          { id: "f3", q: "How long will delivery take?", a: "1 to 3 working days, depending on your city." },
          { id: "f4", q: "Can I return an item?", a: "Yes — if it's faulty or not as described, you can return it within 7 days." },
        ],
        pages: [
          { id: "pg1", slug: "about", title: "About us", text: "Nestora started to make shopping for the home simple: genuine products, fair prices and fast delivery." },
          { id: "pg2", slug: "terms", title: "Terms", text: "Placing an order means you accept these terms.\n\nPrices are in US dollars and fixed when you order." },
          { id: "pg3", slug: "privacy", title: "Privacy", text: "The details you enter (name, phone and address) are used only for your orders and are never shared." },
        ],
        heroTitle: "A lovelier home, made easy",
        heroText: "Modern appliances — stylish, practical decor",
        heroImage: img("hero-en"),
        bestTitle: "Bestselling products",
        bestText: "Popular picks people love",
        discountTitle: "Special offers",
        showcaseTitle: "Wooden furniture",
        showcaseText: "Quality pieces in solid wood",
        showcaseCategoryId: "k6",
        newsletterTitle: "Join the newsletter",
        newsletterText: "Sign up to hear about special offers first.",
        banners: [
          { id: "b1", image: img("banner-en"), wide: true },
          { id: "b2", image: img("half1-en") },
          { id: "b3", image: img("half2-en") },
        ],
        perks: [
          { id: "f1", title: "FAQ" },
          { id: "f2", title: "Warranty & guarantee" },
          { id: "f3", title: "Returns" },
          { id: "f4", title: "Delivery options" },
        ],
        categories: [
          { id: "k1", name: "Appliances", image: "" },
          { id: "k2", name: "Kitchen", image: "" },
          { id: "k3", name: "Decor", image: "" },
          { id: "k4", name: "Electronics", image: "" },
          { id: "k5", name: "Bedroom", image: "" },
          { id: "k6", name: "Wooden furniture", image: "" },
          { id: "k7", name: "Phones", image: "" },
        ],
        products,
        shippingFee: 90000,
        freeShippingFrom: 5000000,
        coupons: [
          { id: "d1", code: "NEST10", percent: 10, maxDiscount: 2000000, active: true },
          { id: "d2", code: "LAPTOP", percent: 10, maxDiscount: 400000, usageLimit: 2, endsAt: "2027-03-20T20:30:00.000Z", active: true },
        ],
        paymentNote: "After you order, we'll call to arrange payment (card transfer or pay on delivery).",
        orderNote: "Your order is in — we'll call you soon to arrange delivery.",
      },
    },
  };
}
