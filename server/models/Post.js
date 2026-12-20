const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: '', trim: true, maxlength: 400 },
    content: { type: String, required: true },
    coverImage: { type: String, default: '', trim: true },
    category: { type: String, default: 'General', trim: true, index: true },
    tags: { type: [String], default: [], index: true },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      index: true,
    },
    readingTime: { type: Number, default: 1, min: 1 },
    publishedAt: { type: Date, default: null, index: true },
    seoTitle: { type: String, default: '', trim: true, maxlength: 120 },
    seoDescription: { type: String, default: '', trim: true, maxlength: 300 },
    author: {
      name: { type: String, default: 'Shelema Ageri', trim: true },
      role: { type: String, default: 'Full-Stack MERN Developer', trim: true },
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ title: 'text', excerpt: 'text', content: 'text', category: 'text', tags: 'text' });

module.exports = mongoose.model('Post', postSchema);
