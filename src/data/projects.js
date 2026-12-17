// Single source of truth for all project and searchable content data.
// Used by SearchModal for fuzzy search and can be consumed by Projects page.

import techstorePreview from "../assets/techstore_preview.jpg";
import telegramBotPreview from "../assets/telegram_bot_preview.png";
import bedoAcademyPreview from "../assets/covers/bedo-academy-cover.svg";
import techElectronicsCover from "../assets/covers/tech-electronics-cover.svg";
import smartBotCover from "../assets/covers/smart-bot-cover.svg";
import portfolioCover from "../assets/covers/portfolio-cover.svg";
import shelemaAutoCover from "../assets/covers/shelema-bot-cover.svg";

export const projects = [
  {
    id: "bedo-academy",
    title: "Bedo Academy",
    badge: "EdTech Platform",
    tagline: "Cross-Platform EdTech for Ethiopian Students — Web, Desktop & Mobile",
    description:
      "Full-scale EdTech platform delivering live interactive whiteboard classes to Ethiopian students across all grades (1–12) and university Computer Science. Built as a web app, Windows desktop app, and Android/iOS mobile app. Features real-time live whiteboard teaching, recorded lessons, Ministry of Education-aligned curriculum, low-data mode engineered for Ethiopian infrastructure, student progress tracking, quizzes, assignments, and a full admin dashboard for teacher and content management.",
    tags: ["education", "edtech", "react", "fullstack", "vercel", "cross-platform", "mobile", "desktop", "whiteboard", "ethiopia"],
    tech: ["React", "Node.js", "Express.js", "MongoDB", "React Native", "Electron", "Tailwind CSS", "WebSockets", "JWT", "Vercel"],
    category: "EdTech",
    liveUrl: "https://bedo-academy-7unk.vercel.app/",
    repoUrl: "https://github.com/Shelema-bot",
    screenshot: bedoAcademyPreview,
    features: [
      "Full Ethiopian Ministry of Education curriculum — Grades 1–12 + University CS",
      "Cross-platform: Web browser, Windows desktop app, and Android/iOS mobile app",
      "Low-data mode and offline downloads engineered for Ethiopian internet infrastructure",
      "Student dashboard with progress tracking, quiz scores, attendance, and exam readiness",
      "Admin dashboard for teacher management, batch scheduling, and content upload",
    ],
  },
  {
    id: "tech-electronics",
    title: "Tech Electronics E-Commerce",
    description:
      "Fully responsive electronics e-commerce platform with product catalogue, cart, and multi-gateway checkout flows (Chapa, Telebirr, CBE Birr).",
    tags: ["ecommerce", "react", "nodejs", "restapi", "payments", "mern"],
    tech: ["React", "Node.js", "Express.js", "MongoDB", "Chapa API", "JWT"],
    category: "Web",
    liveUrl: "https://tech-electronics-ecommerce-frontend.vercel.app/",
    repoUrl: "https://github.com/Shelema-bot/tech-electronics-ecommerce",
    screenshot: techElectronicsCover,
    title: "Ethiopian Birr Recognition",
    description:
      "Computer vision desktop app for classifying Ethiopian banknote denominations using MobileNetV2 and YOLOv8.",
    tags: ["computer-vision", "tensorflow", "yolov8", "python", "ai", "opencv"],
    tech: ["Python", "TensorFlow", "MobileNetV2", "YOLOv8", "OpenCV", "PySide6"],
    category: "AI",
    liveUrl: null,
    repoUrl: "https://github.com/Shelema-bot",
    screenshot: null,
  },
  {
    id: "shelema-smart-bot",
    title: "Shelema Smart Bot",
    description:
      "Intelligent Telegram bot platform with Render webhooks, university curriculum delivery, and live football score synchronization.",
    tags: ["chatbot", "nlp", "ai", "python", "telegram", "nodejs", "mongodb"],
    tech: ["Node.js", "Express.js", "MongoDB Atlas", "Telegram Bot API", "Render Webhooks"],
    category: "AI",
    liveUrl: "https://t.me/ShelemaSmartBot",
    repoUrl: "https://github.com/Shelema-bot/shelema-smart-bot",
    screenshot: smartBotCover,
  },
  {
    id: "taskflow",
    title: "TaskFlow — Kanban Board",
    description:
      "Interactive Kanban task management app with swimlanes, sprint milestones, priority indicators, and responsive mobile-first controls.",
    tags: ["productivity", "react", "frontend", "kanban", "framer-motion"],
    tech: ["React", "Framer Motion", "JavaScript", "CSS3", "Local Storage"],
    category: "Web",
    liveUrl: "https://github.com/Shelema-bot",
    repoUrl: "https://github.com/Shelema-bot",
    screenshot: portfolioCover,
  },
  {
    id: "payment-api",
    title: "Chapa Payment Microservice",
    description:
      "Secure backend service with Chapa payment webhook verification, JWT token rotation, Bcrypt hashing, and structured error handling middleware.",
    tags: ["backend", "nodejs", "restapi", "payments", "jwt", "chapa"],
    tech: ["Node.js", "Express.js", "MongoDB", "JWT", "Chapa Webhooks", "Postman"],
    category: "Web",
    liveUrl: "https://github.com/Shelema-bot",
    repoUrl: "https://github.com/Shelema-bot",
    screenshot: shelemaAutoCover,
  },
];

export const searchableItems = [
  ...projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    tags: p.tags,
    type: "project",
    category: p.category,
    href: p.liveUrl || p.repoUrl,
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
  })),
  {
    id: "about",
    title: "About Me",
    description:
      "CS student at Haramaya University, Full-Stack MERN Developer, AI enthusiast, Academic Excellence Award.",
    tags: ["about", "bio", "haramaya", "ethiopia", "mern"],
    type: "section",
    category: null,
    href: "#about",
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: "skills",
    title: "Skills",
    description:
      "React, Node.js, TypeScript, TensorFlow, Python, Tailwind CSS, MongoDB, Express.js, JWT, Chapa API.",
    tags: ["skills", "tech", "react", "nodejs", "python", "tensorflow", "mongodb"],
    type: "section",
    category: null,
    href: "#skills",
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: "services",
    title: "Services",
    description:
      "Full-stack web development, payment gateway integration, Telegram bot development, video editing.",
    tags: ["services", "web development", "payments", "bots", "video"],
    type: "section",
    category: null,
    href: "#services",
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: "experience",
    title: "Experience",
    description:
      "Software Development Team Member at OICT Solutions, Addis Ababa. BSc Computer Science at Haramaya University.",
    tags: ["experience", "oict", "work", "education", "university"],
    type: "section",
    category: null,
    href: "#experience",
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: "contact",
    title: "Contact",
    description:
      "Get in touch with Shelema Ageri — email, phone, or social media.",
    tags: ["contact", "email", "phone", "hire"],
    type: "section",
    category: null,
    href: "#contact",
    liveUrl: null,
    repoUrl: null,
  },
  {
    id: "zip-trail-game",
    title: "Zip Trail — Puzzle Game",
    description:
      "An original path-drawing puzzle game. Fill every cell by connecting numbered checkpoints in order.",
    tags: ["game", "puzzle", "zip trail", "interactive"],
    type: "page",
    category: null,
    href: "/games/zip-trail",
    liveUrl: null,
    repoUrl: null,
  },
];
