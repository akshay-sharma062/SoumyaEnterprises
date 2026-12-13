/* ==========================================================================
   SOUMYA ENTERPRISES — Main Vanilla JavaScript Controller
   Handles: Navigation, Language Switcher, Product Grid, Filters, Modal,
   Contact Form Validation, WhatsApp Integration, GSAP Animations
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeFilter = 'all';
  let activeModalProductId = null;

  /* ------------------------------------------------------------------------
     1. Utility Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLang() {
    return window.SOUMYA_LANG ? window.SOUMYA_LANG.getLang() : 'en';
  }

  function t(key) {
    return window.SOUMYA_LANG ? window.SOUMYA_LANG.t(key) : key;
  }

  /* ------------------------------------------------------------------------
     2. Populate Central Config Contact Links
     ------------------------------------------------------------------------ */
  function bindConfigLinks() {
    const cfg = window.SOUMYA_CONFIG;
    const utils = window.SOUMYA_UTILS;
    if (!cfg || !utils) return;

    const lang = getLang();
    const defaultMsg =
      lang === 'hi' ? cfg.defaultWhatsappMessageHi : cfg.defaultWhatsappMessageEn;

    document.querySelectorAll('[data-config-tel]').forEach((el) => {
      el.setAttribute('href', utils.getTelUrl());
    });

    document.querySelectorAll('[data-config-mailto]').forEach((el) => {
      el.setAttribute('href', utils.getMailtoUrl());
    });

    document.querySelectorAll('[data-config-wa]').forEach((el) => {
      el.setAttribute('href', utils.getWhatsAppUrl(defaultMsg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    const boltMsg =
      lang === 'hi' ? cfg.boltCouplerWhatsappMessageHi : cfg.boltCouplerWhatsappMessageEn;
    document.querySelectorAll('[data-config-wa-bolt]').forEach((el) => {
      el.setAttribute('href', utils.getWhatsAppUrl(boltMsg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    document.querySelectorAll('[data-config-indiamart]').forEach((el) => {
      el.setAttribute('href', cfg.indiamartUrl);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    document.querySelectorAll('[data-config-phone-text]').forEach((el) => {
      el.textContent = cfg.phoneDisplay;
    });

    document.querySelectorAll('[data-config-email-text]').forEach((el) => {
      el.textContent = cfg.email;
    });

    document.querySelectorAll('[data-config-location-text]').forEach((el) => {
      el.textContent = lang === 'hi' ? cfg.locationHi : cfg.locationEn;
    });

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     3. Sticky Navbar & Mobile Menu
     ------------------------------------------------------------------------ */
  function initNavbar() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');

    function updateScroll() {
      if (!header) return;
      if (window.scrollY > 36 || header.classList.contains('solid-nav')) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    if (toggle && mobileNav) {
      const closeMenu = () => {
        toggle.classList.remove('open');
        mobileNav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      };

      toggle.addEventListener('click', () => {
        const isOpen = mobileNav.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });

      mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 920) closeMenu();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
          closeMenu();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Smooth Internal Page Transitions & Anchor Scrolling
     ------------------------------------------------------------------------ */
  function initSmoothLinks() {
    const curtain = document.getElementById('page-transition-overlay');

    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;

      // Ignore external, tel, mailto, whatsapp links
      if (
        href.startsWith('http') ||
        href.startsWith('tel:') ||
        href.startsWith('mailto:') ||
        href.startsWith('javascript:')
      ) {
        return;
      }

      // Same-page smooth scroll for hash links
      if (href.startsWith('#')) {
        link.addEventListener('click', (e) => {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
          }
        });
        return;
      }

      // Smooth fade transition between HTML pages
      if (
        curtain &&
        !prefersReducedMotion &&
        !link.hasAttribute('target') &&
        (href.endsWith('.html') || href.includes('.html#'))
      ) {
        link.addEventListener('click', (e) => {
          // Only intercept normal left click
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          const currentPage = window.location.pathname.split('/').pop() || 'index.html';
          if (href.startsWith(currentPage + '#')) return;

          e.preventDefault();
          curtain.classList.add('active');
          setTimeout(() => {
            window.location.href = href;
          }, 220);
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Language Switcher Events
     ------------------------------------------------------------------------ */
  function initLanguageSwitcher() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang');
        if (window.SOUMYA_LANG) {
          window.SOUMYA_LANG.setLang(nextLang);
        }
      });
    });

    document.addEventListener('soumya:langchange', () => {
      bindConfigLinks();
      renderProductsGrid();
      populateProductSelect();
      if (activeModalProductId) {
        openProductModal(activeModalProductId, true);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Product Rendering, Filtering & Modal
     ------------------------------------------------------------------------ */
  function getProductQuoteMessage(product) {
    const lang = getLang();
    const name = lang === 'hi' ? product.nameHi : product.nameEn;
    if (lang === 'hi') {
      return `नमस्ते सौम्या एंटरप्राइजेज, मुझे "${name}" के बारे में जानकारी और बेस्ट कोटेशन चाहिए। कृपया उत्पाद विवरण साझा करें।`;
    }
    return `Hello Soumya Enterprises, I am interested in "${name}". Please share product details and your best quotation.`;
  }

  function renderProductsGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid || !window.SOUMYA_PRODUCTS) return;

    const lang = getLang();
    const filtered =
      activeFilter === 'all'
        ? window.SOUMYA_PRODUCTS
        : window.SOUMYA_PRODUCTS.filter((p) => p.filterCategory === activeFilter);

    // Update count indicator if present (Products page)
    const countEl = document.getElementById('products-count');
    if (countEl) {
      countEl.textContent = `${t('productsCountPrefix')} ${filtered.length} ${t('productsCountSuffix')}`;
    }

    grid.innerHTML = filtered
      .map((product) => {
        const name = lang === 'hi' ? product.nameHi : product.nameEn;
        const category = lang === 'hi' ? product.categoryHi : product.categoryEn;
        const badge = lang === 'hi' ? product.badgeHi : product.badgeEn;
        const shortDesc = lang === 'hi' ? product.shortDescHi : product.shortDescEn;
        const waUrl = window.SOUMYA_UTILS.getWhatsAppUrl(getProductQuoteMessage(product));

        const flagshipClass = product.featured ? ' is-flagship' : '';
        return `
          <article class="product-card${flagshipClass}" data-product-id="${escapeHtml(product.id)}">
            <div class="product-media">
              <img src="${escapeHtml(product.image)}" alt="${escapeHtml(name)}" loading="lazy" />
              <span class="product-badge">${escapeHtml(badge)}</span>
            </div>
            <div class="product-body">
              <span class="product-category">${escapeHtml(category)}</span>
              <h3 class="product-title">${escapeHtml(name)}</h3>
              <p class="product-desc">${escapeHtml(shortDesc)}</p>
              <div class="product-actions">
                <button type="button" class="btn btn-outline-light js-view-product" data-id="${escapeHtml(product.id)}">
                  ${escapeHtml(t('btnViewDetails'))}
                </button>
                <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                  ${escapeHtml(t('btnGetQuote'))}
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    // Bind View Details click handlers
    grid.querySelectorAll('.js-view-product').forEach((btn) => {
      btn.addEventListener('click', () => {
        openProductModal(btn.getAttribute('data-id'));
      });
    });

    // Subtle card entrance when filtering
    if (window.gsap && !prefersReducedMotion) {
      window.gsap.fromTo(
        grid.querySelectorAll('.product-card'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }

  function initProductFilters() {
    const filterBar = document.getElementById('filter-bar');
    if (!filterBar) return;

    filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBar.querySelectorAll('.filter-btn').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        activeFilter = btn.getAttribute('data-filter') || 'all';
        renderProductsGrid();
      });
    });
  }

  function openProductModal(productId, keepScroll) {
    const modal = document.getElementById('product-modal');
    if (!modal || !window.SOUMYA_PRODUCTS) return;

    const product = window.SOUMYA_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    activeModalProductId = productId;
    const lang = getLang();
    const name = lang === 'hi' ? product.nameHi : product.nameEn;
    const category = lang === 'hi' ? product.categoryHi : product.categoryEn;
    const fullDesc = lang === 'hi' ? product.fullDescHi : product.fullDescEn;

    const imgEl = document.getElementById('modal-img');
    const catEl = document.getElementById('modal-category');
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const specsEl = document.getElementById('modal-specs');
    const waEl = document.getElementById('modal-wa-btn');
    const callEl = document.getElementById('modal-call-btn');

    if (imgEl) {
      imgEl.src = product.image;
      imgEl.alt = name;
    }
    if (catEl) catEl.textContent = category;
    if (titleEl) titleEl.textContent = name;
    if (descEl) descEl.textContent = fullDesc;

    if (specsEl) {
      specsEl.innerHTML = product.specs
        .map((s) => {
          const label = lang === 'hi' ? s.labelHi : s.labelEn;
          const val = lang === 'hi' ? s.valueHi : s.valueEn;
          return `
            <div class="modal-spec-row">
              <span class="modal-spec-label">${escapeHtml(label)}</span>
              <span class="modal-spec-val">${escapeHtml(val)}</span>
            </div>
          `;
        })
        .join('');
    }

    if (waEl && window.SOUMYA_UTILS) {
      waEl.href = window.SOUMYA_UTILS.getWhatsAppUrl(getProductQuoteMessage(product));
    }
    if (callEl && window.SOUMYA_UTILS) {
      callEl.href = window.SOUMYA_UTILS.getTelUrl();
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (!keepScroll) {
      document.body.style.overflow = 'hidden';
      const closeBtn = document.getElementById('modal-close');
      if (closeBtn) closeBtn.focus();
    }
  }

  function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeModalProductId = null;
  }

  function initProductModal() {
    const modal = document.getElementById('product-modal');
    const closeBtn = document.getElementById('modal-close');
    if (!modal) return;

    if (closeBtn) {
      closeBtn.addEventListener('click', closeProductModal);
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProductModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeProductModal();
      }
    });

    // Support direct ?product=<id> query param from footer links
    const params = new URLSearchParams(window.location.search);
    const paramProduct = params.get('product');
    if (paramProduct && window.SOUMYA_PRODUCTS) {
      const exists = window.SOUMYA_PRODUCTS.some((p) => p.id === paramProduct);
      if (exists) {
        setTimeout(() => openProductModal(paramProduct), 180);
      }
    }
  }

  /* ------------------------------------------------------------------------
     7. Contact Form & WhatsApp Enquiry Submission
     ------------------------------------------------------------------------ */
  function populateProductSelect() {
    const select = document.getElementById('enquiry-product');
    if (!select || !window.SOUMYA_PRODUCTS) return;

    const currentVal = select.value;
    const lang = getLang();

    const options = [
      `<option value="">${escapeHtml(t('optSelectProduct'))}</option>`,
      ...window.SOUMYA_PRODUCTS.map((p) => {
        const label = lang === 'hi' ? p.nameHi : p.nameEn;
        return `<option value="${escapeHtml(p.nameEn)}">${escapeHtml(label)}</option>`;
      }),
      `<option value="General Rebar Coupler Enquiry">${escapeHtml(t('optGeneralEnquiry'))}</option>`
    ];

    select.innerHTML = options.join('');
    if (currentVal) select.value = currentVal;
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.toggle('invalid', Boolean(message));
    if (err) err.textContent = message || '';
  }

  function initContactForm() {
    const form = document.getElementById('enquiry-form');
    const feedback = document.getElementById('form-feedback');
    if (!form) return;

    populateProductSelect();

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = (document.getElementById('full-name')?.value || '').trim();
      const company = (document.getElementById('company-name')?.value || '').trim();
      const phone = (document.getElementById('phone-number')?.value || '').trim();
      const email = (document.getElementById('email-address')?.value || '').trim();
      const product = (document.getElementById('enquiry-product')?.value || '').trim();
      const qty = (document.getElementById('quantity-required')?.value || '').trim();
      const message = (document.getElementById('enquiry-message')?.value || '').trim();

      let valid = true;

      if (!fullName) {
        setFieldError('full-name', 'err-full-name', t('errNameRequired'));
        valid = false;
      } else {
        setFieldError('full-name', 'err-full-name', '');
      }

      const digitsOnly = phone.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        setFieldError('phone-number', 'err-phone-number', t('errPhoneRequired'));
        valid = false;
      } else {
        setFieldError('phone-number', 'err-phone-number', '');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (email && !emailRegex.test(email)) {
        setFieldError('email-address', 'err-email-address', t('errEmailInvalid'));
        valid = false;
      } else {
        setFieldError('email-address', 'err-email-address', '');
      }

      if (!product) {
        setFieldError('enquiry-product', 'err-enquiry-product', t('errProductRequired'));
        valid = false;
      } else {
        setFieldError('enquiry-product', 'err-enquiry-product', '');
      }

      if (!message) {
        setFieldError('enquiry-message', 'err-enquiry-message', t('errMessageRequired'));
        valid = false;
      } else {
        setFieldError('enquiry-message', 'err-enquiry-message', '');
      }

      if (!valid) {
        if (feedback) {
          feedback.className = 'form-feedback error show';
          feedback.textContent = t('errFixFields');
        }
        return;
      }

      // Build WhatsApp enquiry message
      const lines = [
        'Hello Soumya Enterprises,',
        '',
        'I would like to submit a product enquiry:',
        `• Name: ${fullName}`,
        company ? `• Company: ${company}` : null,
        `• Phone: ${phone}`,
        email ? `• Email: ${email}` : null,
        `• Product: ${product}`,
        qty ? `• Quantity: ${qty}` : null,
        `• Message: ${message}`
      ].filter((l) => l !== null);

      const waUrl = window.SOUMYA_UTILS.getWhatsAppUrl(lines.join('\n'));

      if (feedback) {
        feedback.className = 'form-feedback success show';
        feedback.textContent = t('msgSuccessWhatsapp');
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    // Clear field error on input
    form.querySelectorAll('.form-control').forEach((input) => {
      input.addEventListener('input', () => {
        input.classList.remove('invalid');
        const errEl = document.getElementById('err-' + input.id);
        if (errEl) errEl.textContent = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. GSAP & ScrollTrigger Animations
     ------------------------------------------------------------------------ */
  function initAnimations() {
    if (!window.gsap || prefersReducedMotion) return;

    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance timeline
    const hero = document.querySelector('.hero');
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero .eyebrow', { opacity: 0, y: 18, duration: 0.65 })
        .from('.hero-headline .line-inner', { y: '105%', duration: 0.85, stagger: 0.14 }, '-=0.35')
        .from('.hero-subheadline', { opacity: 0, y: 20, duration: 0.7 }, '-=0.45')
        .from('.hero-actions .btn', { opacity: 0, y: 16, duration: 0.55, stagger: 0.1 }, '-=0.4')
        .from('.hero-meta-strip', { opacity: 0, y: 20, duration: 0.6 }, '-=0.35');

      // Subtle parallax on hero background
      if (window.ScrollTrigger) {
        gsap.to('.hero-bg-img', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });

        gsap.to('.hero-float-1', {
          y: -48,
          rotation: 24,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }
    }

    // Scroll-triggered section reveals
    if (window.ScrollTrigger) {
      document.querySelectorAll('.reveal-up').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 28,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      document.querySelectorAll('.reveal-img').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true
            }
          }
        );
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Flagship Bolt Coupler Gallery Switcher (Products Page)
     ------------------------------------------------------------------------ */
  function initFlagshipGallery() {
    const mainImg = document.getElementById('flagship-main-img');
    const thumbBtns = document.querySelectorAll('.flagship-thumb-btn');
    if (!mainImg || !thumbBtns.length) return;

    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSrc = btn.getAttribute('data-img');
        const nextAlt = btn.getAttribute('data-alt') || mainImg.alt;
        if (!nextSrc) return;

        thumbBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        mainImg.style.opacity = '0.2';
        setTimeout(() => {
          mainImg.src = nextSrc;
          mainImg.alt = nextAlt;
          mainImg.style.opacity = '1';
        }, 160);
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Initialize Everything on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    bindConfigLinks();
    initNavbar();
    initSmoothLinks();
    initFlagshipGallery();
    initProductFilters();
    initProductModal();
    initContactForm();
    initLanguageSwitcher();

    // Apply persisted language (triggers grid & select render)
    if (window.SOUMYA_LANG) {
      window.SOUMYA_LANG.applyTranslations(window.SOUMYA_LANG.getLang());
    } else {
      renderProductsGrid();
    }

    initAnimations();
  });
})();

