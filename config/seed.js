const PortfolioProject = require('../models/Project');
const PortfolioSkillGroup = require('../models/SkillGroup');
const PortfolioExperience = require('../models/Experience');
const PortfolioProfileConfig = require('../models/ProfileConfig');
const PortfolioGalleryItem = require('../models/GalleryItem');
const staticData = require('../data/portfolioData');

async function seedDatabaseIfEmpty() {
  const [projCount, skillCount, expCount, profileCount, galleryCount] = await Promise.all([
    PortfolioProject.countDocuments(),
    PortfolioSkillGroup.countDocuments(),
    PortfolioExperience.countDocuments(),
    PortfolioProfileConfig.countDocuments(),
    PortfolioGalleryItem.countDocuments(),
  ]);

  if (profileCount === 0) {
    await PortfolioProfileConfig.create({
      key: 'main',
      brand: staticData.profile.brand,
      fullName: staticData.profile.fullName,
      greeting: staticData.profile.greeting,
      bio: staticData.profile.bio,
      location: staticData.profile.location,
      email: staticData.profile.email,
      phone: staticData.profile.phone,
      resumeUrl: staticData.profile.resumeUrl,
      roles: staticData.profile.roles,
      socials: staticData.profile.socials,
      floatingBadges: staticData.profile.floatingBadges,
      stats: staticData.stats,
    });
    console.log('[DB] Seeded profile & stats config.');
  }

  if (projCount === 0) {
    await PortfolioProject.insertMany(
      staticData.projects.map((p, idx) => ({ ...p, order: idx }))
    );
    console.log(`[DB] Seeded ${staticData.projects.length} portfolio projects.`);
  }

  if (skillCount === 0) {
    await PortfolioSkillGroup.insertMany(
      staticData.skillGroups.map((s, idx) => ({ ...s, order: idx }))
    );
    console.log(`[DB] Seeded ${staticData.skillGroups.length} skill groups.`);
  }

  if (expCount === 0) {
    await PortfolioExperience.insertMany(
      staticData.experiences.map((e, idx) => ({ ...e, order: idx }))
    );
    console.log(`[DB] Seeded ${staticData.experiences.length} experience entries.`);
  }

  if (galleryCount === 0) {
    const items = staticData.getGalleryItems();
    await PortfolioGalleryItem.insertMany(
      items.map((g, idx) => ({ ...g, order: idx }))
    );
    console.log(`[DB] Seeded ${items.length} gallery items.`);
  }
}

module.exports = { seedDatabaseIfEmpty };
