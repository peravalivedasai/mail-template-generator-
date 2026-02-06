
const mongoose = require('mongoose');
const TemplateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  prompt: String,
  title: String,
  html: String,
  createdAt: { type: Date, default: Date.now },
  metadata: Object
});
module.exports = mongoose.model('Template', TemplateSchema);