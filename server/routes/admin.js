const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Experience = require('../models/Experience');
const Profile = require('../models/Profile');
const Message = require('../models/Message');
const Post = require('../models/Post');
const mongoose = require('mongoose');
const {
  projectSchema,
  projectUpdateSchema,
  skillSchema,
  skillUpdateSchema,
  experienceSchema,
  experienceUpdateSchema,
  profileSchema,
  postSchema,
  postUpdateSchema,
  postStatusSchema,
} = require('../schemas');
const {
  estimateReadingTime,
  sanitizeMarkdown,
  normalizeTags,
  escapeRegex,
  ensureUniqueSlug,
} = require('../utils/blog');

router.use(auth);

// Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [projects, skills, unreadMessages, totalPosts, publishedPosts, draftPosts] = await Promise.all([
      Project.countDocuments(),
      Skill.countDocuments(),
      Message.countDocuments({ read: false }),
      Post.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
    ]);
    return res.json({ projects, skills, unreadMessages, totalPosts, publishedPosts, draftPosts });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

// Projects
router.post('/projects', validate(projectSchema), async (req, res) => {
  try {
    if (!req.body.slug) req.body.slug = req.body.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const project = new Project(req.body);
    await project.save();
    return res.status(201).json(project);
  } catch (err) { return res.status(500).json({ error: err.message }); }
});

router.put('/projects/reorder', async (req, res) => {
  try {
    const updates = req.body;
    await Promise.all(updates.map(({ id, order }) => Project.findByIdAndUpdate(id, { order })));
    return res.json({ ok: true });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.put('/projects/:id', validate(projectUpdateSchema), async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!project) return res.status(404).json({ error: 'Not found' });
    return res.json(project);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.delete('/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

// Skills
router.post('/skills', validate(skillSchema), async (req, res) => {
  try {
    const skill = new Skill(req.body);
    await skill.save();
    return res.status(201).json(skill);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.put('/skills/:id', validate(skillUpdateSchema), async (req, res) => {
  try {
    const skill = await Skill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!skill) return res.status(404).json({ error: 'Not found' });
    return res.json(skill);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.delete('/skills/:id', async (req, res) => {
  try {
    await Skill.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

// Experience
router.post('/experience', validate(experienceSchema), async (req, res) => {
  try {
    const exp = new Experience(req.body);
    await exp.save();
    return res.status(201).json(exp);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.put('/experience/:id', validate(experienceUpdateSchema), async (req, res) => {
  try {
    const exp = await Experience.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!exp) return res.status(404).json({ error: 'Not found' });
    return res.json(exp);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.delete('/experience/:id', async (req, res) => {
  try {
    await Experience.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

// Profile (singleton upsert)
router.put('/profile', validate(profileSchema), async (req, res) => {
  try {
    const profile = await Profile.findOneAndUpdate({}, req.body, { new: true, upsert: true, setDefaultsOnInsert: true });
    return res.json(profile);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

// Messages
router.get('/messages', async (req, res) => {
  try {
    const filter = {};
    if (req.query.read === 'true') filter.read = true;
    if (req.query.read === 'false') filter.read = false;
    const messages = await Message.find(filter).sort({ createdAt: -1 });
    return res.json(messages);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.put('/messages/:id', async (req, res) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ error: 'Not found' });
    msg.read = !msg.read;
    await msg.save();
    return res.json(msg);
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.delete('/messages/:id', async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch { return res.status(500).json({ error: 'Server error' }); }
});

router.post('/change-password', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
    const bcrypt = require('bcryptjs');
    const Admin = require('../models/Admin');
    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.findByIdAndUpdate(req.admin.id, { passwordHash });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'Failed to update password' }); }
});

// ── Blog Management (protected by router.use(auth)) ──
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

router.get('/blog/meta', async (req, res) => {
  try {
    const [categories, tags] = await Promise.all([
      Post.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Post.aggregate([
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
    ]);
    return res.json({ categories, tags });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/blog/categories/rename', async (req, res) => {
  try {
    const from = typeof req.body?.from === 'string' ? req.body.from.trim() : '';
    const to = typeof req.body?.to === 'string' ? req.body.to.trim().slice(0, 60) : '';
    if (!from || !to) {
      return res.status(400).json({ error: 'Both source and target category names are required' });
    }
    const result = await Post.updateMany(
      { category: new RegExp(`^${escapeRegex(from)}$`, 'i') },
      { $set: { category: to } }
    );
    return res.json({ ok: true, modifiedCount: result.modifiedCount });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/blog/tags/:tag', async (req, res) => {
  try {
    const tag = String(req.params.tag || '').trim();
    if (!tag) return res.status(400).json({ error: 'Tag name is required' });
    const result = await Post.updateMany(
      { tags: tag },
      { $pull: { tags: tag } }
    );
    return res.json({ ok: true, modifiedCount: result.modifiedCount });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/posts', async (req, res) => {
  try {
    const filter = {};
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : '';

    if (status === 'draft' || status === 'published') filter.status = status;
    if (category && category.toLowerCase() !== 'all') {
      filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: rx }, { excerpt: rx }, { slug: rx }, { category: rx }, { tags: rx }];
    }

    const posts = await Post.find(filter).sort({ updatedAt: -1, createdAt: -1 }).lean();
    return res.json({ posts });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/posts/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const post = await Post.findById(req.params.id).lean();
    if (!post) return res.status(404).json({ error: 'Post not found' });
    return res.json(post);
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.post('/posts', validate(postSchema), async (req, res) => {
  try {
    const sanitizedContent = sanitizeMarkdown(req.body.content);
    const status = req.body.status === 'published' ? 'published' : 'draft';
    const slug = await ensureUniqueSlug(Post, req.body.slug || req.body.title);
    const readingTime = estimateReadingTime(sanitizedContent);
    const publishedAt =
      status === 'published'
        ? req.body.publishedAt
          ? new Date(req.body.publishedAt)
          : new Date()
        : null;

    const post = new Post({
      title: req.body.title,
      slug,
      excerpt: req.body.excerpt || '',
      content: sanitizedContent,
      coverImage: req.body.coverImage || '',
      category: req.body.category || 'General',
      tags: normalizeTags(req.body.tags),
      status,
      readingTime,
      publishedAt,
      seoTitle: req.body.seoTitle || '',
      seoDescription: req.body.seoDescription || '',
    });

    await post.save();
    return res.status(201).json(post);
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'An article with this slug already exists' });
    }
    return res.status(500).json({ error: 'Server error' });
  }
});

router.put('/posts/:id', validate(postUpdateSchema), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const existing = await Post.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Post not found' });

    const updates = { ...req.body };
    if (typeof updates.content === 'string') {
      updates.content = sanitizeMarkdown(updates.content);
      updates.readingTime = estimateReadingTime(updates.content);
    }
    if (typeof updates.slug === 'string' && updates.slug.trim()) {
      updates.slug = await ensureUniqueSlug(Post, updates.slug, existing._id);
    } else if (typeof updates.title === 'string' && !existing.slug) {
      updates.slug = await ensureUniqueSlug(Post, updates.title, existing._id);
    }
    if (Array.isArray(updates.tags)) {
      updates.tags = normalizeTags(updates.tags);
    }
    if (updates.status === 'published' && existing.status !== 'published') {
      updates.publishedAt = updates.publishedAt ? new Date(updates.publishedAt) : new Date();
    } else if (updates.status === 'draft') {
      updates.publishedAt = null;
    } else if (updates.publishedAt === null) {
      updates.publishedAt = null;
    } else if (typeof updates.publishedAt === 'string') {
      updates.publishedAt = new Date(updates.publishedAt);
    }

    const updated = await Post.findByIdAndUpdate(existing._id, updates, { new: true, runValidators: true });
    return res.json(updated);
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'An article with this slug already exists' });
    }
    return res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/posts/:id/status', validate(postStatusSchema), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const existing = await Post.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Post not found' });

    const nextStatus = req.body.status;
    existing.status = nextStatus;
    existing.publishedAt =
      nextStatus === 'published' ? existing.publishedAt || new Date() : null;
    await existing.save();

    return res.json(existing);
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/posts/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const deleted = await Post.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Post not found' });
    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
