// English sample for the escape-room template ("Bolthole"). Same structure and images as the Persian
// sample, with its own names and wording — not a translation line by line.
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function escapeSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`eg-${n}`);
  const room = (id: string, name: string, pic: string, price: number, facts: string): Product => ({ id, name, price, images: [img(`room-${pic}`)], description: facts });
  const step = (id: string, institution: string, description: string) => ({ id, institution, description, period: { start: "2024-01", end: "2024-06", current: false } });
  const post = (id: string, title: string, image: string, date: string) => ({
    id,
    title,
    image: img(image),
    date,
    text: "An escape room is more than a game — it's practice at thinking out loud together, listening to each other and making calls with the clock running.\nHere are a few simple habits that help a team crack puzzles faster: split up the searching, say every clue out loud, and set aside anything you've already used.\nAbove all, have fun. Even if the door stays shut, the story of how close you came is one you'll keep telling.",
  });
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Bolthole",
      jobTitle: "Escape Rooms",
      avatarUrl: "",
      email: "hello@example.com",
      phone: "021 2233 4455",
      location: "",
      summary:
        "Bolthole opened in 2017 with a single small room. Today there are nine, each with a story of its own — jailbreaks, detective cases, a couple of genuinely scary ones and a room built just for kids. Every room is the work of game designers, writers and set builders who want you to forget, from the moment the door closes, that it's a game at all.\nThe best memories are made together, so every game is private: just you and your people. A game host watches over you on camera and drops a hint whenever you're stuck, so the tension holds right to the final minute.",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "telegram", url: "https://t.me/example" },
        { id: "sl3", type: "whatsapp", url: "https://wa.me/example" },
      ],
    },
    skills: [
      { id: "k1", name: "Time", description: "Your team gets 45 to 60 minutes to break out, depending on the room. We walk you through everything you need to know before the clock starts." },
      { id: "k2", name: "Price", description: "A session costs between 900K and 1.4M toman, depending on the room, the day and the time you play." },
      { id: "k3", name: "Players", description: "Up to six people per room, and each session belongs to one group only." },
    ],
    education: [
      step("h1", "Choose your story", "Nine rooms, nine plots — pick the one that suits your group best."),
      step("h2", "Grab a day and a time", "Bold days on the calendar still have open sessions; tap the one you like."),
      step("h3", "Tell us how many", "Rooms take 2 to 6 players; let us know how many are coming."),
      step("h4", "Get your confirmation", "You'll see a booking code straight away, and we'll call to confirm."),
    ],
    projects: [
      {
        id: "v1",
        title: "Team days",
        description: "Team activities can lift a whole office — when they're done right.\nBolthole turns a team day into something people actually remember. In sixty fast-paced minutes your colleagues have a blast while their problem-solving and teamwork get a real workout.",
        technologies: [],
        images: [img("event-corporate")],
      },
      {
        id: "v2",
        title: "Birthdays",
        description: "Want a birthday people will still be talking about weeks later? Celebrate it at Bolthole!\nYou and your guests get locked in with a mission and sixty minutes to solve your way out.\nBook a single room or take over the whole place.",
        technologies: [],
        images: [img("event-birthday")],
      },
      {
        id: "v3",
        title: "Proposals",
        description: "Planning a proposal that's anything but ordinary? Just the two of you in the room, solving puzzles side by side — until your partner uncovers a hidden ring.\nWe can dress the room with flowers, or keep the surprise going once you step out. Tell us your idea and we'll help make it happen.",
        technologies: [],
        images: [img("event-proposal")],
      },
      {
        id: "v4",
        title: "Private events",
        description: "Few things bond a group like escaping a room together.\nFor private events we set aside time for food, gifts and any other surprises you have in mind.\nDaytime events run Saturday to Wednesday, 8 am to 7 pm. Call us to book.",
        technologies: [],
        images: [img("event-private")],
      },
    ],
    site: {
      ...base.site,
      aboutTitle: "Your own private adventure",
      aboutText:
        "Everything in the room pulls you into the story: sets you won't believe, striking effects and twists you won't see coming.\nYou're not just solving puzzles — you're unravelling a real mystery as you go.\nIt's private, too: only your closest friends, no strangers.",
      aboutImage: img("welcome"),
      accentImage: img("clock"),
      heroImage: img("stats"),
      contactTitle: "Drop us a line",
      contactText: "Got a question or want to know more? Send us a message using the form below.",
      contactNote: "Daily: 10 am – 11 pm\nFridays: 12 pm – 11 pm",
      address: "45 Valiasr St, near Saei Park, Tehran",
      mapUrl: "https://www.openstreetmap.org/?mlat=35.7445&mlon=51.4103",
      gallery: [1, 2, 3, 4, 5].map((k) => ({ id: `g${k}`, title: `Bolthole ${k}`, image: img(`gallery${k}`) })),
      testimonials: [
        { id: "t1", name: "Kiana R.", text: "Played tonight and it was worth every minute! The puzzles were clever and so varied that each of us got a moment to shine." },
        { id: "t2", name: "Arash M.", text: "Our first escape room ever, booked for a friend's birthday — loved it! Properly challenging. We didn't make it out in time, but we're definitely coming back." },
        { id: "t3", name: "Niloofar A.", text: "The sets and sound were so convincing we forgot it was a game. And our host stepped in with a hint exactly when we needed one." },
      ],
      shop: {
        categories: [],
        heroImage: img("hero"),
        heroKicker: "Not your usual night out!",
        heroTitle: "Escape games worth talking about",
        newTitle: "Team building, levelled up",
        newText: "Everyone wants to be the boss with the good ideas — here's your chance. Bring your team to Bolthole for a morale boost that also trains communication, focus and sharp thinking.\nAfterwards you get a ten-minute debrief on your team's strengths and blind spots, plus stats for every player.",
        newImage: img("corporate"),
        perks: [
          { id: "f1", title: "Friends & family", text: "Share a thrilling adventure with the people you love." },
          { id: "f2", title: "Armchair detectives", text: "Love a good mystery, or planning a date with a twist?" },
          { id: "f3", title: "Thrill seekers", text: "Bored of the usual and hungry for a new challenge?" },
          { id: "f4", title: "Team building", text: "A team outing that gets everyone working as one." },
        ],
        banners: [
          { id: "n1", kicker: "Round up your crew!", title: "Crack a chain of puzzles together", image: img("video"), link: "https://www.aparat.com/" },
          { id: "n2", kicker: "Gift cards", title: "Give an experience, not a thing!", text: "Our gift cards come beautifully boxed and make a perfect present. The holder has three months to book any session they like.", image: sampleImage("eg-gift", "png") },
        ],
        lookImage: img("gift-bg"),
        trendImage: img("players"),
        discoverImage: img("top"),
        showcaseTitle: "60 minutes. The clock is ticking…",
        faqTitle: "Everything you wanted to ask",
        faq: [
          { id: "q1", q: "What is an escape room?", a: "You and your team are locked in a room for a set time and have to find the way out. Expect clues, secret doors and hidden objects everywhere." },
          { id: "q2", q: "Is it a haunted house?", a: "No — most rooms are puzzles and detective stories. Only “The Ward” and “Big Top After Dark” go for scares." },
          { id: "q3", q: "We're running late — can we still play?", a: "We can take you up to 15 minutes late, but the time comes off your game, since the next group is waiting." },
          { id: "q4", q: "How long do we have?", a: "Between 45 and 60 minutes, depending on the room." },
          { id: "q5", q: "I need to move my booking!", a: "Call us at least 24 hours ahead and we'll find you another time." },
          { id: "q6", q: "Is there an age limit?", a: "Scary rooms are 16+. Under-12s play only with an adult." },
          { id: "q7", q: "How many can play at once?", a: "Each room takes 2 to 6 players." },
          { id: "q8", q: "Should we arrive early?", a: "Yes — please come 15 minutes early for the pre-game briefing." },
          { id: "q9", q: "Do we need to book?", a: "Yes. Each session is for one group only, so it has to be booked ahead." },
          { id: "q10", q: "What should we bring?", a: "Just yourselves and a sharp mind! Wear something comfy; your things stay safe in a locker." },
          { id: "q11", q: "How much does it cost?", a: "Each room's price is listed next to its name on the booking page, and it covers the whole group." },
          { id: "q12", q: "Is it scary?", a: "Depends on the room. Not into frights? Go for a detective or adventure room." },
        ],
        stats: [
          { id: "m1", value: "97653", label: "players broke out" },
          { id: "m2", value: "1234567", label: "minutes played" },
          { id: "m3", value: "5814", label: "happy reviews" },
        ],
        products: [
          { ...room("r1", "Cell Block 9", "prison", 1200000, "2–6 players\n60 minutes\nDifficulty: hard"), groupPrices: [{ players: 2, price: 900000 }, { players: 3, price: 1100000 }, { players: 4, price: 1200000 }, { players: 5, price: 1400000 }, { players: 6, price: 1500000 }] },
          { ...room("r2", "The Baker Street Cipher", "sherlock", 1100000, "2–5 players\n60 minutes\nDifficulty: medium"), groupPrices: [{ players: 2, price: 850000 }, { players: 3, price: 1000000 }, { players: 4, price: 1100000 }, { players: 5, price: 1250000 }] },
          room("r3", "The Overgrowth", "jungle", 1000000, "2–6 players\n60 minutes\nDifficulty: medium"),
          room("r4", "Vault Seven", "bank", 1300000, "3–6 players\n60 minutes\nDifficulty: very hard"),
          room("r5", "The Ward", "maniac", 1400000, "2–5 players\n60 minutes\nScary"),
          room("r6", "Crash Site", "ufo", 1100000, "2–6 players\n60 minutes\nDifficulty: medium"),
          room("r7", "Fallout Shelter", "bunker", 1000000, "2–6 players\n45 minutes\nDifficulty: medium"),
          room("r8", "Big Top After Dark", "horror", 1400000, "3–6 players\n60 minutes\nScary"),
          { ...room("r9", "Treasure Cove", "kids", 900000, "2–6 players\n45 minutes\nFor ages 7–12"), hours: { start: "10:00", end: "19:00", slot: 60 } },
        ],
        schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: "10:00", end: "23:00", slot: 90, capacity: 1, ahead: 30, closed: [], byService: true },
        giftCards: {
          amounts: [1000000, 1500000, 2000000],
          months: 3,
          cards: [
            { id: "gc1", code: "BH-K7M4QX", amount: 1500000, to: "Nazanin", from: "Arash", phone: "09121234567", issuedAt: "2026-11-20T10:00:00.000Z", expiresAt: "2027-02-20" },
            { id: "gc2", code: "BH-P2T9WD", amount: 1000000, to: "Sales team", from: "Ava Co.", issuedAt: "2026-10-02T10:00:00.000Z", expiresAt: "2027-01-02", usedAt: "2026-11-14T18:00:00.000Z" },
            { id: "gc3", code: "BH-H5R8NB", amount: 2000000, to: "Maryam", from: "Sara", phone: "09351234567", issuedAt: "2026-12-05T10:00:00.000Z", expiresAt: "2027-03-05" },
          ],
        },
        posts: [
          post("b1", "A museum that fools your eyes", "post1", "2026-10-21"),
          post("b2", "How long do we get to finish?", "post2", "2026-10-12"),
          post("b3", "Four habits of teams that get out", "post3", "2026-10-02"),
        ],
      },
    },
  };
}
