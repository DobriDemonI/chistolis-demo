'use strict';

/* ============================================
   Чистолис: основной скрипт
   · Sticky header shadow
   · Mobile burger nav
   · Scroll reveal animations
   · Before/After image slider
   · Phone mask
   · Form validation + submit
   · Toast notification
   ============================================ */

// ─── DOM refs ────────────────────────────────
const header      = document.querySelector('.header');
const burger      = document.getElementById('burger');
const nav         = document.getElementById('nav');
const form        = document.getElementById('contactForm');
const submitBtn   = document.getElementById('submitBtn');
const toast       = document.getElementById('toast');
const toastText   = document.getElementById('toastText');

// ─── Sticky header ────────────────────────────
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ─── Mobile burger ────────────────────────────
function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
window.matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));

// ─── Scroll reveal (IntersectionObserver) ─────
const revealEls = document.querySelectorAll('.fade-up');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach((el) => observer.observe(el));

// ─── Before / After Slider ────────────────────
// Обычный range: мышь, касание и клавиатура работают без своего кода
const baRange = document.getElementById('baRange');
baRange.addEventListener('input', () => {
  baRange.parentElement.style.setProperty('--pos', baRange.value + '%');
});

// ─── Phone mask ───────────────────────────────
function formatPhone(value) {
  let d = value.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (d && !d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);

  // Разделитель появляется только вместе со следующей цифрой, иначе его нельзя стереть
  let out = d ? '+7' : '';
  if (d.length > 1) out += ' (' + d.slice(1, 4);
  if (d.length > 4) out += ') ' + d.slice(4, 7);
  if (d.length > 7) out += '-' + d.slice(7, 9);
  if (d.length > 9) out += '-' + d.slice(9, 11);
  return out;
}

const phoneInput = document.getElementById('phone');
phoneInput.addEventListener('input', () => { phoneInput.value = formatPhone(phoneInput.value); });

// ─── Form validation ──────────────────────────
const rules = {
  name:  v => (v.trim().length < 2 ? 'Введите имя, минимум 2 символа' : ''),
  phone: v => (v.replace(/\D/g, '').length < 11 ? 'Введите номер полностью' : ''),
};

function validateField(id) {
  const input = document.getElementById(id);
  const message = rules[id](input.value);
  input.classList.toggle('error', !!message);
  input.setAttribute('aria-invalid', String(!!message));
  document.getElementById(id + 'Error').textContent = message;
  return !message;
}

Object.keys(rules).forEach((id) => {
  const input = document.getElementById(id);
  input.addEventListener('blur', () => { if (input.value) validateField(id); });
  input.addEventListener('input', () => { if (input.classList.contains('error')) validateField(id); });
});

// ─── Form submit ──────────────────────────────
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = Object.keys(rules).filter((id) => !validateField(id));
    if (invalid.length) {
      document.getElementById(invalid[0]).focus();
      return;
    }

    // Loading state
    submitBtn.classList.add('btn--loading');
    submitBtn.disabled = true;
    const btnText = submitBtn.querySelector('span');
    btnText.textContent = 'Отправляем...';

    // Демо: запрос не отправляется. На настоящем сайте здесь нужен fetch() и обработка ошибок
    await new Promise((res) => setTimeout(res, 1600));

    // Reset
    submitBtn.classList.remove('btn--loading');
    submitBtn.disabled = false;
    btnText.textContent = 'Отправить заявку';
    form.reset();

    // Show toast
    showToast();
  });
}

// ─── Toast ────────────────────────────────────
function showToast() {
  toastText.textContent = 'Форма заполнена верно! Это демо, заявка не отправлена.';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ─── Anchor nav active highlight ──────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 120) {
      current = sec.getAttribute('id');
    }
  });
  navLinks.forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });
