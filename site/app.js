// The story: five things to do with your own hands. Each scene draws on its own canvas and runs only while it is on screen.
// Nobody has to do anything: a scene also plays by itself when the visitor keeps scrolling or presses its button.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TURN = .42; // how far through its scroll a scene plays by itself
const photo = (id, w) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.onload = wake; i.src = `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`; return i; };
const ok = (i) => i && i.complete && i.naturalWidth > 0;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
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
// One twist of rope, drawn once and stamped along every strand
const twist = (() => {
  const c = sheet(64, 64), g = c.getContext('2d');
  g.beginPath(); g.moveTo(2, 60); g.bezierCurveTo(4, 34, 20, 16, 44, 3); g.bezierCurveTo(58, 0, 63, 6, 61, 12); g.bezierCurveTo(56, 34, 42, 50, 22, 61); g.bezierCurveTo(12, 65, 3, 65, 2, 60); g.closePath();
  const f = g.createLinearGradient(0, 0, 0, 64); f.addColorStop(0, '#9b7d4d'); f.addColorStop(.28, '#ecd19b'); f.addColorStop(.62, '#b18d57'); f.addColorStop(1, '#46331b'); g.fillStyle = f; g.fill(); g.clip();
  for (let i = 0; i < 26; i++) { const o = rnd(-22, 22); g.strokeStyle = i % 2 ? '#fff2cf38' : '#2d1f0e42'; g.lineWidth = rnd(.6, 1.8); g.beginPath(); g.moveTo(4 + o, 62); g.bezierCurveTo(10 + o, 36, 24 + o, 18, 50 + o, 2); g.stroke(); }
  g.strokeStyle = '#2a1c0c'; g.lineWidth = 3.5; g.stroke(); return c;
})();
function drawRope(c, p, w, round) {
  const path = new Path2D(); p.forEach((q, i) => (i ? path.lineTo(q.x, q.y) : path.moveTo(q.x, q.y))); c.lineCap = c.lineJoin = 'round';
  for (const [k, col, dy] of [[2, '#00000014', .22], [1.6, '#00000022', .17], [1.24, '#00000048', .1], [.92, '#4f3a1d', 0]]) { c.save(); c.translate(0, w * dy); c.strokeStyle = col; c.lineWidth = w * k; c.stroke(path); c.restore(); }
  const step = w * .4; let left = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, r = Math.atan2(dy, dx); let s = left;
    for (; s < d; s += step) { c.save(); c.translate(a.x + dx * s / d, a.y + dy * s / d); c.rotate(r); c.drawImage(twist, -w * .52, -w * .52, w * 1.04, w * 1.04); c.restore(); }
    left = s - d;
  }
  if (round) { const g = c.createLinearGradient(p[0].x, 0, p.at(-1).x, 0); for (const [s, a] of [[0, .92], [.06, .55], [.17, 0], [.83, 0], [.94, .55], [1, .92]]) g.addColorStop(s, `rgba(14,8,2,${a})`); c.strokeStyle = g; c.lineWidth = w * 1.05; c.stroke(path); }
  for (const [e, n] of [[p[0], p[1]], [p.at(-1), p.at(-2)]]) if (e.frayed && n) { // loose fibres at a cut end
    const r = Math.atan2(e.y - n.y, e.x - n.x); c.strokeStyle = '#e2c78f'; c.lineWidth = Math.max(1, w * .07);
    for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(e.x, e.y); c.quadraticCurveTo(e.x + Math.cos(r + k * .1) * w * .5, e.y + Math.sin(r + k * .1) * w * .5, e.x + Math.cos(r + k * .2) * w * (.8 + (k & 1) * .3), e.y + Math.sin(r + k * .2) * w * (.8 + (k & 1) * .3)); c.stroke(); }
  }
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
  const tone = Uint8ClampedArray.from({ length: 256 }, (_, v) => 255 * (v / 255) ** .84 * 1.16);
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
    const near = warm[y * w + x]; let a = Math.max(smooth(7, 24, p[k] - p[k + 2]), smooth(26, 38, near)); if (y > from) a = mix(a, smooth(4.5, 15, near), clamp((y - from) / (110 * z), 0, 1));
    p[k] = tone[p[k]]; p[k + 1] = tone[p[k + 1]]; p[k + 2] = tone[p[k + 2]]; p[k + 3] = a * 255;
  }
  // a shiny nail can look as grey as the wall, so small gaps inside the hands are filled in
  const seen = new Uint8Array(w * h), q = new Int32Array(w * h); let n = 0; const add = (j) => { if (!seen[j] && p[j * 4 + 3] < 200) { seen[j] = 1; q[n++] = j; } };
  for (let i = 0; i < w * h; i++) { if (seen[i] || p[i * 4 + 3] > 199) continue; let k = n = 0; add(i); while (k < n) { const j = q[k++], x = j % w; if (x) add(j - 1); if (x < w - 1) add(j + 1); if (j >= w) add(j - w); if (j < w * h - w) add(j + w); } if (n < 400 * z) for (k = 0; k < n; k++) p[q[k] * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(0, h * .72, 0, h); f.addColorStop(0, '#07110e00'); f.addColorStop(1, '#07110ecc'); g.fillStyle = f; g.fillRect(0, 0, w, h); // the arms come out of the dark
  return [[0, 765 * z], [765 * z, 735 * z]].map(([x, n]) => { const c = sheet(n, h), q = c.getContext('2d'); q.shadowColor = '#000b'; q.shadowBlur = 34 * z; q.drawImage(o, x, 0, n, h, 0, 0, n, h); return c; });
}
// Does the stroke from a to b cross this strand? Returns the index of the point after the crossing
function crosses(p, ax, ay, bx, by) {
  for (let i = 1; i < p.length; i++) {
    const c = p[i - 1], d = p[i], q = (bx - ax) * (d.y - c.y) - (by - ay) * (d.x - c.x); if (!q) continue;
    const t = ((c.x - ax) * (d.y - c.y) - (c.y - ay) * (d.x - c.x)) / q, u = ((c.x - ax) * (by - ay) - (c.y - ay) * (bx - ax)) / q; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return i;
  } return 0;
}

/* ---------- 2. break the bread ---------- */
// The line the loaf tears along, following the split in its crust, and how far the soft inside shows past it. The loaf's radius is 1
const TEAR = (() => {
  const key = [[-.37, -1.04], [-.32, -.7], [-.25, -.46], [-.15, -.22], [-.08, .01], [-.13, .26], [-.19, .5], [-.235, .73], [-.26, 1.04]];
  return Array.from({ length: 161 }, (_, i) => { const y = mix(-1.04, 1.04, i / 160), j = clamp(key.findIndex((q) => q[1] >= y), 1, 8), a = key[j - 1], b = key[j]; return [mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])) + Math.sin(y * 15) * .012 + Math.sin(y * 38 + 2) * .009 + Math.sin(y * 91 + 1) * .006 + Math.sin(y * 167) * .004, y]; });
})();
const inside = (y, d) => Math.sin(clamp((y + .9) / 1.83, 0, 1) * Math.PI) ** .5 * (.2 + Math.sin(y * 7 + d * 2) * .018 + Math.sin(y * 21 + d) * .015 + Math.sin(y * 52 + d * 3) * .008 + Math.sin(y * 118) * .004);

/* ---------- 4. bring water ---------- */
const VERT = `#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uG,uM,uA;uniform vec4 uCg,uCa,uR[8];uniform vec2 uEnd;uniform float uT,uUp,uCalm,uAsp,uHas;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const vec3 L=vec3(.35,.5,.15);
void main(){
 vec2 g=v*uCg.xy+uCg.zw;vec3 dry=texture(uG,g).rgb;float low=dot(textureLod(uG,g,2.5).rgb,L),h=smoothstep(.10,.60,mix(dot(dry,L),low,.62)); // cracks are dark, so they are the lowest places
 float pour=texture(uM,v).r,deep=pour*1.55+uUp*1.5-h*1.12-.13;
 vec2 n=.42*(vec2(noise(v*vec2(uAsp,1.)*8.+uT*.55),noise(v*vec2(uAsp,1.)*8.+9.-uT*.5))-.5);
 for(int i=0;i<8;i++){vec4 r=uR[i];if(r.w<=0.)continue;vec2 d=(v-r.xy)*vec2(uAsp,1.);float l=length(d),e=l-r.z*.42;n+=normalize(d+1e-4)*sin(e*85.)*exp(-abs(e)*26.)*r.w*exp(-r.z*1.9);}
 n*=1.-uCalm;
 vec3 sky=uHas>.5?texture(uA,clamp((v+n*.05)*uCa.xy+uCa.zw,0.,1.)).rgb:vec3(.35,.62,.66);
 sky=mix(sky,vec3(.016,.063,.051),clamp((v.y-uEnd.x)/(uEnd.y-uEnd.x),0.,1.)); // on a phone the photo stops part way down and fades out, so its reflection does too
 vec3 blue=mix(vec3(.03,.22,.27),vec3(.46,.76,.80),clamp(.22*dot(sky,L)+.62*noise(v*vec2(uAsp,1.)*4.+uT*.22)*noise(v*9.-uT*.15)+.30*(1.-v.y)*noise(v*3.+4.),0.,1.));
 sky=mix(blue,sky,smoothstep(.3,1.,uUp)); // blue at first; the reflection comes with the flood
 vec3 water=mix(vec3(.02,.17,.17),sky,mix(.66,1.,uCalm))+smoothstep(.16,.42,n.x+n.y)*.34*(1.-uCalm);
 float w=smoothstep(0.,.07,deep),lip=w*(1.-smoothstep(.07,.26,deep))*(1.-uCalm);
 vec3 c=mix(dry,dry*vec3(.5,.45,.41),smoothstep(-.42,.02,deep));o=vec4(mix(c,water*(1.-lip*.55),w),1.);
}`;
function water(cv) {
  const gl = cv.getContext('webgl2', { antialias: false }); if (!gl) return null; const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(h)); return null; } gl.attachShader(pr, h); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n), U = Object.fromEntries(['uG', 'uM', 'uA', 'uCg', 'uCa', 'uR', 'uEnd', 'uT', 'uUp', 'uCalm', 'uAsp', 'uHas'].map((n) => [n, u(n)])), tex = {};
  ['uG', 'uM', 'uA'].forEach((n, i) => { tex[n] = gl.createTexture(); gl.uniform1i(U[n], i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
  return { gl, U, put(i, im, mip) { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } } };
}

/* ---------- 5. light the way ---------- */
function flame(c, x, y, s, t) {
  const sway = Math.sin(t * 9) * .05 + Math.sin(t * 23) * .03, tall = 1 + Math.sin(t * 17) * .05 + Math.sin(t * 31) * .03;
  c.save(); c.translate(x, y); c.scale(s, s * tall); c.globalCompositeOperation = 'lighter';
  for (const [w, h, col] of [[.42, 1.25, '#ff7a1866'], [.31, 1.05, '#ffab2ecc'], [.19, .74, '#fff1c4']]) { const f = c.createLinearGradient(0, .12, 0, -h); f.addColorStop(0, '#2b6cff55'); f.addColorStop(.22, col); f.addColorStop(1, '#ff6a0000'); c.fillStyle = f; c.beginPath(); c.moveTo(0, .14); c.bezierCurveTo(w * 1.25, .1, w * .95, -h * .5, sway * h * 2, -h); c.bezierCurveTo(-w * .95, -h * .5, -w * 1.25, .1, 0, .14); c.fill(); }
  c.restore();
}

const scenes = {
  // Tied hands in front of a classroom. The rope runs right across the screen, and its labels say what it is made of
  rope: {
    hold: 1050,
    load(S) { S.im = photo('1556848525-a8bb4217a49a', S.m ? 1000 : 1500); }, // a phone gets a smaller photo, so the hands are cut out faster
    size(S) {
      const W = S.W = S.m ? Math.min(S.w * 1.9, S.h * 1.02) : Math.min(S.h * 1.44, S.w * .8), H = W / 1.5; S.cx = S.m ? S.w * .5 : S.w * .645; S.top = S.h - H * .985; S.wy = S.top + H * .665;
      const rw = S.rw = W * .032, span = W * .122, mid = S.cx + W * .011; S.shut = 1; S.vel = 0; S.lift = 0; S.loose = []; S.trail = []; S.mid = mid;
      S.turns = Array.from({ length: 4 }, (_, k) => { const y = S.wy + (k - 1.5) * rw * .95, sp = span + (k - 1.5) * W * .004, tilt = (k % 2 ? 1 : -1) * rw * .17; return strand(Array.from({ length: 19 }, (_, i) => { const u = i / 9 - 1; return [mid + u * sp, y + (1 - u * u) * rw * .55 + u * tilt - Math.abs(u) ** 6 * rw * .5]; }), () => true); });
      const line = (x0, y0, x1, y1) => { const n = Math.max(7, Math.round(Math.abs(x1 - x0) / (rw * 1.25))), sag = Math.abs(x1 - x0) * .035; return strand(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(x0, x1, u), mix(y0, y1, u) + sag * 4 * u * (1 - u)]; }), (i) => i === 0 || i === n); };
      S.sides = [line(-rw * 2, S.wy - rw * 1.1, mid - span * .97, S.wy - rw * .2), line(mid + span * .97, S.wy + rw * .5, S.w + rw * 2, S.wy - rw * .9)]; for (let i = 0; i < 60; i++) S.sides.forEach((r) => swing(r, 1 / 60, 620));
      const fs = S.fs = S.m ? 13 : clamp(S.w * .0128, 15, 21), put = (side, x, word) => { S.c.font = `800 ${fs}px "Libre Franklin",sans-serif`; const half = S.c.measureText(word).width / 2 + fs * .85; x = clamp(x, half + 5, S.w - half - 5); const p = S.sides[side].p, i = clamp(p.findIndex((k) => k.x > x), 1, p.length - 1), a = p[i - 1], b = p[i], t = (x - a.x) / (b.x - a.x), q = { get x() { return mix(a.x, b.x, t); }, get y() { return mix(a.y, b.y, t); } }; const h = fs * 2.75, s = fs * rnd(1.1, 1.7); return { q, word, w: half * 2, h, s, len: s + h / 2, x: q.x, y: q.y + s + h / 2, ox: q.x, oy: q.y + s + h / 2 }; };
      const arm = S.cx - W * .2, end = S.cx + W * .285; S.tags = S.m ? [put(0, arm * .5, 'Fees'), put(1, S.w - (S.w - end) * .42, 'Hunger')] : [put(0, arm * .22, 'School fees'), put(0, arm * .53, 'The long walk'), put(0, arm - fs * 4.4, 'No books'), put(1, mix(end, S.w, .52), 'Hunger')];
      css(S, '--hx', mid + 'px'); css(S, '--hy', S.wy + 'px');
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
      const slice = (t, at) => { const n = clamp(at, 3, t.p.length - 4), part = (list, d) => { const r = { p: list.map((q) => ({ ...q, pin: false })), len: t.len }, m = r.p[r.p.length >> 1], vx = d * rnd(6, 13), vy = -rnd(3, 9), spin = d * rnd(.015, .05); r.p.forEach((q) => { q.ox = q.x - vx + spin * (q.y - m.y); q.oy = q.y - vy - spin * (q.x - m.x); }); (d < 0 ? r.p.at(-1) : r.p[0]).frayed = true; return r; }; S.loose.push(part(t.p.slice(0, n + 1), -1), part(t.p.slice(n), 1)); dust(S, t.p[n].x, t.p[n].y, 11, '#dcc18a', 'fibre'); };
      const turns = [...S.turns].sort((a, b) => Math.abs(a.p[9].y - y) - Math.abs(b.p[9].y - y)); turns.forEach((t, k) => later(S, k * .055, () => { slice(t, Math.round(clamp((x - t.p[0].x) / (t.p.at(-1).x - t.p[0].x), .25, .75) * 18)); S.turns.splice(S.turns.indexOf(t), 1); S.vel -= 1.4; }));
      later(S, .1, () => { S.sides.forEach((r, i) => { const n = r.p.length - 1, e = i ? 0 : n; r.p.forEach((q, k) => { const u = i ? 1 - k / n : k / n; q.ox = q.x + (i ? -1 : 1) * u * rnd(9, 13); q.oy = q.y + u * rnd(2, 7); }); r.p[e].pin = false; r.p[e].frayed = true; }); });
      later(S, .75, () => S.sides.forEach((r) => r.p.forEach((q) => { q.pin = false; })));
    },
    draw(S, dt, t) {
      const c = S.c, W = S.W, H = W / 1.5; if (!ok(S.im)) return; if (!S.half) { S.half = cutHands(S.im); S.el.classList.add('ready'); }
      const strain = S.state ? 0 : smooth(0, TURN, S.p), pull = S.state ? 0 : Math.sin(t * 2.1) * Math.sin(t * .73) * .018 + strain * (.045 + Math.sin(t * 31) * .008);
      S.vel += ((S.state ? -.62 : 1) - S.shut) * 46 * dt; S.vel *= Math.exp(-7.5 * dt); S.shut += S.vel * dt; S.lift += ((S.state ? 1 : 0) - S.lift) * Math.min(1, dt * 3.4);
      for (const r of S.sides) { swing(r, dt, S.state ? 2600 : 620); drawRope(c, r.p, S.rw); }
      for (const g of S.tags) { const vx = (g.x - g.ox) * .985, vy = (g.y - g.oy) * .985; g.ox = g.x; g.oy = g.y; g.x += vx + Math.sin(t * .9 + g.w) * .012; g.y += vy + 2600 * dt * dt; const dx = g.x - g.q.x, dy = g.y - g.q.y, l = Math.hypot(dx, dy) || 1; g.x = g.q.x + dx / l * g.len; g.y = g.q.y + dy / l * g.len; }
      const d = (S.shut - pull) * W * .112, turn = (1 - S.shut) * .055, grow = 1 + S.lift * .1;
      for (const [i, x, w, px, k] of [[1, S.cx + W * .01 - d, W * .49, .32, 1], [0, S.cx - W * .5 + d, W * .51, .27, -1]]) { c.save(); c.translate(x + W * px, S.top + H); c.rotate(turn * k); c.scale(grow, grow); c.drawImage(S.half[i], -W * px, -H, w, H); c.restore(); }
      for (const g of S.tags) this.tag(S, g);
      for (const r of S.turns) drawRope(c, r.p, S.rw * (1 - strain * .1), true); S.loose = S.loose.filter((r) => { swing(r, dt); drawRope(c, r.p, S.rw); return r.p.some((q) => q.y < S.h + 120); });
      slash(S, dt);
    },
    tag(S, g) { // a paper label tied to the rope
      const c = S.c, { w, h, s, q } = g, k = h * .3, y = s + h * .2; c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.x - g.x, g.y - q.y));
      const plate = () => { c.beginPath(); c.moveTo(-w / 2 + k, s); c.lineTo(w / 2 - k, s); c.lineTo(w / 2, s + k); c.lineTo(w / 2, s + h); c.lineTo(-w / 2, s + h); c.lineTo(-w / 2, s + k); c.closePath(); c.fill(); };
      c.fillStyle = '#0003'; c.translate(4, 6); plate(); c.translate(-2, -3); plate(); c.translate(-2, -3); const f = c.createLinearGradient(0, s, 0, s + h); f.addColorStop(0, '#fbf5e6'); f.addColorStop(1, '#ead9b4'); c.fillStyle = f; plate();
      c.fillStyle = '#b98d4a'; c.beginPath(); c.arc(0, y, h * .115, 0, 7); c.fill(); c.fillStyle = '#231a10'; c.beginPath(); c.arc(0, y, h * .06, 0, 7); c.fill();
      c.strokeStyle = '#efe2c4'; c.lineWidth = 1.7; c.beginPath(); c.ellipse(0, 0, S.rw * .16, S.rw * .6, .12, 0, 7); c.moveTo(-S.rw * .1, S.rw * .5); c.lineTo(0, y); c.lineTo(S.rw * .12, S.rw * .5); c.stroke();
      c.fillStyle = '#0a2e27'; c.font = `800 ${S.fs}px "Libre Franklin",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g.word, 0, s + h * .64); c.restore();
    },
  },

  // A loaf that pulls apart, with the table it is shared at behind it
  bread: {
    hold: 1500,
    load(S) { S.im = photo('1589367920969-ab8e050bbb04', 1000); S.in = photo('1742845834625-4c68792709f1', 600); },
    size(S) {
      const t = words(S); S.R = S.m ? Math.min(S.w * .42, S.h * .25, (S.h - t.b - 34) / 2) : Math.min(S.h * .4, S.w * .25, (S.w - t.r - 44) / 2); S.cx = S.m ? S.w * .5 : clamp(S.w * .7, t.r + 26 + S.R, S.w - 16 - S.R); S.cy = S.m ? clamp(S.h * .69, t.b + 20 + S.R, S.h - 12 - S.R) : S.h * .53; S.gap = S.gv = S.force = S.fly = 0; S.half = null; S.front = $('.front', S.el); S.front.style.clipPath = ''; css(S, '--hx', S.cx + S.R * .12 + 'px'); css(S, '--hy', S.cy + 'px'); },
    ready(S) {
      const k = S.R * S.d, D = k * 2.4, make = (f) => { const o = sheet(D, D), g = o.getContext('2d'); g.translate(D / 2, D / 2); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; f(g); return o; }, trace = (g, list) => { g.beginPath(); list.forEach((q) => g.lineTo(...q)); };
      const disc = make((g) => { g.drawImage(S.im, -494 / 442, -814 / 442, 1000 / 442, 1500 / 442); let f = g.createRadialGradient(-.1, -.14, .5, 0, 0, 1); f.addColorStop(0, '#1c0b0000'); f.addColorStop(.62, '#1c0b0030'); f.addColorStop(1, '#1c0b00d9'); g.fillStyle = f; g.fillRect(-1.2, -1.2, 2.4, 2.4); g.globalCompositeOperation = 'destination-in'; f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(.968, '#000'); f.addColorStop(.995, '#0000'); g.fillStyle = f; g.fillRect(-1.2, -1.2, 2.4, 2.4); });
      const tw = .5 * k, th = tw * S.in.naturalHeight / S.in.naturalWidth, tile = sheet(tw, th * 2), z = tile.getContext('2d'); z.drawImage(S.in, 0, 0, tw, th); z.save(); z.translate(0, th * 2); z.scale(1, -1); z.drawImage(S.in, 0, 0, tw, th); z.restore(); z.globalCompositeOperation = 'screen'; z.fillStyle = '#6a583a'; z.fillRect(0, 0, tw, th * 2); // mirrored, so it repeats without a seam
      S.half = [-1, 1].map((d) => {
        const edge = TEAR.map(([x, y]) => [x - d * inside(y, d), y]), out = make((g) => { trace(g, TEAR); g.lineTo(d * 1.2, 1.2); g.lineTo(d * 1.2, -1.2); g.closePath(); g.save(); g.clip(); g.drawImage(disc, -1.2, -1.2, 2.4, 2.4); g.restore(); g.globalCompositeOperation = 'source-atop'; for (const [w, a] of [[.07, .2], [.035, .45], [.016, .8]]) { trace(g, TEAR); g.strokeStyle = `rgba(66,30,6,${a})`; g.lineWidth = w; g.stroke(); } });
        const crumb = make((g) => { trace(g, TEAR.map(([x, y]) => [x + d * .32, y])); [...edge].reverse().forEach((q) => g.lineTo(...q)); g.closePath(); g.clip(); const h = 2 * .5 * th / tw; for (let y = -1.05; y < 1.05; y += h) for (const x of [-.62, -.12, .38]) g.drawImage(tile, x, y, .501, h + .001); for (const [w, a] of [[.2, .12], [.12, .16], [.06, .22], [.02, .4]]) { trace(g, edge); g.strokeStyle = `rgba(74,36,8,${a})`; g.lineWidth = w; g.stroke(); } for (const [w, a] of [[.1, .2], [.05, .3]]) { trace(g, TEAR); g.strokeStyle = `rgba(52,24,4,${a})`; g.lineWidth = w; g.stroke(); } });
        const s = sheet(D * 1.2, D * 1.2), q = s.getContext('2d'); q.shadowColor = '#000d'; q.shadowBlur = k * .16; q.shadowOffsetX = D * 3 + k * .03; q.shadowOffsetY = k * .09; q.drawImage(out, D * .1 - D * 3, D * .1); return { o: out, s, crumb, d };
      }); S.D = S.R * 2.4;
    },
    down(S, x, y) { S.from = Math.hypot(x - S.cx, y - S.cy) < S.R * 1.25 ? x : null; S.stage.classList.toggle('held', S.from !== null); },
    move(S, x, y, ax, ay, held) { if (!held || S.from === null) return; S.force = clamp(Math.abs(x - S.from) / (S.R * .95), 0, 1) * .75; if (S.force > .5) this.tear(S); },
    up(S, x, y, far) { S.force = 0; S.stage.classList.remove('held'); if (far < 8 && Math.hypot(x - S.cx, y - S.cy) < S.R) this.auto(S); },
    auto(S) { S.run = (dt) => { S.force = Math.min(.55, S.force + dt * .95); if (S.force >= .5) { S.run = null; this.tear(S); } }; },
    tear(S) { if (S.state) return; begin(S); S.stage.classList.remove('held'); navigator.userActivation?.hasBeenActive && navigator.vibrate?.(25); for (let i = 0; i < 110; i++) { const y = rnd(-.8, .8), a = rnd(0, 6.3), v = rnd(20, 330); S.bits.push({ x: S.cx - S.R * .14 + rnd(-20, 20), y: S.cy + y * S.R, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rnd(.8, 3.4), r: a, life: rnd(.5, 1.25), color: ['#f1dcae', '#d9ae69', '#a86f2c', '#fff4d8'][i % 4], kind: 'crumb' }); } },
    draw(S, dt, t) {
      const c = S.c, R = S.R; if (!ok(S.im) || !ok(S.in)) return; if (!S.half) this.ready(S);
      const want = S.state ? 1 : Math.max(S.force, smooth(.04, TURN, S.p) * .2); S.gv += ((want - S.gap) * (S.state ? 90 : 190) - S.gv * (S.state ? 13 : 20)) * dt; S.gap += S.gv * dt; if (S.state && S.clock > .62) S.fly = Math.min(1, S.fly + dt / .85);
      const e = S.fly ** 2.4, sep = S.gap * R * .33, away = e * (S.w * .62 + R * 1.4), wide = smooth(.02, .7, S.gap);
      for (const h of S.half) { c.save(); c.translate(S.cx + h.d * (sep + away), S.cy); c.rotate(h.d * S.gap * .1); c.drawImage(h.s, -S.D * .6, -S.D * .6, S.D * 1.2, S.D * 1.2); c.restore(); }
      for (const h of S.half) {
        c.save(); c.translate(S.cx + h.d * (sep + away), S.cy); c.rotate(h.d * S.gap * .1);
        if (wide > 0) { c.save(); c.beginPath(); c.arc(0, 0, R * .95, 0, 7); c.clip(); c.drawImage(h.crumb, -S.D / 2 + h.d * (1 - wide) * .25 * R, -S.D / 2, S.D, S.D); c.restore(); } // the inside slides out from under the crust as the loaf opens
        c.drawImage(h.o, -S.D / 2, -S.D / 2, S.D, S.D); c.restore();
      }
      if (S.fly >= 1) S.front.style.clipPath = 'none'; else if (S.fly) { // the photo opens along the same tear, all the way up and down the screen
        const o = smooth(0, .3, S.fly), side = (d) => Array.from({ length: 41 }, (_, i) => { const y = S.h * i / 40, v = (y - S.cy) / R, x = TEAR[Math.round(clamp((v + 1.04) / 2.08, 0, 1) * 160)][0] + (Math.abs(v) > 1.04 ? Math.sin(v * 23) * .012 : 0); return `${(S.cx + (x - d * .1 * S.gap * v * o) * R + d * (sep + away) * o).toFixed(1)}px ${y.toFixed(1)}px`; });
        S.front.style.clipPath = `polygon(${[...side(-1), ...side(1).reverse()].join()})`;
      }
    },
  },

  // Hold on: colour comes back with every heartbeat, and fades when you let go
  hold: {
    hold: 1000,
    size(S) { const im = $('.grey img', S.el); S.grip = spot(im, .455, .66, 1.5); S.x = S.grip.x; S.y = S.grip.y; S.k = S.rad = S.goal = S.front = 0; S.beats = []; S.next = 0; S.line = S.m ? S.h * .86 : S.h * .84; S.far = Math.hypot(S.w, S.h); css(S, '--rad', '0px'); css(S, '--hx', S.x + 'px'); css(S, '--hy', S.y + 'px'); },
    down(S, x, y) { S.x = x; S.y = y; S.held = true; S.next = 0; },
    move(S, x, y, ax, ay, held) { if (held) { S.x = x; S.y = y; } },
    up(S, x, y, far, ms) { S.held = false; if (!S.state) $('.note', S.el).textContent = ms < 350 ? 'Keep pressing.' : 'Don’t let go yet.'; },
    auto(S) { S.x = S.grip.x; S.y = S.grip.y; S.held = S.self = true; S.next = 0; },
    draw(S, dt, t) {
      const c = S.c, floor = smooth(.05, TURN, S.p) * .97; if (!S.state) { S.k = S.held ? S.k + dt / (S.self ? 1.7 : 2.5) : Math.max(0, S.k - dt * .5); S.k = Math.max(S.k, floor); if (S.k >= 1) { S.held = S.self = false; css(S, '--x', S.x + 'px'); css(S, '--y', S.y + 'px'); begin(S); } }
      if ((S.next -= dt) <= 0 && (S.k > .01 || S.state)) { S.next = .6; S.beats.push({ a: 0 }); S.goal = S.state ? 1.2 : Math.min(1, S.k + .14); if (S.held && !S.self) navigator.userActivation?.hasBeenActive && navigator.vibrate?.([18, 70, 12]); }
      if (S.k <= .01) S.goal = 0; else if (!S.held && !S.state) S.goal = Math.min(S.goal, S.k + .14); S.rad += (S.goal ** 1.35 * S.far - S.rad) * Math.min(1, dt * 7); css(S, '--rad', S.rad + 'px'); css(S, '--x', S.x + 'px'); css(S, '--y', S.y + 'px');
      S.beats = S.beats.filter((b) => (b.a += dt) < 2.6); const b0 = S.beats.at(-1)?.a ?? 9; css(S, '--beat', 1 + Math.exp(-((b0 - .07) ** 2) / .004) * .012 + Math.exp(-((b0 - .27) ** 2) / .006) * .007);
      const g = (x, m, s) => Math.exp(-(((x - m) / s) ** 2)), amp = S.m ? 52 : 96, V = Math.max(620, S.w * .75), shape = (s) => amp * (g(s, 44, 13) * .13 - g(s, 13, 4) * .16 + g(s, 0, 5.5) - g(s, -13, 6) * .33 + g(s, -58, 19) * .22);
      S.front = S.k > .01 || S.state ? S.front + V * dt : Math.max(0, S.front - V * dt * 1.6); const wave = (x) => S.beats.reduce((y, b) => { const s = Math.abs(x - S.x) - V * b.a; return Math.abs(s) < 110 ? y - shape(s) * clamp(1.15 - b.a * .35, 0, 1) : y; }, 0);
      const trace = (a, b, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = a; x <= b; x += 2) { const y = S.line + wave(x) + Math.sin(x * .9 + t * 3) * .25; x === a ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); };
      c.lineJoin = c.lineCap = 'round'; trace(0, S.w, 2.5, '#8d9b96'); const a = Math.max(0, Math.round(S.x - S.front)), z = Math.min(S.w, S.x + S.front); if (S.front > 3) { trace(a, z, 13, '#f5ad1f30'); trace(a, z, 4, '#ffc552'); }
      for (const b of S.beats) if (b.a < .9 && (S.held || S.state)) { c.strokeStyle = `rgba(255,214,130,${.55 * (1 - b.a / .9)})`; c.lineWidth = 3; c.beginPath(); c.arc(S.x, S.y, 30 + b.a * 230, 0, 7); c.stroke(); }
      if (S.held) { c.fillStyle = '#ffc55238'; c.beginPath(); c.arc(S.x, S.y, 34 + Math.exp(-b0 * 6) * 9, 0, 7); c.fill(); }
    },
  },

  // Water finds the cracks first, and shows what could be there
  water: {
    hold: 1500, gl: true,
    load(S) { S.im = photo('1527640261556-520575081576', 1600); S.sky = photo('1622182474215-e74d12074fcc', 1400); },
    size(S) {
      S.mask = sheet(192, Math.max(60, 192 * S.h / S.w)); const g = S.g = S.mask.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 192, S.mask.height); S.up = S.calm = 0; S.rings = []; S.seen = new Set(); S.el.classList.remove('calm'); css(S, '--hx', (S.m ? .5 : .62) * S.w + 'px'); css(S, '--hy', (S.m ? .62 : .5) * S.h + 'px');
      const fit = (im, r) => { const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(parseFloat), bw = im.offsetWidth, bh = im.offsetHeight, k = Math.max(bw / r, bh), u = bw / (k * r), v = bh / k; return [u * S.w / bw, v * S.h / bh, (1 - u) * px / 100, (1 - v) * py / 100]; }; S.fitG = fit($('.back img', S.el), 1.5); S.fitA = fit($('.front img', S.el), 1.5);
    },
    pour(S, x, y, r = .1) { const g = S.g, k = 192 / S.w, R = 192 * r * (S.m ? 1.9 : 1), f = g.createRadialGradient(x * k, y * k, 0, x * k, y * k, R); f.addColorStop(0, '#fff8'); f.addColorStop(1, '#fff0'); g.fillStyle = f; g.fillRect(0, 0, 192, S.mask.height); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) S.seen.add(`${Math.floor(x / S.w * 12) + i},${Math.floor(y / S.h * 7) + j}`); const l = S.rings.at(-1); if (!l || Math.hypot(l.x - x, l.y - y) > S.w * .05) { S.rings.push({ x, y, a: 0 }); if (S.rings.length > 8) S.rings.shift(); } if (S.seen.size > (S.m ? 46 : 56)) this.flood(S, x, y); },
    down(S, x, y) { this.pour(S, x, y, .13); }, move(S, x, y) { this.pour(S, x, y, .085); },
    auto(S) { let k = 0; S.run = (dt) => { k += dt / 1.1; const x = S.w * (S.m ? .1 + .8 * k : .3 + .62 * k), y = S.h * (.62 + Math.sin(k * 7) * .22); this.pour(S, x, y, .11); if (k >= 1) { S.run = null; this.flood(S, x, y); } }; },
    flood(S) { if (S.state) return; begin(S); later(S, 1.95, () => S.el.classList.add('calm')); },
    draw(S, dt, t) {
      if (S.w3 === undefined) S.w3 = water(S.cv); const W = S.w3; if (!W) { if (S.state) S.el.classList.add('calm'); return; } if (!ok(S.im)) return; const { gl, U } = W;
      if (!S.wet) { W.put(0, S.im, true); S.wet = true; } if (!S.has && ok(S.sky)) { W.put(2, S.sky); S.has = true; }
      const g = S.g; g.globalAlpha = .05; g.drawImage(S.mask, -1.5, -1, 195, S.mask.height + 2); g.globalAlpha = 1; W.put(1, S.mask);
      if (S.state) { S.up = Math.min(1.1, S.up + dt / 1.25); if (S.clock > 1) S.calm = Math.min(1, S.calm + dt / .95); } else S.up += (smooth(.05, TURN, S.p) * .42 - S.up) * Math.min(1, dt * 5);
      S.rings.forEach((r) => { r.a += dt; }); const R = new Float32Array(32); S.rings.forEach((r, i) => R.set([r.x / S.w, r.y / S.h, r.a, r.a < 2.4 ? .8 : 0], i * 4));
      gl.viewport(0, 0, S.cv.width, S.cv.height); gl.uniform4fv(U.uCg, S.fitG); gl.uniform4fv(U.uCa, S.fitA); gl.uniform4fv(U.uR, R); gl.uniform2f(U.uEnd, ...(S.m ? [.42, .635] : [2, 3])); gl.uniform1f(U.uT, t % 1000); gl.uniform1f(U.uUp, S.up); gl.uniform1f(U.uCalm, smooth(0, 1, S.calm)); gl.uniform1f(U.uAsp, S.w / S.h); gl.uniform1f(U.uHas, S.has ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  },

  // Darkness, and a match to find him with
  light: {
    hold: 1000,
    size(S) {
      const im = $('.back img', S.el), tall = matchMedia('(max-width:900px) and (orientation:portrait)').matches; S.slide = S.state ? 1 : 0; S.drop = 0; if (tall) { const H = Math.min(S.w * 1.28, S.h * .66), T = $('.then', S.el).offsetTop + 36 - H * .815; css(S, '--Hh', H + 'px'); css(S, '--T', T + 'px'); S.drop = clamp(S.h - 40 - T - H * .815, 0, S.h * .36); }
      css(S, '--drop', S.drop * (1 - S.slide) + 'px'); S.base = spot(im, .754, .725, 1.5); S.wick = { x: S.base.x, y: S.base.y + S.drop * (1 - S.slide) }; S.home = tall ? { x: S.w * .2, y: S.wick.y + 24 } : { x: S.w * .5, y: S.h * .86 }; S.at = { ...S.home }; S.aim = { ...S.home }; S.lit = 0; S.mine = -9; S.reach = tall ? S.h * .28 : S.h * .6; },
    down(S, x, y) { this.move(S, x, y); }, move(S, x, y) { S.aim = { x: x - 4, y: y - (S.touch ? 74 : 40) }; S.mine = S.age; },
    auto(S) { S.mine = -9; let k = 0; const a = { ...S.at }; S.run = (dt) => { k = Math.min(1, k + dt / 1.25); const e = smooth(0, 1, k); S.aim = { x: mix(a.x, S.wick.x, e), y: mix(a.y, S.wick.y, e) - Math.sin(e * 3.14) * S.h * .03 }; if (k >= 1) S.run = null; }; },
    draw(S, dt, t) {
      const c = S.c, i = $('.back img', S.el); if (!S.fix && ok(i)) { S.fix = true; this.size(S); }
      if (!S.state && !S.run && S.age - S.mine > 1.2) { const u = smooth(.03, TURN, S.p); S.aim = { x: mix(S.home.x, S.wick.x, u) + Math.sin(t * .8) * S.w * .018 * (1 - u), y: mix(S.home.y, S.wick.y, u) + Math.sin(t * 1.3) * S.h * .014 * (1 - u) }; }
      if (S.drop && S.state === 2 && S.slide < 1) { S.slide = Math.min(1, S.slide + dt / .7); const y = S.drop * (1 - smooth(0, 1, S.slide)); css(S, '--drop', y + 'px'); S.wick.y = S.base.y + y; }
      const q = S.at, k = Math.min(1, dt * 9); q.x += (S.aim.x - q.x) * k; q.y += (S.aim.y - q.y) * k; const near = Math.hypot(q.x - S.wick.x, q.y - S.wick.y); if (!S.state && near < Math.max(52, S.w * .04)) { begin(S); dust(S, S.wick.x, S.wick.y, 34, '#ffd98a', 'spark'); }
      if (S.state) S.lit = Math.min(1, S.lit + dt / 1.7); const flick = 1 + Math.sin(t * 11) * .015 + Math.sin(t * 27) * .012, own = 1 - smooth(.25, .75, S.lit), hole = (x, y, r, a) => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(0,0,0,${a})`); f.addColorStop(.45, `rgba(0,0,0,${a * .74})`); f.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = f; c.fillRect(0, 0, S.w, S.h); };
      if (S.lit < 1) { c.fillStyle = 'rgba(3,6,5,.985)'; c.fillRect(0, 0, S.w, S.h); c.globalCompositeOperation = 'destination-out'; hole(q.x, q.y, S.reach * flick, .96); if (S.lit) { hole(S.wick.x, S.wick.y, S.lit ** 1.7 * Math.hypot(S.w, S.h) * 1.25 + 40, 1); hole(S.wick.x, S.wick.y, S.lit ** 1.7 * Math.hypot(S.w, S.h) * 1.9 + 40, 1); } }
      c.globalCompositeOperation = 'lighter'; const glow = (x, y, r, a) => { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(255,150,46,${a})`); f.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = f; c.fillRect(0, 0, S.w, S.h); }; if (own > 0) glow(q.x, q.y, S.reach * .8 * flick, .2 * own); if (S.lit) glow(S.wick.x, S.wick.y, S.h * .6 * flick, .13 * S.lit); c.globalCompositeOperation = 'source-over';
      if (own > 0) { const s = S.m ? 34 : 42; c.globalAlpha = own; c.lineCap = 'round'; c.strokeStyle = '#c99a5b'; c.lineWidth = 5; c.beginPath(); c.moveTo(q.x + 1, q.y + 6); c.lineTo(q.x + 20, q.y + 66); c.stroke(); c.strokeStyle = '#2a1a10'; c.beginPath(); c.moveTo(q.x, q.y + 1); c.lineTo(q.x + 4, q.y + 15); c.stroke(); flame(c, q.x, q.y + 4, s, t); c.globalAlpha = 1; }
    },
  },
};

/* ---------- shared by every scene ---------- */
function dust(S, x, y, n, color, kind) { for (let i = 0; i < n; i++) S.bits.push({ x, y, vx: rnd(-170, 170), vy: rnd(kind === 'spark' ? -430 : -260, 40), s: rnd(1.5, 3), r: rnd(0, 6), life: rnd(.5, 1.3), color, kind }); }
function bits(S, dt) {
  const c = S.c; S.bits = S.bits.filter((b) => (b.life -= dt) > 0);
  for (const b of S.bits) {
    if (b.kind === 'crumb') { const f = Math.exp(-4.5 * dt); b.vx *= f; b.vy *= f; } else b.vy += (b.kind === 'spark' ? 300 : 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = clamp(b.life * 2, 0, 1); c.fillStyle = c.strokeStyle = b.color;
    if (b.kind === 'crumb') { c.beginPath(); c.ellipse(b.x, b.y, b.s, b.s * .7, b.r, 0, 7); c.fill(); } else { c.lineWidth = b.s * .7; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * .03 - Math.sin(b.r) * 4, b.y - b.vy * .03); c.stroke(); }
  } c.globalAlpha = 1;
}
function slash(S, dt) { // the streak a hand leaves behind it
  const c = S.c, p = S.trail = S.trail.filter((q) => (q[2] += dt) < .2); c.lineCap = 'round'; for (let i = 1; i < p.length; i++) { const k = (1 - p[i][2] / .2) * (i / p.length); for (const [w, col] of [[16, `rgba(245,173,31,${.35 * k})`], [6, `rgba(255,255,255,${k})`]]) { c.strokeStyle = col; c.lineWidth = w * k + .5; c.beginPath(); c.moveTo(p[i - 1][0], p[i - 1][1]); c.lineTo(p[i][0], p[i][1]); c.stroke(); } }
}
function begin(S) { S.state = 1; S.clock = 0; S.el.classList.add('going', 'used'); clearTimeout(S.timer); S.timer = setTimeout(() => settle(S), calm ? 0 : scenes[S.id].hold); }
function settle(S) { S.state = 2; S.el.classList.add('going', 'done'); if (S.keys) { S.keys = false; setTimeout(() => $('.then h2', S.el).focus({ preventScroll: true }), 500); } }
function undo(S) { clearTimeout(S.timer); S.state = 0; S.clock = 0; S.passed = S.held = S.self = false; S.run = null; S.todo = []; S.bits = []; S.el.classList.remove('going', 'done', 'used', 'calm'); size(S); }
function play(S) { if (S.state || S.run) return; S.el.classList.add('used'); if (calm) { begin(S); S.el.classList.add('calm'); S.fly = S.gap = S.lit = S.slide = 1; css(S, '--drop', '0px'); if (S.id === 'bread') S.front.style.clipPath = 'none'; css(S, '--rad', '9999px'); S.todo = []; return; } scenes[S.id].auto(S); wake(); }
function size(S) {
  S.w = S.stage.clientWidth; S.h = S.stage.clientHeight; S.m = innerWidth <= 900; const k = scenes[S.id], d = S.d = k.gl ? 1 : Math.min(devicePixelRatio || 1, 1.6); S.cv.width = Math.round(S.w * d); S.cv.height = Math.round(S.h * d); if (S.c) S.c.setTransform(d, 0, 0, d, 0, 0);
  k.size(S); if (S.state) { S.fly = S.gap = S.up = S.calm = S.lit = 1; S.shut = -.62; S.turns = []; S.sides = []; S.tags = []; if (S.id === 'bread') S.front.style.clipPath = 'none'; }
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
const head = $('header'), work = $('#work'), free = $('#free');
function paint() {
  const vh = innerHeight;
  for (const S of all) {
    const r = S.el.getBoundingClientRect(), span = S.el.offsetHeight - S.h; S.p = span > 60 ? clamp(-r.top / span, 0, 1) : clamp((vh * .3 - r.top) / (S.h * .8), 0, 1); S.vis = r.bottom > -40 && r.top < vh + 40;
    if (S.p > TURN) { S.passed = true; if (!S.state) { if (S.p >= 1 || !S.vis) { S.state = 1; size(S); S.clock = 9; S.el.classList.add('calm', 'used'); settle(S); } else play(S); } else if (S.state === 1 && S.p > .85) settle(S); } else if (S.state === 2 && S.passed && S.p < .1) undo(S);
  }
  head.classList.toggle('day', work.getBoundingClientRect().top < 118); const f = free.getBoundingClientRect(); if (f.top < vh && f.bottom > 0) free.style.setProperty('--drift', clamp(vh - f.top, 0, vh * 2) * .07); wake();
}
const near = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { const S = all.find((q) => q.el === e.target); scenes[S.id].load?.(S); $$('img', S.el).forEach((i) => { i.loading = 'eager'; }); near.unobserve(S.el); } }, { rootMargin: '160% 0px' }); all.forEach((S) => { size(S); near.observe(S.el); });
const sizes = new ResizeObserver((list) => { for (const e of list) { const S = all.find((q) => q.stage === e.target); if (S.w !== S.stage.clientWidth || S.h !== S.stage.clientHeight) { if (!S.state) S.bits = []; size(S); } } paint(); }); all.forEach((S) => sizes.observe(S.stage));
document.fonts?.ready.then(() => all.forEach((S) => { if (!S.state) size(S); if (S.vis) S.el.classList.add('live'); })); addEventListener('load', () => all.forEach((S) => { if (!S.state) size(S); }));
new IntersectionObserver((list) => { for (const e of list) e.target.classList.toggle('live', e.isIntersecting); }, { threshold: .15 }).observe(all[0].el); all.slice(1).forEach((S) => new IntersectionObserver(([e]) => S.el.classList.toggle('live', e.isIntersecting), { rootMargin: '-45% 0px' }).observe(S.el));
addEventListener('scroll', paint, { passive: true }); paint();

/* ---------- the five programs ---------- */
const panels = $$('.panel'), open = (p) => panels.forEach((q) => q.classList.toggle('on', q === p)); let tapped = false;
panels.forEach((p) => { p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(p); }); p.addEventListener('focus', () => { if (!tapped) open(p); }); p.addEventListener('pointerdown', (e) => { tapped = e.pointerType !== 'mouse' && innerWidth > 900 && !p.classList.contains('on'); }); p.addEventListener('click', (e) => { if (tapped) { e.preventDefault(); e.stopImmediatePropagation(); open(p); tapped = false; } }); });

/* ---------- what happens after you give ---------- */
const list = $$('.how li'), shots = $$('.show img'); let step = 0, touched = false, seen = false;
const pick = (n) => { step = n; list.forEach((l, i) => { l.classList.toggle('on', i === n); $('button', l).setAttribute('aria-expanded', i === n || innerWidth <= 900); }); shots.forEach((s, i) => s.classList.toggle('on', i === n)); };
list.forEach((l, i) => $('button', l).addEventListener('click', () => { touched = true; pick(i); })); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe($('.how')); if (!calm) setInterval(() => { if (seen && !touched && innerWidth > 900 && !document.hidden) pick((step + 1) % list.length); }, 4600); pick(0);

/* ---------- forms. Neither is connected yet, and both say so ---------- */
const form = $('.gform'), out = $('.result', form), go = $('.btn', form), extra = form.elements.other;
$$('[data-fund]').forEach((a) => a.addEventListener('click', () => { form.elements.fund.value = a.dataset.fund; }));
const sum = () => (extra.value ? Math.floor(+extra.value) : +form.elements.amount.value), label = () => `$${sum().toLocaleString('en-US')}${form.elements.freq.value === 'month' ? ' a month' : ''}`;
form.addEventListener('input', (e) => { if (e.target === extra) $$('[name=amount]', form).forEach((r) => { r.checked = !extra.value && r.value === '50'; }); else if (e.target.name === 'amount') extra.value = ''; go.textContent = sum() > 0 ? `Give ${label()}` : 'Give'; out.textContent = ''; });
form.addEventListener('submit', (e) => { e.preventDefault(); const good = sum() > 0; out.classList.toggle('bad', !good); out.textContent = good ? `Thank you for choosing to give ${label()}. Online giving isn’t open yet, so nothing was charged.` : 'Please choose or enter an amount.'; if (!good) extra.focus(); });
$('.join form').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, r = $('.result', f), bad = [f.elements.name, f.elements.email].find((i) => !i.checkValidity()); r.classList.toggle('bad', !!bad); if (bad) { r.textContent = bad.name === 'name' ? 'Please enter your name.' : 'Please enter a valid email address.'; bad.focus(); return; } r.textContent = 'Thank you. This form isn’t connected yet, so nothing was sent.'; });
