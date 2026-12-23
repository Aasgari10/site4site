// The English sample of the cafe template: "Roastwell", a specialty coffee house in Seattle.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function kafeSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`kf-en-${n}`);
  const png = (n: string) => sampleImage(`kf-${n}`, "png");
  const enPng = (n: string) => sampleImage(`kf-en-${n}`, "png");
  const dish = (id: string, categoryId: string, name: string, usd: number, cup: number, extra: Partial<Product> = {}): Product => ({
    id,
    name,
    categoryId,
    price: $(usd),
    images: [enPng(`cup${cup}`)],
    description: "Freshly brewed coffee with steamed milk",
    ...extra,
  });
  const beans = [
    ["Ethiopia Yirgacheffe", 18, "Floral and bright, with notes of jasmine, lemon and honey."],
    ["Kenya Nyeri", 20, "Juicy and bold, with blackcurrant, grapefruit and brown sugar."],
    ["Colombia Huila", 17, "Smooth and balanced, with caramel, red apple and milk chocolate."],
    ["Guatemala Antigua", 19, "Rich and round, with cocoa, toasted almond and a hint of spice."],
  ] as const;
  const products: Product[] = [
    dish("m1", "c1", "Caffè Latte", 5, 4, { featured: true, description: "Espresso with steamed milk and a thin layer of foam" }),
    dish("m2", "c1", "Cappuccino", 5, 2, { featured: true, description: "Espresso, hot milk and plenty of foam, dusted with cinnamon" }),
    dish("m3", "c1", "Mocha", 6, 3, { featured: true, salePrice: $(5), description: "Espresso, dark chocolate and milk, topped with cream" }),
    dish("m4", "c1", "Espresso", 3, 1, { featured: true, description: "A double shot of single-origin Arabica" }),
    dish("m5", "c1", "Americano", 4, 5, { description: "Espresso with hot water; mellow and aromatic" }),
    dish("m6", "c2", "Iced Coffee", 5, 2, { description: "Chilled coffee over ice with a splash of milk", badge: "Cool" }),
    dish("m7", "c2", "Iced Latte", 6, 4, { description: "Espresso, cold milk and ice" }),
    dish("m8", "c2", "Iced Mocha", 6, 3, { description: "Espresso, chocolate, cold milk and ice" }),
    dish("m9", "c2", "Cold Brew", 6, 1, { description: "Coffee steeped in cold water for 12 hours", stock: 0 }),
    dish("m10", "c2", "Frappé", 7, 5, { description: "Coffee, milk and crushed ice with whipped cream" }),
    dish("m11", "c3", "Butter Croissant", 4, 3, { description: "Baked every morning with French butter" }),
    dish("m12", "c3", "New York Cheesecake", 7, 2, { description: "Creamy cheesecake with a strawberry sauce" }),
    ...beans.map(([name, usd, notes], k) => ({
      id: `b${k + 1}`,
      name,
      categoryId: "c4",
      price: $(usd),
      images: [enPng(`pack${k + 1}`)],
      description: `12 oz of freshly roasted whole beans. ${notes}\nWe roast every week in the cafe and pack and ship the same day; great for espresso, moka pot and French press.`,
    })),
  ];
  return {
    ...base,
    locale: "en",
    basics: {
      ...base.basics,
      fullName: "Roastwell",
      jobTitle: "Coffee house & bakery",
      avatarUrl: enPng("logo"),
      email: "hello@example.com",
      phone: "+1 (206) 555-0134",
      location: "Seattle",
      summary: "Good coffee is just the excuse; we're here to make calm moments and good conversations together.",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "website", url: "https://example.com" },
        { id: "sl3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      aboutTitle: "About Roastwell",
      aboutText: "We've been brewing coffee with love since 2009. We roast our own beans and prepare every cup with care, so each one leaves a flavor you remember.",
      styleText: "Our baristas grind fresh beans every day and use different brewing methods, from espresso to pour-over, to bring out the best in every bean.\nEvery cup is tasted before it's served.",
      signatureImage: png("branch"),
      heroImage: img("about1"),
      accentImage: img("about2"),
      contactNote: "We're open Monday to Thursday from 7 am to 9 pm, and Friday to Sunday from 8 am to 11 pm.",
      address: "Capitol Hill: 1420 Pine Street, Seattle, WA 98122\nBallard: 5310 Ballard Avenue NW, Seattle, WA 98107",
      mapUrl: "https://www.openstreetmap.org/?mlat=47.6150&mlon=-122.3150",
      bandText: "Book your favorite table, or plan your next get-together with us",
      contactTitle: "Get in touch",
      contactText: "Leave us a message for bookings, private events or any question; we'll get back to you as soon as we can.",
      gallery: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ id: `gl${k}`, title: "Cafe", image: img(`g${k}`) })),
      clients: [1, 2, 3, 4].map((k) => ({ id: `lg${k}`, name: "Partner", image: png(`logo${k}`) })),
      testimonials: [
        { id: "q1", name: "Emily Parker", role: "Regular guest", text: "A calm space, great music and a latte I haven't found anywhere else. I'm here at least once a week, and I'm always welcomed with a smile." },
        { id: "q2", name: "Daniel Brooks", role: "Coffee lover", text: "Freshly roasted beans and baristas who are happy to talk coffee with you; for me it's the best cafe in town." },
        { id: "q3", name: "Megan Hughes", role: "Guest", text: "We held my daughter's birthday party here, and everything was perfect and on time. Thank you to the wonderful team." },
      ],
      shop: {
        slides: [
          { id: "s1", title: "Roasted with care", text: "Freshly roasted beans, warm cups and moments you'll want to last a little longer.", image: img("hero") },
          { id: "s2", title: "The real taste of coffee", text: "From a rich espresso to a gentle pour-over; every cup is made carefully, just for you.", image: img("g5") },
        ],
        newImage: png("badge"),
        newTitle: "Our tasty favorites",
        newText: "Every morning we grind fresh beans and bake fresh cakes; from a rich espresso to homemade pastries, everything is ready for a good moment.",
        perks: [
          { id: "p1", title: "Every kind of coffee", text: "From espresso to pour-over, with fresh beans.", image: png("icon1") },
          { id: "p2", title: "Hand-picked beans", text: "Arabica and robusta from the best farms.", image: png("icon2") },
          { id: "p3", title: "Coffee and pastries", text: "Fresh cakes and croissants, every day.", image: png("icon3") },
          { id: "p4", title: "Coffee to go", text: "A cup to keep you company on the way.", image: png("icon4") },
        ],
        bestTitle: "Coffee stories",
        bestText: "A little about how we prepare your coffee; from the water temperature and grind size to the brewing time of every cup.",
        banners: [
          { id: "b1", image: img("story1"), title: "Precise espresso", text: "Temperature, pressure and time; the three things that make a good espresso, and our baristas practice them every day." },
          { id: "b2", image: img("story2"), title: "Slow mornings", text: "A gentle, flavorful brew for those who enjoy their coffee slowly, in good company." },
          { id: "b3", image: img("story3"), title: "Made to share", text: "Two cups, one table and a long conversation; the way coffee was always meant to be enjoyed." },
          { id: "b4", image: img("tile1") },
          { id: "b5", image: img("tile2") },
          { id: "b6", image: img("tile3") },
          { id: "b7", image: img("tile4") },
        ],
        lookImage: img("band"),
        trendImage: png("badge2"),
        stats: [
          { id: "t1", value: "250", label: "Coffee varieties", text: "from farms around the world" },
          { id: "t2", value: "123", label: "Hours of testing", text: "for every new blend" },
          { id: "t3", value: "321", label: "Guests a day", text: "who leave with a smile" },
          { id: "t4", value: "220", label: "Coffee brands", text: "we have worked with" },
        ],
        showcaseTitle: "Our coffee beans",
        showcaseText: "Beans we roast ourselves, in 12 oz bags; so you can enjoy our cafe's coffee at home, too.",
        discountTitle: "Our gallery",
        promoText: "A glimpse of our days at the cafe, the cups and the people; moments we share with our guests every day and love.",
        heroImage: img("foot"),
        heroText: "We built our cafe for talking, working and unwinding; warm light, comfy chairs and fast Wi-Fi.\nWe have big tables for groups of friends, too.",
        discoverImage: img("foot"),
        lookText: "Brazil, Colombia, Ethiopia, Kenya and Costa Rica",
        lookTitle: "Call to book a table:",
        paymentNote: "Pay by card at checkout, or pay on delivery.",
        orderNote: "Your order is in; the beans are roasted and packed the same day, and we'll email you the tracking details.",
        shippingFee: $(6),
        freeShippingFrom: $(60),
        coupons: [{ id: "k1", code: "ROASTWELL10", percent: 10, maxDiscount: $(15), active: true }],
        bandItems: ["Tables for groups of friends", "Birthday parties and get-togethers", "Coffee and cake for meetings", "Coffee brewing workshops"],
        categories: [
          { id: "c1", name: "Hot drinks", image: "" },
          { id: "c2", name: "Cold drinks", image: "" },
          { id: "c3", name: "Cakes & pastries", image: "" },
          { id: "c4", name: "Coffee beans", image: "", sell: true },
        ],
        showcaseCategoryId: "c4",
        products,
      },
    },
  };
}
