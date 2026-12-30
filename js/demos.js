// What every playable project shares. Each one draws itself on a 640 x 480 canvas: the TV shows it as its picture,
// and All Projects shows it on the page. The games themselves are in js/games.
{
  const W = 640, H = 480;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PLAIN = 'Figtree, system-ui, sans-serif'; let font = PLAIN;      // each demo sets its own while it draws

  const box = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  const disc = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); };
  const say = (g, s, x, y, size, fill, weight = 600, align = 'left') => {
    g.font = `${weight} ${size}px ${font}`; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y);
  };
  const wrap = (g, s, x, y, size, fill, width, weight = 500, gap = 1.3) => {
    g.font = `${weight} ${size}px ${font}`; g.fillStyle = fill; g.textAlign = 'left';
    let line = '';
    for (const word of s.split(' ')) {
      if (line && g.measureText(line + ' ' + word).width > width) { g.fillText(line, x, y); y += size * gap; line = word; }
      else line = line ? line + ' ' + word : word;
    }
    g.fillText(line, x, y);
    return y + size * gap;
  };

  // The button that turns a demo into a game.
  const invite = (g, d, text, x, y, w, back, ink) => { const k = calm.matches ? 0 : Math.sin(d.t * 3.4) * 2.5; box(g, x - k, y - k + 4, w + 2 * k, 54 + 2 * k, 27, 'rgba(0,0,0,.28)'); box(g, x - k, y - k, w + 2 * k, 54 + 2 * k, 27, back); g.beginPath(); g.moveTo(x + 25, y + 16); g.lineTo(x + 43, y + 27); g.lineTo(x + 25, y + 38); g.closePath(); g.fillStyle = ink; g.fill(); say(g, text, x + 56, y + 35, 23, ink, 700); };

  // "This one, now": a ring that keeps leaving a button. It holds still for people who asked for less motion.
  const nudge = (g, d, x, y, w, h, r, colour, late = 0) => { const k = calm.matches ? 0.35 : (d.t * 0.75 + late) % 1, o = 3 + k * 13; g.save(); g.globalAlpha *= calm.matches ? 1 : (1 - k) * 0.95; g.strokeStyle = colour; g.lineWidth = 4; g.beginPath(); g.roundRect(x - o, y - o, w + 2 * o, h + 2 * o, r + o); g.stroke(); g.restore(); };

  class Demo {
    constructor() { this.t = 0; this.auto = true; this.hits = []; this.font = PLAIN; this.changed = () => {}; }
    take() { this.auto = false; }                                   // the visitor is playing now
    hit(x, y, w, h, run) { this.hits.push({ x, y, w, h, run }); }
    at(x, y) { this.mouse = [x, y]; return [...this.hits].reverse().find((k) => x >= k.x && y >= k.y && x <= k.x + k.w && y <= k.y + k.h); }
    down(x, y) { const k = this.at(x, y); if (k) { this.take(); k.run(); this.changed(); } return !!k; }
    update(dt) { this.t += dt; this.step(dt); }
    paint(g) { this.hits = []; font = this.font; g.save(); g.clearRect(0, 0, W, H); this.draw(g); g.restore(); font = PLAIN; }
  }

  // For a project without a game: its short film on the TV, or else its name on a title card. A click opens its page.
  class Card extends Demo {
    constructor(p) {
      super(); this.p = p; this.name = p.name; if (location.protocol === 'file:') return;            // opened from disk, a browser won't let a film be drawn
      if (p.loop) { this.film = Object.assign(document.createElement('video'), { src: p.loop, muted: true, loop: true, playsInline: true }); if (!calm.matches) this.film.play().catch(() => {}); }
      if (p.poster) this.still = Object.assign(new Image(), { src: p.poster });
    }
    get buttons() { return [{ label: `See more of ${this.name}`, run: () => { location.href = `all-projects.html#${this.p.id}`; } }]; }
    step() {}
    draw(g) {
      const { film, still, p } = this, c = { wall: '#ffffff', ink: '#14161a', ...p.colours }, pic = film?.readyState > 1 ? film : still?.naturalWidth ? still : null; this.hit(0, 0, W, H, this.buttons[0].run);
      if (pic) { const w = pic.videoWidth || pic.naturalWidth, h = pic.videoHeight || pic.naturalHeight, k = Math.max(W / w, H / h); g.drawImage(pic, (W - w * k) / 2, 0, w * k, h * k); return; }
      g.fillStyle = c.wall; g.fillRect(0, 0, W, H); g.strokeStyle = c.ink; g.lineWidth = 6; g.strokeRect(26, 26, W - 52, H - 52);
      const f = window.Kit.face(p.look); let size = 98, lines; do { size -= 4; g.font = `${f.weight} ${size}px ${f.family}`; lines = []; for (const word of p.name.split(' ')) { const now = lines.length ? `${lines.at(-1)} ${word}` : word; if (lines.length && g.measureText(now).width <= 520) lines[lines.length - 1] = now; else lines.push(word); } } while (size > 30 && (lines.length > 3 || lines.some((l) => g.measureText(l).width > 520)));
      g.fillStyle = c.ink; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, W / 2, 218 + (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.32)); say(g, p.soon || 'Click to see more', W / 2, 404, 26, c.ink, 600, 'center');
    }
  }

  const make = {};                                                                      // js/games fills this in: make.sneeze, make.oncall...
  const create = (p) => (make[p.demo] ? make[p.demo](p) : new Card(p));

  // Real buttons beside the picture, so the demos also work with a keyboard or a screen reader.
  function controls(el, demo) {
    let was = '';
    const draw = () => {
      const now = demo.buttons.map((b) => b.label + (b.on ? '*' : '')).join('|'); if (now === was) return; was = now;
      const held = el.contains(document.activeElement) ? [...el.children].indexOf(document.activeElement) : -1;
      el.replaceChildren(...demo.buttons.map((b) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = b.label; if (b.name) k.setAttribute('aria-label', b.name); if ('on' in b) k.setAttribute('aria-pressed', b.on); k.onclick = () => { demo.take(); b.run(); draw(); }; return k; }));
      if (held >= 0) el.children[Math.min(held, el.children.length - 1)]?.focus();
    };
    demo.changed = draw; draw(); return draw;
  }

  // A demo on an ordinary canvas in the page.
  function mount(demo, canvas) {
    const g = canvas.getContext('2d'), k = Math.min(2, devicePixelRatio || 1) * 1.25; canvas.width = W * k; canvas.height = H * k;
    const spot = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
    canvas.onpointerdown = (e) => demo.down(...spot(e)); canvas.onpointermove = (e) => { canvas.style.cursor = demo.at(...spot(e)) ? 'pointer' : 'default'; };
    return () => { g.setTransform(k, 0, 0, k, 0, 0); demo.paint(g); };
  }

  window.Demos = { make, create, controls, mount, Demo, box, disc, say, wrap, invite, nudge, W, H, clamp, lerp, calm, get font() { return font; } };
}
