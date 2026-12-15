// English sample for the pet-shop template ("Wagwell"): its own names and wording. The logo is the
// shop's name in text (the Persian sample's placeholder logo carries the old name).
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";
import { petSchedule } from "./papo";

export function papoSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`pa-${n}`);
  const png = (n: string) => sampleImage(`pa-${n}`, "png");
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const soon = (days: number) => new Date(Date.now() + days * 86400000).toISOString();
  const cats = [
    { id: "f1", name: "Dry food" },
    { id: "f2", name: "Wet food & treats" },
    { id: "f3", name: "Toys" },
    { id: "f4", name: "Clothes & collars" },
    { id: "f5", name: "Beds & bowls" },
    { id: "s1", name: "Services" },
    { id: "s2", name: "Packages" },
  ];
  const good = (id: string, name: string, cat: string, pic: string, price: number, forPets: string, text: string, extra: Partial<Product> = {}): Product => ({
    id, name, categoryId: cat, price, images: [img(`p-${pic}`)], description: text, ...extra,
    specs: [{ label: "Suitable for", value: forPets }, ...(extra.specs ?? [])],
  });
  const sizes = { options: [{ name: "Size", values: ["S", "M", "L"].map((label) => ({ label })) }] };
  const w = (value: string) => ({ label: "Weight", value });
  const goods: Product[] = [
    good("p1", "Adult dog dry food, 2 kg", "f1", "food-lily", 1_350_000, "Dogs", "Complete food with chicken and rice for adult dogs of every breed.", { badge: "Bestseller", featured: true, specs: [w("2 kg"), { label: "Age", value: "Adult" }] }),
    good("p2", "Beef-flavour dog kibble", "f1", "food-bakers", 1_150_000, "Dogs", "Hearty kibble with beef and veg for everyday energy.", { salePrice: 980_000, saleEndsAt: soon(4), specs: [w("2.7 kg")] }),
    good("p3", "Small-breed dog food", "f1", "food-burns", 890_000, "Dogs", "Smaller kibble for small breeds, with duck and potato.", { specs: [w("1 kg")] }),
    good("p4", "Chewy turtle toy", "f3", "toy-turtle", 290_000, "Dogs, Cats", "Soft but tough toy for chewing and play; machine washable.", { featured: true }),
    good("p5", "Knotted tug rope", "f3", "toy-rope", 240_000, "Dogs", "Strong cotton rope for tug games that helps keep teeth clean.", { salePrice: 190_000, saleEndsAt: soon(6) }),
    good("p6", "Dental ball on a rope", "f3", "toy-ball", 210_000, "Dogs, Cats", "Rubber ball on a rope for fetch and gum massage."),
    good("p7", "Red dog hoodie", "f4", "hoodie-red", 650_000, "Dogs", "Warm, soft hoodie for chilly days.", { ...sizes, badge: "New" }),
    good("p8", "Grey dog hoodie", "f4", "hoodie-grey", 650_000, "Dogs", "Comfy cotton hoodie with a fun print.", sizes),
    good("p9", "Dog tees (3 pack)", "f4", "tshirts", 820_000, "Dogs", "Three cool cotton tees for summer.", sizes),
    good("p10", "Double feeding bowl", "f5", "bowl-green", 320_000, "Dogs, Cats, Small pets", "Food and water on one non-slip, washable stand.", { featured: true }),
    good("p11", "Cosy cave bed", "f5", "bed-cave", 1_450_000, "Cats, Dogs", "A covered, warm bed for cats and small dogs.", { featured: true }),
    good("p12", "Round fleece bed", "f5", "bed-round", 990_000, "Cats, Dogs", "Soft round bed with a raised rim for deep sleep.", { salePrice: 850_000, saleEndsAt: soon(3) }),
    good("p13", "Pink plush bed", "f5", "bed-pink", 1_100_000, "Cats", "Fluffy plush bed cats can't resist.", { badge: "Bestseller" }),
    good("p14", "Cat dry food", "f1", "food-burns", 1_050_000, "Cats", "Complete cat food with salmon for healthy skin and coat.", { specs: [w("1.5 kg")] }),
    good("p15", "Mixed bird seed", "f1", "food-lily", 260_000, "Birds", "Nutritious seed mix for budgies, canaries and parrots.", { specs: [w("500 g")] }),
    good("p16", "Hamster & rabbit mix", "f1", "food-bakers", 310_000, "Small pets", "Grains and dried veg for hamsters, rabbits and guinea pigs."),
  ];
  const svc = (id: string, name: string, pic: string, price: number, text: string, specs: { label: string; value: string }[]): Product => ({ id, name, categoryId: "s1", price, images: [pic], description: text, specs });
  const services: Product[] = [
    svc("v1", "Grooming & bath", png("svc-groom"), 650_000, "Bath with a gentle shampoo, haircut, nail trim and ear clean — patiently, with no stress.", [{ label: "Duration", value: "60–90 minutes" }]),
    svc("v2", "Training", img("svc-train"), 900_000, "Basic commands, socialising and behaviour work, all reward-based.", [{ label: "Duration", value: "45 minutes" }, { label: "Card colour", value: "#439900" }]),
    svc("v3", "Pet hotel", img("svc-hotel"), 450_000, "Day-and-night care in clean, warm rooms, with meals and a daily walk; per night.", [{ label: "Duration", value: "Per night" }, { label: "Card colour", value: "#F36C42" }]),
    svc("v4", "Walks & outings", png("svc-walk"), 250_000, "A daily walk for your dog in the park, at a time that suits you.", [{ label: "Duration", value: "45 minutes" }, { label: "Card colour", value: "#A5B1F2" }]),
  ];
  const feats = (...on: boolean[]) => ["Bath & dry", "Nail trim", "Haircut", "Ear & teeth clean", "Vet check"].map((label, k) => ({ label, value: on[k] ? "Included" : "No" }));
  const plans: Product[] = [
    { id: "m1", name: "Basic", categoryId: "s2", price: 590_000, badge: "Monthly", images: [], specs: feats(true, true, false, false, false) },
    { id: "m2", name: "Plus", categoryId: "s2", price: 1_190_000, badge: "Monthly", images: [], specs: feats(true, true, true, true, false) },
    { id: "m3", name: "Premium", categoryId: "s2", price: 1_790_000, badge: "Monthly", images: [], specs: feats(true, true, true, true, true) },
  ];
  const post = (t: string) => `${t}\n\nEvery pet is different, so watch how yours reacts and ask us or your vet whenever you're unsure. Small daily habits — fresh water, regular play, a calm place to sleep — make the biggest difference.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Wagwell",
      jobTitle: "Pet shop & pet care",
      avatarUrl: "",
      email: "info@example.com",
      phone: "021 1234 5678",
      location: "100 Shariati St, Tehran",
      summary: "Wagwell: food, toys and gear for dogs, cats, birds and small pets — plus grooming, boarding and training.",
      links: [
        { id: "pa1", type: "instagram", url: "https://instagram.com/example" },
        { id: "pa2", type: "telegram", url: "https://t.me/example" },
        { id: "pa3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      address: "100 Shariati St, Tehran",
      contactNote: "Every day, 9 am – 10 pm",
      contactTitle: "Questions? Just ask",
      contactText: "Orders, grooming or boarding bookings, anything at all — leave a message or call us.",
      mapUrl: "https://www.openstreetmap.org/?mlat=35.77420&mlon=51.44480#map=16/35.77420/51.44480",
      heroImage: img("about-hero"),
      aboutTitle: "We're crazy about animals",
      aboutText: "Wagwell was started by people with dogs and cats of their own. We try every product on our own pets before it goes on the shelf.",
      aboutImage: img("why"),
      aboutCaption: "Why *Wagwell*?",
      gallery: [
        { id: "t1", title: "Dr Sara Mohammadi", image: img("team1"), description: "Vet & manager" },
        { id: "t2", title: "Maryam Rezaei", image: img("team2"), description: "Pet groomer" },
        { id: "t3", title: "Negar Ahmadi", image: img("team3"), description: "Boarding & care lead" },
      ],
      testimonials: [
        { id: "q1", name: "Mina Karimi", role: "Poppy's human", text: "My order came the next day and our pup loves the new food. Lovely packaging too!", rating: 5 },
        { id: "q2", name: "Ali Hosseini", role: "Cat owner", text: "I took my cat for grooming — so patient, and they sent before-and-after photos.", rating: 5 },
        { id: "q3", name: "Niloofar Sadeghi", role: "Hotel guest", text: "We were away for a week and our dog stayed at Wagwell. Photos and videos every day!", rating: 5 },
      ],
      shop: {
        categories: cats,
        products: [...goods, ...services, ...plans],
        showcaseCategoryId: "s1",
        plansCategoryId: "s2",
        heroImage: img("hero"),
        heroKicker: "30% off",
        heroTitle: "Food & gear\nfor happy pets",
        heroText: "Everything your little friend needs",
        banners: [
          { id: "b1", image: img("sale1"), kicker: "Sale", title: "30%", text: "Pet gear" },
          { id: "b2", image: img("sale2"), kicker: "Sale", title: "20%", text: "Food & treats" },
          { id: "b3", image: img("sale3"), kicker: "Sale", title: "50%", text: "Health & hygiene" },
        ],
        showcaseTitle: "New in",
        showcaseText: "The latest for dogs, cats, birds and small pets",
        promoTitle: "This *week's* special",
        promoText: "Up to 30% off food, beds and toys — until the end of the week.",
        newImage: png("pets-box"),
        bestTitle: "Bestsellers",
        bestText: "What our customers love most",
        discoverTitle: "What we *do*",
        lookText: "Caring for pets and their people since 2016, with a vet, groomers, experienced carers and genuine products.",
        lookImage: img("news"),
        newsletterTitle: "Hear about *deals* first",
        newsletterText: "Leave your email to hear about offers and new arrivals before anyone else.",
        discountTitle: "Grooming & *care* packages",
        perks: [
          { id: "k1", title: "Free delivery", text: "On orders over 1 million toman" },
          { id: "k2", title: "Opening hours", text: "Every day, 9 am – 10 pm" },
          { id: "k3", title: "Gift cards", text: "For friends with pets" },
        ],
        stats: [
          { id: "st1", value: "98%", label: "happy with grooming & care" },
          { id: "st2", value: "95%", label: "orders delivered on time" },
          { id: "st3", value: "90%", label: "customers who come back" },
        ],
        coupons: [{ id: "c1", code: "WAG10", percent: 10, maxDiscount: 300_000, active: true }],
        schedule: { ...petSchedule(), closed: [] },
        faqTitle: "Questions & answers",
        faq: [
          { id: "fq1", q: "When will my order arrive?", a: "Same or next day in Tehran; 2–4 working days elsewhere." },
          { id: "fq2", q: "Do vaccinations need to be up to date for grooming?", a: "Yes — please bring the vaccination card." },
        ],
        pages: [{ id: "pg1", slug: "rules", title: "Hotel terms", text: "Pets need up-to-date vaccinations.\n\nYou're welcome to bring your pet's usual food and a favourite toy." }],
        posts: [
          { id: "w1", title: "Small habits that keep your dog healthy", image: img("post1"), date: ago(4), author: "Dr Sara Mohammadi", category: "Dogs & cats", excerpt: "A few simple habits that add years to your dog's life.", text: post("A few simple habits can add healthy years to your dog's life.") },
          { id: "w2", title: "Why do cats sleep so much?", image: img("post2"), date: ago(11), author: "Negar Ahmadi", category: "Cats", text: post("Cats sleep up to 16 hours a day — here's why that's normal.") },
          { id: "w3", title: "Why do dogs play?", image: img("post3"), date: ago(19), author: "Maryam Rezaei", category: "Training", text: post("For dogs, play is learning, exercise and bonding all in one.") },
        ],
        shippingFee: 70_000,
        freeShippingFrom: 1_000_000,
        paymentNote: "Payment is by card transfer for now: after you order, we'll call to confirm and give you the card number.",
        orderNote: "Order placed — we'll call you soon to arrange delivery.",
      },
    },
  };
}
