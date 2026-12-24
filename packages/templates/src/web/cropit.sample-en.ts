// The English sample of the photography studio template: Emma Hayes, a photographer in Chicago.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function cropitSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`cr-${n}`);
  const png = (n: string) => sampleImage(`cr-${n}`, "png");
  const plan = (id: string, name: string, usd: number, photos: number): Product => ({
    id, name, price: $(usd), images: [],
    description: ["Up to one person", "6–7 hours in the studio", "2 outfit changes", `${photos} photos`, "Web-ready photos", "Certificate of completion"].join("\n"),
  });
  const job = (id: string, start: string, position: string) => ({ id, company: "Crop It Studio", position, period: { start, current: false }, highlights: [] });
  const text = "Every shoot is a story for us. Before we start, we talk about the mood you want, then choose the light and the location together.\nIn this post we go behind the scenes of a recent shoot, with a few tips to feel more at ease in front of the camera.";
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Emma Hayes", jobTitle: "Photographer", avatarUrl: png("logo"), email: "studio@example.com", phone: "+1 (312) 555-0157",
      summary: "For over ten years I've been telling people's stories with my camera, from portraits and fashion to nature and travel. Every photo is a moment that won't come again, so I capture it with care, patience and light that suits you.\nIn the studio or anywhere you like, I'm with you so you get photos you'll look at for years.",
      links: [{ id: "sl1", type: "instagram", url: "https://instagram.com/example" }, { id: "sl3", type: "whatsapp", url: "https://wa.me/example" }],
    },
    experience: [
      job("e1", "2016-05", "Winner of the 2016 Photo School Festival"), job("e2", "2015-07", "Nominated for Photographer of the Year"),
      job("e3", "2014-11", "Our photo school's 500th student"), job("e4", "2013-12", "Winner of the Photographers' Battle"),
      job("e5", "2012-09", "New course: The Angle of a Photo"), job("e6", "2011-01", "New prices for our courses"),
    ],
    skills: [
      { id: "k1", name: "Fashion", level: 5 }, { id: "k2", name: "Portrait", level: 5 }, { id: "k3", name: "Nature", level: 4 },
      { id: "k4", name: "Commercial", level: 4 }, { id: "k5", name: "Illustration", level: 3 },
    ],
    site: {
      ...base.site,
      aboutCaption: "A few words about me", aboutImage: img("me"), aboutTitle: "Our mission",
      aboutText: "Our mission is to capture moments worth keeping. Every shoot starts with a conversation about what you want; then we choose the light, the place and the outfits together.\nThe result is photos that look like you: natural, warm and lasting.",
      styleTitle: "Our values",
      styleText: "Honest prices, respect for your time and your privacy: your photos are never published without your permission.\nWe retouch every photo ourselves, and the work isn't done until you're happy.",
      contactText: "To book a shoot, work with us or ask anything, leave a message. We reply within one working day.",
      accentImage: img("mission"), heroImage: img("work2"), signatureImage: png("logo-light"),
      address: "24 West Hubbard Street, Chicago, IL",
      mapUrl: "https://www.openstreetmap.org/?mlat=41.8900&mlon=-87.6300",
      gallery: [
        { id: "g1", title: "Man in a floral shirt", description: "Fashion", image: img("gal1") }, { id: "g2", title: "A sunny day", description: "People", image: img("gal2") },
        { id: "g3", title: "In the woods", description: "Nature", image: img("gal3") }, { id: "g4", title: "Two friends and a bike", description: "People", image: img("gal4") },
        { id: "g5", title: "By the green door", description: "Fashion", image: img("gal5") }, { id: "g6", title: "Yellow glasses", description: "Wedding", image: img("gal6") },
        { id: "g7", title: "In the car", description: "City", image: img("gal7") }, { id: "g8", title: "Orange wall", description: "Fashion", image: img("gal8") },
        ...["ig3", "ig7", "ig4", "ig1", "ig2", "ig6"].map((n, k) => ({ id: `i${k + 1}`, title: "", image: img(n) })),
      ],
      testimonials: [
        { id: "t1", name: "Sarah Miller", role: "Model", image: img("rev1"), text: "My shoot with Emma was one of my best experiences. From the first call to the final photos, everything was patient and careful. I was so relaxed I forgot the camera, and the photos turned out even better than I hoped. We chose the light, the outfits and even where to stand together, and the result had exactly the feel I wanted." },
        { id: "t2", name: "Nicole Adams", role: "Fashion designer", image: img("rev2"), text: "We worked with this studio on our new collection's catalogue: precise, reliable and creative. They sent us scene plans before the shoot, and not a minute was wasted on the day. The photos arrived on time with clean, natural retouching, and our online sales went up a lot. We'll definitely work together again." },
        { id: "t3", name: "Alex Reed", role: "Actor", image: img("rev3"), text: "I took my headshots here for my acting portfolio: great lighting and retouching that stayed natural. The studio is calm and friendly, and the team patiently helped me find my best angles. A few weeks later I was called in for two new roles with these photos. Thank you, team." },
      ],
      clients: ["evanto", "shutterstock", "jquery", "unyson"].map((n, k) => ({ id: `c${k + 1}`, name: n, image: png(`p-${n}`) })),
      shop: {
        slides: [
          { id: "s1", title: "I'm your best photographer", text: "Beautiful, lasting photos for you", image: img("hero1") },
          { id: "s2", title: "Portraits that look like you", text: "Light, color and a feeling you'll remember", image: img("hero2") },
          { id: "s3", title: "Your story in one frame", text: "From the studio to the street, wherever you like", image: img("hero3") },
        ],
        discoverTitle: "Let us tell you about us", discoverImage: img("about-top"),
        bestTitle: "Our flawless services", trendImage: img("services-top"),
        promoTitle: "About our studio",
        promoText: "Our studio started in a small room with an old camera; today a team of photographers, lighting designers and retouchers work side by side.\nJust like on day one, we take every photo with love.",
        newImage: img("work"), newText: "Get to know us better!", lookImage: img("price-bg"),
        categories: [
          { id: "c1", name: "Fashion", image: img("cat1"), text: "Catalogue, lookbook and campaign shoots for clothing brands, with lighting and sets made for each collection." },
          { id: "c2", name: "Portrait", image: img("cat2") },
          { id: "c3", name: "People", image: img("cat3"), text: "Family, friends and couple photos: natural and full of feeling, in the studio or outdoors." },
          { id: "c4", name: "Nature", image: img("cat4"), text: "Landscapes, travel and nature, from mountains and forests to the sea, in the best light of the day." },
          { id: "c5", name: "Beauty", image: img("cat5") }, { id: "c6", name: "City", image: img("cat6") },
          { id: "c7", name: "Lifestyle", image: img("cat7") }, { id: "c8", name: "Product", image: img("cat8") },
        ],
        perks: [
          { id: "v1", title: "Branding", text: "Your brand's visual identity, from product photos to social media images." },
          { id: "v2", title: "Planning & sketches", text: "Before the shoot we plan the scenes and poses together, so the result is spot on." },
          { id: "v3", title: "Photography", text: "Portrait, fashion, family and commercial photography with professional gear." },
          { id: "v4", title: "Retouching", text: "Natural, careful retouching of skin, color and light, without making photos look fake." },
          { id: "v5", title: "Video", text: "Short ads, behind-the-scenes clips and social media videos." },
          { id: "v6", title: "Soundtrack", text: "Choosing and editing the right music for your videos and slideshows." },
        ],
        banners: [
          { id: "tm0", title: "Our team", text: "24 West Hubbard Street, Chicago · +1 (312) 555-0157 · studio@example.com", image: img("team1") },
          { id: "tm1", title: "Ryan Carter", kicker: "Photographer", image: img("team2") }, { id: "tm2", title: "Mia Sanders", kicker: "Lighting designer", image: img("team3") },
          { id: "tm3", title: "Noah Brooks", kicker: "Retoucher", image: img("team4") }, { id: "tm4", title: "Lily Evans", kicker: "Makeup artist", image: img("team5") },
          { id: "tm5", title: "Sam Turner", kicker: "Videographer", image: img("team6") }, { id: "tm6", title: "Chloe Price", kicker: "Stylist", image: img("team7") },
        ],
        products: [plan("pl1", "Creative package", 290, 520), plan("pl2", "Professional package", 390, 320), plan("pl3", "Premium package", 520, 520)],
        posts: [
          { id: "b1", title: "We believe in our dream", image: img("blog1"), date: "2026-10-16", author: "Emma", category: "People", text },
          { id: "b2", title: "Natural light or studio light?", image: img("blog2"), date: "2026-09-28", author: "Emma", category: "Fashion", text },
          { id: "b3", title: "What to wear for a portrait shoot", image: img("blog3"), date: "2026-09-02", author: "Emma", category: "Portrait", text },
          { id: "b4", title: "A sunny day in the city", image: img("blog4"), date: "2026-08-18", author: "Emma", category: "City", text },
          { id: "b5", title: "Poses that look natural", image: img("blog5"), date: "2026-07-30", author: "Emma", category: "Fashion", text },
          { id: "b6", title: "Street photography for beginners", image: img("blog6"), date: "2026-07-11", author: "Emma", category: "City", text },
        ],
        faq: [],
      },
    },
  };
}
