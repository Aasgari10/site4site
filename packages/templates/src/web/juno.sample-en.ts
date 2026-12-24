// The English sample of the toy shop template: "Juno", a toy store in Austin.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function junoSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`jn-${n}`);
  const png = (n: string) => sampleImage(`jn-${n}`, "png");
  const soon = (days: number) => new Date(Date.now() + days * 86400000 + 5 * 3600000).toISOString();
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  const products: Product[] = [
    { id: "j1", name: "Doll camper", categoryId: "c2", price: $(64), stock: 6, featured: true, images: [img("dolls-trailer")], description: "A doll camper with a kitchen, a bed and a little pool: lots of play and stories.\nFor ages 3 and up, with sturdy parts and safe colors.", specs: [{ label: "Age", value: "3+" }, { label: "Material", value: "Safe plastic" }] },
    { id: "j2", name: "Brick mug", categoryId: "c3", price: $(9), stock: 30, featured: true, images: [img("cup")], description: "A mug you can build on with toy bricks." },
    { id: "j3", name: "Teddy bear", categoryId: "c2", price: $(19), stock: 14, featured: true, images: [img("teddy")], description: "A big, soft teddy bear with a plaid bow: the best birthday gift." },
    { id: "j4", name: "Rescue truck", categoryId: "c3", price: $(25), salePrice: $(20), saleEndsAt: soon(6), stock: 9, featured: true, images: [img("truck")], description: "A buildable rescue truck with colorful parts and a driver figure." },
    { id: "j5", name: "Skywinder helicopter", categoryId: "c1", price: $(49), stock: 8, images: [img("skywinder")], description: "A hand-controlled helicopter that takes off with a simple wave.\nIt has a rechargeable battery and works indoors and in the yard.", specs: [{ label: "Brand", value: "Airhawks" }, { label: "Age", value: "8+" }] },
    { id: "j6", name: "Toy excavator", categoryId: "c1", price: $(29), stock: 12, images: [img("excavator")], description: "A metal excavator with a moving arm and tracks." },
    { id: "j7", name: "Cutie doll", categoryId: "c2", price: $(32), stock: 5, images: [img("cutie-doll")], description: "A doll in a navy dress with golden curly hair." },
    { id: "j8", name: "Musical walker", categoryId: "c4", price: $(25), stock: 20, images: [img("genius-tray")], description: "A learning walker with musical buttons, letters and shapes, for a baby's first steps." },
    { id: "j9", name: "Doctor doll", categoryId: "c2", price: $(29), salePrice: $(24), saleEndsAt: soon(3), stock: 7, images: [img("doctor-doll")], description: "A little doctor doll with a coat and a stethoscope." },
    { id: "j10", name: "Cartoon backpack", categoryId: "c3", price: $(22), stock: 18, images: [img("cartoon-kit")], description: "A light backpack with cartoon characters." },
    { id: "j11", name: "Bucket of building blocks", categoryId: "c4", price: $(59), stock: 4, badge: "New", images: [img("blocks")], description: "80 big, colorful blocks in a bucket, to build whatever kids imagine." },
  ];
  return {
    ...base,
    basics: {
      ...base.basics, fullName: "Juno", jobTitle: "Toys & games", avatarUrl: png("logo"), email: "hello@example.com", phone: "+1 (512) 555-0193", location: "Mon to Sat, 9 am to 9 pm",
      summary: "Juno toy store: happy, educational and safe toys for all ages. We test every product before we sell it, gift-wrap for free and ship fast nationwide.",
      links: [{ id: "sl1", type: "instagram", url: "https://instagram.com/example" }, { id: "sl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    skills: [{ id: "k1", name: "Design", level: 4 }, { id: "k2", name: "Branding", level: 5 }, { id: "k3", name: "Online sales", level: 3 }],
    site: {
      ...base.site,
      gallery: [
        { id: "t1", title: "Wendy Williams", description: "Sales manager", image: img("team1") }, { id: "t2", title: "Gary Fremont", description: "CEO", image: img("team2") },
        { id: "t3", title: "Vicky Warmheart", description: "Sales manager", image: img("team4") }, { id: "t4", title: "Anna Smith", description: "Creative director", image: img("team5") },
      ],
      aboutTitle: "We host events for kids",
      aboutText: "Fun and educational activities for every occasion, with great toys and treats. Learn more about our services.",
      aboutImage: png("creative"), aboutCaption: "We offer the best toys",
      contactNote: "We care about quality and your trust. Our toys come from trusted makers and are checked before we sell them.",
      styleTitle: "Meet\nour clients & partners",
      styleText: "Thank you for your trust. Meet the regular customers and partners who choose us for their kids' toys.\n\nTo work with us, join the newsletter or call our sales team and we'll guide you. Welcome to Juno!",
      accentImage: img("video"), heroImage: img("contact"), signatureImage: img("faq"),
      contactTitle: "Got a question? Get in touch!",
      contactText: "Ask anything about your order or our toys; we answer quickly.",
      address: "123 Main Street, Austin, TX",
      mapUrl: "https://www.openstreetmap.org/?mlat=30.2672&mlon=-97.7431",
      bandText: "We make your shopping happier",
      testimonials: [
        { id: "q1", name: "Steven McFly", text: "A wonderful place for the whole family! My kids love visiting and get excited every time about the variety of toys and the deals.", image: png("face2") },
        { id: "q2", name: "Jessica Moore", text: "Quality toys and great packaging. My order arrived really fast and support answered patiently.", image: png("face5") },
        { id: "q3", name: "George Johnson", text: "I was amazed at how carefully the staff helped me pick a toy right for my child's age. I'll definitely buy again.", image: png("face6") },
      ],
      clients: [1, 2, 3, 4, 5].map((n) => ({ id: `cl${n}`, name: ["Little Toys", "Baby Store", "Kids", "Kids Shop", "Baby Shop"][n - 1]!, image: png(`client${n}`) })),
      shop: {
        slides: [{ id: "s1", title: "Big sale!", text: "", image: img("s1") }, { id: "s2", title: "New toys are in", text: "For every age, at the best price", image: img("s2") }],
        trendImage: sampleImage("jn-bear", "png"),
        newTitle: "Featured products", bestTitle: "Store favorites",
        lookTitle: "We make kids happier with the best toys", lookText: "The best toys", lookImage: img("band"),
        promoTitle: "By your side in caring for kids",
        promoText: "We don't just sell toys; we work so kids can play safely, learn and be happy.",
        newImage: img("girls"), discoverImage: img("bubbles"),
        newsletterTitle: "Newsletter", newsletterText: "By subscribing, you accept the shop's terms and privacy policy.",
        perks: [
          { id: "f1", title: "Huge variety", text: "The widest range of toys", image: img("icon1") }, { id: "f2", title: "Online store", text: "Shop online, quick and easy", image: img("icon2") },
          { id: "f3", title: "Shipping", text: "Fast, easy delivery", image: img("icon3") }, { id: "f4", title: "Support", text: "Always here to help", image: img("icon4") },
        ],
        bandItems: ["Best prices", "Fast shipping", "Purchase guarantee", "Online support"],
        faqTitle: "Frequently asked questions",
        faq: [
          { id: "a1", q: "How can I pay?", a: "For now, after you order we call you to arrange payment (bank transfer or pay on delivery)." },
          { id: "a2", q: "Can I change my order?", a: "Until it ships, send a ticket from My account and we'll change it." },
          { id: "a3", q: "What age are the toys for?", a: "Each toy's age is listed in the details on its product page." },
          { id: "a4", q: "Can I return an item?", a: "Yes, unused and unopened items can be returned within 7 days of delivery." },
        ],
        pages: [
          { id: "pg1", slug: "terms", title: "Terms & conditions", text: "Placing an order means you accept these terms.\n\nPrices are in US dollars and are fixed when you place your order." },
          { id: "pg2", slug: "privacy", title: "Privacy policy", text: "The details you enter at checkout are only used to ship your order and for support." },
        ],
        posts: [
          { id: "n1", title: "10 online stores for kids' clothes and toys", image: img("post1"), date: ago(4), author: "The Juno team", category: "Shopping", text: "Shopping online for kids gets easier every year. Here are a few tips for choosing a trusted store and toys right for your child's age.\n\nFirst check the age and the material, then the reviews of other buyers." },
          { id: "n2", title: "How to throw a creative kids' birthday party", image: img("post2"), date: ago(11), author: "The Juno team", category: "Fun", text: "Even a small birthday party can be memorable. With a few group games, colorful decorations and simple gifts, make a special day for the kids." },
          { id: "n3", title: "Wooden toys: simple, lasting and creative", image: img("post3"), date: ago(19), author: "The Juno team", category: "Learning", text: "Wooden toys last for years and grow kids' imagination. Here we look at the different kinds." },
        ],
        categories: [
          { id: "c1", name: "Electric toys", image: img("svc1") }, { id: "c2", name: "Dolls & play", image: img("svc2") },
          { id: "c3", name: "Fun & building", image: img("svc3") }, { id: "c4", name: "Educational", image: "" },
        ],
        products,
        shippingFee: $(5), freeShippingFrom: $(50),
        coupons: [{ id: "d1", code: "JUNO10", percent: 10, maxDiscount: $(6), active: true }],
        paymentNote: "After you order, we call you to arrange payment (bank transfer or pay on delivery).",
        orderNote: "Your order is in. We'll call you soon to arrange delivery.",
      },
    },
  };
}
