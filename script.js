/* =========================================================
   Taskflow — Landing Page Script
   Features: Tabs (keyboard), Carousel, Form Validation, Leads
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initTabs();
  initCarousel();
  initForm();
});

/* ======================== MOBILE NAV ====================== */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  // Close on link click
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    });
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
      toggle.focus();
    }
  });
}

/* ======================== TABS ============================ */
function initTabs() {
  const tabList = document.getElementById('tab-list');
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));

  function activateTab(tab) {
    tabs.forEach((t, i) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.setAttribute('tabindex', selected ? '0' : '-1');
      t.classList.toggle('active', selected);
      if (selected) {
        panels[i].removeAttribute('hidden');
        panels[i].classList.add('active');
      } else {
        panels[i].setAttribute('hidden', '');
        panels[i].classList.remove('active');
      }
    });
    tab.focus();
  }

  tabList.addEventListener('click', e => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) activateTab(tab);
  });

  // Arrow key navigation per WAI-ARIA tabs pattern
  tabList.addEventListener('keydown', e => {
    const idx = tabs.indexOf(e.target);
    if (idx === -1) return;

    let newIdx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      newIdx = (idx + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      newIdx = (idx - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      newIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      newIdx = tabs.length - 1;
    }

    if (newIdx !== undefined) activateTab(tabs[newIdx]);
  });
}

/* ======================== CAROUSEL ======================== */
function initCarousel() {
  const track = document.getElementById('carousel-track');
  const dotsContainer = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  let testimonials = [];
  let current = 0;

  fetch('feedback.json')
    .then(r => r.json())
    .then(data => {
      testimonials = data;
      render();
    })
    .catch(() => {
      track.innerHTML = '<p style="padding:2rem;text-align:center;color:var(--text-muted)">Não foi possível carregar os depoimentos.</p>';
    });

  function render() {
    // Build cards
    track.innerHTML = testimonials.map(t => `
      <article class="testimonial-card">
        <div class="testimonial-header">
          <div class="testimonial-avatar">${t.initials}</div>
          <div class="testimonial-meta">
            <div class="testimonial-name">${t.name}</div>
            <div class="testimonial-role">${t.role} · ${t.company}</div>
          </div>
        </div>
        <p class="testimonial-text">"${t.text}"</p>
        <div class="testimonial-stars" aria-label="${t.rating} de 5 estrelas">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
      </article>
    `).join('');

    // Build dots
    dotsContainer.innerHTML = testimonials.map((_, i) =>
      `<button class="carousel-dot${i === 0 ? ' active' : ''}" aria-label="Ir para depoimento ${i + 1}" data-index="${i}"></button>`
    ).join('');

    dotsContainer.addEventListener('click', e => {
      const dot = e.target.closest('.carousel-dot');
      if (dot) goTo(Number(dot.dataset.index));
    });

    goTo(0);
  }

  function goTo(index) {
    current = ((index % testimonials.length) + testimonials.length) % testimonials.length;
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update dots
    dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Keyboard on buttons
  prevBtn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(current - 1); } });
  nextBtn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(current + 1); } });
}

/* ======================== FORM VALIDATION ================= */
function initForm() {
  const form = document.getElementById('demo-form');
  const fields = {
    nome:     { el: document.getElementById('field-nome'),     error: document.getElementById('error-nome') },
    email:    { el: document.getElementById('field-email'),    error: document.getElementById('error-email') },
    telefone: { el: document.getElementById('field-telefone'), error: document.getElementById('error-telefone') },
    cpf:      { el: document.getElementById('field-cpf'),      error: document.getElementById('error-cpf') },
    empresa:  { el: document.getElementById('field-empresa'),  error: document.getElementById('error-empresa') },
    mensagem: { el: document.getElementById('field-mensagem'), error: document.getElementById('error-mensagem') },
  };

  // CPF mask (auto-format as user types)
  fields.cpf.el.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 9) v = v.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
    else if (v.length > 6) v = v.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    else if (v.length > 3) v = v.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    e.target.value = v;
  });

  // Phone mask
  fields.telefone.el.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) v = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    else if (v.length > 2) v = v.replace(/(\d{2})(\d{0,5})/, '($1) $2');
    e.target.value = v;
  });

  // Real-time validation on blur
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('blur', () => validateField(key, fields));
  });

  // Submit
  form.addEventListener('submit', e => {
    e.preventDefault();

    let valid = true;
    Object.keys(fields).forEach(key => {
      if (!validateField(key, fields)) valid = false;
    });

    if (!valid) {
      // Focus first invalid field
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Build lead
    const lead = {
      id: Date.now(),
      nome: fields.nome.el.value.trim(),
      email: fields.email.el.value.trim(),
      telefone: fields.telefone.el.value.trim(),
      cpf: fields.cpf.el.value.trim(),
      empresa: fields.empresa.el.value.trim(),
      mensagem: fields.mensagem.el.value.trim(),
      data: new Date().toISOString(),
    };

    // Save to localStorage
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    leads.push(lead);
    localStorage.setItem('leads', JSON.stringify(leads));

    form.reset();
    clearErrors(fields);
    showToast('Solicitação enviada com sucesso! Entraremos em contato em breve.');
  });
}

/* ---- Field validators ---- */
function validateField(key, fields) {
  const { el, error } = fields[key];
  const value = el.value.trim();
  let msg = '';

  switch (key) {
    case 'nome':
      if (!value) msg = 'Por favor, informe seu nome.';
      else if (value.length < 3) msg = 'O nome deve ter pelo menos 3 caracteres.';
      break;

    case 'email':
      if (!value) msg = 'Por favor, informe seu e-mail.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) msg = 'Informe um e-mail válido (ex: voce@empresa.com).';
      break;

    case 'telefone':
      // optional, but if filled must be valid
      if (value && value.replace(/\D/g, '').length < 10) msg = 'Informe um telefone válido com DDD.';
      break;

    case 'cpf':
      if (!value) msg = 'Por favor, informe seu CPF.';
      else if (!validarCPF(value)) msg = 'CPF inválido. Verifique os dígitos.';
      break;

    case 'empresa':
      if (!value) msg = 'Por favor, informe o nome da empresa.';
      break;

    case 'mensagem':
      // optional — no validation
      break;
  }

  setFieldError(el, error, msg);
  return !msg;
}

function setFieldError(el, errorEl, msg) {
  if (msg) {
    el.setAttribute('aria-invalid', 'true');
    errorEl.textContent = msg;
  } else {
    el.removeAttribute('aria-invalid');
    errorEl.textContent = '';
  }
}

function clearErrors(fields) {
  Object.values(fields).forEach(({ el, error }) => setFieldError(el, error, ''));
}

/* ---- CPF Validation (Brazilian algorithm) ---- */
function validarCPF(cpf) {
  cpf = cpf.replace(/\D/g, '');
  if (cpf.length !== 11) return false;
  // Reject known invalid sequences
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  // Check-digit algorithm
  for (let t = 9; t < 11; t++) {
    let sum = 0;
    for (let i = 0; i < t; i++) {
      sum += parseInt(cpf.charAt(i)) * ((t + 1) - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10) remainder = 0;
    if (remainder !== parseInt(cpf.charAt(t))) return false;
  }
  return true;
}

/* ---- Toast ---- */
function showToast(message) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-message');
  msgEl.textContent = message;
  toast.hidden = false;

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => { toast.hidden = true; }, 400);
  }, 4000);
}
