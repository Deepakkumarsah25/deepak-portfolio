const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const data = require('../data/portfolioData');
const { getDbStatus, getLastDbError } = require('../config/db');
const PortfolioContact = require('../models/Contact');
const PortfolioProject = require('../models/Project');
const PortfolioSkillGroup = require('../models/SkillGroup');
const PortfolioExperience = require('../models/Experience');
const PortfolioProfileConfig = require('../models/ProfileConfig');
const PortfolioGalleryItem = require('../models/GalleryItem');

const router = express.Router();

async function loadPortfolioCollections() {
  const fallbackGallery = data.getGalleryItems();
  const emptyResumes = { fullstack: { fileName: '', filePath: '' }, app: { fileName: '', filePath: '' } };
  if (!getDbStatus()) {
    return {
      profile: data.profile,
      stats: data.stats,
      resumes: emptyResumes,
      projects: data.projects,
      skillGroups: data.skillGroups,
      experiences: data.experiences,
      galleryItems: fallbackGallery,
    };
  }

  try {
    const [profileDoc, projects, skillGroups, experiences, galleryItems] = await Promise.all([
      PortfolioProfileConfig.findOne({ key: 'main' })
        .select('-resumes.fullstack.fileData -resumes.app.fileData')
        .lean(),
      PortfolioProject.find().sort({ order: 1, createdAt: -1 }).lean(),
      PortfolioSkillGroup.find().sort({ order: 1, createdAt: -1 }).lean(),
      PortfolioExperience.find().sort({ order: 1, createdAt: -1 }).lean(),
      PortfolioGalleryItem.find().sort({ order: 1, createdAt: -1 }).lean(),
    ]);

    const profile = profileDoc
      ? {
          ...data.profile,
          brand: profileDoc.brand || data.profile.brand,
          fullName: profileDoc.fullName || data.profile.fullName,
          greeting: profileDoc.greeting || data.profile.greeting,
          bio: profileDoc.bio || data.profile.bio,
          location: profileDoc.location || data.profile.location,
          email: profileDoc.email || data.profile.email,
          phone: profileDoc.phone || data.profile.phone,
          resumeUrl: profileDoc.resumeUrl || data.profile.resumeUrl,
          roles: profileDoc.roles && profileDoc.roles.length ? profileDoc.roles : data.profile.roles,
          socials: profileDoc.socials && profileDoc.socials.length ? profileDoc.socials : data.profile.socials,
          floatingBadges:
            profileDoc.floatingBadges && profileDoc.floatingBadges.length
              ? profileDoc.floatingBadges
              : data.profile.floatingBadges,
        }
      : data.profile;

    const stats = profileDoc && profileDoc.stats && profileDoc.stats.length ? profileDoc.stats : data.stats;
    const resumes = (profileDoc && profileDoc.resumes) || emptyResumes;

    return {
      profile,
      stats,
      resumes,
      projects: projects.length ? projects : data.projects,
      skillGroups: skillGroups.length ? skillGroups : data.skillGroups,
      experiences: experiences.length ? experiences : data.experiences,
      galleryItems: galleryItems.length ? galleryItems : fallbackGallery,
    };
  } catch (_) {
    return {
      profile: data.profile,
      stats: data.stats,
      resumes: emptyResumes,
      projects: data.projects,
      skillGroups: data.skillGroups,
      experiences: data.experiences,
      galleryItems: fallbackGallery,
    };
  }
}

function buildViewModel(req, activePage, title, baseData, extra = {}) {
  return {
    activePage,
    pageTitle: title,
    profile: baseData.profile,
    stats: baseData.stats,
    resumes: baseData.resumes || { fullstack: {}, app: {} },
    hasProfilePhoto: data.hasCustomProfileImage(),
    bgVideoUrl: data.getBgVideoUrl(),
    currentPath: req.path,
    ...extra,
  };
}

// Home Page
router.get('/', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/home',
    buildViewModel(req, 'home', `${all.profile.fullName} — Full Stack MERN Developer`, all, {
      featuredProjects: all.projects.filter((p) => p.featured),
      skillGroups: all.skillGroups,
      experiences: all.experiences,
      galleryPreview: all.galleryItems.slice(0, 4),
    })
  );
});

// About Page
router.get('/about', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/about',
    buildViewModel(req, 'about', `About — ${all.profile.fullName}`, all, {
      experiences: all.experiences,
      skillGroups: all.skillGroups,
    })
  );
});

// Skills Page
router.get('/skills', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/skills',
    buildViewModel(req, 'skills', `Skills — ${all.profile.fullName}`, all, {
      skillGroups: all.skillGroups,
    })
  );
});

// Projects Page
router.get('/projects', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/projects',
    buildViewModel(req, 'projects', `Projects — ${all.profile.fullName}`, all, {
      projects: all.projects,
    })
  );
});

// Experience Page
router.get('/experience', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/experience',
    buildViewModel(req, 'experience', `Experience — ${all.profile.fullName}`, all, {
      experiences: all.experiences,
      skillGroups: all.skillGroups,
    })
  );
});

// Interactive Images Gallery Page
router.get('/images', async (req, res) => {
  const all = await loadPortfolioCollections();
  const categories = ['All', ...new Set(all.galleryItems.map((i) => i.category))];
  res.render(
    'pages/images',
    buildViewModel(req, 'images', `Visual Archive — ${all.profile.fullName}`, all, {
      galleryItems: all.galleryItems,
      categories,
    })
  );
});

// Contact Page
router.get('/contact', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/contact',
    buildViewModel(req, 'contact', `Contact — ${all.profile.fullName}`, all)
  );
});

// Printable Resume View
router.get('/resume', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.render(
    'pages/resume',
    buildViewModel(req, 'resume', `Resume — ${all.profile.fullName}`, all, {
      projects: all.projects,
      skillGroups: all.skillGroups,
      experiences: all.experiences,
    })
  );
});

// Download Uploaded Resume PDF (Full Stack or App Developer)
router.get('/resume/download/:type', async (req, res) => {
  const type = req.params.type === 'app' ? 'app' : req.params.type === 'fullstack' ? 'fullstack' : null;
  if (!type) return res.redirect('/resume');

  const all = await loadPortfolioCollections();
  let entry = all.resumes && all.resumes[type];

  if (getDbStatus()) {
    const profileDoc = await PortfolioProfileConfig.findOne({ key: 'main' }).lean();
    if (profileDoc && profileDoc.resumes && profileDoc.resumes[type]) {
      entry = profileDoc.resumes[type];
    }
  }

  if (!entry) {
    return res.redirect('/resume');
  }

  const downloadName = (entry.fileName || `Deepak-Kumar-${type}-Resume.pdf`).replace(/"/g, '');

  // Priority 1: Serve directly from MongoDB base64 buffer (works identically on Vercel & localhost)
  if (entry.fileData) {
    const buffer = Buffer.from(entry.fileData, 'base64');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
    return res.send(buffer);
  }

  // Priority 2: External cloud URL
  if (entry.fileUrl && /^https?:\/\//i.test(entry.fileUrl)) {
    return res.redirect(entry.fileUrl);
  }

  // Priority 3: Local public/uploads fallback
  if (entry.filePath) {
    const absPath = path.join(__dirname, '..', 'public', entry.filePath.replace(/^\/+/, ''));
    if (fs.existsSync(absPath)) {
      return res.download(absPath, downloadName);
    }
  }

  return res.redirect('/resume');
});

// API: Database & Server Health Check
router.get('/api/health', async (req, res) => {
  const connected = getDbStatus();
  let counts = null;
  if (connected) {
    const [projects, skills, experiences, contacts, gallery, profiles] = await Promise.all([
      PortfolioProject.countDocuments(),
      PortfolioSkillGroup.countDocuments(),
      PortfolioExperience.countDocuments(),
      PortfolioContact.countDocuments(),
      PortfolioGalleryItem.countDocuments(),
      PortfolioProfileConfig.countDocuments(),
    ]);
    counts = { projects, skills, experiences, contacts, gallery, profiles };
  }
  res.json({
    ok: true,
    dbConnected: connected,
    hasMongoUri: Boolean(process.env.MONGO_URI),
    dbError: connected ? null : getLastDbError(),
    dbName: connected ? mongoose.connection.name : null,
    counts,
  });
});

// API: List Gallery Items
router.get('/api/images', async (req, res) => {
  const all = await loadPortfolioCollections();
  res.json({ ok: true, items: all.galleryItems });
});

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// SMTP Notification Helper (Sends inquiry to configured Gmail/SMTP inbox)
async function sendContactNotification({ name, email, subject, message }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USERNAME || !process.env.SMTP_PASSWORD) {
    return false;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const toEmail = process.env.COMPANY_NOTIFICATION_EMAIL || process.env.SMTP_USERNAME;
  await transporter.sendMail({
    from: `"Portfolio Inquiry" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USERNAME}>`,
    to: toEmail,
    replyTo: email,
    subject: `[Portfolio] ${subject || 'New Inquiry'} — ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || 'General'}\n\nMessage:\n${message}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;padding:20px;border:1px solid #e2e8f0;border-radius:10px;">
        <h2 style="margin:0 0 12px;color:#0f172a;">New Portfolio Message</h2>
        <p style="margin:4px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="margin:4px 0;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <hr style="border:0;border-top:1px solid #e2e8f0;margin:14px 0;" />
        <p style="white-space:pre-wrap;color:#334155;">${escapeHtml(message)}</p>
      </div>
    `,
  });
  return true;
}

// API: Contact Inquiry Endpoint (Persists to MongoDB + Sends Email Notification)
router.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email, and message.' });
  }

  const cleanPayload = {
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject || 'Project Inquiry').trim(),
    message: String(message).trim(),
  };

  let savedToDb = false;
  if (getDbStatus()) {
    try {
      await PortfolioContact.create(cleanPayload);
      savedToDb = true;
    } catch (err) {
      console.error('[DB] Failed to save contact inquiry:', err.message);
    }
  }

  let emailSent = false;
  try {
    emailSent = await sendContactNotification(cleanPayload);
  } catch (err) {
    console.warn('[SMTP] Email send failed:', err.message);
  }

  const deliveryParts = [];
  if (emailSent) deliveryParts.push('sent to email');
  if (savedToDb) deliveryParts.push('saved to database');
  const deliveryText = deliveryParts.length ? deliveryParts.join(' & ') : 'received';

  return res.json({
    ok: true,
    savedToDb,
    emailSent,
    reply: `Thanks ${cleanPayload.name}! Your message regarding "${cleanPayload.subject}" has been ${deliveryText}.`,
  });
});

function stripHtmlTags(str) {
  return String(str || '').replace(/<[^>]+>/g, '');
}

function detectChatLang(msg) {
  const text = String(msg || '');
  if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Hindi Devanagari
  if (/[\u0600-\u06FF]/.test(text)) return 'ar'; // Arabic/Urdu script
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh'; // Chinese
  if (/[\u3040-\u30FF]/.test(text)) return 'ja'; // Japanese
  const lower = text.toLowerCase();
  const hinglishWords = [
    'kya', 'kaise', 'kaisa', 'kaun', 'kahan', 'kab', 'kitna', 'batao', 'bataiye',
    'btao', 'btaiye', 'bare', 'baare', 'mere', 'mera', 'meri', 'tumhara', 'apna',
    'aapka', 'unka', 'hai', 'hain', 'ho', 'krte', 'karte', 'karta', 'kiya', 'banaya',
    'banaye', 'kaam', 'projekts', 'project ke', 'aur', 'sab', 'chahiye', 'dikhao',
    'milega', 'bhai', 'namaste', 'namaskar', 'hnji', 'haan', 'sakte', 'me batao'
  ];
  if (hinglishWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower))) return 'hinglish';
  if (/\b(hola|como|estas|proyecto|proyectos|experiencia|habilidades|contacto|quien)\b/i.test(lower)) return 'es';
  if (/\b(bonjour|salut|projets|experience|competences|qui est|contacter)\b/i.test(lower)) return 'fr';
  return 'en';
}

function buildPortfolioChatReply(message, data) {
  const raw = String(message || '').trim();
  const lang = detectChatLang(raw);
  const q = raw.toLowerCase();

  const { profile, projects, skillGroups, experiences, stats, resumes } = data;
  const webProjects = projects.filter((p) => p.filterGroup === 'web');
  const adminProjects = projects.filter((p) => p.filterGroup === 'admin');
  const mobileProjects = projects.filter((p) => p.filterGroup === 'mobile');

  const has = (...terms) => terms.some((t) => q.includes(t));

  // Greetings
  if (/^(hi|hello|hey|hlo|hlw|namaste|namaskar|hola|bonjour|salam|yo|good morning|good evening)\b/i.test(q) && q.split(/\s+/).length <= 4) {
    if (lang === 'hi') {
      return `नमस्ते! मैं **${profile.fullName}** का AI असिस्टेंट हूँ। आप मुझसे उनके **प्रोजेक्ट्स**, **वर्क एक्सपीरियंस**, **टेक्निकल स्किल्स**, **मोबाइल ऐप्स**, **रिज़्यूमे** या **कॉन्टैक्ट जानकारी** के बारे में किसी भी भाषा में पूछ सकते हैं!`;
    }
    if (lang === 'hinglish') {
      return `Namaste! Main **${profile.fullName}** ka AI Assistant hoon. Aap mujhse unke **Projects**, **Work Experience**, **Skills**, **Mobile Apps**, **Resume** ya **Contact** ke baare mein kisi bhi language mein pooch sakte hain!`;
    }
    if (lang === 'es') {
      return `¡Hola! Soy el asistente de **${profile.fullName}**. Pregúntame sobre sus proyectos web/móviles, experiencia laboral, habilidades técnicas, currículum o contacto.`;
    }
    if (lang === 'fr') {
      return `Bonjour ! Je suis l'assistant de **${profile.fullName}**. Posez-moi vos questions sur ses projets, son expérience professionnelle, ses compétences ou ses coordonnées.`;
    }
    return `Hello! I'm **${profile.fullName}**'s portfolio assistant. Ask me anything about his **projects**, **work experience**, **technical skills**, **mobile apps**, **resumes**, or **contact details** — in any language!`;
  }

  // Specific project search first
  const matchedProjects = projects.filter((p) => {
    const title = (p.title || '').toLowerCase();
    const cat = (p.category || '').toLowerCase();
    const desc = (p.description || '').toLowerCase();
    const words = q.split(/[^a-z0-9\u0900-\u097F]+/).filter((w) => w.length >= 3);
    return words.some((w) => title.includes(w) || (w.length >= 4 && (cat.includes(w) || desc.includes(w))));
  });

  const wantsExp = has('experience', 'exprence', 'job', 'company', 'intern', 'training', 'rrid', 'twksaa', 'clinchlogic', 'career', 'अनुभव', 'कंपनी', 'इंटर्नशिप', 'जॉब', 'एक्सपीरियंस');
  const wantsProj = has('project', 'work', 'portfolio', 'website', 'web app', 'built', 'created', 'banaya', 'प्रोजेक्ट', 'वेबसाइट', 'काम');
  const wantsSkills = has('skill', 'tech', 'stack', 'language', 'framework', 'database', 'devops', 'nginx', 'pm2', 'react', 'node', 'python', 'mongo', 'mysql', 'firebase', 'स्किल', 'तकनीक', 'टेक');

  const isAskingSpecificProject =
    matchedProjects.length > 0 &&
    matchedProjects.length <= 4 &&
    !wantsExp &&
    !has('all project', 'sara project', 'sab project', 'list project', 'web project', 'mobile app', 'admin panel');

  if (isAskingSpecificProject) {
    const top = matchedProjects.slice(0, 3).map((p) => {
      const linkPart = p.liveUrl ? ` — Live: ${p.liveUrl}` : (p.statusBadge ? ` (${p.statusBadge})` : '');
      const stack = (p.tags || []).slice(0, 5).join(', ');
      return `• **${p.title}** (${p.category}): ${p.description} [Tech: ${stack}]${linkPart}`;
    }).join('\n');

    if (lang === 'hi') return `यहाँ आपके सवाल से जुड़े प्रोजेक्ट की जानकारी है:\n${top}`;
    if (lang === 'hinglish') return `Aapke question se related project details yeh hain:\n${top}`;
    return `Here are the matching project details:\n${top}`;
  }

  // Multi-topic combination (e.g. "projects aur experience") or individual sections
  const sections = [];

  if (has('about', 'who', 'deepak', 'intro', 'bio', 'role', 'kahan', 'location', 'kaun', 'bare', 'baare', 'कौन', 'दीपक', 'परिचय', 'बारे', 'कहाँ') && !wantsProj && !wantsExp) {
    const roleTitles = (profile.roles || [])
      .map((r) => `${r.line1Prefix || ''} ${r.line1Accent || ''} ${r.line2Prefix || ''} ${r.line2Accent || ''}`.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' • ');
    const statLine = (stats || []).map((s) => `${s.value} ${s.label}`).join(' | ');
    if (lang === 'hi') {
      return `**${profile.fullName}** (${profile.location || 'Bhopal, India'}) एक अनुभवी **Full Stack MERN, Python और React Native App Developer** एवं **DevOps/Deployment Expert** हैं।\n\n• **परिचय:** ${profile.bio}\n• **रोल्स:** ${roleTitles}\n• **उपलब्धियां:** ${statLine}`;
    }
    if (lang === 'hinglish') {
      return `**${profile.fullName}** (${profile.location || 'Bhopal, India'}) ek **Full Stack MERN, Python & React Native App Developer** aur **Deployment Expert** hain.\n\n• **About:** ${profile.bio}\n• **Roles:** ${roleTitles}\n• **Highlights:** ${statLine}`;
    }
    return `**${profile.fullName}** is based in **${profile.location || 'Bhopal, India'}** and works across **${roleTitles || 'Full Stack MERN, Python, Mobile App & DevOps'}**.\n\n${profile.bio}\n\n**Highlights:** ${statLine}`;
  }

  if (has('contact', 'email', 'mail', 'phone', 'number', 'call', 'mobile no', 'reach', 'hire', 'sampark', 'संपर्क', 'ईमेल', 'फ़ोन', 'फोन', 'नंबर', 'linkedin', 'github', 'twitter', 'social')) {
    const socialLines = Array.isArray(profile.socials)
      ? profile.socials.filter((s) => s && s.url).map((s) => `• **${s.name}:** ${s.url}`)
      : [];
    const contactBlock = [
      `• **Email:** ${profile.email || 'deepak232a@gmail.com'}`,
      `• **Phone / WhatsApp:** ${profile.phone || '9279554156'}`,
      `• **Location:** ${profile.location || 'Bhopal, India'}`,
      ...socialLines,
    ].join('\n');

    if (lang === 'hi') return `**${profile.fullName}** से संपर्क करने की पूरी जानकारी:\n${contactBlock}\nआप [Contact पेज](/contact) से सीधा ईमेल भी भेज सकते हैं।`;
    if (lang === 'hinglish') return `**${profile.fullName}** se contact karne ki details:\n${contactBlock}\nAap [Contact page](/contact) se direct message bhi bhej sakte hain — sidha email par aayega!`;
    return `You can reach **${profile.fullName}** directly:\n${contactBlock}\nOr send an instant message via the [Contact page](/contact)!`;
  }

  if (has('resume', 'cv', 'download', 'biodata', 'रिज़्यूमे', 'रिज्यूमे', 'सीवी')) {
    const fsResume = resumes?.fullstack?.filePath ? '/resume/download/fullstack' : '/resume';
    const appResume = resumes?.app?.filePath ? '/resume/download/app' : '/resume';
    if (lang === 'hi') {
      return `**${profile.fullName}** के दो अलग-अलग रिज़्यूमे उपलब्ध हैं:\n• [Full Stack Developer Resume](${fsResume})\n• [App Developer Resume](${appResume})\nआप [Resume पेज](/resume) से भी इन्हें देख सकते हैं।`;
    }
    if (lang === 'hinglish') {
      return `**${profile.fullName}** ke do alag resumes available hain:\n• [Full Stack Developer Resume](${fsResume})\n• [App Developer Resume](${appResume})\nAap [Resume page](/resume) ya Hero section ke "Download Resume" button se download kar sakte hain.`;
    }
    return `**${profile.fullName}** offers two role-specific resumes:\n• [Full Stack Developer Resume](${fsResume})\n• [App Developer Resume](${appResume})\nView or print online at [Resume Page](/resume).`;
  }

  if (wantsProj || has('mobile', 'android', 'ios', 'play store', 'apk', 'react native', 'app dev', 'admin', 'dashboard', 'panel', 'painal')) {
    if (has('mobile', 'android', 'ios', 'play store', 'apk', 'react native', 'app dev', 'doit', 'trackbez', 'artverse', 'मोबाइल', 'ऐप', 'ऐप्स') && !wantsExp) {
      const appText = mobileProjects.map((p) => `• **${p.title}** (${p.statusBadge || 'Mobile App'}): ${p.description}${p.liveUrl ? ` — ${p.liveUrl}` : ''}`).join('\n');
      sections.push(
        lang === 'hi'
          ? `**मोबाइल ऐप्स (${mobileProjects.length}):**\n${appText}`
          : lang === 'hinglish'
            ? `**Mobile Apps (${mobileProjects.length}):**\n${appText}`
            : `**Mobile Applications (${mobileProjects.length}):**\n${appText}`
      );
    } else if (has('admin', 'dashboard', 'panel', 'painal', 'एडमिन', 'पैनल') && !wantsExp && !has('web')) {
      const admText = adminProjects.map((p) => `• **${p.title}**: ${p.description}`).join('\n');
      sections.push(
        lang === 'hi'
          ? `**एडमिन पैनल (${adminProjects.length}):**\n${admText}`
          : lang === 'hinglish'
            ? `**Admin Panels (${adminProjects.length}):**\n${admText}`
            : `**Admin Panels & Dashboards (${adminProjects.length}):**\n${admText}`
      );
    } else {
      const webList = webProjects.map((p) => `• **${p.title}**${p.liveUrl ? ` (${p.liveUrl})` : ''}`).join('\n');
      const mobList = mobileProjects.map((p) => `• **${p.title}** (${p.statusBadge || 'Mobile App'})`).join('\n');
      if (lang === 'hi') {
        sections.push(`**प्रोजेक्ट्स (${projects.length} कुल — ${webProjects.length} Web, ${adminProjects.length} Admin Panels, ${mobileProjects.length} Mobile Apps):**\n${webList}\n**मोबाइल ऐप्स:**\n${mobList}`);
      } else if (lang === 'hinglish') {
        sections.push(`**Projects (${projects.length} total — ${webProjects.length} Web, ${adminProjects.length} Admin Panels, ${mobileProjects.length} Mobile Apps):**\n${webList}\n**Mobile Apps:**\n${mobList}`);
      } else {
        sections.push(`**Projects (${projects.length} total — ${webProjects.length} Web, ${adminProjects.length} Admin Panels, ${mobileProjects.length} Mobile Apps):**\n${webList}\n**Mobile Apps:**\n${mobList}`);
      }
    }
  }

  if (wantsExp) {
    const expText = experiences.map((e) => {
      const bullets = (e.highlights || []).slice(0, 3).map((h) => `  - ${stripHtmlTags(h)}`).join('\n');
      return `• **${e.role}** — *${e.company}* (${e.period}${e.location ? ` | ${e.location}` : ''})\n  ${e.summary}\n${bullets}`;
    }).join('\n');

    if (lang === 'hi') sections.push(`**प्रोफेशनल एक्सपीरियंस और इंटर्नशिप:**\n${expText}`);
    else if (lang === 'hinglish') sections.push(`**Work Experience aur Internship:**\n${expText}`);
    else sections.push(`**Professional Experience & Training:**\n${expText}`);
  }

  if (wantsSkills && !sections.length) {
    const skillText = skillGroups.map((g) => `• **${g.title}:** ${(g.items || []).join(', ')}`).join('\n');
    if (lang === 'hi') sections.push(`**टेक्निकल स्किल्स:**\n${skillText}`);
    else if (lang === 'hinglish') sections.push(`**Technical Skills & Tools:**\n${skillText}`);
    else sections.push(`**Technical Skills & Stack:**\n${skillText}`);
  }

  if (sections.length > 0) {
    return sections.join('\n\n');
  }

  // Multilingual fallback
  const overview = `Projects: ${projects.length} (${webProjects.length} Web, ${adminProjects.length} Admin Panels, ${mobileProjects.length} Mobile Apps) | Experience: ${experiences.map((e) => `${e.role} @ ${e.company}`).join('; ')} | Contact: ${profile.email}, ${profile.phone}`;
  if (lang === 'hi') {
    return `मैं **${profile.fullName}** के बारे में सब कुछ बता सकता हूँ! आप पूछ सकते हैं:\n• "दीपक के बारे में बताओ"\n• "सारे प्रोजेक्ट्स दिखाओ"\n• "वर्क एक्सपीरियंस क्या है?"\n• "स्किल्स और टेक स्टैक"\n• "रिज़्यूमे या कॉन्टैक्ट नंबर"\n\nसंक्षेप में: ${overview}`;
  }
  if (lang === 'hinglish') {
    return `Main **${profile.fullName}** ke portfolio ke baare mein sab bata sakta hoon! Aap pooch sakte hain:\n• "Deepak ke baare mein batao"\n• "Projects aur live links dikhao"\n• "Work experience & company"\n• "Skills aur DevOps tools"\n• "Resume ya contact number"\n\nQuick Summary: ${overview}`;
  }
  if (lang === 'es') {
    return `Puedo responder en español sobre **${profile.fullName}**:\n• **Resumen:** ${profile.bio}\n• ${overview}\nPregunta sobre sus proyectos, experiencia, habilidades o contacto.`;
  }
  if (lang === 'fr') {
    return `Je peux vous répondre en français à propos de **${profile.fullName}** :\n• **Profil :** ${profile.bio}\n• ${overview}\nDemandez ses projets, son expérience, ses compétences ou ses coordonnées.`;
  }
  if (lang === 'ar') {
    return `مرحبًا! يمكنني إخبارك بكل شيء عن **${profile.fullName}**:\n• **النبذة:** ${profile.bio}\n• ${overview}`;
  }
  if (lang === 'ja') {
    return `こんにちは！**${profile.fullName}** についてご案内します。\n• **概要:** ${profile.bio}\n• ${overview}`;
  }
  if (lang === 'zh') {
    return `你好！我可以为你介绍 **${profile.fullName}** 的作品集信息：\n• **简介:** ${profile.bio}\n• ${overview}`;
  }
  return `I'm **${profile.fullName}**'s portfolio assistant! Try asking me:\n• "Tell me about Deepak"\n• "Show all web & mobile projects"\n• "What is his work experience?"\n• "List his technical skills"\n• "How can I contact or download resume?"\n\n**Quick Snapshot:** ${overview}`;
}

// API: Multilingual Portfolio Assistant Chatbot
router.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ ok: false, error: 'Please enter a message.' });
    }
    const all = await loadPortfolioCollections();
    const reply = buildPortfolioChatReply(message, all);
    return res.json({ ok: true, reply });
  } catch (err) {
    console.error('Chatbot error:', err.message);
    return res.status(500).json({ ok: false, error: 'Unable to answer right now. Please try again.' });
  }
});

module.exports = router;
