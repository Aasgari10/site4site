// The English sample of the boutique template: "Marlowe", a women's clothing store in New York.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function boutiqueSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`shop-${n}`);
  const cats = [
    { id: "c1", name: "Coats & jackets" }, { id: "c2", name: "Tops & blouses" }, { id: "c3", name: "Skirts & pants" },
    { id: "c4", name: "Evening wear" }, { id: "c5", name: "Bags & shoes" },
  ];
  const d = "Quality fabric, clean stitching and a standard fit. To pick your size, see the size chart in the description or ask us.";
  const products: Product[] = [
    {
      id: "s1", name: "Belted vest jacket", categoryId: "c1", price: $(149), salePrice: $(115),
      saleEndsAt: new Date(Date.now() + 3 * 86400000 + 5 * 3600000).toISOString(),
      badge: "Sale", sizes: ["S", "M", "L"], images: [img("p1")], description: d,
      specs: [{ label: "Material", value: "Wool & polyester" }, { label: "Lining", value: "Satin" }, { label: "Made in", value: "Portugal" }, { label: "Care", value: "Dry clean" }],
    },
    { id: "s2", name: "Navy mini dress", categoryId: "c4", price: $(119), salePrice: $(89), badge: "Sale", sizes: ["S", "M", "L"], images: [img("p2")], description: d },
    { id: "s3", name: "Shiny party jumpsuit", categoryId: "c4", price: $(159), sizes: ["S", "M"], images: [img("p3")], description: d },
    { id: "s4", name: "Black top & cardigan", categoryId: "c2", price: $(79), images: [img("p4")], description: d },
    { id: "s5", name: "Cream faux-fur coat", categoryId: "c1", price: $(249), badge: "New", sizes: ["M", "L", "XL"], images: [img("p5")], description: d },
    { id: "s6", name: "Cream ribbed top", categoryId: "c2", price: $(39), images: [img("p6")], description: d },
    { id: "s7", name: "Beige blazer", categoryId: "c1", price: $(185), sizes: ["S", "M", "L"], images: [img("p11"), img("p7")], description: d },
    { id: "s8", name: "Flared denim skirt", categoryId: "c3", price: $(59), featured: true, images: [img("p8")], description: d },
    { id: "s9", name: "Brown leather boots", categoryId: "c5", price: $(175), featured: true, sizes: ["6", "7", "8", "9"], images: [img("p9")], description: d },
    { id: "s10", name: "Classic denim jacket", categoryId: "c1", price: $(105), featured: true, images: [img("p10")], description: d },
    { id: "s11", name: "Beige suit set", categoryId: "c1", price: $(289), salePrice: $(259), sizes: ["S", "M", "L"], images: [img("p7"), img("p11")], description: d },
  ];
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Marlowe", jobTitle: "Women's clothing store", email: "hello@example.com", phone: "+1 (212) 555-0186", location: "58 Spring Street, New York, NY",
      summary: "Everyday and evening wear for women, well made and fairly priced, with fast shipping nationwide.",
      links: [{ id: "bl1", type: "instagram", url: "https://instagram.com/example" }, { id: "bl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    site: {
      ...base.site,
      gallery: [],
      tagline: "Essential styles at exceptional prices",
      accentImage: img("banner"),
      address: "58 Spring Street, New York, NY",
      testimonials: [
        { id: "bt1", name: "Laura, Boston", role: "Well made and lovely", text: "The fabric was exactly what I saw in the photos and the size fit perfectly. The packaging was really neat too." },
        { id: "bt2", name: "Sarah, Chicago", role: "I'd recommend it", text: "It arrived in two days, and when I had a question they answered quickly. I'll shop here again." },
      ],
      shop: {
        categories: cats.map((c) => ({ ...c, image: c.id === "c5" ? img("bag") : "" })),
        products,
        announcements: ["Up to 40% off this summer", "Free shipping on orders over $120", "24-hour flash sale"],
        slides: [
          { id: "h1", title: "Modern styles for well-dressed women", text: "This season's new collection in soft colors and simple cuts, for work, get-togethers and every day.", image: img("p3") },
          { id: "h2", title: "Evening wear that gets noticed", text: "New dresses and jumpsuits for special nights, with clean stitching and soft fabric.", image: img("p2") },
          { id: "h3", title: "Warm and stylish on cold days", text: "See our fall coats and jackets, with free shipping on orders over $120.", image: img("p5") },
        ],
        newTitle: "New in",
        newText: "New pieces arrive every week; pick your favorite category.",
        newImage: img("arrivals"),
        discoverTitle: "Discover women's clothing",
        discoverImage: img("p6"),
        promoTitle: "Get 15% off for the holidays, today",
        lookTitle: "Refresh your wardrobe",
        lookText: "A ready outfit for workdays and get-togethers.",
        lookImage: img("look"),
        lookProductId: "s7",
        lookSpots: [{ id: "k1", productId: "s7", x: 32, y: 37.5 }, { id: "k2", productId: "s11", x: 48.5, y: 67.7 }],
        trendImage: img("trend"),
        bandItems: ["Style for every trip", "Effortlessly well dressed", "Find the style that suits you"],
        perks: [
          { id: "k1", title: "In-store pickup", text: "Pick up your order at the store." },
          { id: "k2", title: "Fair prices", text: "Good quality at a price that's worth it." },
          { id: "k3", title: "Support every day", text: "We answer your questions every day of the week." },
          { id: "k4", title: "Safe shopping", text: "Exchanges within 7 days." },
        ],
        shippingFee: $(7),
        freeShippingFrom: $(120),
        paymentNote: "Payment is by bank transfer for now: after you order, we call you with the details.",
        orderNote: "Your order is in. We'll call you soon to arrange delivery.",
      },
    },
  };
}
