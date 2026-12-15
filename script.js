// Words the typing effect cycles through under my name
const ROLES = ['BSCS Student', 'Python Programmer', 'Web Developer', 'Game Developer', 'Lifelong Learner'];

// Shortcuts: $ finds one element, $$ finds all matching elements as an array
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// True when the visitor asked their device for less animation
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== Toast: small pop-up message (not used right now, kept for future messages) =====
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ===== Tabs =====
const tabs = $$('.tab');
const panels = $$('.panel');
const ids = tabs.map(t => t.dataset.tab);

// Show one panel, mark its tab as selected, slide the highlight and update the URL
function select(id, focus) {
  if (!ids.includes(id)) id = 'about';
  $('.tabs').style.setProperty('--i', ids.indexOf(id));
  tabs.forEach(t => {
    const on = t.dataset.tab === id;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
  });
  panels.forEach(p => { p.hidden = p.id !== id; });
  history.replaceState(null, '', '#' + id);
  if (id === 'about')  runCounters();
}
tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.tab)));

// Left and Right arrow keys move between tabs
$('.tabs').addEventListener('keydown', e => {
  const i = ids.indexOf(document.activeElement.dataset.tab);
  if (i < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
  select(ids[next], true);
});

// ===== Animated counters (About panel) =====
let counterTimers = [];
function runCounters() {
  // stop old timers so repeated clicks don't overlap
  counterTimers.forEach(clearInterval);
  counterTimers = [];
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    if (reduceMotion) { el.textContent = end; return; }
    let n = 0;
    el.textContent = 0;
    const id = setInterval(() => {
      el.textContent = ++n;
      if (n >= end) clearInterval(id);   // each counter stops its own timer
    }, 220);
    counterTimers.push(id);
  });
}

// ===== Cards: tap or press Enter/Space to open (a mouse uses hover in the CSS) =====
$$('.card').forEach(card => {
  const toggle = () => {
    card.classList.toggle('open');
    card.setAttribute('aria-expanded', card.classList.contains('open'));
  };
  card.addEventListener('click', e => { if (e.pointerType !== 'mouse') toggle(); });
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});

// ===== Light/dark theme, remembered between visits =====
const themeBtn = $('#themeBtn');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === 'dark' ? '☀' : '☾';
  themeBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  try { localStorage.setItem('theme', theme); } catch {}
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch {}
setTheme(saved || 'dark');
themeBtn.addEventListener('click', () =>
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

// ===== Typing effect for the role line =====
(function typeRoles() {
  const el = $('#typed');
  if (reduceMotion) { el.textContent = ROLES[0]; return; }
  let r = 0, c = 0, deleting = false;
  (function tick() {
    const word = ROLES[r];
    el.textContent = word.slice(0, c);
    if (!deleting && c === word.length) { deleting = true; return setTimeout(tick, 1400); }
    if (deleting && c === 0) { deleting = false; r = (r + 1) % ROLES.length; }
    c += deleting ? -1 : 1;
    setTimeout(tick, deleting ? 40 : 90);
  })();
})();

// ===== Cards fade in when they scroll into view =====
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: 0.2 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 2) * 120 + 'ms'; io.observe(el); });

// Back-to-top button appears after scrolling down 400px
const toTop = $('#toTop');
addEventListener('scroll', () => { toTop.hidden = scrollY < 400; }, { passive: true });
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

// ===== Cover page =====
const cover = $('#cover');
const pageEl = $('.page');
// Slide the cover up and unlock the page
function openSite() {
  cover.classList.add('hide');
  document.body.classList.remove('locked');
  pageEl.inert = false;
  setTimeout(() => {
    if (!cover.classList.contains('hide')) return;
    cover.hidden = true;
    $('.tab[aria-selected="true"]').focus({ preventScroll: true });
  }, reduceMotion ? 0 : 900);
}
// Bring the cover back (the home button)
function showCover() {
  cover.hidden = false;
  void cover.offsetWidth;   // lets the browser register the cover before it slides down
  cover.classList.remove('hide');
  document.body.classList.add('locked');
  pageEl.inert = true;
  scrollTo({ top: 0, behavior: 'instant' });
  history.replaceState(null, '', location.pathname);
  $('#enterBtn').focus({ preventScroll: true });
}
$('#enterBtn').addEventListener('click', openSite);
$('#coverBtn').addEventListener('click', showCover);

// Shapes on the cover drift toward the mouse
cover.addEventListener('pointermove', e => {
  cover.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 2);
  cover.style.setProperty('--my', (e.clientY / innerHeight - .5) * 2);
});
// A direct link such as #contact skips the cover
if (location.hash) {
  cover.hidden = true;
} else {
  document.body.classList.add('locked');
  pageEl.inert = true;
  $('#enterBtn').focus();
}

// ===== Start =====
$('#year').textContent = new Date().getFullYear();
select(location.hash.slice(1) || 'about');
// keep the cover showing when the page is refreshed
if (!cover.hidden) history.replaceState(null, '', location.pathname);
