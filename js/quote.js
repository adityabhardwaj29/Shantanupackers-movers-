/**
 * ============================================================================
 * SHANTANU PACKERS AND MOVERS - QUOTE & BOOKING ENGINE
 * Pure Vanilla JavaScript & Supabase Edge Function Integration
 * ============================================================================
 */

(function () {
  'use strict';

  function initQuotePage() {
    const form = document.getElementById('shantanu-quote-form');
    if (!form) return;

    setupVisualSizeSelectors();
    prefillFromUrl();

    const movingDateInput = document.getElementById('quote-moving-date');
    if (movingDateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const minDate = tomorrow.toISOString().split('T')[0];
      movingDateInput.min = minDate;
      if (!movingDateInput.value) {
        movingDateInput.value = minDate;
      }
    }

    form.addEventListener('submit', handleQuoteSubmit);

    const btnWa = document.getElementById('btn-quote-whatsapp');
    if (btnWa) {
      btnWa.addEventListener('click', handleWhatsAppDirectQuote);
    }

    const btnNewQuote = document.getElementById('btn-new-quote');
    if (btnNewQuote) {
      btnNewQuote.addEventListener('click', function () {
        const successState = document.getElementById('quote-success-state');
        const errorState = document.getElementById('quote-error-state');
        if (successState) successState.style.display = 'none';
        if (errorState) errorState.style.display = 'none';
        form.style.display = 'block';
        form.reset();
        if (movingDateInput) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          movingDateInput.value = tomorrow.toISOString().split('T')[0];
        }
        if (window.lucide) window.lucide.createIcons();
      });
    }

    const btnScrollTop = document.getElementById('btn-scroll-top-form');
    if (btnScrollTop) {
      btnScrollTop.addEventListener('click', function () {
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function setupVisualSizeSelectors() {
    const cards = document.querySelectorAll('.visual-size-card');
    const hiddenInput = document.getElementById('quote-vehicle-type');

    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        cards.forEach(function (c) { c.classList.remove('active'); });
        card.classList.add('active');
        const chosenSize = card.getAttribute('data-size');
        if (hiddenInput && chosenSize) {
          hiddenInput.value = chosenSize;
        }
      });
    });
  }

  function prefillFromUrl() {
    const params = new URLSearchParams(window.location.search);

    if (params.get('pickup')) {
      const el = document.getElementById('quote-pickup');
      if (el) el.value = params.get('pickup');
    }
    if (params.get('drop') || params.get('destination')) {
      const el = document.getElementById('quote-drop');
      if (el) el.value = params.get('drop') || params.get('destination');
    }
    if (params.get('service')) {
      const el = document.getElementById('quote-service-type');
      if (el) el.value = params.get('service');
    }
    if (params.get('size')) {
      const sizeVal = params.get('size');
      const hiddenInput = document.getElementById('quote-vehicle-type');
      if (hiddenInput) hiddenInput.value = sizeVal;
      const targetCard = document.querySelector(`.visual-size-card[data-size="${CSS.escape(sizeVal)}"]`);
      if (targetCard) targetCard.click();
    }
    if (params.get('date')) {
      const el = document.getElementById('quote-moving-date');
      if (el) el.value = params.get('date');
    }
  }

  function getFormData() {
    return {
      fullName: document.getElementById('quote-full-name')?.value.trim() || '',
      phone: document.getElementById('quote-phone')?.value.trim() || '',
      email: document.getElementById('quote-email')?.value.trim() || '',
      pickup: document.getElementById('quote-pickup')?.value.trim() || '',
      drop: document.getElementById('quote-drop')?.value.trim() || '',
      movingDate: document.getElementById('quote-moving-date')?.value || '',
      movingTime: document.getElementById('quote-moving-time')?.value || 'Morning (7:30 AM - 10:30 AM)',
      vehicleType: document.getElementById('quote-vehicle-type')?.value || '1 BHK Family Move',
      floorNumber: document.getElementById('quote-floor')?.value || 'Ground Floor',
      liftAvailable: document.getElementById('quote-lift')?.value === 'true',
      serviceType: document.getElementById('quote-service-type')?.value || 'Household Shifting',
      notes: document.getElementById('quote-notes')?.value.trim() || '',
      honeypot: document.getElementById('quote-hp')?.value.trim() || ''
    };
  }

  function isValidPhone(phone) {
    if (window.ShantanuDB && typeof window.ShantanuDB.isValidIndianMobile === 'function') {
      return window.ShantanuDB.isValidIndianMobile(phone);
    }
    let d = String(phone || '').replace(/[^0-9]/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d);
  }

  function normalizePhone(phone) {
    if (window.ShantanuDB && typeof window.ShantanuDB.normalizeIndianPhone === 'function') {
      return window.ShantanuDB.normalizeIndianPhone(phone);
    }
    let d = String(phone || '').replace(/[^0-9]/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    return d;
  }

  function escapeHtml(str) {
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

  function clearErrors() {
    document.querySelectorAll('#shantanu-quote-form .field-error').forEach(function (el) { el.remove(); });
    document.querySelectorAll('#shantanu-quote-form .is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
  }

  function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.add('is-invalid');
    const err = document.createElement('span');
    err.className = 'field-error';
    err.textContent = message;
    if (field.parentNode) field.parentNode.appendChild(err);
  }

  function validateQuoteFormData(data) {
    clearErrors();
    let firstInvalidId = null;

    if (!data.fullName || data.fullName.length < 2) {
      showError('quote-full-name', 'Please enter your full name (minimum 2 characters).');
      firstInvalidId = firstInvalidId || 'quote-full-name';
    }

    if (!isValidPhone(data.phone)) {
      showError('quote-phone', 'Please enter a valid 10-digit Indian mobile number.');
      firstInvalidId = firstInvalidId || 'quote-phone';
    }

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      showError('quote-email', 'Please enter a valid email address or leave this field blank.');
      firstInvalidId = firstInvalidId || 'quote-email';
    }

    if (!data.pickup || data.pickup.length < 2) {
      showError('quote-pickup', 'Please enter your pickup location.');
      firstInvalidId = firstInvalidId || 'quote-pickup';
    }

    if (!data.drop || data.drop.length < 2) {
      showError('quote-drop', 'Please enter your destination location.');
      firstInvalidId = firstInvalidId || 'quote-drop';
    }

    if (!data.movingDate) {
      showError('quote-moving-date', 'Please select your preferred moving date.');
      firstInvalidId = firstInvalidId || 'quote-moving-date';
    }

    if (firstInvalidId) {
      const target = document.getElementById(firstInvalidId);
      if (target) target.focus();
      return false;
    }
    return true;
  }

  function handleWhatsAppDirectQuote(e) {
    if (e) e.preventDefault();
    const data = getFormData();
    if (!validateQuoteFormData(data)) return;

    const text = `Hello Shantanu Packers & Movers, I need a relocation quotation.\n\nName: ${data.fullName}\nMobile: ${data.phone}${data.email ? `\nEmail: ${data.email}` : ''}\nPickup: ${data.pickup}\nDestination: ${data.drop}\nService: ${data.serviceType}\nProperty/Scale: ${data.vehicleType}\nMoving Date: ${data.movingDate}\nTime Slot: ${data.movingTime}\nFloor: ${data.floorNumber}\nLift: ${data.liftAvailable ? 'Yes' : 'No'}${data.notes ? `\nNotes: ${data.notes}` : ''}`;
    const waUrl = `https://wa.me/918218059678?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener');
  }

  function showFormErrorBanner(message) {
    const errorState = document.getElementById('quote-error-state');
    if (!errorState) return;
    errorState.innerHTML =
      `<div><strong>Submission Could Not Be Completed:</strong> ${escapeHtml(message)}</div>` +
      `<div class="form-alert-actions">` +
      `<button type="button" id="btn-quote-retry" class="btn btn-primary btn-sm">Retry Submission</button>` +
      `<a href="tel:+918218059678" class="btn btn-phone btn-sm">Call +91 8218059678</a>` +
      `<a href="https://wa.me/918218059678?text=${encodeURIComponent('Hello Shantanu Packers & Movers, I need a relocation quotation. Please contact me.')}" target="_blank" rel="noopener" class="btn btn-green btn-sm">WhatsApp Us</a>` +
      `</div>`;
    errorState.style.display = 'block';
    errorState.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const retryBtn = document.getElementById('btn-quote-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        handleQuoteSubmit();
      });
    }
  }

  async function handleQuoteSubmit(e) {
    if (e) e.preventDefault();

    const errorState = document.getElementById('quote-error-state');
    if (errorState) errorState.style.display = 'none';

    const data = getFormData();
    if (data.honeypot) return;
    if (!validateQuoteFormData(data)) return;

    const submitBtn = document.getElementById('quote-submit-btn');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Submit Quote Request';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting Quote Request...';
    }

    const quoteId = window.ShantanuDB
      ? window.ShantanuDB.generateQuoteId()
      : `STN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const quotePayload = {
      quote_id: quoteId,
      full_name: data.fullName,
      phone: normalizePhone(data.phone),
      email: data.email || null,
      pickup_location: data.pickup,
      drop_location: data.drop,
      moving_date: data.movingDate,
      moving_time: data.movingTime,
      service_type: data.serviceType,
      vehicle_type: data.vehicleType,
      floor_number: data.floorNumber,
      lift_available: Boolean(data.liftAvailable),
      packing_required: 'Full Professional 4-Layer Packaging',
      additional_notes: data.notes || 'Standard Moving Inventory',
      company_hp: ''
    };

    try {
      if (!window.ShantanuDB || typeof window.ShantanuDB.submitQuoteRequest !== 'function') {
        showFormErrorBanner('Quote submission service is unavailable right now. Please call +91 8218059678.');
        return;
      }

      const result = await window.ShantanuDB.submitQuoteRequest(quotePayload);

      if (result && result.success) {
        quotePayload.quote_id = result.quoteId || quoteId;
        displayQuoteSuccessReceipt(quotePayload);
      } else {
        showFormErrorBanner((result && result.message) || 'Unable to register your quote right now. Please retry or call +91 8218059678.');
      }
    } catch (err) {
      console.warn('Unexpected submission error:', err);
      showFormErrorBanner('An unexpected connection error occurred. Please retry or call +91 8218059678.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        if (window.lucide) window.lucide.createIcons();
      }
    }
  }

  function displayQuoteSuccessReceipt(quote) {
    const successState = document.getElementById('quote-success-state');
    const form = document.getElementById('shantanu-quote-form');
    const errorState = document.getElementById('quote-error-state');

    if (errorState) errorState.style.display = 'none';
    if (form) form.style.display = 'none';

    const idEl = document.getElementById('quote-confirmed-id');
    if (idEl) idEl.textContent = quote.quote_id;

    const summaryEl = document.getElementById('quote-confirmed-summary');
    if (summaryEl) {
      summaryEl.innerHTML =
        `<strong>Route:</strong> ${escapeHtml(quote.pickup_location)} &rarr; ${escapeHtml(quote.drop_location)}<br>` +
        `<strong>Service:</strong> ${escapeHtml(quote.service_type)} (${escapeHtml(quote.vehicle_type)})<br>` +
        `<strong>Preferred Date:</strong> ${escapeHtml(quote.moving_date)}`;
    }

    const waFollowUp = document.getElementById('quote-wa-followup');
    if (waFollowUp) {
      const waText = `Hello Shantanu Packers & Movers, I submitted a quote request (Ref: ${quote.quote_id}) from ${quote.pickup_location} to ${quote.drop_location} for ${quote.moving_date}. Please share an estimate.`;
      waFollowUp.href = `https://wa.me/918218059678?text=${encodeURIComponent(waText)}`;
    }

    if (successState) {
      successState.style.display = 'block';
      successState.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.lucide) window.lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuotePage);
  } else {
    initQuotePage();
  }
})();
