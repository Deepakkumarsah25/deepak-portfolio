const fs = require('fs');
const path = require('path');

const GALLERY_DIR = path.join(__dirname, '..', 'public', 'images', 'gallery');
const PROFILE_IMG_PATH = path.join(__dirname, '..', 'public', 'images', 'profile.png');
const VIDEOS_DIR = path.join(__dirname, '..', 'public', 'videos');

const profile = {
  brand: 'DK',
  fullName: 'Deepak Kumar',
  greeting: "Hello, I'm Deepak Kumar",
  roleLine1: 'Full Stack',
  roleHighlight1: 'Stack',
  roleLine2: 'MERN Developer',
  roleHighlight2: 'Developer',
  roles: [
    {
      line1Prefix: 'Full',
      line1Accent: 'Stack',
      line2Prefix: 'MERN',
      line2Accent: 'Developer',
      bio: 'I build modern, scalable and user-centric web & mobile applications with clean UI, robust backend and great performance.',
    },
    {
      line1Prefix: 'Python',
      line1Accent: 'Full Stack',
      line2Prefix: 'Web',
      line2Accent: 'Developer',
      bio: 'I engineer secure, high-speed backends with Django, Flask & Python APIs paired with sleek, responsive frontend interfaces.',
    },
    {
      line1Prefix: 'Mobile',
      line1Accent: 'App',
      line2Prefix: 'React Native',
      line2Accent: 'Developer',
      bio: 'I craft smooth cross-platform Android & iOS mobile apps with React Native, Firebase notifications, and native-grade UX.',
    },
    {
      line1Prefix: 'Cloud &',
      line1Accent: 'Deployment',
      line2Prefix: 'DevOps',
      line2Accent: 'Expert',
      bio: 'I streamline production deployments, CI/CD pipelines, Nginx/VPS hosting, and cloud scaling for reliable zero-downtime launches.',
    },
  ],
  bio: 'I build modern, scalable and user-centric web & mobile applications with clean UI, robust backend and great performance.',
  location: 'Bhopal, India',
  email: 'deepak232a@gmail.com',
  phone: '9279554156',
  resumeUrl: '/resume',
  socials: [
    { name: 'GitHub', icon: 'github', url: 'https://github.com/' },
    { name: 'LinkedIn', icon: 'linkedin', url: 'https://linkedin.com/' },
    { name: 'X', icon: 'x', url: 'https://x.com/' },
  ],
  floatingBadges: [
    { name: 'React', icon: 'react', side: 'left', position: 'top' },
    { name: 'Node.js', icon: 'node', side: 'left', position: 'middle' },
    { name: 'MongoDB', icon: 'mongodb', side: 'left', position: 'bottom' },
    { name: 'JavaScript', icon: 'js', side: 'right', position: 'top' },
    { name: 'TypeScript', icon: 'ts', side: 'right', position: 'middle' },
    { name: 'Git & GitHub', icon: 'git', side: 'right', position: 'bottom' },
  ],
};

const stats = [
  { icon: 'code', value: '14+', label: 'Projects Completed' },
  { icon: 'users', value: '1+ Years', label: 'Industry Experience' },
  { icon: 'layers', value: 'MERN', label: 'Core Tech Stack' },
  { icon: 'rocket', value: '100%', label: 'Client Satisfaction' },
];

const projects = [
  // ── Web Applications (6 Live Platforms with Integrated Admin Panels) ──
  {
    id: 'nishad-sankalp',
    title: 'Nishad Aarakshan Sankalp',
    category: 'Web Application',
    filterGroup: 'web',
    featured: true,
    thumbnail: '/images/projects/nishad-sankalp.svg',
    description: 'Campaign portal for Nishad Aarakshan Sankalp showcasing community initiatives, Sankalp Yatra updates, news, videos, and dynamic admin-managed content.',
    tags: ['React.js', 'Node.js', 'MongoDB', 'Admin Panel'],
    liveUrl: 'https://nishadaarakshansankalp.com/',
    statusBadge: 'Includes Admin Panel',
    year: '2026',
  },
  {
    id: 'rid-tech-web',
    title: 'RID Tech — Software Studio',
    category: 'Web Application',
    filterGroup: 'web',
    featured: true,
    thumbnail: '/images/projects/ridtech-web.svg',
    description: 'Official web platform for RID Tech Pvt Ltd — showcasing full-cycle software engineering, mobile apps, enterprise solutions, and client inquiry workflows.',
    tags: ['MERN Stack', 'Express.js', 'EJS', 'Admin Panel'],
    liveUrl: 'https://www.ridtech.in/',
    statusBadge: 'Includes Admin Panel',
    year: '2026',
  },
  {
    id: 'madan-ji-solar',
    title: 'Madan Ji Solar Energy',
    category: 'Web Application',
    filterGroup: 'web',
    featured: true,
    thumbnail: '/images/projects/madanji-solar.svg',
    description: 'Modern solar solutions web app for Bhopal & Madhya Pradesh featuring on-grid, off-grid, and hybrid solar systems with quote management backend.',
    tags: ['React.js', 'Tailwind CSS', 'Node.js', 'Admin Panel'],
    liveUrl: 'https://madanjiwebsite.vercel.app/',
    statusBadge: 'Includes Admin Panel',
    year: '2026',
  },
  {
    id: 'vip-party-web',
    title: 'VIP Party — Official Portal',
    category: 'Web Application',
    filterGroup: 'web',
    featured: true,
    thumbnail: '/images/projects/vip-party.svg',
    description: 'Official digital platform for Vikasheel Insaan Party (VIP) focused on social justice, equality, public campaigns, and real-time admin-controlled updates.',
    tags: ['Node.js', 'Express.js', 'MongoDB', 'Admin Panel'],
    liveUrl: 'https://vippartyin.onrender.com/',
    statusBadge: 'Includes Admin Panel',
    year: '2026',
  },
  {
    id: 'pallavi-pal-web',
    title: 'Pallavi Pal — Official Website',
    category: 'Web Application',
    filterGroup: 'web',
    featured: true,
    thumbnail: '/images/projects/pallavi-pal.svg',
    description: 'Public service & social justice portal highlighting Janseva initiatives, farmer & youth empowerment programs, and dynamic media announcements.',
    tags: ['Node.js', 'Express.js', 'MongoDB', 'Admin Panel'],
    liveUrl: 'https://pallvipall.onrender.com/',
    statusBadge: 'Includes Admin Panel',
    year: '2026',
  },
  {
    id: 'deepak-ai-web',
    title: 'Deepak AI Platform',
    category: 'Web Application',
    filterGroup: 'web',
    featured: true,
    thumbnail: '/images/projects/deepak-ai.svg',
    description: 'Full-stack conversational AI web application delivering fast intelligent responses, prompt workflows, and a dedicated admin monitoring console.',
    tags: ['JavaScript', 'Node.js', 'AI API', 'Admin Panel'],
    liveUrl: 'https://deepak-ai.onrender.com/',
    statusBadge: 'Includes Admin Panel',
    year: '2026',
  },

  // ── Admin Panels (Centralized Management Consoles) ──
  {
    id: 'rid-tech-admin',
    title: 'RID Tech — Admin Panel',
    category: 'Admin Panel',
    filterGroup: 'admin',
    featured: true,
    thumbnail: '/images/projects/rid-admin.svg',
    description: 'Centralized role-based admin panel to manage users, services, client leads, reports, and live platform configuration for RID Tech.',
    tags: ['Express.js', 'MongoDB', 'EJS', 'JWT Auth'],
    liveUrl: null,
    statusBadge: 'Admin Console • Private Access',
    year: '2026',
  },
  {
    id: 'vip-sankalp-admin',
    title: 'VIP Party & Sankalp Admin Console',
    category: 'Admin Panel',
    filterGroup: 'admin',
    featured: true,
    thumbnail: '/images/projects/vip-admin.svg',
    description: 'Unified campaign control panel powering VIP Party and Nishad Aarakshan Sankalp — manages members, news, video galleries, and FCM push alerts.',
    tags: ['Node.js', 'MongoDB', 'FCM', 'Role Access'],
    liveUrl: null,
    statusBadge: 'Admin Console • Private Access',
    year: '2026',
  },
  {
    id: 'portal-cms-admin',
    title: 'Pallavi Pal & Madan Ji CMS Panel',
    category: 'Admin Panel',
    filterGroup: 'admin',
    featured: true,
    thumbnail: '/images/projects/portal-cms-admin.svg',
    description: 'Dedicated CMS dashboard to publish public welfare initiatives, manage solar quote inquiries, update photo galleries, and track engagement.',
    tags: ['Express.js', 'MongoDB', 'REST API', 'CMS'],
    liveUrl: null,
    statusBadge: 'Admin Console • Private Access',
    year: '2026',
  },
  {
    id: 'deepak-ai-admin',
    title: 'Deepak AI — Admin & Logs Console',
    category: 'Admin Panel',
    filterGroup: 'admin',
    featured: true,
    thumbnail: '/images/projects/ai-admin.svg',
    description: 'Backend control console for Deepak AI tracking usage metrics, prompt logs, response latency, API health, and user access rules.',
    tags: ['Node.js', 'MongoDB', 'Analytics', 'Security'],
    liveUrl: null,
    statusBadge: 'Admin Console • Private Access',
    year: '2026',
  },

  // ── Mobile Applications (Play Store & Android APK) ──
  {
    id: 'vipparty-mobile',
    title: 'VIP Party Mobile App',
    category: 'Mobile App',
    filterGroup: 'mobile',
    featured: true,
    thumbnail: '/images/projects/vipparty-app.svg',
    description: 'Official Android mobile application for VIP Party with Google Sign-In, real-time FCM push notifications, news feed, and community updates.',
    tags: ['React Native', 'Node.js', 'Firebase FCM'],
    liveUrl: null,
    statusBadge: 'Google Play Store & APK',
    year: '2026',
  },
  {
    id: 'doit-mobile',
    title: 'Doit',
    category: 'Mobile App',
    filterGroup: 'mobile',
    featured: true,
    thumbnail: '/images/projects/doit-app.svg',
    description: 'Clean productivity and task management mobile app built for daily goal tracking, smart reminders, and effortless workflow organization.',
    tags: ['React Native', 'Android', 'Play Store'],
    liveUrl: null,
    statusBadge: 'Google Play Store & APK',
    year: '2026',
  },
  {
    id: 'trackbez-mobile',
    title: 'Trackbez',
    category: 'Mobile App',
    filterGroup: 'mobile',
    featured: true,
    thumbnail: '/images/projects/trackbez-app.svg',
    description: 'Real-time mobile tracking application published on Google Play Store with live route visibility, status updates, and reliable sync.',
    tags: ['React Native', 'GPS Maps', 'Play Store'],
    liveUrl: null,
    statusBadge: 'Google Play Store',
    year: '2026',
  },
  {
    id: 'artverse-mobile',
    title: 'Artverse',
    category: 'Mobile App',
    filterGroup: 'mobile',
    featured: true,
    thumbnail: '/images/projects/artverse-app.svg',
    description: 'Creative visual art & showcase Android application featuring curated artwork feeds, smooth gesture navigation, and artist profiles.',
    tags: ['React Native', 'Android', 'REST API'],
    liveUrl: null,
    statusBadge: 'Android APK Available',
    year: '2026',
  },
];

const skillGroups = [
  {
    id: 'languages',
    track: 'dev',
    icon: 'code',
    span: 'normal',
    title: 'Programming Languages',
    subtitle: 'Core languages for web, backend & scripting',
    items: ['JavaScript (ES6+)', 'Python'],
  },
  {
    id: 'frontend',
    track: 'dev',
    icon: 'layout',
    span: 'wide',
    title: 'Frontend Development',
    subtitle: 'Responsive web & cross-platform mobile interfaces',
    items: ['HTML5', 'CSS3', 'React.js', 'React Native', 'Bootstrap', 'Tailwind CSS'],
  },
  {
    id: 'backend',
    track: 'dev',
    icon: 'server',
    span: 'normal',
    title: 'Backend Development',
    subtitle: 'Scalable server logic & API architecture',
    items: ['Node.js', 'Express.js', 'RESTful API Development'],
  },
  {
    id: 'databases',
    track: 'dev',
    icon: 'database',
    span: 'normal',
    title: 'Databases',
    subtitle: 'NoSQL, relational & real-time cloud stores',
    items: ['MongoDB', 'MySQL', 'Firebase Firestore'],
  },
  {
    id: 'security',
    track: 'cloud',
    icon: 'shield',
    span: 'normal',
    title: 'Authentication & Security',
    subtitle: 'Token, session & role-protected access control',
    items: ['JWT Authentication', 'Firebase Authentication', 'Cookie-Based Sessions', 'Role-Based Access Control'],
  },
  {
    id: 'devops',
    track: 'cloud',
    icon: 'cloud',
    span: 'half',
    title: 'DevOps & Deployment',
    subtitle: 'Production servers, reverse proxies, DNS & cloud hosting',
    items: ['Linux (Ubuntu)', 'PM2', 'Nginx', 'Reverse Proxy', 'Load Balancing', 'Cloudflare DNS', 'CDN', 'Hostinger', 'Render', 'Railway'],
  },
  {
    id: 'tools',
    track: 'tools',
    icon: 'wrench',
    span: 'half',
    title: 'Developer Tools',
    subtitle: 'Version control, API testing & CI/CD automation',
    items: ['Git', 'GitHub', 'GitLab', 'Postman', 'GitHub Actions', 'GitLab CI/CD'],
  },
  {
    id: 'collab',
    track: 'tools',
    icon: 'users',
    span: 'normal',
    title: 'Project Management & Collaboration',
    subtitle: 'Agile tracking & team communication',
    items: ['Jira', 'Slack'],
  },
  {
    id: 'core',
    track: 'tools',
    icon: 'sparkles',
    span: 'wide',
    title: 'Core Competencies',
    subtitle: 'Engineering mindset, leadership & execution',
    items: ['Problem Solving', 'Analytical Thinking', 'Team Leadership', 'Technical Troubleshooting', 'Responsive Web Design', 'Application Deployment', 'Team Collaboration', 'Time Management'],
  },
];

const experiences = [
  {
    id: 'rrid-tech',
    group: 'professional',
    period: 'July 2025 – Present',
    isCurrent: true,
    role: 'Full Stack Developer',
    company: 'RRID Tech Private Limited',
    location: 'Bhopal, India',
    type: 'Professional Experience',
    summary: 'Engineering and deploying scalable full-stack MERN applications, secure RBAC auth systems, and production Ubuntu/Nginx/PM2 infrastructure.',
    highlights: [
      'Develop and maintain production-ready full-stack web applications using <strong>React.js</strong>, <strong>Node.js</strong>, <strong>Express.js</strong>, and <strong>MongoDB</strong>.',
      'Build responsive user interfaces, reusable React components, and integrate <strong>RESTful APIs</strong> for seamless frontend-backend communication.',
      'Implement secure authentication and authorization using <strong>JWT</strong>, cookie-based sessions, and Role-Based Access Control (<strong>RBAC</strong>).',
      'Design and manage MongoDB schemas, database operations, backend services, and API integrations.',
      'Deploy and manage Node.js applications on <strong>Ubuntu</strong> servers using <strong>PM2</strong>, including process management, <strong>cluster mode</strong>, and application monitoring.',
      'Configure <strong>Nginx</strong> as a <strong>reverse proxy</strong> and <strong>load balancer</strong> to manage application traffic across multiple backend instances.',
      'Manage <strong>Cloudflare DNS</strong> and <strong>CDN</strong> integration for domain routing and content delivery.',
      'Troubleshoot production issues, manage server configurations, and maintain application reliability using <strong>Git</strong>, <strong>GitHub</strong>, and <strong>Postman</strong>.',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT / RBAC', 'Ubuntu', 'PM2', 'Nginx', 'Cloudflare'],
  },
  {
    id: 'clinchlogic-internship',
    group: 'internship',
    period: 'Feb 2026 – Mar 2026',
    isCurrent: false,
    role: 'Full Stack Developer Intern',
    company: 'Clinchlogic Technologies',
    location: '4-Week Cohort • Batch IT-0102-48',
    type: 'Internship Program',
    summary: 'Selected for a structured 4-week hands-on Full Stack Developer internship program (Cohort Feb–Mar 2026) with practical project exposure.',
    highlights: [
      'Completed structured hands-on full-stack training and practical engineering tasks across frontend and backend workflows.',
      'Recognized with <strong>Internship Completion Certificate</strong>, <strong>Letter of Recommendation (LOR)</strong>, and <strong>Appreciation Letter</strong>.',
    ],
    stack: ['Full Stack', 'Frontend & Backend', 'Practical Exposure', 'LOR Awarded'],
  },
  {
    id: 'twksaa-training',
    group: 'internship',
    period: '2025',
    isCurrent: false,
    role: 'Internship & Training',
    company: 'TWKSAA Welfare Foundation',
    location: 'India',
    type: 'Internship & Training',
    summary: 'Completed industry-oriented technical internship and practical training in modern web development workflows.',
    highlights: [
      'Completed structured <strong>Internship Training</strong> at <strong>TWKSAA Welfare Foundation (2025)</strong>.',
      'Built responsive web modules, strengthened full-stack fundamentals, and practiced collaborative team delivery.',
    ],
    stack: ['Web Development', 'Responsive UI', 'Team Collaboration'],
  },
];

const defaultGallery = [
  {
    id: 'brutalist-light',
    title: 'Brutalist Light Study',
    category: 'Architecture',
    year: '2026',
    client: 'Atelier Monograph',
    camera: 'Leica Q3 • 28mm f/1.7',
    resolution: '3840 × 2160',
    likes: 48,
    featured: true,
    aspect: 'tall',
    tags: ['architecture', 'minimal', 'shadows', 'concrete'],
    description: 'Golden-hour diagonal sunbeams cutting across raw concrete museum geometry.',
    src: '/images/gallery/brutalist-light.jpg',
  },
  {
    id: 'kinetic-glass',
    title: 'Kinetic Glass Ribbons',
    category: '3D & Motion',
    year: '2026',
    client: 'Aura Spatial',
    camera: 'Octane Render • 50mm',
    resolution: '4096 × 2304',
    likes: 76,
    featured: true,
    aspect: 'wide',
    tags: ['3d', 'glass', 'iridescent', 'obsidian'],
    description: 'Intertwined liquid glass and brushed titanium forms suspended in a dark studio void.',
    src: '/images/gallery/kinetic-glass.jpg',
  },
  {
    id: 'neon-rain',
    title: 'Midnight Rain Reflections',
    category: 'Photography',
    year: '2025',
    client: 'Street Chronicles',
    camera: 'Sony A7IV • 35mm Anamorphic',
    resolution: '4000 × 2250',
    likes: 92,
    featured: true,
    aspect: 'tall',
    tags: ['street', 'tokyo', 'neon', 'night'],
    description: 'Rain-soaked asphalt reflecting crimson and teal signage in a quiet midnight alley.',
    src: '/images/gallery/neon-rain.jpg',
  },
  {
    id: 'synth-hardware',
    title: 'Modular Synth Console',
    category: 'UI / Product',
    year: '2026',
    client: 'Kinetix Audio',
    camera: 'Hasselblad X2D • 55mm',
    resolution: '3840 × 2160',
    likes: 64,
    featured: true,
    aspect: 'square',
    tags: ['product', 'hardware', 'ui', 'oled'],
    description: 'Matte-black tactile audio controller with glowing amber OLED waveform readout.',
    src: '/images/gallery/synth-hardware.jpg',
  },
  {
    id: 'atelier-brand',
    title: 'Noir Atelier Packaging',
    category: 'Branding',
    year: '2025',
    client: 'Vespera Botanicals',
    camera: 'Canon R5 • 85mm f/1.4',
    resolution: '3840 × 2160',
    likes: 53,
    featured: false,
    aspect: 'square',
    tags: ['branding', 'packaging', 'editorial', 'minimal'],
    description: 'Embossed cotton stationery paired with matte ceramic vessel on volcanic stone.',
    src: '/images/gallery/atelier-brand.jpg',
  },
  {
    id: 'glacial-veins',
    title: 'Glacial Braided Veins',
    category: 'Photography',
    year: '2025',
    client: 'Nordic Survey',
    camera: 'Phase One IQ4 • Aerial',
    resolution: '4096 × 2304',
    likes: 81,
    featured: false,
    aspect: 'wide',
    tags: ['landscape', 'aerial', 'iceland', 'nature'],
    description: 'Aerial geometry where turquoise glacial rivers carve through black volcanic sand.',
    src: '/images/gallery/glacial-veins.jpg',
  },
];

const CUSTOM_GALLERY_FILE = path.join(__dirname, 'custom-gallery.json');

function getCustomGalleryItems() {
  try {
    if (!fs.existsSync(CUSTOM_GALLERY_FILE)) return [];
    const raw = fs.readFileSync(CUSTOM_GALLERY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function addCustomGalleryItem(item) {
  const items = getCustomGalleryItems();
  items.unshift(item);
  fs.writeFileSync(CUSTOM_GALLERY_FILE, JSON.stringify(items, null, 2), 'utf8');
  return item;
}

function getGalleryItems() {
  const custom = getCustomGalleryItems();
  return [...custom, ...defaultGallery].filter((item) => {
    if (!item.src || !item.src.startsWith('/images/gallery/')) return true;
    const filename = path.basename(item.src);
    return fs.existsSync(path.join(GALLERY_DIR, filename));
  });
}

function hasCustomProfileImage() {
  return fs.existsSync(PROFILE_IMG_PATH);
}

function getBgVideoUrl() {
  if (fs.existsSync(path.join(VIDEOS_DIR, 'bg-animation.mp4'))) return '/videos/bg-animation.mp4';
  if (fs.existsSync(path.join(VIDEOS_DIR, 'bg-animation.webm'))) return '/videos/bg-animation.webm';
  return null;
}

module.exports = {
  profile,
  stats,
  projects,
  skillGroups,
  experiences,
  getGalleryItems,
  addCustomGalleryItem,
  hasCustomProfileImage,
  getBgVideoUrl,
  GALLERY_DIR,
  PROFILE_IMG_PATH,
  VIDEOS_DIR,
};
