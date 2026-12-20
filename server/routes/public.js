const router = require('express').Router();
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Profile = require('../models/Profile');
const Experience = require('../models/Experience');
const Message = require('../models/Message');
const Post = require('../models/Post');
const { contactLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { contactSchema } = require('../schemas');
const { escapeRegex, escapeXml, toSlug } = require('../utils/blog');

router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 });
    return res.json(projects);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.get('/projects/:slug', async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug });
    if (!project) return res.status(404).json({ error: 'Not found' });
    return res.json(project);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.get('/skills', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ order: 1 });
    return res.json(skills);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.get('/profile', async (req, res) => {
  try {
    const profile = await Profile.findOne();
    return res.json(profile || {});
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.get('/experience', async (req, res) => {
  try {
    const experience = await Experience.find().sort({ order: 1 });
    return res.json(experience);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.post('/contact', contactLimiter, validate(contactSchema), async (req, res) => {
  try {
    const msg = new Message(req.body);
    await msg.save();
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
        await transporter.sendMail({ from: process.env.EMAIL_USER, to: 'shelemaagari@gmail.com', subject: `Portfolio contact from ${req.body.name}`, text: `Name: ${req.body.name}\nEmail: ${req.body.email}\nSubject: ${req.body.subject || 'N/A'}\n\nMessage:\n${req.body.message}` });
      } catch (e) { console.error('Email failed:', e.message); }
    }
    return res.status(201).json({ ok: true });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

// ── Blog (public: published articles only) ──
router.get('/posts/categories', async (req, res) => {
  try {
    const categories = await Post.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]);
    return res.json(categories);
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/posts', async (req, res) => {
  try {
    const filter = { status: 'published' };
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : '';

    if (category && category.toLowerCase() !== 'all') {
      filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    }
    if (tag) {
      filter.tags = new RegExp(`^${escapeRegex(tag)}$`, 'i');
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: rx }, { excerpt: rx }, { category: rx }, { tags: rx }];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const [posts, total, categoryRows] = await Promise.all([
      Post.find(filter)
        .select('-content')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
      Post.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
    ]);

    return res.json({
      posts,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories: categoryRows,
    });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/posts/:slug', async (req, res) => {
  try {
    const slug = toSlug(req.params.slug);
    if (!slug) return res.status(404).json({ error: 'Article not found' });

    const post = await Post.findOne({ slug, status: 'published' }).lean();
    if (!post) return res.status(404).json({ error: 'Article not found' });

    // Related published articles (same category or overlapping tags, excluding current)
    const relatedQuery = {
      _id: { $ne: post._id },
      status: 'published',
      $or: [{ category: post.category }],
    };
    if (Array.isArray(post.tags) && post.tags.length > 0) {
      relatedQuery.$or.push({ tags: { $in: post.tags } });
    }

    let related = await Post.find(relatedQuery)
      .select('-content')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(3)
      .lean();

    if (related.length < 3) {
      const excludeIds = [post._id, ...related.map((r) => r._id)];
      const fallback = await Post.find({ _id: { $nin: excludeIds }, status: 'published' })
        .select('-content')
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(3 - related.length)
        .lean();
      related = [...related, ...fallback];
    }

    return res.json({ post, related });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

// Dynamic sitemap XML for published blog posts only (never includes drafts or /admin)
router.get('/sitemap-blog.xml', async (req, res) => {
  try {
    const configuredOrigin = (process.env.FRONTEND_URL || '')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .find(Boolean);
    const siteUrl = configuredOrigin || 'https://shelemaageri.vercel.app';
    const posts = await Post.find({ status: 'published' })
      .select('slug updatedAt publishedAt')
      .sort({ publishedAt: -1, updatedAt: -1 })
      .lean();

    const latestDate =
      posts.length > 0
        ? new Date(posts[0].updatedAt || posts[0].publishedAt || Date.now()).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);

    const urls = [
      `  <url>
    <loc>${escapeXml(siteUrl)}/blog</loc>
    <lastmod>${latestDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`,
      ...posts.map((p) => {
        const lastmod = new Date(p.updatedAt || p.publishedAt || Date.now()).toISOString().slice(0, 10);
        return `  <url>
    <loc>${escapeXml(`${siteUrl}/blog/${p.slug}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(xml);
  } catch {
    return res.status(500).set('Content-Type', 'application/xml').send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  }
});

module.exports = router;
