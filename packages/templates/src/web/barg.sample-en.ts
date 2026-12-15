// English sample for the bookshop template ("Inkleaf"): its own titles, authors and wording.
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function bargSampleEn(): ResumeData {
  const base = sampleResume("en");
  const book = (n: string) => sampleImage(`brg-book-${n}`);
  const img = (n: string) => sampleImage(`brg-${n}`);
  const icon = (n: string) => sampleImage(`brg-cat-${n}`, "svg");
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  const who = ["Simin Afshar", "Kaveh Radmanesh", "Negar Sadri", "Arash Kiani", "Mahsa Nouri", "Bahram Sotoudeh", "Reza Amini", "Leila Farahmand"];
  const specs = (author: string, genre: string, pages: string, year: string) => [
    { label: "Author", value: author },
    { label: "Genre", value: genre },
    { label: "Pages", value: pages },
    { label: "Published", value: year },
  ];
  const covers = (soft: number, hard: number) => ({
    options: [{ name: "Format", values: [{ label: "Paperback" }, { label: "Hardcover" }] }],
    variants: [
      { key: "Paperback", price: soft },
      { key: "Hardcover", price: hard },
    ],
  });
  const text = (first: string) => `${first}\nA gripping story with characters who stay with you long after the last page. A smooth, carefully edited edition, beautifully printed and bound.`;
  const products: Product[] = [
    { id: "b1", name: "The Witch Comes Home", categoryId: "k8", price: 395000, salePrice: 292000, stock: 18, featured: true, images: [book("sorcery")], description: text("A woman faces forbidden magic to save her family."), specs: specs(who[0]!, "Novel", "384", "2024") },
    { id: "b2", name: "Blank Pages", categoryId: "k3", price: 245000, stock: 22, featured: true, images: [book("erasure")], description: text("A sharp satire about a writer fed up with clichés."), specs: specs(who[1]!, "Satire", "296", "2023") },
    { id: "b3", name: "Song of the Siege", categoryId: "k6", price: 420000, stock: 9, featured: true, images: [book("iliad")], description: text("The timeless epic of a city under siege, in a fresh translation."), specs: specs(who[2]!, "Epic", "640", "2022") },
    { id: "b4", name: "What We're Owed", categoryId: "k2", price: 280000, stock: 14, featured: true, images: [book("entitlement")], description: text("A young woman in a big city, and the family that tests her."), specs: specs(who[3]!, "Novel", "320", "2024") },
    { id: "b5", name: "Murder by Moonlight", categoryId: "k1", price: 259000, stock: 30, featured: true, images: [book("moonlit")], description: text("A night-time mystery in a remote village where nobody is innocent."), specs: specs(who[4]!, "Crime", "272", "2023") },
    { id: "b6", name: "Roped In", categoryId: "k4", price: 319000, stock: 12, featured: true, images: [book("lassoed")], description: text("A sudden romance out on the wide open plains."), specs: specs(who[5]!, "Romance", "348", "2024") },
    { id: "b7", name: "A Table Set for Two", categoryId: "k3", price: 230000, stock: 25, images: [book("table")], description: text("Short stories about meetings that never quite finish."), specs: specs(who[6]!, "Short stories", "256", "2022") },
    { id: "b8", name: "The Glass Crown", categoryId: "k8", price: 285000, stock: 16, images: [book("throne")], description: text("A girl must win a deadly contest to earn her freedom."), specs: specs(who[7]!, "Fantasy", "416", "2023"), ...covers(285000, 345000) },
    { id: "b9", name: "Saint of Bright Doors", categoryId: "k8", price: 329000, stock: 11, images: [book("saint")], description: text("Raised to be a killer, a boy chooses another road."), specs: specs(who[0]!, "Fantasy", "360", "2024") },
    { id: "b10", name: "Remember the Girl", categoryId: "k1", price: 299000, salePrice: 149000, stock: 20, images: [book("girl")], description: text("A twenty-year-old secret wakes up when an old friend returns."), specs: specs(who[1]!, "Crime", "312", "2023"), badge: "Half price" },
    { id: "b11", name: "Swords & Steamed Milk", categoryId: "k8", price: 340000, salePrice: 276000, stock: 15, images: [book("legends")], description: text("A retired warrior who just wants to open a little café."), specs: specs(who[2]!, "Fantasy", "304", "2023") },
    { id: "b12", name: "Notes in the Margin", categoryId: "k4", price: 268000, salePrice: 134000, stock: 19, images: [book("swap")], description: text("Two strangers fall for each other through notes left in library books."), specs: specs(who[3]!, "Romance", "288", "2024") },
    { id: "b13", name: "Bitten Weekend", categoryId: "k1", price: 255000, salePrice: 212000, stock: 13, images: [book("thirsty")], description: text("A weekend away turns into a vampire nightmare."), specs: specs(who[4]!, "Horror", "264", "2023") },
    { id: "b14", name: "Voyage of the Cursed", categoryId: "k8", price: 315000, salePrice: 158000, stock: 10, images: [book("voyage")], description: text("A murder on board a ship nobody can leave."), specs: specs(who[5]!, "Fantasy", "512", "2024"), ...covers(158000, 210000) },
    { id: "b15", name: "The Quiet Zone", categoryId: "k3", price: 335000, stock: 8, images: [book("absolution")], description: text("An expedition into a place where nature's rules stop working."), specs: specs(who[6]!, "Sci-fi", "448", "2024") },
    { id: "b16", name: "Last Light Mission", categoryId: "k3", price: 365000, stock: 21, images: [book("hailmary")], description: text("A lone astronaut must win back his memory to save the Earth."), specs: specs(who[7]!, "Sci-fi", "496", "2023") },
    { id: "b17", name: "The Deep Playground", categoryId: "k7", price: 298000, stock: 17, images: [book("playground")], description: text("A novelised life of a diver who called the ocean home."), specs: specs(who[0]!, "Biography", "392", "2024") },
  ];
  const post = (id: string, title: string, n: number, days: number, category: string) => ({
    id,
    title,
    image: img(`post${n}`),
    date: ago(days),
    author: "The Inkleaf team",
    category,
    text: "A bookshop is more than a place to buy books — it's where you find someone to talk to, discover new writers and spend a quiet hour.\n\nHere we share a few of our own stories and our readers' tips, and introduce some books we think deserve a spot on your shelf.",
  });
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Inkleaf",
      jobTitle: "Online bookshop",
      avatarUrl: "",
      location: "Tehran",
      email: "info@example.com",
      phone: "021 0000 0000",
      summary: "",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "telegram", url: "https://t.me/example" },
      ],
    },
    site: {
      ...base.site,
      heroImage: img("post1"),
      aboutText: "Inkleaf brings readers of every age together — good books, honest recommendations and meet-ups with the authors they love.",
      address: "12 Enghelab St, opposite the university, Tehran",
      contactTitle: "Send us a note",
      contactText: "Fill in the form, choose a subject and write your question or idea — we'll get back to you soon.",
      aboutTitle: "Our stores",
      styleTitle: "News & events",
      mapUrl: "https://www.openstreetmap.org/#map=15/35.7010/51.3910",
      gallery: [
        { id: "st1", title: "Enghelab store", image: img("post6"), description: "12 Enghelab St, Tehran\n021 0000 0000\nSat–Thu: 9 am – 9 pm\nFri: 10 am – 6 pm" },
        { id: "st2", title: "Tajrish store", image: img("post5"), description: "Book Arcade, Tajrish Square, Tehran\n021 0000 0001\nSat–Thu: 9 am – 9 pm\nFri: 10 am – 6 pm" },
      ],
      clients: who.map((name, k) => ({ id: `a${k + 1}`, name, image: img(`author${k + 1}`) })),
      testimonials: [
        { id: "t1", name: "Sara M.", role: "Packed with care", text: "The books arrived well packed and in perfect shape. I asked a question about the author afterwards and got an answer fast.", rating: 5 },
        { id: "t2", name: "Morteza K.", role: "My favourite bookshop!", text: "So glad to find a shop that stocks the less-known titles too. Great packaging, and the order came right on time.", rating: 5 },
        { id: "t3", name: "Parisa R.", role: "Great books, great advice", text: "A wide range of books, and the staff are kind and genuinely helpful. A really memorable shop.", rating: 5 },
        { id: "t4", name: "Ali N.", role: "A reader's hideaway", text: "Every visit feels like diving into a world of ideas. The quality and the care for customers are second to none.", rating: 4 },
        { id: "t5", name: "Nazanin H.", role: "Speedy delivery", text: "My order came the next day, and they were exactly the editions I wanted. I'll be back.", rating: 5 },
      ],
      shop: {
        announcements: ["Every book at least 10% under cover price, every day", "Free delivery on orders over 1 million toman"],
        heroKicker: "A fresh collection",
        promoText: "15% off",
        slides: [
          { id: "s1", title: "The world of young-adult fiction", text: "Up to 15% off this season's new arrivals.", image: sampleImage("brg-slide1", "png") },
          { id: "s2", title: "Chillers from authors you love", text: "Don't miss the newest, most gripping reads.", image: sampleImage("brg-slide2", "png") },
          { id: "s3", title: "Books for long nights", text: "Stories you won't be able to put down.", image: sampleImage("brg-slide3", "png") },
        ],
        stats: [
          { id: "n1", value: "15,254", label: "titles" },
          { id: "n2", value: "1,258", label: "authors" },
          { id: "n3", value: "20,898", label: "books sold" },
          { id: "n4", value: "97%", label: "happy readers" },
        ],
        newTitle: "This week's picks",
        discoverTitle: "Popular shelves",
        bestTitle: "Selling fast right now",
        bestText: "Find your next favourite — from bestsellers to newcomers, picture books and crime to sci-fi.",
        discountTitle: "Half-price books",
        lookTitle: "Picked for you",
        showcaseTitle: "Favourite authors",
        promoTitle: "Readers say",
        newText: "Pre-order the newest books on their way, right now!",
        banners: [
          { id: "w1", image: img("thriller"), kicker: "Our best collection", title: "The most loved thrillers", text: "Our pick of the best page-turners of all time." },
          { id: "p1", image: img("promo1"), kicker: "Games, anime, life", title: "Collector's shelf" },
          { id: "p2", image: img("promo2"), kicker: "New this week", title: "The truth is in here" },
          { id: "p3", image: img("promo3"), kicker: "Fiction bestsellers", title: "Beneath the water" },
        ],
        lookProductId: "b13",
        perks: [
          { id: "f1", title: "Fast delivery", text: "Free on orders over 1 million" },
          { id: "f2", title: "Fair prices & gifts", text: "Gift wrapping on every order" },
          { id: "f3", title: "Daily deal", text: "A new book on special offer every day" },
          { id: "f4", title: "Click & collect", text: "Order online, pick up at your nearest store" },
        ],
        newsletterTitle: "Be first to know",
        newsletterText: "Join our newsletter for new books, offers and events near you.",
        faqTitle: "Questions & answers",
        faq: [
          { id: "q1", q: "How long will my order take?", a: "One working day in Tehran, two to four working days elsewhere." },
          { id: "q2", q: "The book I want is out of stock — what now?", a: "Send us the title from the contact page; if we can get it, we'll let you know." },
          { id: "q3", q: "Can I return a book?", a: "Unused books in good condition can be returned within seven days of delivery." },
        ],
        pages: [
          { id: "pg1", slug: "about", title: "About us", text: "Inkleaf is an independent bookshop that started in 2016 with one small shelf. Today we carry thousands of titles, and we still read and choose every book ourselves." },
          { id: "pg2", slug: "shipping", title: "Delivery", text: "Orders ship in sturdy packaging by express post or courier. The delivery fee is shown in your basket." },
          { id: "pg3", slug: "terms", title: "Terms", text: "Placing an order means you accept these terms. Prices are in toman and fixed at the moment you order." },
          { id: "pg4", slug: "privacy", title: "Privacy", text: "The details you enter are used only for delivery and support, and are never shared." },
        ],
        posts: [
          post("n1", "Reading clubs and book meet-ups near you", 1, 2, "Ideas"),
          post("n2", "Three reasons paper books are here to stay", 2, 5, "Notes"),
          post("n3", "How your books reach you safe and fast", 3, 9, "Behind the scenes"),
          post("n4", "Five crime novels you shouldn't miss", 4, 13, "Book picks"),
          post("n5", "Our day at this year's book fair", 5, 20, "Events"),
          post("n6", "Is it embarrassing for adults to read kids' books?", 6, 27, "Notes"),
        ],
        categories: [
          { id: "k1", name: "Horror & crime", image: icon("horror") },
          { id: "k2", name: "Family", image: icon("family") },
          { id: "k3", name: "Fiction", image: icon("fiction") },
          { id: "k4", name: "Romance", image: icon("romance") },
          { id: "k5", name: "Kids", image: icon("kids") },
          { id: "k6", name: "History", image: icon("history") },
          { id: "k7", name: "Biography", image: icon("biography") },
          { id: "k8", name: "Fantasy", image: icon("fantasy") },
        ],
        products: [...products, { id: "b18", name: "ABC of Stories", categoryId: "k5", price: 145000, stock: 40, images: [book("swap")], description: text("A colourful book for children just starting to read."), specs: specs(who[1]!, "Kids", "96", "2024"), hidden: true }],
        shippingFee: 45000,
        freeShippingFrom: 1000000,
        coupons: [{ id: "d1", code: "INK10", percent: 10, maxDiscount: 100000, active: true }],
        paymentNote: "After you order, we'll call to arrange payment (card transfer or pay on delivery).",
        orderNote: "Your order is in — we'll call you soon to arrange delivery.",
        trustLogos: [1, 2, 3, 4, 5].map((n) => ({ id: `t${n}`, image: sampleImage(`gg-pay${n}`, "svg") })),
      },
    },
  };
}
