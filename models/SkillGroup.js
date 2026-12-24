const mongoose = require('mongoose');

const skillGroupSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    order: { type: Number, default: 0 },
    track: { type: String, required: true },
    icon: { type: String, default: 'code' },
    span: { type: String, default: 'normal' },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    items: [{ type: String }],
  },
  {
    timestamps: true,
    collection: 'portfolio_skills',
  }
);

module.exports = mongoose.model('PortfolioSkillGroup', skillGroupSchema);
