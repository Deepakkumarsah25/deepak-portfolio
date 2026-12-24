const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    order: { type: Number, default: 0 },
    title: { type: String, required: true },
    category: { type: String, required: true },
    filterGroup: { type: String, required: true },
    featured: { type: Boolean, default: true },
    thumbnail: { type: String, required: true },
    description: { type: String, required: true },
    tags: [{ type: String }],
    liveUrl: { type: String, default: null },
    statusBadge: { type: String, default: '' },
    year: { type: String, default: '2026' },
  },
  {
    timestamps: true,
    collection: 'portfolio_projects',
  }
);

module.exports = mongoose.model('PortfolioProject', projectSchema);
