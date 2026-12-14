// ===== Settings: change these to your own details =====
const ROLES = ['Student developer', 'Web designer', 'Lifelong learner'];

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== Toast message =====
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
// Arrow keys move between tabs
$('.tabs').addEventListener('keydown', e => {
  const i = ids.indexOf(document.activeElement.dataset.tab);
  if (i < 0 || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length;
  select(ids[next], true);
});

// ===== Animated counters (About) =====
function runCounters() {
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    if (reduceMotion) { el.textContent = end; return; }
    let n = 0;
    const step = setInterval(() => {
      el.textContent = ++n;
      if (n >= end) clearInterval(step);
    }, 220);
  });
}

// ===== Project filter =====
$$('.chip').forEach(chip => chip.addEventListener('click', () => {
  $$('.chip').forEach(c => c.classList.toggle('active', c === chip));
  $$('.projects li').forEach(li => {
    li.hidden = chip.dataset.filter !== 'all' && li.dataset.cat !== chip.dataset.filter;
  });
}));

// ===== Copy buttons (Contact tab) =====
$$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    toast('Copied: ' + btn.dataset.copy);
  } catch {
    toast('Copy failed. Select the text instead.');
  }
}));

// ===== Cards: tap or press Enter/Space to open =====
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

// ===== Theme toggle (remembered between visits) =====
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

// ===== Reveal cards on scroll, back-to-top button =====
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: 0.2 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 2) * 120 + 'ms'; io.observe(el); });

const toTop = $('#toTop');
addEventListener('scroll', () => { toTop.hidden = scrollY < 400; }, { passive: true });
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

// ===== Cover page =====
const cover = $('#cover');
const pageEl = $('.page');
function openSite() {
  cover.classList.add('hide');
  document.body.classList.remove('locked');
  pageEl.inert = false;
  setTimeout(() => { cover.hidden = true; $('.tab[aria-selected="true"]').focus({ preventScroll: true }); }, reduceMotion ? 0 : 900);
}
if (location.hash) {            // came from a direct link: skip the cover
  cover.hidden = true;
} else {
  document.body.classList.add('locked');
  pageEl.inert = true;
  $('#enterBtn').focus();
  $('#enterBtn').addEventListener('click', openSite);
  // shapes drift toward the mouse
  cover.addEventListener('pointermove', e => {
    cover.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 2);
    cover.style.setProperty('--my', (e.clientY / innerHeight - .5) * 2);
  });
}

// ===== Start =====
$('#year').textContent = new Date().getFullYear();
select(location.hash.slice(1) || 'about');
if (!cover.hidden) history.replaceState(null, '', location.pathname); // keep the cover on refresh
