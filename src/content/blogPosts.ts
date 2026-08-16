import heroAsset from "@/assets/hero-logo-3d.png.asset.json";

export type Block =
  | { type: "p"; text: string }
  | { type: "em"; text: string }
  | { type: "lines"; items: string[] }
  | { type: "list"; items: string[] }
  | { type: "h2"; text: string; id: string };

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  author: string;
  date: string;
  dateISO: string;
  readingTime: string;
  category: string;
  featuredImage: string;
  featuredAlt: string;
  intro: string;
  content: Block[];
};

const thinkArth: BlogPost = {
  slug: "think-arth-think-ahead",
  title: "Think Arth. Think Ahead.",
  description:
    "Why we started Arth AI and why commerce students deserve more than another chatbot.",
  eyebrow: "Arth Minds Blog",
  author: "Arth Minds",
  date: "Aug 2026",
  dateISO: "2026-08-01",
  readingTime: "5 min read",
  category: "Studio",
  featuredImage: heroAsset.url,
  featuredAlt: "The Arth A.I emblem rendered as a cinematic 3D mark",
  intro:
    "For decades, commerce students have been forced to learn through scattered resources.",
  content: [
    {
      type: "lines",
      items: [
        "One tab for notes.",
        "Another for PDFs.",
        "Another for YouTube.",
        "Another for news.",
        "Another for internships.",
        "Another for mock tests.",
        "Another AI chatbot to explain concepts.",
      ],
    },
    { type: "em", text: "Learning became fragmented." },
    { type: "p", text: "We believe it doesn't have to be this way." },
    { type: "p", text: "That's why we started Arth AI." },

    { type: "h2", id: "why-we-built-arth", text: "Why We Built Arth" },
    { type: "p", text: "Commerce is more than memorizing definitions or preparing for examinations." },
    { type: "p", text: "It's about understanding how businesses work, how economies move, how markets react, and how financial decisions shape the world." },
    { type: "p", text: "Yet, students often spend more time searching for resources than actually learning." },
    { type: "p", text: "Arth AI was created to solve that problem." },
    { type: "em", text: "Not by becoming another chatbot." },
    { type: "em", text: "But by becoming a complete workspace designed specifically for commerce students." },

    { type: "h2", id: "more-than-artificial-intelligence", text: "More Than Artificial Intelligence" },
    { type: "p", text: "Artificial Intelligence is only one part of Arth." },
    { type: "p", text: "Our goal is much larger." },
    { type: "p", text: "Imagine opening one workspace where you can:" },
    {
      type: "list",
      items: [
        "Learn accounting concepts",
        "Analyze PDFs instantly",
        "Generate smart notes",
        "Build mind maps",
        "Stay updated with finance news",
        "Prepare for placements",
        "Follow career roadmaps",
        "Track study streaks",
        "Organize your semester",
      ],
    },
    { type: "p", text: "All in one calm, distraction-free experience." },
    { type: "p", text: "That's Arth." },

    { type: "h2", id: "built-for-commerce", text: "Built for Commerce. From Day One." },
    { type: "p", text: "Most AI platforms are built for everyone." },
    { type: "p", text: "Which usually means they're built for no one in particular." },
    { type: "p", text: "Arth AI is different." },
    { type: "p", text: "Every feature is designed around commerce education." },
    { type: "p", text: "Whether you're studying:" },
    {
      type: "list",
      items: ["B.Com", "BBA", "CA", "CMA", "CS", "MBA", "Economics", "Finance"],
    },
    { type: "p", text: "Arth understands the language of commerce." },

    { type: "h2", id: "a-workspace-not-just-a-chatbot", text: "A Workspace, Not Just a Chatbot" },
    { type: "p", text: "We don't believe the future of education is another chat window." },
    { type: "em", text: "The future is an intelligent workspace." },
    {
      type: "lines",
      items: [
        "One that remembers your goals.",
        "Organizes your knowledge.",
        "Connects your notes with your documents.",
        "Turns lectures into revision sheets.",
        "Creates mock tests automatically.",
        "Helps you focus.",
        "And grows with you throughout your academic journey.",
      ],
    },

    { type: "h2", id: "privacy-comes-first", text: "Privacy Comes First" },
    { type: "em", text: "Your learning belongs to you." },
    { type: "p", text: "Memory inside Arth is optional." },
    { type: "p", text: "You choose what Arth remembers." },
    { type: "p", text: "Your notes remain yours." },
    { type: "p", text: "Your conversations remain yours." },
    { type: "p", text: "Technology should assist learning, not own it." },

    { type: "h2", id: "our-vision", text: "Our Vision" },
    { type: "p", text: "We dream of a future where every commerce student has access to a personal mentor." },
    {
      type: "lines",
      items: [
        "Not limited by geography.",
        "Not limited by expensive coaching.",
        "Not limited by time.",
      ],
    },
    { type: "p", text: "Just intelligent guidance available whenever it's needed." },

    { type: "h2", id: "built-by-students", text: "Built by Students. Built for Students." },
    { type: "p", text: "Arth AI is proudly built by Arth Minds, a team that believes education deserves better tools." },
    { type: "p", text: "Every feature is created with one question in mind:" },
    { type: "em", text: "\u201CWill this genuinely help a commerce student learn better?\u201D" },
    { type: "p", text: "If the answer is no, we don't build it." },

    { type: "h2", id: "this-is-just-the-beginning", text: "This Is Just the Beginning" },
    { type: "p", text: "Today, Arth AI is taking its first steps." },
    { type: "p", text: "Tomorrow, it will become an ecosystem for learning, careers, collaboration, and growth." },
    { type: "em", text: "We're not building software." },
    { type: "p", text: "We're building the future workspace for commerce students." },
    {
      type: "lines",
      items: ["One feature.", "One student.", "One idea at a time."],
    },
  ],
};

export const blogPosts: BlogPost[] = [thinkArth];

export const getPostBySlug = (slug?: string) =>
  blogPosts.find((p) => p.slug === slug);
