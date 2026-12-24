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
