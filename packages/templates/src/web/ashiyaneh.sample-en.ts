// The English sample of the real estate template: "Hearthstone", an agency in the Pacific Northwest.
// Prices are written in currency (50,000 = $1) and turned into dollars by toDollars().
import type { Product, ResumeData } from "@rb/schema";
import { defaultSchedule } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const $ = (usd: number) => usd * 50000;

export function ashiyanehSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`as-${n}`);
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const cats = [
    { id: "t1", name: "Apartments", image: img("h4") },
    { id: "t2", name: "Studios & suites", image: img("h1") },
    { id: "t3", name: "Lofts & penthouses", image: img("h8") },
    { id: "t4", name: "Offices", image: img("h5") },
  ];
  type X = { id: string; name: string; cat: string; pics: string[]; deal: "For sale" | "For rent"; usd: number; city: string; where: string; area: string; beds: string; baths: string; built: string; floor: string; text: string; amen: string[]; featured?: boolean };
  const spots: Record<string, string> = { p1: "47.6200,-122.3190", p2: "47.6510,-122.3500", p3: "45.5290,-122.6820", p4: "47.6230,-122.3380", p5: "47.2700,-122.4900", p6: "45.5720,-122.7270", p7: "47.6370,-122.3570", p8: "47.2600,-122.4470", p9: "45.5190,-122.6800" };
  const mapOf = (id: string) => (spots[id] ? `https://www.openstreetmap.org/?mlat=${spots[id]!.split(",")[0]}&mlon=${spots[id]!.split(",")[1]}#map=16/${spots[id]!.replace(",", "/")}` : undefined);
  const listing = (x: X): Product => ({
    id: x.id,
    name: x.name,
    categoryId: x.cat,
    price: $(x.usd),
    images: x.pics.map(img),
    featured: x.featured,
    mapUrl: mapOf(x.id),
    description: x.text,
    amenities: x.amen,
    specs: [
      { label: "Deal", value: x.deal },
      { label: "City", value: x.city },
      { label: "Address", value: x.where },
      { label: "Size (sq ft)", value: x.area },
      { label: "Bedrooms", value: x.beds },
      { label: "Baths", value: x.baths },
      { label: "Year built", value: x.built },
      { label: "Floor", value: x.floor },
    ],
  });
  const products: Product[] = [
    listing({ id: "p1", name: "Bright apartment with a cozy living room", cat: "t1", pics: ["h4", "h3", "h9"], deal: "For sale", usd: 685000, city: "Seattle", where: "Capitol Hill, Pine Street", area: "1,350", beds: "2", baths: "2", built: "2022", floor: "4 of 6", featured: true, text: "A new, sunny apartment with a large living room and floor-to-ceiling windows facing south.\nOpen kitchen, two bedrooms with built-in closets and a balcony that catches the morning sun.", amen: ["Elevator", "Parking", "Storage", "Balcony", "Floor heating"] }),
    listing({ id: "p2", name: "Furnished studio near the light rail", cat: "t2", pics: ["h1", "h2"], deal: "For rent", usd: 1850, city: "Seattle", where: "Fremont, near the station", area: "590", beds: "1", baths: "1", built: "2019", floor: "2 of 5", featured: true, text: "A fully furnished studio for one or two; just bring your suitcase.\nA five-minute walk to the light rail, close to cafés and local shops.", amen: ["Furnished", "Elevator", "Internet", "Air conditioning"] }),
    listing({ id: "p3", name: "White loft with high ceilings", cat: "t3", pics: ["h8", "h10", "h6"], deal: "For sale", usd: 1150000, city: "Portland", where: "Pearl District, NW 11th Avenue", area: "1,940", beds: "3", baths: "2", built: "2023", floor: "5 of 5", featured: true, text: "A duplex loft with 13-foot ceilings and white walls that spread light through the whole home.\nA private roof terrace with a city view and an island kitchen.", amen: ["Private terrace", "Two parking spots", "Lobby", "Pool", "Smart home"] }),
    listing({ id: "p4", name: "Cozy office for small teams", cat: "t4", pics: ["h5", "h7"], deal: "For rent", usd: 2900, city: "Seattle", where: "South Lake Union, Westlake Ave", area: "970", beds: "2", baths: "1", built: "2018", floor: "7 of 10", text: "A ready office with two work rooms and an open space for six to eight people.\nClose to the highway with easy transit access.", amen: ["Commercial zoning", "Elevator", "Security", "Parking"] }),
    listing({ id: "p5", name: "Family apartment with an open kitchen", cat: "t1", pics: ["h9", "h4"], deal: "For sale", usd: 540000, city: "Tacoma", where: "North End, N Proctor Street", area: "1,510", beds: "3", baths: "2", built: "2021", floor: "3 of 4", featured: true, text: "A roomy three-bedroom for families, with an open kitchen and a wooden dining table.\nClose to schools, a park and shops.", amen: ["Parking", "Storage", "Elevator", "Shared garden"] }),
    listing({ id: "p6", name: "Small student studio", cat: "t2", pics: ["h2", "h1"], deal: "For rent", usd: 1150, city: "Portland", where: "University Park, near campus", area: "450", beds: "1", baths: "1", built: "2017", floor: "1 of 3", text: "A small, clean studio for a student, close to campus and the bus stop.", amen: ["Furnished", "Internet", "Heating"] }),
    listing({ id: "p7", name: "Penthouse with a terrace and lots of light", cat: "t3", pics: ["h7", "h10", "h3"], deal: "For sale", usd: 1890000, city: "Seattle", where: "Queen Anne, Highland Drive", area: "2,580", beds: "4", baths: "3", built: "2024", floor: "8 of 8", featured: true, text: "A two-story penthouse with a large terrace, a double-height living room and four bedrooms.\nGlass walls with an open view of the Sound, with a lobby and 24-hour concierge.", amen: ["Terrace", "Pool", "Sauna", "Lobby", "Concierge", "Three parking spots"] }),
    listing({ id: "p8", name: "New two-bedroom apartment", cat: "t1", pics: ["h3", "h9"], deal: "For rent", usd: 2350, city: "Tacoma", where: "Stadium District, Tacoma Ave", area: "1,130", beds: "2", baths: "1", built: "2023", floor: "2 of 5", featured: true, text: "A new two-bedroom with wood floors and a white kitchen, ready to move in.", amen: ["Elevator", "Parking", "Storage"] }),
    listing({ id: "p9", name: "Bright office with ready furniture", cat: "t4", pics: ["h6", "h5"], deal: "For sale", usd: 610000, city: "Portland", where: "Downtown, SW Broadway", area: "810", beds: "2", baths: "1", built: "2021", floor: "4 of 9", text: "A bright office with desks in place and a meeting room, for startups and consultancies.", amen: ["Commercial zoning", "Elevator", "Parking"] }),
  ];
  const post = (t: string) =>
    `${t}\n\nFirst, set a real budget and count the extra costs too: fees, moving and possible repairs.\n\nVisit the home at different times of day; light, noise and traffic change from morning to night.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Hearthstone",
      jobTitle: "Real estate agency",
      avatarUrl: "",
      email: "hello@example.com",
      phone: "+1 (206) 555-0175",
      location: "1420 5th Avenue, Seattle, WA",
      summary: "Hearthstone: buying, selling and renting with an agent by your side, from the first visit to the keys.",
      links: [
        { id: "as1", type: "instagram", url: "https://instagram.com/example" },
        { id: "as3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      address: "1420 5th Avenue, Suite 300, Seattle, WA",
      contactNote: "Mon to Fri: 9 am to 7 pm\nSaturday: 9 am to 2 pm\nSunday: closed",
      contactTitle: "Contact us",
      contactText: "To buy, sell or rent, leave a message or give us a call; an agent replies within one working day.",
      mapUrl: "https://www.openstreetmap.org/?mlat=47.6097&mlon=-122.3362#map=16/47.6097/-122.3362",
      aboutTitle: "The right home can be found.",
      aboutText: "At Hearthstone we believe choosing a home is one of life's biggest decisions, so we listen patiently, lay the options out clearly and stay with you until the contract is signed.",
      aboutImage: img("h3"),
      heroImage: img("h7"),
      gallery: [],
      shop: {
        categories: cats,
        products,
        heroImage: img("h10"),
        heroKicker: "Buy, sell and rent",
        heroTitle: "The home you're looking for is here",
        heroText: "Hundreds of verified listings in the best neighborhoods, with agents who know the market.",
        perks: [
          { id: "sv1", title: "Buying", text: "We find options that fit your budget and lifestyle, and come with you to every viewing.", image: img("h4") },
          { id: "sv2", title: "Selling", text: "Realistic pricing, professional photos and introductions to serious buyers.", image: img("h8") },
          { id: "sv3", title: "Renting", text: "From furnished studios to offices, with clear leases and help until move-in.", image: img("h1") },
        ],
        stats: [
          { id: "w1", value: "", label: "Verified listings", text: "We visit every home before it goes live, so its photos and details match reality." },
          { id: "w2", value: "", label: "Clear pricing", text: "We compare each asking price with recent sales in the same neighborhood." },
          { id: "w3", value: "", label: "With you to closing", text: "From viewings to title checks and the contract, one agent stays by your side." },
        ],
        banners: [
          { id: "c1", title: "Seattle", image: img("h7") },
          { id: "c2", title: "Tacoma", image: img("h9") },
          { id: "c3", title: "Portland", image: img("h6") },
          { id: "c4", title: "Bellevue", image: img("h3") },
        ],
        lookImage: img("h8"),
        lookTitle: "For over fifteen years, helping families find home.",
        promoTitle: "We don't sell houses; we help you find your home.",
        promoText: "Hearthstone started in 2009 as a small office downtown. Today we have experienced agents in several cities, but we keep the same first rule: honesty about every home, even when it costs us a deal.",
        newImage: img("h10"),
        newTitle: "The Queen Anne penthouse, one of this year's sales",
        showcaseTitle: "First we listen, then we suggest.",
        showcaseText: "Before showing any home, we ask about your budget, neighborhood, commute and lifestyle.\n\nThe result is fewer viewings and a more confident choice.",
        discoverImage: img("h2"),
        trendImage: img("h5"),
        bestTitle: "Trust is our most valuable asset.",
        bestText: "We share every detail of a home openly, state our fees up front and never sign without checking the title.",
        schedule: { ...defaultSchedule(), days: [1, 2, 3, 4, 5], start: "10:00", end: "18:00", slot: 60, capacity: 1, ahead: 21, closed: [] },
        faqTitle: "Frequently asked questions",
        pages: [{ id: "ap1", slug: "commission", title: "Fees & contracts", text: "Our fees follow the standard rate and are stated before any viewing.\n\nContracts are drawn up after the title and inspections are checked." }],
        posts: [
          { id: "b1", title: "What to check before buying an apartment", image: img("h4"), date: ago(4), author: "The Hearthstone team", category: "Buying", text: post("Buying a home isn't only about size and price; the title, the building and the neighborhood matter just as much.") },
          { id: "b2", title: "Renting a furnished studio: what belongs in the lease", image: img("h1"), date: ago(11), author: "The Hearthstone team", category: "Renting", text: post("List every item, its condition and who handles repairs in the lease.") },
          { id: "b3", title: "How to find the real price of your home", image: img("h8"), date: ago(19), author: "The Hearthstone team", category: "Selling", text: post("The right price comes from real recent sales in your neighborhood, not online ads.") },
          { id: "b4", title: "Office space: rent or buy?", image: img("h5"), date: ago(30), author: "The Hearthstone team", category: "Commercial", text: post("For growing teams, renting is more flexible; buying builds value in the long run.") },
        ],
        paymentNote: "",
        orderNote: "",
      },
    },
  };
}
