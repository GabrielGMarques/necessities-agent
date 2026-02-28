const mongoose = require('mongoose');

const clientNeedSchema = new mongoose.Schema({
  need: { type: String, required: true },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  context: { type: String },
});

const clientSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  industry: { type: String },
  website: { type: String },
  description: { type: String },
  needs: [clientNeedSchema],
  sourceFile: { type: String },
  sourceType: { type: String, enum: ['pdf', 'word', 'sharepoint', 'excel', 'url'] },
  contactInfo: {
    email: String,
    phone: String,
    address: String,
  },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  embedding: { type: String }, // ChromaDB document ID
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

clientSchema.index({ name: 'text', description: 'text', industry: 'text' });

module.exports = mongoose.model('Client', clientSchema);
