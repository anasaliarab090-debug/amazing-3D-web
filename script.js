(() => {
  const FRAME_COUNT = 240;
  const FRAME_DIR = 'IMG_5746_frames_30fps';

  const canvas = document.getElementById('scroll-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;

  const frames = new Array(FRAME_COUNT);
  let currentFrameIndex = 0;
  let targetFrameIndex = 0;
  let rafScheduled = false;

  function framePath(index) {
    const num = String(index + 1).padStart(6, '0');
    return `${FRAME_DIR}/frame_${num}.jpg`;
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(currentFrameIndex);
  }

  function drawCoverImage(img) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = vw / vh;

    let drawWidth;
    let drawHeight;
    let offsetX;
    let offsetY;

    if (viewRatio > imgRatio) {
      drawWidth = vw;
      drawHeight = vw / imgRatio;
      offsetX = 0;
      offsetY = (vh - drawHeight) / 2;
    } else {
      drawHeight = vh;
      drawWidth = vh * imgRatio;
      offsetX = (vw - drawWidth) / 2;
      offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  function findNearestLoadedFrame(index) {
    if (frames[index] && frames[index].complete && frames[index].naturalWidth > 0) {
      return frames[index];
    }
    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const prev = index - offset;
      if (prev >= 0 && frames[prev] && frames[prev].complete && frames[prev].naturalWidth > 0) {
        return frames[prev];
      }
      const next = index + offset;
      if (next < FRAME_COUNT && frames[next] && frames[next].complete && frames[next].naturalWidth > 0) {
        return frames[next];
      }
    }
    return null;
  }

  function drawFrame(index) {
    if (!ctx) return;
    const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
    const img = findNearestLoadedFrame(clamped);
    if (img) {
      drawCoverImage(img);
    }
  }

  function updateTargetFromScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) {
      targetFrameIndex = 0;
      return;
    }
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    targetFrameIndex = Math.round(progress * (FRAME_COUNT - 1));
  }

  function renderOnScroll() {
    rafScheduled = false;
    updateTargetFromScroll();
    if (targetFrameIndex !== currentFrameIndex) {
      currentFrameIndex = targetFrameIndex;
      drawFrame(currentFrameIndex);
    }
  }

  function onScroll() {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(renderOnScroll);
    }
  }

  function preloadFrames() {
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = framePath(i);
      if (i === 0) {
        img.onload = () => {
          drawFrame(currentFrameIndex);
        };
      }
      frames[i] = img;
    }
  }

  /* Inject shared Search & Menu overlays so every page has working header buttons */
  function setupGlobalOverlays() {
    const searchBtn = document.querySelector('[data-action="open-search"]');
    const menuBtn = document.querySelector('[data-action="open-menu"]');
    if (!searchBtn && !menuBtn) return;

    const searchMarkup = `
      <div class="overlay-backdrop" id="search-overlay" aria-hidden="true">
        <div class="overlay-panel" role="dialog" aria-modal="true" aria-label="Search Solvora">
          <div class="overlay-header">
            <h2 class="overlay-title">Search Solvora</h2>
            <button type="button" class="icon-btn" data-close-overlay aria-label="Close Search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M6 6L18 18" />
                <path d="M18 6L6 18" />
              </svg>
            </button>
          </div>
          <input type="search" id="global-search-input" class="form-input" placeholder="Search pages, templates, pricing, contact..." />
          <div class="overlay-list" id="global-search-results">
            <a href="index.html" class="overlay-item" data-keywords="home hero overview solvora"><span>Home</span><span class="overlay-item-meta">Overview</span></a>
            <a href="solutions.html" class="overlay-item" data-keywords="solutions build workflows spatial tools"><span>Solutions</span><span class="overlay-item-meta">Tools &amp; Workflows</span></a>
            <a href="showcase.html" class="overlay-item" data-keywords="showcase templates architecture 3d gallery"><span>Showcase</span><span class="overlay-item-meta">Templates &amp; Spaces</span></a>
            <a href="pricing.html" class="overlay-item" data-keywords="pricing plans starter pro enterprise billing"><span>Pricing</span><span class="overlay-item-meta">Plans &amp; Tiers</span></a>
            <a href="contact.html" class="overlay-item" data-keywords="contact support sales studio message"><span>Contact</span><span class="overlay-item-meta">Get in Touch</span></a>
          </div>
        </div>
      </div>
    `;

    const menuMarkup = `
      <div class="overlay-backdrop" id="menu-overlay" aria-hidden="true">
        <div class="overlay-panel" role="dialog" aria-modal="true" aria-label="Navigation Menu">
          <div class="overlay-header">
            <h2 class="overlay-title">Navigation</h2>
            <button type="button" class="icon-btn" data-close-overlay aria-label="Close Menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M6 6L18 18" />
                <path d="M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div class="overlay-list">
            <a href="index.html" class="overlay-item"><span>Home</span><span class="overlay-item-meta">01</span></a>
            <a href="solutions.html" class="overlay-item"><span>Solutions</span><span class="overlay-item-meta">02</span></a>
            <a href="showcase.html" class="overlay-item"><span>Showcase</span><span class="overlay-item-meta">03</span></a>
            <a href="pricing.html" class="overlay-item"><span>Pricing</span><span class="overlay-item-meta">04</span></a>
            <a href="contact.html" class="overlay-item"><span>Contact</span><span class="overlay-item-meta">05</span></a>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', searchMarkup + menuMarkup);

    const searchOverlay = document.getElementById('search-overlay');
    const menuOverlay = document.getElementById('menu-overlay');
    const searchInput = document.getElementById('global-search-input');
    const searchItems = Array.from(document.querySelectorAll('#global-search-results .overlay-item'));

    function closeAll() {
      searchOverlay.classList.remove('open');
      menuOverlay.classList.remove('open');
      searchOverlay.setAttribute('aria-hidden', 'true');
      menuOverlay.setAttribute('aria-hidden', 'true');
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        closeAll();
        searchOverlay.classList.add('open');
        searchOverlay.setAttribute('aria-hidden', 'false');
        setTimeout(() => searchInput && searchInput.focus(), 50);
      });
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        closeAll();
        menuOverlay.classList.add('open');
        menuOverlay.setAttribute('aria-hidden', 'false');
      });
    }

    document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
      btn.addEventListener('click', closeAll);
    });

    [searchOverlay, menuOverlay].forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeAll();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        searchItems.forEach((item) => {
          const text = (item.textContent + ' ' + (item.dataset.keywords || '')).toLowerCase();
          item.style.display = !q || text.includes(q) ? 'flex' : 'none';
        });
      });
    }
  }

  /* Showcase Category Filter */
  function setupShowcaseFilter() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
    const items = Array.from(document.querySelectorAll('.showcase-item[data-category]'));
    if (filterButtons.length === 0 || items.length === 0) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
        items.forEach((item) => {
          const match = filter === 'all' || item.dataset.category === filter;
          item.style.display = match ? 'flex' : 'none';
        });
      });
    });
  }

  /* Pricing Billing Toggle */
  function setupPricingToggle() {
    const billingBtns = Array.from(document.querySelectorAll('.filter-btn[data-billing]'));
    const prices = Array.from(document.querySelectorAll('.price-value[data-monthly]'));
    if (billingBtns.length === 0 || prices.length === 0) return;

    billingBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.billing;
        billingBtns.forEach((b) => b.classList.toggle('active', b === btn));
        prices.forEach((el) => {
          el.textContent = mode === 'annual' ? el.dataset.annual : el.dataset.monthly;
        });
      });
    });
  }

  /* Contact Form */
  function setupContactForm() {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('contact-status');
    if (!form || !status) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#contact-name')?.value.trim();
      const email = form.querySelector('#contact-email')?.value.trim();
      const message = form.querySelector('#contact-message')?.value.trim();

      if (!name || !email || !message) {
        status.textContent = 'Please complete all required fields.';
        return;
      }

      status.textContent = `Thank you, ${name}. Your message has been received by the Solvora team.`;
      form.reset();
    });
  }

  if (canvas && ctx) {
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    preloadFrames();
    resizeCanvas();
    updateTargetFromScroll();
    currentFrameIndex = targetFrameIndex;
    drawFrame(currentFrameIndex);
  }

  setupGlobalOverlays();
  setupShowcaseFilter();
  setupPricingToggle();
  setupContactForm();
})();
