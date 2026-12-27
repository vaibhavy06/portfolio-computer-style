/**
 * Central content for Vaibhav Yadav's personal site.
 *
 * Everything the UI renders should come from this file so copy can be
 * edited in one place. Claims are kept deliberately defensible: no
 * invented metrics, users, or performance numbers anywhere below.
 * Entries marked "sample — edit me" are placeholders, not facts.
 */

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export interface Profile {
  name: string;
  headline: string;
  degree: string;
  year: string;
  semester: string;
  college: string;
  collegeShort: string;
  graduating: number;
  location: string;
  intro: string;
  links: {
    github: string;
    linkedin: string;
    leetcode: string;
    resume: string;
  };
}

export const profile: Profile = {
  name: "Vaibhav Yadav",
  headline:
    "Computer science student exploring intelligent systems, software engineering, and emerging computing paradigms.",
  degree: "B.Tech in Computer Science & Engineering",
  year: "2nd year",
  semester: "Semester 3",
  college: "Maharana Pratap Engineering College (MPEC), MPGI",
  collegeShort: "MPEC, MPGI",
  graduating: 2029,
  location: "India",
  intro:
    "I'm Vaibhav, a computer science student fascinated by the intersection of intelligent systems, software engineering, and emerging computing paradigms. I enjoy understanding how things work beneath the surface — from neural networks and distributed systems to brain-inspired computing architectures. I spend my time building software, experimenting with AI systems, contributing to open source, exploring research, and occasionally disappearing into a good book. I believe the most interesting things are built when curiosity meets engineering.",
  links: {
    github: "https://github.com/vaibhavy06",
    linkedin: "https://www.linkedin.com/in/vaibhav-yadav-59a716355/",
    leetcode: "https://leetcode.com/u/vaibhavyadav_2006/",
    resume:
      "https://drive.google.com/file/d/1BRNFvEgY_OR6v0yM8LLteDRJhfINaVM5/view?usp=drivesdk",
  },
};

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export interface Project {
  id: string;
  name: string;
  category: string;
  tagline: string;
  problem: string;
  architecture: string;
  stack: string[];
  contribution: string;
  status: string;
  github?: string;
  demo?: string;
}

export const projects: Project[] = [
  {
    id: "pralay",
    name: "PRALAY",
    category: "Disaster response · Geospatial intelligence",
    tagline:
      "A risk command centre for seeing disaster risk on a map and planning evacuation routes through it.",
    problem:
      "During a flood or landslide, the hard questions are spatial: which areas are at risk, which roads are still usable, and how do people get out? That information is usually scattered across reports and maps that were never designed to be read under pressure.",
    architecture:
      "A React + TypeScript front end renders risk layers and routes on an interactive MapLibre map. A FastAPI service models the road network as a graph (NetworkX) so evacuation planning becomes a shortest-path problem, with SQLite for local persistence and the Gemini API assisting with natural-language summaries of the situation.",
    stack: [
      "React",
      "TypeScript",
      "MapLibre",
      "FastAPI",
      "NetworkX",
      "SQLite",
      "Gemini API",
    ],
    contribution:
      "Designed the concept and system architecture: the risk-map model, graph-based evacuation routing, and the command-centre interface.",
    status:
      "Live demo built from the project spec; the GitHub repository currently holds the README/spec rather than the full source. Demo telemetry is simulated and labelled as such.",
    github: "https://github.com/vaibhavy06/PRALAY--2.0",
    demo: "https://pralay-2-0.vercel.app",
  },
  {
    id: "sentinelx",
    name: "SentinelX",
    category: "Security · Real-time monitoring",
    tagline:
      "A real-time security monitoring system that streams events to a live dashboard instead of burying them in logs.",
    problem:
      "Security events are only useful if someone sees them while they still matter. Log files reviewed after the fact turn detection into archaeology.",
    architecture:
      "An asynchronous FastAPI backend ingests and processes events, pushing updates to a React + TypeScript dashboard over WebSockets. Redis handles fast, ephemeral state; JWT secures access; Prometheus collects metrics and Grafana visualises system health alongside the security feed.",
    stack: [
      "FastAPI (async)",
      "React",
      "TypeScript",
      "WebSocket",
      "Redis",
      "JWT",
      "Prometheus",
      "Grafana",
    ],
    contribution:
      "Built the async event pipeline, the WebSocket streaming layer, authentication, and the monitoring setup.",
    status: "In development; source available on GitHub.",
    github: "https://github.com/vaibhavy06/sentinelx-",
  },
  {
    id: "churniq",
    name: "ChurnIQ",
    category: "Machine learning · Customer analytics",
    tagline:
      "Predicting which customers are likely to churn — and explaining why, not just scoring them.",
    problem:
      "A churn score on its own doesn't tell a team what to do. Without knowing which factors drive the prediction, retention efforts are guesswork.",
    architecture:
      "A Python ML pipeline (Pandas and NumPy for data work, scikit-learn for modelling) served through FastAPI, with a Streamlit interface for exploring predictions. SHAP values explain each prediction in terms of the features that pushed it up or down.",
    stack: [
      "Python",
      "Pandas",
      "NumPy",
      "scikit-learn",
      "Streamlit",
      "FastAPI",
      "SHAP",
    ],
    contribution:
      "Built the data pipeline, trained and evaluated the churn model, and wired SHAP explanations into the interface so predictions stay interpretable.",
    status: "Completed learning-to-product project; model and UI built end to end.",
  },
  {
    id: "whisperverse",
    name: "WhisperVerse",
    category: "Social platform · Anonymous communities",
    tagline:
      "An anonymous social platform — part Reddit, part Instagram — built around judgement-free identity.",
    problem:
      "Most social platforms tie every post to a public identity, which quietly discourages honesty. WhisperVerse asks what people share when the audience can't judge who they are.",
    architecture:
      "A self-contained social app with For You / Following / Discover feeds, topic communities, 24-hour stories, direct messages, a universal composer (confessions, image carousels, reels, polls), profiles, search, and light/dark modes. A 'Midnight Vault' window opens late at night for the thoughts people only have then.",
    stack: ["React", "TypeScript", "Next.js", "REST APIs"],
    contribution:
      "Designed and built the platform end to end: feeds, communities, stories, messaging, composer, and the anonymous-identity model.",
    status:
      "Live demo deployed; data is in-memory in the demo and may reset, and media is URL-based rather than uploaded.",
    github: "https://github.com/vaibhavy06/Whisper-Verse-07",
    demo: "https://whisper-verse-vaibhavy06s-projects.vercel.app",
  },
  {
    id: "shorless",
    name: "SHORLESS",
    category: "Urban intelligence · Noise mapping",
    tagline:
      "Urban noise intelligence for Kanpur — treating city sound as data worth mapping, not just enduring.",
    problem:
      "Noise is one of the most felt and least measured forms of urban pollution. Without a map of where a city is loud, and when, there's nothing concrete to act on.",
    architecture:
      "A web application that visualises noise across the city, with account registration, login, and an admin dashboard for managing the data behind the map.",
    stack: ["Next.js", "TypeScript", "React"],
    contribution:
      "Built the application and its authentication and admin flows, and deployed the working site.",
    status:
      "Live demo deployed; demo data persistence is in-memory and resets on cold start.",
    demo: "https://shorless-traffic.vercel.app",
  },
  {
    id: "neural-network-from-scratch",
    name: "Neural Network From Scratch",
    category: "Learning project · Deep learning fundamentals",
    tagline:
      "A neural network built with nothing but Python and NumPy — no frameworks, no shortcuts.",
    problem:
      "It's easy to call model.fit() without understanding what learning actually is. Building the machinery by hand is how the maths stops being abstract.",
    architecture:
      "Forward propagation, loss computation, backpropagation, and gradient-descent weight updates implemented directly with NumPy matrix operations, so every gradient can be traced by hand.",
    stack: ["Python", "NumPy"],
    contribution:
      "Implemented the full training loop from first principles as a study of how neural networks actually learn.",
    status: "Learning project — built to understand, not to ship.",
  },
  {
    id: "parksense",
    name: "ParkSense",
    category: "Smart cities · Real-time systems",
    tagline:
      "Smart parking that shows spot availability live, so finding a space stops being a guessing game.",
    problem:
      "Drivers circle blocks hunting for parking because availability information doesn't exist where the decision is made — in the car, in the moment.",
    architecture:
      "A Next.js application with Prisma over PostgreSQL for parking data, and Socket.io pushing availability changes to clients in real time as spots fill and free up.",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Socket.io"],
    contribution:
      "Built the full-stack application: data model, real-time availability updates, and the driver-facing interface.",
    status: "Built as a full-stack systems project.",
  },
  {
    id: "scalable-api-system",
    name: "Scalable API System",
    category: "Backend engineering · Microservices",
    tagline:
      "A microservices API system built to practise how backends scale beyond a single process.",
    problem:
      "A single monolithic API is easy to write and hard to grow. This project explores the patterns — service boundaries, caching, containerisation — that let a backend scale deliberately.",
    architecture:
      "FastAPI microservices containerised with Docker, PostgreSQL for durable storage, and Redis as the caching layer in front of hot paths.",
    stack: ["FastAPI", "Python", "Docker", "PostgreSQL", "Redis"],
    contribution:
      "Designed the service split and implemented the APIs, caching strategy, and container setup.",
    status: "Built as a backend-architecture project.",
  },
];

/* ------------------------------------------------------------------ */
/* Skills (no percentages — tools I actually work with)                */
/* ------------------------------------------------------------------ */

export interface SkillCategory {
  id: string;
  title: string;
  note?: string;
  skills: string[];
}

export const skills: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming",
    skills: ["Python", "C/C++", "JavaScript", "TypeScript", "Go (learning)"],
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    skills: [
      "Machine learning",
      "Deep learning fundamentals",
      "scikit-learn",
      "Pandas",
      "NumPy",
      "Model interpretability (SHAP)",
      "Neural networks from scratch",
    ],
  },
  {
    id: "backend-fullstack",
    title: "Backend & Full Stack",
    skills: [
      "FastAPI",
      "React",
      "Next.js",
      "Node.js",
      "REST APIs",
      "WebSockets",
      "PostgreSQL",
      "SQLite",
      "Prisma",
      "Redis",
      "JWT authentication",
    ],
  },
  {
    id: "ai-engineering",
    title: "AI Engineering",
    skills: [
      "LangChain",
      "LangGraph",
      "FAISS",
      "Hugging Face",
      "LoRA / QLoRA",
      "LLM APIs (Gemini)",
      "RAG pipelines",
    ],
  },
  {
    id: "infrastructure-tools",
    title: "Infrastructure & Tools",
    skills: [
      "Docker",
      "Git & GitHub",
      "Vercel",
      "Prometheus",
      "Grafana",
      "Linux",
      "Streamlit",
      "MapLibre",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

export interface Achievement {
  id: string;
  title: string;
  detail: string;
}

export const achievements: Achievement[] = [
  {
    id: "sih",
    title: "Smart India Hackathon — 2× Finalist",
    detail:
      "Reached the finals of Smart India Hackathon twice, building under real problem statements and hard deadlines.",
  },
  {
    id: "girlscript",
    title: "GirlScript Summer of Code — Intern",
    detail:
      "Contributed to open source through the GirlScript Summer of Code programme.",
  },
  {
    id: "leetcode",
    title: "600+ LeetCode problems",
    detail:
      "Consistent problem-solving practice across data structures and algorithms.",
  },
  {
    id: "geeksforgeeks",
    title: "200+ GeeksforGeeks problems",
    detail: "Additional DSA practice alongside coursework.",
  },
  {
    id: "neetcode",
    title: "100+ NeetCode problems",
    detail: "Pattern-based interview preparation practice.",
  },
];

/* ------------------------------------------------------------------ */
/* Research interests                                                  */
/*                                                                     */
/* These are interests being explored, not published research.         */
/* Every entry is labelled accordingly.                                */
/* ------------------------------------------------------------------ */

export type ResearchStage = "interest" | "exploring";

export interface ResearchArea {
  id: string;
  title: string;
  stage: ResearchStage;
  summary: string;
  topics: string[];
  questions: string[];
}

export const researchAreas: ResearchArea[] = [
  {
    id: "neuromorphic-computing",
    title: "Neuromorphic Computing",
    stage: "exploring",
    summary:
      "Brain-inspired computing architectures that process information the way neural tissue does — sparsely, in parallel, and with events instead of clock cycles. The appeal is efficiency: the brain does extraordinary computation on roughly the power of a light bulb, and understanding why feels like one of the deepest questions in computing.",
    topics: [
      "Spiking neural networks (SNNs)",
      "Event-driven / asynchronous computation",
      "Memristors and in-memory computing",
      "Neuromorphic hardware (e.g. Intel Loihi, IBM TrueNorth)",
      "Energy efficiency of biological vs. artificial computation",
      "Synaptic plasticity and local learning rules (STDP)",
    ],
    questions: [
      "How much of the brain's efficiency comes from sparsity and event-driven signalling, and how much from the substrate itself?",
      "Can local learning rules like STDP ever match backpropagation on hard tasks, or do we need a hybrid?",
      "What programming model makes neuromorphic hardware usable by ordinary software engineers?",
      "Where does neuromorphic computing win first — edge sensing, robotics, or somewhere unexpected?",
    ],
  },
  {
    id: "llm-systems",
    title: "LLM Systems",
    stage: "exploring",
    summary:
      "The engineering around large language models: how they are fine-tuned efficiently, grounded in retrieved knowledge, orchestrated into agents, and served reliably. Less about the model as magic, more about the system as engineering.",
    topics: [
      "Parameter-efficient fine-tuning (LoRA / QLoRA)",
      "Retrieval-augmented generation (RAG) and vector search (FAISS)",
      "Agent orchestration (LangChain, LangGraph)",
      "LLM evaluation and failure modes",
      "Quantisation and efficient inference",
      "Tool use and structured outputs",
    ],
    questions: [
      "When does fine-tuning actually beat good retrieval plus prompting — and how do you measure that honestly?",
      "How do agent systems fail in production, and what guardrails catch it before users do?",
      "What does reliable evaluation look like for open-ended LLM outputs?",
      "How far can quantisation shrink a model before capability falls off a cliff?",
    ],
  },
];

export interface ResearchTimelineEntry {
  id: string;
  label: string;
  stage: ResearchStage;
  detail: string;
}

/** Ordered by curiosity, not by date — no dates are claimed here. */
export const researchTimeline: ResearchTimelineEntry[] = [
  {
    id: "rt-neural-networks",
    label: "How neural networks actually learn",
    stage: "exploring",
    detail:
      "Building a neural network from scratch in NumPy — forward pass, backpropagation, gradient descent — to make the maths concrete.",
  },
  {
    id: "rt-llm-systems",
    label: "LLM systems & fine-tuning",
    stage: "exploring",
    detail:
      "LoRA/QLoRA, RAG with FAISS, and agent frameworks (LangChain, LangGraph) — the engineering layer around language models.",
  },
  {
    id: "rt-neuromorphic",
    label: "Neuromorphic / brain-inspired computing",
    stage: "interest",
    detail:
      "Reading into spiking neural networks, event-driven computation, and why biological hardware is so much more efficient than ours.",
  },
  {
    id: "rt-distributed",
    label: "Distributed systems",
    stage: "interest",
    detail:
      "How systems stay correct and available when no single machine holds the whole truth — the other side of 'how things work beneath the surface'.",
  },
];

/* ------------------------------------------------------------------ */
/* Books                                                               */
/*                                                                     */
/* SAMPLE ENTRIES — placeholders to be replaced with real reading.     */
/* Every entry is explicitly marked "sample — edit me".                */
/* ------------------------------------------------------------------ */

export type BookCategory =
  | "Fiction"
  | "Classics"
  | "Philosophy"
  | "Psychology"
  | "Science"
  | "Tech";

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  status: "sample — edit me";
  note: string;
}

export const books: Book[] = [
  {
    id: "book-sample-fiction",
    title: "Sample Fiction Title",
    author: "Sample Author",
    category: "Fiction",
    status: "sample — edit me",
    note: "Placeholder — replace with a novel that actually stayed with you, and one honest line about why.",
  },
  {
    id: "book-sample-classics",
    title: "Sample Classic Title",
    author: "Sample Author",
    category: "Classics",
    status: "sample — edit me",
    note: "Placeholder — a classic you have read (or are reading), not one that merely looks good on a shelf.",
  },
  {
    id: "book-sample-philosophy",
    title: "Sample Philosophy Title",
    author: "Sample Author",
    category: "Philosophy",
    status: "sample — edit me",
    note: "Placeholder — swap in the philosophy book that changed how you think about something.",
  },
  {
    id: "book-sample-psychology",
    title: "Sample Psychology Title",
    author: "Sample Author",
    category: "Psychology",
    status: "sample — edit me",
    note: "Placeholder — a psychology title you would genuinely recommend, with the idea you took from it.",
  },
  {
    id: "book-sample-science",
    title: "Sample Science Title",
    author: "Sample Author",
    category: "Science",
    status: "sample — edit me",
    note: "Placeholder — popular science that fed the curiosity behind the research interests above.",
  },
  {
    id: "book-sample-tech",
    title: "Sample Tech Title",
    author: "Sample Author",
    category: "Tech",
    status: "sample — edit me",
    note: "Placeholder — a computing book worth the hours, e.g. systems, AI, or how computers really work.",
  },
];

/* ------------------------------------------------------------------ */
/* Music                                                               */
/*                                                                     */
/* Interest cards only — deliberately no audio URLs.                   */
/* ------------------------------------------------------------------ */

export interface MusicInterest {
  id: string;
  title: string;
  kind: "artist" | "genre" | "instrument";
  note: string;
}

export const musicInterests: MusicInterest[] = [
  {
    id: "radiohead",
    title: "Radiohead",
    kind: "artist",
    note: "For late-night coding and thinking too much — in the best way.",
  },
  {
    id: "old-bollywood",
    title: "Old Bollywood",
    kind: "genre",
    note: "The classics. Melodies that have outlived every trend since.",
  },
  {
    id: "rnb",
    title: "R&B",
    kind: "genre",
    note: "Smooth, late-evening listening.",
  },
  {
    id: "indie",
    title: "Indie",
    kind: "genre",
    note: "Small artists, honest songs, found one recommendation at a time.",
  },
  {
    id: "piano",
    title: "Piano",
    kind: "instrument",
    note: "An instrument to learn properly, not just admire.",
  },
  {
    id: "guitar",
    title: "Guitar",
    kind: "instrument",
    note: "Six strings and the discipline of daily practice.",
  },
];

export interface PlaylistCard {
  id: string;
  title: string;
  mood: string;
  basedOn: string[];
  /** No audio URL by design — link a real playlist here when ready. */
  url?: string;
}

export const playlistCards: PlaylistCard[] = [
  {
    id: "playlist-deep-focus",
    title: "Deep Focus",
    mood: "For long building sessions and problem sets.",
    basedOn: ["Radiohead", "Indie"],
  },
  {
    id: "playlist-old-soul",
    title: "Old Soul",
    mood: "Slow evenings and older melodies.",
    basedOn: ["Old Bollywood"],
  },
  {
    id: "playlist-late-night",
    title: "Late Night",
    mood: "R&B and indie after midnight.",
    basedOn: ["R&B", "Indie"],
  },
  {
    id: "playlist-instruments",
    title: "Keys & Strings",
    mood: "Piano and guitar pieces to learn from and unwind with.",
    basedOn: ["Piano", "Guitar"],
  },
];

/* ------------------------------------------------------------------ */
/* Journey                                                             */
/*                                                                     */
/* Only milestones that are actually known. No fabricated dates:       */
/* B.Tech started 2025, graduating 2029, SIH finalist ×2, GirlScript.  */
/* ------------------------------------------------------------------ */

export interface JourneyMilestone {
  id: string;
  period: string;
  title: string;
  detail: string;
}

export const journey: JourneyMilestone[] = [
  {
    id: "journey-btech-start",
    period: "2025",
    title: "Started B.Tech CSE at MPEC, MPGI",
    detail:
      "Began the computer science degree at Maharana Pratap Engineering College — and, with it, building software seriously rather than just studying it.",
  },
  {
    id: "journey-building",
    period: "Along the way",
    title: "Building in public",
    detail:
      "Projects across disaster response (PRALAY), security monitoring (SentinelX), ML (ChurnIQ), anonymous social platforms (WhisperVerse), and urban intelligence (SHORLESS) — each one a different corner of how systems work.",
  },
  {
    id: "journey-sih",
    period: "Along the way",
    title: "Smart India Hackathon finalist — twice",
    detail:
      "Two runs to the SIH finals: real problem statements, hard deadlines, and teams that had to ship.",
  },
  {
    id: "journey-girlscript",
    period: "Along the way",
    title: "GirlScript Summer of Code intern",
    detail: "Contributing to open source and learning how real codebases are run.",
  },
  {
    id: "journey-now",
    period: "Now",
    title: "2nd year, Semester 3",
    detail:
      "Coursework by day; AI systems, LLM engineering, and neuromorphic-computing curiosity the rest of the time. 600+ LeetCode problems and counting.",
  },
  {
    id: "journey-graduation",
    period: "2029",
    title: "Graduating",
    detail:
      "B.Tech CSE, class of 2029 — the goal is to arrive there having built things that matter and understood them deeply.",
  },
];
