require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Post = require('../models/Post');
const { estimateReadingTime, sanitizeMarkdown, toSlug } = require('../utils/blog');

const DRAFT_ARTICLES = [
  {
    title: 'My Journey into Software Development',
    slug: 'my-journey-into-software-development',
    excerpt:
      'From curious Computer Science student at Haramaya University to building full-stack MERN applications, payment integrations, and automated Telegram bots.',
    coverImage: '/projects/portfolio.webp',
    category: 'Career & Story',
    tags: ['Software Development', 'Computer Science', 'Haramaya University', 'MERN Stack'],
    status: 'draft',
    seoTitle: 'My Journey into Software Development | Shelema Ageri',
    seoDescription:
      'How Shelema Ageri started in software development as a Computer Science student at Haramaya University and grew into full-stack MERN engineering.',
    content: `## Where It All Started

Every developer remembers the first time a few lines of code came alive on screen. For me, that moment happened during my early Computer Science studies at **Haramaya University**. What started as curiosity about how websites and apps work behind the scenes quickly turned into a daily habit of building, breaking, and improving real software.

## Building Strong Foundations

Before jumping straight into frameworks, I spent time sharpening the fundamentals:

- **Algorithms & Data Structures** — learning how to think clearly about performance and edge cases.
- **HTML, CSS & JavaScript** — understanding the browser before abstracting it away.
- **Problem Solving with Git & Linux** — version control, terminal workflows, and clean debugging habits.

Once JavaScript clicked, moving into **React**, **Node.js**, **Express.js**, and **MongoDB** felt like a natural progression.

## Turning Classroom Concepts into Real Projects

Coursework gave me theory, but real learning accelerated when I shipped end-to-end projects and gained hands-on software development experience with **OICT Solutions**:

1. Designing RESTful APIs and verifying every endpoint with Postman.
2. Securing applications with JWT authentication, input validation, and role-based access control.
3. Integrating local payment gateways like **Chapa** and **Telebirr** for real e-commerce workflows.
4. Deploying frontend and backend services cleanly on **Vercel** and **Render**.

\`\`\`js
// A simple habit that changed how I write API handlers
export async function fetchPublishedPosts(apiBase) {
  const response = await fetch(\`\${apiBase}/api/posts\`);
  if (!response.ok) {
    throw new Error(\`Request failed with status \${response.status}\`);
  }
  return response.json();
}
\`\`\`

## Lessons Along the Way

- **Ship small, iterate fast.** A finished v1 teaches more than an unfinished "perfect" architecture.
- **Read error messages carefully.** Most bugs explain themselves once you slow down.
- **Keep fundamentals sharp.** Frameworks evolve, but HTTP, SQL/NoSQL modeling, and clean code never go out of style.

## What Is Next

I am continuing to build full-stack web applications, refine backend architecture, and document what I learn right here on this blog. If you are just starting out, pick a small problem you actually care about and build the solution step by step.

Feel free to explore my work on [GitHub](https://github.com/Shelema-bot) or connect with me on [LinkedIn](https://www.linkedin.com/in/shelema-agari-72aa40444/).`,
  },
  {
    title: 'Building My First MERN Stack Project',
    slug: 'building-my-first-mern-stack-project',
    excerpt:
      'A practical walkthrough of the architecture, mistakes, and breakthroughs from building my first production-style MERN application with React, Express, Node.js, and MongoDB.',
    coverImage: '/projects/tech-electronics-ecommerce.webp',
    category: 'Full-Stack',
    tags: ['MERN Stack', 'React', 'Node.js', 'Express.js', 'MongoDB'],
    status: 'draft',
    seoTitle: 'Building My First MERN Stack Project | Shelema Dev',
    seoDescription:
      'Step-by-step lessons on designing schemas, building REST APIs, handling authentication, and deploying a first full-stack MERN project.',
    content: `## Why the MERN Stack?

When building my first serious full-stack web app, I chose the **MERN stack** because using JavaScript across the entire stack let me focus on architecture instead of context-switching between languages:

- **MongoDB** for flexible document modeling with Mongoose schemas.
- **Express.js & Node.js** for fast, maintainable REST APIs.
- **React** for component-driven, responsive user interfaces.

## Planning the Architecture First

One early lesson was not to open the editor before sketching the data flow. I broke the application into three clear layers:

1. **Models & Schemas** — defining what valid data looks like before writing routes.
2. **Controllers & Middleware** — handling authentication, validation, rate limiting, and consistent error responses.
3. **React UI & State** — keeping API calls separated from presentation components and always designing loading, empty, and error states.

## Connecting Express to MongoDB

Keeping server startup clean and validating environment variables early prevented many silent deployment issues:

\`\`\`js
const mongoose = require('mongoose');
const express = require('express');

async function startServer(app, port) {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => {
    console.log(\`API listening on port \${port}\`);
  });
}
\`\`\`

## Mistakes I Made (So You Don't Have To)

- **Ignoring CORS and cookie settings early.** Cross-origin hosting (for example, frontend on Vercel and API on Render) requires matching \`origin\` and \`credentials: true\` on both sides.
- **Trusting frontend validation alone.** Always validate and sanitize payloads on the server with a schema validator like Zod.
- **Forgetting loading and empty states.** Real networks are slow; skeleton loaders and clear error retries make an app feel professional.

## Security Checklist I Now Follow

- Store secrets strictly in environment variables (never in client bundles or Git).
- Hash passwords with \`bcryptjs\` and store JWTs in \`httpOnly\` cookies.
- Add rate limiting on login and public form routes.
- Use \`helmet\` and strict upload validation for user-submitted images.

## Final Thoughts

Your first MERN project does not need microservices or complex abstractions. Focus on clean structure, reliable APIs, security basics, and a responsive UI — then deploy it and gather real feedback.`,
  },
  {
    title: 'What I Learned from Building Shelema Smart Bot',
    slug: 'what-i-learned-from-building-shelema-smart-bot',
    excerpt:
      'Key engineering lessons from building an automated Telegram bot with webhooks, structured commands, low-latency hosting on Render, and resilient error handling.',
    coverImage: '/projects/shelema-smart-bot.webp',
    category: 'AI & Automation',
    tags: ['Telegram Bot', 'Automation', 'Webhooks', 'Node.js', 'Python'],
    status: 'draft',
    seoTitle: 'Lessons from Building Shelema Smart Bot | Shelema Dev',
    seoDescription:
      'Engineering takeaways from designing, deploying, and scaling Shelema Smart Bot on Telegram with reliable webhooks and automated workflows.',
    content: `## About Shelema Smart Bot

**Shelema Smart Bot** began as a practical automation experiment: could I build a fast, helpful Telegram assistant that handles repetitive queries, delivers real-time updates, and stays responsive on modest hosting?

Shipping it taught me backend lessons that are very different from traditional CRUD web apps.

## 1. Webhooks Beat Polling for Responsiveness

Early prototypes used long polling because it was easy to test locally. For production, switching to **webhooks** dramatically reduced latency and unnecessary API traffic:

- Telegram pushes updates only when an event actually happens.
- Stateless webhook handlers scale and restart cleanly.
- Returning a fast \`200 OK\` prevents Telegram from retrying slow tasks unnecessarily.

\`\`\`js
app.post('/webhook/telegram', async (req, res) => {
  // Acknowledge quickly so Telegram does not flood retries
  res.sendStatus(200);

  const message = req.body?.message;
  if (!message?.text) return;

  try {
    await handleCommand(message.chat.id, message.text.trim());
  } catch (err) {
    console.error('Bot command error:', err.message);
  }
});
\`\`\`

## 2. Design for Messy User Input

Unlike a web form with dropdowns, chat users type anything — typos, extra spaces, unexpected commands, or forwarded media. I learned to:

1. Normalize commands consistently (trim whitespace, lowercase command tokens).
2. Always provide a clear \`/help\` command and friendly fallback message.
3. Add per-user rate limits so one chat cannot accidentally exhaust API quotas.

## 3. Keep External API Calls Resilient

When integrating third-party services (like AI responses or live sports/score APIs), timeouts and unexpected payloads are guaranteed eventually. Wrapping outbound calls with strict timeouts, graceful fallbacks, and structured logging kept the bot dependable even when upstream APIs slowed down.

## 4. Protect Secrets and Admin Controls

- Never commit bot tokens or API keys — keep them inside server environment variables.
- Validate webhook secret headers so random requests cannot spoof Telegram updates.
- Gate broadcast or admin-only commands by verified Telegram user IDs on the server.

## Try It & Keep Building

You can find the bot project showcased on my portfolio and try [@ShelemaSmartBot](https://t.me/ShelemaSmartBot) on Telegram. Building event-driven systems like bots is one of the best ways to sharpen your asynchronous programming and reliability instincts.`,
  },
];

async function seedBlog() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<user>')) {
    console.log('No real MONGODB_URI configured — dry run only, no DB changes.');
    process.exit(0);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  let created = 0;
  let skipped = 0;

  for (const article of DRAFT_ARTICLES) {
    const slug = toSlug(article.slug || article.title);
    const exists = await Post.findOne({ slug });
    if (exists) {
      console.log(`Skipped (already exists): ${article.title} [${exists.status}]`);
      skipped += 1;
      continue;
    }

    const content = sanitizeMarkdown(article.content);
    await Post.create({
      ...article,
      slug,
      content,
      readingTime: estimateReadingTime(content),
      status: 'draft',
      publishedAt: null,
    });
    console.log(`Created draft: ${article.title}`);
    created += 1;
  }

  console.log(`\nBlog seed complete: ${created} draft(s) created, ${skipped} skipped.`);
  await mongoose.disconnect();
}

seedBlog().catch((err) => {
  console.error('Blog seed error:', err.message);
  process.exit(1);
});
