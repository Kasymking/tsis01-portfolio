/**
 * Motion layer, written for this site:
 * 0. Pixel title: page titles assemble from pixels and break into them on scroll (real text, masked).
 * 1. Hover preview: over a list [data-hover-img] a picture follows the pointer on a WebGL quad that bends
 *    with the pointer's speed, inside a dotted frame, and wipes on a curve from one row's picture to the next.
 * 2. Dither develop: section photos appear as 1-bit dots that grow finer, then the photograph itself.
 * 4. Neon trail: inside cards the pointer leaves a blue dot-matrix glow.
 * 3. Smooth wheel scrolling: the wheel sets a target and the page eases to it.
 * Nothing runs with reduced motion or data-motion="off"; without JavaScript every page reads as written.
 */
const html = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || html.dataset.motion === 'off';
const css = (name: string, el: Element = html) => getComputedStyle(el).getPropertyValue(name).trim();
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/* a token resolved by the browser to rgb(), so canvas and WebGL take any colour syntax the kit uses */
function colour(value: string, where: Element = document.body): string {
  const probe = document.createElement('i');
  probe.style.cssText = `position:absolute;visibility:hidden;color:${value}`;
  where.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}
const rgb01 = (c: string) => ((c.match(/[\d.]+/g) || ['255', '255', '255']).slice(0, 3).map((n) => Number(n) / 255) as [number, number, number]);

/* ------------------------------------------------------------------ 0. pixel title */
/* The h1 [data-px] assembles from coloured pixels on load and breaks into them as the hero scrolls away.
   The words are never painted on a canvas: the h1 stays real text in the real font, and a CSS mask hides it
   from the right edge exactly where its pixels have flown. The canvas, a sibling of the h1, draws only the
   pixels in flight, so no display scaling can blur or block the letters. */
const PALETTE = () => [colour('var(--accent)'), '#f4a3c8', '#8ecbff', '#ffd36e', '#9fe2a6', '#c8b6ff'];
type Px = { x: number; y: number; dx: number; dy: number; d: number; c: number; w: number };

function pixelTitle(h: HTMLElement) {
  const hero = h.closest('section') as HTMLElement;
  const host = h.parentElement as HTMLElement;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const canvas = document.createElement('canvas');
  canvas.className = 'px-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  h.after(canvas);
  const ctx = canvas.getContext('2d')!;
  // LEAD: how far the break travels across the title; SPREAD: how ragged its edge is
  const PAD = 24, FLING = 260, STEP = 2, LEAD = 0.6, SPREAD = 0.12;
  let pts: Px[] = [], W = 0, H = 0, ink = '#fff', colours: string[] = [], dpr = 1;
  let intro = 1, scroll = 0, drawn = -1;

  function build() {
    const r = h.getBoundingClientRect();
    W = Math.ceil(h.offsetWidth); H = Math.ceil(h.offsetHeight);
    dpr = Math.min(2, devicePixelRatio || 1);
    const cw = W + FLING, ch = H + PAD * 2 + 80;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.width = `${cw}px`; canvas.style.height = `${ch}px`;
    canvas.style.left = `${h.offsetLeft}px`; canvas.style.top = `${h.offsetTop - PAD}px`;
    const cs = getComputedStyle(h);
    ink = cs.color; colours = PALETTE();
    // sample where the browser laid the words out (at 1x: these points only seed the pixels that fly)
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true })!;
    o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in o) (o as any).letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    o.fillStyle = '#000';
    const m = o.measureText('Hg');
    const asc = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8, desc = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
    // rects are read relative to the h1's own box, so a transform from the entrance cancels out
    const sx = W / (r.width || W), sy = H / (r.height || H);
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.textContent || '';
      const re = /\S+/g;
      for (let w = re.exec(text); w; w = re.exec(text)) {
        range.setStart(n, w.index); range.setEnd(n, w.index + w[0].length);
        const b = range.getClientRects()[0];
        if (!b) continue;
        o.fillText(w[0], (b.left - r.left) * sx, (b.top - r.top) * sy + asc * ((b.height * sy) / (asc + desc)));
      }
    }
    const data = o.getImageData(0, 0, W, H).data;
    pts = [];
    for (let y = 0; y < H; y += STEP) for (let x = 0; x < W; x += STEP) {
      if (data[(y * W + x) * 4 + 3] < 110) continue;
      const k = x / W;
      pts.push({
        x, y,
        dx: (0.35 + Math.random() * 0.9) * FLING * (0.4 + k * 0.6),
        dy: (Math.random() - 0.62) * 90,
        d: (1 - k) * LEAD + Math.random() * SPREAD,   // the right of the title goes first
        c: 1 + Math.floor(Math.random() * colours.length),
        w: Math.random() < 0.18 ? STEP * 1.5 : STEP,
      });
    }
    drawn = -1;
  }

  function mask(p: number) {
    if (p <= 0) { h.style.maskImage = h.style.webkitMaskImage = ''; return; }
    // the text stays solid left of a (no pixel has left there yet) and is gone right of b (all have)
    const a = (1 - (p * 1.8) / LEAD) * 100, b = (1 - (p * 1.8 - SPREAD) / LEAD) * 100;
    const g = `linear-gradient(90deg, #000 ${a.toFixed(2)}%, transparent ${b.toFixed(2)}%)`;
    h.style.maskImage = g; h.style.webkitMaskImage = g;
  }

  function draw(p: number) {
    if (p === drawn) return;
    drawn = p;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W + FLING, H + PAD * 2 + 80);
    if (p > 0) for (let c = 0; c <= colours.length; c++) {
      ctx.fillStyle = c === 0 ? ink : colours[c - 1];
      for (const q of pts) {
        const t = clamp((p * 1.8 - q.d) / 0.75);
        if (t <= 0 || t >= 1 || (t < 0.08 ? 0 : q.c) !== c) continue;
        const e = t * t * (3 - 2 * t);
        ctx.globalAlpha = 1 - t * t;
        const s = q.w * (1 - t * 0.4);
        ctx.fillRect(q.x + q.dx * e, PAD + q.y + q.dy * e - 26 * Math.sin(t * Math.PI) * (q.c % 2 ? 1 : -0.4), s, s);
      }
    }
    ctx.globalAlpha = 1;
    mask(p);
  }

  const frame = () => draw(Math.max(intro, scroll) > 0.001 ? Math.max(intro, scroll) : 0);

  function onScroll() {
    const r = hero.getBoundingClientRect();
    // the title breaks up over the first two thirds of the hero leaving the screen
    scroll = clamp(-r.top / (Math.max(r.height, innerHeight * 0.6) * 0.66));
    if (intro <= 0) frame();
  }

  let rt = 0;
  const rebuild = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { build(); frame(); }); };

  const start = () => {
    build();
    onScroll();
    html.classList.remove('px-wait');
    const t0 = performance.now(), dur = 1400;
    const tick = (now: number) => {
      const k = clamp((now - t0) / dur);
      intro = Math.pow(1 - k, 3);   // ease out: fast in, settling at the end
      frame();
      if (k < 1) requestAnimationFrame(tick); else { intro = 0; frame(); }
    };
    requestAnimationFrame(tick);
  };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve()).then(start);

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', rebuild);
  new MutationObserver(rebuild).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
}

/* ------------------------------------------------------------------ 1. hover preview */
const VERT = `attribute vec2 a; varying vec2 v; uniform vec2 res, pos, size, bend; uniform float scale;
void main(){
  v = a;
  vec2 s = size * scale;
  vec2 p = (a - 0.5) * s;
  // the quad bows against the pointer's travel: its middle lags behind its corners
  p.x -= sin(a.y * 3.14159) * bend.x * s.x;
  p.y -= sin(a.x * 3.14159) * bend.y * s.y;
  p += pos;
  gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0);
}`;
const FRAG = `precision highp float; varying vec2 v;
uniform sampler2D from, to; uniform vec2 size; uniform float scale, mixv, alpha; uniform vec3 ink;
void main(){
  vec2 s = size * scale; vec2 px = v * s;
  float edge = min(min(px.x, s.x - px.x), min(px.y, s.y - px.y));
  // a frame of single dots every 4px, then a clear gap, then the picture
  if (edge < 1.2) {
    float run = (px.x < 1.2 || px.x > s.x - 1.2) ? px.y : px.x;
    gl_FragColor = vec4(ink, step(mod(floor(run), 4.0), 0.5) * alpha); return;
  }
  if (edge < 7.0) { gl_FragColor = vec4(0.0); return; }
  vec2 q = (px - 7.0) / (s - 14.0);
  // the next picture rises from below behind a curved edge
  float line = 1.0 - mixv + sin(q.x * 3.14159) * sin(mixv * 3.14159) * 0.22;
  vec3 a = texture2D(from, vec2(q.x, q.y + mixv * 0.25)).rgb;
  vec3 b = texture2D(to, vec2(q.x, q.y - (1.0 - mixv) * 0.25)).rgb;
  gl_FragColor = vec4(q.y > line ? b : a, alpha);
}`;

function markTexture(mark: string): HTMLCanvasElement {
  // a row without a picture shows its mark large on the accent, the way its project card does
  const c = document.createElement('canvas');
  c.width = 640; c.height = 400;
  const g = c.getContext('2d')!;
  const accent = colour('var(--accent)');
  const grad = g.createLinearGradient(0, 0, 640, 400);
  grad.addColorStop(0, '#0d1220'); grad.addColorStop(1, accent);
  g.fillStyle = grad; g.fillRect(0, 0, 640, 400);
  g.fillStyle = 'rgba(255,255,255,.08)';
  for (let y = 10; y < 400; y += 16) for (let x = 10; x < 640; x += 16) g.fillRect(x, y, 2, 2);
  g.fillStyle = '#fff';
  g.font = `600 150px ${css('--font-mono') || 'monospace'}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(mark, 320, 206);
  return c;
}

function hoverPreview(list: HTMLElement) {
  const rows = [...list.querySelectorAll<HTMLElement>('[data-img], [data-mark]')];
  if (!rows.length) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'hover-gl';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!gl) { canvas.remove(); return; }
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  // a 24x24 grid of triangles, so the bend reads as a curve and not a fold
  const N = 24, verts: number[] = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N, c = j / N, d = (j + 1) / N;
    verts.push(a, c, b, c, a, d, b, c, b, d, a, d);
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { res: U('res'), pos: U('pos'), size: U('size'), bend: U('bend'), scale: U('scale'), mixv: U('mixv'), alpha: U('alpha'), ink: U('ink'), from: U('from'), to: U('to') };
  gl.uniform1i(u.from, 0); gl.uniform1i(u.to, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const textures: (WebGLTexture | null)[] = rows.map(() => null);
  const upload = (i: number, src: TexImageSource) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    textures[i] = t;
  };
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    rows.forEach((row, i) => {
      if (row.dataset.img) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => upload(i, img);
        img.onerror = () => upload(i, markTexture(row.dataset.mark || '·'));
        img.src = row.dataset.img;
      } else upload(i, markTexture(row.dataset.mark || '·'));
    });
  };
  list.addEventListener('pointerenter', load, { once: true });

  const st = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, scale: 0.2, ts: 0.2, alpha: 0, ta: 0, mix: 1, from: 0, to: 0, on: false };
  let raf = 0, dpr = 1, inkRgb = rgb01(colour('var(--ink)'));
  new MutationObserver(() => { inkRgb = rgb01(colour('var(--ink)')); }).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size();
  addEventListener('resize', size);
  const W = () => Math.min(380, innerWidth * 0.28), Hh = () => W() * 0.625;

  function loop() {
    st.x += (st.tx - st.x) * 0.14; st.y += (st.ty - st.y) * 0.14;
    const vx = st.tx - st.x, vy = st.ty - st.y;
    st.vx += (clamp(vx / 900, -0.22, 0.22) - st.vx) * 0.2;
    st.vy += (clamp(vy / 700, -0.22, 0.22) - st.vy) * 0.2;
    st.scale += (st.ts - st.scale) * 0.12;
    st.alpha += (st.ta - st.alpha) * 0.16;
    st.mix = Math.min(1, st.mix + 0.045);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const from = textures[st.from] || textures[st.to], to = textures[st.to];
    if (to && st.alpha > 0.01) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, to);
      gl.uniform2f(u.res, innerWidth, innerHeight);
      gl.uniform2f(u.pos, st.x, st.y);
      gl.uniform2f(u.size, W(), Hh());
      gl.uniform2f(u.bend, st.vx, st.vy);
      gl.uniform1f(u.scale, st.scale);
      gl.uniform1f(u.mixv, 1 - Math.pow(1 - st.mix, 3));
      gl.uniform1f(u.alpha, st.alpha);
      gl.uniform3f(u.ink, ...inkRgb);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, verts.length / 2);
    }
    const still = !st.on && st.alpha < 0.01 && Math.abs(vx) + Math.abs(vy) < 0.5;
    raf = still ? 0 : requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  // the picture sits beside the pointer, up and to the right, so it never hides the row being read
  const aim = (e: PointerEvent) => { st.tx = e.clientX + W() * 0.62; st.ty = e.clientY - Hh() * 0.2; };
  list.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; aim(e); wake(); });
  rows.forEach((row, i) => {
    row.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      if (!st.on) { aim(e); st.x = st.tx; st.y = st.ty; st.scale = 0.35; st.from = i; st.mix = 1; }
      else if (i !== st.to) { st.from = st.to; st.mix = 0; }
      st.to = i; st.on = true; st.ts = 1; st.ta = 1;
      wake();
    });
  });
  list.addEventListener('pointerleave', () => { st.on = false; st.ts = 0.35; st.ta = 0; wake(); });
  addEventListener('scroll', () => { if (st.on) { st.on = false; st.ts = 0.35; st.ta = 0; wake(); } }, { passive: true });
}

/* ------------------------------------------------------------------ 2. dither develop */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

export function ditherDevelop(box: HTMLElement, img: HTMLImageElement): Promise<void> {
  return new Promise((resolve) => {
    const go = () => {
      const r = box.getBoundingClientRect();
      const W = Math.round(r.width), H = Math.round(r.height);
      if (!W || !H || !img.naturalWidth) { resolve(); return; }
      const dpr = Math.min(2, devicePixelRatio || 1);
      const canvas = document.createElement('canvas');
      canvas.className = 'dither';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.width = W * dpr; canvas.height = H * dpr;
      box.appendChild(canvas);
      const ctx = canvas.getContext('2d')!;
      // the photograph's own crop (object-fit: cover at its object-position), read small
      const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
      const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const sw = W / k, sh = H / k, sx = (img.naturalWidth - sw) * px, sy = (img.naturalHeight - sh) * (py ?? 0.5);
      const ink = colour('var(--ink)', box), ground = colour('var(--surface, var(--bg))', box);
      const steps = [14, 10, 7, 5, 3.5];
      const lumAt = (cell: number) => {
        const cw = Math.ceil(W / cell), ch = Math.ceil(H / cell);
        const s = document.createElement('canvas');
        s.width = cw; s.height = ch;
        const g = s.getContext('2d', { willReadFrequently: true })!;
        g.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
        const d = g.getImageData(0, 0, cw, ch).data;
        return { cw, ch, d };
      };
      const paint = (cell: number) => {
        const { cw, ch, d } = lumAt(cell);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = ink;
        const dot = Math.max(1.2, cell * 0.62);
        for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
          // the bright parts of the photo become ink on the dark ground, as a negative would
          if (l > BAYER[(y % 4) * 4 + (x % 4)]) ctx.fillRect(x * cell, y * cell, dot, dot);
        }
      };
      let i = 0;
      const next = () => {
        if (i < steps.length) { paint(steps[i++]); setTimeout(next, 95); return; }
        img.classList.add('is-in');
        canvas.classList.add('is-out');
        setTimeout(() => { canvas.remove(); resolve(); }, 650);
      };
      next();
    };
    if (img.complete && img.naturalWidth) go();
    else img.decode().then(go, () => { img.classList.add('is-in'); resolve(); });
  });
}

/* ------------------------------------------------------------------ 3. smooth wheel */
function smoothWheel() {
  let target = scrollY, current = scrollY, running = false;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  // a box that scrolls on its own (a code block, a wide table) keeps the native wheel
  const ownScroller = (el: EventTarget | null, dy: number) => {
    for (let n = el as HTMLElement | null; n && n !== document.body; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY;
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) {
        if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (dy < 0 && n.scrollTop > 0)) return true;
      }
    }
    return false;
  };
  const step = () => {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.5) { current = target; running = false; html.style.scrollBehavior = ''; }
    scrollTo(0, current);
    if (running) requestAnimationFrame(step);
  };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || ownScroller(e.target, e.deltaY)) return;
    e.preventDefault();
    if (!running) { target = current = scrollY; }
    const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    target = clamp(target + dy, 0, max());
    if (!running) { running = true; html.style.scrollBehavior = 'auto'; requestAnimationFrame(step); }
  }, { passive: false });
  // keys, the scroll bar and anchor jumps move the page themselves: the next wheel starts from there
  addEventListener('scroll', () => {
    // a jump from elsewhere while easing (an anchor, a key) wins over the wheel's target
    if (running && Math.abs(scrollY - current) > 3) { running = false; html.style.scrollBehavior = ''; }
    if (!running) target = current = scrollY;
  }, { passive: true });
}

/* ------------------------------------------------------------------ 4. neon trail */
/* Inside a card the pointer leaves a glowing trail on a dot matrix, in neon blue: each cell of a 7px grid
   holds a glow that the pointer stamps along its path and that fades frame by frame. The canvas sits under
   the card's own content (z-index -1 in the card's stacking context), so text stays on top. */
function neonTrail(card: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'neon-trail';
  canvas.setAttribute('aria-hidden', 'true');
  card.prepend(canvas);
  card.classList.add('has-neon');
  const ctx = canvas.getContext('2d')!;
  const CELL = 8, RADIUS = 52, FADE = 0.95;
  let cols = 0, rows = 0, glow = new Float32Array(0), W = 0, H = 0, dpr = 1;
  let last: { x: number; y: number } | null = null, raf = 0, inside = false;
  const size = () => {
    W = card.clientWidth; H = card.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
    glow = new Float32Array(cols * rows);
  };
  const stamp = (x: number, y: number) => {
    const r = Math.ceil(RADIUS / CELL), cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    for (let j = cy - r; j <= cy + r; j++) for (let i = cx - r; i <= cx + r; i++) {
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
      const d = Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - y) / RADIUS;
      if (d >= 1) continue;
      const k = j * cols + i;
      glow[k] = Math.min(1, glow[k] + (1 - d) * (1 - d) * 0.7);
    }
  };
  // neon blue on the dark theme, a deeper blue on the light one so it still reads
  const tint = () => (html.dataset.theme === 'light' ? ['2, 132, 199', '56, 189, 248'] : ['56, 189, 248', '200, 240, 255']);
  const loop = () => {
    const [base, core] = tint();
    const cap = html.dataset.theme === 'light' ? 0.6 : 1;   // on the light ground the glow stays behind the words
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    let alive = false;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, g = glow[k];
      if (g < 0.02) { glow[k] = 0; continue; }
      alive = true;
      // a dim square for every lit cell, a bright core that grows with the glow: the dot-matrix look
      const s = (CELL - 1.5) * (0.45 + g * 0.55), o = (CELL - s) / 2;
      ctx.fillStyle = `rgba(${base}, ${(Math.min(1, g * 1.1) * cap).toFixed(3)})`;
      ctx.fillRect(i * CELL + o, j * CELL + o, s, s);
      if (g > 0.45) {
        ctx.fillStyle = `rgba(${core}, ${(Math.min(1, (g - 0.45) * 1.6) * cap).toFixed(3)})`;
        ctx.fillRect(i * CELL + CELL / 2 - 1.5, j * CELL + CELL / 2 - 1.5, 3, 3);
      }
      glow[k] = g * FADE;
    }
    raf = alive || inside ? requestAnimationFrame(loop) : 0;
  };
  card.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    if (canvas.width !== Math.round(card.clientWidth * dpr) || !cols) size();
    inside = true; last = null;
    if (!raf) raf = requestAnimationFrame(loop);
  });
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect();
    const p = { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
    // stamp along the way, so a fast stroke leaves a solid trail and not a row of blobs
    const steps = last ? Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / (CELL * 1.5))) : 1;
    for (let n = 1; n <= steps; n++) stamp(last ? last.x + ((p.x - last.x) * n) / steps : p.x, last ? last.y + ((p.y - last.y) * n) / steps : p.y);
    last = p;
  });
  card.addEventListener('pointerleave', () => { inside = false; last = null; });
  addEventListener('resize', () => { if (cols) size(); });
}

/* ------------------------------------------------------------------ start */
if (!reduced()) {
  document.querySelectorAll<HTMLElement>('h1[data-px]').forEach(pixelTitle);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-hover-img]').forEach(hoverPreview);
    document.querySelectorAll<HTMLElement>('main :is(.card, .facts-card, .menu-card, .t-card)').forEach(neonTrail);
  }
  if (!matchMedia('(pointer: coarse)').matches) smoothWheel();
} else html.classList.remove('px-wait');
