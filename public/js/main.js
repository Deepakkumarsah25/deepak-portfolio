(function () {
  const navToggle = document.getElementById('navToggle');
  const navMobile = document.getElementById('navMobile');
  const toastMsg = document.getElementById('toastMsg');

  function showToast(text) {
    if (!toastMsg) return;
    toastMsg.textContent = text;
    toastMsg.classList.add('is-visible');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      toastMsg.classList.remove('is-visible');
    }, 2400);
  }
  window.showPortfolioToast = showToast;

  // Responsive right-to-left slide-over mobile drawer
  const navMobileBackdrop = document.getElementById('navMobileBackdrop');
  const navMobileClose = document.getElementById('navMobileClose');

  function setMobileNavOpen(open) {
    if (!navMobile || !navToggle) return;
    navMobile.classList.toggle('is-open', open);
    if (navMobileBackdrop) navMobileBackdrop.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navMobile.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
      setMobileNavOpen(!navMobile.classList.contains('is-open'));
    });
    if (navMobileClose) {
      navMobileClose.addEventListener('click', () => setMobileNavOpen(false));
    }
    if (navMobileBackdrop) {
      navMobileBackdrop.addEventListener('click', () => setMobileNavOpen(false));
    }
    navMobile.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileNavOpen(false));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMobile.classList.contains('is-open')) {
        setMobileNavOpen(false);
      }
    });
  }

  // Letter-by-Letter Drop-In & Erase Role Animation + Synchronized Bio Switcher
  const rolesDataEl = document.getElementById('heroRolesData');
  const heroLine1 = document.getElementById('heroLine1');
  const heroLine2 = document.getElementById('heroLine2');
  const heroSubtitle = document.getElementById('heroSubtitle');
  const roleDots = [...document.querySelectorAll('[data-role-dot]')];

  if (rolesDataEl && heroLine1 && heroLine2) {
    let roles = [];
    try {
      roles = JSON.parse(rolesDataEl.textContent);
    } catch (_) {
      roles = [];
    }

    if (roles.length) {
      let currentRoleIdx = 0;
      let runToken = 0;

      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

      function buildLineChars(container, prefix, accent, accentClass) {
        container.innerHTML = '';
        const spans = [];

        function appendChars(text, cls) {
          for (const ch of text) {
            const span = document.createElement('span');
            span.className = cls ? `char-drop ${cls}` : 'char-drop';
            span.innerHTML = ch === ' ' ? '&nbsp;' : ch;
            container.appendChild(span);
            spans.push(span);
          }
        }

        appendChars(`${prefix} `, '');
        appendChars(accent, accentClass);
        return spans;
      }

      function setSubtitleForRole(bioText) {
        if (!heroSubtitle || !bioText) return;
        heroSubtitle.classList.add('is-switching');
        setTimeout(() => {
          heroSubtitle.textContent = bioText;
          heroSubtitle.classList.remove('is-switching');
        }, 260);
      }

      async function playRoleCycle(startIdx) {
        const myToken = ++runToken;
        currentRoleIdx = startIdx;

        while (myToken === runToken) {
          const role = roles[currentRoleIdx];
          roleDots.forEach((dot, i) => dot.classList.toggle('is-active', i === currentRoleIdx));
          setSubtitleForRole(role.bio);

          const chars1 = buildLineChars(heroLine1, role.line1Prefix, role.line1Accent, 'text-blue-soft');
          const chars2 = buildLineChars(heroLine2, role.line2Prefix, role.line2Accent, 'text-blue-accent');
          const allChars = [...chars1, ...chars2];

          const caret = document.createElement('span');
          caret.className = 'typing-caret';
          heroLine1.appendChild(caret);

          // 1. Drop-in letter by letter
          for (let i = 0; i < allChars.length; i++) {
            if (myToken !== runToken) return;
            const span = allChars[i];
            if (i === chars1.length) heroLine2.appendChild(caret);
            span.classList.add('is-visible');
            if (caret.parentNode === span.parentNode) {
              span.after(caret);
            }
            await sleep(42);
          }

          // Hold smoothly so visitor can read role + bio
          await sleep(2300);
          if (myToken !== runToken) return;

          // 2. Erase / drop-out one letter at a time from end to start
          for (let i = allChars.length - 1; i >= 0; i--) {
            if (myToken !== runToken) return;
            const span = allChars[i];
            span.classList.remove('is-visible');
            span.classList.add('is-erasing');
            if (i === chars1.length - 1) heroLine1.appendChild(caret);
            if (caret.parentNode === span.parentNode) {
              span.before(caret);
            }
            await sleep(24);
          }

          await sleep(220);
          currentRoleIdx = (currentRoleIdx + 1) % roles.length;
        }
      }

      roleDots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
          playRoleCycle(idx);
        });
      });

      playRoleCycle(0);
    }
  }

  // Subtle 3D tilt on Hero Portrait Stage
  const portraitStage = document.getElementById('portraitStage');
  const portraitFrame = document.getElementById('portraitFrame');
  if (portraitStage && portraitFrame) {
    portraitStage.addEventListener('mousemove', (e) => {
      const rect = portraitStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitFrame.style.transform = `perspective(900px) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
    });

    portraitStage.addEventListener('mouseleave', () => {
      portraitFrame.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
    });
  }

  // Scroll Reveal for headers + section-specific animations + laser timeline + skill bars + stat count-up
  const animTargets = document.querySelectorAll(
    '.reveal-on-scroll, .anim-pop-up, .anim-fade-up, .anim-slide-left, .anim-slide-right, [data-timeline-stage]'
  );

  function animateCounter(el) {
    const raw = el.dataset.countTarget || '';
    const match = raw.match(/^(\d+)(.*)$/);
    if (!match || el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseInt(match[1], 10);
    const suffix = match[2] || '';
    const start = performance.now();
    const duration = 900;

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    }
    requestAnimationFrame(tick);
  }

  if (animTargets.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed', 'is-in-view');
          entry.target.querySelectorAll('[data-count-target]').forEach(animateCounter);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    animTargets.forEach((el) => observer.observe(el));
  } else {
    animTargets.forEach((el) => el.classList.add('is-revealed', 'is-in-view'));
  }

  // Mouse-tracked Spotlight Sheen on Glass Cards & 3D Tilt on Preview Shot Cards
  document.querySelectorAll('[data-spotlight-card]').forEach((card) => {
    const spot = card.querySelector('.card-spotlight');
    const isTilt = card.hasAttribute('data-tilt-card');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (spot) {
        spot.style.setProperty('--sx', `${x}px`);
        spot.style.setProperty('--sy', `${y}px`);
      }
      if (isTilt) {
        const rx = ((y / rect.height) - 0.5) * -8;
        const ry = ((x / rect.width) - 0.5) * 8;
        card.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    if (isTilt) {
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    }
  });

  // Sticky Project Stack Scroll-Scrub Animation (nikhilchouksey.in style: scale 0.88, opacity 0.4, blur 1px)
  function updateProjectStackAnimations() {
    document.querySelectorAll('[data-stack-container]').forEach((container) => {
      const visibleCards = [...container.querySelectorAll('[data-stack-card]')].filter(
        (card) => !card.classList.contains('is-hidden')
      );
      const stickyTop = window.innerHeight * (window.innerWidth <= 768 ? 0.1 : 0.12);

      visibleCards.forEach((card, idx) => {
        const isLast = idx === visibleCards.length - 1;
        card.classList.toggle('is-last-card', isLast);
        card.style.zIndex = String(idx + 1);

        if (isLast) {
          card.style.transform = 'scale(1)';
          card.style.opacity = '1';
          card.style.filter = 'blur(0px)';
          card.style.pointerEvents = '';
          return;
        }

        const nextCard = visibleCards[idx + 1];
        const nextRect = nextCard.getBoundingClientRect();
        const startY = window.innerHeight * 0.86;
        const endY = stickyTop + 12;
        const rawProgress = (startY - nextRect.top) / Math.max(1, startY - endY);
        const progress = Math.max(0, Math.min(1, rawProgress));

        const scale = 1 - progress * 0.1;               // 1 -> 0.90
        const opacity = Math.max(0, 1 - Math.pow(progress, 1.1)); // 1 -> 0 (fully hidden under next card)
        const blur = progress * 2.0;                    // 0px -> 2px

        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = `blur(${blur.toFixed(2)}px)`;
        card.style.pointerEvents = progress > 0.75 ? 'none' : '';
      });
    });
  }

  let stackTicking = false;
  function scheduleStackUpdate() {
    if (stackTicking) return;
    stackTicking = true;
    requestAnimationFrame(() => {
      updateProjectStackAnimations();
      stackTicking = false;
    });
  }

  if (document.querySelector('[data-stack-card]')) {
    window.addEventListener('scroll', scheduleStackUpdate, { passive: true });
    window.addEventListener('resize', scheduleStackUpdate);
    updateProjectStackAnimations();
  }

  // Unified Project Category Filter Pills (Home & /projects) + Dynamic Sticky Stack Re-index
  document.querySelectorAll('[data-project-filters]').forEach((filterGroupEl) => {
    const section = filterGroupEl.closest('section');
    const stackList = section ? section.querySelector('[data-stack-container]') : null;
    if (!stackList) return;

    function applyFilter(filter) {
      let visibleIdx = 0;
      stackList.querySelectorAll('[data-stack-card]').forEach((card) => {
        const match = filter === 'all' || card.dataset.projectGroup === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          visibleIdx += 1;
          const idxEl = card.querySelector('.stack-card-index');
          if (idxEl) idxEl.textContent = String(visibleIdx).padStart(2, '0');
        }
      });
      updateProjectStackAnimations();
    }

    filterGroupEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      const filter = btn.dataset.filter;
      filterGroupEl.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyFilter(filter);
    });

    const initialFilter = filterGroupEl.dataset.defaultFilter || 'all';
    applyFilter(initialFilter);
  });

  // Skills Bento Track Filter
  document.querySelectorAll('[data-skill-filters]').forEach((filterBar) => {
    const section = filterBar.closest('section');
    const grid = section ? section.querySelector('[data-skills-grid]') : null;
    if (!grid) return;

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      const track = btn.dataset.skillTrack;
      filterBar.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');

      grid.querySelectorAll('[data-skill-track]').forEach((card) => {
        const match = track === 'all' || card.dataset.skillTrack === track;
        card.classList.toggle('is-hidden', !match);
        if (match) card.classList.add('is-in-view');
      });
    });
  });

  // Experience Section Filter Pills
  document.querySelectorAll('[data-exp-filters]').forEach((filterBar) => {
    const section = filterBar.closest('section');
    const list = section ? section.querySelector('[data-exp-list]') : null;
    if (!list) return;

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      const group = btn.dataset.expGroup;
      filterBar.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');

      list.querySelectorAll('[data-exp-group]').forEach((card) => {
        const match = group === 'all' || card.dataset.expGroup === group;
        card.classList.toggle('is-hidden', !match);
        if (match) card.classList.add('is-in-view');
      });
    });
  });

  // Hero Dual Resume Dropdown Toggle (hides social icons while open, restores on close or scroll)
  const resumeDropdownBtn = document.getElementById('resumeDropdownBtn');
  const resumeDropdownMenu = document.getElementById('resumeDropdownMenu');
  const heroLeft = document.querySelector('.hero-left');

  if (resumeDropdownBtn && resumeDropdownMenu) {
    function setResumeOpen(isOpen) {
      resumeDropdownMenu.classList.toggle('is-hidden', !isOpen);
      resumeDropdownBtn.setAttribute('aria-expanded', String(isOpen));
      if (heroLeft) heroLeft.classList.toggle('is-resume-open', isOpen);
    }

    resumeDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = resumeDropdownMenu.classList.contains('is-hidden');
      setResumeOpen(willOpen);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#resumeDropdownWrap')) {
        setResumeOpen(false);
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (!resumeDropdownMenu.classList.contains('is-hidden')) {
          setResumeOpen(false);
        }
      },
      { passive: true }
    );
  }

  // Project Details Modal (Client Projects Case-Study View)
  const pdmModal = document.getElementById('projectDetailModal');
  const pdmBackdrop = document.getElementById('pdmBackdrop');
  const pdmClose = document.getElementById('pdmClose');
  const pdmCloseBottom = document.getElementById('pdmCloseBottom');
  const pdmScroll = document.getElementById('pdmScroll');
  const pdmThumb = document.getElementById('pdmThumb');
  const pdmCategory = document.getElementById('pdmCategory');
  const pdmYear = document.getElementById('pdmYear');
  const pdmStatus = document.getElementById('pdmStatus');
  const pdmTitle = document.getElementById('pdmTitle');
  const pdmClient = document.getElementById('pdmClient');
  const pdmRole = document.getElementById('pdmRole');
  const pdmArch = document.getElementById('pdmArch');
  const pdmSummary = document.getElementById('pdmSummary');
  const pdmChallenge = document.getElementById('pdmChallenge');
  const pdmSolution = document.getElementById('pdmSolution');
  const pdmHighlights = document.getElementById('pdmHighlights');
  const pdmDeployment = document.getElementById('pdmDeployment');
  const pdmTags = document.getElementById('pdmTags');
  const pdmLiveBtn = document.getElementById('pdmLiveBtn');

  const PROJECT_DETAILS_EXTRAS = {
    'nishad-sankalp': {
      client: 'Nishad Aarakshan Sankalp',
      role: 'Lead Full Stack Developer',
      arch: 'React SPA + Node/Express API + Admin CMS',
      summary:
        'A production-grade digital campaign and public mobilization portal engineered for Nishad Aarakshan Sankalp to broadcast Sankalp Yatra milestones, regional press updates, video galleries, and verified community initiatives across desktop and mobile.',
      challenge:
        'The organization needed a fast, bilingual-friendly public website where ground coordinators could publish news, banners, videos, and Yatra updates instantly without developer intervention.',
      solution:
        'Built a responsive React.js frontend backed by RESTful Node.js/Express APIs and MongoDB, paired with a dedicated Role-Based Admin Panel for instant publishing and media management.',
      highlights: [
        'Dynamic Admin-managed News, Press Coverage, Video Reels, and Sankalp Yatra timeline modules',
        'Structured RESTful API integration with clean schema validation and optimized payload caching',
        'Mobile-first layout tuned for low-bandwidth regional networks and quick content sharing',
        'Secure authentication and permission-gated admin publishing workflows',
      ],
      deployment:
        'Hosted with custom domain routing, Cloudflare DNS & CDN caching, SSL encryption, and automated production build checks for high availability during campaign traffic peaks.',
    },
    'rid-tech-web': {
      client: 'RID Tech Private Limited',
      role: 'Full Stack Developer',
      arch: 'MERN / Express SSR + CRM Admin Panel',
      summary:
        'The official corporate platform and client acquisition hub for RID Tech Pvt Ltd, presenting full-cycle software engineering, mobile application development, UI/UX design, and enterprise automation capabilities.',
      challenge:
        'The company required an authoritative, high-converting web presence integrated directly with an internal admin workspace for service updates and incoming client leads.',
      solution:
        'Engineered a modular Express + MERN architecture connected to a centralized Admin Panel with automated lead capture, service CRUD management, and fast server-side rendering.',
      highlights: [
        'Complete service catalog, interactive project showcase, and structured client inquiry pipeline',
        'Centralized Admin Panel to manage services, portfolio items, team info, and client inquiries',
        'JWT & cookie-based session security with Role-Based Access Control (RBAC)',
        'SEO-structured metadata, responsive layouts across breakpoints, and clean brand UI',
      ],
      deployment:
        'Deployed on Ubuntu Linux VPS using PM2 cluster process management, Nginx reverse proxy with load balancing, and Cloudflare CDN & SSL.',
    },
    'madan-ji-solar': {
      client: 'Madan Ji Solar Energy (Bhopal, MP)',
      role: 'Full Stack Web Developer',
      arch: 'React + Tailwind UI + Quote Admin API',
      summary:
        'A modern renewable-energy showcase and lead-generation platform tailored for Madan Ji Solar Energy serving residential, commercial, and agricultural customers across Bhopal and Madhya Pradesh.',
      challenge:
        'Customers needed clear guidance on On-Grid, Off-Grid, and Hybrid solar installations, subsidy benefits, and a frictionless way to request rooftop site surveys and quotes.',
      solution:
        'Designed a clean React.js and Tailwind CSS frontend connected to a Node.js quote management backend and Admin Panel so the sales team can review and respond to solar inquiries immediately.',
      highlights: [
        'Clear system comparison modules for On-Grid, Off-Grid, and Hybrid solar setups',
        'Customer quote & rooftop survey request form synced with the Admin CMS dashboard',
        'Fast visual product cards and trust indicators tailored for regional solar buyers',
        'Optimized responsive navigation for seamless browsing on mobile phones',
      ],
      deployment:
        'Frontend hosted on Vercel global edge network with API backend integration and automated Git-based CI/CD deployments.',
    },
    'vip-party-web': {
      client: 'Vikasheel Insaan Party (VIP)',
      role: 'Full Stack & Mobile Systems Developer',
      arch: 'Shared Node/MongoDB API + Web & App CMS',
      summary:
        'Official digital communication portal for Vikasheel Insaan Party supporting statewide public outreach, campaign announcements, leadership speeches, and synchronized news delivery across web and mobile.',
      challenge:
        'Managing simultaneous real-time updates across a public website and an active Android mobile app without duplicating editorial effort.',
      solution:
        'Architected a unified Node.js & MongoDB backend with a single Admin Console powering both the VIP Party website and mobile app APIs, complete with push notifications.',
      highlights: [
        'Unified CMS workflow pushing announcements simultaneously to the web portal and Android app',
        'Real-time news, event highlights, media galleries, and public membership/campaign modules',
        'Role-based editorial permissions and hardened MongoDB indexing for high read throughput',
        'Clean, accessible typography and responsive layout across mobile and desktop screens',
      ],
      deployment:
        'Production deployment on Render with MongoDB Atlas cloud database, CDN media delivery, and automated uptime health checks.',
    },
    'pallavi-pal-web': {
      client: 'Pallavi Pal — Public Service Portal',
      role: 'Full Stack Developer',
      arch: 'Node.js + Express + MongoDB + CMS',
      summary:
        'Official public outreach website dedicated to Janseva initiatives, farmer and youth empowerment programs, community events, and transparent public communication.',
      challenge:
        'Needed a dignified, easily navigable website capable of showcasing ongoing welfare initiatives, press releases, and photo highlights managed directly by the communications team.',
      solution:
        'Built an Express.js + MongoDB platform with a clean CMS dashboard enabling non-technical staff to publish initiatives, event photos, and community announcements effortlessly.',
      highlights: [
        'Dedicated sections for Janseva programs, youth & farmer initiatives, and media coverage',
        'Admin-controlled photo gallery and dynamic announcement publishing',
        'Fast page loads with clean, readable layout in Hindi & English',
      ],
      deployment:
        'Deployed live on Render cloud platform with persistent MongoDB Atlas storage and SSL-protected custom routing.',
    },
    'rid-tech-admin': {
      client: 'RID Tech Private Limited',
      role: 'Backend & Admin Systems Engineer',
      arch: 'Express + EJS + MongoDB + RBAC Auth',
      summary:
        'Centralized operations dashboard built for RID Tech Pvt Ltd to oversee platform users, service listings, incoming business inquiries, analytics summaries, and live site configuration.',
      challenge:
        'Internal managers needed one secure control plane to track leads and update live website sections without touching code.',
      solution:
        'Engineered an RBAC-secured Express & MongoDB dashboard with clean CRUD workflows, audit clarity, and instant sync to the live corporate site.',
      highlights: [
        'Secure authentication with JWT / HTTP-only cookie sessions and role permissions',
        'Real-time client lead inbox, status tracking, and content editing modules',
      ],
      deployment:
        'Secured behind Nginx reverse proxy on Ubuntu VPS with PM2 monitoring and restricted admin authentication.',
    },
    'vip-sankalp-admin': {
      client: 'VIP Party & Sankalp Campaign Team',
      role: 'Full Stack Engineer',
      arch: 'Node.js CMS + Firebase FCM + MongoDB',
      summary:
        'Multi-portal campaign command center managing content, supporter updates, news feeds, video galleries, and instant push notifications across VIP Party and Nishad Aarakshan Sankalp.',
      challenge:
        'Coordinators needed a fast, reliable way to broadcast urgent announcements to thousands of mobile users while updating web portals at the same time.',
      solution:
        'Integrated Firebase Cloud Messaging (FCM) directly into the Node.js Admin Console alongside structured news and media CRUD controls.',
      highlights: [
        'One-click FCM push notification broadcasting to Android app subscribers',
        'Unified management of articles, video links, banners, and member updates',
      ],
      deployment:
        'Cloud-hosted Node.js backend connected to MongoDB Atlas and Firebase Cloud Messaging APIs.',
    },
    'portal-cms-admin': {
      client: 'Pallavi Pal & Madan Ji Solar',
      role: 'Full Stack Developer',
      arch: 'Multi-Site Express CMS + REST API',
      summary:
        'Streamlined CMS dashboard allowing client administrators to publish welfare drives, manage solar consultation inquiries, upload gallery media, and monitor engagement metrics.',
      challenge:
        'Both portals required intuitive daily content updates and lead tracking without complex technical workflows.',
      solution:
        'Created a responsive REST-backed admin panel supporting media uploads, quote lead status tracking, and instant frontend synchronization.',
      highlights: [
        'Lead & solar quote inquiry status tracking with instant updates',
        'Image gallery management and dynamic section publishing APIs',
      ],
      deployment:
        'Hosted with cloud database synchronization and role-protected admin session access.',
    },
    'vipparty-mobile': {
      client: 'Vikasheel Insaan Party (VIP)',
      role: 'React Native Mobile Developer',
      arch: 'React Native + Node API + Firebase FCM',
      summary:
        'Official Android mobile application built with React Native enabling supporters to sign in via Google, receive instant Firebase push alerts, browse party news, and stay connected with campaigns.',
      challenge:
        'Delivering a smooth, lightweight Android experience with reliable one-tap Google login and real-time push notifications across diverse Android devices.',
      solution:
        'Developed the mobile app using React Native, Google OAuth Sign-In, and Firebase Cloud Messaging integrated with the live Node.js & MongoDB backend.',
      highlights: [
        'Seamless Google Sign-In authentication and user profile persistence',
        'Real-time Firebase Cloud Messaging (FCM) push notifications for breaking updates',
        'Live synchronized news feed, event updates, and smooth mobile navigation',
      ],
      deployment:
        'Published on Google Play Store alongside signed Android APK release builds.',
    },
    'doit-mobile': {
      client: 'Doit Productivity App',
      role: 'React Native App Developer',
      arch: 'React Native + Mobile State & Alerts',
      summary:
        'A crisp, distraction-free mobile productivity and task management application crafted to help users organize daily goals, track streaks, and manage reminders cleanly.',
      challenge:
        'Many to-do apps feel cluttered; the goal was an intuitive, fast-loading Android app with clean visual hierarchy and zero friction.',
      solution:
        'Built with React Native featuring quick task creation, priority states, smart reminder workflows, and responsive gesture interactions.',
      highlights: [
        'Fast task capture, priority filtering, and daily completion tracking',
        'Clean dark/modern mobile UI optimized for everyday speed and low battery usage',
      ],
      deployment:
        'Released on Google Play Store and packaged as a signed Android APK.',
    },
    'trackbez-mobile': {
      client: 'Trackbez',
      role: 'React Native Mobile Developer',
      arch: 'React Native + GPS / Maps + REST API',
      summary:
        'A live production tracking mobile application published on Google Play Store, providing real-time route visibility, status tracking, and reliable synchronization for field operations.',
      challenge:
        'Maintaining accurate real-time location visibility and smooth map updates on Android devices even during fluctuating mobile data connectivity.',
      solution:
        'Engineered resilient React Native tracking modules integrated with GPS maps, background-friendly status sync, and low-latency REST API communication.',
      highlights: [
        'Real-time GPS tracking and interactive route status visualization',
        'Resilient API sync designed for uninterrupted field tracking reliability',
        'End-to-end Play Store compliance, release signing, and production rollout',
      ],
      deployment:
        'Live production release on Google Play Store with automated API integration.',
    },
    'artverse-mobile': {
      client: 'Artverse',
      role: 'React Native Mobile Developer',
      arch: 'React Native + REST Media API',
      summary:
        'A visual showcase Android app built for artists and art enthusiasts to explore curated collections, view artist portfolios, and browse high-resolution artwork feeds smoothly.',
      challenge:
        'Rendering rich visual artwork feeds with smooth scrolling and responsive touch gestures on mid-range Android hardware.',
      solution:
        'Built optimized React Native feed lists, image caching, category discovery, and dedicated artist profile screens backed by clean REST APIs.',
      highlights: [
        'Curated visual discovery feed with category filtering and smooth gesture transitions',
        'Dedicated artist profiles and high-resolution artwork detail views',
      ],
      deployment:
        'Built and distributed as a production-signed Android APK.',
    },
  };

  function openProjectDetailModal(btn) {
    if (!pdmModal || !btn) return;
    const id = btn.dataset.projectId || '';
    const title = btn.dataset.projectTitle || 'Client Project';
    const category = btn.dataset.projectCategory || 'Project';
    const year = btn.dataset.projectYear || '2026';
    const status = btn.dataset.projectStatus || 'Client Project';
    const liveUrl = btn.dataset.projectLive || '';
    const thumb = btn.dataset.projectThumb || '';
    const baseDesc = btn.dataset.projectDesc || '';
    const tags = (btn.dataset.projectTags || '').split('|').filter(Boolean);

    const extra = PROJECT_DETAILS_EXTRAS[id] || null;
    const clientName = extra ? extra.client : title;
    const roleName = extra
      ? extra.role
      : category.toLowerCase().includes('mobile')
        ? 'React Native App Developer'
        : 'Full Stack Developer';
    const archName = extra ? extra.arch : `${category} • Full Stack Architecture`;
    const summaryText = extra ? extra.summary : baseDesc;
    const challengeText = extra
      ? extra.challenge
      : `The client needed a reliable, scalable ${category.toLowerCase()} with clean user experience and easy content management.`;
    const solutionText = extra
      ? extra.solution
      : `Designed and engineered a production-ready ${category.toLowerCase()} using ${(tags.slice(0, 4).join(', ') || 'modern full-stack tools')} with responsive UI and clean API architecture.`;
    const highlightsList = extra
      ? extra.highlights
      : [
          `Delivered end-to-end ${category} workflow (${status || 'Client Production'})`,
          baseDesc,
          liveUrl ? `Published live and accessible at ${liveUrl}` : 'Engineered with maintainable modular architecture and security best practices',
        ];
    const deploymentText = extra
      ? extra.deployment
      : liveUrl
        ? `Deployed live to production (${liveUrl}) with responsive mobile optimization and SSL security.`
        : 'Built and packaged for reliable production execution with clean environment configuration.';

    if (pdmThumb) {
      pdmThumb.src = thumb;
      pdmThumb.alt = title;
    }
    if (pdmCategory) pdmCategory.textContent = category;
    if (pdmYear) pdmYear.textContent = year;
    if (pdmStatus) pdmStatus.textContent = status || 'Client Project';
    if (pdmTitle) pdmTitle.textContent = title;
    if (pdmClient) pdmClient.textContent = clientName;
    if (pdmRole) pdmRole.textContent = roleName;
    if (pdmArch) pdmArch.textContent = archName;
    if (pdmSummary) pdmSummary.textContent = summaryText;
    if (pdmChallenge) pdmChallenge.textContent = challengeText;
    if (pdmSolution) pdmSolution.textContent = solutionText;
    if (pdmDeployment) pdmDeployment.textContent = deploymentText;

    if (pdmHighlights) {
      pdmHighlights.innerHTML = '';
      highlightsList.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        pdmHighlights.appendChild(li);
      });
    }

    if (pdmTags) {
      pdmTags.innerHTML = '';
      tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'stack-tech-pill';
        span.textContent = tag;
        pdmTags.appendChild(span);
      });
    }

    if (pdmLiveBtn) {
      if (liveUrl) {
        pdmLiveBtn.href = liveUrl;
        pdmLiveBtn.classList.remove('is-hidden');
      } else {
        pdmLiveBtn.href = '#';
        pdmLiveBtn.classList.add('is-hidden');
      }
    }

    if (pdmScroll) pdmScroll.scrollTop = 0;
    pdmModal.classList.remove('is-hidden');
    pdmModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectDetailModal() {
    if (!pdmModal || pdmModal.classList.contains('is-hidden')) return;
    pdmModal.classList.add('is-hidden');
    pdmModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (pdmModal) {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-project-detail-btn]');
      if (btn) {
        openProjectDetailModal(btn);
      }
    });
    if (pdmClose) pdmClose.addEventListener('click', closeProjectDetailModal);
    if (pdmCloseBottom) pdmCloseBottom.addEventListener('click', closeProjectDetailModal);
    if (pdmBackdrop) pdmBackdrop.addEventListener('click', closeProjectDetailModal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectDetailModal();
    });
  }

  // One-click Copy Buttons (Email & Phone)
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch (_) {
        showToast(text);
      }
    });
  });

  // Contact Form Submission
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  if (contactForm && contactStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: contactForm.name.value,
        email: contactForm.email.value,
        subject: contactForm.subject.value,
        message: contactForm.message.value,
      };
      contactStatus.textContent = 'Sending...';
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.ok) {
          contactStatus.textContent = data.reply;
          contactForm.reset();
          showToast('Message sent!');
        } else {
          contactStatus.textContent = data.error || 'Error sending message.';
        }
      } catch (_) {
        contactStatus.textContent = 'Network error. Please try again.';
      }
    });
  }
})();
