// The home page story: five things to do with your own hands. Each scene draws on its own canvas and runs only while it is on screen.
// Nobody has to do anything: a scene also plays by itself when the visitor keeps scrolling or presses its button.
// Everything drawn here is cut from photographs. Only the water is worked out, by letting it run over the photo of the ground.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TURN = .42; // how far through its scroll a scene plays by itself
const photo = (id, size) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.onload = wake; i.src = `https://images.unsplash.com/photo-${id}?${size}&q=80&auto=format`; return i; };
const ok = (i) => i && i.complete && i.naturalWidth > 0;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const css = (S, k, v) => S.stage.style.setProperty(k, v);
const later = (S, t, f) => S.todo.push({ t, f });
// Where a point of a photo (0 to 1) lands on the stage, following object-fit: cover
function spot(im, u, v, ratio) {
  const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); let x = 0, y = 0;
  for (let e = im; e && !e.classList.contains('stage'); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  const bw = im.offsetWidth, bh = im.offsetHeight, k = Math.max(bw / ratio, bh), w = k * ratio;
  return { x: x + (bw - w) * px / 100 + w * u, y: y + (bh - k) * py / 100 + k * v };
}
// The right and bottom edge of a scene's first text, so nothing is drawn over it
function words(S) {
  const s = S.stage.getBoundingClientRect(), a = $('.ask', S.el), g = document.createRange(), right = (e) => { g.selectNodeContents(e); return g.getBoundingClientRect().right - s.left; };
  return { r: Math.max(right(a.firstElementChild), right($('.note', a))), b: $('.row', a).getBoundingClientRect().bottom - s.top };
}

/* ---------- 1. cut the rope ---------- */
// A photo of a hanging rope, turned on its side, cut away from the wall behind it and joined end to end
let rope = null;
function twine(im) {
  const z = im.naturalHeight / 2352, mid = 340 * z, from = 500 * z, L = Math.round(1606 * z), H = Math.round(640 * z), over = 40, n = L + over, c = sheet(n, H), g = c.getContext('2d', { willReadFrequently: true });
  const lay = (q, e) => { q.setTransform(0, -1, 1, 0, e - from, mid + H / 2); q.drawImage(im, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0); };
  lay(g, 0); const b = sheet(n, H), q = b.getContext('2d'); lay(q, L); q.globalCompositeOperation = 'destination-in'; let f = q.createLinearGradient(L - 130 * z, 0, L, 0); f.addColorStop(0, '#0000'); f.addColorStop(1, '#000'); q.fillStyle = f; q.fillRect(0, 0, n, H); g.drawImage(b, 0, 0); // the end fades into the start
  const d = g.getImageData(0, 0, n, H), p = d.data; for (let k = 0; k < p.length; k += 4) p[k + 3] = 255 * Math.max(smooth(9, 26, p[k] - p[k + 2]), smooth(92, 56, p[k] * .35 + p[k + 1] * .5 + p[k + 2] * .15)); // the wall is grey, the rope is warm or dark
  g.putImageData(d, 0, 0); g.globalCompositeOperation = 'source-atop'; f = g.createLinearGradient(0, H * .16, 0, H * .84); for (const [s, a] of [[0, '#ffe9c21c'], [.34, '#1a0e0400'], [.72, '#1a0e0466'], [1, '#0f0702b8']]) f.addColorStop(s, a); g.fillStyle = f; g.fillRect(0, 0, n, H); // light from above
  return { c, L, H, w: 442 * z };
}
const hairs = Array.from({ length: 34 }, () => ({ o: rnd(-.44, .44), l: rnd(.35, 1.45), b: rnd(-.55, .55), w: rnd(.025, .075), col: ['#6b5438', '#98805c', '#b9a27b', '#4c3a25', '#cbb68f', '#857049'][Math.floor(rnd(0, 6))] }));
function drawRope(c, p, w) {
  if (!rope) return; const k = w / rope.w, H = rope.H * k, step = Math.max(3, w * .2), n = p.length, way = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); }); let s = p.s || 0;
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
// Cuts the two hands out of their photo: skin is warmer than the grey wall behind it
function cutHands(im) {
  const z = im.naturalWidth < 1300 ? 2 / 3 : 1, w = 1500 * z, h = 1000 * z, o = sheet(w, h), g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data, from = 480 * z, warm = new Float32Array(w * h), tmp = new Float32Array(w * h), r = Math.round(7 * z);
  for (let y = 0; y < h; y++) { let s = 0; const at = (x) => { const k = (y * w + clamp(x, 0, w - 1)) * 4; return p[k] - p[k + 2]; }; for (let x = -r; x <= r; x++) s += at(x); for (let x = 0; x < w; x++) { tmp[y * w + x] = s / (2 * r + 1); s += at(x + r + 1) - at(x - r); } }
  for (let x = 0; x < w; x++) { let s = 0; const at = (y) => tmp[clamp(y, 0, h - 1) * w + x]; for (let y = -r; y <= r; y++) s += at(y); for (let y = 0; y < h; y++) { warm[y * w + x] = s / (2 * r + 1); s += at(y + r + 1) - at(y - r); } }
  const tone = Uint8ClampedArray.from({ length: 256 }, (_, v) => 255 * (v / 255) ** .97 * 1.02);
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
    const near = warm[y * w + x]; let a = Math.max(smooth(7, 24, p[k] - p[k + 2]), smooth(26, 38, near)); if (y > from) a = mix(a, smooth(4.5, 15, near), clamp((y - from) / (110 * z), 0, 1));
    p[k] = tone[p[k]]; p[k + 1] = tone[p[k + 1]]; p[k + 2] = tone[p[k + 2]]; p[k + 3] = a * 255;
  }
  // a shiny nail can look as grey as the wall, so small gaps inside the hands are filled in
  const seen = new Uint8Array(w * h), q = new Int32Array(w * h); let n = 0; const add = (j) => { if (!seen[j] && p[j * 4 + 3] < 200) { seen[j] = 1; q[n++] = j; } };
  for (let i = 0; i < w * h; i++) { if (seen[i] || p[i * 4 + 3] > 199) continue; let k = n = 0; add(i); while (k < n) { const j = q[k++], x = j % w; if (x) add(j - 1); if (x < w - 1) add(j + 1); if (j >= w) add(j - w); if (j < w * h - w) add(j + w); } if (n < 400 * z) for (k = 0; k < n; k++) p[q[k] * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(0, h * .7, 0, h); f.addColorStop(0, '#07110e00'); f.addColorStop(1, '#07110ee0'); g.fillStyle = f; g.fillRect(0, 0, w, h); // the arms come out of the dark
  return [[0, 765 * z], [765 * z, 735 * z]].map(([x, n]) => { const c = sheet(n, h), q = c.getContext('2d'); q.drawImage(o, x, 0, n, h, 0, 0, n, h); return c; });
}
// Does the stroke from a to b cross this strand? Returns the index of the point after the crossing
function crosses(p, ax, ay, bx, by) {
  for (let i = 1; i < p.length; i++) {
    const c = p[i - 1], d = p[i], q = (bx - ax) * (d.y - c.y) - (by - ay) * (d.x - c.x); if (!q) continue;
    const t = ((c.x - ax) * (d.y - c.y) - (c.y - ay) * (d.x - c.x)) / q, u = ((c.x - ax) * (by - ay) - (c.y - ay) * (bx - ax)) / q; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return i;
  } return 0;
}

/* ---------- 2. break the bread ---------- */
// The photo is turned round, so the hands holding the loaf are the visitor's own. Outlines of each hand with its half of the loaf, on a photo 1400 by 933
const pairs = (s) => s.split(' ').map((q) => q.split(',').map(Number)), LOAF = [
  pairs('668,116 629,117 614,110 594,110 583,105 569,103 511,105 433,95 388,108 364,123 350,137 326,168 303,191 290,218 288,229 289,249 294,260 294,267 285,282 271,290 262,308 260,322 262,337 271,356 271,368 263,379 262,409 258,416 265,423 271,449 267,452 259,447 244,446 235,449 230,457 234,483 241,501 237,556 263,624 272,662 327,769 347,816 347,847 341,890 338,932 338,960 564,960 564,892 567,871 572,856 581,840 600,853 643,872 663,875 702,872'),
  pairs('668,116 699,109 713,101 733,94 759,87 797,86 827,90 858,90 885,94 903,101 917,111 931,126 950,127 958,122 985,135 1000,147 1014,163 1029,189 1034,208 1046,231 1049,249 1065,284 1064,303 1067,325 1071,335 1069,367 1072,386 1072,409 1070,416 1059,428 1048,468 1044,518 1033,555 1027,579 1014,593 986,638 971,653 959,679 930,709 914,721 912,730 918,732 929,725 947,708 982,656 1006,627 1022,614 1025,603 1041,576 1053,540 1059,531 1053,502 1054,474 1063,440 1071,424 1079,416 1100,409 1112,415 1112,463 1117,480 1128,501 1131,514 1130,528 1116,570 1106,628 1079,686 1044,778 1043,817 1054,900 1056,960 835,960 832,861 826,837 819,829 786,855 751,877 738,877 726,871 702,872')];
const speck = (i, n) => (Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1, rough = (i, n) => { const at = (w, q) => { const k = i / w, f = Math.floor(k); return mix(speck(f, q), speck(f + 1, q), smooth(0, 1, k - f)); }; return at(17, n) * .5 + at(7.3, n + 4) * .34 * (.4 + Math.abs(at(23, n + 6))) + at(2.1, n + 9) * .16; }; // the same unevenness every time
const TEAR = (() => { // from the notch at the top to the tip, along the split in the crust
  const key = pairs('668,116 674,165 696,228 718,288 742,344 765,396 782,450 781,510 768,580 757,640 742,695 726,745 712,810 702,872');
  return Array.from({ length: 181 }, (_, i) => { const y = mix(116, 872, i / 180), j = clamp(key.findIndex((q) => q[1] >= y), 1, 13), a = key[j - 1], b = key[j], e = Math.sin(i / 180 * Math.PI) ** .5; return [mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])) + e * (Math.sin(y * .043) * 7 + Math.sin(y * .107 + 2) * 5 + Math.sin(y * .257 + 1) * 3.2 + Math.sin(y * .61) * 1.8 + rough(i, 1) * 9), y]; });
})();
const inside = (i, d) => Math.sin(clamp((i - 3) / 174, 0, 1) * Math.PI) ** .45 * (86 + Math.sin(i * .11 + d * 2) * 13 + Math.sin(i * .29 + d) * 8 + Math.sin(i * .77 + d * 3) * 4 + rough(i, d + 3) * 22);
const PIVOT = [[452, 933], [945, 933]]; // each half turns about its own wrist

/* ---------- 4. bring water ---------- */
// The water runs downhill over the photo: dark cracks are low, pale ground is high. Every cell passes water to its lower neighbours
function pool(im, fit, W, H) {
  const c = sheet(W, H), g = c.getContext('2d', { willReadFrequently: true }), iw = im.naturalWidth, ih = im.naturalHeight, n = W * H; g.imageSmoothingQuality = 'high'; g.drawImage(im, fit[2] * iw, fit[3] * ih, fit[0] * iw, fit[1] * ih, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data, land = new Float32Array(n), w = new Float32Array(n), qx = new Float32Array(n), qy = new Float32Array(n), wet = new Float32Array(n), out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) land[i] = smooth(.08, .6, (p[i * 4] * .35 + p[i * 4 + 1] * .5 + p[i * 4 + 2] * .15) / 255);
  return {
    W, H, w, wet, out,
    add(x, y, r, much) { for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(W - 1, x + r); i++) { const d = Math.hypot(i - x, j - y) / r; if (d < 1) w[j * W + i] += much * (1 - d * d); } },
    step(sea) {
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { // how much crosses to the right and downwards
        const a = land[i] + w[i]; if (x < W - 1) { const q = qx[i] * .93 + (a - land[i + 1] - w[i + 1]) * .16; qx[i] = q > 0 ? Math.min(q, w[i] * .24) : Math.max(q, -w[i + 1] * .24); }
        if (y < H - 1) { const q = qy[i] * .93 + (a - land[i + W] - w[i + W]) * .16; qy[i] = q > 0 ? Math.min(q, w[i] * .24) : Math.max(q, -w[i + W] * .24); }
      }
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (x < W - 1) { w[i] -= qx[i]; w[i + 1] += qx[i]; } if (y < H - 1) { w[i] -= qy[i]; w[i + W] += qy[i]; } }
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
        const low = sea - land[i] - w[i]; if (low > 0) w[i] += low * .3; else if (w[i] > 0) w[i] = Math.max(0, w[i] - .0004); // the ground drinks a little
        const near = ((x ? wet[i - 1] : 0) + (x < W - 1 ? wet[i + 1] : 0) + (y ? wet[i - W] : 0) + (y < H - 1 ? wet[i + W] : 0)) * .25, now = Math.min(1, w[i] * 22); wet[i] = Math.max(now, wet[i] + Math.max(0, near - wet[i]) * .16); // and the damp creeps outwards
      }
    },
    read() { for (let i = 0, k = 0; i < n; i++, k += 4) { out[k] = land[i] + w[i]; out[k + 1] = w[i]; out[k + 2] = wet[i]; } return out; },
    wetPart() { let s = 0; for (let i = 0; i < n; i++) if (w[i] > .02) s++; return s / n; },
  };
}
const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uG,uW,uA,uS;uniform vec4 uCg,uCa;uniform vec2 uCell,uPx,uEnd;uniform float uT,uMirror,uAsp,uHas;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const vec3 L=vec3(.35,.5,.15);
vec4 soft(vec2 p){vec2 t=p/uCell-.5,i=floor(t),f=t-i,f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,a=w0+w1,b=1.-a,h0=(i-.5+w1/a)*uCell,h1=(i+1.5+w3/b)*uCell;return mix(mix(texture(uW,h1),texture(uW,vec2(h0.x,h1.y)),a.x),mix(texture(uW,vec2(h1.x,h0.y)),texture(uW,h0),a.x),a.y);} // rounds off the small cells the water is worked out in
float land(vec2 p){vec2 g=p*uCg.xy+uCg.zw;return smoothstep(.08,.60,mix(dot(textureLod(uG,g,2.).rgb,L),dot(textureLod(uG,g,4.).rgb,L),.6));}
float depth(vec2 p){vec4 q=soft(p);return min(q.r-land(p),q.g*4.-.03);}
float wave(vec2 p){return noise(p*5.+uT*vec2(.5,.3))*.55+noise(p*11.-uT*vec2(.6,.9))*.26+noise(p*23.+uT*vec2(-1.2,1.))*.11;}
void main(){
 vec2 g=v*uCg.xy+uCg.zw,p=v*vec2(uAsp,1.);vec4 q=soft(v);float d=depth(v),calm=1.-uMirror;
 vec2 e=uPx*2.5,slope=vec2(depth(v+vec2(e.x,0.))-depth(v-vec2(e.x,0.)),depth(v+vec2(0.,e.y))-depth(v-vec2(0.,e.y)));vec2 c=uCell*1.5;
 vec2 swell=vec2(soft(v+vec2(c.x,0.)).r-soft(v-vec2(c.x,0.)).r,soft(v+vec2(0.,c.y)).r-soft(v-vec2(0.,c.y)).r);
 float h=.004;vec2 fine=vec2(wave(p+vec2(h,0.))-wave(p-vec2(h,0.)),wave(p+vec2(0.,h))-wave(p-vec2(0.,h)))/(2.*h);
 float deep=smoothstep(.02,.35,d),rim=1.-smoothstep(.0,.045,d);vec2 n=(swell*1.1+fine*.055*(.35+.65*deep))*calm-slope/(length(slope)+.01)*rim*.5*calm; // the edge of the water is rounded
 vec3 dry=texture(uG,g).rgb;
 // damp ground is darker, with a ragged edge
 float damp=smoothstep(.16,.5,q.b+(noise(p*70.)-.5)*.20+(noise(p*19.)-.5)*.30);vec3 soil=dry*mix(vec3(1.),vec3(.60,.53,.47),damp);
 // through the water the ground bends, and browns with depth. Thin moving lines of light lie on it
 float ripple=pow(1.-abs(2.*noise(p*13.+fine*.10+uT*.35)-1.),3.)*pow(1.-abs(2.*noise(p*9.-uT*.28)-1.),1.5);
 vec3 under=texture(uG,g+n*.014).rgb*vec3(.60,.53,.47)*(1.+(ripple*.5-.08)*calm*(1.-smoothstep(.15,.9,d))*smoothstep(.02,.12,d));under=under*exp(-max(d,0.)*vec3(.9,1.25,1.75))+vec3(.225,.165,.105)*(1.-exp(-max(d,0.)*1.7));
 vec3 sky=textureLod(uS,clamp(vec2(.93-v.x*.86,.06+v.y*.88)+n*.26,0.,1.),1.4).rgb;sky=mix(vec3(dot(sky,L)),sky,.8)*1.22+.03;
 vec3 next=uHas>.5?texture(uA,clamp((v+n*.05)*uCa.xy+uCa.zw,0.,1.)).rgb:vec3(.35,.5,.5);next=mix(next,vec3(.016,.063,.051),clamp((v.y-uEnd.x)/(uEnd.y-uEnd.x),0.,1.)); // on a phone the photo stops part way down, so its reflection does too
 float turn=smoothstep(.12,.85,uMirror);sky=mix(sky,next,turn);float shine=mix(clamp(.27+.33*deep+dot(n,n)*1.6,0.,.8),1.,smoothstep(.3,1.,uMirror));
 vec3 water=mix(under,sky,shine);float sun=pow(max(dot(normalize(vec3(n*2.2,1.)),normalize(vec3(-.36,-.50,1.))),0.),160.);water+=vec3(1.,.96,.88)*sun*(.35+.65*deep)*calm;
 vec3 land3=soil*(1.-.35*smoothstep(-.10,.0,d)*damp);
 o=vec4(mix(land3,water,smoothstep(.0,.022,d)),1.);
}`;
function water(cv) {
  const gl = cv.getContext('webgl2', { antialias: false }); if (!gl) return null; const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(h)); return null; } gl.attachShader(pr, h); }
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['uG', 'uW', 'uA', 'uS', 'uCg', 'uCa', 'uCell', 'uPx', 'uEnd', 'uT', 'uMirror', 'uAsp', 'uHas'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  ['uG', 'uW', 'uA', 'uS'].forEach((n, i) => { gl.uniform1i(U[n], i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([120, 150, 170, 255])); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
  return { gl, U, put(i, im) { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }, map(q) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, q.W, q.H, 0, gl.RGBA, gl.FLOAT, q.read()); } };
}

/* ---------- 5. light the way ---------- */
// A photo of a hand holding a burning match, taken against black. The hand is cut out of it. The flame and its smoke only add light, so nothing dark comes with them
function burning(im) {
  const w = im.naturalWidth, h = im.naturalHeight, base = 424 * w / 460, c = sheet(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let k = 0; k < p.length; k += 4) { const m = Math.max(p[k], p[k + 1], p[k + 2], 1), fire = smooth(base + 12, base - 10, Math.floor(k / 4 / w)), solid = smooth(9, 88, m), a = mix(solid, m / 255 * smooth(8, 70, m), fire); for (let i = 0; i < 3; i++) p[k + i] = Math.min(255, mix(p[k + i] / Math.max(solid, .35), p[k + i] * 255 / m, fire)); p[k + 3] = a * 255; }
  g.putImageData(d, 0, 0); return c;
}
function match(c, S, x, y, s, t, a) { // x and y are where the flame sits on the match
  const m = S.hand, w = m.width, u = w / 460, ox = 246 * u, oy = Math.round(424 * u), k = s / u, f = S.flame ??= sheet(w, oy), q = f.getContext('2d'), n = 4, tall = 1 + Math.sin(t * 8.4) * .025 + Math.sin(t * 21) * .018; q.clearRect(0, 0, w, oy);
  for (let i = 0; i < oy; i += n) { const up = 1 - (i + n / 2) / oy; q.drawImage(m, 0, i, w, n, (Math.sin(t * 6.2 - up * 7) * 13 + Math.sin(t * 13.7 - up * 13) * 6 + Math.sin(t * 2.3 - up * 4) * 10) * up * up * u, i, w, n); } // it bends more towards the tip
  c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = a; c.drawImage(m, 0, oy, w, m.height - oy, -ox, 0, w, m.height - oy); c.globalAlpha = a * (.93 + Math.sin(t * 19) * .04 + Math.sin(t * 31) * .03); c.drawImage(f, -ox, -oy * tall, w, oy * tall + .6); c.restore();
}

const scenes = {
  // Tied hands in front of a classroom, with the rope pulled right across the screen
  rope: {
    hold: 1050,
    load(S) { S.im = photo('1556848525-a8bb4217a49a', `w=${S.m ? 1000 : 1500}`); S.pic = photo('1579692583151-7d8ea6fb212c', 'rect=500,0,900,3024&h=640'); }, // a phone gets a smaller photo, so the hands are cut out faster
    size(S) {
      const W = S.W = S.m ? Math.min(S.w * 1.9, S.h * 1.02) : Math.min(S.h * 1.44, S.w * .8), H = W / 1.5; S.cx = S.m ? S.w * .5 : S.w * .645; S.top = S.h - H * .985; S.wy = S.top + H * .665; S.mid = S.cx + W * .011;
      const rw = S.rw = W * .032, span = S.span = W * .137; S.shut = 1; S.vel = 0; S.lift = 0; S.loose = []; S.trail = []; S.turns = []; S.fresh = true;
      const line = (x0, y0, x1, y1) => { const n = Math.max(7, Math.round(Math.abs(x1 - x0) / (rw * 1.25))), sag = Math.abs(x1 - x0) * .03; return strand(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(x0, x1, u), mix(y0, y1, u) + sag * 4 * u * (1 - u)]; }), (i) => i === 0 || i === n); };
      S.sides = [line(-rw * 2, S.wy - rw * 1.1, S.mid - span * .9, S.wy - rw * .2), line(S.mid + span * .9, S.wy + rw * .5, S.w + rw * 2, S.wy - rw * .9)]; for (let i = 0; i < 60; i++) S.sides.forEach((r) => swing(r, 1 / 60, 620));
    },
    tie(S) { // four turns round the wrists, and the shadow they press into the skin
      const { rw, span, mid, wy, d } = S; S.fresh = false; S.turns = [0, 1, 2, 3].map((k) => coil(S, k, rw, span * (1 + (k - 1.5) * .022), rw * .62, (k % 2 ? 1 : -1) * rw * .13, mid, wy + (k - 1.5) * rw * .93 - rw * .3));
      const w = (span + rw * 3) * 2, h = rw * 10, c = sheet(w * d, h * d), g = c.getContext('2d'), x = mid - w / 2, y = wy - h / 2; g.scale(d, d); g.lineWidth = rw * .95; g.lineCap = 'round'; g.shadowOffsetX = 5000;
      for (const [blur, dy, a] of [[1.1, .34, .62], [.35, .16, .7]]) { g.shadowBlur = rw * blur * d; g.shadowOffsetY = rw * dy * d; g.shadowColor = `rgba(8,3,0,${a})`; for (const t of S.turns) { g.beginPath(); t.p.forEach((q) => g.lineTo(q.x - x - 5000 / d, q.y - y)); g.stroke(); } } S.press = { c, x, y, w, h };
    },
    hit(S, ax, ay, bx, by) { return [...S.turns, ...S.sides].find((r) => crosses(r.p, ax, ay, bx, by)); },
    down(S, x, y) { S.trail = [[x, y, 0]]; },
    move(S, x, y, ax, ay, held) {
      if (held) { S.trail.push([x, y, 0]); if (this.hit(S, ax, ay, x, y)) this.cut(S, (ax + x) / 2, (ay + y) / 2); return; }
      for (const r of S.sides) for (const q of r.p) if (!q.pin && Math.abs(q.x - x) < S.rw * 1.5 && Math.abs(q.y - y) < S.rw * 2.2) q.oy -= clamp(y - ay, -10, 10) * .35; // the rope trembles when touched
    },
    up(S, x, y, far) {
      if (far === Infinity && Math.abs(x - S.mid) < S.W * .3 && Math.abs(y - S.wy) < S.rw * 7) { S.trail = Array.from({ length: 7 }, (_, k) => [x + 24 - k * 8, S.wy - S.rw * 5 + k * S.rw * 1.7, 0]); this.cut(S, x, S.wy); return; } // an up or down swipe on a phone also scrolls the page, so the browser ends it early. It still cuts
      if (far < 8) { const r = S.rw * 1.6; if (this.hit(S, x - r, y - r, x + r, y + r) || this.hit(S, x + r, y - r, x - r, y + r)) this.cut(S, x, y); } },
    auto(S) { const r = S.rw, a = [S.mid + r * 3.6, S.wy - r * 7], b = [S.mid - r * 1.6, S.wy + r * 6.5]; let k = 0, was = a; S.run = (dt) => { k = Math.min(1, k + dt / .26); const n = [mix(a[0], b[0], k), mix(a[1], b[1], k)]; S.trail.push([...n, 0]); if (!S.state && this.hit(S, ...was, ...n)) this.cut(S, ...n); was = n; if (k >= 1) { if (!S.state) this.cut(S, S.mid, S.wy); S.run = null; } }; },
    cut(S, x, y) {
      if (S.state) return; begin(S); navigator.userActivation?.hasBeenActive && navigator.vibrate?.(30);
      const slice = (t, at) => { const n = clamp(at, 3, t.p.length - 4), part = (list, d, s) => { const r = { p: list.map((q) => ({ ...q, pin: false })), len: t.len }, m = r.p[r.p.length >> 1], vx = d * rnd(6, 13), vy = -rnd(3, 9), spin = d * rnd(.015, .05); r.p.s = s; r.p.forEach((q) => { q.ox = q.x - vx + spin * (q.y - m.y); q.oy = q.y - vy - spin * (q.x - m.x); }); (d < 0 ? r.p.at(-1) : r.p[0]).frayed = true; return r; }; S.loose.push(part(t.p.slice(0, n + 1), -1, rnd(0, 90)), part(t.p.slice(n), 1, rnd(0, 90))); dust(S, t.p[n].x, t.p[n].y, 13, '#a9936c', 'fibre'); };
      const turns = [...S.turns].sort((a, b) => Math.abs(a.p[9].y - y) - Math.abs(b.p[9].y - y)); turns.forEach((t, k) => later(S, k * .055, () => { slice(t, Math.round(clamp((x - t.p[0].x) / (t.p.at(-1).x - t.p[0].x), .25, .75) * 18)); S.turns.splice(S.turns.indexOf(t), 1); S.vel -= 1.4; }));
      later(S, .1, () => { S.sides.forEach((r, i) => { const n = r.p.length - 1, e = i ? 0 : n; r.p.forEach((q, k) => { const u = i ? 1 - k / n : k / n; q.ox = q.x + (i ? -1 : 1) * u * rnd(9, 13); q.oy = q.y + u * rnd(2, 7); }); r.p[e].pin = false; r.p[e].frayed = true; }); });
      later(S, .75, () => S.sides.forEach((r) => r.p.forEach((q) => { q.pin = false; })));
    },
    draw(S, dt, t) {
      const c = S.c, W = S.W, H = W / 1.5; if (!rope && ok(S.pic)) rope = twine(S.pic); if (!ok(S.im) || !rope) return; if (!S.half) { S.half = cutHands(S.im); S.el.classList.add('ready'); } if (S.fresh && !S.state) this.tie(S);
      const strain = S.state ? 0 : smooth(0, TURN, S.p), pull = S.state ? 0 : Math.sin(t * 2.1) * Math.sin(t * .73) * .018 + strain * (.045 + Math.sin(t * 31) * .008);
      S.vel += ((S.state ? -.62 : 1) - S.shut) * 46 * dt; S.vel *= Math.exp(-7.5 * dt); S.shut += S.vel * dt; S.lift += ((S.state ? 1 : 0) - S.lift) * Math.min(1, dt * 3.4);
      for (const r of S.sides) { swing(r, dt, S.state ? 2600 : 620); drawRope(c, r.p, S.rw); }
      const d = (S.shut - pull) * W * .112, turn = (1 - S.shut) * .055, grow = 1 + S.lift * .1;
      for (const [i, x, w, px, k] of [[1, S.cx + W * .01 - d, W * .49, .32, 1], [0, S.cx - W * .5 + d, W * .51, .27, -1]]) { c.save(); c.translate(x + W * px, S.top + H); c.rotate(turn * k); c.scale(grow, grow); c.drawImage(S.half[i], -W * px, -H, w, H); c.restore(); }
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(4,12,9,${.2 * (1 - S.lift)})`; c.fillRect(0, 0, S.w, S.h); if (S.press && S.turns.length) { c.globalAlpha = S.turns.length / 4; c.drawImage(S.press.c, S.press.x, S.press.y, S.press.w, S.press.h); c.globalAlpha = 1; } c.globalCompositeOperation = 'source-over'; // the room is dark until the hands are free
      const tight = 1 - strain * .035; for (const r of S.turns) c.drawImage(r.img, S.mid - (S.mid - r.x) * tight, r.y, r.w * tight, r.h); S.loose = S.loose.filter((r) => { swing(r, dt); drawRope(c, r.p, S.rw); return r.p.some((q) => q.y < S.h + 120); });
      slash(S, dt);
    },
  },

  // Your own two hands on a loaf, and the table it is shared at behind it
  bread: {
    hold: 1500,
    load(S) { S.in = photo('1783453412446-19757488374a', 'rect=0,1200,3000,2000&w=640'); },
    size(S) {
      const t = words(S), side = !S.m || S.w > S.h * 1.25, k = S.k = side ? Math.min((S.h - 58) / 848, (S.w - t.r - 52) / 905) : Math.min((S.w + 24) / 905, (S.h - t.b - 14) / 850), half = 452 * k;
      S.ox = (side ? clamp(S.w * .735, t.r + 30 + half, Math.max(t.r + 30 + half, S.w - 18 - half)) : S.w / 2) - 681 * k; S.oy = S.h - 933 * k; S.dark = side ? [t.r, 0] : [0, t.b]; S.gap = S.gv = S.force = S.fly = 0; S.half = null; S.im = $('.back img', S.el); S.front = $('.front', S.el); S.after = $('img', S.front); S.front.style.clipPath = '';
    },
    ready(S) {
      const { k, d } = S, w = 1400 * k, h = 933 * k, from = sheet(S.im.naturalWidth, S.im.naturalHeight), f0 = from.getContext('2d'), u = from.width / 1400; f0.translate(from.width, from.height); f0.rotate(Math.PI); f0.drawImage(S.im, 0, 0); // turned round once, then used everywhere
      const path = (g, ...lists) => { g.beginPath(); lists.forEach((l) => l.forEach((q) => g.lineTo(...q))); }, back = [...TEAR].reverse();
      // the table: the same photo, with clean wood where the loaf and hands were and more wood as far as the screen goes
      const T = sheet(S.w * d, S.h * d), g = T.getContext('2d'); g.scale(d, d); const tw = 520 * k, th = h * 1.001; for (let y = S.oy, r = 0; y > -th; y -= th, r++) for (let x = 0, i = 0; x < S.w; x += tw, i++) { g.save(); g.translate(x + (i % 2 ? tw : 0), y + (r % 2 ? th : 0)); g.scale(i % 2 ? -1 : 1, r % 2 ? -1 : 1); g.drawImage(from, 1142 * u, 0, 258 * u, from.height, 0, 0, tw + 1, th + 1); g.restore(); }
      const P = sheet(w * d, h * d), q = P.getContext('2d'); q.scale(k * d, k * d); q.drawImage(from, 0, 0, 1400, 933); q.globalCompositeOperation = 'destination-out'; q.shadowColor = '#000'; q.shadowBlur = 16 * k * d; for (const l of LOAF) { path(q, l, back); q.closePath(); q.fill(); } q.shadowBlur = 0;
      const fade = (a, b, x, y, X, Y) => { const f = q.createLinearGradient(x, y, X, Y); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); q.fillStyle = f; q.fillRect(0, 0, a, b); }; if (S.ox > 0) fade(170, 933, 0, 0, 170, 0); if (S.oy > 0) fade(1400, 70, 0, 0, 0, 70); g.drawImage(P, S.ox, S.oy, w, h);
      const [r, b] = S.dark, shade = (x, y, stops) => { const f = g.createLinearGradient(0, 0, x, y); stops.forEach(([s, a]) => f.addColorStop(s, `rgba(9,6,3,${a})`)); g.fillStyle = f; g.fillRect(0, 0, S.w, S.h); }; if (r) shade(r + 190, 0, [[0, .82], [.55, .72], [1, 0]]); else shade(0, b + 90, [[0, .9], [.7, .74], [1, 0]]); $('canvas.table', S.el)?.remove(); T.className = 'table'; $('.back', S.el).append(T);
      const make = (f) => { const o = sheet(w * d, (h + 24 * k) * d), z = o.getContext('2d'); z.scale(k * d, k * d); z.lineJoin = z.lineCap = 'round'; f(z); return o; };
      S.half = LOAF.map((line, i) => {
        const s = i ? -1 : 1, edge = TEAR.map(([x, y], n) => [x + s * inside(n, s), y]), rim = (z, list, all) => { for (const [n, col] of all) { z.beginPath(); list.forEach((p) => z.lineTo(...p)); z.strokeStyle = col; z.lineWidth = n; z.stroke(); } };
        const soft = (z, list, w, blur, col) => { z.save(); z.shadowColor = col; z.shadowBlur = blur * k * d; z.shadowOffsetX = 9000; z.translate(-9000 / (k * d), 0); z.beginPath(); list.forEach((p) => z.lineTo(...p)); z.lineWidth = w; z.stroke(); z.restore(); }; // a blurred line and nothing else
        const o = make((z) => { z.save(); path(z, line, (i ? back : back.map(([x, y]) => [x + 2.5, y]))); z.closePath(); z.clip(); z.drawImage(from, 0, 0, 1400, 933); z.drawImage(from, 0, from.height - 6 * u, from.width, 6 * u, 0, 930, 1400, 34); z.restore(); });
        const lip = make((z) => { z.save(); path(z, line, back); z.closePath(); z.clip(); soft(z, TEAR, 16, 16, 'rgba(52,22,4,.62)'); z.globalCompositeOperation = 'lighter'; soft(z, TEAR.map(([x, y], n) => [x - s * (1.5 + rough(n, 7)), y]), 2.2, 2.5, 'rgba(214,160,88,.5)'); z.restore(); });
        const dough = make((z) => { const W = 190, H = W * S.in.naturalHeight / S.in.naturalWidth; for (let r = 0; r < 7; r++) for (let q = 0; q < 2; q++) { z.save(); z.translate(724 + s * (W * q - 128) + s * (q ? W : 0), 92 + H * r + (r % 2 ? H : 0)); z.scale(s * (q ? -1 : 1), r % 2 ? -1 : 1); z.drawImage(S.in, 0, 0, W + 1, H + 1); z.restore(); } });
        const crumb = make((z) => { // the soft inside: it comes apart in rounded lumps
          path(z, TEAR.map(([x, y], n) => [x - s * 34 * smooth(0, 14, n) * smooth(180, 160, n), y]), [...edge].reverse()); z.closePath(); z.fill(); edge.forEach(([x, y], n) => { const r = (3 + Math.abs(speck(n, 5 + i)) ** 2 * 13) * smooth(2, 16, n) * smooth(178, 162, n); z.beginPath(); z.arc(x - s * r * .2, y + speck(n, 8) * 4, r, 0, 7); z.fill(); });
          z.globalCompositeOperation = 'source-in'; z.drawImage(dough, 0, 0, 1400, 957); z.globalCompositeOperation = 'source-atop'; soft(z, edge, 70, 60, 'rgba(74,34,8,.42)'); soft(z, edge.map(([x, y]) => [x + s * 6, y]), 9, 12, 'rgba(48,20,4,.4)'); soft(z, TEAR, 26, 22, 'rgba(56,24,4,.6)');
        });
        const under = sheet((w + 80) * d, (h + 104) * d), z = under.getContext('2d'); z.scale(d, d); z.shadowColor = 'rgba(0,0,0,.85)'; z.shadowBlur = 34 * k * d; z.shadowOffsetX = 9000; z.shadowOffsetY = 12 * k * d; z.translate(40 - 9000 / d, 40); z.drawImage(o, 0, 0, w, h + 24 * k); return { o, lip, crumb, under, i, s: -s };
      });
    },
    at(S, i) { const s = i ? 1 : -1, e = S.fly ** 2.2, a = s * (S.gap * .085 + e * .62), [px, py] = PIVOT[i], x = S.ox + px * S.k + s * (S.gap * 32 * S.k + e * (S.w * .62 + 420 * S.k)), y = S.oy + py * S.k + e * 120 * S.k, C = Math.cos(a), N = Math.sin(a); return { x, y, a, px: px * S.k, py: py * S.k, of: ([u, v]) => { const m = (u - px) * S.k, n = (v - py) * S.k; return [x + m * C - n * N, y + m * N + n * C]; } }; },
    near(S, x, y) { return Math.hypot(x - S.ox - 667 * S.k, y - S.oy - 500 * S.k) < 470 * S.k; },
    down(S, x, y) { S.from = this.near(S, x, y) ? x : null; S.stage.classList.toggle('held', S.from !== null); },
    move(S, x, y, ax, ay, held) { if (!held || S.from === null) return; S.force = clamp(Math.abs(x - S.from) / (400 * S.k), 0, 1) * .75; if (S.force > .5) this.tear(S); },
    up(S, x, y, far) { S.force = 0; S.stage.classList.remove('held'); if (far < 8 && this.near(S, x, y)) this.auto(S); },
    auto(S) { S.run = (dt) => { S.force = Math.min(.55, S.force + dt * .95); if (S.force >= .5) { S.run = null; this.tear(S); } }; },
    tear(S) { if (S.state) return; begin(S); S.stage.classList.remove('held'); navigator.userActivation?.hasBeenActive && navigator.vibrate?.(25); for (let i = 0; i < 90; i++) { const [x, y] = TEAR[Math.floor(rnd(8, 172))], a = rnd(0, 6.3), v = rnd(12, 260); S.bits.push({ x: S.ox + (x + rnd(-26, 26)) * S.k, y: S.oy + y * S.k, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rnd(.5, 1.9) * (Math.random() < .12 ? 1.6 : 1), r: a, life: rnd(.6, 1.5), color: ['#d9bd86', '#b98a4c', '#8a5a26', '#ead3a2'][i % 4], kind: 'crumb' }); } },
    draw(S, dt, t) {
      const c = S.c; if (!ok(S.im) || !ok(S.in)) return; if (!S.half) this.ready(S);
      const idle = S.el.classList.contains('used') ? 0 : .1 * Math.max(0, Math.sin(t * 1.55)) ** 4, want = S.state ? 1 : Math.max(S.force, smooth(.04, TURN, S.p) * .24, idle); S.gv += ((want - S.gap) * (S.state ? 90 : 190) - S.gv * (S.state ? 13 : 20)) * dt; S.gap += S.gv * dt; if (S.state && S.clock > .7 && (S.clock > 5 || ok(S.after))) S.fly = Math.min(1, S.fly + dt / .95);
      if (S.fly >= 1) { S.front.style.clipPath = 'none'; return; } const wide = 1 - (1 - clamp(S.gap / .8, 0, 1)) ** 2, two = [this.at(S, 0), this.at(S, 1)], w = 1400 * S.k, h = 957 * S.k, put = (m, im, x, y, W, H) => { c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.drawImage(im, x - m.px, y - m.py, W, H); c.restore(); };
      S.half.forEach((q, i) => { if (S.gap > .004) put(two[i], q.under, -40, -40, w + 80, 933 * S.k + 104); }); if (wide > 0) S.half.forEach((q, i) => put(two[i], q.crumb, q.s * (1 - wide) * 104 * S.k, 0, w, h)); S.half.forEach((q, i) => put(two[i], q.o, 0, 0, w, h)); if (S.gap > .004) { c.globalAlpha = smooth(0, .16, S.gap); S.half.forEach((q, i) => put(two[i], q.lip, 0, 0, w, h)); c.globalAlpha = 1; }
      if (S.fly) { // the photo opens along the same tear, all the way up and down the screen
        const o = smooth(0, .28, S.fly), side = (i) => { const l = TEAR.filter((_, n) => n % 5 === 0).map((q) => { const b = [S.ox + q[0] * S.k, S.oy + q[1] * S.k], p = two[i].of(q); return [mix(b[0], p[0], o), mix(b[1], p[1], o)]; }); return [[l[0][0], -4], ...l, [l.at(-1)[0], S.h + 4]]; };
        S.front.style.clipPath = `polygon(${[...side(0), ...side(1).reverse()].map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()})`;
      }
    },
  },

  // Hold on: colour comes back with every heartbeat, and fades when you let go
  hold: {
    hold: 1000,
    size(S) { const im = $('.grey img', S.el); S.grip = spot(im, .455, .66, 1.5); S.x = S.grip.x; S.y = S.grip.y; S.k = S.rad = S.next = 0; S.beat = 9; S.far = Math.hypot(S.w, S.h); css(S, '--rad', '0px'); },
    down(S, x, y) { S.x = x; S.y = y; S.held = true; S.next = 0; },
    move(S, x, y, ax, ay, held) { if (held) { S.x = x; S.y = y; } },
    up(S, x, y, far, ms) { S.held = false; if (!S.state) $('.note', S.el).textContent = ms < 350 ? 'Keep pressing.' : 'Don’t let go yet.'; },
    auto(S) { S.x = S.grip.x; S.y = S.grip.y; S.held = S.self = true; S.next = 0; },
    draw(S, dt) {
      const floor = smooth(.05, TURN, S.p) * .97; if (!S.state) { S.k = S.held ? S.k + dt / (S.self ? 1.7 : 2.5) : Math.max(0, S.k - dt * .5); S.k = Math.max(S.k, floor); if (S.k >= 1) { S.held = S.self = false; css(S, '--x', S.x + 'px'); css(S, '--y', S.y + 'px'); begin(S); } }
      if ((S.next -= dt) <= 0) { S.next = S.held ? .72 : 1; S.beat = 0; if (S.held && !S.self) navigator.userActivation?.hasBeenActive && navigator.vibrate?.([18, 70, 12]); }
      S.beat += dt; const b = Math.exp(-((S.beat - .09) ** 2) / .005) + Math.exp(-((S.beat - .31) ** 2) / .008) * .6, on = S.k > .01 || S.state; if (!on && S.rad < S.w * .12) { S.x += (S.grip.x - S.x) * Math.min(1, dt * 6); S.y += (S.grip.y - S.y) * Math.min(1, dt * 6); } // left alone, the small hand still has a pulse
      const goal = on ? (S.state ? 1.2 : Math.min(1, S.k + b * .07)) ** 1.35 * S.far + 150 : 128 + b * 34; S.rad += (goal - S.rad) * Math.min(1, dt * (goal > S.rad ? 8 : 3)); css(S, '--rad', S.rad.toFixed(1) + 'px'); css(S, '--x', S.x.toFixed(1) + 'px'); css(S, '--y', S.y.toFixed(1) + 'px'); css(S, '--beat', (1 + b * (on ? .013 : .005)).toFixed(4));
      if (S.held) { const c = S.c, r = S.h * .5, f = c.createRadialGradient(S.x, S.y, 0, S.x, S.y, r); f.addColorStop(0, `rgba(255,186,120,${.1 + b * .12})`); f.addColorStop(1, 'rgba(255,170,100,0)'); c.fillStyle = f; c.fillRect(S.x - r, S.y - r, r * 2, r * 2); }
    },
  },

  // Water finds the cracks first, and shows what could be there
  water: {
    hold: 1500, gl: true,
    load(S) { S.sky = photo('1534088568595-a066f410bcda', 'w=900'); S.fix = 0; },
    size(S) {
      S.im = $('.back img', S.el); S.next = $('.front img', S.el); S.pool = null; S.up = S.calm = 0; S.drip = .5; S.el.classList.remove('calm'); S.hint = { x: (S.m ? .5 : .64) * S.w, y: (S.m ? .66 : .58) * S.h };
      const fit = (im, r) => { const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(parseFloat), bw = im.offsetWidth, bh = im.offsetHeight, k = Math.max(bw / r, bh), u = bw / (k * r), v = bh / k; return [u * S.w / bw, v * S.h / bh, (1 - u) * px / 100, (1 - v) * py / 100]; }; S.fitG = fit(S.im, 1.5); S.fitA = fit(S.next, 1.5);
    },
    pour(S, x, y, r, much) { const q = S.pool; if (!q) return; const k = q.W / S.w; for (let i = 0; i < 4; i++) q.add((x + rnd(-r, r)) * k, (y + rnd(-r, r)) * k, rnd(1.4, 3), much * rnd(.5, 1.2)); if (!S.state && q.wetPart() > .3) this.flood(S); },
    down(S, x, y) { this.pour(S, x, y, 16, .5); },
    move(S, x, y, ax, ay) { const n = clamp(Math.round(Math.hypot(x - ax, y - ay) / 14), 1, 12); for (let i = 1; i <= n; i++) this.pour(S, mix(ax, x, i / n), mix(ay, y, i / n), 15, .13); },
    auto(S) { let k = 0; S.run = (dt) => { k += dt / 1.15; const x = S.w * (S.m ? .1 + .8 * k : .3 + .62 * k), y = S.h * (.64 + Math.sin(k * 7) * .2); this.pour(S, x, y, 24, .34); if (k >= 1) { S.run = null; this.flood(S); } }; },
    flood(S) { if (S.state) return; begin(S); later(S, 1.95, () => S.el.classList.add('calm')); },
    draw(S, dt, t) {
      if (S.w3 === undefined) S.w3 = water(S.cv); const W = S.w3; if (!W) { if (S.state) S.el.classList.add('calm'); return; } if (!ok(S.im)) return; const { gl, U } = W;
      if (S.wet !== S.im.currentSrc) { W.put(0, S.im); S.wet = S.im.currentSrc; } if (!S.has && ok(S.next)) { W.put(2, S.next); S.has = true; } if (!S.blue && ok(S.sky)) { W.put(3, S.sky); S.blue = true; }
      if (!S.pool) { const n = Math.sqrt(S.m ? 17000 : 40000), r = Math.sqrt(S.w / S.h); S.pool = pool(S.im, S.fitG, Math.round(n * r), Math.round(n / r)); }
      const q = S.pool; if (!S.state && !S.el.classList.contains('used') && (S.drip -= dt) < 0) { S.drip = rnd(.5, 1.3); q.add((S.hint.x + rnd(-70, 70)) * q.W / S.w, (S.hint.y + rnd(-40, 40)) * q.W / S.w, 2.2, .55); } // a few drops fall by themselves
      if (S.state) { S.up = Math.min(1, S.up + dt / 1.35); if (S.clock > 1) S.calm = Math.min(1, S.calm + dt / .95); } const sea = S.state ? mix(.12, 1.5, smooth(0, 1, S.up)) : mix(-.05, .3, smooth(.06, TURN, S.p)); for (let i = clamp(Math.round(dt * 130), 1, 4); i; i--) q.step(sea); W.map(q);
      gl.viewport(0, 0, S.cv.width, S.cv.height); gl.uniform4fv(U.uCg, S.fitG); gl.uniform4fv(U.uCa, S.fitA); gl.uniform2f(U.uCell, 1 / q.W, 1 / q.H); gl.uniform2f(U.uPx, 1 / S.cv.width, 1 / S.cv.height); gl.uniform2f(U.uEnd, ...(S.m ? [.42, .635] : [2, 3])); gl.uniform1f(U.uT, t % 1000); gl.uniform1f(U.uMirror, S.state ? smooth(.45, 1, S.up) * .6 + smooth(0, 1, S.calm) * .4 : 0); gl.uniform1f(U.uAsp, S.w / S.h); gl.uniform1f(U.uHas, S.has ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  },

  // Darkness, and a match to find him with
  light: {
    hold: 1000,
    load(S) { S.pic = photo('1655754300005-1a54325e133d', 'rect=1900,0,2300,4000&h=800'); },
    size(S) {
      const im = $('.back img', S.el), tall = matchMedia('(max-width:900px) and (orientation:portrait)').matches; S.slide = S.state ? 1 : 0; S.drop = 0; if (tall) { const H = Math.min(S.w * 1.28, S.h * .66), T = $('.then', S.el).offsetTop + 36 - H * .815; css(S, '--Hh', H + 'px'); css(S, '--T', T + 'px'); S.drop = clamp(S.h - 40 - T - H * .815, 0, S.h * .36); }
      css(S, '--drop', S.drop * (1 - S.slide) + 'px'); S.base = spot(im, .754, .725, 1.5); S.wick = { x: S.base.x, y: S.base.y + S.drop * (1 - S.slide) }; S.home = tall ? { x: S.w * .22, y: S.wick.y - 10 } : { x: S.w * .5, y: S.h * .74 }; S.at = { ...S.home }; S.aim = { ...S.home }; S.lit = 0; S.mine = -9; S.reach = tall ? S.h * .28 : S.h * .6; S.s = tall ? .44 : clamp(S.h * .00092, .4, .74); },
    down(S, x, y) { this.move(S, x, y); }, move(S, x, y) { S.aim = { x, y: y - (S.touch ? 118 : 62) * S.s / .56 }; S.mine = S.age; }, // the pointer is where the thumb is
    auto(S) { S.mine = -9; let k = 0; const a = { ...S.at }; S.run = (dt) => { k = Math.min(1, k + dt / 1.25); const e = smooth(0, 1, k); S.aim = { x: mix(a.x, S.wick.x, e), y: mix(a.y, S.wick.y, e) - Math.sin(e * 3.14) * S.h * .03 }; if (k >= 1) S.run = null; }; },
    draw(S, dt, t) {
      const c = S.c, i = $('.back img', S.el); if (!S.fix && ok(i)) { S.fix = true; this.size(S); } if (!S.hand && ok(S.pic)) S.hand = burning(S.pic);
      if (!S.state && !S.run && S.age - S.mine > 1.2) { const u = smooth(.03, TURN, S.p); S.aim = { x: mix(S.home.x, S.wick.x, u) + Math.sin(t * .8) * S.w * .018 * (1 - u), y: mix(S.home.y, S.wick.y, u) + Math.sin(t * 1.3) * S.h * .014 * (1 - u) }; }
      if (S.drop && S.state === 2 && S.slide < 1) { S.slide = Math.min(1, S.slide + dt / .7); const y = S.drop * (1 - smooth(0, 1, S.slide)); css(S, '--drop', y + 'px'); S.wick.y = S.base.y + y; }
      const q = S.at, k = Math.min(1, dt * 9); q.x += (S.aim.x - q.x) * k; q.y += (S.aim.y - q.y) * k; const near = Math.hypot(q.x - S.wick.x, q.y - S.wick.y); if (!S.state && near < Math.max(52, S.w * .04)) begin(S);
      if (S.state) S.lit = Math.min(1, S.lit + dt / 1.7); const flick = 1 + Math.sin(t * 11) * .015 + Math.sin(t * 27) * .012, own = 1 - smooth(.25, .75, S.lit), hole = (x, y, r, a) => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(0,0,0,${a})`); f.addColorStop(.45, `rgba(0,0,0,${a * .74})`); f.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = f; c.fillRect(0, 0, S.w, S.h); };
      if (S.lit < 1) { c.fillStyle = 'rgba(3,6,5,.985)'; c.fillRect(0, 0, S.w, S.h); c.globalCompositeOperation = 'destination-out'; hole(q.x, q.y - 40 * S.s, S.reach * flick, .96); if (S.lit) { hole(S.wick.x, S.wick.y, S.lit ** 1.7 * Math.hypot(S.w, S.h) * 1.25 + 40, 1); hole(S.wick.x, S.wick.y, S.lit ** 1.7 * Math.hypot(S.w, S.h) * 1.9 + 40, 1); } }
      c.globalCompositeOperation = 'lighter'; const glow = (x, y, r, a) => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(255,150,46,${a})`); f.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = f; c.fillRect(0, 0, S.w, S.h); }; if (own > 0) glow(q.x, q.y - 60 * S.s, S.reach * .8 * flick, .17 * own); if (S.lit) glow(S.wick.x, S.wick.y, S.h * .6 * flick, .11 * S.lit); c.globalCompositeOperation = 'source-over';
      if (own > 0 && S.hand) match(c, S, q.x, q.y, S.s, t, own);
    },
  },
};

/* ---------- shared by every scene ---------- */
function dust(S, x, y, n, color, kind) { for (let i = 0; i < n; i++) S.bits.push({ x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: rnd(-190, 190), vy: rnd(-250, 60), s: rnd(.6, 1.5), r: rnd(0, 6), turn: rnd(-6, 6), l: rnd(3, 11), life: rnd(.7, 1.6), color, kind }); }
function bits(S, dt) {
  const c = S.c; S.bits = S.bits.filter((b) => (b.life -= dt) > 0);
  for (const b of S.bits) {
    const f = Math.exp((b.kind === 'crumb' ? -4.5 : -2.6) * dt); b.vx *= f; b.vy *= f; if (b.kind === 'fibre') { b.vy += 420 * dt; b.r += b.turn * dt; } b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = clamp(b.life * 2, 0, 1); c.fillStyle = c.strokeStyle = b.color;
    if (b.kind === 'crumb') { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(b.x + Math.cos(b.r + i * 1.05) * b.s * (1 + Math.sin(b.r * 9 + i * 2.4) * .35), b.y + Math.sin(b.r + i * 1.05) * b.s * .8); c.fill(); }
    else { const x = Math.cos(b.r) * b.l, y = Math.sin(b.r) * b.l; c.lineWidth = b.s; c.beginPath(); c.moveTo(b.x - x, b.y - y); c.quadraticCurveTo(b.x + y * .5, b.y - x * .5, b.x + x, b.y + y); c.stroke(); }
  } c.globalAlpha = 1;
}
function slash(S, dt) { // a thin line of light follows the hand that cuts
  const c = S.c, p = S.trail = S.trail.filter((q) => (q[2] += dt) < .16); c.lineCap = 'round'; for (let i = 1; i < p.length; i++) { const k = (1 - p[i][2] / .16) * (i / p.length); c.strokeStyle = `rgba(255,250,240,${.85 * k})`; c.lineWidth = 3.4 * k + .3; c.beginPath(); c.moveTo(p[i - 1][0], p[i - 1][1]); c.lineTo(p[i][0], p[i][1]); c.stroke(); }
}
function begin(S) { S.state = 1; S.clock = 0; S.el.classList.add('going', 'used'); clearTimeout(S.timer); S.timer = setTimeout(() => settle(S), calm ? 0 : scenes[S.id].hold); }
function settle(S) { S.state = 2; S.el.classList.add('going', 'done'); if (S.keys) { S.keys = false; setTimeout(() => $('.then h2', S.el).focus({ preventScroll: true }), 500); } }
function undo(S) { clearTimeout(S.timer); S.state = 0; S.clock = 0; S.passed = S.held = S.self = false; S.run = null; S.todo = []; S.bits = []; S.el.classList.remove('going', 'done', 'used', 'calm'); size(S); }
function play(S) { if (S.state || S.run) return; S.el.classList.add('used'); if (calm) { begin(S); S.el.classList.add('calm'); S.fly = S.gap = S.lit = S.slide = 1; css(S, '--drop', '0px'); if (S.id === 'bread') S.front.style.clipPath = 'none'; css(S, '--rad', '9999px'); S.todo = []; return; } scenes[S.id].auto(S); wake(); }
function size(S) {
  S.w = S.stage.clientWidth; S.h = S.stage.clientHeight; S.m = innerWidth <= 900; const k = scenes[S.id], d = S.d = Math.min(devicePixelRatio || 1, k.gl ? 1.35 : 1.6); S.cv.width = Math.round(S.w * d); S.cv.height = Math.round(S.h * d); if (S.c) S.c.setTransform(d, 0, 0, d, 0, 0);
  k.size(S); if (S.state) { S.fly = S.gap = S.up = S.calm = S.lit = 1; S.shut = -.62; S.fresh = false; S.turns = []; S.sides = []; if (S.id === 'bread') S.front.style.clipPath = 'none'; if (S.id === 'water') S.el.classList.add('calm'); }
}
const all = $$('.scene').map((el, i) => { const cv = $('canvas', el), S = { el, i, id: el.dataset.scene, stage: $('.stage', el), cv, state: 0, p: 0, age: 0, clock: 0, bits: [], todo: [] }; if (!scenes[S.id].gl) S.c = cv.getContext('2d'); return S; });

for (const S of all) {
  const k = scenes[S.id]; let last = null, held = false, far = 0, t0 = 0;
  const at = (e) => { const r = S.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, busy = (e) => S.state || S.run || S.self || e.target.closest('a,button');
  S.stage.addEventListener('pointerdown', (e) => { if (busy(e) || e.button) return; S.touch = e.pointerType !== 'mouse'; last = at(e); held = true; far = 0; t0 = performance.now(); try { S.stage.setPointerCapture(e.pointerId); } catch {} S.el.classList.add('used'); k.down?.(S, ...last); wake(); });
  S.stage.addEventListener('pointermove', (e) => { if (S.state || S.run || S.self) return; const n = at(e); S.touch = e.pointerType !== 'mouse'; if (last) { far += Math.hypot(n[0] - last[0], n[1] - last[1]); k.move?.(S, ...n, ...last, held); if (!held && far > 60 && /water|light/.test(S.id)) S.el.classList.add('used'); } last = n; });
  const end = (e) => { if (!held) return; held = false; if (!S.state) k.up?.(S, ...last, e.type === 'pointerup' ? far : Infinity, performance.now() - t0); }; for (const n of ['pointerup', 'pointercancel']) S.stage.addEventListener(n, end); S.stage.addEventListener('pointerleave', () => { if (!held) last = null; });
  S.stage.addEventListener('contextmenu', (e) => { if (S.touch && !S.state) e.preventDefault(); }); $$('img', S.stage).forEach((i) => { i.draggable = false; });
  const b = $('.do', S.el); b.addEventListener('click', (e) => { S.keys = !e.detail; play(S); });
  if (S.id === 'hold') { b.addEventListener('pointerdown', () => { if (!S.state) { S.held = true; S.x = S.grip.x; S.y = S.grip.y; S.next = 0; S.el.classList.add('used'); } }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, () => { if (!S.self) S.held = false; }); }
}

let running = false, before = 0;
function wake() { if (!running) { running = true; before = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  const dt = clamp((now - before) / 1000, .001, 1 / 24), t = now / 1000; before = now; let busy = false;
  for (const S of all) if (S.vis && !(S.state === 2 && S.clock > 4.5 && S.id !== 'light')) {
    busy = true; S.age += dt; if (S.state) S.clock += dt; if (S.run) S.run(dt); S.todo = S.todo.filter((j) => (j.t -= dt) > 0 || (j.f(), false)); if (S.c) S.c.clearRect(0, 0, S.w, S.h); scenes[S.id].draw(S, calm ? .001 : dt, calm ? 0 : t); if (S.c) bits(S, dt);
  }
  if (busy) requestAnimationFrame(tick); else running = false;
}
// Scrolling: how far each scene has gone, and whether it should play by itself
const free = $('#free');
function paint() {
  const vh = innerHeight;
  for (const S of all) {
    const r = S.el.getBoundingClientRect(), span = S.el.offsetHeight - S.h; S.p = span > 60 ? clamp(-r.top / span, 0, 1) : clamp((vh * .3 - r.top) / (S.h * .8), 0, 1); S.vis = r.bottom > -40 && r.top < vh + 40;
    if (S.p > TURN) { S.passed = true; if (!S.state) { if (S.p >= 1 || !S.vis) { S.state = 1; size(S); S.clock = 9; S.el.classList.add('calm', 'used'); settle(S); } else play(S); } else if (S.state === 1 && S.p > .85) settle(S); } else if (S.state === 2 && S.passed && S.p < .1) undo(S);
  }
  const f = free.getBoundingClientRect(); if (f.top < vh && f.bottom > 0) free.style.setProperty('--drift', clamp(vh - f.top, 0, vh * 2) * .07); wake();
}
const near = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { const S = all.find((q) => q.el === e.target); scenes[S.id].load?.(S); $$('img', S.el).forEach((i) => { i.loading = 'eager'; }); near.unobserve(S.el); } }, { rootMargin: '160% 0px' }); all.forEach((S) => { size(S); near.observe(S.el); });
const sizes = new ResizeObserver((list) => { for (const e of list) { const S = all.find((q) => q.stage === e.target); if (S.w !== S.stage.clientWidth || S.h !== S.stage.clientHeight) { if (!S.state) S.bits = []; size(S); } } paint(); }); all.forEach((S) => sizes.observe(S.stage));
document.fonts?.ready.then(() => all.forEach((S) => { if (!S.state) size(S); })); addEventListener('load', () => all.forEach((S) => { if (!S.state) size(S); }));
addEventListener('scroll', paint, { passive: true }); paint();
