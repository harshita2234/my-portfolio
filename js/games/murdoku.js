// Murdoku Helper: a small case to practise on
{
  const { Demo, W, H, clamp, calm, box, disc, say, wrap, invite } = window.Demos;

  // An own 4 x 4 case, not one from the real game. Easy on purpose: two clues name a square, Bruno's column then
  // settles Cleo's, and Victor gets what is left. There is somebody in every room, and exactly one answer.
  const CASE = {
    n: 4, rooms: ['kkgg', 'kkgg', 'hhhh', 'hhhh'], names: { k: 'Kitchen', g: 'Garden', h: 'Hall' }, things: { '0,1': 'table', '0,2': 'plant', '2,0': 'books' },
    people: { A: ['Ada', '#e0a100', 'Just below the plant.'], B: ['Bruno', '#1a4fb5', 'Just left of the table.'], C: ['Cleo', '#7a3fc0', 'In the hall, by the books.'], V: ['Victor', '#b3261e', 'In the hall, with a killer.'] }, killer: 'C',
    answer: { B: [0, 0], A: [1, 2], C: [2, 1], V: [3, 3] }, why: { B: 'Bruno stands just left of the table.', A: 'Ada is just below the plant.', C: 'By the books, but not in Bruno’s column: Cleo.', V: 'One row and one column left, for Victor.' },
  };
  const ALL = [...'ABCV'], roomOf = ([r, c]) => CASE.rooms[r][c], from = (p, thing) => { const [r, c] = Object.keys(CASE.things).find((k) => CASE.things[k] === thing).split(',').map(Number); return [p[0] - r, p[1] - c].join(); };
  const FITS = { A: (p) => from(p.A, 'plant') === '1,0', B: (p) => from(p.B, 'table') === '0,-1', C: (p) => roomOf(p.C) === 'h' && ['0,1', '1,0', '-1,0', '0,-1'].includes(from(p.C, 'books')), V: (p) => roomOf(p.V) === 'h' && ['A', 'B', 'C'].filter((k) => p[k] && roomOf(p[k]) === 'h').length === 1 };

  class Murdoku extends Demo {
    constructor() { super(); this.name = 'Murdoku Helper'; this.font = '"Courier Prime", "Courier New", monospace'; this.clear(); }
    clear() { Object.assign(this, { placed: {}, history: [], letter: 'A', c: 0, flash: null, state: 'place', bad: [], out: [], left: [], told: false, msg: 'Pick a person, then a square. One in each row and column.' }); }
    take() { if (this.auto) this.clear(); super.take(); }
    get status() { return this.state === 'show' ? 'The answer' : this.state === 'solved' ? 'Case closed' : this.state === 'accuse' ? 'Who did it?' : `${Object.keys(this.placed).length} of 4 placed`; }
    get buttons() {
      if (this.state === 'solved' || this.state === 'show') return [{ label: 'Play again', run: () => this.clear() }]; const answer = { label: 'Show the answer', run: () => this.reveal() }; if (this.state === 'accuse') return [...['A', 'B', 'C'].map((L) => ({ label: `Accuse ${CASE.people[L][0]}`, run: () => this.accuse(L) })), answer];
      const free = []; if (!this.placed[this.letter]) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (this.open(r, c)) free.push({ label: `${CASE.names[roomOf([r, c])]}, row ${r + 1}, column ${c + 1}`, run: () => this.put(r, c) });
      return [...ALL.map((L) => ({ label: CASE.people[L][0], on: this.letter === L, run: () => this.pick(L) })), ...free, { label: 'Undo', run: () => this.undo() }, { label: 'Start again', run: () => this.clear() }, answer];
    }
    // The answer, one person at a time, each with the reason
    reveal() { this.clear(); Object.assign(this, { state: 'show', told: true, left: Object.keys(CASE.answer), msg: 'Here is how it goes.', c: 0 }); }
    lineOf(r, c) { return ALL.find((L) => this.placed[L] && (this.placed[L][0] === r || this.placed[L][1] === c)); }
    open(r, c) { return !CASE.things[`${r},${c}`] && !this.lineOf(r, c); }
    pick(L) { if (this.state === 'accuse') return this.accuse(L); if (this.state !== 'place') return; if (this.placed[L]) this.lift(L); this.letter = L; }
    lift(L) { delete this.placed[L]; this.history = this.history.filter((k) => k !== L); this.letter = L; this.bad = []; this.state = 'place'; this.msg = `${CASE.people[L][0]} is back in your hand.`; }
    undo() { const L = this.history.at(-1); if (L && this.state !== 'solved' && this.state !== 'show') this.lift(L); }
    put(r, c) {
      if (this.state === 'solved' || this.state === 'show') return; const here = ALL.find((L) => this.placed[L]?.[0] === r && this.placed[L]?.[1] === c); if (here) return this.lift(here); if (this.state === 'accuse') return;
      const L = this.letter, no = (m) => { this.msg = m; this.flash = { r, c, t: 0.5 }; }, thing = CASE.things[`${r},${c}`];
      if (thing) return no({ table: 'Nobody stands on the table.', plant: 'The plant was here first.', books: 'The bookcase is in the way.' }[thing]);
      const hit = this.lineOf(r, c); if (hit) return no(`${CASE.people[hit][0]} already has that ${this.placed[hit][0] === r ? 'row' : 'column'}.`);
      this.placed[L] = [r, c]; this.history.push(L); this.flash = { r, c, t: 0.5, good: true }; this.bad = []; this.letter = ALL.find((k) => !this.placed[k]) || L; const n = Object.keys(this.placed).length;
      if (n < 4) { this.msg = `${CASE.people[L][0]} rules out the rest of that row and column.`; return; }
      this.bad = ALL.filter((k) => !FITS[k](this.placed)); if (this.bad.length) this.msg = `${this.bad.length > 1 ? 'Some clues don’t' : CASE.people[this.bad[0]][0] + '’s clue doesn’t'} fit yet. Click a person to lift them.`; else { this.state = 'accuse'; this.out = []; this.msg = 'Every clue fits. So who was alone with Victor?'; }
    }
    accuse(L) { if (L === 'V') { this.msg = 'Victor did not do this to himself.'; return; } if (L !== CASE.killer) { if (!this.out.includes(L)) this.out.push(L); this.msg = `${CASE.people[L][0]} was in the ${CASE.names[roomOf(this.placed[L])].toLowerCase()}. Look again.`; return; } this.state = 'solved'; this.c = 0; this.msg = 'It was Cleo, in the hall, alone with Victor.'; }
    step(dt) {
      this.c += dt; if (this.flash && (this.flash.t -= dt) < 0) this.flash = null;
      if (this.state === 'show' && this.c > (this.history.length ? 1.7 : 0.7)) {
        const L = this.left.shift(); this.c = 0; if (L) { this.placed[L] = [...CASE.answer[L]]; this.history.push(L); this.msg = CASE.why[L]; this.flash = { r: CASE.answer[L][0], c: CASE.answer[L][1], t: 0.5, good: true }; } else { this.state = 'solved'; this.msg = 'So it was Cleo, in the hall, alone with Victor.'; this.changed(); }
      }
      if (this.auto && !calm.matches) { const n = this.history.length; if (n === 0 && this.c > 1.4) { this.letter = 'B'; this.put(0, 0); this.c = 0; } else if (n === 1 && this.c > 2.6) { this.letter = 'A'; this.put(1, 2); this.c = 0; } else if (n === 2 && this.c > 3) this.clear(); }
    }
    floor(g, k, x, y, S) {
      const seed = (x * 7 + y * 13) | 0; if (k === 'k') { g.fillStyle = '#f7efe0'; g.fillRect(x, y, S, S); g.fillStyle = '#9fd3cf'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(x + i * S / 4, y + j * S / 4, S / 4, S / 4); }
      if (k === 'l') { g.fillStyle = '#d9a066'; g.fillRect(x, y, S, S); g.fillStyle = '#c98d52'; for (let i = 0; i < 4; i++) { g.fillRect(x, y + i * S / 4, S, 2); g.fillRect(x + ((i * 37 + seed) % 5) * S / 5, y + i * S / 4, 2, S / 4); } }
      if (k === 'g') { g.fillStyle = '#9ccb6b'; g.fillRect(x, y, S, S); g.strokeStyle = '#7fb250'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = x + 12 + ((i * 53 + seed) % (S - 24)), b = y + 14 + ((i * 31 + seed * 3) % (S - 22)); g.beginPath(); g.moveTo(a - 4, b - 6); g.lineTo(a, b); g.lineTo(a + 4, b - 7); g.stroke(); } }
      if (k === 'h') { g.fillStyle = '#efe6f4'; g.fillRect(x, y, S, S); g.fillStyle = '#d5c4e3'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = x + (i + 0.5) * S / 2, b = y + (j + 0.5) * S / 2; g.beginPath(); g.moveTo(a, b - 13); g.lineTo(a + 13, b); g.lineTo(a, b + 13); g.lineTo(a - 13, b); g.fill(); } }
    }
    thing(g, k, x, y, S) {
      const m = S / 2; g.save(); g.translate(x + m, y + m); g.shadowColor = 'rgba(40,20,10,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4;
      if (k === 'table') { for (const [a, b] of [[-32, 0], [32, 0], [0, -32], [0, 32]]) box(g, a - 10, b - 10, 20, 20, 6, '#8a4b2a'); disc(g, 0, 0, 29, '#f4f0e6'); g.shadowColor = 'transparent'; g.strokeStyle = '#d5493f'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.stroke(); disc(g, -8, -4, 8, '#fff'); disc(g, -8, -4, 5, '#e9b44c'); disc(g, 9, 6, 6, '#7a2f1c'); }
      if (k === 'plant') { disc(g, 0, 0, 21, '#b9542f'); g.shadowColor = 'transparent'; for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * 0.7 + 0.2); g.fillStyle = i % 2 ? '#2f7d3b' : '#3f9a4b'; g.beginPath(); g.ellipse(21, 0, 19, 8, 0, 0, 7); g.fill(); g.restore(); } disc(g, 0, 0, 8, '#e8557b'); }
      if (k === 'books') { box(g, -39, -31, 78, 62, 5, '#6b3a1f'); g.shadowColor = 'transparent'; const hue = ['#d5493f', '#f2c14e', '#2f6fb5', '#f4f0e6', '#3f9a4b', '#8d5bc4', '#e8557b']; for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) box(g, -34 + i * 9.8, -26 + r * 28, 8, 24, 2, hue[(i * 3 + r * 2) % 7]); }
      g.restore();
    }
    // People from above: a sun hat, a chef's hat, a fedora, and Victor.
    person(g, L, x, y, k = 1, ghost) {
      const c = CASE.people[L][1]; g.save(); g.translate(x, y); g.scale(k, k); if (ghost) { g.globalAlpha = 0.62; g.strokeStyle = '#1d1d1f'; g.lineWidth = 2; g.setLineDash([5, 6]); g.beginPath(); g.arc(0, 0, 26, 0, 7); g.stroke(); say(g, L, 0, 10, 28, '#1d1d1f', 700, 'center'); g.restore(); return; }
      g.shadowColor = 'rgba(30,15,10,.45)'; g.shadowBlur = 7; g.shadowOffsetY = 4; const ink = (s, col) => say(g, s, 0, 9, 25, col, 700, 'center');
      if (L === 'A') { disc(g, 0, 0, 34, '#ffd23f'); g.shadowColor = 'transparent'; g.strokeStyle = '#e0a100'; g.lineWidth = 1.5; for (const r of [30, 26]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } disc(g, 0, 0, 20, '#d5493f'); disc(g, 0, 0, 16, '#ffe58a'); ink('A', '#1d1d1f'); }
      if (L === 'B') { for (let i = 0; i < 9; i++) disc(g, Math.cos(i * 0.698) * 19, Math.sin(i * 0.698) * 19, 13, '#ffffff'); g.shadowColor = 'transparent'; disc(g, 0, 0, 22, '#ffffff'); g.strokeStyle = '#c9d4e8'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(Math.cos(i * 0.698 + 0.35) * 18, Math.sin(i * 0.698 + 0.35) * 18); g.lineTo(Math.cos(i * 0.698 + 0.35) * 28, Math.sin(i * 0.698 + 0.35) * 28); g.stroke(); } ink('B', c); }
      if (L === 'C') { g.fillStyle = '#5b2a99'; g.beginPath(); g.ellipse(0, 0, 35, 28, 0, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#1d1030'; g.beginPath(); g.ellipse(0, 0, 22, 19, 0, 0, 7); g.fill(); g.fillStyle = '#8d5bd0'; g.beginPath(); g.ellipse(0, 0, 19, 16, 0, 0, 7); g.fill(); ink('C', '#fff'); }
      if (L === 'V') { g.rotate(0.3); g.strokeStyle = '#ffffff'; g.lineWidth = 21; g.lineCap = 'round'; g.lineJoin = 'round'; const b = new Path2D('M0 -8 L0 12 M0 -4 L-22 -14 M0 -4 L22 -18 M0 12 L-14 30 M0 12 L16 28'); g.stroke(b); disc(g, 0, -20, 15, '#fff'); g.shadowColor = 'transparent'; g.strokeStyle = '#b3261e'; g.lineWidth = 15; g.stroke(b); disc(g, 0, -20, 12, '#f0c3a0'); g.rotate(-0.3); say(g, 'V', 0, 14, 21, '#fff', 700, 'center'); }
      g.restore();
    }
    draw(g) {
      g.fillStyle = '#f1e8d0'; g.fillRect(0, 0, W, H); const X = 18, Y = 18, S = 99, done = this.state === 'solved';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const x = X + c * S, y = Y + r * S, thing = CASE.things[`${r},${c}`], who = ALL.find((L) => this.placed[L]?.[0] === r && this.placed[L]?.[1] === c); this.floor(g, CASE.rooms[r][c], x, y, S);
        if (thing) this.thing(g, thing, x, y, S); else if (!who && this.lineOf(r, c) && (this.state === 'place' || this.state === 'show')) { g.fillStyle = 'rgba(243,134,124,.84)'; g.fillRect(x, y, S, S); }
        else if (!who && this.state === 'place' && !this.placed[this.letter]) this.person(g, this.letter, x + S / 2, y + S / 2, 1, true);
        g.strokeStyle = 'rgba(40,24,14,.28)'; g.lineWidth = 1.5; g.strokeRect(x, y, S, S); this.hit(x, y, S, S, () => this.put(r, c));
      }
      const spot = this.placed.V; if ((this.state === 'accuse' || done) && spot) { g.fillStyle = `rgba(255,214,64,${calm.matches ? 0.35 : 0.28 + 0.12 * Math.sin(this.t * 5)})`; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (roomOf([r, c]) === roomOf(spot)) g.fillRect(X + c * S, Y + r * S, S, S); }
      g.strokeStyle = '#1d1512'; g.lineWidth = 7; g.lineCap = 'square'; g.strokeRect(X, Y, S * 4, S * 4); g.beginPath();
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = X + c * S, y = Y + r * S; if (c < 3 && CASE.rooms[r][c] !== CASE.rooms[r][c + 1]) { g.moveTo(x + S, y); g.lineTo(x + S, y + S); } if (r < 3 && CASE.rooms[r][c] !== CASE.rooms[r + 1][c]) { g.moveTo(x, y + S); g.lineTo(x + S, y + S); } } g.stroke();
      for (const [k, r, c] of [['k', 1, 0], ['g', 0, 3], ['h', 2, 3]]) { const t = CASE.names[k], w = t.length * 9.6 + 12; box(g, X + c * S + 5, Y + r * S + 5, w, 21, 3, 'rgba(255,253,244,.92)'); say(g, t, X + c * S + 11, Y + r * S + 20, 16, '#1d1d1f', 700); }
      for (const L of ALL) { const q = this.placed[L]; if (!q) continue; const f = this.flash?.good && this.flash.r === q[0] && this.flash.c === q[1] ? 1 + this.flash.t * 0.9 : 1; this.person(g, L, X + (q[1] + 0.5) * S, Y + (q[0] + 0.5) * S + (q[0] === 0 || q[0] === 3 ? 4 : 0), 1.02 * f); }
      if (this.flash && !this.flash.good) { g.strokeStyle = '#c62828'; g.lineWidth = 6; g.strokeRect(X + this.flash.c * S + 6, Y + this.flash.r * S + 6, S - 12, S - 12); }
      ALL.forEach((L, i) => {
        const x = 430, y = 18 + i * 86, [name, , clue] = CASE.people[L], on = this.letter === L && !this.placed[L] && this.state === 'place', acc = this.state === 'accuse' && L !== 'V', out = acc && this.out.includes(L), bad = this.bad.includes(L);
        box(g, x, y, 194, 79, 4, on ? '#ffd23f' : bad ? '#f7cfc9' : '#fffdf4'); g.strokeStyle = acc && !out ? '#b3261e' : bad ? '#b3261e' : '#1d1d1f'; g.lineWidth = on || (acc && !out) ? 3 : 1.5; g.stroke(); g.globalAlpha = out ? 0.45 : 1; this.person(g, L, x + 28, y + 39, 0.68);
        say(g, acc && !out ? `Accuse ${name}` : name, x + 54, y + 22, 18, acc && !out ? '#b3261e' : '#1d1d1f', 700); wrap(g, clue, x + 54, y + 43, 16, '#1d1d1f', 139, 700, 1.1); g.globalAlpha = 1; this.hit(x, y, 194, 79, () => this.pick(L));
      });
      (done ? [['Play again', 430, 194, () => this.clear()]] : [['Undo', 430, 52, () => this.undo()], ['Restart', 486, 72, () => this.clear()], ['Answer', 562, 62, () => this.reveal()]]).forEach(([t, x, w, run]) => { box(g, x, 366, w, 48, 4, done || t === 'Answer' ? '#b3261e' : '#1d1d1f'); say(g, t, x + w / 2, 396, done ? 19 : 16, '#fffdf4', 700, 'center'); this.hit(x, 366, w, 48, run); });
      box(g, 14, 424, 612, 48, 4, done ? '#1f6b3a' : '#1d1d1f'); g.font = `700 19px ${Demos.font}`; let size = 19; while (g.measureText(this.msg).width > 588 && size > 15) g.font = `700 ${--size}px ${Demos.font}`; say(g, this.msg, 320, 455, size, '#fffdf4', 700, 'center');
      if (this.auto) { invite(g, this, 'Solve the case', 74, 336, 284, '#b3261e', '#fff'); this.hit(74, 336, 284, 54, () => {}); }
      if (done && !this.told && this.c < 2.6) { const k = calm.matches ? 1 : 1 + 1.6 * (1 - clamp(this.c / 0.22)); g.save(); g.translate(216, 216); g.rotate(-0.2); g.scale(k, k); g.globalAlpha = clamp(Math.min(this.c / 0.12, (2.6 - this.c) / 0.4)); box(g, -166, -48, 332, 96, 8, 'rgba(255,253,244,.94)'); g.strokeStyle = '#b3261e'; g.lineWidth = 7; g.stroke(); g.font = '400 44px Anton, Impact, sans-serif'; g.fillStyle = '#b3261e'; g.textAlign = 'center'; g.fillText('Case closed', 0, 17); g.restore(); }
    }
  }

  Demos.make.murdoku = () => new Murdoku();
  Object.assign(Demos, { CASE, FITS });
}
