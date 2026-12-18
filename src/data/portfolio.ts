export type Palette = { from: string; via: string; to: string; accent: string };

const jade: Palette = { from: '#02120b', via: '#064228', to: '#03140c', accent: '#10b981' };
const ocean: Palette = { from: '#04121f', via: '#0f4c6e', to: '#05080d', accent: '#4cc9ff' };
const cyanCore: Palette = { from: '#020b12', via: '#084b68', to: '#02060b', accent: '#38e8ff' };
const amber: Palette = { from: '#1a0d02', via: '#8a4a07', to: '#0a0806', accent: '#ffb547' };
const crimson: Palette = { from: '#2a0610', via: '#7a0f24', to: '#0b0710', accent: '#ff3d5a' };
const violet: Palette = { from: '#13051a', via: '#511075', to: '#0e0414', accent: '#a742f5' };

export const profile = {
  fullName: 'Pruthvi Joshi',
  displayName: 'Pruthvi Joshi',
  firstName: 'PRUTHVI',
  seriesTag: 'THE SERIES',
  originalLabel: 'A JOSHI ORIGINAL',
  role: 'AI Platform Engineer & Full-Stack Developer',
  tagline: ['AI / ML', 'Python', 'Full-Stack'],
  intro:
    'A results-driven AI Platform Engineer and Full Stack Developer with experience building intelligent, scalable systems across AI, LLMs, Computer Vision, Automation, IoT, and Web Development.',
  location: 'Ahmedabad, Gujarat',
  email: 'pruthvijsh09@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/pruthvi-joshi-737b76204/',
    github: 'https://github.com/joshibhai13',
  },
  resumePdf: '/portfolio/assets/Pruthvi_Joshi_Resume.pdf',
  portrait: {
    src: '/portfolio/assets/portrait-720.webp',
    srcSet:
      '/portfolio/assets/portrait-420.webp 420w, /portfolio/assets/portrait-720.webp 720w, /portfolio/assets/portrait-1100.webp 1100w',
    alt: 'Portrait of Pruthvi Joshi',
  },
  interests: ['Multimodal AI Systems', 'Computer Vision', 'Desktop Automation', 'Brain-Computer Interfaces'],
};

export const education = [
  {
    school: 'AD Patel Institute of Technology',
    place: 'Gujarat',
    degree: 'Bachelor of Technology — Computer Science & Design',
    period: '2023 — 2026',
    score: 'CS & Design',
  },
  {
    school: 'Sir Bhavsinhji Polytechnic Institute',
    place: 'Gujarat',
    degree: 'Diploma — Information Technology',
    period: '2020 — 2023',
    score: 'IT Diploma',
  },
];

export const experience = [
  {
    company: 'Foiwe Info Global Solutions',
    role: 'System Analyst — AI & Automation',
    place: 'Bengaluru, Karnataka',
    period: 'Feb 2026 – Present',
    points: [
      'Architect and implement AI-driven automation pipelines using LLMs, prompt engineering, and agent orchestration frameworks to accelerate analytical workflows by 40%.',
      'Design end-to-end system architectures translating complex stakeholder requirements into functional specifications, reducing delivery timelines significantly.',
      'Lead gap analysis and root cause analysis initiatives, optimizing cross-functional processes and improving operational efficiency.',
    ],
  },
  {
    company: 'Bhumitat Technologies',
    role: 'Software Developer — AI, Blockchain & Full Stack',
    place: 'Gujarat',
    period: 'Feb 2022 – Aug 2024',
    points: [
      'Developed and tested scalable web interfaces for enterprise applications; handled backend API integration and cross-functional bug resolution.',
      'Built automated test suites using Selenium WebDriver and PyTest, improving test coverage and release stability.',
      'Developed an AI-powered Voice Assistant System using Python and Artificial Intelligence technologies.',
    ],
  },
];

export type Metric = { value: string; label: string };

export type Project = {
  id: string;
  flagship?: boolean;
  title: string;
  tagline?: string;
  year: string;
  genre: string;
  logline: string;
  evolutionNote?: string;
  stack: string[];
  build: string[];
  features: string[];
  metrics: Metric[];
  github?: string;
  palette: Palette;
  motif: 'friday' | 'shield' | 'flow' | 'tenants';
};

export const projects: Project[] = [
  {
    id: 'friday',
    flagship: true,
    title: 'F.R.I.D.A.Y.',
    tagline: 'Your voice. Your screen. Your AI.',
    year: '2025 — 2026',
    genre: 'Flagship • Multimodal AI • Vision • Windows Automation',
    logline:
      'An intelligent multimodal desktop assistant that understands natural language, observes your screen and performs actions across Windows applications. Built with real-time conversational AI, computer vision, local language models and desktop automation.',
    evolutionNote:
      'Evolution of the Self-Building AI Assistant: expands the initial Python/PyQt5 voice assistant into a live screen-aware desktop agent (v3.5) with Gemini Live streaming, local quantized GGUF models, Windows UIA + RapidOCR grounding, YOLOv8/InsightFace vision, SQLite memory, and a mobile remote HUD.',
    stack: ['Python 3.10', 'PyQt5', 'Gemini Live', 'GGUF / Qwen / GUI-Owl', 'Windows UIA + RapidOCR', 'YOLOv8 + InsightFace', 'Whisper', 'Flask'],
    build: [
      'Engineered F.R.I.D.A.Y. as a dual-mode system pairing a PyQt5 Neural HUD & Flask Mobile Remote with the real-time Skydive Live Desktop overlay for supervised Windows control.',
      'Built a persistent single COM STA Windows UI Automation worker paired with RapidOCR coordinate grounding, UTF-16LE SendInput automation, and multi-point canvas draw_strokes execution.',
      'Integrated bidirectional 16 kHz / 24 kHz audio streaming with echo-isolated voice barge-in alongside offline local GGUF inference tuned for 4 GB VRAM and explicit Observe / Assist / Live safety guardrails.',
    ],
    features: [
      'Real-time Gemini Live voice & diff-gated screen streaming (Observe / Assist / Live modes)',
      'Offline local Qwen3.5-4B & GUI-Owl-1.5-2B GGUF + isolated faster-whisper STT',
      'English & Romanized Hinglish voice intelligence with instant F8 / double-Esc halt',
      'YOLOv8 object tracking, InsightFace 512-d biometrics, SQLite local memory & NASA/OSRM telemetry',
    ],
    metrics: [
      { value: '5', label: 'AI Engines (Auto · Gemini · Offline · OpenAI · Groq)' },
      { value: '22–28', label: 'FPS local desktop capture preview (internal test)' },
      { value: '4 GB', label: 'VRAM Vulkan auto-fit optimization' },
      { value: '<150 ms', label: 'F8 / Esc×2 emergency halt' },
    ],
    github: 'https://github.com/joshibhai13/F.R.I.D.A.Y',
    palette: cyanCore,
    motif: 'friday',
  },
  {
    id: 'gavedu',
    title: 'Gavedu Platform UI',
    year: '2024',
    genre: 'UI/UX • EdTech • Blockchain',
    logline: 'Blockchain-Powered Connectivity and EdTech platform.',
    stack: ['Figma', 'React', 'Blockchain', 'UI/UX'],
    build: [
      'Led design overhaul of course discovery and enrollment flow, increasing course completion rates by 32% and reducing cart abandonment by 18%.',
      'Developed responsive web interfaces using React and modern CSS frameworks, ensuring cross-device compatibility and accessibility standards.',
    ],
    features: [
      'High-fidelity prototypes',
      'Scalable design system',
      'Responsive web interfaces',
      'Blockchain integration',
    ],
    metrics: [
      { value: '10,000+', label: 'monthly active users' },
      { value: '32%', label: 'increase in completion' },
      { value: '18%', label: 'cart abandonment drop' },
    ],
    github: 'https://github.com/joshibhai13',
    palette: ocean,
    motif: 'flow',
  },
  {
    id: 'parking-system',
    title: 'Parking Management System',
    year: '2023',
    genre: 'MERN • Full-Stack',
    logline: 'Full-stack real-time parking management with role-based access and live slot tracking.',
    stack: ['MongoDB', 'Express', 'React', 'Node.js'],
    build: [
      'Built a full-stack real-time parking management application with role-based access, live slot tracking, JWT authentication, and REST API integration.',
      'Implemented design systems with reusable UI components and documentation, reducing design-to-code time by 30%.',
    ],
    features: [
      'Real-time slot tracking',
      'Role-based access',
      'JWT Authentication',
      'Reusable UI components',
    ],
    metrics: [
      { value: 'Real-time', label: 'Slot tracking' },
      { value: '30%', label: 'faster design-to-code' },
    ],
    palette: violet,
    motif: 'tenants',
  },
];

export type Achievement = {
  id: string;
  title: string;
  org: string;
  detail: string;
  laurel: string;
  link?: string;
};

export const achievements: Achievement[] = [
  {
    id: 'ai-automation',
    title: 'AI Platform Design',
    org: 'Foiwe Info Global Solutions',
    detail: 'Designed comprehensive design system with 80+ components, reducing design inconsistencies by 70%.',
    laurel: 'UI/UX Design',
  },
  {
    id: 'bci-research',
    title: 'Research Interests',
    org: 'BCI / Neurotech',
    detail: 'Neurotechnology & Brain-Computer Interfaces (BCI) — EEG Signal Processing & Transcription.',
    laurel: 'Research',
  },
];

export type Certification = { issuer: string; name: string; link: string };

export const certifications: Certification[] = [
  { issuer: 'Micro1', name: 'Micro1 Certified QA Automation Tester', link: '#' },
  { issuer: 'Microsoft', name: 'Microsoft Azure Certified Data Engineer', link: '#' },
  { issuer: 'Google', name: 'Google Cybersecurity Certificate', link: '#' },
  { issuer: 'Google', name: 'Google UX Design Certificate', link: '#' },
];

export type Skill = { name: string; mono: string; note?: string };
export type SkillCategory = { id: string; title: string; subtitle: string; skills: Skill[] };

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Languages',
    subtitle: 'Core Programming',
    skills: [
      { name: 'Python', mono: 'Py', note: 'Primary' },
      { name: 'JavaScript', mono: 'Js' },
      { name: 'TypeScript', mono: 'Ts' },
      { name: 'C/C++', mono: 'C+' },
      { name: 'SQL', mono: 'Sq' },
    ],
  },
  {
    id: 'aiml',
    title: 'AI / ML',
    subtitle: 'Intelligence & Vision',
    skills: [
      { name: 'LLMs', mono: 'Ll' },
      { name: 'RAG', mono: 'Ra' },
      { name: 'LangChain', mono: 'Lc' },
      { name: 'TensorFlow', mono: 'Tf' },
      { name: 'Computer Vision', mono: 'Cv' },
    ],
  },
  {
    id: 'fullstack',
    title: 'Full Stack',
    subtitle: 'Web & Desktop',
    skills: [
      { name: 'React', mono: 'Re' },
      { name: 'Node.js', mono: 'No' },
      { name: 'Express', mono: 'Ex' },
      { name: 'MongoDB', mono: 'Mg' },
      { name: 'REST APIs', mono: 'Ap' },
      { name: 'PyQt5 / Flask', mono: 'Qt' },
    ],
  },
  {
    id: 'uiux',
    title: 'UI / UX Design',
    subtitle: 'Design Systems',
    skills: [
      { name: 'User Research', mono: 'Ur' },
      { name: 'Wireframing', mono: 'Wi' },
      { name: 'Prototyping', mono: 'Pr' },
      { name: 'Figma', mono: 'Fg' },
      { name: 'Design Systems', mono: 'Ds' },
    ],
  },
];

export const skillEvidence: Record<string, string[]> = {
  Python: ['F.R.I.D.A.Y. Multimodal AI', 'Bhumitat Automation & Selenium'],
  LLMs: ['F.R.I.D.A.Y. (Gemini Live · Qwen · Groq)', 'System Analyst at Foiwe'],
  'Computer Vision': ['F.R.I.D.A.Y. (YOLOv8 · InsightFace · RapidOCR)'],
  React: ['Gavedu Platform UI', 'Parking Management System'],
  Figma: ['Gavedu Platform UI', 'AI Platform Design System (80+ components)'],
  'REST APIs': ['F.R.I.D.A.Y. Remote Server & SpaceAPI', 'Parking Management System'],
  'PyQt5 / Flask': ['F.R.I.D.A.Y. Native HUD & Mobile Command Server'],
};

export type Episode = {
  code: string;
  title: string;
  description: string;
  tags: string[];
  runtime: string;
  palette: Palette;
};

export type Season = {
  number: number;
  title: string;
  period: string;
  synopsis: string;
  episodes: Episode[];
};

export const seasons: Season[] = [
  {
    number: 1,
    title: 'The Foundations',
    period: '2020 — 2023',
    synopsis: 'Diploma in Information Technology at Sir Bhavsinhji Polytechnic Institute & early industry work at Bhumitat Technologies.',
    episodes: [
      {
        code: 'S01 E01',
        title: 'The Beginning',
        description: 'Diploma in Information Technology & foundational systems programming.',
        tags: ['IT', 'Diploma'],
        runtime: '2020 — 2023',
        palette: ocean,
      },
      {
        code: 'S01 E02',
        title: 'First Voice Assistant',
        description: 'Software Developer at Bhumitat Technologies — enterprise web interfaces, QA automation, and initial Python voice assistant.',
        tags: ['Python', 'Selenium', 'Voice AI'],
        runtime: '2022 — 2024',
        palette: violet,
      },
    ],
  },
  {
    number: 2,
    title: 'Entering AI & Product Engineering',
    period: '2023 — 2026',
    synopsis: 'B.Tech in Computer Science & Design at AD Patel Institute of Technology — uniting UI architecture with AI systems.',
    episodes: [
      {
        code: 'S02 E01',
        title: 'Design & Code',
        description: 'Bachelor of Technology in Computer Science & Design — Gavedu Platform UI and full-stack MERN products.',
        tags: ['B.Tech', 'CS & Design', 'React'],
        runtime: '2023 — 2026',
        palette: amber,
      },
    ],
  },
  {
    number: 3,
    title: 'F.R.I.D.A.Y. & Live Intelligence',
    period: '2025 — 2026',
    synopsis: 'Evolving the Self-Building AI Assistant into F.R.I.D.A.Y. alongside enterprise AI automation at Foiwe Info Global Solutions.',
    episodes: [
      {
        code: 'S03 E01',
        title: 'F.R.I.D.A.Y.',
        description: 'Flagship multimodal Windows desktop AI — live screen understanding, voice barge-in, local GGUF models, and supervised UI automation.',
        tags: ['Python', 'Gemini Live', 'Vision', 'PyQt5'],
        runtime: '2025 — 2026',
        palette: cyanCore,
      },
      {
        code: 'S03 E02',
        title: 'The Systems Analyst',
        description: 'System Analyst (AI & Automation) at Foiwe — building LLM orchestration workflows and an 80+ component design system.',
        tags: ['LLMs', 'Automation', 'Architecture'],
        runtime: '2026 — Present',
        palette: jade,
      },
    ],
  },
];

export type TopPick = { label: string; title: string; detail: string; palette: Palette };

export const topPicks: TopPick[] = [
  { label: 'Flagship AI System', title: 'F.R.I.D.A.Y.', detail: 'Voice + Vision + Desktop Control', palette: cyanCore },
  { label: 'Primary language', title: 'Python', detail: 'Core backend, AI & automation stack', palette: amber },
  { label: 'UI/UX Design', title: 'Gavedu', detail: '10,000+ active users', palette: ocean },
  { label: 'Full Stack', title: 'Parking System', detail: 'Real-time slot tracking', palette: violet },
  { label: 'Current focus', title: 'System Analyst', detail: 'AI & Automation at Foiwe', palette: jade },
];

export type IntroSlide = { kicker: string; title: string; lines: string[]; chips?: string[] };

export const introSlides: IntroSlide[] = [
  {
    kicker: 'Flagship Project',
    title: 'F.R.I.D.A.Y.',
    lines: ['Your voice. Your screen. Your AI.', 'Multimodal Windows desktop assistant with Live AI, Vision & local GGUF'],
    chips: ['Gemini Live', 'Qwen / GUI-Owl', 'Windows UIA', 'YOLOv8'],
  },
  {
    kicker: 'Education',
    title: 'B.Tech CS & Design',
    lines: ['AD Patel Institute of Technology, Gujarat', '2023 — 2026'],
    chips: ['Computer Science', 'UI/UX Systems'],
  },
  {
    kicker: 'Core Stack',
    title: 'Python first.',
    lines: ['AI, LLMs, Computer Vision & Desktop Automation', 'React, TypeScript, Node.js, PyQt5 & Figma'],
    chips: ['Python', 'React', 'Figma', 'Node.js', 'LLMs', 'PyQt5'],
  },
  {
    kicker: 'Three Originals',
    title: 'Built from Scratch',
    lines: ['F.R.I.D.A.Y. — Multimodal Desktop AI', 'Gavedu — Blockchain & UI/UX • Parking System — MERN'],
    chips: ['4 Certifications', 'Foiwe System Analyst'],
  },
];

export type ProfileId = 'pruthvi' | 'recruiter' | 'developer' | 'creative';
export type SectionId = 'about' | 'journey' | 'originals' | 'picks' | 'skills' | 'moments' | 'story';

export const viewerProfiles: {
  id: ProfileId;
  name: string;
  blurb: string;
  color: string;
  order: SectionId[];
}[] = [
  {
    id: 'pruthvi',
    name: 'Pruthvi',
    blurb: 'The full series, in order',
    color: '#e5132b',
    order: ['originals', 'about', 'journey', 'picks', 'skills', 'moments', 'story'],
  },
  {
    id: 'recruiter',
    name: 'Recruiter',
    blurb: 'Resume, achievements & skills first',
    color: '#4cc9ff',
    order: ['story', 'moments', 'skills', 'originals', 'about', 'journey', 'picks'],
  },
  {
    id: 'developer',
    name: 'Developer',
    blurb: 'F.R.I.D.A.Y., projects & stack first',
    color: '#46e3a8',
    order: ['originals', 'skills', 'journey', 'moments', 'about', 'picks', 'story'],
  },
  {
    id: 'creative',
    name: 'Creative',
    blurb: 'The story arc & highlights first',
    color: '#ffb547',
    order: ['journey', 'picks', 'originals', 'moments', 'about', 'skills', 'story'],
  },
];

export const sectionMeta: Record<SectionId, { nav: string; card: string; meta: string; palette: Palette }> = {
  about: { nav: 'About', card: 'About Me', meta: 'The Pilot • Background & focus', palette: violet },
  journey: { nav: 'Journey', card: 'My Journey', meta: `${seasons.length} Seasons • ${seasons.reduce((n, s) => n + s.episodes.length, 0)} Episodes`, palette: amber },
  originals: { nav: 'Originals', card: 'Flagship & Originals', meta: `${projects.length} Originals · F.R.I.D.A.Y.`, palette: cyanCore },
  picks: { nav: 'Top Picks', card: 'Top Picks', meta: 'Highlights from the resume', palette: jade },
  skills: { nav: 'Skills', card: 'My Skills', meta: `${skillCategories.length} Categories`, palette: ocean },
  moments: { nav: 'Moments', card: 'My Achievements', meta: `${achievements.length} Moments · ${certifications.length} Certifications`, palette: crimson },
  story: { nav: 'Resume', card: 'The Full Story', meta: 'Resume • View & download', palette: violet },
};
