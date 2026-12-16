// English sample for the supermarket template ("Basketly"): its own names and wording. The logo is the
// shop name in text (the Persian sample's logo image carries the old name).
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function groginSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`gg-${n}`);
  const icon = (n: string) => sampleImage(`gg-${n}`, "svg");
  const soon = (days: number, hours = 5) => new Date(Date.now() + days * 86400000 + hours * 3600000).toISOString();
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  const products: Product[] = [
    { id: "g1", name: "Fresh bananas, one bunch", categoryId: "k1", price: 89000, salePrice: 74000, saleEndsAt: soon(1), stock: 34, badge: "Organic", featured: true, images: [img("banana")], description: "Sweet, ripe bananas — perfect for breakfast and smoothies." },
    { id: "g2", name: "Classic crisps, family size 370 g", categoryId: "k7", price: 99000, salePrice: 79000, saleEndsAt: soon(0, 4), stock: 63, featured: true, images: [img("chips")], description: "Crunchy salted potato crisps for sharing." },
    { id: "g3", name: "Frozen pepperoni pizza", categoryId: "k6", price: 245000, salePrice: 199000, saleEndsAt: soon(2), stock: 17, badge: "Frozen", featured: true, images: [img("pizza3")], description: "Pepperoni pizza, ready in minutes in the oven or microwave." },
    { id: "g4", name: "100% apple juice, 2 L", categoryId: "k5", price: 129000, salePrice: 65000, stock: 129, badge: "Organic", images: [img("apple-juice")], description: "Pure apple juice with no added sugar." },
    { id: "g5", name: "Frozen supreme pizza, thick crust", categoryId: "k6", price: 179000, salePrice: 159000, saleEndsAt: soon(3), stock: 94, badge: "Frozen", images: [img("pizza"), img("pizza2")], description: "Loaded supreme pizza on a soft, thick base." },
    { id: "g6", name: "Smooth orange juice, 1.5 L", categoryId: "k5", price: 98000, salePrice: 58000, stock: 63, images: [img("orange-juice")], description: "Chilled orange juice with no bits." },
    { id: "g7", name: "Frozen margherita pizza", categoryId: "k6", price: 295000, salePrice: 235000, stock: 52, badge: "Frozen", images: [img("pizza2")], description: "Mozzarella and tomato on a crisp base." },
    { id: "g8", name: "Fresh cut cantaloupe", categoryId: "k1", price: 125000, stock: 114, badge: "Organic", images: [img("melon")], description: "Sweet, juicy melon, cut and ready to eat." },
    { id: "g9", name: "Beef mince, 500 g", categoryId: "k2", price: 385000, salePrice: 349000, saleEndsAt: soon(2, 2), stock: 21, featured: true, images: [img("beef")], description: "Fresh lean beef mince." },
    { id: "g10", name: "Alcohol-free anti-cavity mouthwash", categoryId: "k10", price: 149000, salePrice: 119000, saleEndsAt: soon(2, 9), stock: 40, featured: true, images: [img("mouthwash")], description: "Gentle daily mouthwash that protects teeth." },
    { id: "g11", name: "Smoked turkey leg, per kg", categoryId: "k2", price: 799000, salePrice: 639000, saleEndsAt: soon(1, 12), stock: 12, featured: true, images: [img("turkey")], description: "Smoky, tender turkey leg — ready to grill." },
    { id: "g12", name: "Toilet roll, 9 mega rolls", categoryId: "k9", price: 189000, salePrice: 149000, stock: 19, images: [img("tissue")], description: "Soft three-ply rolls that last four times longer." },
    { id: "g13", name: "Baby nappy cream, 110 g", categoryId: "k11", price: 159000, salePrice: 129000, stock: 129, images: [img("cream")], description: "Soothing barrier cream with gentle ingredients." },
    { id: "g14", name: "Fresh baguettes, pack of 2", categoryId: "k4", price: 49000, salePrice: 39000, stock: 45, images: [img("baguette")], description: "Baked fresh every morning." },
    { id: "g15", name: "Sesame bagels, 6 pack", categoryId: "k4", price: 89000, salePrice: 69000, stock: 30, images: [img("bagel")], description: "Soft sesame bagels for breakfast." },
    { id: "g16", name: "Reduced-fat cheddar, 900 g", categoryId: "k3", price: 349000, stock: 26, images: [img("cheese")], description: "Medium cheddar for sandwiches and pizza." },
    { id: "g17", name: "Free-range eggs, 12", categoryId: "k3", price: 189000, salePrice: 159000, stock: 60, badge: "Organic", images: [img("eggs")], description: "Eggs from free-range hens." },
    { id: "g18", name: "Yellow potatoes, 2 kg", categoryId: "k1", price: 69000, stock: 80, badge: "Organic", images: [img("potato")], description: "Great for chips and boiling." },
  ];
  const banner = (id: string, image: string, kicker: string, title: string, text: string) => ({ id, image: img(image), kicker, title, text });
  const week = "This week only";
  return {
    ...base,
    basics: { ...base.basics, fullName: "Basketly", jobTitle: "Online grocery", avatarUrl: "", location: "Every city", email: "info@example.com", phone: "+1 (512) 555-0190", summary: "",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "telegram", url: "https://t.me/example" },
        { id: "sl3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      gallery: [],
      aboutText: "Every morning we pick up fresh stock from the best suppliers and get it to you as fast as we can.",
      address: "123 Main St, Austin, TX 78701",
      contactNote: "Delivering every day, 7 am – 11 pm",
      contactTitle: "Got a question? Ask away",
      contactText: "Questions or ideas, we'd love to hear them — we reply fast.",
      styleText: "Our store is open every day, and you can pick up your online order here too.",
      clients: [
        { id: "c1", name: "Fieldnest", image: sampleImage("gg-brand", "png"), text: "Quality products, all in one place." },
        { id: "c2", name: "Crumbly", image: sampleImage("gg-brand", "png"), text: "A full range of pantry staples." },
        { id: "c3", name: "Orchardo", image: sampleImage("gg-brand", "png"), text: "We always back local producers." },
        { id: "c4", name: "Pantrio", image: sampleImage("gg-brand", "png"), text: "Save time — and money." },
      ],
      shop: {
        promoText: "Free delivery and 40% off your first three orders!",
        heroKicker: "Weekend deals",
        slides: [
          { id: "s1", title: "Top quality, lowest prices", text: "We've lined up special deals on your weekly shop. Don't miss out…", image: img("s1") },
          { id: "s2", title: "Tasty bites for get-togethers", text: "Snacks, cheese and drinks — everything for a night in, delivered fast.", image: img("s2") },
        ],
        perks: [
          { id: "f1", title: "Easy online payment", text: "Pay safely with any bank card." },
          { id: "f2", title: "Fresh every day", text: "Shelves restocked every morning." },
          { id: "f3", title: "Quality promise", text: "Not happy? We'll take it back." },
          { id: "f4", title: "One-hour delivery", text: "City orders in under an hour." },
        ],
        banners: [
          banner("b1", "b1", week, "Quality eggs at fair prices", "An egg a day"),
          banner("b2", "b2", week, "Snacks that fuel body and mind", "Start the morning strong…"),
          banner("b3", "b3", week, "Unbeatable quality, unbeatable prices", "This week only. Don't miss it…"),
          banner("b4", "b4", week, "Products you already love", "The best for your family"),
          banner("b5", "b5", week, "Better quality, better prices", "This week only. Don't miss it…"),
          banner("b6", "b6", week, "The best products for less", "A different kind of grocer"),
          banner("b7", "b7", week, "Every favourite brand under one roof", "This week only. Don't miss it…"),
          { ...banner("b8", "b8", week, "Grocery shopping made easy", "This week only. Don't miss it…"), wide: true },
          { ...banner("b9", "b9", week, "Everything you need, every day", "A different kind of grocer"), wide: true },
          banner("b10", "b10", week, "Always here to make shopping simpler", "A different kind of grocer"),
          banner("b11", "b11", week, "Your favourite foods, your good mood", "This week only. Don't miss it…"),
        ],
        newTitle: "Just in",
        newText: "Don't miss this week's special prices.",
        showcaseTitle: "Featured deals",
        showcaseText: "This month's offers — grab them before they're gone.",
        bestTitle: "Bestsellers",
        bestText: "The newest arrivals this week",
        lookTitle: "Your health and safety come first, in store and online",
        lookText: "The supermarket that keeps you healthy, saves you money and makes life a little easier.",
        lookImage: sampleImage("gg-promo", "png"),
        discoverTitle: "Popular brands",
        discoverImage: img("s2"),
        promoTitle: "A grocer with something for everyone",
        discountTitle: "Special deals on your weekly shop.",
        newsletterTitle: "Join our newsletter and get 10% off",
        newsletterText: "Sign up for the latest deals and gift codes. No spam, promise!",
        faqTitle: "Questions & answers",
        faq: [
          { id: "q1", q: "How fast will my order arrive?", a: "Under an hour in the city, and within two working days elsewhere." },
          { id: "q2", q: "How much is delivery?", a: "It's shown in your cart, and free on orders over $20." },
          { id: "q3", q: "What if something's damaged or out of date?", a: "Send a ticket for that order from “My account” — we'll replace it or refund you." },
        ],
        pages: [
          { id: "pg1", slug: "about", title: "About us", text: "Basketly is an online supermarket bringing fresh, quality groceries to your door at fair prices." },
          { id: "pg2", slug: "terms", title: "Terms", text: "Placing an order means you accept these terms.\n\nPrices are in US dollars and fixed when you order." },
          { id: "pg3", slug: "privacy", title: "Privacy", text: "Your details are used only for delivery and support, and are never shared." },
        ],
        posts: [
          { id: "n1", title: "How grocers are keeping up with online delivery", image: img("post1"), date: ago(3), author: "The Basketly team", category: "News", text: "Online grocery shopping keeps growing, and stores are changing how they work to keep up.\n\nHere's what that means for you." },
          { id: "n2", title: "Weekend shop: cold drinks for hot days", image: img("post2"), date: ago(9), author: "The Basketly team", category: "Shopping ideas", text: "Hot summer days call for something cold. A few favourites to keep in the fridge." },
          { id: "n3", title: "Picking the right cheese for breakfast and pizza", image: img("post3"), date: ago(16), author: "The Basketly team", category: "Cooking", text: "Not every cheese suits every dish. A quick guide to choosing well." },
        ],
        categories: [
          { id: "k1", name: "Fruit & veg", image: icon("fruit") },
          { id: "k2", name: "Meat, poultry & fish", image: icon("meat") },
          { id: "k3", name: "Breakfast & dairy", image: icon("egg") },
          { id: "k4", name: "Bakery", image: icon("bread") },
          { id: "k5", name: "Drinks", image: icon("drink") },
          { id: "k6", name: "Frozen", image: icon("frozen") },
          { id: "k7", name: "Snacks & biscuits", image: icon("snack") },
          { id: "k8", name: "Pantry", image: icon("grocery") },
          { id: "k9", name: "Household", image: icon("household") },
          { id: "k10", name: "Health & care", image: icon("health") },
          { id: "k11", name: "Baby", image: icon("baby") },
        ],
        products,
        shippingFee: 45000,
        freeShippingFrom: 1000000,
        coupons: [
          { id: "d1", code: "BASKET10", percent: 10, maxDiscount: 200000, active: true },
          { id: "d2", code: "FRESH", percent: 15, maxDiscount: 100000, usageLimit: 50, endsAt: "2027-03-20T20:30:00.000Z", categoryIds: ["k1"], active: true },
        ],
        paymentNote: "After you order, we'll call to arrange payment (card transfer or pay on delivery).",
        orderNote: "Your order is in — we'll call you soon to arrange delivery.",
        trustLogos: [1, 2, 3, 4, 5].map((n) => ({ id: `t${n}`, image: icon(`pay${n}`) })),
      },
    },
  };
}
