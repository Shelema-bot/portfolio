const mongoose = require('mongoose');
const experienceSchema = new mongoose.Schema({
  type: { type: String, enum: ['work', 'education', 'award'] },
  title: { type: String, required: true },
  organization: String,
  location: String,
  startDate: String,
  endDate: String,
  current: { type: Boolean, default: false },
  description: String,
  technologies: [String],
  order: { type: Number, default: 0 }
});
module.exports = mongoose.model('Experience', experienceSchema);
