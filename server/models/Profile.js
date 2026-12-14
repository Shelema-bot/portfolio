const mongoose = require('mongoose');
const profileSchema = new mongoose.Schema({
  name: String,
  title: String,
  bio: String,
  photoUrl: String,
  location: String,
  email: String,
  socials: {
    github: String,
    linkedin: String,
    telegram: String,
    youtube: String,
    tiktok: String,
    facebook: String
  },
  resumeUrl: String
});
module.exports = mongoose.model('Profile', profileSchema);
