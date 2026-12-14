const mongoose = require('mongoose');
const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
});
// Never return passwordHash
adminSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    return ret;
  }
});
module.exports = mongoose.model('Admin', adminSchema);
