// The home page story: two scenes. Each one is told line by line, and then the visitor does one thing with a hand.
// Nobody has to do anything: a scene also plays by itself when the visitor keeps scrolling or presses its button.
// Everything drawn here is cut from photographs. The hands and the rope were cut out beforehand (site/img), so opening the page is quick.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TURN = .42; // how far through its scroll a scene plays by itself
// A cut-out from site/img, unpacked in the background so that drawing it for the first time never holds up a frame
const picture = (name) => { const p = { im: null }, src = `/img/${name}.webp`, plain = () => { const i = new Image(); i.onload = () => { p.im = i; wake(); }; i.src = src; };
  if (window.createImageBitmap) fetch(src).then((r) => { if (!r.ok) throw r; return r.blob(); }).then((f) => createImageBitmap(f)).then((m) => { p.im = m; wake(); }).catch(plain); else plain(); return p; };
const ok = (i) => i && i.complete && i.naturalWidth > 0;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const later = (S, t, f) => S.todo.push({ t, f });
// Where a point of a photo (0 to 1) lands on the stage, following object-fit: cover
function spot(im, u, v, ratio) {
  const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); let x = 0, y = 0;
  for (let e = im; e && !e.classList.contains('stage'); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  const bw = im.offsetWidth, bh = im.offsetHeight, k = Math.max(bw / ratio, bh), w = k * ratio;
  return { x: x + (bw - w) * px / 100 + w * u, y: y + (bh - k) * py / 100 + k * v };
}
/* ---------- rope and hands ---------- */
// img/rope.webp is a photo of a rope laid flat, cut away from its background and made to repeat. These are its measures in pixels: the repeat, the height and the thickness
const ROPE = { L: 437, H: 174, w: 120.27 }; let rope = null;
const hairs = Array.from({ length: 34 }, () => ({ o: rnd(-.44, .44), l: rnd(.35, 1.45), b: rnd(-.55, .55), w: rnd(.025, .075), col: ['#6b5438', '#98805c', '#b9a27b', '#4c3a25', '#cbb68f', '#857049'][Math.floor(rnd(0, 6))] }));
function drawRope(c, p, w) {
  if (!rope) return; const k = w / rope.w, H = rope.H * k, step = Math.max(4, w * .26), n = p.length, way = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); }); let s = p.s || 0;
  for (let i = 1; i < n; i++) {
    const a = p[i - 1], b = p[i], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, m = Math.max(1, Math.round(d / step)), len = d / m; let turn = way[i] - way[i - 1]; turn -= Math.round(turn / Math.PI / 2) * Math.PI * 2;
    for (let j = 0; j < m; j++) { const t = (j + .5) / m, u = ((s + len * j) / k) % rope.L; c.save(); c.translate(mix(a.x, b.x, t), mix(a.y, b.y, t)); c.rotate(way[i - 1] + turn * t); c.drawImage(rope.c, u, 0, (len + 1) / k, rope.H, -len / 2 - .5, -H / 2, len + 1, H); c.restore(); }
    s += d;
  }
  for (const [e, q] of [[p[0], p[1]], [p.at(-1), p.at(-2)]]) if (e.frayed && q) { // the fibres of a cut end
    const r = Math.atan2(e.y - q.y, e.x - q.x), x = Math.cos(r), y = Math.sin(r); c.lineCap = 'round';
    for (const h of hairs) { const o = h.o * w, l = h.l * w, f = o * 1.25 + h.b * l * .5; c.strokeStyle = h.col; c.lineWidth = Math.max(.7, h.w * w); c.beginPath(); c.moveTo(e.x - x * w * .3 - y * o, e.y - y * w * .3 + x * o); c.quadraticCurveTo(e.x + x * l * .45 - y * o, e.y + y * l * .45 + x * o, e.x + x * l - y * f, e.y + y * l + x * f); c.stroke(); }
  }
}
// One turn of rope round the wrists. It is drawn as it would look on a cylinder: the twist closes up and darkens where the rope goes round the back
function coil(S, k, rw, a, sag, tilt, x, y) {
  const d = S.d, w = (a + rw) * 2, h = sag + Math.abs(tilt) * 2 + rw * 2.4, c = sheet(w * d, h * d), g = c.getContext('2d'), cx = w / 2, top = rw * 1.2 + Math.abs(tilt), at = (t) => ({ x: a * Math.sin(t), y: sag * Math.cos(t) + tilt * Math.sin(t) }), z = rw / rope.w, H = rope.H * z, n = Math.ceil(a * 3 / (rw * .16)), e = 1.53; g.scale(d, d);
  g.fillStyle = '#57432a'; for (const t of [-e, e]) { const q = at(t); g.beginPath(); g.ellipse(cx + q.x, top + q.y, rw * .22, rw * .46, 0, 0, 7); g.fill(); }
  for (let i = 0; i < n; i++) { const t = mix(-e, e, (i + .5) / n), q = at(t), da = e * 2 / n, len = Math.hypot(a * Math.cos(t), -sag * Math.sin(t) + tilt * Math.cos(t)) * da, u = ((k * 71 + (t + e) * a) / z) % rope.L; g.save(); g.translate(cx + q.x, top + q.y); g.rotate(Math.atan2(-sag * Math.sin(t) + tilt * Math.cos(t), a * Math.cos(t))); g.drawImage(rope.c, u, 0, Math.min(38, a * da / z + 1), rope.H, -len / 2 - .4, -H / 2, len + .8, H); g.restore(); }
  g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(cx - a, 0, cx + a, 0); for (const [s, o] of [[0, .78], [.035, .56], [.12, .27], [.32, 0], [.7, 0], [.88, .25], [.965, .54], [1, .8]]) f.addColorStop(s, `rgba(12,6,1,${o})`); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const p = Array.from({ length: 19 }, (_, i) => { const q = at((i / 9 - 1) * 1.45); return { x: x + q.x, y: y + q.y, ox: x + q.x, oy: y + q.y, pin: true }; }); return { p, len: a * 2.6 / 18, img: c, x: x - cx, y: y - top, w, h };
}
const strand = (pts, pin) => ({ p: pts.map(([x, y], i) => ({ x, y, ox: x, oy: y, pin: pin(i) })), len: pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0) / (pts.length - 1) });
function swing(rope, dt, g = 2600) {
  for (const q of rope.p) if (!q.pin) { const vx = (q.x - q.ox) * .988, vy = (q.y - q.oy) * .988; q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy + g * dt * dt; }
  for (let k = 0; k < 14; k++) for (let i = 1; i < rope.p.length; i++) {
    const a = rope.p[i - 1], b = rope.p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - rope.len) / d / ((a.pin ? 0 : 1) + (b.pin ? 0 : 1) || 1);
    if (!a.pin) { a.x += dx * f; a.y += dy * f; } if (!b.pin) { b.x -= dx * f; b.y -= dy * f; }
  }
}
// Does the stroke from a to b cross this strand? Returns the index of the point after the crossing
function crosses(p, ax, ay, bx, by) {
  for (let i = 1; i < p.length; i++) {
    const c = p[i - 1], d = p[i], q = (bx - ax) * (d.y - c.y) - (by - ay) * (d.x - c.x); if (!q) continue;
    const t = ((c.x - ax) * (d.y - c.y) - (c.y - ay) * (d.x - c.x)) / q, u = ((c.x - ax) * (by - ay) - (c.y - ay) * (bx - ax)) / q; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return i;
  } return 0;
}
/* ---------- the two scenes ---------- */
const scenes = {
  // The rope goes round the wrists one turn for each line of the story. Then it is cut
  rope: {
    hold: 3300, // long enough to see the marks it leaves
    load(S) { const w = S.m ? 1000 : 1500; S.im = picture(`hands-${w}`); S.raw = picture(`hands-marked-${w}`); S.pic = picture('rope'); },
    ready(S) { return S.im?.im && rope; },
    size(S) {
      const W = S.W = S.m ? Math.min(S.w * 1.9, S.h * 1.02) : Math.min(S.h * 1.44, S.w * .8), H = W / 1.5; S.cx = S.m ? S.w * .5 : S.w * .645; S.top = S.h - H * .985; S.wy = S.top + H * .665; S.mid = S.cx + W * .011;
      const rw = S.rw = W * .032, span = S.span = W * .137; S.open = S.m ? .44 : -.62; S.shut = S.state ? S.open : .8; S.vel = 0; S.lift = S.state ? 1 : 0; S.loose = []; S.trail = []; S.turns = []; S.fresh = true;
      const line = (x0, y0, x1, y1) => { const n = Math.max(7, Math.round(Math.abs(x1 - x0) / (rw * 1.25))), sag = Math.abs(x1 - x0) * .03; return strand(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(x0, x1, u), mix(y0, y1, u) + sag * 4 * u * (1 - u)]; }), (i) => i === 0 || i === n); };
      S.sides = S.state ? [] : [line(-rw * 2, S.wy + rw * (S.m ? -1.1 : 2.4), S.mid - span * .9, S.wy - rw * .2), line(S.mid + span * .9, S.wy + rw * .5, S.w + rw * 2, S.wy - rw * .9)]; for (let i = 0; i < 60; i++) S.sides.forEach((r) => swing(r, 1 / 60, 620));
    },
    tie(S) { // the four turns, the shadow each one presses into the skin, and the marks they leave there
      const { rw, span, mid, wy, d } = S, key = [S.w, S.h, d].join(); S.fresh = false; if (S.key !== key) { S.key = key; const all = [0, 1, 2, 3].map((k) => coil(S, k, rw, span * (1 + (k - 1.5) * .022), rw * .62, (k % 2 ? 1 : -1) * rw * .13, mid, wy + (k - 1.5) * rw * .93 - rw * .3));
      const w = (span + rw * 3) * 2, h = rw * 5, x = mid - w / 2; for (const t of all) { const y = t.p[9].y - h / 2, c = sheet(w * d, h * d), g = c.getContext('2d'); g.scale(d, d); g.lineWidth = rw * .95; g.lineCap = 'round'; g.shadowOffsetX = 5000; for (const [blur, dy, a] of [[1.1, .34, .62], [.35, .16, .7]]) { g.shadowBlur = rw * blur * d; g.shadowOffsetY = rw * dy * d; g.shadowColor = `rgba(8,3,0,${a})`; g.beginPath(); t.p.forEach((q) => g.lineTo(q.x - x - 5000 / d, q.y - y)); g.stroke(); } t.press = { c, x, y, w, h }; t.g = 0; }
      S.order = [all[2], all[1], all[3], all[0]]; }
      if (!S.state && !S.cuts) S.order.forEach((t, k) => { t.g = k < S.line ? 1 : 0; }); S.turns = S.cuts ? [] : S.order.filter((t) => t.g); if (S.cuts && !S.state) this.freed(S);
    },
    told(S, i) { const t = S.order?.[i]; if (t && !S.turns.includes(t)) { S.turns.push(t); S.vel += .5; } }, // a line is told: one more turn
    hit(S, ax, ay, bx, by) { return [...S.turns, ...S.sides].find((r) => crosses(r.p, ax, ay, bx, by)); },
    down(S, x, y) { S.trail = [[x, y, 0]]; },
    move(S, x, y, ax, ay, held) {
      if (held) { S.trail.push([x, y, 0]); if (this.hit(S, ax, ay, x, y)) this.cut(S, (ax + x) / 2, (ay + y) / 2); return; }
      for (const r of S.sides) for (const q of r.p) if (!q.pin && Math.abs(q.x - x) < S.rw * 1.5 && Math.abs(q.y - y) < S.rw * 2.2) q.oy -= clamp(y - ay, -10, 10) * .35; // the rope trembles when touched
    },
    up(S, x, y, far) {
      const by = Math.abs(x - S.mid) < S.W * .3 && Math.abs(y - S.wy) < S.rw * 7; if (far === Infinity && by) { S.trail = Array.from({ length: 7 }, (_, k) => [x + 24 - k * 8, S.wy - S.rw * 5 + k * S.rw * 1.7, 0]); this.cut(S, x, S.wy); return; } // an up or down swipe on a phone also scrolls the page, so the browser ends it early. It still cuts
      if (far < 8 && by) this.cut(S, x, y); // a tap is enough
    },
    auto(S) { let k = 1, n = 0, a, b, was; S.run = (dt) => { if (S.state) { S.run = null; return; } k += dt / (k < 1 ? .2 : .34); if (k >= 1.9 || !a) { const r = S.rw, o = (n++ % 2 ? -1 : 1) * r; k = 0; a = [S.mid + o * 3.4, S.wy - r * 6]; b = [S.mid - o * 1.8, S.wy + r * 6]; was = a; S.ease = 0; } if (k <= 1) { const q = [mix(a[0], b[0], k), mix(a[1], b[1], k)]; S.trail.push([...q, 0]); if (k > .5 && was[2] !== n) { q[2] = n; this.cut(S, q[0], S.wy); } else q[2] = was[2]; was = q; } }; },
    cut(S, x, y) { // one stroke, one turn
      if (S.state || S.ease > 0) return; S.ease = .17; S.cuts++; if (!S.turns.length) { this.freed(S); return; } navigator.userActivation?.hasBeenActive && navigator.vibrate?.(25); const t = S.turns.reduce((a, b) => (Math.abs(b.p[9].y - y) < Math.abs(a.p[9].y - y) ? b : a)); S.turns.splice(S.turns.indexOf(t), 1);
      const n = clamp(Math.round(clamp((x - t.p[0].x) / (t.p.at(-1).x - t.p[0].x), .25, .75) * 18), 3, t.p.length - 4), part = (list, d, s) => { const r = { p: list.map((q) => ({ ...q, pin: false })), len: t.len }, m = r.p[r.p.length >> 1], vx = d * rnd(4, 10), vy = -rnd(2, 7), spin = d * rnd(.015, .05); r.p.s = s; r.p.forEach((q) => { q.ox = q.x - vx + spin * (q.y - m.y); q.oy = q.y - vy - spin * (q.x - m.x); }); (d < 0 ? r.p.at(-1) : r.p[0]).frayed = true; return r; };
      S.loose.push(part(t.p.slice(0, n + 1), -1, rnd(0, 90)), part(t.p.slice(n), 1, rnd(0, 90))); dust(S, t.p[n].x, t.p[n].y, 13, '#a9936c'); S.vel -= .55; if (!S.turns.length) this.freed(S);
    },
    freed(S) {
      begin(S); S.vel -= .5; S.sides.forEach((r, i) => { const n = r.p.length - 1, e = i ? 0 : n; r.p.forEach((q, k) => { const u = i ? 1 - k / n : k / n; q.ox = q.x + (i ? -1 : 1) * u * rnd(9, 13); q.oy = q.y + u * rnd(2, 7); }); r.p[e].pin = false; r.p[e].frayed = true; });
      later(S, .7, () => S.sides.forEach((r) => r.p.forEach((q) => { q.pin = false; })));
    },
    draw(S, dt, t) {
      const c = S.c, W = S.W, H = W / 1.5; if (!rope && S.pic?.im) rope = { ...ROPE, c: S.pic?.im }; if (!S.im?.im || !rope) return; if (!S.shown) { S.shown = true; S.el.classList.add('ready'); } if (S.fresh) this.tie(S); if (!S.primed && S.raw?.im) { S.primed = true; c.drawImage(S.raw?.im, 0, 0, 1, 1); } // handed to the graphics card early, so the first cut doesn't stutter
      S.ease = Math.max(0, (S.ease || 0) - dt);
      const pull = S.state ? 0 : Math.sin(t * 2.1) * Math.sin(t * .73) * .018 + S.turns.length * .008;
      S.vel += ((S.state ? S.open : S.cuts ? .62 + .09 * S.turns.length : .8 + .05 * S.turns.length) - S.shut) * (S.state ? 15 : 46) * dt; S.vel *= Math.exp(-7.5 * dt); S.shut += S.vel * dt; S.lift += ((S.state ? 1 : 0) - S.lift) * Math.min(1, dt * 1.6);
      for (const r of S.sides) { swing(r, dt, S.state ? 2600 : 620); drawRope(c, r.p, S.rw); }
      const d = (S.shut - pull) * W * .112, turn = (1 - S.shut) * .055, grow = 1 + S.lift * .07, im = ((S.cuts || S.state) && S.raw?.im) || S.im?.im, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      for (const [i, x, w, px, k] of [[1, S.cx + W * .01 - d, W * .49, .32, 1], [0, S.cx - W * .5 + d, W * .51, .27, -1]]) { c.save(); c.translate(x + W * px, S.top + H); c.rotate(turn * k); c.scale(grow, grow); c.drawImage(im, i ? iw * .51 : 0, 0, iw * (i ? .49 : .51), ih, -W * px, -H, w, H); c.restore(); }
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(4,12,9,${.2 * (1 - S.lift)})`; c.fillRect(0, 0, S.w, S.h); for (const r of S.turns) if (r.g > .5) { c.globalAlpha = (r.g - .5) * 2; c.drawImage(r.press.c, r.press.x, r.press.y, r.press.w, r.press.h); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      for (const r of S.turns) { r.g = Math.min(1, r.g + dt / .55); const g = smooth(0, 1, r.g); c.drawImage(r.img, 0, 0, Math.max(1, r.img.width * g), r.img.height, r.x, r.y, r.w * g, r.h); } // it winds on from left to right
      S.loose = S.loose.filter((r) => { swing(r, dt); drawRope(c, r.p, S.rw); return r.p.some((q) => q.y < S.h + 120); });
      slash(S, dt);
    },
  },

  // A child's hand in a grown-up's. Colour and pulse drain away as the story is told, and come back only while the visitor holds on
  hold: {
    hold: 1300,
    size(S) { const im = S.pic = $('.back img', S.el), a = spot(im, 0, 0, 1.5), z = spot(im, 1, 1, 1.5); S.grip = spot(im, .455, .66, 1.5); S.box = [a.x, a.y, z.x - a.x, z.y - a.y]; S.edge = im.offsetLeft + im.offsetParent.offsetLeft; S.key = ''; S.x = S.grip.x; S.y = S.grip.y; S.life ??= 1; S.next = 0; S.beat = 9; S.far = Math.hypot(S.w, S.h); S.rad ??= S.far * 1.2; S.sat ??= 0; },
    down(S) { S.held = true; S.next = 0; S.cuts++; this.say(S, 0); },
    up(S) { if (S.self) return; S.held = false; if (!S.state && S.cuts) this.say(S, -1); },
    auto(S) { S.held = S.self = true; S.next = 0; S.cuts++; this.say(S, 0); },
    say(S, i) { const e = $('.now', S.el), t = i < 0 ? e.dataset.slip : e.dataset.held.split('|')[i]; $('.tale', S.el).classList.add('live'); if (e.textContent !== t) e.textContent = t; },
    ready(S) { return S.key; },
    sheets(S) { // the photo twice, warm and grey, at the size it is shown. Each frame then only has to copy them
      const make = (grey) => { const t = sheet(S.cv.width, S.cv.height), g = t.getContext('2d'), [x, y, w, h] = S.box, fill = (mode, color) => { g.globalCompositeOperation = mode; g.fillStyle = color; g.fillRect(0, 0, S.w, S.h); }; g.scale(S.d, S.d); g.drawImage(S.pic, x, y, w, h); if (grey) { fill('saturation', '#808080'); fill('multiply', '#a8a8a8'); } if (!S.m) { const f = g.createLinearGradient(S.edge, 0, S.edge + S.w * .14, 0); f.addColorStop(0, '#0000'); f.addColorStop(1, '#000'); fill('destination-in', f); } return t; };
      S.warm = make(false); S.cold = make(true); S.mix = sheet(S.cv.width, S.cv.height); S.key = S.pic.currentSrc + S.w + S.h; S.el.classList.add('ready');
    },
    draw(S, dt) {
      if (!S.key) { if (!ok(S.pic)) return; this.sheets(S); }
      const n = S.lines.length, want = S.cuts ? 0 : [1, .62, .34, 0][Math.min(S.line, n)] ?? 0; // how alive the picture is, from 1 down to 0
      if (!S.state) {
        if (S.held) { S.sat += dt; S.life = Math.min(1, Math.max(S.life, 0) + dt / (S.self ? 3.3 : 3.8)); const s = S.sat; this.say(S, s < 1.1 ? 0 : s < 2.5 ? 1 : 2); if (S.life >= 1 && s >= 3) { S.held = S.self = false; S.stage.style.setProperty('--x', S.x + 'px'); S.stage.style.setProperty('--y', S.y + 'px'); begin(S); } }
        else { S.sat = Math.max(0, S.sat - dt * 1.3); S.life += (want - S.life) * Math.min(1, dt * (S.cuts ? 1.7 : 1.15)); }
      }
      if ((S.next -= dt) <= 0) { S.next = S.held ? mix(.95, .7, S.life) : mix(1.9, .95, S.life); S.beat = 0; if (S.held && !S.self) navigator.userActivation?.hasBeenActive && navigator.vibrate?.([18, 70, 12]); } // the pulse slows as the colour goes
      S.beat += dt; const L = S.state ? 1.2 : S.life, b = Math.exp(-((S.beat - .09) ** 2) / .005) + Math.exp(-((S.beat - .31) ** 2) / .008) * .6, goal = clamp(L + b * .05, 0, 1.2) ** 2.3 * S.far * 1.1 + mix(96, 150, clamp(L, 0, 1)) + b * mix(14, 34, L);
      S.rad += (goal - S.rad) * Math.min(1, dt * (goal > S.rad ? 8 : 3)); const l = clamp(L, 0, 1), c = S.c, d = S.d, W = S.w, H = S.h, k = 1.07 * (1 + b * mix(.004, .013, l)), place = [W / 2 - W * k / 2, H / 2 - H * k / 2 + (1 - l) * H * .032, W * k, H * k];
      if (l < 1) { c.drawImage(S.cold, ...place); const dim = (1 - l) * .5; c.fillStyle = `rgba(0,0,0,${dim})`; c.fillRect(0, 0, W, H); }
      if (S.rad > S.far * 1.05) c.drawImage(S.warm, ...place); else { const g = S.mix.getContext('2d'), R = S.rad, x = S.x, y = S.y; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; const f = g.createRadialGradient(x * d, y * d, Math.max(0, R - 110) * d, x * d, y * d, R * d); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); g.fillStyle = f; g.fillRect(0, 0, S.mix.width, S.mix.height); g.globalCompositeOperation = 'source-in'; g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(S.warm, ...place); c.drawImage(S.mix, 0, 0, W, H); } // the warm photo shows only inside a soft circle round the small hand
      const dark = (1 - l) * .9; if (dark > .01) { const r = S.far * .62, f = c.createRadialGradient(S.x, S.y, S.h * .12, S.x, S.y, r); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, `rgba(0,0,0,${dark})`); c.fillStyle = f; c.fillRect(0, 0, S.w, S.h); } // the dark closes in
      if (S.held) { const r = S.h * .5, f = c.createRadialGradient(S.x, S.y, 0, S.x, S.y, r); f.addColorStop(0, `rgba(255,186,120,${.1 + b * .12})`); f.addColorStop(1, 'rgba(255,170,100,0)'); c.fillStyle = f; c.fillRect(S.x - r, S.y - r, r * 2, r * 2); }
    },
  },
};

/* ---------- shared by both scenes ---------- */
const EACH = 2.9; // seconds for one line of the story
function dust(S, x, y, n, color) { for (let i = 0; i < n; i++) S.bits.push({ x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: rnd(-190, 190), vy: rnd(-250, 60), s: rnd(.6, 1.5), r: rnd(0, 6), turn: rnd(-6, 6), l: rnd(3, 11), life: rnd(.7, 1.6), color }); }
function bits(S, dt) { // fibres in the air
  const c = S.c, f = Math.exp(-2.6 * dt); S.bits = S.bits.filter((b) => (b.life -= dt) > 0);
  for (const b of S.bits) { b.vx *= f; b.vy = b.vy * f + 420 * dt; b.r += b.turn * dt; b.x += b.vx * dt; b.y += b.vy * dt; const x = Math.cos(b.r) * b.l, y = Math.sin(b.r) * b.l; c.globalAlpha = clamp(b.life * 2, 0, 1); c.strokeStyle = b.color; c.lineWidth = b.s; c.beginPath(); c.moveTo(b.x - x, b.y - y); c.quadraticCurveTo(b.x + y * .5, b.y - x * .5, b.x + x, b.y + y); c.stroke(); } c.globalAlpha = 1;
}
function slash(S, dt) { // a thin line of light follows the hand that cuts
  const c = S.c, p = S.trail = S.trail.filter((q) => (q[2] += dt) < .16); c.lineCap = 'round'; for (let i = 1; i < p.length; i++) { const k = (1 - p[i][2] / .16) * (i / p.length); c.strokeStyle = `rgba(255,250,240,${.85 * k})`; c.lineWidth = 3.4 * k + .3; c.beginPath(); c.moveTo(p[i - 1][0], p[i - 1][1]); c.lineTo(p[i][0], p[i][1]); c.stroke(); }
}
// The story is told one line at a time. Scrolling moves it along faster, and touching the scene ends it
function tell(S, dt) {
  const k = scenes[S.id], n = S.lines.length; if (S.state || S.cuts || (k.ready && !k.ready(S))) return; S.since += dt; if (S.here) S.told += dt; const to = Math.min(n + 1, 1 + Math.max(Math.floor(S.told / EACH), Math.floor(S.p / (TURN * .84) * n)));
  if (S.line < to && (!S.line || S.since > .8)) { S.since = 0; if (S.line < n) { S.lines.forEach((e, i) => e.classList.toggle('on', i === S.line)); k.told?.(S, S.line); } else S.el.classList.add('due'); S.line++; } // even a fast scroll gives every line its moment
  if (S.p > TURN && S.line >= n && S.since > 1.1) play(S);
}
function begin(S) { S.state = 1; S.clock = 0; S.el.classList.add('going'); clearTimeout(S.timer); S.timer = setTimeout(() => settle(S), calm ? 0 : scenes[S.id].hold); }
function settle(S) { S.state = 2; S.el.classList.add('going', 'done'); if (S.keys) { S.keys = false; setTimeout(() => $('.then h2', S.el).focus({ preventScroll: true }), 500); } }
function start(S) { Object.assign(S, { state: 0, clock: 0, line: 0, told: 0, since: 0, cuts: 0, sat: 0, life: undefined, rad: undefined, held: false, self: false, run: null, todo: [], bits: [] }); clearTimeout(S.timer); S.el.classList.remove('going', 'done', 'due'); S.lines.forEach((e) => e.classList.remove('on')); $('.tale', S.el).classList.remove('live'); size(S); }
function play(S) { if (S.state || S.run || S.self) return; if (calm) begin(S); else scenes[S.id].auto(S); wake(); }
function size(S) { S.w = S.stage.clientWidth; S.h = S.stage.clientHeight; S.m = innerWidth <= 900; const d = S.d = Math.min(devicePixelRatio || 1, S.cap); S.cv.width = Math.round(S.w * d); S.cv.height = Math.round(S.h * d); S.c.setTransform(d, 0, 0, d, 0, 0); scenes[S.id].size(S); }
const all = $$('.scene').map((el) => { const cv = $('canvas', el); return { el, id: el.dataset.scene, stage: $('.stage', el), cv, c: cv.getContext('2d'), lines: $$('.tale p:not(.now)', el), p: 0, cap: 1.6, slow: 0 }; }); all.forEach(start);

for (const S of all) {
  const k = scenes[S.id]; let last = null, held = false, far = 0;
  const at = (e) => { const r = S.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  S.stage.addEventListener('pointerdown', (e) => { if (S.state || S.run || S.self || e.button || e.target.closest('a,button')) return; S.touch = e.pointerType !== 'mouse'; last = at(e); held = true; far = 0; try { S.stage.setPointerCapture(e.pointerId); } catch {} k.down?.(S, ...last); wake(); });
  S.stage.addEventListener('pointermove', (e) => { if (S.state || S.run || S.self) return; const n = at(e); if (last) { far += Math.hypot(n[0] - last[0], n[1] - last[1]); k.move?.(S, ...n, ...last, held); } last = n; });
  for (const n of ['pointerup', 'pointercancel']) S.stage.addEventListener(n, (e) => { if (!held) return; held = false; if (!S.state) k.up?.(S, ...last, e.type === 'pointerup' ? far : Infinity); }); S.stage.addEventListener('pointerleave', () => { if (!held) last = null; });
  S.stage.addEventListener('contextmenu', (e) => { if (S.touch && !S.state) e.preventDefault(); }); $$('img', S.stage).forEach((i) => { i.draggable = false; });
  const b = $('.do', S.el); b.addEventListener('click', (e) => { S.keys = !e.detail; play(S); });
  $('.again', S.el).addEventListener('click', () => { scrollTo({ top: S.el.offsetTop, behavior: 'instant' }); start(S); b.focus({ preventScroll: true }); wake(); });
  $('.pass', S.el).addEventListener('click', (e) => { e.preventDefault(); all.forEach((q) => { q.skip = true; }); free.scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', '#free'); });
}

let running = false, before = 0;
function wake() { if (!running) { running = true; before = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  const gap = now - before, dt = clamp(gap / 1000, .001, 1 / 24), t = now / 1000; before = now; let busy = false;
  for (const S of all) if (S.vis && !(S.state === 2 && S.clock > 6)) {
    busy = true; if (gap > 26 && gap < 200) S.slow++; else S.slow = Math.max(0, S.slow - .5); if (S.slow > 24 && !S.state && !S.cuts && S.cap > 1) { S.cap = Math.min(S.d, S.cap) * .78; S.slow = 0; size(S); } // a slow device gets a softer picture, not a jerky one
    if (S.state) S.clock += dt; tell(S, dt); if (S.run) S.run(dt); S.todo = S.todo.filter((j) => (j.t -= dt) > 0 || (j.f(), false)); S.c.clearRect(0, 0, S.w, S.h); scenes[S.id].draw(S, calm ? .001 : dt, calm ? 0 : t); bits(S, dt);
  }
  if (busy) requestAnimationFrame(tick); else running = false;
}
// Scrolling: how far each scene has gone, and whether it should play by itself. A finished scene stays finished when the visitor goes back
const free = $('#free');
function paint() {
  const vh = innerHeight;
  for (const S of all) {
    const r = S.el.getBoundingClientRect(), span = S.el.offsetHeight - S.h; S.p = span > 60 ? clamp(-r.top / span, 0, 1) : clamp((vh * .3 - r.top) / (S.h * .8), 0, 1); S.vis = r.bottom > -40 && r.top < vh + 40; S.here = r.top < vh * .35 && r.bottom > vh * .5;
    if (S.p > TURN && !S.state) { if (S.p >= 1 || !S.vis || S.skip) { S.state = 1; size(S); S.clock = 9; S.life = 1; settle(S); } else if (calm) play(S); } else if (S.state === 1 && S.p > .9) settle(S);
  }
  const f = free.getBoundingClientRect(); if (f.top < vh && f.bottom > 0) free.style.setProperty('--drift', clamp(vh - f.top, 0, vh * 2) * .07); wake();
}
const near = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { const S = all.find((q) => q.el === e.target); scenes[S.id].load?.(S); $$('img', S.el).forEach((i) => { i.loading = 'eager'; }); near.unobserve(S.el); } }, { rootMargin: '160% 0px' }); all.forEach((S) => near.observe(S.el));
const sizes = new ResizeObserver((list) => { for (const e of list) { const S = all.find((q) => q.stage === e.target); if (S.w !== S.stage.clientWidth || S.h !== S.stage.clientHeight) size(S); } paint(); }); all.forEach((S) => sizes.observe(S.stage));
document.fonts?.ready.then(() => all.forEach((S) => { if (!S.state) size(S); })); addEventListener('load', () => all.forEach((S) => { if (!S.state) size(S); }));
addEventListener('scroll', paint, { passive: true }); paint();
