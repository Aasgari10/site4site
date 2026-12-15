// English sample for the film-review template ("Frameline"): its own film titles, people and wording.
import type { Product, ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function pardehSampleEn(): ResumeData {
  const base = sampleResume("en");
  const pic = (kind: "poster" | "still", id: string) => sampleImage(`pd-${kind}-${id}`);
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  const review = (lead: string) =>
    `${lead}\n\nThe film sets its mood within minutes and never lets go. The performances are even, and the camerawork — careful light, precise framing — carries the story's atmosphere beautifully.\n\nThe score is sparing but well placed, and apart from a few minutes mid-way the pacing stays tight and absorbing. The ending will divide people, but it will stay with you long after the credits.`;
  type F = { year: number; director: string; cast: string[]; minutes: number; country: string; age: string; score: number; quote: string };
  const film = (id: string, name: string, categoryId: string, f: F, lead: string, extra: Partial<Product> = {}): Product => ({
    id,
    name,
    categoryId,
    price: 0,
    images: [pic("poster", id), pic("still", id)],
    description: review(lead),
    film: {
      ...f,
      backdrop: pic("still", id),
      trailer: "https://www.example.com/trailer",
      watch: [
        { label: "In cinemas", url: "https://www.example.com/cinema" },
        { label: "Streaming", url: "https://www.example.com/stream" },
      ],
    },
    ...extra,
  });
  const products: Product[] = [
    film("last-hour", "Before Midnight Strikes", "g3", { year: 2024, director: "Nima Farahmand", cast: ["Tara Mehr", "Omid Rad", "Bahram Sotoudeh"], minutes: 112, country: "Iran", age: "13+", score: 8.6, quote: "Edge-of-your-seat tension right to the final second." }, "A woman has one hour to expose an old secret before the clock hits twelve.", { featured: true }),
    film("grey-sky", "Ash-Coloured Sky", "g5", { year: 2023, director: "Sara Pakzad", cast: ["Peyman Rostami", "Zhaleh Sohrabi"], minutes: 128, country: "Iran", age: "13+", score: 8.1, quote: "Quiet, thoughtful sci-fi with images that linger." }, "A remote village wakes one morning in the shadow of something unknown.", { featured: true }),
    film("night-detective", "The Night Shift Detective", "g3", { year: 2022, director: "Bahram Sotoudeh", cast: ["Davoud Niknam", "Mina Sharifi"], minutes: 104, country: "Iran", age: "15+", score: 7.9, quote: "Classic noir with a dry, bitter wit and lines you'll quote." }, "A worn-out detective's last case before retirement turns everything upside down.", { featured: true }),
    film("purple-laugh", "Violet Grin", "g4", { year: 2024, director: "Kaveh Radmanesh", cast: ["Hooman Yazdani", "Farzaneh Shahi"], minutes: 96, country: "Iran", age: "18+", score: 7.2, quote: "Fearless horror that scares with shadows, not gore." }, "An abandoned circus, and a clown who takes someone every night."),
    film("jungle-trail", "Tracks in the Green", "g6", { year: 2021, director: "Arash Kiani", cast: ["Omid Rad", "Simin Afshar"], minutes: 118, country: "Iran", age: "10+", score: 7.4, quote: "A rousing family adventure in breathtaking wild country." }, "A young surveyor heads deep into the northern forests to find his brother."),
    film("green-code", "Greenlight Protocol", "g5", { year: 2024, director: "Leila Farahmand", cast: ["Reza Amini", "Negar Sadri", "Kaveh Radmanesh"], minutes: 109, country: "Iran", age: "13+", score: 8.3, quote: "A smart thriller about a world that hangs on one line of code." }, "A programmer stumbles on the switch that can shut down a whole city.", { featured: true, badge: "New" }),
    film("striped-walls", "Two Left Feet Inside", "g2", { year: 2023, director: "Reza Amini", cast: ["Bahram Sotoudeh", "Peyman Rostami"], minutes: 98, country: "Iran", age: "10+", score: 7.0, quote: "Big laughs from the tightest of spaces." }, "Two clumsy inmates whose escape plan keeps running into lunchtime."),
    film("hall-shadow", "Down the Ward", "g4", { year: 2022, director: "Mahsa Nouri", cast: ["Tara Mehr", "Hooman Yazdani"], minutes: 92, country: "Iran", age: "18+", score: 6.8, quote: "Low budget, real chills — horror built from silence." }, "A night nurse in an old hospital whose corridors are never quite empty."),
    film("proposal-night", "The Question", "g1", { year: 2023, director: "Negar Sadri", cast: ["Omid Rad", "Mina Sharifi"], minutes: 101, country: "Iran", age: "All", score: 7.5, quote: "Warm and honest romance that dodges every cliché." }, "The night meant to be the best of their lives, where everything goes wrong."),
    film("hourglass", "Sand Through Fingers", "g1", { year: 2021, director: "Simin Afshar", cast: ["Farzaneh Shahi", "Davoud Niknam"], minutes: 124, country: "Iran", age: "13+", score: 8.8, quote: "A delicate drama about time, memory and what we lose." }, "When her son returns after twenty years, a mother has to tell the past all over again.", { featured: true }),
    film("endless-road", "Miles Between Us", "g1", { year: 2020, director: "Omid Rad", cast: ["Peyman Rostami", "Zhaleh Sohrabi"], minutes: 116, country: "Iran", age: "13+", score: 7.7, quote: "A poetic road movie about the journey within." }, "Two strangers share a rental car and a very long road."),
    film("misty-mountains", "Where the Fog Lives", "g1", { year: 2019, director: "Tara Mehr", cast: ["Simin Afshar", "Reza Amini"], minutes: 131, country: "Iran", age: "All", score: 8.0, quote: "A majestic portrait of land and the people who belong to it." }, "A mountain family must choose between staying and leaving."),
    film("red-dress", "Scarlet", "g1", { year: 2024, director: "Zhaleh Sohrabi", cast: ["Mina Sharifi", "Hooman Yazdani"], minutes: 107, country: "Iran", age: "15+", score: 7.6, quote: "A fiery dance between love and ambition." }, "A dancer one night away from the performance of her life.", { badge: "New" }),
    film("yellow-hood", "Yellow Cap", "g6", { year: 2023, director: "Peyman Rostami", cast: ["Davoud Niknam", "Kaveh Radmanesh"], minutes: 113, country: "Iran", age: "15+", score: 7.1, quote: "Fast, relentless action with chases worth the ticket." }, "Ten years on, a man comes back to town to settle an old score."),
    film("drum-sound", "Heartbeat Drums", "g1", { year: 2022, director: "Davoud Niknam", cast: ["Omid Rad", "Tara Mehr"], minutes: 119, country: "Iran", age: "All", score: 8.4, quote: "A musical film whose rhythm gets under your skin." }, "A young drummer battles himself for a seat in the country's top orchestra."),
    film("summer-love", "One Summer by the Sea", "g1", { year: 2021, director: "Mina Sharifi", cast: ["Zhaleh Sohrabi", "Peyman Rostami"], minutes: 99, country: "Iran", age: "All", score: 6.9, quote: "Light and lovely — just what a summer romance should be." }, "Two young people, one seaside summer, and everything changes."),
    film("wooden-tower", "The Tallest Tower", "g2", { year: 2024, director: "Hooman Yazdani", cast: ["Reza Amini", "Negar Sadri"], minutes: 88, country: "Iran", age: "All", score: 7.3, quote: "Funny and kind-hearted, for every age." }, "A boy builds the tallest wooden tower in town to win the school contest."),
    film("beyond-peak", "Past the Summit", "g7", { year: 2020, director: "Farzaneh Shahi", cast: ["Free Climbers Group"], minutes: 84, country: "Iran", age: "All", score: 8.2, quote: "An honest, gripping documentary about standing on the roof of the world." }, "A year with climbers who only go for the highest peaks."),
  ];
  const post = (id: string, title: string, image: string, days: number, category: string, text: string) => ({ id, title, image: pic("still", image), date: ago(days), author: "Frameline desk", category, text });
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Frameline",
      jobTitle: "Film reviews",
      avatarUrl: "",
      location: "Tehran",
      email: "hello@example.com",
      phone: "021 0000 0000",
      summary: "",
      links: [
        { id: "sl1", type: "instagram", url: "https://instagram.com/example" },
        { id: "sl2", type: "telegram", url: "https://t.me/example" },
      ],
    },
    site: {
      ...base.site,
      aboutText: "Frameline is for people who love film: fair reviews, critic and audience scores side by side, and a list for everything you shouldn't miss.",
      contactTitle: "Say hello",
      contactText: "A film you'd like us to review? An idea for working together, or a question? Write to us.",
      styleTitle: "Latest stories",
      gallery: [],
      testimonials: [
        { id: "t1", name: "Sara M.", role: "Member since 2022", text: "Frameline's reviews are fair and sharp. I always check here before heading to the cinema.", rating: 5 },
        { id: "t2", name: "Kian R.", role: "Sci-fi devotee", text: "Seeing the audience score next to the critic's really helps — my watchlist is never empty.", rating: 5 },
        { id: "t3", name: "Niloofar H.", role: "Amateur critic", text: "I can post my take and get replies — it feels like a real film crowd.", rating: 4 },
      ],
      shop: {
        newTitle: "Fresh reviews",
        newText: "Films we reviewed this week.",
        discoverTitle: "Genres",
        bestTitle: "Critics' top picks",
        bestText: "The films that scored highest with us.",
        promoTitle: "What viewers say",
        lookProductId: "hourglass",
        stats: [
          { id: "n1", value: "1,200+", label: "film reviews" },
          { id: "n2", value: "45,000", label: "active members" },
          { id: "n3", value: "180,000", label: "audience votes" },
          { id: "n4", value: "12", label: "years on screen" },
        ],
        newsletterTitle: "New films, every week",
        newsletterText: "A short round-up of the week's reviews and the films not to miss, straight to your inbox.",
        reviewsAutoApprove: false,
        pages: [
          { id: "pg1", slug: "about", title: "About Frameline", text: "Frameline was started by critics and film lovers who wanted reviews to be simple, fair and open to everyone." },
          { id: "pg2", slug: "rules", title: "Review guidelines", text: "Reviews appear after a quick check. Please don't spoil endings, and be kind to each other." },
          { id: "pg3", slug: "privacy", title: "Privacy", text: "Your mobile number is only used to sign in and is never shown." },
        ],
        posts: [
          post("a1", "Ten films not to miss this year", "green-code", 2, "Lists", "It was a year full of surprises, from clever sci-fi to quiet, deep dramas.\n\nHere are ten films we think are a different experience on the big screen.\n\nWhich have you seen? Tell us under each film."),
          post("a2", "Behind “Before Midnight Strikes”: a talk with the director", "last-hour", 6, "Interviews", "Nima Farahmand talks about the hard days of shooting in the city's old clock tower.\n\nHe explains why he made the film almost without music, and how he prepared the cast for the long takes."),
          post("a3", "A horror guide for the faint-hearted", "hall-shadow", 12, "Notes", "Horror doesn't have to ruin your nights. A few simple tips to enjoy the genre.\n\nStart with the milder ones, watch with friends — and keep the volume sensible!"),
          post("a4", "Why documentaries are back", "beyond-peak", 20, "Analysis", "Over the last few years documentaries have moved from the margins to the main stage.\n\nWe look at why, and pick a few worth watching."),
        ],
        categories: [
          { id: "g1", name: "Drama" },
          { id: "g2", name: "Comedy" },
          { id: "g3", name: "Crime & mystery" },
          { id: "g4", name: "Horror" },
          { id: "g5", name: "Sci-fi" },
          { id: "g6", name: "Action & adventure" },
          { id: "g7", name: "Documentary" },
        ],
        products,
      },
    },
  };
}
