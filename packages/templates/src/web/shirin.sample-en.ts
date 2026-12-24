// The English sample of the bakery template: "Honeycrumb", a bakery in Seattle.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { cakeDefaults } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => Math.round(usd * 50000);

export function shirinSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`sh-${n}`);
  const png = (n: string) => sampleImage(`sh-${n}`, "png");
  const soon = (days: number) => new Date(Date.now() + days * 86400000 + 5 * 3600000).toISOString();
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const cats = [
    { id: "c1", name: "Donuts", image: png("dn3") }, { id: "c2", name: "Cakes", image: img("p14") }, { id: "c3", name: "Cupcakes", image: img("p10") },
    { id: "c4", name: "Tarts & pies", image: img("p2") }, { id: "c5", name: "Desserts & pastries", image: img("p12") }, { id: "c6", name: "Custom cakes", image: img("p6") },
  ];
  const fact = (kcal: number, grams: number) => [{ label: "Energy", value: `${kcal} kcal` }, { label: "Weight", value: `${grams} g` }];
  const kg = (usd: number) => ({
    options: [{ name: "Weight", values: ["1 kg", "2 kg", "3 kg"].map((label) => ({ label })) }],
    variants: [{ key: "1 kg", price: $(usd) }, { key: "2 kg", price: $(usd * 2) }, { key: "3 kg", price: $(usd * 3) }],
  });
  const donut = (what: string) => `A fresh ${what} donut, baked every morning with fine flour and fresh butter.\nFor more than 24 (birthdays, parties), order a day ahead.`;
  const cake = (what: string) => `${what}, with fresh cream, no preservatives, baked on the day of delivery.\nChoose the weight; for text or a special design on the cake, order from the Custom cake page.`;
  const sweet = (what: string) => `${what}, fresh and handmade, packed in a special box.\nStays fresh for 2 days in the fridge.`;
  const keep = (days: number) => [{ label: "Keeps", value: `${days} days in the fridge` }];
  const products: Product[] = [
    { id: "s1", name: "Chocolate hazelnut donut", categoryId: "c1", price: $(3.5), images: [png("dn4")], featured: true, description: donut("chocolate and toasted hazelnut"), specs: fact(310, 120) },
    { id: "s2", name: "Caramel donut with white chocolate", categoryId: "c1", price: $(3.25), images: [png("dn2")], featured: true, description: donut("caramel with white chocolate stripes"), specs: fact(268, 110) },
    { id: "s3", name: "Strawberry sprinkle donut", categoryId: "c1", price: $(3.5), salePrice: $(2.75), saleEndsAt: soon(2), images: [png("dn5")], featured: true, badge: "Popular", description: donut("strawberry-glazed, sprinkled"), specs: fact(285, 115) },
    { id: "s4", name: "Cocoa chocolate-chip donut", categoryId: "c1", price: $(3.5), images: [png("dn1")], featured: true, description: donut("cocoa with milk and white chocolate drops"), specs: fact(296, 118) },
    { id: "s5", name: "Rainbow chocolate donut", categoryId: "c1", price: $(3.75), images: [png("dn3")], featured: true, description: donut("chocolate with rainbow sprinkles"), specs: fact(320, 125) },
    { id: "s6", name: "Black Forest cake", categoryId: "c2", price: $(32), images: [img("p14")], ...kg(32), description: cake("Chocolate cake with cherries and cream"), specs: keep(3) },
    { id: "s7", name: "Rainbow cake", categoryId: "c2", price: $(35), images: [img("p9")], ...kg(35), badge: "New", description: cake("A colorful layer cake with vanilla cream"), specs: keep(3) },
    { id: "s8", name: "Fruit birthday cake", categoryId: "c6", price: $(34), images: [img("p6")], ...kg(34), description: cake("Sponge cake with cream and seasonal fruit"), specs: keep(2) },
    { id: "s9", name: "Kids' “Panda” cake", categoryId: "c6", price: $(42), images: [img("p16")], ...kg(42), description: cake("A fondant panda cake for a child's birthday"), specs: keep(3) },
    { id: "s10", name: "Heart cupcake", categoryId: "c3", price: $(4.5), images: [img("p5")], description: sweet("A chocolate cupcake with cream and a fondant heart"), specs: fact(240, 90) },
    { id: "s11", name: "Strawberry cupcake", categoryId: "c3", price: $(4.25), images: [img("p8")], description: sweet("A vanilla cupcake with strawberry cream"), specs: fact(230, 85) },
    { id: "s12", name: "Chocolate cupcake", categoryId: "c3", price: $(4.5), salePrice: $(3.75), saleEndsAt: soon(4), images: [img("p10")], description: sweet("A chocolate cupcake with cocoa cream"), specs: fact(255, 90) },
    { id: "s13", name: "Apple pie", categoryId: "c4", price: $(19), images: [img("p1")], description: sweet("Apple and cinnamon pie with buttery pastry"), specs: [{ label: "Size", value: "8 slices" }] },
    { id: "s14", name: "Berry tart", categoryId: "c4", price: $(26), images: [img("p2")], description: sweet("A butter tart with pastry cream and wild berries"), specs: [{ label: "Size", value: "8 slices" }] },
    { id: "s15", name: "Cherry pie", categoryId: "c4", price: $(22), images: [img("p7")], description: sweet("Cherry pie with a lattice top"), specs: [{ label: "Size", value: "8 slices" }] },
    { id: "s16", name: "Tiramisu", categoryId: "c5", price: $(8), images: [img("p12")], badge: "Popular", description: sweet("Tiramisu with fresh coffee and mascarpone"), specs: fact(390, 180) },
    { id: "s17", name: "Panna cotta with strawberry sauce", categoryId: "c5", price: $(6.5), images: [img("p11")], description: sweet("Vanilla panna cotta with strawberry sauce"), specs: fact(280, 150) },
    { id: "s18", name: "Macarons (box of 12)", categoryId: "c5", price: $(18), images: [img("p15")], description: sweet("French macarons in six flavors"), specs: [{ label: "Count", value: "12" }] },
    { id: "s19", name: "Chocolate croissant", categoryId: "c5", price: $(3.75), images: [img("p4")], description: sweet("A buttery croissant with chocolate"), specs: fact(330, 90) },
  ];
  const post = (t: string) => `${t}\n\nGood baking starts with good ingredients: fresh flour, real butter, local eggs and fine chocolate. We buy everything weekly from the same trusted suppliers.\n\nKeep cream cakes in the fridge away from strong-smelling food, and take them out half an hour before serving so the cream tastes its best.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Honeycrumb", jobTitle: "Bakery", avatarUrl: "", email: "hello@example.com", phone: "+1 (206) 555-0129", location: "200 Pine Street, Seattle, WA",
      summary: "Honeycrumb bakery: fresh donuts, cakes and pastries every day, with delivery across Seattle.",
      links: [{ id: "sl1", type: "instagram", url: "https://instagram.com/example" }, { id: "sl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    site: {
      ...base.site,
      address: "200 Pine Street, Seattle, WA",
      contactNote: "Every day, 8 am to 10 pm",
      contactTitle: "Contact us",
      contactText: "For party orders, big cakes or any question, leave a message or give us a call.",
      mapUrl: "https://www.openstreetmap.org/?mlat=47.6110&mlon=-122.3370#map=16/47.6110/-122.3370",
      signatureImage: "", heroImage: img("about"), aboutImage: img("class"),
      aboutTitle: "About Honeycrumb bakery",
      aboutText: "We started Honeycrumb with a small oven in our home kitchen; today we bake hundreds of fresh donuts, cakes and pastries every day.\n\nWe still make everything by hand without preservatives, and we build every custom cake with the same care as for our own family's party.",
      gallery: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `sg${n}`, title: ["Party dessert table", "Birthday cupcakes", "Party treats", "Cakes of the month", "Colorful cupcakes", "Strawberry cupcakes"][n - 1]!, image: img(`g${n}`) })),
      testimonials: [
        { id: "st1", name: "Natalie Reed", text: "My daughter's birthday cake came out exactly like the design we asked for, and it tasted amazing. Thank you!", image: img("p16"), rating: 5 },
        { id: "st2", name: "Alex Morgan", text: "Their donuts are the freshest I've had in Seattle.", image: png("dn4"), rating: 5 },
      ],
      clients: [
        { id: "sm1", name: "Michael Stone", text: "Pastry chef", image: img("team1") }, { id: "sm2", name: "Samantha Kay", text: "Cake designer", image: img("team2") },
        { id: "sm3", name: "Ryan North", text: "Baker", image: img("team3") }, { id: "sm4", name: "Mary Sadler", text: "Orders manager", image: img("team4") },
      ],
      shop: {
        categories: cats,
        products,
        heroImage: img("top"), newImage: img("g5"),
        heroKicker: "Fresh pastries, every morning from our own oven",
        showcaseTitle: "Our categories", showcaseText: "Our story", showcaseCategoryId: "c6",
        newText: "Whatever you crave, baked fresh.",
        discountTitle: "Today's sale",
        bestTitle: "Our work", bestText: "Our bakers",
        lookTitle: "Custom cakes for special days",
        lookText: "Choose the design, weight and text on the cake and tell us the delivery day; we'll call you to confirm. Order custom cakes at least one day ahead.",
        lookImage: img("p6"),
        promoTitle: "Why Honeycrumb?",
        discoverTitle: "We started with a small oven at home, believing good pastries should be fresh and preservative-free.",
        discoverImage: img("chef"),
        newsletterTitle: "Hear about fresh treats first",
        newsletterText: "Be the first to know about sales and new flavors.",
        stats: [
          { id: "ss1", value: "", label: "Our mission", text: "Fresh, wholesome pastries made with fine ingredients at fair prices." },
          { id: "ss2", value: "", label: "Our vision", text: "To be part of the memories of every family celebration." },
        ],
        perks: [
          { id: "sk1", title: "Same-day delivery", text: "Orders placed by 4 pm are delivered the same day in Seattle." },
          { id: "sk2", title: "Baked fresh daily", text: "Nothing is left over from yesterday." },
          { id: "sk3", title: "Safe payment", text: "Pay after we confirm your order by phone." },
          { id: "sk4", title: "Safe packaging", text: "Special boxes that keep your cake intact." },
        ],
        coupons: [
          { id: "sq1", code: "HONEY10", percent: 10, maxDiscount: $(8), active: true },
          { id: "sq2", code: "DONUT6", amount: $(4), minTotal: $(25), categoryIds: ["c1"], active: true },
        ],
        schedule: { ...cakeDefaults(), closed: [] },
        faqTitle: "Frequently asked questions",
        faq: [
          { id: "sf1", q: "How far ahead should I order a custom cake?", a: "At least one day ahead; for tiered and fondant cakes, three days is better." },
          { id: "sf2", q: "Do you deliver?", a: "Yes, across Seattle with a dedicated courier; the delivery fee is shown in your cart." },
          { id: "sf3", q: "Do you have sugar-free or gluten-free options?", a: "We can bake some products without sugar; add a note to your order and we'll arrange it with you." },
        ],
        pages: [
          { id: "sp1", slug: "delivery", title: "Shipping & delivery", text: "Orders are prepared after we confirm by phone and sent with a dedicated courier.\n\nCustom cakes are delivered on the day you chose." },
          { id: "sp2", slug: "terms", title: "Terms & conditions", text: "Because our products are fresh, an order can't be cancelled once it's ready." },
        ],
        posts: [
          { id: "sw1", title: "The secret to light, fluffy donuts", image: img("post1"), date: ago(4), author: "Honeycrumb's chef", category: "Recipes", excerpt: "Why do our donuts stay light and never greasy?", text: post("Why do our donuts stay light and never greasy?") },
          { id: "sw2", title: "Homemade panna cotta in 15 minutes", image: img("post2"), date: ago(12), author: "Honeycrumb's chef", category: "Recipes", text: post("Panna cotta is one of the simplest Italian desserts.") },
          { id: "sw3", title: "Choosing the right birthday cake", image: img("post3"), date: ago(20), author: "The Honeycrumb team", category: "Guides", text: post("What cake weight should you order for how many guests?") },
          { id: "sw4", title: "How to spot good chocolate", image: img("post4"), date: ago(33), author: "The Honeycrumb team", category: "Guides", text: post("Cocoa percentage is only one sign of good chocolate.") },
        ],
        shippingFee: $(6),
        freeShippingFrom: $(60),
        paymentNote: "Payment is by bank transfer for now: after you order, we call you to confirm and give the details.",
        orderNote: "Your order is in. We'll call you soon to arrange the delivery time.",
      },
    },
  };
}
