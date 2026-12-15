// English sample for the music-studio template ("Echofield"): its own names and wording.
import { SAMPLE_ASSETS_PATH, SAMPLE_ASSETS_VERSION, type Product, type ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function taninSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`rs-${n}`);
  const png = (n: string) => sampleImage(`rs-${n}`, "png");
  const studio = (id: string, name: string, pic: string, price: number, area: string, people: string, description: string): Product => ({
    id, name, price, images: [img(`studio-${pic}`)], description,
    specs: [{ label: "Size", value: area }, { label: "Capacity", value: people }],
  });
  const post = (id: string, title: string, image: string, date: string, category: string, excerpt: string) => ({
    id, title, image: img(image), date, category, excerpt,
    text: "Our studio is built for artists who care how they sound. Treated rooms and up-to-date gear capture every detail, from vocals to instruments, with full clarity.\nWhether you're a solo artist or a full band, our team helps you get from the first idea to the final master without the stress.",
  });
  const period = { start: "2024-01", end: "2024-06", current: false };
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Echofield",
      jobTitle: "Recording studio",
      avatarUrl: "",
      email: "hello@example.com",
      phone: "021 2233 4455",
      summary: "Welcome to our music studio — a place where musicians sharpen their craft, work together and take their music further in a relaxed, well-equipped space.",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "telegram", url: "https://t.me/example" },
        { id: "sl3", type: "whatsapp", url: "https://wa.me/example" },
        { id: "sl4", type: "website", url: "https://example.com" },
      ],
    },
    skills: [
      { id: "k1", name: "Music production and professional mastering" },
      { id: "k2", name: "One-to-one arranging and mixing sessions" },
    ],
    education: [
      { id: "h1", institution: "Book a room", description: "Book the studio and time you want online — your booking code arrives instantly.", period },
      { id: "h2", institution: "Our ears on your side", description: "Our engineers and producers guide you through every step.", period },
      { id: "h3", institution: "Done properly", description: "From tracking to mastering, everything handled carefully and without fuss.", period },
    ],
    projects: [
      { id: "r1", title: "Midnight Pulse", role: "Neon Lane", description: "A slow, warm track with gentle melodies and the feel of city nights.", technologies: [], images: [img("rec1")], url: `${SAMPLE_ASSETS_PATH}rs-song.mp3?v=${SAMPLE_ASSETS_VERSION}` },
      { id: "r2", title: "Bright Heart", role: "The Groove Set", description: "Acoustic guitar meets warm percussion in a fresh love song.", technologies: [], images: [img("rec2")] },
      { id: "r3", title: "Faded Dreams", role: "Skyline Kids", description: "A one-track album cut in a single four-hour live session.", technologies: [], images: [img("rec3")] },
    ],
    site: {
      ...base.site,
      aboutTitle: "A studio where musicians *take off*",
      aboutText: "We've built a dedicated space to bring your musical ideas to life — fully equipped rooms and a team that knows its stuff.",
      aboutImage: png("bars"),
      heroImage: img("top-about"),
      accentImage: img("band"),
      signatureImage: img("top-contact"),
      contactTitle: "We work openly and together — every step lines up with your goal, from first idea to final track.",
      contactText: "The heart of our creative space, built for clean recordings with pro gear and expert support.",
      contactNote: "Sat–Wed: 9 am – 11 pm\nThu: 10 am – 6 pm\nFri: closed",
      address: "99 Shariati St, north of Sadr Bridge, Tehran",
      mapUrl: "https://www.openstreetmap.org/?mlat=35.7660&mlon=51.4430",
      gallery: [
        { id: "a1", title: "Amir Milani", image: img("artist1") },
        { id: "a2", title: "Niusha Farahmand", image: img("artist2") },
        { id: "a3", title: "Blue Sky", image: img("artist3") },
        { id: "a4", title: "Silver Horizon", image: img("artist4") },
        { id: "a5", title: "Sepideh Rad", image: img("team3") },
      ],
      clients: [1, 2, 3, 4, 5].map((k) => ({ id: `c${k}`, name: `Partner ${k}`, image: png(`logo${k}`) })),
      testimonials: [
        { id: "t1", name: "Liam Sadri", role: "Producer", text: "Every musician's creative partner\nThis team really knows how to get a song to its best. Their skill and passion made the whole process a joy.", image: png("face1"), rating: 4 },
        { id: "t2", name: "Nina Foroutan", role: "Singer", text: "The right call for serious work\nThis studio changed everything. Their gear and know-how took my songs up a level.", image: png("face2"), rating: 4 },
        { id: "t3", name: "Davoud Mirzaei", role: "Producer", text: "A one-of-a-kind space for music\nI've recorded in plenty of places, but none compare. Everything was spot on and the result beat my expectations.", image: png("face3"), rating: 5 },
        { id: "t4", name: "Nasim Farhadi", role: "Artist", text: "A studio that truly cares about your music\nThey work with care so every detail lands. I love how my track turned out!", image: png("face4"), rating: 5 },
      ],
      shop: {
        heroImage: img("hero"),
        heroTitle: "Turn up your sound and\nmake your *masterpiece*",
        heroText: "Pro acoustics and modern gear make our studio the place to bring your music to life.",
        newTitle: "Hear our *latest work*!",
        newText: "Fresh tracks recorded right here — ready to spark your next project.",
        promoTitle: "Book your session *today*",
        promoText: "Bring your ideas to life in a space that's all yours. Answers to common questions about services, sessions and prices are here — can't find yours? Get in touch.",
        showcaseText: "Pick the right room for your project — tracking, mixing or mastering, with options for every style.",
        discountTitle: "A partner you can count on in music production — pro services that turn ideas into finished tracks.",
        bestText: "Hear how artists describe working with us, and why they trust us with their music.",
        lookText: "Trends, tips and expert takes on music production — reading to keep your creativity going.",
        discoverTitle: "Professional services for every goal, with care at every step.",
        newsletterTitle: "Hear the *newest tracks* first!",
        newsletterText: "Our players, producers and engineers are here to help you reach the best version of your work.",
        showcaseTitle: "Main studio",
        newImage: img("top-booking"),
        lookImage: img("top-studios"),
        trendImage: img("top-services"),
        discoverImage: img("top-blog"),
        slides: [{ id: "sd1", image: img("about1") }, { id: "sd2", image: img("about2") }, { id: "sd3", image: img("vinyl") }],
        perks: [
          { id: "f1", title: "Top gear", text: "Quality tools so your musical ideas come out exactly right.", image: png("icon1") },
          { id: "f2", title: "Sound quality", text: "Clear, clean sound that makes your track shine.", image: png("icon2") },
          { id: "f3", title: "Real instruments", text: "Real instruments and skilled players by your side.", image: png("icon3") },
          { id: "f4", title: "Rooms for every style", text: "Studios to suit different genres and production needs.", image: png("icon4") },
        ],
        stats: [
          { id: "m1", value: "20", label: "pros on staff" },
          { id: "m2", value: "2K", label: "active members" },
          { id: "m3", value: "15", label: "years in sound" },
          { id: "m4", value: "3", label: "locations" },
        ],
        categories: [
          { id: "sv1", name: "Mixing", image: img("sv-mixing"), text: "Balanced, punchy mixes that sound professional." },
          { id: "sv2", name: "Vocal recording", image: img("sv-voice"), text: "From voice-over to singing — modern tech plus real expertise." },
          { id: "sv3", name: "Mastering", image: img("sv-mastering"), text: "Polished, release-ready sound." },
          { id: "sv4", name: "Audio editing", image: img("sv-editing"), text: "Clean, tight takes for a crisp result." },
          { id: "sv5", name: "Audio restoration", image: img("sv-restore"), text: "Old or damaged recordings brought back to life." },
          { id: "sv6", name: "Mobile studio", image: img("sv-mobile"), text: "We bring the recording rig to your venue." },
        ],
        products: [
          studio("st1", "Room 1 · Tracking", "s1", 1800000, "35 m²", "Up to 6", "Built for recording — a pro space for clean takes, great for producers, voice artists and podcasts."),
          studio("st2", "Room 2 · Mixing", "s2", 2200000, "45 m²", "Up to 9", "A mixing desk and accurate monitors to get every track perfectly balanced."),
          studio("st3", "Room 3 · Mastering", "s3", 2600000, "45 m²", "Up to 9", "Precise mastering with pro gear and engineering, ready for release."),
          studio("st4", "Room 4 · Music", "s4", 2600000, "45 m²", "Up to 9", "A flexible creative space with modern tech for tracking, mixing and production."),
          studio("st5", "Room 5 · Production", "s5", 3000000, "65 m²", "Up to 10", "Our biggest room for full production, from band tracking to the final mix."),
        ],
        banners: [
          { id: "tm1", title: "Helia Moradi", kicker: "Mastering engineer", text: "Helia turns raw takes into polished tracks with careful recording, mixing and mastering.", image: img("team3"), link: "https://instagram.com/example" },
          { id: "tm2", title: "Arman Shakiba", kicker: "Producer", text: "Arman has spent years helping young artists find a sound of their own.", image: img("team4"), link: "https://instagram.com/example" },
          { id: "tm3", title: "Kaveh Rostami", kicker: "Sound engineer", text: "From the mic to the desk, Kaveh keeps an eye on every technical detail.", image: img("team5"), link: "https://instagram.com/example" },
          { id: "tm4", title: "Pedram Nikoo", kicker: "Composer & arranger", text: "Pedram gives your ideas structure and an arrangement that gets heard.", image: img("team6"), link: "https://instagram.com/example" },
        ],
        trustLogos: [1, 2, 3, 4].map((k) => ({ id: `fp${k}`, image: img(`foot${k}`) })),
        bandItems: ["Artists", "Sound", "Instruments", "Studio", "Live", "Albums"],
        faqTitle: "Frequently *asked*",
        faq: [
          { id: "q1", category: "Studio facilities", q: "What can we record in Room 1?", a: "Room 1 handles all kinds of projects, from solo vocals to instrumentals and full-band sessions." },
          { id: "q2", category: "Studio facilities", q: "Are the rooms acoustically treated?", a: "Yes — every room is treated with absorption and diffusion panels." },
          { id: "q3", category: "Studio facilities", q: "Which instruments do you have?", a: "A full drum kit, digital piano, guitars and bass, amps and a range of keyboards." },
          { id: "q4", category: "Studio facilities", q: "Can a full band record live?", a: "Yes — Rooms 4 and 5 are set up for several instruments at once." },
          { id: "q5", category: "Booking & time", q: "What's the shortest booking?", a: "One hour, and you can book up to six hours in a row." },
          { id: "q6", category: "Booking & time", q: "How do I cancel?", a: "From “My bookings” or “Track a booking”, any time up to the day of the session." },
          { id: "q7", category: "Support & services", q: "Is an engineer with us?", a: "Yes — every session comes with a sound engineer." },
          { id: "q8", category: "House rules", q: "Can I bring friends?", a: "Yes, up to each room's capacity." },
        ],
        schedule: { days: [6, 0, 1, 2, 3, 4], start: "09:00", end: "23:00", slot: 60, capacity: 1, ahead: 30, closed: [], byService: true, span: true },
        posts: [
          post("b1", "On the road: upcoming tours and live shows", "post1", "2026-11-02", "Tours", "Tours, live events and shows not to miss."),
          post("b2", "Fresh sounds: new songs and rising artists", "post2", "2026-10-29", "Music", "The latest tracks and the artists shaping what's next."),
          post("b3", "Production trends for the new year", "post3", "2026-10-26", "Production", "Which tools and styles are everywhere this year?"),
          post("b4", "Masterclass: producers' tips for a better sound", "post4", "2026-10-23", "Tips", "Seasoned producers on cleaner mixes and recordings."),
          post("b5", "The essential tour kit", "post5", "2026-10-20", "Tours", "A simple checklist so nothing gets left behind."),
          post("b6", "How to capture great sound live", "post6", "2026-10-18", "Music", "From mic placement to taming the room."),
          post("b7", "Venues worth playing at least once", "post7", "2026-10-12", "Tours", "Places with special acoustics and atmosphere."),
        ],
      },
    },
  };
}
