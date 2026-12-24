// The English sample of the guesthouse template: "Orange Grove", a boutique guesthouse in Santa Fe.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { stayDefaults } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function narenjSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`nr-${n}`);
  const soon = (days: number) => new Date(Date.now() + days * 86400000).toISOString();
  const common = ["Wi-Fi", "Towels & linen", "Hair dryer"];
  const room = (id: string, name: string, cat: string, usd: number, guests: number, area: string, bed: string, pics: string[], amen: string[], text: string, extra: Partial<Product> = {}): Product => ({
    id, name, categoryId: cat, price: $(usd), weekendPrice: $(Math.round(usd * 1.2)), images: pics.map(img), stock: 1, maxGuests: guests,
    amenities: [...common, ...amen], specs: [{ label: "Size", value: area }, { label: "Bed", value: bed }], description: text, ...extra,
  });
  const products: Product[] = [
    room("loft", "Art Loft", "c1", 120, 2, "375 sq ft", "One double bed", ["room-loft"], ["Desk", "Breakfast"], "A quiet loft with a desk facing the light, for trips with a little work and a lot of calm.\nThe walls are full of local artists' work and the windows open onto a leafy lane."),
    room("mancini", "Sunlight Suite", "c2", 165, 3, "590 sq ft", "One double and a sofa bed", ["room-mancini", "central-top-1"], ["Kitchen", "TV", "Air conditioning"], "A bright suite with a wooden staircase, a roomy lounge and a small kitchen; good for longer stays.", { salePrice: $(139), saleEndsAt: soon(6) }),
    room("modern", "Modern Room", "c1", 110, 2, "320 sq ft", "One double bed", ["room-modern", "modern-top-1", "modern-top-2"], ["Air conditioning", "TV"], "A simple, modern room in warm colors with a comfy bed: everything for a good night's sleep.", { stock: 2 }),
    room("dazzling", "Bright House", "c3", 215, 4, "860 sq ft", "Two double beds", ["room-dazzling", "emma-top"], ["Kitchen", "Fridge", "Parking", "Balcony"], "A whole apartment with two bedrooms and a light-filled lounge, for families and friends."),
    room("orange", "Orange Suite", "c2", 150, 2, "485 sq ft", "One large double bed", ["room-orange"], ["Heating", "Breakfast", "Private bathroom"], "A cozy suite with orange fabrics and walnut wood, a bathtub and a local breakfast in the room."),
    room("central", "Central Apartment", "c3", 185, 4, "750 sq ft", "One double and two singles", ["room-central", "central-top-1", "central-top-2"], ["Kitchen", "TV", "Parking"], "In the heart of town, steps from the plaza: an apartment with a fireplace and everything a home has.", { stock: 2 }),
    room("egizo", "Garden Room", "c1", 95, 2, "300 sq ft", "One double bed", ["room-egizo"], ["Balcony", "Breakfast"], "A small, airy room facing the courtyard and fountain; birds wake you up in the morning."),
    room("emma", "Moonlight Rooms", "c2", 140, 3, "540 sq ft", "One double and one single", ["room-emma", "emma-top"], ["Air conditioning", "Desk"], "Two connected rooms with sheer curtains and soft light, for trips with friends."),
    room("laura", "Lily Villa", "c3", 265, 6, "1,290 sq ft", "Three double beds", ["room-laura"], ["Kitchen", "Fridge", "Parking", "Pet friendly"], "A two-story villa with a green courtyard and a full kitchen, for large families.", { salePrice: $(235) }),
    room("maisonette", "Wooden Maisonette", "c2", 195, 2, "645 sq ft", "One double bed with a canopy", ["room-maisonette", "maisonette-top-1", "maisonette-top-2"], ["Private bathroom", "Balcony", "Breakfast"], "A duplex suite with a wooden ceiling and a stone bathroom: our most romantic room."),
  ];
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Orange Grove", avatarUrl: "", jobTitle: "Boutique guesthouse", email: "hello@example.com", phone: "+1 (505) 555-0172", location: "Santa Fe",
      summary: "Welcome to Orange Grove, where calm comes first. Cozy rooms, easy booking and warm hosting in the heart of Santa Fe.",
      links: [{ id: "nl1", type: "instagram", url: "https://instagram.com/example" }, { id: "nl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    experience: [], education: [], projects: [], certificates: [],
    site: {
      ...base.site,
      address: "12 Orange Lane, Santa Fe, NM",
      contactNote: "Every day, 8 am to 11 pm",
      contactTitle: "Get in touch",
      contactText: "For group bookings, special occasions or any question, leave a message or call us.",
      mapUrl: "https://www.openstreetmap.org/?mlat=35.6870&mlon=-105.9378#map=16/35.6870/-105.9378",
      aboutTitle: "About us",
      aboutText: "Orange Grove is an old house on an old street, lovingly restored so our guests feel at home.\n\nEvery room has its own story, and we serve our local breakfast in the courtyard by the fountain.",
      aboutImage: img("about-room"), heroImage: img("about-hero"), accentImage: img("map"),
      styleTitle: "Since 2015",
      styleText: "Orange Grove started with an old house and a dream: a place where travelers see the town up close, smell the orange blossoms and are welcomed like friends.\n\nToday we have ten rooms and suites, each with its own style, and we still do the hosting ourselves.",
      gallery: [
        { id: "ng1", title: "Walk the old town", image: img("post1"), description: "The plaza, the old churches and the historic lanes, all within walking distance." },
        { id: "ng2", title: "Good food", image: img("menu"), description: "We're happy to recommend the best restaurants and cafés nearby." },
        { id: "ng3", title: "Explore the town", image: img("street"), description: "See the galleries, gardens and museums by bike or on foot." },
      ],
      testimonials: [
        { id: "nt1", name: "Megan Sanders", role: "A great choice", text: "The room was clean and cozy, the courtyard breakfast was amazing and our hosts were kind and always around. We'll be back." },
        { id: "nt2", name: "Adam Kramer", role: "A magical place", text: "Close to the plaza yet quiet. I won't forget the smell of orange blossoms in the morning." },
        { id: "nt3", name: "Sarah & Paul", role: "A trip to remember", text: "We booked the Wooden Maisonette for our honeymoon; everything was ready and perfect." },
      ],
      shop: {
        categories: [{ id: "c1", name: "Rooms", image: "" }, { id: "c2", name: "Suites", image: "" }, { id: "c3", name: "Apartments & villas", image: "" }],
        products,
        slides: [
          { id: "ns1", title: "A stay to remember", text: "Not just a trip: an experience you'll want to come back to again and again.", image: img("hero") },
          { id: "ns2", title: "A home in the heart of town", text: "Steps from the plaza, with the calm of an old house.", image: img("emma-top") },
          { id: "ns3", title: "Good morning, orange blossoms", text: "A local breakfast in the courtyard, by the fountain and the orange trees.", image: img("maisonette-top-1") },
        ],
        banners: [
          { id: "nb1", title: "Breakfast", image: img("breakfast") }, { id: "nb2", title: "Our menu", image: img("menu") },
          { id: "nb3", title: "Check-in & out", image: img("checkin") }, { id: "nb4", title: "Your hosts", image: img("hosts") },
        ],
        perks: [{ id: "np1", title: "Large bed" }, { id: "np2", title: "Fast Wi-Fi" }, { id: "np3", title: "Safe" }, { id: "np4", title: "Bathroom" }, { id: "np5", title: "Gym" }, { id: "np6", title: "Drinks" }],
        lookImage: img("amenities"), newImage: img("street"), newsletterTitle: "Join our weekly newsletter", discoverImage: img("offers-hero"), trendImage: img("contact-hero"),
        promoTitle: "A perfect getaway",
        promoText: "Use the discount codes on this page to make your stay cheaper; enter the code on the room page next to the dates.",
        stats: [
          { id: "nf1", value: "", label: "Top rated", text: "Our guests give us top ratings." },
          { id: "nf2", value: "", label: "Quiet hours", text: "From 11 pm the house is calm and quiet." },
          { id: "nf3", value: "", label: "Best location", text: "In the historic center, close to everything." },
          { id: "nf4", value: "", label: "Free cancellation", text: "Up to three days before check-in, at no cost." },
          { id: "nf5", value: "", label: "Easy payment", text: "Bank transfer or pay on arrival." },
          { id: "nf6", value: "", label: "Special offers", text: "Seasonal and holiday discounts." },
        ],
        extras: [
          { id: "ne1", title: "Local breakfast", price: $(12), per: "guest" }, { id: "ne2", title: "Airport transfer", price: $(30), per: "stay" },
          { id: "ne3", title: "Bike", price: $(10), per: "night" }, { id: "ne4", title: "Room decoration (birthday, anniversary)", price: $(40), per: "stay" },
        ],
        coupons: [
          { id: "nc1", code: "WINTER25", percent: 25, maxDiscount: $(120), endsAt: soon(60), active: true },
          { id: "nc2", code: "SPRING10", percent: 10, minTotal: $(200), active: true },
          { id: "nc3", code: "SPECIAL5", percent: 5, active: true },
        ],
        pages: [
          { id: "npg1", slug: "rules", title: "House rules", text: "No smoking in the rooms.\nNo parties in the rooms.\nAll guests need a photo ID." },
          { id: "npg2", slug: "cancellation", title: "Cancellation policy", text: "Free cancellation up to three days before check-in. After that, one night is charged.\nHoliday bookings are non-refundable." },
        ],
        posts: [
          { id: "nw1", title: "Five great restaurants in the old town", image: img("post1"), date: "2026-10-20", author: "The Orange Grove team", category: "Food", excerpt: "From classic dishes to cozy cafés: places our guests love.", text: "Santa Fe is a town of good food.\n\nHere are five restaurants and cafés within walking distance of Orange Grove that our guests keep praising." },
          { id: "nw2", title: "The best historic stays: from old houses to boutique hotels", image: img("post2"), date: "2026-10-02", author: "The Orange Grove team", category: "Travel", text: "Staying in an old house is a different experience from a hotel.\n\nHere are a few tips for choosing the best historic stay." },
          { id: "nw3", title: "Business trip? Feel at home", image: img("room-egizo"), date: "2026-09-15", author: "The Orange Grove team", category: "Travel", text: "A desk, fast internet and an early breakfast: everything you need for an easy business trip." },
          { id: "nw4", title: "Spring in Santa Fe: where to go", image: img("about-room"), date: "2026-09-01", author: "The Orange Grove team", category: "Guides", text: "The gardens, the galleries and the canyon trails are at their best in spring. Read our three-day plan." },
        ],
        schedule: { ...stayDefaults(), closed: [] },
        paymentNote: "Payment is by bank transfer or on arrival for now; we'll call you to confirm after you book.",
      },
    },
  };
}
