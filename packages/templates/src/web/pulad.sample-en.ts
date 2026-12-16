// English sample for the gym template ("Forgefit"): its own names and wording. The logo is the gym's
// name in text (the Persian sample's placeholder logo image carries the old name).
import { gymDefaults, type Product, type ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function puladSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`pl-${n}`);
  const day = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  const ago = (days: number) => day(-days);
  const S = 6, U = 0, M = 1, T = 2, W = 3, H = 4, F = 5; // Saturday … Friday, as JavaScript counts them
  const cats = [
    { id: "g1", name: "Classes" },
    { id: "g2", name: "Memberships" },
    { id: "g3", name: "Supplements", image: img("p-protein") },
    { id: "g4", name: "Gear", image: img("p-dumbbell") },
    { id: "g5", name: "Sportswear", image: img("p-hoodie") },
  ];
  const cls = (id: string, name: string, image: string[], coach: string, sessions: [number, string][], price: number, about: string, why: string[], extra: Partial<Product> = {}): Product => ({
    id, name, categoryId: "g1", price, badge: "Monthly", stock: 15, images: image.map(img),
    sessions: sessions.map(([d, time]) => ({ day: d, time })),
    description: `${about}\nEvery session starts with a warm-up and ends with a cool-down and stretch; your coach is with you throughout and scales each move to your fitness.\n${why.map((w) => `- ${w}`).join("\n")}`,
    specs: [
      { label: "Coach", value: coach },
      { label: "Session length", value: "60 minutes" },
      { label: "Level", value: "All levels" },
    ],
    ...extra,
  });
  const classes: Product[] = [
    cls("k1", "Burn Lab", ["class-hero", "class2"], "Ali Rezaei", [[S, "08:00"], [M, "08:00"], [W, "18:00"]], 1_800_000, "High-intensity cardio and strength work to burn fat and lift your fitness.", ["Burns calories long after the session", "Builds stamina fast", "Fun, music-driven workouts", "Suits every fitness level"]),
    cls("k2", "Strength & Size", ["post4", "post1"], "Reza Karimi", [[U, "17:00"], [T, "17:00"], [H, "10:00"]], 2_200_000, "A strength plan with weights and machines for building muscle the right way.", ["Progressive, structured programme", "Technique checked every set", "Clear results you can track"]),
    cls("k3", "Yoga & Stretch", ["svc2", "stretch"], "Amir Hosseini", [[S, "10:00"], [M, "19:00"], [W, "10:00"]], 1_500_000, "Yoga and stretching for flexibility, better breathing and a calm mind.", ["Eases back and neck tension", "Improves posture", "A calm break in your week"]),
    cls("k4", "Suspension & Cross Training", ["video", "post5"], "Mohammad Ahmadi", [[U, "19:30"], [T, "19:30"], [F, "09:00"]], 2_000_000, "Functional training with suspension straps, ropes and kettlebells.", ["Whole-body strength", "Short, intense and varied", "Great team energy"]),
    cls("k5", "Boxing Basics", ["post10", "post9"], "Hossein Moradi", [[M, "20:30"], [H, "18:00"]], 2_100_000, "Core boxing technique, bag work and speed-and-reaction drills.", ["Real self-defence skills", "Huge cardio workout", "A great stress release"]),
    cls("k6", "Personal Training (PT)", ["post7", "post3"], "Mahdi Nouri", [[S, "16:00"], [T, "11:00"], [H, "16:00"]], 4_500_000, "One-to-one sessions with a coach, with your own training and nutrition plan.", ["A plan built just for you", "Weekly progress check-ins", "Fastest route to your goal"], { stock: 2, specs: [{ label: "Coach", value: "Mahdi Nouri" }, { label: "Session length", value: "60 minutes" }, { label: "Level", value: "Personal" }] }),
  ];
  const feats = (...on: boolean[]) => ["Training plan", "Sauna & jacuzzi", "Personal coach", "Nutrition advice", "Pool", "Group classes"].map((label, k) => ({ label, value: on[k] ? "Included" : "No" }));
  const plans: Product[] = [
    { id: "m1", name: "Starter", categoryId: "g2", price: 1_500_000, badge: "1 month", images: [], description: "To get going", specs: feats(true, true, false, false, false, false) },
    { id: "m2", name: "Standard", categoryId: "g2", price: 3_900_000, badge: "3 months", images: [], description: "Most popular", specs: feats(true, true, true, true, false, false) },
    { id: "m3", name: "Premium", categoryId: "g2", price: 7_200_000, badge: "6 months", images: [], description: "Everything in one plan", specs: feats(true, true, true, true, true, true) },
    { id: "m4", name: "Annual", categoryId: "g2", price: 12_500_000, salePrice: 11_000_000, saleEndsAt: new Date(Date.now() + 6 * 86400000).toISOString(), badge: "12 months", images: [], description: "Best value", specs: feats(true, true, true, true, true, true) },
  ];
  const sizes = { options: [{ name: "Size", values: ["S", "M", "L", "XL"].map((label) => ({ label })) }] };
  const good = (id: string, name: string, cat: string, pic: string, price: number, text: string, extra: Partial<Product> = {}): Product => ({ id, name, categoryId: cat, price, images: [img(`p-${pic}`)], description: text, ...extra });
  const goods: Product[] = [
    good("p1", "Whey protein, 2 kg", "g3", "protein", 3_400_000, "Whey for recovery and muscle growth — 24 g protein per scoop.", { badge: "Bestseller" }),
    good("p2", "5 kg dumbbells (pair)", "g4", "dumbbell", 1_650_000, "Coated dumbbells with non-slip grips for home workouts.", { salePrice: 1_350_000, saleEndsAt: new Date(Date.now() + 3 * 86400000).toISOString() }),
    good("p3", "Sports smartwatch", "g4", "watch", 4_800_000, "Tracks heart rate, calories and steps; waterproof with a week of battery."),
    good("p4", "Wireless sports headphones", "g4", "speaker", 2_900_000, "Big sound and 20 hours of battery for training with music."),
    good("p5", "Steel bottle, 750 ml", "g4", "bottles", 690_000, "Keeps water cold for up to 12 hours."),
    good("p6", "Shaker bottle", "g4", "bottle", 420_000, "For mixing protein and sports drinks."),
    good("p7", "Fitness band", "g4", "watch2", 1_900_000, "A light band for steps, calories and sleep tracking."),
    good("p8", "Gym bag", "g4", "bag", 1_450_000, "Roomy bag with separate pockets for shoes and towel."),
    good("p9", "Training hoodie", "g5", "hoodie", 1_850_000, "Warm cotton hoodie for before and after training.", sizes),
    good("p10", "Cotton training tee", "g5", "tshirt", 690_000, "Cool, comfy cotton tee.", sizes),
    good("p11", "Dri-fit tee", "g5", "jersey", 890_000, "Quick-dry fabric that wicks sweat away.", sizes),
    good("p12", "Long-sleeve training top", "g5", "sweater", 1_200_000, "A light top for cold-weather sessions.", sizes),
  ];
  const coach = (n: number, title: string, role: string, bio: string) => ({ id: `gc${n}`, title, image: img(`coach${n}`), description: `${role}\n${bio}`, links: "https://instagram.com/example https://t.me/example" });
  const post = (t: string) =>
    `${t}\n\nRegular training is only half the story; enough sleep, water and good food are the other half. Your body builds muscle on rest days, so your week needs one too.\n\nNew to it? Start light with good form and add a little weight each week. Ask a coach to check your technique to stay injury-free.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Forgefit",
      jobTitle: "Fitness club",
      avatarUrl: "",
      email: "info@example.com",
      phone: "021 1234 5678",
      location: "100 Market St, San Francisco",
      summary: "Forgefit: strength, fat-burn, yoga and group classes with experienced coaches, every day of the week.",
      links: [
        { id: "pl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "pl2", type: "telegram", url: "https://t.me/example" },
        { id: "pl3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      address: "100 Market St, San Francisco, CA 94105",
      contactNote: "Sat–Thu, 6 am – 11 pm",
      contactTitle: "Contact the gym",
      contactText: "Free consultation, a trial session or any question — leave a message or give us a call.",
      mapUrl: "https://www.openstreetmap.org/?mlat=35.75750&mlon=51.40970#map=16/35.75750/51.40970",
      heroImage: img("round-small"),
      aboutImage: img("round-big"),
      aboutCaption: "We know what you need",
      aboutTitle: "Build the body you want *right here*",
      aboutText: "Over 50 group sessions a week, for every age and level. Everyone belongs here — whether you're just starting or already competing.",
      gallery: [
        coach(1, "Ali Rezaei", "Fat-burn coach", "Federation-certified, with 12 years helping people lose weight and keep it off."),
        coach(2, "Mohammad Ahmadi", "Cross-training coach", "Functional training specialist — short, intense, high-energy programmes."),
        coach(3, "Amir Hosseini", "Yoga coach", "Yoga and corrective movement to make your body more flexible and less sore."),
        coach(4, "Reza Karimi", "Strength coach", "Former provincial bodybuilding champion; expert in building muscle properly."),
        coach(5, "Hossein Moradi", "Boxing coach", "Boxing and conditioning coach with 8 years of teaching."),
        coach(6, "Mahdi Nouri", "Personal trainer", "Writes your own training and nutrition plan and tracks progress week by week."),
        coach(7, "Saeed Kazemi", "Conditioning coach", "Endurance training and preparation for fitness tests."),
        coach(8, "Nima Sadeghi", "Nutrition coach", "Sports nutritionist who matches your meals to your training."),
      ],
      testimonials: [
        { id: "pt1", name: "Behrouz Rahimi", role: "Member since 2022", text: "My best days are training days here — I lost 14 kg in six months and the coaches kept me going the whole way.", image: img("svc1"), rating: 5 },
        { id: "pt2", name: "Kamran Sharifi", role: "Member since 2023", text: "Great for fat loss and getting fit — the coaches really follow up.", image: img("post3"), rating: 5 },
      ],
      shop: {
        categories: cats,
        products: [...classes, ...plans, ...goods],
        showcaseCategoryId: "g1",
        plansCategoryId: "g2",
        heroImage: img("hero"),
        heroKicker: "Get 100% stronger with our coaches",
        heroTitle: "Where strong\nbodies are\nmade",
        discoverTitle: "Reach *amazing results* with us",
        banners: [
          { id: "pb1", image: img("svc1"), title: "Strength" },
          { id: "pb2", image: img("svc2"), title: "Yoga" },
          { id: "pb3", image: img("video"), title: "A gym that can change your life" },
        ],
        promoTitle: "Why *Forgefit*?",
        promoText: "A gym built around you — we're sure you'll love it here.",
        lookImage: img("post3"),
        perks: [
          { id: "pk1", title: "Free trial session", text: "50+ group sessions a week; your first one is on us." },
          { id: "pk2", title: "Cardio & strength", text: "New cardio and strength kit for whatever your goal." },
          { id: "pk3", title: "No-commitment plans", text: "Renew or pause your membership whenever you like." },
          { id: "pk4", title: "Extra care", text: "Coaches tailor each plan to your fitness and injury history." },
          { id: "pk5", title: "Meal plans", text: "Sports nutrition advice and meals matched to your training." },
        ],
        showcaseTitle: "What you get with *Forgefit*",
        showcaseText: "Group classes with experienced coaches, every day.",
        bestTitle: "Membership *plans*",
        bestText: "Plenty of plans — find the one that fits your life.",
        discountTitle: "Class *timetable*",
        discoverImage: img("post9"),
        lookTitle: "Train with our coaches and *get inspired*",
        lookText: "Our coaches set each class to your level — pick yours and book online.",
        newText: "Comfort and care for every member",
        newImage: img("care"),
        trendImage: img("bmi"),
        newsletterTitle: "*Autumn* special",
        newsletterText: "Up to two months free with an annual family membership.",
        stats: [
          { id: "ps1", value: "150+", label: "sessions a week" },
          { id: "ps2", value: "4,250+", label: "members" },
          { id: "ps3", value: "2,500+", label: "training plans" },
          { id: "ps4", value: "457+", label: "happy members" },
        ],
        events: [
          { id: "pe1", title: "Members' bench press challenge", image: img("post1"), start: day(9), price: 0 },
          { id: "pe2", title: "Sports nutrition workshop", image: img("food"), start: day(16), price: 450_000 },
          { id: "pe3", title: "Friday morning park run", image: img("post5"), start: day(20), price: 0 },
          { id: "pe4", title: "Boxing bootcamp", image: img("post10"), start: day(27), end: day(31), price: 1_900_000 },
        ],
        coupons: [
          { id: "pq1", code: "FORGE10", percent: 10, maxDiscount: 500_000, active: true },
          { id: "pq2", code: "GEAR15", percent: 15, maxDiscount: 400_000, categoryIds: ["g4", "g5"], active: true },
        ],
        schedule: { ...gymDefaults(), closed: [] },
        faqTitle: "Questions & answers",
        faq: [
          { id: "pf1", q: "Do you offer a trial session?", a: "Yes — the first session of any class is free; book it from the weekly timetable." },
          { id: "pf2", q: "What if I can't make a booked session?", a: "Call at least 3 hours before and we'll move it." },
          { id: "pf3", q: "Can I pause my membership?", a: "Plans of three months or longer can be paused for up to 15 days." },
        ],
        pages: [
          { id: "pp1", slug: "rules", title: "Gym rules", text: "Please bring a towel and indoor training shoes.\n\nPut weights back after use, and be kind to everyone around you." },
        ],
        posts: [
          { id: "pw1", title: "How to start strength training", image: img("post1"), date: ago(3), author: "Ali Rezaei", category: "Training", excerpt: "Where to begin, how often to train and how to stay safe.", text: post("Where to begin, how many sessions a week, and how to keep your form safe.") },
          { id: "pw2", title: "Burn fat faster with mixed training", image: img("post3"), date: ago(9), author: "Mohammad Ahmadi", category: "Fat loss", text: post("Mixing strength and cardio burns more than either on its own.") },
          { id: "pw3", title: "Build stamina on the treadmill", image: img("post4"), date: ago(15), author: "Saeed Kazemi", category: "Cardio", text: post("Interval running on the treadmill lifts stamina in just a few weeks.") },
          { id: "pw4", title: "What to eat before and after training", image: img("food"), date: ago(22), author: "Nima Sadeghi", category: "Nutrition", text: post("A light meal two hours before, and protein soon after.") },
          { id: "pw5", title: "Stretches for better flexibility", image: img("stretch"), date: ago(30), author: "Amir Hosseini", category: "Yoga", text: post("Ten minutes of stretching a day noticeably widens your range of motion.") },
          { id: "pw6", title: "Kettlebells: one weight, whole body", image: img("post8"), date: ago(41), author: "Mohammad Ahmadi", category: "Training", text: post("One kettlebell is enough to train your whole body.") },
        ],
        shippingFee: 90_000,
        freeShippingFrom: 3_000_000,
        paymentNote: "Payment is by card transfer for now: after you order, we'll call to confirm and give you the card number. Class fees are paid at reception.",
        orderNote: "Done — we'll call you soon to arrange everything.",
      },
    },
  };
}
