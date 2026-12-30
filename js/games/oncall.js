// Who Broke Production?: one small night
{
  const { Demo, W, H, calm, box, disc, say, wrap, nudge } = window.Demos;

  // Faces are the game's own. The incident is a tiny one made for this site, so no level is spoiled.
  const HAIR = {
    you: ['#d9a27e', '#5b3a22', 'M11 28 q-2 -22 21 -22 q23 0 21 22 l-5 -8 q-9 -2 -14 -7 q-6 7 -17 8 Z'],
    noor: ['#d3a07a', '#4a2a22', 'M9 30 a23 24 0 0 1 46 0 v12 q-3 6 -8 5 v-17 q-20 0 -26 -12 q-1 8 -4 12 v17 q-6 1 -8 -5 Z'],
    anselm: ['#f0cfb4', '#d8c9a8', 'M14 25 q0 -16 18 -16 t18 16 l-4 -4 q-6 -6 -14 -6 t-14 6 Z M20 42 q12 12 24 0 v6 q-12 13 -24 0 Z'],
    ifeoma: ['#7a4c33', '#20161a', 'M7 27 a25 23 0 0 1 50 0 q0 10 -8 11 q1 -11 -5 -16 q-12 3 -24 0 q-6 5 -5 16 q-8 -1 -8 -11 Z'],
    leo: ['#c88f66', '#17110f', 'M13 26 q-2 -19 19 -19 q22 0 19 19 q-3 -8 -8 -10 q-12 4 -23 0 q-5 3 -7 10 Z'],
    odile: ['#8d5a3c', '#2b1a17', 'M8 30 a24 25 0 0 1 48 0 q0 8 -5 10 l-3 -14 q-16 2 -32 0 l-3 14 q-5 -2 -5 -10 Z'],
    kenji: ['#e9bd94', '#20222e', 'M12 26 q0 -20 20 -20 t20 20 l-5 -5 q-15 2 -30 0 Z'],
  };
  const TEAMS = [
    { id: 'algo', who: 'anselm', team: 'Algo', line: 'We take the discount off the price. Tonight that is all of it.' },
    { id: 'data', who: 'ifeoma', team: 'Data', line: 'We loaded the sale at 02:31. We wrote 10, for 10%. Oh.', yes: true },
    { id: 'payments', who: 'leo', team: 'Payments', line: 'We charged exactly what you asked for. Nothing.' },
    { id: 'network', who: 'kenji', team: 'Network', line: 'Every order arrived. All of them free.' },
    { id: 'platform', who: 'odile', team: 'Platform', line: 'Our servers are fine. Quite relaxed, in fact.' },
    { id: 'frontend', who: 'noor', team: 'Frontend', line: 'We show the price we are given. Tonight that is 0.' },
  ];
  const CLUES = [
    { id: 'receipt', label: 'Read a receipt', rows: [['1 mug', '12.00'], ['Sale', '-12.00'], ['To pay', '0.00']], note: 'The sale takes off everything.' },
    { id: 'changes', label: 'See what changed', rows: [['02:10', 'New servers'], ['02:29', 'Faster search'], ['02:31', 'Sale loaded']], note: 'The first free order: 02:31.' },
    { id: 'file', label: 'Open the sale file', rows: [['Sale', 'Mugs'], ['Discount', '10'], ['By', 'Data']], note: 'The shop reads 0.10 as ten percent.' },
  ];
  const NEXT = [
    { label: 'Everybody is more careful', reply: 'Everybody was careful. It happened anyway.' },
    { label: 'The file has to say 10%, not 10', yes: true },
    { label: 'No more sales at night', reply: 'Then it happens at noon, with more customers.' },
  ];
  const face = (g, who, x, y, r, ring) => {
    const [skin, hair, outline] = HAIR[who]; disc(g, x, y, r + 4, ring || '#33407a');
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = '#222c5a'; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.translate(x - r, y - r); g.scale(r / 32, r / 32);
    g.fillStyle = '#4655a0'; g.fill(new Path2D('M8 64 q2 -16 24 -16 t24 16 Z')); g.fillStyle = skin; g.fill(new Path2D('M26 40 h12 v12 q-6 5 -12 0 Z'));
    g.beginPath(); g.ellipse(32, 31, 14, 17, 0, 0, 7); g.fill(); disc(g, 27, 31, 1.9, '#0b0a18'); disc(g, 38, 31, 1.9, '#0b0a18');
    g.strokeStyle = '#0b0a18'; g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke(new Path2D('M27 38.5 q5.5 5 11 0')); g.fillStyle = hair; g.fill(new Path2D(outline)); g.restore();
  };

  class OnCall extends Demo {
    constructor() { super(); this.name = 'Who Broke Production?'; this.reset(); this.city = this.build(); }
    reset() { Object.assign(this, { state: 'ringing', c: 0, asked: [], seen: [], minutes: 33, view: null, wrong: [], bits: [] }); }
    get ok() { return this.state === 'next' || this.state === 'fixed'; }
    get left() { return Math.max(0, Math.ceil(this.minutes)); }
    get free() { return Math.round((33 - this.minutes) * 18); }
    get status() { return { ringing: 'Alarm ringing', call: `${this.left} min left`, next: 'One last question', fixed: 'Works again', lost: 'Battery empty' }[this.state]; }
    get buttons() {
      if (this.state === 'ringing') return [{ label: "I'm on it", run: () => this.answer() }];
      if (this.state === 'fixed' || this.state === 'lost') return [{ label: this.state === 'lost' ? 'Try again' : 'Play again', run: () => { this.reset(); this.answer(); } }];
      if (this.state === 'next') return NEXT.map((k, i) => ({ label: k.label, run: () => this.choose(i) }));
      if (this.found) return [{ label: 'Fix it together', run: () => this.fix() }];
      return [...CLUES.map((k) => ({ label: k.label, run: () => this.look(k) })), ...TEAMS.filter((k) => !this.asked.includes(k.id)).map((k) => ({ label: k.team, name: `Call ${k.team}`, run: () => this.ask(k) }))];
    }
    get found() { return this.view?.yes; }
    answer() { this.state = 'call'; this.c = 0; }
    spend(n) { this.minutes = Math.max(0, this.minutes - n); }
    look(k) { if (this.state !== 'call' || this.found) return; this.view = k; this.c = 0; if (!this.seen.includes(k.id)) { this.seen.push(k.id); this.spend(4); } }
    ask(k) { if (this.asked.includes(k.id) || this.state !== 'call' || this.found) return; this.asked.push(k.id); this.view = k; this.c = 0; if (!k.yes) this.spend(5); }
    fix() { this.state = 'next'; this.c = 0; }
    choose(i) {
      if (this.state !== 'next') return; if (!NEXT[i].yes) { if (!this.wrong.includes(i)) this.wrong.push(i); this.reply = NEXT[i].reply; return; }
      this.state = 'fixed'; this.c = 0; if (!calm.matches) this.bits = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: -Math.random() * 260, v: 90 + Math.random() * 150, a: Math.random() * 6, c: ['#ff74ba', '#46dd75', '#7dbdff', '#ffe23d'][(Math.random() * 4) | 0] }));
    }
    step(dt) {
      this.c += dt; if (this.state === 'call' && !this.found) { this.spend(dt / 3.2); if (this.minutes <= 0) { this.state = 'lost'; this.c = 0; this.changed(); } }   // one minute of the night is 3.2 seconds
      for (const b of this.bits) { b.y += b.v * dt; b.a += dt * 4; }
    }
    build() {
      let seed = 5; const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const list = [];
      for (let d = 0; d < 26; d++) for (let x = 0; x < 14; x++) { const y = d - x; if (y < 0 || y > 13 || x === 5 || y === 5) continue; const tower = x === 7 && y === 7; if (!tower && roll() < 0.14) continue;
        const near = x >= 7 && y >= 7 && Math.abs(x - y) < 3; list.push({ x, y, z: tower ? 210 : 16 + roll() * roll() * (near ? 14 : 100), tower, pink: roll() < 0.24, s: Array.from({ length: 24 }, roll) }); }
      return list;
    }
    town(g, tone) {
      const at = (x, y, z) => [400 + (x - y) * 38, -10 + (x + y) * 19 - z];
      const poly = (...p) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); };
      g.fillStyle = '#0b1024'; g.fillRect(0, 0, W, H);
      const red = tone === 'red', edge = { red: '#ff6b66', green: '#46dd75' }[tone];
      for (const b of this.city) {
        const [a, c, d, e] = [b.x + 0.12, b.y + 0.12, b.x + 0.88, b.y + 0.88], t = b.tower;
        g.lineWidth = t ? 2.5 : 1; g.strokeStyle = t ? edge : b.pink ? 'rgba(255,92,180,.5)' : 'rgba(67,240,255,.45)';
        poly(at(a, e, 0), at(d, e, 0), at(d, e, b.z), at(a, e, b.z)); g.fillStyle = t ? (red ? '#5a1022' : '#0f4a2c') : '#0e2142'; g.fill(); g.stroke();
        poly(at(d, c, 0), at(d, e, 0), at(d, e, b.z), at(d, c, b.z)); g.fillStyle = t ? (red ? '#3d0a18' : '#0a331e') : '#0a1730'; g.fill(); g.stroke();
        poly(at(a, c, b.z), at(d, c, b.z), at(d, e, b.z), at(a, e, b.z)); g.fillStyle = t ? (red ? '#94203a' : '#1d8a50') : '#173460'; g.fill(); g.stroke();
        g.strokeStyle = b.pink ? '#ffd0ea' : '#ffe99a'; g.lineWidth = 2.6; g.globalAlpha = 0.65; let i = 0;
        for (let f = 10; f < b.z - 7; f += 11) for (const s of [0.25, 0.6]) if (b.s[i++ % 24] < 0.45) { g.beginPath(); g.moveTo(...at(a + 0.76 * s, e, f)); g.lineTo(...at(a + 0.76 * s + 0.14, e, f)); g.stroke(); }
        g.globalAlpha = 1;
      }
      const [x, y] = at(7.5, 7.5, 210), p = red ? 0.5 + 0.5 * Math.sin(this.t * 7) : 0.3;
      const glow = g.createRadialGradient(x, y, 0, x, y, 110); glow.addColorStop(0, red ? `rgba(255,80,75,${0.35 + 0.4 * p})` : 'rgba(70,221,117,.45)'); glow.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = glow; g.fillRect(x - 110, y - 110, 220, 220); disc(g, x, y, 7, edge);
    }
    draw(g) {
      if (this.state === 'call') return this.call(g);
      const down = !this.ok, at = (y, s, size, ink, weight, width = 340) => wrap(g, s, 50, y, size, ink, width, weight, 1.28); this.town(g, down ? 'red' : 'green');
      const shake = this.state === 'ringing' && !calm.matches ? Math.sin(this.t * 46) * 1.6 * (Math.sin(this.t * 3) > 0) : 0; g.save(); g.translate(shake, 0);
      const top = this.state === 'next' ? 88 : 176; box(g, 28, top, this.state === 'next' ? 470 : 388, 456 - top, 16, 'rgba(9,10,22,.97)'); g.strokeStyle = 'rgba(140,152,255,.5)'; g.lineWidth = 1.5; g.stroke();
      const big = (text, y, run, back = '#0a63ea') => { box(g, 48, y, 348, 54, 12, back); say(g, text, 222, y + 35, 23, '#fff', 700, 'center'); this.hit(28, top, 388, 456 - top, run); };
      if (this.state === 'ringing') {
        box(g, 48, 198, 44, 44, 10, '#d42a35'); say(g, '!', 70, 230, 29, '#fff', 800, 'center'); say(g, 'Every order costs 0.00', 106, 218, 23, '#f5f5f7', 700); say(g, 'Since 02:31. It is 02:47.', 106, 243, 19, '#c3cdf0', 500);
        g.strokeStyle = '#ff6b66'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(50, 346); g.lineTo(196, 346); for (let i = 0; i <= 30; i++) g.lineTo(200 + i * 6.4, 284 + Math.sin(i * 1.4 + this.t * 5) * 4); g.stroke(); g.lineTo(392, 358); g.lineTo(50, 358); g.closePath(); g.fillStyle = 'rgba(212,42,53,.25)'; g.fill(); nudge(g, this, 48, 382, 348, 54, 12, '#ffe23d'); big("I'm on it", 382, () => this.answer());
        const k = calm.matches ? 0 : Math.abs(Math.sin(this.t * 3.4)) * 9, x = 428 + k; g.fillStyle = '#ffe23d'; g.beginPath(); g.moveTo(x - 12, 409); g.lineTo(x + 2, 398); g.lineTo(x + 2, 420); g.fill(); box(g, x, 386, 178, 46, 12, '#ffe23d'); say(g, 'Click to answer', x + 89, 416, 21, '#14112e', 800, 'center'); this.hit(420, 380, 200, 60, () => this.answer());
      } else if (this.state === 'next') {
        say(g, 'Orders cost money again.', 50, 126, 24, '#6cf096', 700); say(g, 'What stops it next time?', 50, 162, 24, '#f5f5f7', 700);
        NEXT.forEach((k, i) => { const y = 184 + i * 62, no = this.wrong.includes(i); box(g, 48, y, 430, 52, 12, no ? '#1b2040' : '#0a63ea'); say(g, k.label, 68, y + 34, 21, no ? '#a9b6de' : '#fff', 700); if (no) { g.strokeStyle = '#a9b6de'; g.lineWidth = 2; g.beginPath(); g.moveTo(68, y + 28); g.lineTo(68 + g.measureText(k.label).width, y + 28); g.stroke(); } this.hit(48, y, 430, 52, () => this.choose(i)); });
        if (this.wrong.length) at(398, this.reply, 20, '#ffd98a', 600, 420); else at(398, 'Pick the one that still works when everybody is tired.', 20, '#c3cdf0', 500, 420);
      } else if (this.state === 'fixed') {
        const m = 33 - this.left; say(g, m < 14 ? 'Calm under fire' : m < 24 ? 'A good night’s work' : 'Just in time', 50, 220, 29, '#6cf096', 800); say(g, `${m} minutes, ${this.free} free orders.`, 50, 254, 21, '#f5f5f7', 600);
        at(292, 'And nobody to blame: 10 looked right to everybody. Now the file says what it means.', 20, '#c3cdf0', 500); big('Play again', 384, () => { this.reset(); this.answer(); });
      } else {
        say(g, 'The battery is empty.', 50, 220, 28, '#ff9a96', 800); say(g, `${this.free} free orders went out.`, 50, 254, 21, '#f5f5f7', 600);
        at(292, 'Clues cost 4 minutes, a wrong call costs 5. Start with what changed.', 20, '#c3cdf0', 500); big('Try again', 384, () => { this.reset(); this.answer(); });
      }
      g.restore(); for (const b of this.bits) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.c; g.fillRect(-5, -3, 10, 6); g.restore(); }
    }
    call(g) {
      g.fillStyle = '#0d1220'; g.fillRect(0, 0, W, H); g.fillStyle = '#151b33'; g.fillRect(0, 0, W, 46); const low = this.minutes < 12;
      const look = !this.view && !this.seen.length && !this.asked.length, pick = !look && !this.found; say(g, look ? '1. Open a clue' : pick ? '2. Call the team that can fix it' : '3. Now fix it', 18, 31, 21, '#ff9bce', 700); say(g, `${this.left} min left`, 622, 31, 20, low ? '#ff9a96' : '#f5f5f7', 700, 'right');
      g.strokeStyle = '#f5f5f7'; g.lineWidth = 2; g.strokeRect(462, 15, 34, 17); g.fillStyle = low ? '#ff6b66' : '#46dd75'; g.fillRect(464.5, 17.5, 29 * this.minutes / 33, 12);
      const cx = 184, cy = 262;
      TEAMS.forEach((k, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 3, x = cx + Math.cos(a) * 140, y = cy + Math.sin(a) * 146 - 10, done = this.asked.includes(k.id), no = done && !k.yes;
        g.strokeStyle = done ? (k.yes ? '#46dd75' : 'rgba(140,152,255,.3)') : '#ff74ba'; g.lineWidth = no ? 2 : 4; g.setLineDash(no ? [3, 8] : []); const p = (r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r - 6]; g.beginPath(); g.moveTo(...p(88)); g.lineTo(...p(54 + (done || calm.matches ? 0 : 4 * Math.sin(this.t * 4 + i)))); g.stroke(); g.setLineDash([]);
        g.globalAlpha = no ? 0.45 : 1; if (pick && !done) nudge(g, this, x - 34, y - 34, 68, 68, 34, '#ff9bce', i / 6); face(g, k.who, x, y, 34, done && k.yes ? '#46dd75' : '#33407a'); g.globalAlpha = 1; say(g, k.team, x, y + 60, 19, no ? '#a9b6de' : '#f5f5f7', 700, 'center'); if (!done && !this.found) this.hit(x - 46, y - 42, 92, 108, () => this.ask(k));
      });
      face(g, 'you', cx, cy - 6, 34, '#ff6b66');
      const X = 366, V = this.view; box(g, X, 58, 260, 244, 14, '#141a30');
      if (!V) { say(g, 'Every order costs 0.00.', X + 16, 92, 21, '#f5f5f7', 700); wrap(g, 'Six teams, six theories. Open a clue below, then call the one that can fix it.', X + 16, 126, 20, '#c3cdf0', 230); say(g, 'Look: 4 min', X + 16, 246, 19, '#c3cdf0', 600); say(g, 'Wrong call: 5 min', X + 16, 274, 19, '#c3cdf0', 600); }
      else if (V.rows) { box(g, X + 12, 72, 236, 134, 6, '#fffdf4'); V.rows.forEach(([a, b], i) => { say(g, a, X + 26, 104 + i * 38, 20, '#1d1d1f', 600); say(g, b, X + 234, 104 + i * 38, 20, i === (V.id === 'file' ? 1 : 2) ? '#b3261e' : '#1d1d1f', 700, 'right'); if (i) { g.fillStyle = '#d9d2c0'; g.fillRect(X + 26, 78 + i * 38, 208, 1.5); } }); wrap(g, V.note, X + 16, 236, 21, '#ffd98a', 230, 700); }
      else { face(g, V.who, X + 38, 98, 22); say(g, V.team, X + 74, 105, 22, '#f5f5f7', 700); wrap(g, `“${V.line}”`, X + 16, 150, 20, '#f5f5f7', 230); if (!V.yes) { box(g, X + 12, 252, 236, 40, 10, '#4a3608'); say(g, 'Not here. One theory less!', X + 24, 279, 18, '#fff', 700); } }
      if (V?.yes) { box(g, X, 314, 260, 150, 14, '#14532d'); say(g, 'Found it.', X + 130, 356, 28, '#fff', 800, 'center'); nudge(g, this, X + 16, 384, 228, 58, 12, '#ffffff'); box(g, X + 16, 384, 228, 58, 12, '#46dd75'); say(g, 'Fix it together', X + 130, 421, 23, '#06240f', 800, 'center'); this.hit(X, 314, 260, 150, () => this.fix()); return; }
      CLUES.forEach((k, i) => { const y = 314 + i * 52, seen = this.seen.includes(k.id), on = V === k; if (look) nudge(g, this, X + 8, y + 7, 244, 32, 6, '#ffe23d', i / 3); box(g, X, y, 260, 46, 10, on || look ? '#0a63ea' : '#232b52'); say(g, k.label, X + 16, y + 30, 20, '#fff', 700); if (seen) { g.strokeStyle = '#6cf096'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X + 222, y + 23); g.lineTo(X + 230, y + 31); g.lineTo(X + 243, y + 15); g.stroke(); } else say(g, '4 min', X + 246, y + 30, 18, look ? '#fff' : '#c3cdf0', 600, 'right'); this.hit(X, y, 260, 46, () => this.look(k)); });
    }
  }

  Demos.make.oncall = () => new OnCall();
  Object.assign(Demos, { CLUES });
}
