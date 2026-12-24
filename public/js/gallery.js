(function () {
  const dataEl = document.getElementById('initialGalleryData');
  if (!dataEl) return;

  let items = [];
  try {
    items = JSON.parse(dataEl.textContent);
  } catch (_) {
    items = [];
  }

  const STORAGE_LIKES_KEY = 'dk_gallery_liked_ids';
  let likedIds = new Set(JSON.parse(localStorage.getItem(STORAGE_LIKES_KEY) || '[]'));

  const state = {
    category: 'All',
    search: '',
    sort: 'featured',
    layout: 'masonry',
    favoritesOnly: false,
    activeIdx: 0,
    zoom: 1,
    panX: 0,
    panY: 0,
    splitMode: false,
    slideshowTimer: null,
  };

  // DOM References
  const grid = document.getElementById('galleryGrid');
  const emptyEl = document.getElementById('galleryEmpty');
  const visibleCount = document.getElementById('visibleCount');
  const favoritesCount = document.getElementById('favoritesCount');
  const searchInput = document.getElementById('gallerySearch');
  const sortSelect = document.getElementById('gallerySort');
  const categoriesEl = document.getElementById('galleryCategories');
  const favoritesFilterBtn = document.getElementById('favoritesFilterBtn');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const cursorPill = document.getElementById('galleryCursorPill');

  // Lightbox References
  const modal = document.getElementById('lightboxModal');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxClose');
  const stage = document.getElementById('lightboxStage');
  const mediaWrap = document.getElementById('stageMediaWrap');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxImgOriginal = document.getElementById('lightboxImgOriginal');
  const stageSplitOverlay = document.getElementById('stageSplitOverlay');
  const splitDivider = document.getElementById('splitDivider');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const filmstrip = document.getElementById('lightboxFilmstrip');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const zoomReadout = document.getElementById('zoomReadout');
  const splitCompareBtn = document.getElementById('splitCompareBtn');
  const slideshowBtn = document.getElementById('slideshowBtn');

  // Inspector References
  const inspectorTitle = document.getElementById('inspectorTitle');
  const inspectorCategory = document.getElementById('inspectorCategory');
  const inspectorDesc = document.getElementById('inspectorDesc');
  const paletteRow = document.getElementById('paletteRow');
  const specCamera = document.getElementById('specCamera');
  const specClient = document.getElementById('specClient');
  const specResolution = document.getElementById('specResolution');
  const specYear = document.getElementById('specYear');
  const gradeBrightness = document.getElementById('gradeBrightness');
  const gradeContrast = document.getElementById('gradeContrast');
  const gradeSaturation = document.getElementById('gradeSaturation');
  const valBrightness = document.getElementById('valBrightness');
  const valContrast = document.getElementById('valContrast');
  const valSaturation = document.getElementById('valSaturation');
  const gradeResetBtn = document.getElementById('gradeResetBtn');
  const inspectorLikeBtn = document.getElementById('inspectorLikeBtn');
  const inspectorLikesCount = document.getElementById('inspectorLikesCount');
  const inspectorCopyLinkBtn = document.getElementById('inspectorCopyLinkBtn');

  function toast(msg) {
    if (window.showPortfolioToast) window.showPortfolioToast(msg);
  }

  function updateFavoritesCounter() {
    favoritesCount.textContent = String(likedIds.size);
  }

  function getFilteredItems() {
    const q = state.search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (state.favoritesOnly && !likedIds.has(item.id)) return false;
      if (state.category !== 'All' && item.category !== state.category) return false;
      if (!q) return true;
      const haystack = `${item.title} ${item.category} ${item.camera} ${item.description} ${(item.tags || []).join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });

    if (state.sort === 'likes') {
      list.sort((a, b) => (b.likes + (likedIds.has(b.id) ? 1 : 0)) - (a.likes + (likedIds.has(a.id) ? 1 : 0)));
    } else if (state.sort === 'newest') {
      list.sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
    } else {
      list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return list;
  }

  function toggleLike(id) {
    if (likedIds.has(id)) {
      likedIds.delete(id);
    } else {
      likedIds.add(id);
    }
    localStorage.setItem(STORAGE_LIKES_KEY, JSON.stringify([...likedIds]));
    updateFavoritesCounter();
    renderGrid();
    if (modal.classList.contains('is-open')) {
      const current = getFilteredItems()[state.activeIdx];
      if (current) updateInspectorLikeUI(current);
    }
  }

  function renderGrid() {
    const filtered = getFilteredItems();
    visibleCount.textContent = String(filtered.length);
    grid.className = `gallery-grid layout-${state.layout}`;
    grid.innerHTML = '';

    emptyEl.classList.toggle('is-hidden', filtered.length > 0);
    if (!filtered.length) return;

    filtered.forEach((item, index) => {
      const isLiked = likedIds.has(item.id);
      const totalLikes = (item.likes || 0) + (isLiked ? 1 : 0);

      const card = document.createElement('article');
      card.className = 'shot-card';
      card.dataset.aspect = item.aspect || 'square';
      card.innerHTML = `
        <div class="shot-spotlight"></div>
        <div class="shot-media">
          <img src="${item.src}" alt="${item.title}" loading="lazy" />
          <div class="shot-top-actions">
            <button type="button" class="shot-fav-btn ${isLiked ? 'is-liked' : ''}" aria-label="Favorite ${item.title}">
              ${isLiked ? '♥' : '♡'}
            </button>
          </div>
          <span class="shot-overlay-pill">${item.camera || item.category}</span>
        </div>
        <div class="shot-meta">
          <div>
            <h3 class="shot-title">${item.title}</h3>
            <span class="shot-sub">${item.category} • ${item.year || '2026'}</span>
          </div>
          <span class="shot-likes-stat">♥ ${totalLikes}</span>
        </div>
      `;

      // 3D Tilt & Spotlight tracking
      const spotlight = card.querySelector('.shot-spotlight');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        spotlight.style.setProperty('--mx', `${x}px`);
        spotlight.style.setProperty('--my', `${y}px`);
        if (state.layout !== 'flow') {
          const rx = ((y / rect.height) - 0.5) * -8;
          const ry = ((x / rect.width) - 0.5) * 8;
          card.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        }
        if (cursorPill) {
          cursorPill.style.left = `${e.clientX}px`;
          cursorPill.style.top = `${e.clientY - 18}px`;
          cursorPill.classList.add('is-active');
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        if (cursorPill) cursorPill.classList.remove('is-active');
      });

      card.querySelector('.shot-fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLike(item.id);
      });

      card.addEventListener('click', () => openLightbox(index));
      grid.appendChild(card);
    });
  }

  // Lightbox Functions
  function applyImageTransformAndGrade() {
    const b = gradeBrightness.value;
    const c = gradeContrast.value;
    const s = gradeSaturation.value;
    valBrightness.textContent = `${b}%`;
    valContrast.textContent = `${c}%`;
    valSaturation.textContent = `${s}%`;
    lightboxImg.style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
    const transformStr = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    lightboxImg.style.transform = transformStr;
    lightboxImgOriginal.style.transform = transformStr;
    zoomReadout.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function resetZoomAndPan() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applyImageTransformAndGrade();
  }

  function resetGrades() {
    gradeBrightness.value = 100;
    gradeContrast.value = 100;
    gradeSaturation.value = 100;
    applyImageTransformAndGrade();
  }

  function extractColorPalette(imgEl) {
    paletteRow.innerHTML = '';
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 48;
      canvas.height = 48;
      ctx.drawImage(imgEl, 0, 0, 48, 48);
      const { data } = ctx.getImageData(0, 0, 48, 48);

      const buckets = new Map();
      for (let i = 0; i < data.length; i += 16) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const hex = '#' + [r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('').toUpperCase();
        buckets.set(hex, (buckets.get(hex) || 0) + 1);
      }

      const topColors = [...buckets.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([hex]) => hex);

      topColors.forEach((hex) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn';
        btn.innerHTML = `<span class="swatch-dot" style="background:${hex}"></span><span>${hex}</span>`;
        btn.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(hex); } catch (_) {}
          toast(`Copied ${hex}`);
        });
        paletteRow.appendChild(btn);
      });
    } catch (_) {
      paletteRow.innerHTML = '<span class="hint-text">Palette unavailable</span>';
    }
  }

  function updateInspectorLikeUI(item) {
    const isLiked = likedIds.has(item.id);
    inspectorLikesCount.textContent = String((item.likes || 0) + (isLiked ? 1 : 0));
    inspectorLikeBtn.innerHTML = `${isLiked ? '♥ Liked' : '♡ Like'} (<span id="inspectorLikesCount">${(item.likes || 0) + (isLiked ? 1 : 0)}</span>)`;
  }

  function renderFilmstrip(filtered) {
    filmstrip.innerHTML = '';
    filtered.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filmstrip-thumb ${idx === state.activeIdx ? 'is-active' : ''}`;
      btn.innerHTML = `<img src="${item.src}" alt="${item.title}" />`;
      btn.addEventListener('click', () => openLightbox(idx));
      filmstrip.appendChild(btn);
    });
  }

  function openLightbox(idx) {
    const filtered = getFilteredItems();
    if (!filtered.length) return;
    state.activeIdx = (idx + filtered.length) % filtered.length;
    const item = filtered[state.activeIdx];

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    lightboxImg.onload = () => extractColorPalette(lightboxImg);
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxImgOriginal.src = item.src;

    inspectorTitle.textContent = item.title;
    inspectorCategory.textContent = item.category;
    inspectorDesc.textContent = item.description || '';
    specCamera.textContent = item.camera || '—';
    specClient.textContent = item.client || 'Personal';
    specResolution.textContent = item.resolution || 'HD';
    specYear.textContent = item.year || '2026';
    updateInspectorLikeUI(item);
    resetZoomAndPan();
    renderFilmstrip(filtered);

    const url = new URL(window.location.href);
    url.searchParams.set('img', item.id);
    window.history.replaceState({}, '', url);
  }

  function closeLightbox() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    stopSlideshow();
    const url = new URL(window.location.href);
    url.searchParams.delete('img');
    window.history.replaceState({}, '', url);
  }

  function stopSlideshow() {
    if (state.slideshowTimer) {
      clearInterval(state.slideshowTimer);
      state.slideshowTimer = null;
      slideshowBtn.textContent = '▶ Slideshow';
      slideshowBtn.classList.remove('is-active');
    }
  }

  // Event Wiring
  categoriesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    state.category = btn.dataset.category;
    categoriesEl.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('is-active'));
    btn.classList.add('is-active');
    renderGrid();
  });

  document.querySelectorAll('.layout-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.layout = btn.dataset.layout;
      document.querySelectorAll('.layout-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderGrid();
    });
  });

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value;
    renderGrid();
  });

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    renderGrid();
  });

  favoritesFilterBtn.addEventListener('click', () => {
    state.favoritesOnly = !state.favoritesOnly;
    favoritesFilterBtn.classList.toggle('btn-primary', state.favoritesOnly);
    favoritesFilterBtn.classList.toggle('btn-outline', !state.favoritesOnly);
    renderGrid();
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.category = 'All';
    state.search = '';
    state.favoritesOnly = false;
    searchInput.value = '';
    categoriesEl.querySelectorAll('.filter-pill').forEach((p, i) => p.classList.toggle('is-active', i === 0));
    favoritesFilterBtn.classList.remove('btn-primary');
    favoritesFilterBtn.classList.add('btn-outline');
    renderGrid();
  });

  // Lightbox Controls
  closeBtn.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => openLightbox(state.activeIdx - 1));
  nextBtn.addEventListener('click', () => openLightbox(state.activeIdx + 1));

  zoomInBtn.addEventListener('click', () => {
    state.zoom = Math.min(3, +(state.zoom + 0.25).toFixed(2));
    applyImageTransformAndGrade();
  });

  zoomOutBtn.addEventListener('click', () => {
    state.zoom = Math.max(0.75, +(state.zoom - 0.25).toFixed(2));
    applyImageTransformAndGrade();
  });

  zoomResetBtn.addEventListener('click', () => {
    resetZoomAndPan();
    resetGrades();
  });

  // Drag to pan when zoomed
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  mediaWrap.addEventListener('mousedown', (e) => {
    if (state.zoom <= 1) return;
    isDragging = true;
    dragStartX = e.clientX - state.panX;
    dragStartY = e.clientY - state.panY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    state.panX = e.clientX - dragStartX;
    state.panY = e.clientY - dragStartY;
    applyImageTransformAndGrade();
  });
  window.addEventListener('mouseup', () => { isDragging = false; });

  // Before / After Split Compare
  splitCompareBtn.addEventListener('click', () => {
    state.splitMode = !state.splitMode;
    stage.classList.toggle('is-split', state.splitMode);
    splitCompareBtn.classList.toggle('is-active', state.splitMode);
  });

  let draggingSplit = false;
  splitDivider.addEventListener('mousedown', () => { draggingSplit = true; });
  window.addEventListener('mouseup', () => { draggingSplit = false; });
  stage.addEventListener('mousemove', (e) => {
    if (!draggingSplit || !state.splitMode) return;
    const rect = stage.getBoundingClientRect();
    const pct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    splitDivider.style.left = `${pct}%`;
    stageSplitOverlay.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  });

  // Slideshow
  slideshowBtn.addEventListener('click', () => {
    if (state.slideshowTimer) {
      stopSlideshow();
    } else {
      slideshowBtn.textContent = '❚❚ Pause';
      slideshowBtn.classList.add('is-active');
      state.slideshowTimer = setInterval(() => openLightbox(state.activeIdx + 1), 3000);
    }
  });

  // Grade sliders
  [gradeBrightness, gradeContrast, gradeSaturation].forEach((input) => {
    input.addEventListener('input', applyImageTransformAndGrade);
  });
  gradeResetBtn.addEventListener('click', resetGrades);

  inspectorLikeBtn.addEventListener('click', () => {
    const current = getFilteredItems()[state.activeIdx];
    if (current) toggleLike(current.id);
  });

  inspectorCopyLinkBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(window.location.href); } catch (_) {}
    toast('Image link copied!');
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') openLightbox(state.activeIdx + 1);
    if (e.key === 'ArrowLeft') openLightbox(state.activeIdx - 1);
    if (e.key === ' ') { e.preventDefault(); slideshowBtn.click(); }
  });

  // Init
  updateFavoritesCounter();
  renderGrid();

  // Deep link support (?img=id)
  const initialImgId = new URLSearchParams(window.location.search).get('img');
  if (initialImgId) {
    const idx = getFilteredItems().findIndex((item) => item.id === initialImgId);
    if (idx >= 0) openLightbox(idx);
  }
})();
