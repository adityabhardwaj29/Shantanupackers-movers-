/**
 * =========================================================================
 * SHANTANU PACKERS AND MOVERS — CORE APPLICATION JAVASCRIPT
 * Pure Vanilla JavaScript — High Performance, Zero Framework Overhead
 * =========================================================================
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    clearLegacyServiceWorkers();
    initLucideIcons();
    initMobileDrawer();
    initNavDropdowns();
    initFaqAccordion();
    initServiceTabs();
    initHeroQuickForm();
    initContactPageForm();
    initScrollReveal();
  });

  // =========================================================================
  // 0. CLEAR LEGACY SERVICE WORKERS / STALE WORKBOX
  // =========================================================================
  function clearLegacyServiceWorkers() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(function (registrations) {
        for (var i = 0; i < registrations.length; i++) {
          registrations[i].unregister();
        }
      }).catch(function () {});
    }
  }

  // =========================================================================
  // 1. LUCIDE ICONS INITIALIZATION
  // =========================================================================
  function initLucideIcons() {
    if (typeof window.lucide !== 'undefined' && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // =========================================================================
  // 2. MOBILE NAVIGATION DRAWER
  // =========================================================================
  function initMobileDrawer() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('drawer-close-btn');
    const backdrop = document.getElementById('drawer-backdrop');

    if (!drawer) return;

    function openDrawer() {
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
      drawer.classList.remove('open');
      document.body.style.overflow = '';
      if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', 'false');
    }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    drawer.querySelectorAll('.drawer-link').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  // =========================================================================
  // 2B. ACCESSIBLE NAV DROPDOWN (Click + Escape)
  // =========================================================================
  function initNavDropdowns() {
    const dropdowns = document.querySelectorAll('.nav-dropdown');
    if (!dropdowns.length) return;

    dropdowns.forEach(function (dd) {
      const trigger = dd.querySelector('a, button');
      if (!trigger) return;

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        const isOpen = dd.classList.contains('open');
        dropdowns.forEach(function (other) { other.classList.remove('open'); });
        if (!isOpen) {
          dd.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        } else {
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
    });

    document.addEventListener('click', function (e) {
      dropdowns.forEach(function (dd) {
        if (!dd.contains(e.target)) {
          dd.classList.remove('open');
          const t = dd.querySelector('a, button');
          if (t) t.setAttribute('aria-expanded', 'false');
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dropdowns.forEach(function (dd) {
          dd.classList.remove('open');
          const t = dd.querySelector('a, button');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
    });
  }

  // =========================================================================
  // 3. FAQ ACCORDION
  // =========================================================================
  function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      const questionBtn = item.querySelector('.faq-question');
      if (!questionBtn) return;
      questionBtn.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');

      questionBtn.addEventListener('click', function () {
        const isActive = item.classList.contains('active');

        // Close all other items
        faqItems.forEach(function (other) {
          other.classList.remove('active');
          const otherBtn = other.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        // Toggle clicked
        if (!isActive) {
          item.classList.add('active');
          questionBtn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // =========================================================================
  // 4. SERVICE CATEGORY TABS
  // =========================================================================
  function initServiceTabs() {
    const tabs = document.querySelectorAll('.service-tab-btn');
    const cards = document.querySelectorAll('.mrl-service-card');
    if (!tabs.length || !cards.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');

        const filter = tab.getAttribute('data-filter') || 'all';

        cards.forEach(function (card) {
          if (filter === 'all') {
            card.style.display = 'flex';
          } else {
            const title = card.querySelector('.srv-title')?.textContent.toLowerCase() || '';
            if (
              (filter === 'household' && title.includes('household')) ||
              (filter === 'office' && title.includes('office')) ||
              (filter === 'vehicle' && (title.includes('car') || title.includes('bike'))) ||
              (filter === 'storage' && (title.includes('warehouse') || title.includes('storage') || title.includes('packing')))
            ) {
              card.style.display = 'flex';
            } else {
              card.style.display = 'none';
            }
          }
        });
      });
    });
  }

  // =========================================================================
  // SHARED INLINE FORM HELPERS
  // =========================================================================
  function clearFormErrors(container) {
    if (!container) return;
    container.querySelectorAll('.field-error').forEach(function (el) { el.remove(); });
    container.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
  }

  function showFieldError(field, message) {
    if (!field) return;
    field.classList.add('is-invalid');
    const err = document.createElement('span');
    err.className = 'field-error';
    err.textContent = message;
    if (field.parentNode) {
      field.parentNode.appendChild(err);
    }
  }

  function isValidPhone(rawPhone) {
    if (window.ShantanuDB && typeof window.ShantanuDB.isValidIndianMobile === 'function') {
      return window.ShantanuDB.isValidIndianMobile(rawPhone);
    }
    let d = String(rawPhone || '').replace(/[^0-9]/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d);
  }

  function normalizePhone(rawPhone) {
    if (window.ShantanuDB && typeof window.ShantanuDB.normalizeIndianPhone === 'function') {
      return window.ShantanuDB.normalizeIndianPhone(rawPhone);
    }
    let d = String(rawPhone || '').replace(/[^0-9]/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return d;
  }

  function escHtml(str) {
    if (window.ShantanuDB && typeof window.ShantanuDB.escapeHtml === 'function') {
      return window.ShantanuDB.escapeHtml(str);
    }
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // =========================================================================
  // 5. HERO INSTANT QUOTE FORM
  // =========================================================================
  function initHeroQuickForm() {
    const form = document.getElementById('hero-normal-quote-form');
    const successEl = document.getElementById('hero-quote-success');
    const errorEl = document.getElementById('hero-quote-error');
    const btnAgain = document.getElementById('btn-hero-quote-again');

    if (!form) return;

    const dateField = document.getElementById('hq-date');
    if (dateField) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const minDate = tomorrow.toISOString().split('T')[0];
      dateField.min = minDate;
      if (!dateField.value) dateField.value = minDate;
    }

    async function handleHeroSubmit(e) {
      if (e) e.preventDefault();
      clearFormErrors(form);
      if (errorEl) errorEl.style.display = 'none';

      const hpField = document.getElementById('hq-hp');
      if (hpField && hpField.value.trim().length > 0) return;

      const nameField = document.getElementById('hq-name');
      const phoneField = document.getElementById('hq-phone');
      const fromField = document.getElementById('hq-from');
      const toField = document.getElementById('hq-to');
      const serviceField = document.getElementById('hq-service');

      const nameVal = nameField ? nameField.value.trim() : '';
      const phoneVal = phoneField ? phoneField.value.trim() : '';
      const fromVal = fromField ? fromField.value.trim() : '';
      const toVal = toField ? toField.value.trim() : '';
      const serviceVal = serviceField ? serviceField.value : 'Household Shifting';
      const dateVal = dateField ? dateField.value : '';

      let hasError = false;
      if (nameVal.length < 2) {
        showFieldError(nameField, 'Enter your full name (min 2 characters).');
        hasError = true;
      }
      if (!isValidPhone(phoneVal)) {
        showFieldError(phoneField, 'Enter a valid 10-digit Indian mobile number.');
        hasError = true;
      }
      if (fromVal.length < 2) {
        showFieldError(fromField, 'Enter pickup area or city.');
        hasError = true;
      }
      if (toVal.length < 2) {
        showFieldError(toField, 'Enter destination area or city.');
        hasError = true;
      }
      if (hasError) return;

      const submitBtn = document.getElementById('hero-quote-submit-btn');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Request...';
      }

      const cleanPhone = normalizePhone(phoneVal);
      const quoteId = window.ShantanuDB
        ? window.ShantanuDB.generateQuoteId()
        : 'STN-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);

      const payload = {
        quote_id: quoteId,
        full_name: nameVal,
        phone: cleanPhone,
        email: null,
        pickup_location: fromVal,
        drop_location: toVal,
        moving_date: dateVal || new Date(Date.now() + 86400000).toISOString().split('T')[0],
        moving_time: 'Morning (7:30 AM - 10:30 AM)',
        service_type: serviceVal || 'Household Shifting',
        vehicle_type: serviceVal || '2 BHK Shifting',
        floor_number: 'Ground Floor',
        lift_available: true,
        packing_required: 'Full Professional 4-Layer Packaging',
        additional_notes: 'Submitted via Hero Instant Quote Form',
        company_hp: ''
      };

      try {
        if (!window.ShantanuDB || typeof window.ShantanuDB.submitQuoteRequest !== 'function') {
          throw new Error('Quote service is temporarily unavailable. Please call +91 8218059678.');
        }

        const result = await window.ShantanuDB.submitQuoteRequest(payload);
        if (result && result.success) {
          form.style.display = 'none';
          if (errorEl) errorEl.style.display = 'none';
          if (successEl) {
            const idEl = document.getElementById('hero-quote-id-display');
            if (idEl) idEl.textContent = result.quoteId || quoteId;
            successEl.style.display = 'block';
          }
          if (typeof window.lucide !== 'undefined') window.lucide.createIcons();
        } else {
          showHeroError((result && result.message) || 'Could not submit your request. Please retry or call +91 8218059678.');
        }
      } catch (err) {
        showHeroError((err && err.message) || 'Connection error. Please retry or call +91 8218059678.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
          if (typeof window.lucide !== 'undefined') window.lucide.createIcons();
        }
      }
    }

    function showHeroError(msg) {
      if (!errorEl) return;
      errorEl.innerHTML =
        '<div><strong>Submission Error:</strong> ' + escHtml(msg) + '</div>' +
        '<div class="form-alert-actions">' +
        '<button type="button" id="btn-hero-retry" class="btn btn-primary btn-sm">Retry Submission</button>' +
        '<a href="tel:+918218059678" class="btn btn-phone btn-sm">Call +91 8218059678</a>' +
        '</div>';
      errorEl.style.display = 'block';
      const retryBtn = document.getElementById('btn-hero-retry');
      if (retryBtn) retryBtn.addEventListener('click', function () { handleHeroSubmit(); });
    }

    form.addEventListener('submit', handleHeroSubmit);

    if (btnAgain) {
      btnAgain.addEventListener('click', function () {
        if (successEl) successEl.style.display = 'none';
        if (errorEl) errorEl.style.display = 'none';
        form.style.display = 'block';
        form.reset();
        if (dateField) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          dateField.value = tomorrow.toISOString().split('T')[0];
        }
      });
    }
  }

  // =========================================================================
  // 5B. CONTACT PAGE INQUIRY FORM
  // =========================================================================
  function initContactPageForm() {
    const form = document.getElementById('contact-page-form');
    const successEl = document.getElementById('contact-form-success');
    const errorEl = document.getElementById('contact-form-error');
    const btnAgain = document.getElementById('btn-contact-again');

    if (!form) return;

    async function handleContactSubmit(e) {
      if (e) e.preventDefault();
      clearFormErrors(form);
      if (errorEl) errorEl.style.display = 'none';

      const hpField = document.getElementById('contact-hp');
      if (hpField && hpField.value.trim().length > 0) return;

      const nameField = document.getElementById('contact-name');
      const phoneField = document.getElementById('contact-phone');
      const emailField = document.getElementById('contact-email');
      const serviceField = document.getElementById('contact-service');
      const msgField = document.getElementById('contact-message');

      const nameVal = nameField ? nameField.value.trim() : '';
      const phoneVal = phoneField ? phoneField.value.trim() : '';
      const emailVal = emailField ? emailField.value.trim() : '';
      const serviceVal = serviceField ? serviceField.value : 'General Inquiry';
      const msgVal = msgField ? msgField.value.trim() : '';

      let hasError = false;
      if (nameVal.length < 2) {
        showFieldError(nameField, 'Please enter your full name.');
        hasError = true;
      }
      if (!isValidPhone(phoneVal)) {
        showFieldError(phoneField, 'Please enter a valid 10-digit Indian mobile number.');
        hasError = true;
      }
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showFieldError(emailField, 'Please enter a valid email address or leave it blank.');
        hasError = true;
      }
      if (msgVal.length < 5) {
        showFieldError(msgField, 'Please enter a short description of your requirement.');
        hasError = true;
      }
      if (hasError) return;

      const submitBtn = document.getElementById('contact-submit-btn');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Message...';
      }

      const payload = {
        full_name: nameVal,
        phone: normalizePhone(phoneVal),
        email: emailVal || null,
        pickup_location: 'Contact Page Inquiry',
        drop_location: serviceVal || 'General Inquiry',
        moving_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        moving_time: 'Callback Requested',
        service_type: serviceVal || 'General Inquiry',
        vehicle_type: 'Contact Form Inquiry',
        floor_number: 'Not Specified',
        lift_available: false,
        packing_required: 'To be discussed',
        additional_notes: '[Contact Page Inquiry] ' + msgVal,
        company_hp: ''
      };

      try {
        if (!window.ShantanuDB || typeof window.ShantanuDB.submitQuoteRequest !== 'function') {
          throw new Error('Inquiry service unavailable. Please call +91 8218059678.');
        }
        const result = await window.ShantanuDB.submitQuoteRequest(payload);
        if (result && result.success) {
          form.style.display = 'none';
          if (successEl) {
            const refEl = document.getElementById('contact-ref-id');
            if (refEl) refEl.textContent = result.quoteId || '';
            successEl.style.display = 'block';
          }
          if (typeof window.lucide !== 'undefined') window.lucide.createIcons();
        } else {
          showContactError((result && result.message) || 'Could not send your message. Please retry or call +91 8218059678.');
        }
      } catch (err) {
        showContactError((err && err.message) || 'Connection error. Please retry or call +91 8218059678.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
          if (typeof window.lucide !== 'undefined') window.lucide.createIcons();
        }
      }
    }

    function showContactError(msg) {
      if (!errorEl) return;
      errorEl.innerHTML =
        '<div><strong>Unable to Send Message:</strong> ' + escHtml(msg) + '</div>' +
        '<div class="form-alert-actions">' +
        '<button type="button" id="btn-contact-retry" class="btn btn-primary btn-sm">Retry</button>' +
        '<a href="tel:+918218059678" class="btn btn-phone btn-sm">Call +91 8218059678</a>' +
        '</div>';
      errorEl.style.display = 'block';
      const retryBtn = document.getElementById('btn-contact-retry');
      if (retryBtn) retryBtn.addEventListener('click', function () { handleContactSubmit(); });
    }

    form.addEventListener('submit', handleContactSubmit);

    if (btnAgain) {
      btnAgain.addEventListener('click', function () {
        if (successEl) successEl.style.display = 'none';
        if (errorEl) errorEl.style.display = 'none';
        form.style.display = 'block';
        form.reset();
      });
    }
  }

  // =========================================================================
  // 6. SCROLL REVEAL UTILITY
  // =========================================================================
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      reveals.forEach(function (el) { observer.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('visible'); });
    }
  }

})();
