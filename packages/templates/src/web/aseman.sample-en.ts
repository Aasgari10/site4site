// English sample for the Aseman portfolio: as full as the Persian one, with its own person, places and
// wording (not a translation line by line).
import type { ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const ABOUT =
  "Hi! I'm Alex Carter, a front-end developer based in Portland, Oregon. I fell for programming as a teenager, and building software — and untangling hard problems with code — has never stopped being fun.\nFor the last seven years I've built fast, accessible web apps with React and TypeScript, from small landing pages to dashboards used by thousands of people every day.\nI care about clean code, clear interfaces and the small details that make a product feel effortless.";

export function asemanSampleEn(): ResumeData {
  const base = sampleResume("en");
  return {
    ...base,
    basics: {
      ...base.basics,
      fullName: "Alex Carter",
      jobTitle: "Front-End Developer",
      email: "alex.carter@example.com",
      phone: "+1 (503) 555-0142",
      location: "Portland, Oregon",
      summary: ABOUT,
      links: [
        { id: "l1", type: "github", url: "https://github.com/example" },
        { id: "l2", type: "linkedin", url: "https://linkedin.com/in/example" },
        { id: "l3", type: "dribbble", url: "https://dribbble.com/example" },
        { id: "l4", type: "instagram", url: "https://instagram.com/example" },
      ],
    },
    experience: [
      {
        id: "e1",
        company: "Northwind Labs",
        position: "Senior Front-End Developer",
        location: "Portland, OR",
        period: { start: "2022-03", current: true },
        description: "Leading the front end of a store-management dashboard used by more than 20,000 merchants.",
        highlights: ["Cut first load from 4s to 1.5s", "Built a component library shared by three product teams", "Mentored four junior developers"],
      },
      {
        id: "e2",
        company: "Brightwave Studio",
        position: "Front-End Developer",
        location: "Seattle, WA",
        period: { start: "2019-06", end: "2022-02", current: false },
        description: "Built marketing sites and web apps for clients in retail, travel and healthcare.",
        highlights: ["Shipped 20+ client projects", "Introduced TypeScript and automated testing"],
      },
      {
        id: "e3",
        company: "Pixel & Pine",
        position: "Junior Web Developer",
        location: "Portland, OR",
        period: { start: "2017-09", end: "2019-05", current: false },
        description: "Turned designs into responsive, accessible pages and small interactive features.",
        highlights: [],
      },
    ],
    education: [
      {
        id: "ed1",
        institution: "Oregon State University",
        degree: "B.Sc.",
        field: "Computer Science",
        period: { start: "2013-09", end: "2017-06", current: false },
        grade: "GPA 3.7",
      },
    ],
    skills: [
      { id: "as1", name: "JavaScript", description: "JavaScript is where I started, and I still enjoy how much it lets you build. I'm at home with the DOM, async code and modern browser APIs, and I write it so the next person can read it easily." },
      { id: "as2", name: "TypeScript", description: "TypeScript lets me write large projects that are safer and easier to read. With clear types, mistakes show up while I'm coding, long before a user can trip over them." },
      { id: "as3", name: "Next.js", description: "With Next.js I build sites that are fast and easy for search engines to read — from a simple introduction page to a complete online store with server-rendered pages." },
      { id: "as4", name: "React", description: "I design interactive interfaces with React that stay easy to maintain: reusable components, sensible state and real care for accessibility, so everyone can use them." },
      { id: "as5", name: "Node.js", description: "On the server I use Node.js to build APIs, connect databases, sign users in and handle payments — always with an eye on security, speed and code that's simple to change." },
      { id: "as6", name: "UI design", description: "Before writing code I sketch the pages and the paths people will take through them. Working in Figma with designers, I make sure the finished product looks the way it was meant to." },
    ],
    projects: [
      { id: "ap1", title: "Store admin dashboard", url: "https://example.com/shop-admin", technologies: [], images: [] },
      { id: "ap2", title: "Component library", url: "https://example.com/components", technologies: [], images: [] },
      { id: "ap3", title: "Music discovery app", url: "https://example.com/music", technologies: [], images: [] },
      { id: "ap4", title: "Personal portfolio site", url: "https://example.com/portfolio", technologies: [], images: [] },
      { id: "ap5", title: "Online booking system", url: "https://example.com/booking", technologies: [], images: [] },
      { id: "ap6", title: "Sales report dashboard", url: "https://example.com/reports", technologies: [], images: [] },
    ],
    site: {
      ...base.site,
      gallery: base.site?.gallery ?? [],
      tagline: "Curious, persistent, and in love with solving problems",
      heroImage: sampleImage("sky"),
      accentImage: sampleImage("canyon"),
      aboutImage: sampleImage("ali"),
      aboutText: ABOUT,
      bandText: "Designing and building web apps with JavaScript",
      address: "1200 NW Couch St, Portland, OR 97209",
      contactNote: "Please call during working hours. I check email every morning at 8 and reply within one working day.",
    },
  };
}
