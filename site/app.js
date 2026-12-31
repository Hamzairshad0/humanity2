// Everything except the five scenes (those are in story.js): menu, header, forms, tabs, photo panels and the chalk marks
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, query = new URLSearchParams(location.search);

/* ---------- menu ---------- */
const head = $('header'), burger = $('.burger'), items = $$('.item').filter((x) => $('.car', x));
const setMenu = (on) => { root.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on); $('.quiet', burger).textContent = on ? 'Close menu' : 'Menu'; };
burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
$('.menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
matchMedia('(min-width:1061px)').addEventListener('change', () => setMenu(false));
const open = (it) => items.forEach((x) => { const on = x === it && !x.classList.contains('open'); x.classList.toggle('open', on); $('.car', x).setAttribute('aria-expanded', on); });
items.forEach((x) => { $('.car', x).addEventListener('click', () => open(x)); x.addEventListener('focusout', (e) => { if (x.classList.contains('open') && !x.contains(e.relatedTarget)) open(null); }); });
document.addEventListener('click', (e) => { if (!e.target.closest('.item')) open(null); });
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return; const x = items.find((y) => y.classList.contains('open'));
  if (root.classList.contains('menu-open')) { setMenu(false); burger.focus(); } else if (x) { open(null); $('.car', x).focus(); }
});

/* ---------- header: see-through over the top photo, white after it ---------- */
const over = $('[data-over]'), words = over ? $$('h1,h2,p,.acts,.up', over) : [];
const top = () => {
  if (!over) return; const line = head.offsetHeight; head.classList.toggle('day', over.getBoundingClientRect().bottom < line + 34);
  for (const w of words) { const gap = w.getBoundingClientRect().top - line; w.style.opacity = gap > 46 || scrollY < 2 ? '' : clamp(gap / 46, 0, 1).toFixed(2); } // words fade before they reach the menu
};
addEventListener('scroll', top, { passive: true }); addEventListener('resize', top); top();

/* ---------- the five programs: the panel under the pointer opens ---------- */
const panels = $$('.panel'), wide = (p) => panels.forEach((q) => q.classList.toggle('on', q === p)); let tapped = false;
panels.forEach((p) => {
  p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') wide(p); }); p.addEventListener('focusin', () => { if (!tapped) wide(p); });
  p.addEventListener('pointerdown', (e) => { tapped = e.pointerType !== 'mouse' && innerWidth > 900 && !p.classList.contains('on'); }); // on a tablet the first tap opens a panel, the second follows it
  p.addEventListener('click', (e) => { if (tapped) { e.preventDefault(); wide(p); tapped = false; } });
});

/* ---------- 1,000 chalk marks, one for each child. They are drawn in fives as the board scrolls into view ---------- */
const slate = $('canvas[data-marks]');
if (slate) {
  const c = slate.getContext('2d'), total = +slate.dataset.marks, odd = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); }; let d = 1, cell, sticks = [], done = 0, goal = 0, busy = false;
  const stick = (len, w, k) => { // one stroke of chalk, with the grain of the board showing through
    const s = document.createElement('canvas'), m = w * 2; s.width = Math.ceil((w + m * 2) * d); s.height = Math.ceil((len + m * 2) * d); const g = s.getContext('2d'); g.scale(d, d); g.translate(m + w / 2, m); g.fillStyle = '#f5f3ea';
    for (let i = 0; i < len * w * 4.6; i++) { const t = Math.random(), side = Math.random() + Math.random() - 1, r = .4 + Math.random() * .8, press = .72 + .28 * Math.sin(t * 9 + k * 2); g.globalAlpha = (.2 + Math.random() * .8) * (1 - Math.abs(side) * .75) * press; g.fillRect(Math.sin(t * 2.6 + k) * w * .22 + side * w * .66, t * len, r, r * 1.7); }
    return { s, x: m + w / 2, y: m, w: w + m * 2, h: len + m * 2 };
  };
  const mark = (i) => {
    const n = Math.floor(i / 5), [w, h, cols] = cell, x = (n % cols) * w, y = Math.floor(n / cols) * h, k = i % 5, s = sticks[(k === 4 ? 8 : 0) + Math.floor(odd(i) * 8)]; c.save();
    if (k < 4) { c.translate(x + w * (.13 + k * .165) + (odd(i + 7) - .5) * 1.8, y + h * .12 + (odd(i + 3) - .5) * h * .08); c.rotate((odd(i + 5) - .5) * .16); } else { c.translate(x + w * .01, y + h * (.66 + odd(i) * .08)); c.rotate(-Math.PI / 2 - Math.atan2(h * -.42, w * .74) * -1 + (odd(i + 9) - .5) * .08); c.scale(1, -1); c.rotate(Math.PI); }
    c.drawImage(s.s, -s.x, -s.y, s.w, s.h); c.restore();
  };
  const fit = () => {
    const W = slate.clientWidth, H = slate.clientHeight; if (!W || !H) return; d = Math.min(devicePixelRatio || 1, 2); slate.width = W * d; slate.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    const n = total / 5, best = Math.sqrt(n * W / H), cols = [8, 10, 20, 25].reduce((p, q) => (Math.abs(q - best) < Math.abs(p - best) ? q : p)), w = W / cols, h = H / Math.ceil(n / cols), t = Math.max(1.5, w * .062); cell = [w, h, cols]; sticks = Array.from({ length: 16 }, (_, k) => stick(k < 8 ? h * .66 : Math.hypot(w * .74, h * .42), t, k)); for (let i = 0; i < done; i++) mark(i);
  };
  const chalk = () => { busy = false; if (!cell) return; for (let k = 0; k < 13 && done < goal; k++) mark(done++); if (done < goal) { busy = true; requestAnimationFrame(chalk); } };
  const look = () => { const r = slate.getBoundingClientRect(); goal = Math.max(goal, calm ? total : Math.round(clamp((innerHeight * .94 - r.top) / Math.min(innerHeight * .78, r.height + 120), 0, 1) * total)); if (!busy && done < goal && r.top < innerHeight) { busy = true; requestAnimationFrame(chalk); } };
  new ResizeObserver(() => { fit(); look(); }).observe(slate); addEventListener('scroll', look, { passive: true });
}

/* ---------- what happens after you give ---------- */
const how = $('.how');
if (how) {
  const list = $$('li', how), shots = $$('.show img', how); let step = 0, touched = false, seen = false;
  const pick = (n) => { step = n; list.forEach((l, i) => { l.classList.toggle('on', i === n); $('button', l).setAttribute('aria-expanded', i === n || innerWidth <= 900); }); shots.forEach((s, i) => s.classList.toggle('on', i === n)); };
  list.forEach((l, i) => $('button', l).addEventListener('click', () => { touched = true; pick(i); })); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(how); if (!calm) setInterval(() => { if (seen && !touched && innerWidth > 900 && !document.hidden) pick((step + 1) % list.length); }, 4600); pick(0);
}

/* ---------- ways to get involved: links such as /get-involved#partner open the right form ---------- */
const ways = $('[data-ways]');
if (ways) {
  const tabs = $$('[role=tab]', ways), panes = $$('.pane', ways);
  const show = (id, focus) => tabs.forEach((t, i) => { const on = panes[i].id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panes[i].hidden = !on; if (on && focus) t.focus(); if (on && innerWidth <= 900) t.parentNode.scrollTo({ left: t.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }); });
  const fromLink = (jump) => { const id = location.hash.slice(1); if (!panes.some((p) => p.id === id)) return false; show(id); if (jump) ways.scrollIntoView(); return true; };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { show(panes[i].id); history.replaceState(null, '', `#${panes[i].id}`); });
    t.addEventListener('keydown', (e) => { const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (n) { e.preventDefault(); show(panes[(i + n + tabs.length) % tabs.length].id, true); } });
  });
  addEventListener('hashchange', () => fromLink(true)); if (!fromLink(true)) show(panes[0].id);
}

/* ---------- filter on Stories ---------- */
$$('[data-kinds]').forEach((box) => $$('[data-show]', box).forEach((b) => b.addEventListener('click', () => { $$('[data-show]', box).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('[data-kind]', box).forEach((a) => { a.hidden = b.dataset.show !== 'All' && a.dataset.kind !== b.dataset.show; }); })));

/* ---------- forms. None is connected yet, and each one says so ---------- */
['topic', 'fund'].forEach((k) => { const s = $(`select[name=${k}]`), o = s && [...s.options].find((x) => x.value === query.get(k)); if (o) s.value = o.value; }); // e.g. /donate?fund=education
$$('[data-form]').forEach((f) => {
  const out = $('.result', f), say = (t, bad) => { out.textContent = t; out.classList.toggle('bad', !!bad); };
  f.addEventListener('input', (e) => { if (e.target.validity.valid) e.target.removeAttribute('aria-invalid'); });
  f.addEventListener('submit', (e) => {
    e.preventDefault(); if (f.elements.website.value) return; // a hidden field that only spam programs fill in
    const wrong = [...f.elements].filter((x) => x.willValidate && !x.validity.valid), first = wrong[0]; [...f.elements].forEach((x) => x.removeAttribute('aria-invalid')); wrong.forEach((x) => x.setAttribute('aria-invalid', 'true'));
    if (first) { say(first.type === 'checkbox' ? 'Please tick the box to agree.' : first.validity.typeMismatch ? 'Please check the email address.' : 'Please fill in the highlighted fields.', true); first.focus(); return; }
    if (f.elements.cv?.files[0]?.size > 5 * 1024 * 1024) { say('That file is over 5 MB. Please choose a smaller one.', true); return; }
    say('Thank you. This form isn’t connected yet, so nothing was sent.');
  });
});

/* ---------- donation form. Stripe Checkout takes over from the button once the client's account is connected ---------- */
const give = $('[data-give]');
if (give) {
  const f = give.elements, go = $('.btn', give), out = $('.result', give), sum = () => (f.other.value.trim() ? Number(f.other.value.replace(/[$,\s]/g, '')) : Number(f.amount.value)), good = (v) => Number.isFinite(v) && v >= 1 && Math.round(v * 100) === +(v * 100).toFixed(6);
  const label = () => `$${sum().toLocaleString('en-US', { minimumFractionDigits: sum() % 1 ? 2 : 0 })}${f.freq.value === 'monthly' ? ' a month' : ''}`, fund = () => { const o = f.fund.selectedOptions[0]; $('[data-note]:not(option)', give).textContent = o.dataset.note; $$('[data-pic]').forEach((x) => { x.hidden = x.dataset.pic !== o.value; }); };
  const draw = () => { go.textContent = good(sum()) ? `Give ${label()}` : 'Give'; out.textContent = ''; f.other.removeAttribute('aria-invalid'); };
  f.other.addEventListener('input', () => { const typed = f.other.value.trim(); $$('[name=amount]', give).forEach((r) => { r.checked = !typed && r.value === '50'; }); draw(); });
  give.addEventListener('change', (e) => { if (e.target.name === 'amount') f.other.value = ''; if (e.target.name === 'fund') fund(); if (e.target.name !== 'other') draw(); });
  give.addEventListener('submit', (e) => { e.preventDefault(); const fine = good(sum()); out.classList.toggle('bad', !fine); if (!fine) { f.other.setAttribute('aria-invalid', 'true'); f.other.focus(); } out.textContent = fine ? `Thank you for choosing to give ${label()}. Online giving isn’t open yet, so nothing was charged.` : 'Please enter an amount of $1 or more.'; });
  ['freq', 'amount'].forEach((k) => $$(`[name=${k}]`, give).forEach((r) => { if (r.value === query.get(k)) r.checked = true; })); draw(); fund(); // choices carried over from a program page
}
}
