const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Experience = require('../models/Experience');
const Profile = require('../models/Profile');
const Message = require('../models/Message');
const { projectSchema, projectUpdateSchema, skillSchema, skillUpdateSchema, experienceSchema, experienceUpdateSchema, profileSchema } = require('../schemas');

router.use(auth);

// Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [projects, skills, unreadMessages] = await Promise.all([
      Project.countDocuments(),
      Skill.countDocuments(),
      Message.countDocuments({ read: false })
    ]);
    return res.json({ projects, skills, unreadMessages });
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

module.exports = router;
