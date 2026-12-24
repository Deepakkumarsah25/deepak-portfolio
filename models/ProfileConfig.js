const mongoose = require('mongoose');

const profileConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    brand: { type: String, default: 'DK' },
    fullName: { type: String, required: true },
    greeting: { type: String, required: true },
    bio: { type: String, default: '' },
    location: { type: String, default: '' },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    resumeUrl: { type: String, default: '/resume' },
    roles: [
      {
        line1Prefix: String,
        line1Accent: String,
        line2Prefix: String,
        line2Accent: String,
        bio: String,
      },
    ],
    socials: [
      {
        name: String,
        icon: String,
        url: String,
      },
    ],
    floatingBadges: [
      {
        name: String,
        icon: String,
        side: String,
        position: String,
      },
    ],
    stats: [
      {
        icon: String,
        value: String,
        label: String,
      },
    ],
    resumes: {
      fullstack: {
        fileName: { type: String, default: '' },
        filePath: { type: String, default: '' },
        fileUrl: { type: String, default: '' },
        fileData: { type: String, default: '' },
        updatedAt: { type: Date, default: null },
      },
      app: {
        fileName: { type: String, default: '' },
        filePath: { type: String, default: '' },
        fileUrl: { type: String, default: '' },
        fileData: { type: String, default: '' },
        updatedAt: { type: Date, default: null },
      },
    },
  },
  {
    timestamps: true,
    collection: 'portfolio_profile',
  }
);

module.exports = mongoose.model('PortfolioProfileConfig', profileConfigSchema);
