require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Admin = require('../models/Admin');
const Profile = require('../models/Profile');
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Experience = require('../models/Experience');

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<user>')) {
    console.log('No real MONGODB_URI set — dry run only, no DB changes.');
    process.exit(0);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  // Admin
  const existingAdmin = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await Admin.create({ email: process.env.ADMIN_EMAIL, passwordHash });
    console.log('Admin created:', process.env.ADMIN_EMAIL);
  } else {
    console.log('Admin already exists, skipping');
  }

  // Profile
  await Profile.findOneAndUpdate({}, {
    name: 'Shelema Ageri',
    title: 'Full-Stack MERN Developer',
    bio: 'Fourth-year Computer Science student at Haramaya University, passionate about building scalable web applications, mobile apps, and exploring AI/Computer Vision with TensorFlow and YOLOv8.',
    location: 'Addis Ababa & Haramaya, Ethiopia',
    email: 'shelemaagari@gmail.com',
    socials: {
      github: 'https://github.com/Shelema-bot',
      linkedin: 'https://www.linkedin.com/in/shelema-agari-72aa40444/',
      telegram: 'https://t.me/ijoolleeortodoksii',
      youtube: 'http://www.youtube.com/@shelemalyrics',
      tiktok: 'https://tiktok.com/@shelema.lyrics',
      facebook: 'https://www.facebook.com/profile.php?id=100092282975303'
    },
    resumeUrl: '/Shelema_Ageri_CV.pdf'
  }, { upsert: true, new: true, setDefaultsOnInsert: true });
  console.log('Profile seeded');

  // Projects
  const projects = [
    {
      title: 'Bedo Academy',
      slug: 'bedo-academy',
      description: 'A comprehensive learning management system with web, mobile, and desktop apps. Features course management, student tracking, and admin dashboard.',
      techStack: ['React', 'Node.js', 'MongoDB', 'React Native', 'Electron'],
      imageUrl: '',
      liveUrl: 'https://bedo-academy-7unk.vercel.app/',
      githubUrl: 'https://github.com/Shelema-bot',
      featured: true,
      order: 1,
      category: 'Full-Stack',
      tagline: 'A full-stack LMS powering web, mobile, and desktop learning experiences.',
      highlights: ['500+ students enrolled', '3 platforms (web, mobile, desktop)', 'Real-time progress tracking'],
      features: [
        'Course creation and management with rich-text editor',
        'Student enrollment, progress tracking, and certificates',
        'Admin dashboard with analytics and reports',
        'Cross-platform: React web, React Native mobile, Electron desktop',
        'Secure authentication with role-based access control'
      ],
      status: 'live'
    },
    {
      title: 'TechStore',
      slug: 'techstore',
      description: 'Full-featured e-commerce platform with product management, cart, checkout, and payment integration.',
      techStack: ['React', 'Node.js', 'MongoDB', 'Chapa'],
      imageUrl: '',
      liveUrl: '',
      githubUrl: 'https://github.com/Shelema-bot',
      featured: true,
      order: 2,
      category: 'Full-Stack',
      tagline: 'A complete e-commerce solution with integrated Ethiopian payment support.',
      highlights: ['Chapa payment integration', 'Real-time inventory management', 'Admin & customer portals'],
      features: [
        'Product catalog with categories, filters, and search',
        'Shopping cart and wishlist with persistent state',
        'Chapa payment gateway for Ethiopian transactions',
        'Order management and tracking for admins and customers',
        'Responsive design optimized for mobile shoppers'
      ],
      status: 'live'
    },
    {
      title: 'Smart Telegram Bot',
      slug: 'smart-telegram-bot',
      description: 'AI-powered Telegram bot for automated responses, media handling, and user interaction management.',
      techStack: ['Python', 'Telegram API', 'OpenAI'],
      imageUrl: '',
      liveUrl: '',
      githubUrl: 'https://github.com/Shelema-bot',
      featured: true,
      order: 3,
      category: 'AI/Bot',
      tagline: 'An intelligent Telegram bot that automates conversations with AI-powered responses.',
      highlights: ['OpenAI GPT integration', 'Media download & processing', '24/7 automated support'],
      features: [
        'Natural language understanding via OpenAI GPT',
        'Automated replies, FAQs, and command handling',
        'Media downloading (YouTube, Instagram, TikTok)',
        'User session management and conversation history',
        'Admin broadcast and analytics dashboard'
      ],
      telegramUrl: 'https://t.me/ShelemaSmartBot',
      status: 'live'
    },
    {
      title: 'TaskFlow',
      slug: 'taskflow',
      description: 'Project management tool with drag-and-drop kanban board, team collaboration, and real-time updates.',
      techStack: ['React', 'Node.js', 'Socket.io', 'MongoDB'],
      imageUrl: '',
      liveUrl: '',
      githubUrl: 'https://github.com/Shelema-bot',
      featured: false,
      order: 4,
      category: 'Full-Stack',
      tagline: 'Real-time project management with kanban boards and team collaboration.',
      highlights: ['Drag-and-drop kanban', 'Real-time Socket.io updates', 'Multi-workspace support'],
      features: [
        'Drag-and-drop kanban board with customizable columns',
        'Real-time collaboration via Socket.io',
        'Task assignments, due dates, and priority labels'
      ],
      status: 'wip'
    },
    {
      title: 'Chapa Payment Service',
      slug: 'chapa-payment-service',
      description: 'Payment gateway integration service for Ethiopian businesses using the Chapa payment API.',
      techStack: ['Node.js', 'Express', 'Chapa API'],
      imageUrl: '',
      liveUrl: '',
      githubUrl: 'https://github.com/Shelema-bot',
      featured: false,
      order: 5,
      category: 'Backend',
      tagline: 'A reusable backend service for seamless Chapa payment gateway integration.',
      highlights: ['Plug-and-play Express middleware', 'Webhook verification', 'Multi-currency support'],
      features: [
        'Initialize and verify Chapa transactions via REST API',
        'Webhook handler with signature verification',
        'Reusable Express middleware for any Node.js project',
        'Detailed transaction logging and error reporting'
      ],
      status: 'live'
    }
  ];
  for (const p of projects) {
    const exists = await Project.findOne({ slug: p.slug });
    if (!exists) {
      await Project.create(p);
      console.log('Project seeded:', p.title);
    } else {
      console.log('Project exists, skipping:', p.title);
    }
  }

  // Skills
  const skills = [
    { name: 'React', category: 'frontend', level: 90, order: 1 },
    { name: 'JavaScript', category: 'frontend', level: 88, order: 2 },
    { name: 'TypeScript', category: 'frontend', level: 75, order: 3 },
    { name: 'CSS / Tailwind', category: 'frontend', level: 85, order: 4 },
    { name: 'Node.js', category: 'backend', level: 85, order: 5 },
    { name: 'Express', category: 'backend', level: 85, order: 6 },
    { name: 'Python', category: 'backend', level: 80, order: 7 },
    { name: 'MongoDB', category: 'database', level: 82, order: 8 },
    { name: 'PostgreSQL', category: 'database', level: 70, order: 9 },
    { name: 'TensorFlow / YOLOv8', category: 'tools', level: 72, order: 10 },
    { name: 'Docker', category: 'tools', level: 65, order: 11 },
    { name: 'Git / GitHub', category: 'tools', level: 90, order: 12 }
  ];
  for (const s of skills) {
    const exists = await Skill.findOne({ name: s.name });
    if (!exists) {
      await Skill.create(s);
      console.log('Skill seeded:', s.name);
    } else {
      console.log('Skill exists, skipping:', s.name);
    }
  }

  // Experience
  const experience = [
    { type: 'work', title: 'Software Developer Intern', organization: 'OICT (Office of Information and Communications Technology)', location: 'Ethiopia', startDate: '2024-06', endDate: '2024-09', current: false, description: 'Developed full-stack web applications, contributed to internal tools and dashboards.', technologies: ['React', 'Node.js', 'MongoDB'], order: 1 },
    { type: 'education', title: 'B.Sc. Computer Science', organization: 'Haramaya University', location: 'Haramaya, Ethiopia', startDate: '2021-09', endDate: '', current: true, description: 'Fourth-year student studying Computer Science with focus on software engineering, algorithms, and AI.', technologies: [], order: 2 },
    { type: 'award', title: 'Academic Excellence Award', organization: 'Haramaya University', location: 'Haramaya, Ethiopia', startDate: '2023-07', endDate: '2023-07', current: false, description: 'Recognized for outstanding academic performance and contributions to the university tech community.', technologies: [], order: 3 }
  ];
  for (const e of experience) {
    const exists = await Experience.findOne({ title: e.title, organization: e.organization });
    if (!exists) {
      await Experience.create(e);
      console.log('Experience seeded:', e.title);
    } else {
      console.log('Experience exists, skipping:', e.title);
    }
  }

  console.log('\nSeed complete!');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
