import heroImg from "@/assets/hero-logo-3d.png.asset.json";

export type Block =
  | { type: "p"; text: string }
  | { type: "lead"; text: string }
  | { type: "emph"; text: string }
  | { type: "h2"; text: string; id: string }
  | { type: "list"; items: string[] };

export type StaticPost = {
  slug: string;
  title: string;
  description: string;
  author: string;
  date: string;
  dateISO: string;
  readingTime: string;
  category: string;
  featuredImage: string;
  blocks: Block[];
};

export const thinkArthThinkAhead: StaticPost = {
  slug: "think-arth-think-ahead",
  title: "Think Arth. Think Ahead.",
  description:
    "Why we started Arth AI and why commerce students deserve more than another chatbot.",
  author: "Arth Minds",
  date: "Aug 2026",
  dateISO: "2026-08-01",
  readingTime: "5 min read",
  category: "Arth Minds",
  featuredImage: heroImg.url,
  blocks: [
    { type: "lead", text: "For decades, commerce students have been forced to learn through scattered resources." },
    { type: "p", text: "One tab for notes." },
    { type: "p", text: "Another for PDFs." },
    { type: "p", text: "Another for YouTube." },
    { type: "p", text: "Another for news." },
    { type: "p", text: "Another for internships." },
    { type: "p", text: "Another for mock tests." },
    { type: "p", text: "Another AI chatbot to explain concepts." },
    { type: "emph", text: "Learning became fragmented." },
    { type: "p", text: "We believe it doesn't have to be this way." },
    { type: "p", text: "That's why we started Arth AI." },

    { type: "h2", text: "Why We Built Arth", id: "why-we-built-arth" },
    { type: "p", text: "Commerce is more than memorizing definitions or preparing for examinations." },
    { type: "p", text: "It's about understanding how businesses work, how economies move, how markets react, and how financial decisions shape the world." },
    { type: "p", text: "Yet, students often spend more time searching for resources than actually learning." },
    { type: "p", text: "Arth AI was created to solve that problem." },
    { type: "emph", text: "Not by becoming another chatbot." },
    { type: "emph", text: "But by becoming a complete workspace designed specifically for commerce students." },

    { type: "h2", text: "More Than Artificial Intelligence", id: "more-than-artificial-intelligence" },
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

    { type: "h2", text: "Built for Commerce. From Day One.", id: "built-for-commerce" },
    { type: "p", text: "Most AI platforms are built for everyone." },
    { type: "p", text: "Which usually means they're built for no one in particular." },
    { type: "p", text: "Arth AI is different." },
    { type: "p", text: "Every feature is designed around commerce education." },
    { type: "p", text: "Whether you're studying:" },
    { type: "list", items: ["B.Com", "BBA", "CA", "CMA", "CS", "MBA", "Economics", "Finance"] },
    { type: "p", text: "Arth understands the language of commerce." },

    { type: "h2", text: "A Workspace, Not Just a Chatbot", id: "a-workspace-not-just-a-chatbot" },
    { type: "p", text: "We don't believe the future of education is another chat window." },
    { type: "emph", text: "The future is an intelligent workspace." },
    { type: "p", text: "One that remembers your goals." },
    { type: "p", text: "Organizes your knowledge." },
    { type: "p", text: "Connects your notes with your documents." },
    { type: "p", text: "Turns lectures into revision sheets." },
    { type: "p", text: "Creates mock tests automatically." },
    { type: "p", text: "Helps you focus." },
    { type: "p", text: "And grows with you throughout your academic journey." },

    { type: "h2", text: "Privacy Comes First", id: "privacy-comes-first" },
    { type: "emph", text: "Your learning belongs to you." },
    { type: "p", text: "Memory inside Arth is optional." },
    { type: "p", text: "You choose what Arth remembers." },
    { type: "p", text: "Your notes remain yours." },
    { type: "p", text: "Your conversations remain yours." },
    { type: "p", text: "Technology should assist learning, not own it." },

    { type: "h2", text: "Our Vision", id: "our-vision" },
    { type: "p", text: "We dream of a future where every commerce student has access to a personal mentor." },
    { type: "p", text: "Not limited by geography." },
    { type: "p", text: "Not limited by expensive coaching." },
    { type: "p", text: "Not limited by time." },
    { type: "p", text: "Just intelligent guidance available whenever it's needed." },

    { type: "h2", text: "Built by Students. Built for Students.", id: "built-by-students" },
    { type: "p", text: "Arth AI is proudly built by Arth Minds, a team that believes education deserves better tools." },
    { type: "p", text: "Every feature is created with one question in mind:" },
    { type: "emph", text: "\u201CWill this genuinely help a commerce student learn better?\u201D" },
    { type: "p", text: "If the answer is no, we don't build it." },

    { type: "h2", text: "This Is Just the Beginning", id: "this-is-just-the-beginning" },
    { type: "p", text: "Today, Arth AI is taking its first steps." },
    { type: "p", text: "Tomorrow, it will become an ecosystem for learning, careers, collaboration, and growth." },
    { type: "emph", text: "We're not building software." },
    { type: "p", text: "We're building the future workspace for commerce students." },
    { type: "p", text: "One feature." },
    { type: "p", text: "One student." },
    { type: "p", text: "One idea at a time." },
    { type: "p", text: "Think Arth. Think Ahead." },
    { type: "p", text: "Welcome to Arth AI." },
  ],
};

export const staticPosts: StaticPost[] = [thinkArthThinkAhead];

export const getStaticPost = (slug?: string) =>
  staticPosts.find((p) => p.slug === slug) ?? null;

export const tocSections = (post: StaticPost) =>
  post.blocks.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");