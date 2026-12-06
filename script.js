/* Prajwal Nepal - Neumorphic Portfolio */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- Theme (light / dark neumorphism) ---------- */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle ? themeToggle.querySelector('.theme-icon') : null;

function applyTheme(theme){
  root.setAttribute('data-theme', theme);
  if(themeIcon) themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  if(themeToggle){
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
}

(function initTheme(){
  let saved = null;
  try{ saved = localStorage.getItem('theme'); }catch(e){}
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (systemDark ? 'dark' : 'light'));
})();

if(themeToggle){
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try{ localStorage.setItem('theme', next); }catch(e){}
  });
}

/* ---------- Mobile menu ---------- */
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

function setMenu(open){
  navLinks.classList.toggle('active', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuBtn.firstElementChild.textContent = open ? '✕' : '☰';
}

if(menuBtn && navLinks){
  menuBtn.addEventListener('click', () => {
    setMenu(!navLinks.classList.contains('active'));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') setMenu(false);
  });
}

/* ---------- Scroll: header hide, progress bar ---------- */
const header = document.getElementById('siteHeader');
const scrollProgress = document.getElementById('scrollProgress');
let lastScroll = 0;
let ticking = false;

function handleScroll(){
  const current = window.scrollY;

  const menuOpen = navLinks && navLinks.classList.contains('active');
  if(current > lastScroll && current > 200 && !menuOpen){
    header.classList.add('hide');
  }else{
    header.classList.remove('hide');
  }

  if(scrollProgress){
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = (max > 0 ? (current / max) * 100 : 0) + '%';
  }

  lastScroll = current;
  ticking = false;
}

window.addEventListener('scroll', () => {
  if(!ticking){
    ticking = true;
    requestAnimationFrame(handleScroll);
  }
}, { passive:true });
handleScroll();

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll('.reveal-on-scroll');

if('IntersectionObserver' in window){
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        entry.target.addEventListener('transitionend', function clear(e){
          if(e.propertyName === 'opacity'){
            entry.target.style.setProperty('--delay', '0s');
            entry.target.removeEventListener('transitionend', clear);
          }
        });
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold:0.12, rootMargin:'0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));
}else{
  revealEls.forEach(el => el.classList.add('in'));
}

// Stagger items inside grids
document.querySelectorAll('.skills-grid, .interest-grid').forEach(grid => {
  Array.from(grid.children).forEach((child, i) => {
    child.style.setProperty('--delay', `${i * 0.08}s`);
  });
});

// Hero reveal on load
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.reveal-up').forEach(el => {
    requestAnimationFrame(() => el.classList.add('in'));
  });
});

/* ---------- Active nav link while scrolling ---------- */
const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
const sectionMap = navAnchors
  .map(a => ({ a, sec: document.querySelector(a.getAttribute('href')) }))
  .filter(x => x.sec);

if('IntersectionObserver' in window){
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        navAnchors.forEach(a => a.classList.remove('active'));
        const match = sectionMap.find(x => x.sec === entry.target);
        if(match) match.a.classList.add('active');
      }
    });
  }, { rootMargin:'-45% 0px -50% 0px', threshold:0 });

  sectionMap.forEach(x => spy.observe(x.sec));
}

/* ---------- Project filter ---------- */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;

    filterBtns.forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });

    projectCards.forEach(card => {
      const show = f === 'all' || card.dataset.category === f;
      card.hidden = !show;
      if(show) card.classList.add('in');
    });
  });
});

/* ---------- Typing terminal ---------- */
const typedLine = document.getElementById('typedLine');
const lines = [
  'whoami',
  'status: building secure, scalable systems',
  'interests: cybersecurity, UI/UX, mobile design'
];

let lineIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop(){
  const current = lines[lineIndex];

  if(!deleting){
    charIndex++;
    typedLine.textContent = current.slice(0, charIndex);

    if(charIndex === current.length){
      deleting = true;
      setTimeout(typeLoop, 1600);
      return;
    }
  }else{
    charIndex--;
    typedLine.textContent = current.slice(0, charIndex);

    if(charIndex === 0){
      deleting = false;
      lineIndex = (lineIndex + 1) % lines.length;
    }
  }

  setTimeout(typeLoop, deleting ? 30 : 55);
}

if(typedLine){
  if(prefersReducedMotion){
    typedLine.textContent = lines[1];
  }else{
    setTimeout(typeLoop, 600);
  }
}

/* ---------- Ripple on buttons ---------- */
function addRipple(el){
  el.addEventListener('click', (e) => {
    if(prefersReducedMotion) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    el.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
}

document.querySelectorAll('.btn, form button').forEach(addRipple);

/* ---------- Contact form ----------
   This is a static site with no backend, so the form opens the visitor's
   email app with the message pre-filled and addressed to you. */
const form = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');

if(form){
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('#cName').value.trim();
    const email = form.querySelector('#cEmail').value.trim();
    const message = form.querySelector('#cMessage').value.trim();

    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n- ${name} (${email})`);
    window.location.href = `mailto:prazolnepal8@gmail.com?subject=${subject}&body=${body}`;

    const btn = form.querySelector('button[type="submit"]');
    const btnText = btn.querySelector('span');
    const original = btnText.textContent;

    btn.classList.add('sent');
    btnText.textContent = 'Opening your email app ✓';
    btn.disabled = true;
    if(formNote) formNote.textContent = 'If nothing opened, email me directly at prazolnepal8@gmail.com';

    setTimeout(() => {
      btn.classList.remove('sent');
      btnText.textContent = original;
      btn.disabled = false;
      form.reset();
    }, 3000);
  });
}
