const mongoose = require('mongoose');

const capabilitySchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  category: {
    type: String,
    enum: ['service', 'product', 'technology', 'solution'],
    required: true,
  },
  description: { type: String, required: true },
  keywords: [String],
  sourceFile: { type: String },
  sourceType: { type: String, enum: ['pdf', 'word', 'sharepoint', 'excel', 'url'] },
  companyName: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  embedding: { type: String }, // ChromaDB document ID
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

capabilitySchema.index({ name: 'text', description: 'text', keywords: 'text' });

module.exports = mongoose.model('Capability', capabilitySchema);
