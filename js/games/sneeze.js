// Sneeze Shield: it works by itself
{
  const { Demo, W, H, clamp, calm, box, disc, say, wrap } = window.Demos;

  // The nose is the app's own menu bar icon, ported from tools/make_icons.py.
  function nose(g, x, y, size, scrunch, colour, slash) {
    g.save(); g.translate(x, y); g.scale(size / 60, size / 60); g.translate(-30, -30);
    g.strokeStyle = g.fillStyle = colour; g.lineWidth = 4.5; g.lineCap = 'round';
    const top = 6 + 13 * scrunch, wing = 14 + 6 * scrunch, low = 45 - 4 * scrunch;
    for (const side of [-1, 1]) {
      const X = (o) => 30 + side * o;
      g.beginPath(); g.moveTo(X(5), top);
      g.bezierCurveTo(X(5), top + 14, X(7 + 2 * scrunch), low - 16, X(wing - 3), low - 10);
      g.bezierCurveTo(X(wing + 5), low - 5, X(wing + 3), low + 8, X(wing - 6), low + 4); g.stroke();
      g.beginPath(); g.ellipse(X(7.5 + 2 * scrunch), low + 2, 3.8 + 1.9 * scrunch, 2.6 + 1.3 * scrunch, 0, 0, 7); g.fill();
      if (!slash) for (let i = 0; i < Math.round(3 * scrunch); i++) {
        const q = top + 1 + 6.5 * i; g.lineWidth = 3.2; g.beginPath(); g.moveTo(X(10), q + 2); g.lineTo(X(18), q - 4); g.stroke(); g.lineWidth = 4.5;
      }
    }
    g.beginPath(); g.moveTo(24, low + 6); g.bezierCurveTo(27, low + 10, 33, low + 10, 36, low + 6); g.stroke();
    if (slash) { g.lineWidth = 5; g.beginPath(); g.moveTo(7, 55); g.lineTo(53, 9); g.stroke(); }
    g.restore();
  }

  // A working copy of the app. The visitor makes the face sneeze, and the app mutes by itself: nobody presses mute.
  // The menu, its words and when each item is greyed out are the real ones, from sneeze_shield/app.py.
  const EAGER = { Low: 1.16, Normal: 1, High: 0.74 }, WIND = 1.7, TWITCH = 0.32;                      // when it mutes, compared to normal
  const INTRO = ['The camera turns on for about 20 seconds. Your mic isn’t muted and nothing is recorded.', 'First look at the camera as you would on a call. Then, each time the menu bar says so, fake a big sneeze: eyes shut, mouth open, head back.'];
  class Sneeze extends Demo {
    constructor() { super(); Object.assign(this, { name: 'Sneeze Shield', phase: 'idle', c: 0, blows: 0, wave: [], drops: [], muted: false, shield: true, shock: 0, next: 1, tick: 0, fake: false, note: '', noteT: 0, bless: 0, call: true, on: true, open: true, sens: 'Normal', strict: 1, learned: false, today: 0, can: false, menu: false, sub: false, met: false, alert: null, practice: null, tickle: 0, rubbed: 0 }); }
    get watching() { return this.open && this.on && this.call && !this.practice; }
    get limit() { return Math.min(0.96, 0.8 * EAGER[this.sens] * this.strict * (this.learned ? 0.94 : 1)); }
    get status() { return !this.open ? 'Not running' : this.practice ? 'Practising' : !this.on ? 'Off' : !this.call ? 'Waiting for a call' : this.muted ? 'Muted for a sneeze' : 'Watching for sneezes'; }
    get says() { return this.practice ? this.practice.says : this.bless > 0 && this.open ? 'Bless you' : ''; }
    get items() {
      return [{ label: this.status, off: true }, { label: `Sneezes today: ${this.today}`, off: true }, null,
        { label: 'On', tick: this.on, run: () => { this.on = !this.on; if (!this.on) this.muted = false; this.shut(); this.tell(this.on ? 'Watching again' : 'Off. Now try a sneeze.'); } },
        { label: 'Sensitivity', more: true, run: () => { this.sub = !this.sub; } }, { label: 'Practice…', off: this.watching || !!this.practice, run: () => { this.shut(); this.alert = 'intro'; } },
        { label: "That wasn't a sneeze", off: !this.can, run: () => { this.muted = false; if (this.counted) this.today--; this.counted = false; this.can = false; this.bless = 0; this.strict = Math.min(1.2, this.strict * 1.07); this.shut(); this.tell('Sorry! A little stricter now.'); } },
        { label: 'Forget what it learned', run: () => { this.learned = false; this.strict = 1; this.shut(); this.tell('Back to how it started'); } }, null,
        { label: 'Quit', run: () => { this.shut(); this.open = this.muted = false; this.practice = null; this.bless = 0; this.tell('Nobody is watching now'); } }];
    }
    get levels() { return Object.keys(EAGER).map((k) => ({ label: k, tick: this.sens === k, run: () => { this.sens = k; this.shut(); this.tell({ Low: 'Low: mutes later', Normal: 'Normal again', High: 'High: mutes sooner. Try the fake one.' }[k]); } })); }
    get buttons() {
      if (this.alert) return this.alert === 'intro' ? [{ label: 'Cancel', run: () => { this.alert = null; } }, { label: 'Start', run: () => this.practise() }] : [{ label: 'OK', run: () => { this.alert = null; } }];
      if (this.menu) return [...this.items.filter((k) => k && !k.off && !k.more).map((k) => ('tick' in k ? { label: k.label, on: k.tick, run: k.run } : k)), ...this.levels.map((k) => ({ label: `Sensitivity: ${k.label}`, on: k.tick, run: k.run })), { label: 'Close the menu', run: () => this.shut() }];
      return [...(this.call && !this.practice ? [{ label: 'Sneeze', run: () => this.sneeze() }, { label: 'Fake one', run: () => this.sneeze(true) }] : []), this.open ? { label: 'Open the nose menu', run: () => this.drop() } : { label: 'Open Sneeze Shield', run: () => this.launch() }, { label: this.call ? 'Leave the call' : 'Join the call', run: () => this.hang() }];
    }
    tell(t, bad) { this.note = t; this.noteT = 2.6; this.bad = bad; }
    shut() { this.menu = this.sub = false; }
    drop() { this.menu = !this.menu; this.sub = false; this.met = true; }
    launch() { this.open = this.on = true; this.tell('Watching again'); }
    hang() { if (this.practice) return; this.call = !this.call; this.muted = false; Object.assign(this, { phase: 'idle', c: 0, bless: 0 }); if (this.call) this.tell(this.open && this.on ? 'It wakes up by itself' : 'Back on the call'); }
    practise() { this.alert = null; this.muted = false; this.practice = { n: 0, says: 'Look at the camera' }; this.phase = 'idle'; this.c = 0; }
    // Rubbing the big nose on the TV tickles it. Enough of that, and it has to sneeze.
    rub(d) { if (!this.call || this.practice || this.alert || this.phase === 'windup' || this.phase === 'sneeze') return; this.rubbed = 0.5; this.tickle = Math.min(1, this.tickle + d); if (this.tickle === 1) { this.sneeze(); this.changed(); } }
    sneeze(fake = false) { if (!this.call && !this.practice) return; if (this.phase === 'windup' || this.phase === 'sneeze') return; const from = this.tickle * TWITCH; this.tickle = 0; Object.assign(this, { phase: 'windup', c: fake ? 0 : from * WIND, muted: false, shock: 0, fake, noteT: 0, bless: 0, met: this.met }); }
    get wind() {
      const k = this.phase === 'windup' ? (this.fake ? Math.sin(clamp(this.c / 1.5) * Math.PI) * 0.68 : this.c / WIND) : this.phase === 'sneeze' ? 1 - this.c / 0.5 : this.tickle * TWITCH;
      return { eyes: clamp(k * 1.7), mouth: clamp(k * 1.5 - 0.15), head: clamp(k * 1.35 - 0.25), k: clamp(k) };
    }
    step(dt) {
      this.c += dt; this.noteT = Math.max(0, this.noteT - dt); this.shock = Math.max(0, this.shock - dt); this.bless = Math.max(0, this.bless - dt); this.rubbed = Math.max(0, this.rubbed - dt); if (!this.rubbed) this.tickle = Math.max(0, this.tickle - dt * 0.8);
      const P = this.practice; if (this.auto && !calm.matches && this.phase === 'idle' && this.c > this.next) { this.sneeze(); this.next = 2.6; }
      if (P && this.phase === 'idle') {
        if (P.n < 3 && this.c > (P.n ? 0.9 : 1.6)) { P.n++; P.says = `Fake a sneeze (${P.n} of 3)`; this.sneeze(); }
        else if (P.n === 3 && this.c > 0.7) { this.practice = null; this.learned = true; this.strict = 1; this.alert = 'done'; this.changed(); } else if (P.n && P.n < 3) P.says = 'Relax';
      }
      if (this.phase === 'windup') {
        if (this.watching && !this.muted && this.wind.k >= this.limit && (!this.fake || this.c < 0.8)) { this.muted = true; this.counted = false; this.early = this.fake ? 0 : WIND - this.c; this.changed(); }
        if (this.fake) { if (this.c > 1.5) { this.phase = this.muted ? 'oops' : 'after'; this.c = 0; if (this.muted) { this.can = true; this.tell('No sneeze? Tell it in the menu.', true); this.changed(); } else this.tell(this.watching ? 'It wasn’t fooled' : 'Nobody was watching'); } }
        else if (this.c > WIND) {
          this.phase = 'sneeze'; this.c = 0; this.blows++; this.shield = this.muted || !!P; if (!this.shield) this.shock = 1.8;
          if (!P) this.tell(this.muted ? `It muted itself ${this.early.toFixed(1)} s before` : 'The whole call heard that', !this.muted);
          for (let i = 0; i < 46; i++) this.drops.push({ x: 242, y: 244, vx: (Math.random() - 0.35) * 620, vy: (Math.random() - 0.55) * 380, r: 2 + Math.random() * 5, life: 0.5 + Math.random() * 0.7 });
        }
      } else if (this.phase === 'sneeze' && this.c > 0.7) { this.phase = 'after'; this.c = 0; }
      else if (this.phase === 'after') { if (this.muted && this.c > 1) { this.muted = false; this.today++; this.counted = this.can = true; this.bless = 2.4; this.changed(); } if (this.c > (P ? 0.2 : 1.3)) { this.phase = 'idle'; this.c = 0; } }
      else if (this.phase === 'oops' && (this.c > 2 || !this.muted)) { this.muted = false; this.phase = 'idle'; this.c = 0; }       // no sneeze came: back on after 2 seconds
      for (const d of this.drops) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 520 * dt; d.life -= dt; }
      this.drops = this.drops.filter((d) => d.life > 0);
      this.tick += dt;
      while (this.tick > 0.05) {
        this.tick -= 0.05; const talk = !this.call ? 0 : this.phase === 'idle' || this.phase === 'after' ? 0.12 + 0.3 * Math.abs(Math.sin(this.t * 5.1) * Math.sin(this.t * 1.7)) : 0.04;
        this.wave.push({ v: this.phase === 'sneeze' ? 0.75 + Math.random() * 0.25 : talk * (0.5 + Math.random()), muted: this.muted }); if (this.wave.length > 62) this.wave.shift();
      }
    }
    face(g, x, y, r, { eyes, mouth, colour, shock }) {
      disc(g, x, y, r, colour);
      g.strokeStyle = g.fillStyle = '#1d1d1f'; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const s of [-1, 1]) {
        if (eyes > 0.55) { g.beginPath(); g.moveTo(x + s * r * 0.5, y - r * 0.38); g.lineTo(x + s * r * 0.2, y - r * 0.24); g.lineTo(x + s * r * 0.5, y - r * 0.12); g.stroke(); }
        else { g.beginPath(); g.ellipse(x + s * r * 0.33, y - r * 0.22, r * (shock ? 0.13 : 0.09), Math.max(1, r * (shock ? 0.17 : 0.12) * (1 - eyes)), 0, 0, 7); g.fill(); }
      }
      if (mouth > 0.08 || shock) { const m = shock ? 0.6 : mouth; g.beginPath(); g.ellipse(x, y + r * 0.42, r * (0.12 + 0.14 * m), r * (0.05 + 0.3 * m), 0, 0, 7); g.fill(); }
      else { g.beginPath(); g.arc(x, y + r * 0.16, r * 0.36, 0.35, Math.PI - 0.35); g.stroke(); }
    }
    draw(g) {
      const w = this.wind, P = this.practice, seen = this.call || P, burst = this.phase === 'sneeze' ? Math.sin(clamp(this.c / 0.7) * Math.PI) : 0, pill = (x, y, W2, t, back, ink, run) => { box(g, x, y, W2, 34, 17, back); say(g, t, x + W2 / 2, y + 23, 18, ink, 700, 'center'); if (run) this.hit(x - 4, y - 5, W2 + 8, 44, run); };
      const sky = g.createLinearGradient(0, 0, W, H); sky.addColorStop(0, '#79b4e2'); sky.addColorStop(1, '#a78fd2'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      // the call
      box(g, 20, 52, 600, 288, 18, '#1c1d22'); g.save(); g.beginPath(); g.roundRect(32, 64, 420, 264, 12); g.clip(); g.fillStyle = seen ? '#35506b' : '#26272e'; g.fillRect(32, 64, 420, 264);
      if (seen) { g.fillStyle = '#2b4258'; g.fillRect(32, 276, 420, 60); g.save(); g.translate(242, 312); g.rotate(-0.34 * w.head + 0.12 * burst); g.scale(1 + burst * 0.18, 1 + burst * 0.18); g.translate(0, -114 + burst * 22); box(g, -92, 78, 184, 120, 56, '#ef6a4c'); this.face(g, 0, 0, 90, { eyes: Math.max(w.eyes, burst), mouth: Math.max(w.mouth, burst), colour: '#ffcb52' }); const n = this.muted || burst ? '#e0533a' : '#f0a93a'; g.beginPath(); g.ellipse(0, 6, 15 + 6 * w.k, 12, 0, 0, 7); g.fillStyle = n; g.fill(); g.restore(); }
      else { say(g, 'You left the call.', 242, 176, 24, '#fff', 700, 'center'); say(g, 'No call, so the camera is off.', 242, 208, 19, '#c9ccd6', 500, 'center'); }
      g.restore(); for (const d of this.drops) { g.globalAlpha = clamp(d.life * 2); disc(g, d.x, d.y, d.r, '#c9f1ff'); } g.globalAlpha = 1;
      if (this.call) pill(44, 284, 94, this.muted ? 'Mic off' : 'Mic on', this.muted ? '#d62828' : '#fff', this.muted ? '#fff' : '#1d1d1f'); if (!P) pill(this.call ? 366 : 172, this.call ? 284 : 236, this.call ? 76 : 140, this.call ? 'Leave' : 'Join again', this.call ? '#c22b2b' : '#1f7a46', '#fff', () => this.hang());
      [['Sam', '#ffb04a', 64], ['Noor', '#6fc7a7', 200]].forEach(([who, c, y], i) => { box(g, 464, y, 144, 128, 12, '#33353d'); if (!this.call) return; const j = this.shock ? Math.sin(this.t * 40 + i) * 3 : 0; this.face(g, 536 + j, y + 54, 36, { eyes: 0, mouth: 0, colour: c, shock: this.shock > 0 }); say(g, who, 476, y + 117, 17, '#fff'); });
      if (this.noteT > 0) { g.globalAlpha = clamp(this.noteT * 4); g.font = `800 21px ${Demos.font}`; const q = g.measureText(this.note).width + 40; box(g, 242 - q / 2, 74, q, 42, 21, '#fff'); say(g, this.note, 242, 102, 21, this.bad ? '#b81f1f' : '#1f6b3a', 800, 'center'); g.globalAlpha = 1; }
      // what it looks for, and what the call hears
      box(g, 20, 350, 600, 118, 16, '#fffdf7'); [['Eyes shut', w.eyes], ['Mouth open', w.mouth], ['Head back', w.head]].forEach(([label, v], i) => { const y = 382 + i * 33; if (!seen || (!this.watching && !P)) v = 0; const hot = this.muted || v > 0.9; say(g, label, 36, y, 18, hot && v > 0.1 ? '#c22121' : '#1d1d1f', 700); box(g, 142, y - 14, 126, 14, 7, '#eae4d6'); if (v > 0.05) box(g, 142, y - 14, 126 * v, 14, 7, hot ? '#e23030' : '#1d1d1f'); });
      say(g, 'What the call hears', 292, 376, 17, '#1d1d1f', 700); this.wave.forEach((s, i) => { const h = Math.max(2, s.v * 28); g.fillStyle = s.muted ? '#f3b1ab' : s.v > 0.7 ? '#e23030' : '#1d1d1f'; g.fillRect(292 + i * 5.1, 396 - h / 2, 3, h); });
      const free = this.call && !P, press = free && !calm.matches && this.auto ? Math.sin(this.t * 3.4) * 1.5 : 0; g.globalAlpha = free ? 1 : 0.35; box(g, 292, 417, 172, 44, 22, '#8f1010'); box(g, 292 - press, 413 - press, 172 + press * 2, 44 + press * 2, 23, '#cf2222'); say(g, 'Sneeze', 378, 443, 22, '#fff', 800, 'center'); box(g, 476, 413, 128, 46, 23, '#fffdf7'); g.strokeStyle = '#1d1d1f'; g.lineWidth = 2; g.stroke(); say(g, 'Fake one', 540, 443, 20, '#1d1d1f', 700, 'center'); g.globalAlpha = 1; if (free) { this.hit(288, 408, 180, 56, () => this.sneeze()); this.hit(472, 408, 136, 56, () => this.sneeze(true)); }
      this.bar(g, w); if (this.alert) this.dialog(g);
    }
    // The menu bar, with the nose the way the app draws it
    bar(g, w) {
      g.fillStyle = 'rgba(255,255,255,.66)'; g.fillRect(0, 0, W, 40); say(g, 'Call', 18, 27, 19, '#1d1d1f', 800); say(g, 'File', 74, 27, 18, '#1d1d1f', 500); say(g, 'Edit', 122, 27, 18, '#1d1d1f', 500); say(g, '10:42', 624, 27, 18, '#1d1d1f', 600, 'right');
      g.strokeStyle = '#1d1d1f'; g.lineWidth = 2; g.beginPath(); g.roundRect(526, 13, 30, 15, 4); g.stroke(); g.fillStyle = '#1d1d1f'; g.fillRect(529, 16, 20, 9); g.fillRect(557.5, 17.5, 2.5, 6);
      if (!this.open) { box(g, 306, 5, 206, 30, 8, '#1d1d1f'); say(g, 'Open Sneeze Shield', 409, 26, 18, '#fff', 700, 'center'); this.hit(300, 0, 216, 42, () => this.launch()); return; }
      const t = this.says; g.font = `600 19px ${Demos.font}`; const q = t ? g.measureText(t).width + 8 : 0, x = 496 - q, grey = !this.practice && !this.watching; if (t) say(g, t, x + 20, 27, 19, '#1d1d1f', 600); if (!grey) disc(g, x - 34, 20, 5, '#23b43a');
      if (this.menu) box(g, x - 21, 3, 42 + q, 34, 7, 'rgba(0,0,0,.16)'); nose(g, x, 20, 33, w.k * (grey ? 0 : 1), this.muted ? '#d62828' : grey ? '#75808c' : '#111', this.muted); this.hit(x - 24, 0, 48 + q, 44, () => this.drop());
      if (!this.met && !this.alert) { const k = calm.matches ? 0 : Math.abs(Math.sin(this.t * 2.6)) * 4; g.fillStyle = '#0a63ea'; g.beginPath(); g.moveTo(x - 9, 53 + k); g.lineTo(x, 42 + k); g.lineTo(x + 9, 53 + k); g.fill(); box(g, x - 92, 52 + k, 184, 36, 10, '#0a63ea'); say(g, 'Click for its menu', x, 76 + k, 19, '#fff', 700, 'center'); this.hit(x - 92, 44, 184, 50, () => this.drop()); }
      if (!this.menu) return; this.hit(0, 40, W, H, () => this.shut());
      const row = (k, X, y, wide) => { const m = this.mouse, on = !k.off && m && m[0] > X && m[0] < X + wide && m[1] > y && m[1] < y + 33, ink = on ? '#fff' : k.off ? '#8b8f98' : '#1d1d1f'; if (on || (k.more && this.sub)) box(g, X + 6, y, wide - 12, 33, 7, on ? '#0a6cff' : '#d5d8e2'); say(g, k.label, X + 36, y + 23, 19, ink, 500); g.strokeStyle = ink; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (k.tick) { g.moveTo(X + 15, y + 17); g.lineTo(X + 20, y + 22); g.lineTo(X + 28, y + 11); } if (k.more) { g.moveTo(X + wide - 23, y + 11); g.lineTo(X + wide - 17, y + 17); g.lineTo(X + wide - 23, y + 23); } g.stroke(); if (!k.off) this.hit(X, y, wide, 33, k.run); };
      const plate = (X, y, wide, h) => { g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 26; g.shadowOffsetY = 8; box(g, X, y, wide, h, 12, '#f4f5f9'); g.restore(); };
      const X = Math.min(x - 21, 364), list = this.items; plate(X, 42, 262, 302); this.hit(X, 42, 262, 302, () => {}); let y = 49, at = 0; for (const k of list) { if (!k) { g.fillStyle = '#d3d6de'; g.fillRect(X + 16, y + 6, 230, 1.5); y += 13; continue; } if (k.more) at = y; row(k, X, y, 262); y += 33; }
      if (this.sub) { plate(X - 138, at - 6, 142, 112); this.levels.forEach((k, i) => row(k, X - 138, at + i * 33, 142)); }
    }
    dialog(g) {
      const intro = this.alert === 'intro'; g.fillStyle = 'rgba(15,18,30,.5)'; g.fillRect(0, 0, W, H); this.hit(0, 0, W, H, () => {}); const y = intro ? 62 : 140, h = intro ? 362 : 206; box(g, 90, y, 460, h, 20, '#f4f5f9'); nose(g, 320, y + 40, 46, 0, '#1d1d1f'); say(g, 'Practice', 320, y + 88, 23, '#1d1d1f', 800, 'center');
      if (intro) { const a = wrap(g, INTRO[0], 118, y + 120, 19, '#1d1d1f', 408, 500, 1.28); wrap(g, INTRO[1], 118, a + 8, 19, '#1d1d1f', 408, 500, 1.28); } else { say(g, 'Done. Sneeze Shield now knows', 320, y + 118, 19, '#1d1d1f', 500, 'center'); say(g, 'how your face winds up.', 320, y + 142, 19, '#1d1d1f', 500, 'center'); }
      const b = (x, wide, t, back, ink, run) => { box(g, x, y + h - 52, wide, 38, 9, back); say(g, t, x + wide / 2, y + h - 26, 19, ink, 700, 'center'); this.hit(x, y + h - 56, wide, 46, run); }; if (intro) { b(118, 196, 'Cancel', '#dcdfe8', '#1d1d1f', () => { this.alert = null; }); b(326, 196, 'Start', '#0a6cff', '#fff', () => this.practise()); } else b(118, 404, 'OK', '#0a6cff', '#fff', () => { this.alert = null; });
    }
  }

  Demos.make.sneeze = () => new Sneeze();
}
