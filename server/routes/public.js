const router = require('express').Router();
const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Profile = require('../models/Profile');
const Experience = require('../models/Experience');
const Message = require('../models/Message');
const { contactLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { contactSchema } = require('../schemas');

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

module.exports = router;
