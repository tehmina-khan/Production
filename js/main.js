// Hero Calendar-Flip Words (1.5-second cycle) STARTS HERE
const flipWords = [...document.querySelectorAll('.calendar-flip .flip-word')];
if (flipWords.length > 1) {
  let wordIndex = 0;

  setInterval(() => {
    const currentWord = flipWords[wordIndex];
    const nextIndex = (wordIndex + 1) % flipWords.length;
    const nextWord = flipWords[nextIndex];

    // Flip current word upward out
    currentWord.classList.remove('active');
    currentWord.classList.add('exit');

    // Reset next word to bottom-ready position before flipping in
    nextWord.classList.remove('exit');
    void nextWord.offsetWidth; // force reflow so upward entrance always plays cleanly
    nextWord.classList.add('active');

    // Clean up exit state after transition completes
    setTimeout(() => {
      currentWord.classList.remove('exit');
    }, 600);

    wordIndex = nextIndex;
  }, 1500);
}
// Hero Calendar-Flip Words (1.5-second cycle) ENDS HERE


// Hero 5-Image Slider (Horizontal Sliding Track)
const heroSlider = document.querySelector('.hero-slider');
if (heroSlider) {
  const track = heroSlider.querySelector('.hero-slides');
  const slides = [...heroSlider.querySelectorAll('.hero-slide')];
  const dots = [...heroSlider.querySelectorAll('.hero-dot')];
  const prevBtn = heroSlider.querySelector('.hero-slider-btn.prev');
  const nextBtn = heroSlider.querySelector('.hero-slider-btn.next');
  let slideIdx = 0;
  let slideTimer = null;

  const goToSlide = (index) => {
    slideIdx = (index + slides.length) % slides.length;
    if (track) {
      track.style.transform = `translateX(-${slideIdx * 100}%)`;
    }
    slides.forEach((img, i) => img.classList.toggle('active', i === slideIdx));
    dots.forEach((dot, i) => {
      const isActive = i === slideIdx;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive);
    });
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    slideTimer = setInterval(() => goToSlide(slideIdx + 1), 2500);
  };

  const stopAutoSlide = () => {
    if (slideTimer) clearInterval(slideTimer);
  };

  prevBtn?.addEventListener('click', () => {
    goToSlide(slideIdx - 1);
    startAutoSlide();
  });

  nextBtn?.addEventListener('click', () => {
    goToSlide(slideIdx + 1);
    startAutoSlide();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      startAutoSlide();
    });
  });

  // Pause on hover
  heroSlider.addEventListener('mouseenter', stopAutoSlide);
  heroSlider.addEventListener('mouseleave', startAutoSlide);

  // Touch swipe support on mobile
  let touchStartX = 0;
  heroSlider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    stopAutoSlide();
  }, { passive: true });

  heroSlider.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 40) {
      goToSlide(diff < 0 ? slideIdx + 1 : slideIdx - 1);
    }
    startAutoSlide();
  }, { passive: true });

  startAutoSlide();
}
// HERO SLIDER ENDS HERE

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Header shadow on scroll
const header = document.querySelector('.site-header');
const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
}

// Scroll reveal
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.05 });
const observeReveals = () =>
  document.querySelectorAll('.reveal:not(.in)').forEach(el => revealObserver.observe(el));
observeReveals();

// Count-up numbers
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const raw = el.dataset.count.trim();
    const target = parseFloat(raw);
    const suffix = el.dataset.suffix || raw.replace(/[0-9.]/g, '');
    const start = performance.now();
    const dur = 1400;

    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: 0.1 });

document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

// Services: Pop up 3 cards at a time per row (macOS spring wave)
const serviceCards = [...document.querySelectorAll('#services .service-card')];
if (serviceCards.length) {
  const getCols = () => (window.innerWidth <= 560 ? 1 : window.innerWidth <= 900 ? 2 : 3);

  const syncServiceDelays = () => {
    const cols = getCols();
    serviceCards.forEach((card, i) => {
      card.style.setProperty('--d', `${(i % cols) * 0.09}s`);
    });
  };
  syncServiceDelays();
  window.addEventListener('resize', syncServiceDelays, { passive: true });

  const serviceRowObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const cols = getCols();
      const idx = serviceCards.indexOf(entry.target);
      const rowStart = Math.floor(idx / cols) * cols;

      // Trigger all cards in the same row together
      serviceCards.slice(rowStart, rowStart + cols).forEach(card => {
        card.classList.add('in');
        serviceRowObserver.unobserve(card);
        revealObserver.unobserve(card);
      });
    });
  }, { threshold: 0.18 });

  serviceCards.forEach(card => serviceRowObserver.observe(card));
}

// Social feed (Feedback page)
const feed = document.getElementById('social-feed');
if (feed) {
  // skeleton placeholders while loading
  feed.innerHTML = '<div class="post skeleton"></div>'.repeat(6);

  const render = (posts) => {
    feed.innerHTML = posts.slice(0, 9).map((p, i) => {
      const img = p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url;
      const caption = (p.caption || '').slice(0, 110);
      return `<a class="post reveal" style="--d:${(i % 3) * 0.1}s" href="${p.permalink}" target="_blank" rel="noopener">
        <img src="${img}" alt="${caption.replace(/"/g, '"')}" loading="lazy">
        <span class="cap">${caption}</span></a>`;
    }).join('');
    observeReveals();
  };

  fetch(feed.dataset.endpoint)
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(posts => posts.length ? render(posts) : Promise.reject())
    .catch(() => {
      feed.innerHTML = '<p>Follow us on Instagram to see our latest projects.</p>';
    });
}

// Project Flip Cards (Click / Tap Support)
document.querySelectorAll('.project-flip').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('flipped');
  });
});

// CLIENT FEEDBACK
// Stacked Google Review Cards (< > Navigation)
const reviewCards = [...document.querySelectorAll('.review-card')];
if (reviewCards.length) {
  let current = 0;
  const counterEl = document.getElementById('review-current');
  const prevBtn = document.querySelector('.review-nav.prev');
  const nextBtn = document.querySelector('.review-nav.next');
  const sheet1 = document.querySelector('.sheet-1');
  const sheet2 = document.querySelector('.sheet-2');

  const showReview = (index) => {
    current = (index + reviewCards.length) % reviewCards.length;
    reviewCards.forEach((card, i) => card.classList.toggle('active', i === current));
    if (counterEl) counterEl.textContent = current + 1;

    // Subtle paper-shuffle tilt on background sheets
    const dir = current % 2 === 0 ? 1 : -1;
    if (sheet1) sheet1.style.transform = `translate(${10 * dir}px, 12px) rotate(${-1.2 * dir}deg)`;
    if (sheet2) sheet2.style.transform = `translate(${-6 * dir}px, 22px) rotate(${1.4 * dir}deg)`;
  };

  prevBtn?.addEventListener('click', () => showReview(current - 1));
  nextBtn?.addEventListener('click', () => showReview(current + 1));

  // Keyboard arrow support when focused inside the review section
  document.getElementById('reviews')?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showReview(current - 1);
    if (e.key === 'ArrowRight') showReview(current + 1);
  });
}

// Hide navbar smoothly when footer is in view; bring back when scrolling up
const footerEl = document.querySelector('.site-footer');
if (header && footerEl) {
  const footerNavObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      header.classList.toggle('hidden', entry.isIntersecting);
      if (entry.isIntersecting && links && toggle) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }, { threshold: 0.08 });

  footerNavObserver.observe(footerEl);
}


// =========================================================
// UNIFIED LEAD & BOOKING ENGINE (Sheets + Email + WhatsApp)
// =========================================================
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyBeoFNrnGBU14SBTe_n6GDaJ7HKEuWeEunPCKC-3LN9tIWwFCWn9lnhq4HifehF64/exec';
const WHATSAPP_NUMBER = '971527689121';

// Generate unique UUID per form session to block duplicate submissions
const createSubmissionId = () =>
  (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : 'sub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);

// Send normalized payload to Google Apps Script (text/plain avoids CORS preflight)
async function saveToGoogleBackend(payload) {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
}


// 1. CONTACT PAGE (contact.html -> Cn-00001) &
// 2. BOOK A CALL PAGE (call.html -> Cl-00001)
function initLeadForm({ formId, alertId, formType, buttonIdleText, waSubject }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const alertEl = document.getElementById(alertId);
  const submitBtn = form.querySelector('button[type="submit"]');
  let submissionId = createSubmissionId();
  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (alertEl) {
      alertEl.textContent = '';
      alertEl.style.color = '#b71c1c';
    }

    // Validate required fields
    const requiredFields = [...form.querySelectorAll('[required]')];
    let firstInvalid = null;

    requiredFields.forEach((field) => {
      const empty = !field.value.trim() || field.value.trim() === '+971';
      field.classList.toggle('invalid', empty);
      if (empty && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      if (alertEl) alertEl.textContent = 'Please fill in all required fields before submitting.';
      firstInvalid.focus();
      return;
    }

    // Extract normalized fields regardless of slight HTML attribute differences
    const getVal = (sel) => (form.querySelector(sel)?.value || '').trim();
    const payload = {
      formType,
      submissionId,
      name: getVal('[name="name"], [name="customerName"], #name'),
      phone: getVal('[name="phone"], [name="mobileNumber"], [type="tel"]'),
      email: getVal('[name="email"], [type="email"]'),
      location: getVal('[name="location"]'),
      service: getVal('[name="service"], [name="subject"], select'),
      serviceOption: '',
      propertyType: getVal('[name="propertyType"]'),
      quantity: '',
      preferredDate: getVal('[type="date"]'),
      preferredTime: '',
      message: getVal('[name="message"], [name="notes"], textarea')
    };

    // Lock UI against double-clicks
    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    try {
      const result = await saveToGoogleBackend(payload);
      if (result.status !== 'success' && result.status !== 'duplicate') {
        throw new Error(result.message || 'Submission failed');
      }

      const ref = result.referenceNumber;

      // Build optional WhatsApp message containing the generated Reference Number
      const waLines = [
        `*${waSubject}*`,
        `*Reference No:* ${ref}`,
        '────────────────────',
        payload.name ? `*Name:* ${payload.name}` : null,
        payload.phone ? `*Phone:* ${payload.phone}` : null,
        payload.location ? `*Location:* ${payload.location}` : null,
        payload.service ? `*Service:* ${payload.service}` : null,
        payload.message ? `*Details:* ${payload.message}` : null
      ].filter(Boolean);

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waLines.join('\n'))}`;

      form.reset();
      submissionId = createSubmissionId(); // Fresh token for next submission

      if (alertEl) {
        alertEl.style.color = '#111111';
        alertEl.innerHTML = `
          <div style="margin-top:.75rem;padding:1rem 1.15rem;background:#f7f5ef;border:1.5px solid #ffcb1b;border-radius:14px;">
            <strong>Request Received — Ref: ${ref}</strong><br>
            <span style="font-size:.9rem;color:#444;">Your details have been logged and sent to our Dubai team. Please quote <b>${ref}</b> for faster follow-up.</span><br>
            <a href="${waUrl}" target="_blank" rel="noopener" style="display:inline-block;margin-top:.6rem;font-weight:600;color:#111;border-bottom:2px solid #ffcb1b;">
              Also send via WhatsApp →
            </a>
          </div>
        `;
      }
    } catch (err) {
      if (alertEl) {
        alertEl.style.color = '#b71c1c';
        alertEl.textContent = 'Unable to submit right now. Please check your connection and try again.';
      }
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = buttonIdleText;
      }
    }
  });
}

// Initialize contact.html form
initLeadForm({
  formId: 'contact-form',
  alertId: 'contact-alert',
  formType: 'contact',
  buttonIdleText: 'SUBMIT',
  waSubject: '📩 GENERAL CONTACT INQUIRY — AISTIBAQI'
});

// Initialize call.html form
initLeadForm({
  formId: 'call-form',
  alertId: 'call-alert',
  formType: 'call',
  buttonIdleText: 'Book the call now',
  waSubject: '📞 PRIORITY CALL REQUEST — AISTIBAQI'
});


// 3. SERVICE BOOKING PAGE (book.html -> Live Summary, URL Pre-fill, bk-00001 + WhatsApp)
const bookingForm = document.getElementById('booking-form');
if (bookingForm) {
  const serviceEl = document.getElementById('bk-service');
  const optionEl = document.getElementById('bk-option');
  const qtyEl = document.getElementById('bk-qty');
  const propertyEl = document.getElementById('bk-property');
  const nameEl = document.getElementById('bk-name');
  const phoneEl = document.getElementById('bk-phone');
  const emailEl = document.getElementById('bk-email');
  const locationEl = document.getElementById('bk-location');
  const dateEl = document.getElementById('bk-date');
  const timeEl = document.getElementById('bk-time');
  const notesEl = document.getElementById('bk-notes');
  const agreeEl = document.getElementById('bk-agree');
  const alertEl = document.getElementById('booking-alert');
  const submitBtn = bookingForm.querySelector('button[type="submit"]');

  let bookingSubmissionId = createSubmissionId();
  let isBookingSubmitting = false;

  // Prevent selecting past dates
  if (dateEl) {
    const today = new Date().toISOString().split('T')[0];
    dateEl.setAttribute('min', today);
  }

  // Pre-select service if passed from another page (?service=...)
  const params = new URLSearchParams(window.location.search);
  const preselectedService = params.get('service');
  if (preselectedService && serviceEl) {
    const match = [...serviceEl.options].find(
      opt => opt.value.toLowerCase() === preselectedService.toLowerCase()
    );
    if (match) serviceEl.value = match.value;
  }

  // Live sidebar summary updates
  const syncSummary = () => {
    const sumService = document.getElementById('sum-service');
    const sumProperty = document.getElementById('sum-property');
    const sumLocation = document.getElementById('sum-location');
    const sumSchedule = document.getElementById('sum-schedule');

    if (sumService) sumService.textContent = serviceEl.value || 'Not selected yet';
    if (sumProperty) {
      const qtyText = qtyEl.value.trim() ? ` (${qtyEl.value.trim()})` : '';
      sumProperty.textContent = propertyEl.value ? `${propertyEl.value}${qtyText}` : 'Not selected yet';
    }
    if (sumLocation) sumLocation.textContent = locationEl.value.trim() || '—';
    if (sumSchedule) {
      const parts = [dateEl.value, timeEl.value].filter(Boolean);
      sumSchedule.textContent = parts.length ? parts.join(' · ') : '—';
    }
  };

  bookingForm.addEventListener('input', syncSummary);
  bookingForm.addEventListener('change', syncSummary);
  syncSummary();

  // Validate, save to Google Sheets + Email, then open structured WhatsApp message
  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isBookingSubmitting) return;
    if (alertEl) {
      alertEl.textContent = '';
      alertEl.style.color = '#b71c1c';
    }

    const requiredFields = [serviceEl, propertyEl, nameEl, phoneEl, locationEl, dateEl, timeEl];
    let firstInvalid = null;

    requiredFields.forEach(field => {
      if (!field) return;
      const empty = !field.value.trim() || field.value.trim() === '+971';
      field.classList.toggle('invalid', empty);
      if (empty && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      if (alertEl) alertEl.textContent = 'Please complete all required fields marked with * before continuing.';
      firstInvalid.focus();
      return;
    }

    if (agreeEl && !agreeEl.checked) {
      if (alertEl) alertEl.textContent = 'Please tick the confirmation checkbox to prepare your WhatsApp booking request.';
      agreeEl.focus();
      return;
    }

    const payload = {
      formType: 'book',
      submissionId: bookingSubmissionId,
      name: nameEl.value.trim(),
      phone: phoneEl.value.trim(),
      email: emailEl ? emailEl.value.trim() : '',
      location: locationEl.value.trim(),
      service: serviceEl.value,
      serviceOption: optionEl ? optionEl.value : '',
      propertyType: propertyEl.value,
      quantity: qtyEl ? qtyEl.value.trim() : '',
      preferredDate: dateEl.value,
      preferredTime: timeEl.value,
      message: notesEl ? notesEl.value.trim() : ''
    };

    isBookingSubmitting = true;
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Generating Reference & Preparing WhatsApp...</span>';
    }

    let ref = 'PENDING';
    try {
      const result = await saveToGoogleBackend(payload);
      if (result.referenceNumber) {
        ref = result.referenceNumber;
      }
      bookingSubmissionId = createSubmissionId();
    } catch (err) {
      // Fallback: still allow WhatsApp booking even if network blocks Apps Script
      console.error('Sheet logging error:', err);
    } finally {
      isBookingSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }

    if (alertEl && ref !== 'PENDING') {
      alertEl.style.color = '#111111';
      alertEl.innerHTML = `Booking logged under Reference <b>${ref}</b>. Opening WhatsApp...`;
    }

    const waLines = [
      '*NEW SERVICE BOOKING REQUEST — AISTIBAQI*',
      `*Booking Ref:* ${ref}`,
      '────────────────────',
      `*Service:* ${payload.service}`,
      payload.serviceOption ? `*Service Option:* ${payload.serviceOption}` : null,
      payload.quantity ? `*Quantity / Units:* ${payload.quantity}` : null,
      `*Property Type:* ${payload.propertyType}`,
      `*Customer Name:* ${payload.name}`,
      `*Mobile Number:* ${payload.phone}`,
      payload.email ? `*Email:* ${payload.email}` : null,
      `*Dubai Location:* ${payload.location}`,
      `*Preferred Date:* ${payload.preferredDate}`,
      `*Preferred Time:* ${payload.preferredTime}`,
      payload.message ? `*Additional Notes:* ${payload.message}` : null
    ].filter(Boolean);

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waLines.join('\n'))}`;
    window.open(waUrl, '_blank', 'noopener');
  });
}