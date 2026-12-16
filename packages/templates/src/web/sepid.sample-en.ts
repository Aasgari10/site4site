// The English sample of the portfolio template "Sepid" ("Whitespace"): Ethan Cole, a web designer in Portland.
import type { ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

export function sepidSampleEn(): ResumeData {
  const base = sampleResume("en");
  const img = (n: string) => sampleImage(`sepid-en-${n}`);
  const more =
    " I start every design by getting to know the people who will use it, and I stay with the team down to the last detail; the result is a product that looks beautiful and is easy to use.";
  return {
    ...base,
    locale: "en",
    basics: {
      ...base.basics,
      fullName: "Ethan Cole",
      jobTitle: "Web Designer",
      email: "ethan@example.com",
      phone: "+1 (503) 555-0187",
      location: "Portland, Oregon",
      avatarUrl: img("avatar"),
      summary:
        "I'm a web and UI designer, and for more than seven years I've been designing websites and apps for brands and startups. I believe in simplicity, order and careful details.",
    },
    experience: [
      { id: "se1", position: "Senior UI Designer", company: "Northpeak Labs", location: "Portland, OR", period: { start: "2019-03", current: true }, description: "Leading the product design team, building the design system and working closely with engineering to ship new releases.", highlights: [] },
      { id: "se2", position: "UI Designer", company: "Lumen Studio", location: "Seattle, WA", period: { start: "2016-06", end: "2019-02", current: false }, description: "Designed websites and apps for more than thirty clients, from online stores to business platforms.", highlights: [] },
      { id: "se3", position: "Web Designer", company: "Brightline Creative", location: "Portland, OR", period: { start: "2014-09", end: "2016-05", current: false }, description: "Designed landing pages, banners and the visual identity of advertising campaigns.", highlights: [] },
    ],
    education: [
      { id: "sd1", institution: "Rhode Island School of Design", degree: "MFA", field: "Graphic Design", period: { start: "2012-09", end: "2014-07", current: false }, description: "Thesis on the role of typography in the readability of web pages." },
      { id: "sd2", institution: "University of Oregon", degree: "BFA", field: "Visual Communication", period: { start: "2008-09", end: "2012-07", current: false }, description: "Learned the basics of design, color and composition, and started working professionally alongside my studies." },
    ],
    skills: [
      { id: "ss1", name: "Online stores", category: "Design", level: 5, description: "Stores that make shopping simple, from the product page to the cart and checkout." + more },
      { id: "ss2", name: "Content writing", category: "Design", level: 3, description: "Short, clear copy for websites and social media that carries the brand's message the right way." },
      { id: "ss3", name: "Web design", category: "Design", level: 5, description: "Websites that look beautiful and load fast on every device, and lead visitors straight to what they came for." },
      { id: "ss4", name: "Project management", category: "Design", level: 4, description: "Planning, splitting the work and following up until delivery on time, with regular updates for the client." },
      { id: "ss5", name: "JavaScript", category: "Coding", level: 4 },
      { id: "ss6", name: "PHP", category: "Coding", level: 3 },
      { id: "ss7", name: "HTML & CSS", category: "Coding", level: 5 },
      { id: "ss8", name: "WordPress", category: "Coding", level: 4 },
    ],
    projects: [
      ["Workspace project", "Media"],
      ["Meeting room", "Mockup"],
      ["Cozy corner", "Media"],
      ["White cafe", "Mockup"],
      ["Modern home", "Video"],
      ["Studio office", "Media"],
    ].map(([title, role], k) => ({ id: `sp${k + 1}`, title: title!, role, url: `https://example.com/work-${k + 1}`, technologies: [], images: [img(`p${k + 1}`)] })),
    site: {
      ...base.site,
      aboutImage: img("me"),
      accentImage: img("g2"),
      aboutText:
        "I'm a web and UI designer, and for more than seven years I've been designing websites and apps for brands and startups. I start every project by listening: what your business needs, and what your customers are looking for.\n\nI believe in simplicity, order and careful details. I test every design until it's both beautiful and effortless to use, and I'm with you from the first rough sketch to the day the site goes live.",
      address: "Portland, Oregon",
      contactNote: "Available for new projects",
      gallery: [
        ["Into the hills", "May 2024"],
        ["Old streets", "June 2024"],
        ["Ready to travel", "July 2024"],
        ["My desk", "August 2024"],
        ["The endless road", "September 2024"],
        ["City rush", "October 2024"],
      ].map(([title, description], k) => ({ id: `sg${k + 1}`, title: title!, description, image: img(`g${k + 1}`) })),
      testimonials: [
        { id: "st1", name: "Ryan Mitchell", role: "Sports gear store", text: "From the first meeting it was clear he knew his craft. Our store's site is now more beautiful, and it sells more, too.", image: img("t1") },
        { id: "st2", name: "Jake Sullivan", role: "Thunder, a startup", text: "Precise, reliable and patient. He made every change we asked for with care, and the result was better than we expected.", image: img("t2") },
        { id: "st3", name: "Chris Walker", role: "Travel agency", text: "He designed our site so customers find the tour they want with ease. We'll definitely work with him again.", image: img("t3") },
      ],
      clients: ["Northpeak", "Lumen", "Brightline", "Oakfield", "Kitewave", "Harbor & Co", "Pixelyard"].map((name, k) => ({ id: `sc${k + 1}`, name, image: sampleImage(`sepid-en-c${k + 1}`, "png") })),
    },
  };
}
