// English sample for the Aseman portfolio: as full as the Persian one, with its own person, places and
// wording (not a translation line by line).
import type { ResumeData } from "@rb/schema";
import { sampleImage, sampleResume } from "../sample";

const ABOUT =
  "Hi! I'm Alex Carter, a front-end developer based in Portland, Oregon. I fell for programming as a teenager, and the idea of building software — and untangling hard problems with code — has never stopped being exciting to me.\n\nI started out making simple websites for friends and small businesses in my neighborhood, then slowly moved on to bigger and more demanding projects: admin dashboards, online stores and web apps that thousands of people open every single day.\n\nToday I get to work in the field I love, and every project teaches me something new. I care that the finished product is fast and reliable, and just as much that it feels effortless and enjoyable for the people who use it.\n\nYou'll find a summary of my skills further down this page, and you're welcome to browse my projects too. Thanks for taking the time to visit — I'd love to hear about what you're building!";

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
      { id: "as1", name: "JavaScript", description: "As a JavaScript developer, I use the flexibility of the language to build rich features into web apps. Working with the DOM, asynchronous code with Promises and async/await, and modern language features is part of my everyday work. I rely on solid design patterns to solve problems creatively, and with a close understanding of how browsers work, I make sure apps run smoothly and quickly on every browser and device." },
      { id: "as2", name: "TypeScript", description: "TypeScript helps me write large projects that are safer and easier to read. With precise types, mistakes are caught long before they reach a user, and working as a team becomes simpler. I use generics, clear interfaces and strict checking so the code stays maintainable for years and changing it never feels risky." },
      { id: "as3", name: "Next.js", description: "With Next.js I build sites that are both fast and search-engine friendly. From simple introduction pages to complete online stores, I work with server-side rendering, static generation and image optimization so visitors see content in no time and the site earns a better place in Google results." },
      { id: "as4", name: "React", description: "I design interactive, maintainable interfaces with React. Reusable components, sensible state management and real care for accessibility are the constants of my work. My goal is for people to get things done without thinking about the interface, and for the team to ship new features quickly." },
      { id: "as5", name: "Node.js", description: "On the server I write Node.js: building APIs, connecting databases, signing users in and processing payments. I focus on security, fast responses and code that stays stable as the number of users keeps growing." },
      { id: "as6", name: "UI design", description: "Before writing any code, I design the page structure and the path people take through it. I build early prototypes in tools like Figma, test them with real users, and keep refining the details until the experience feels simple and pleasant." },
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
