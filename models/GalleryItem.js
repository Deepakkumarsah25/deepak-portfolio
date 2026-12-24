const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    order: { type: Number, default: 0 },
    title: { type: String, required: true },
    category: { type: String, required: true },
    year: { type: String, default: '2026' },
    client: { type: String, default: 'Personal Archive' },
    camera: { type: String, default: '' },
    resolution: { type: String, default: 'HD' },
    likes: { type: Number, default: 0 },
    featured: { type: Boolean, default: true },
    aspect: { type: String, default: 'square' },
    tags: [{ type: String }],
    description: { type: String, default: '' },
    src: { type: String, required: true },
  },
  {
    timestamps: true,
    collection: 'portfolio_gallery',
  }
);

module.exports = mongoose.model('PortfolioGalleryItem', galleryItemSchema);
