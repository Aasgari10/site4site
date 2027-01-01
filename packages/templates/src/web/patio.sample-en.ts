// The English sample of the restaurant template: "Ember", an Italian bistro in San Diego.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function patioSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`pt-${n}`);
  const png = (n: string) => sampleImage(`pt-${n}`, "png");
  const size = (regular: number, large: number): Partial<Product> => ({
    options: [{ name: "Size", values: [{ label: "Regular" }, { label: "Large" }] }],
    variants: [{ key: "Regular", price: $(regular) }, { key: "Large", price: $(large) }],
    price: $(regular),
  });
  const dish = (id: string, categoryId: string, name: string, usd: number, image: string, description: string, extra: Partial<Product> = {}): Product => ({ id, name, categoryId, price: $(usd), images: [image], description, ...extra });
  const products: Product[] = [
    dish("z1", "pz", "Margherita", 0, sampleImage("pt-w-marg", "webp"), "Tomato sauce, fresh mozzarella, basil, olive oil and a pinch of sea salt.", { ...size(16, 21), video: sampleImage("pt-v-marg", "mp4"), accent: "#8f1f14" }),
    dish("z3", "pz", "Siciliana", 0, sampleImage("pt-w-sici", "webp"), "Tomato sauce, mozzarella, pepperoni, red onion, chili and fresh basil.", { ...size(18, 23), video: sampleImage("pt-v-sici", "mp4"), accent: "#a3200f", badge: "Spicy" }),
    dish("z4", "pz", "BBQ chicken", 0, sampleImage("pt-w-bbq", "webp"), "BBQ sauce, mozzarella, grilled chicken, red onion and coriander.", { ...size(18, 23), video: sampleImage("pt-v-bbq", "mp4"), accent: "#5c1a14" }),
    dish("z5", "pz", "Classic burrata", 0, sampleImage("pt-w-burr", "webp"), "Tomato sauce, burrata, parmesan, rocket, cherry tomatoes and basil oil.", { ...size(19, 24), video: sampleImage("pt-v-burr", "mp4"), accent: "#1f5a35" }),
    dish("z7", "pz", "Pepperoni burrata", 0, sampleImage("pt-w-four", "webp"), "Tomato sauce, mozzarella, pepperoni, burrata, red pepper and basil.", { ...size(20, 25), video: sampleImage("pt-v-four", "mp4"), accent: "#7a1208" }),
    dish("z2", "pz", "Mushroom truffle", 0, sampleImage("pt-w-mush", "webp"), "White sauce, mozzarella, mixed mushrooms, thyme and shaved parmesan.", { ...size(19, 24), video: sampleImage("pt-v-mush", "mp4"), accent: "#4a3b2a" }),
    dish("z8", "pz", "Capricciosa", 0, sampleImage("pt-w-capr", "webp"), "Tomato sauce, mozzarella, ham, mushrooms, artichokes, black olives and oregano.", { ...size(18, 23), video: sampleImage("pt-v-capr", "mp4"), accent: "#6b3a1e" }),
    dish("z6", "pz", "Garden veggie", 0, sampleImage("pt-w-veg", "webp"), "Tomato sauce, mozzarella, peppers, courgette, red onion, olives and corn.", { ...size(17, 22), video: sampleImage("pt-v-veg", "mp4"), accent: "#35611f", badge: "Vegetarian" }),
    dish("p1", "ps", "Spaghetti napoletana", 15, img("pasta2"), "Fresh tomato sauce, garlic, basil and parmesan.\nFresh handmade pasta, made every morning in our kitchen."),
    dish("p2", "ps", "Spaghetti puttanesca", 16, img("pasta3"), "Olives, capers, tomato and chili.", { badge: "Chef's pick" }),
    dish("p3", "ps", "Penne arrabbiata", 14, img("pasta4"), "Penne in a spicy tomato and garlic sauce."),
    dish("p4", "ps", "Pappardelle with shrimp", 21, img("pasta6"), "Pappardelle, shrimp, garlic and parsley.", { salePrice: $(18) }),
    dish("p5", "ps", "Capellini with seafood", 23, img("pasta5"), "Clams, shrimp and squid in a white sauce."),
    dish("p6", "ps", "Fettuccine bolognese", 19, img("pasta1"), "Fettuccine with slow-cooked meat sauce and parmesan.\nOur bolognese simmers for four hours to build its flavor.", { featured: true }),
    dish("s1", "st", "Purple corn salad", 11, png("dish1"), "Corn, lettuce, avocado and a lemon dressing.", { badge: "New" }),
    dish("s2", "st", "Bruschetta", 9, png("dish2"), "Toasted bread, tomato, basil and olive oil."),
    dish("s3", "st", "Fresh oysters", 26, png("dish4"), "A dozen fresh oysters with lemon and ice."),
    dish("d1", "sd", "Brussels sprouts", 7, png("dish6"), "Roasted Brussels sprouts with butter and garlic.", { badge: "Vegetarian" }),
    dish("d2", "sd", "Buttered broccoli", 7, png("dish5"), "Steamed broccoli with butter and lemon."),
    dish("m1", "mp", "Pepperoni pizza", 0, png("dish9"), "Pepperoni, red onion and mozzarella.", size(15, 20)),
    dish("m2", "mp", "Veggie pizza", 0, png("dish7"), "Spinach, mushrooms and goat cheese.", { ...size(15, 19), badge: "Vegetarian" }),
    dish("m3", "mp", "Diavola pizza", 0, png("dish11"), "Spicy salami, black olives and peppers.", size(16, 21)),
    dish("m4", "mp", "Calabrese pizza", 0, png("dish8"), "Mozzarella, grilled mushrooms, bell peppers and sausage.", size(17, 22)),
  ];
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Ember", jobTitle: "Restaurant & café", avatarUrl: "", email: "booking@example.com", phone: "+1 (619) 555-0115", summary: "",
      links: [{ id: "sl1", type: "instagram", url: "https://instagram.com/example" }, { id: "sl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    site: {
      ...base.site,
      aboutCaption: "Taste & nutrition",
      aboutTitle: "Quality, balanced food",
      aboutText: "We serve food, harmony and laughter. Since 1998, we've made tasty food and a pleasant experience for our guests every day.",
      bandText: "We buy our ingredients at the local market every morning and bake our bread in our own oven; from a warm welcome at the door to the last cup of coffee, our job is to see you leave smiling.",
      aboutImage: img("photo2"),
      styleTitle: "Our philosophy",
      styleText: "Simple and balanced. Our chef brings together the flavors and signature dishes of Italy and beyond with surprising art; pizza dough rests for 48 hours, sauces are cooked fresh every day, and no plate leaves the kitchen untasted.\n\n“I've traveled the world and tasted local flavors. Every cook has their own philosophy and method, and I've learned from all of them.”",
      heroImage: img("about2"), accentImage: img("contact"), signatureImage: "",
      contactText: "Our restaurant is in the heart of the city, across from Balboa Park: a calm place for a work lunch, a dinner for two or a get-together with friends. Public parking is a few steps from the door.\n\nTo book a table, order for a party or ask anything about the menu, call us or drop by; we'd love to host you.",
      contactNote: "Every day: 12 pm to 11 pm\nHappy hour: 5 pm to 9 pm",
      address: "123 Park Boulevard, San Diego, CA",
      mapUrl: "https://www.openstreetmap.org/?mlat=32.7310&mlon=-117.1460",
      gallery: [
        { id: "g1", title: "Burger & fries", image: img("photo1") }, { id: "g2", title: "Pizza", image: img("photo2") }, { id: "g3", title: "Dessert", image: img("photo3") },
        { id: "g4", title: "Kebab", image: img("photo4") },
        { id: "c1", title: "Alex Moran", description: "Head chef", image: img("chef1") }, { id: "c2", title: "Aida Williams", description: "Pastry chef", image: img("chef2") },
        { id: "c3", title: "Lionel Blanchet", description: "Line chef", image: img("chef3") },
      ],
      testimonials: [
        { id: "t1", name: "Betsy Ward", role: "Food critic", image: img("av1"), text: "The best margherita I've had in town: thin, crisp crust, fresh sauce and warm staff." },
        { id: "t2", name: "Will Moe", role: "Barista", image: img("av2"), text: "A calm space, soft music, fragrant coffee and fresh desserts: a place you'd like to sit for hours." },
        { id: "t3", name: "Alice Wynn", role: "Blogger", image: img("av3"), text: "Good food is the base of real happiness. Every time I come to Ember, I leave smiling." },
      ],
      shop: {
        heroKicker: "Welcome to", heroTitle: "Ember Pizza", heroText: "Pizza, burgers, drinks, coffee and desserts", heroImage: img("hero"),
        newText: "Italian restaurant", showcaseText: "Classic recipes",
        promoText: "We're waiting for you in the heart of the city, across from Balboa Park, for lunch, dinner or an afternoon coffee.",
        newTitle: "Pizza menu", bestText: "Fresh from the kitchen", bestTitle: "Fresh pasta", discoverTitle: "Full menu", discountTitle: "À la carte",
        discoverImage: img("foot"), newImage: img("slice"), lookImage: img("about1"), trendImage: png("sign"),
        newsletterText: "Hear about our latest news and offers.",
        showcaseCategoryId: "pz",
        categories: [
          { id: "pz", name: "Pizza", image: img("pizza2") }, { id: "ps", name: "Pasta & spaghetti", image: img("pasta1") }, { id: "st", name: "Starters", image: img("contact") },
          { id: "sd", name: "Sides", image: img("about1") }, { id: "mp", name: "Special pizzas", image: img("photo2") },
        ],
        products,
        shippingFee: $(4), freeShippingFrom: $(40),
        coupons: [{ id: "d1", code: "PATIO10", percent: 10, maxDiscount: $(6), active: true }],
        paymentNote: "Pay on delivery, or by bank transfer after we call you.",
        orderNote: "Your order is in. We'll call you soon to arrange delivery.",
        schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: "12:00", end: "23:00", slot: 90, capacity: 40, seats: true, ahead: 30, closed: [] },
        faq: [
          { id: "f1", q: "How far do you deliver?", a: "Within 4 miles of the restaurant, with our own couriers." },
          { id: "f2", q: "How long does delivery take?", a: "Usually 40 to 60 minutes." },
        ],
      },
    },
  };
}
