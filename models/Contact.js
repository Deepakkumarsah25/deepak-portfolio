const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, default: 'Portfolio Inquiry', trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  },
  {
    timestamps: true,
    collection: 'portfolio_contacts',
  }
);

module.exports = mongoose.model('PortfolioContact', contactSchema);
