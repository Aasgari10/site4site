// English sample for the architecture & interiors template ("Linea"): its own names, places and wording.
// The logo is the studio's name in text (the Persian sample's placeholder logo carries the old name).
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";
import { consultSchedule } from "./arka";

export function arkaSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`ar-${n}`);
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const cats = [
    { id: "a1", name: "Residential" },
    { id: "a2", name: "Commercial & office" },
    { id: "a3", name: "Interiors" },
  ];
  const steps = "Concept\nThe idea grew out of long talks with the clients and time spent on the site: southern light, views into the garden and privacy from the street.\n\nDesign development\nPlans, structure and services were brought together, and every material was chosen from real samples.\n\nOn site\nWe stayed on site through construction, solving details as they came up, until the keys were handed over.";
  const project = (id: string, name: string, cat: string, pics: string[], year: string, place: string, area: string, client: string, intro: string, featured = false): Product => ({
    id, name, categoryId: cat, price: 0, images: pics.map(img), featured, description: `${intro}\n\n${steps}`,
    specs: [
      { label: "Client", value: client },
      { label: "Location", value: place },
      { label: "Year", value: year },
      { label: "Area", value: area },
    ],
  });
  const projects: Product[] = [
    project("r1", "The Garden House", "a1", ["tree", "living", "chair", "sofa"], "2024", "Hudson Valley, NY", "4,500 sq ft", "The Miller family", "A single-storey home wrapped around an old tree, with glass walls that bring the garden indoors.", true),
    project("r2", "Brick Works Offices", "a2", ["brick", "slats", "facade"], "2023", "Brooklyn, NY", "34,000 sq ft", "Stonebridge Group", "A brick façade with timber louvres that tame the hard western light while keeping the views open.", true),
    project("r3", "White Block House", "a1", ["night", "white", "angles", "town"], "2022", "Westchester, NY", "3,300 sq ft", "Daniel Clarke", "Simple white volumes that take on a different life at night, lit warmly from within.", true),
    project("r4", "Concrete & Timber Villa", "a1", ["concrete", "exterior", "black2"], "2021", "Big Sur, CA", "3,000 sq ft", "Sophie Turner", "Board-formed concrete and warm timber; a villa that steps down the slope and opens to the forest.", true),
    project("r5", "The Blocks Residences", "a1", ["blocks", "red", "black"], "2020", "Austin, TX", "60,000 sq ft", "Parkline Housing", "Apartments with projecting balconies, each one a small garden in the sky."),
    project("r6", "Library & Atrium", "a3", ["shelves", "atrium", "table"], "2019", "Chicago, IL", "9,700 sq ft", "Riverside Cultural Center", "Interiors for a lobby and library with tall timber shelving and skylight from above."),
    project("r7", "The Spiral Stair", "a3", ["stairs", "sofa"], "2018", "Savannah, GA", "650 sq ft", "The Orangery Hotel", "A spiral stair with a timber rail that became the heart of a hotel lobby."),
  ];
  const post = (t: string) => `${t}\n\nGood design starts with good listening: to the client, to the site, and to the light that moves across it through the day.\n\nSee and touch materials in person — a photo is never a substitute for the real sample.`;
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Linea",
      jobTitle: "Architecture & Interiors",
      avatarUrl: "",
      email: "studio@example.com",
      phone: "+1 (212) 555-0147",
      location: "100 Hudson St, New York",
      summary: "Good buildings are about dreams and imagination — but they still have to be built.",
      links: [
        { id: "ak1", type: "instagram", url: "https://instagram.com/example" },
        { id: "ak2", type: "linkedin", url: "https://linkedin.com/company/example" },
        { id: "ak3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    site: {
      ...base.site,
      address: "100 Hudson St, 5th floor, New York, NY 10013",
      contactNote: "Mon–Thu: 9 am – 6 pm\nFri: 9 am – 1 pm\nSat–Sun: closed",
      contactTitle: "Contact us",
      contactText: "For a consultation, a cost estimate or to work together, leave us a message — we reply within one working day.",
      aboutTitle: "Good design is obvious.\nGreat design is invisible.",
      aboutText: "At Linea every project starts with a conversation. Your home, office or shop should first of all fit the way you live and work; the beauty grows out of that answer.",
      aboutImage: img("brick"),
      heroImage: img("town"),
      gallery: [
        { id: "m1", title: "Sarah Bennett", image: img("concrete"), description: "Principal architect & founder" },
        { id: "m2", title: "James Holloway", image: img("facade"), description: "Interior designer" },
        { id: "m3", title: "Olivia Grant", image: img("atrium"), description: "Head of construction" },
      ],
      shop: {
        categories: cats,
        products: projects,
        lookImage: img("stairs"),
        lookTitle: "The beauty of architecture is that life starts over in it, every single time.",
        promoTitle: "Meaningful architecture doesn't copy the past — it speaks for its time.",
        promoText: "Linea has designed and built homes and workplaces since 2005. Every building should respect its climate, its site and its people; we stay with you from the first sketch to the day you get the keys.",
        newImage: img("tree"),
        newTitle: "The Garden House, Hudson Valley",
        showcaseTitle: "Good design means listening more and drawing less.",
        showcaseText: "Before the first line, we walk the site, watch the light at different hours and talk to the people who will live there.\n\nThe result is a simple space that keeps working well for years.",
        discoverImage: img("white"),
        trendImage: img("black2"),
        bestTitle: "The values of architecture are human values.",
        bestText: "Honest materials, respect for our clients' budgets and time, and buildings that last — principles we keep in every project.",
        heroImage: img("blocks"),
        heroTitle: "Our services",
        heroText: "From the first concept to full construction, and from the outside in to the smallest interior detail.",
        discountTitle: "We design to say something, not to imitate.",
        newsletterText: "Architects, interior designers and site engineers with years of experience; we take your project from idea to handover, with one person always there to answer you.",
        discoverTitle: "Our projects show how we think, not just what we draw.",
        newText: "Every project has its own story — its site, its client and its limits. Here are a few from recent years.",
        banners: [
          { id: "sv1", image: img("blocks"), title: "Design & planning", text: "Site studies, briefs and concept design through to construction drawings." },
          { id: "sv2", image: img("concrete"), title: "Build & supervision", text: "Contract management, site supervision and quality control until handover." },
          { id: "sv3", image: img("living"), title: "Interior design", text: "Layouts, lighting, furniture and the details that make a room." },
          { id: "sv4", image: img("exterior"), title: "Landscape", text: "Gardens, courtyards and planting that belong with the building." },
        ],
        perks: [
          { id: "st1", title: "Talk & estimate", text: "A first meeting, a site visit and an early estimate of cost and time." },
          { id: "st2", title: "Design", text: "Concept, 3D and construction drawings, with your sign-off at every stage." },
          { id: "st3", title: "Build", text: "We build or supervise the build through to handover, and stay on call after." },
        ],
        stats: [
          { id: "y1", value: "2005", label: "Studio founded", text: "Three architects and a first house in New York." },
          { id: "y2", value: "2013", label: "National Interiors Award", text: "Runner-up in the residential category for the Courtyard House." },
          { id: "y3", value: "2019", label: "Twentieth office building", text: "Brick Works handed over, and our interiors team was born." },
          { id: "y4", value: "2024", label: "Architects' Prize", text: "A special jury mention for The Garden House." },
        ],
        schedule: { ...consultSchedule(), closed: [] },
        faqTitle: "Questions & answers",
        pages: [{ id: "ap1", slug: "process", title: "Working with us", text: "After the first meeting we send you a technical and fee proposal.\n\nThe contract follows the design and build stages." }],
        posts: [
          { id: "b1", title: "House plants: a living source of design ideas", image: img("living"), date: ago(5), author: "Sarah Bennett", category: "Interiors", text: post("Plants indoors aren't just decoration; they change the air, the light and the feel of a room.") },
          { id: "b2", title: "What makes a home feel truly modern?", image: img("white"), date: ago(12), author: "James Holloway", category: "Architecture", text: post("A modern home starts with simplicity, not with owning less.") },
          { id: "b3", title: "Reclaimed wood in today's home", image: img("shelves"), date: ago(20), author: "Olivia Grant", category: "Materials", text: post("Reclaimed timber brings warmth and a story, and it's kinder to the planet.") },
          { id: "b4", title: "Stairs: the sculpture we walk up", image: img("stairs"), date: ago(31), author: "Sarah Bennett", category: "Architecture", text: post("A good stair is safe — and it can be the centrepiece of a space.") },
          { id: "b5", title: "Daylight: the cheapest material there is", image: img("atrium"), date: ago(44), author: "James Holloway", category: "Architecture", text: post("Window placement and room depth shape a home more than any lamp.") },
          { id: "b6", title: "The yellow chair: one colour, one room", image: img("chair"), date: ago(57), author: "Olivia Grant", category: "Interiors", text: post("One bold colour in a calm room is enough to give it character.") },
        ],
        paymentNote: "",
        orderNote: "",
      },
    },
  };
}
