const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    order: { type: Number, default: 0 },
    group: { type: String, required: true },
    period: { type: String, required: true },
    isCurrent: { type: Boolean, default: false },
    role: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: '' },
    type: { type: String, required: true },
    summary: { type: String, default: '' },
    highlights: [{ type: String }],
    stack: [{ type: String }],
  },
  {
    timestamps: true,
    collection: 'portfolio_experiences',
  }
);

module.exports = mongoose.model('PortfolioExperience', experienceSchema);
