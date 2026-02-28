const mongoose = require('mongoose');

const matchedCapabilitySchema = new mongoose.Schema({
  capability: { type: mongoose.Schema.Types.ObjectId, ref: 'Capability', required: true },
  relevanceScore: { type: Number, min: 0, max: 1, required: true },
  reasoning: { type: String },
});

const matchSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  clientNeed: { type: String, required: true },
  matchedCapabilities: [matchedCapabilitySchema],
  overallScore: { type: Number, min: 0, max: 1, required: true },
  summary: { type: String, required: true },
  recommendedAction: { type: String },
  status: {
    type: String,
    enum: ['new', 'reviewed', 'contacted', 'in_progress', 'closed'],
    default: 'new',
  },
  assignedTo: { type: String },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

matchSchema.index({ overallScore: -1 });
matchSchema.index({ status: 1 });

module.exports = mongoose.model('Match', matchSchema);
