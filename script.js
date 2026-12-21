/* ==========================================================================
   Agape LLC — Scripts
   ==========================================================================

   TABLE OF CONTENTS
   01. Mobile menu
   02. Hide nav on scroll
   03. Highlight current section in the nav
   04. Contact form
   05. Scroll animations
   06. Init
   ========================================================================== */

const nav = document.getElementById('nav');
const navShell = document.getElementById('navShell');
const menuBtn = nav.querySelector('.menu-btn');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ==========================================================================
   01. Mobile menu
   ========================================================================== */

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
}

menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

// Close the menu after picking a link
nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});


/* ==========================================================================
   02. Hide nav on scroll (shows again when scrolling up)
   ========================================================================== */

let lastY = 0;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const scrollingDown = y > lastY && y > 200;
  navShell.classList.toggle('hide', scrollingDown && !nav.classList.contains('open'));
  lastY = y;
}, { passive: true });


/* ==========================================================================
   03. Highlight current section in the nav
   ========================================================================== */

function setupActiveLinks() {
  // Only in-page links (#section); links to other pages are skipped
  const links = [...nav.querySelectorAll('a.link[href^="#"]')];
  const sections = links
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!('IntersectionObserver' in window)) return;

  // A section counts as "current" when it crosses the middle of the screen
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        const match = link.getAttribute('href') === '#' + entry.target.id;
        if (match) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(section => observer.observe(section));
}


/* ==========================================================================
   04. Contact form
   Preview only: not connected to a CRM or inbox yet.
   ========================================================================== */

document.querySelectorAll('form[data-form]').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = form.querySelector('.ok');
    ok.textContent = 'Thank you! This form is in preview and isn’t connected yet. '
      + 'Once it’s linked, your quote request will go straight to our team.';
    ok.classList.add('show');
  });
});


/* ==========================================================================
   05. Scroll animations
   Elements fade up as they enter the screen; items in grids appear one
   after another. Styles live in styles.css (section 14).
   ========================================================================== */

// Single blocks that fade up on their own
const REVEAL_SINGLE = [
  '.form',
  '.contact-card',
];

// Containers whose children fade up one after another
const REVEAL_GROUPS = [
  '.hero-copy',
  '.split',
  '.center',
  '.catalog',
  '.bento',
  '.features',
  '.steps',
  '.foot',
];

const STAGGER_MS = 90;      // delay between items in a group
const STAGGER_MAX_MS = 540; // cap so long lists don't wait too long

function setupReveal() {
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('js-reveal');

  // Tag grouped children with a staggered delay
  REVEAL_GROUPS.forEach(selector => {
    document.querySelectorAll(selector).forEach(group => {
      [...group.children].forEach((child, i) => {
        if (child.closest('.reveal')) return; // already animated by a parent
        child.classList.add('reveal');
        child.style.setProperty('--reveal-delay', Math.min(i * STAGGER_MS, STAGGER_MAX_MS) + 'ms');
      });
    });
  });

  // Tag single blocks (skip any already inside an animated parent)
  document.querySelectorAll(REVEAL_SINGLE.join(',')).forEach(el => {
    if (!el.closest('.reveal')) el.classList.add('reveal');
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target); // animate once
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Hero background parallax: drifts at 30% of scroll speed
function setupParallax() {
  const hero = document.querySelector('.hero-frame');
  if (reducedMotion || !hero) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      // Stop moving once the hero is off screen (clamped so fast scrolls still land)
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      hero.style.setProperty('--parallax', (y * 0.3).toFixed(1) + 'px');
      ticking = false;
    });
  }, { passive: true });
}


/* ==========================================================================
   06. Init
   ========================================================================== */

setupActiveLinks();
setupReveal();
setupParallax();
