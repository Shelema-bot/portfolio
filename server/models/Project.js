const mongoose = require('mongoose');
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  techStack: [String],
  imageUrl: String,
  liveUrl: String,
  githubUrl: String,
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  category: String,
  tagline: String,
  highlights: [String],
  features: [String],
  videoUrl: String,
  status: { type: String, enum: ['live', 'wip', 'archived'], default: 'live' },
  telegramUrl: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Project', projectSchema);
