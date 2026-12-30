// Gap Finder: the quiet one
{
  const { Demo, W, H, clamp, lerp, calm, box, disc, say, nudge } = window.Demos;

  const FACTS = [['Some people have', 'droopy eyelids.'], ['Some technology', 'needs open eyes.'], ['Most phones', 'have a camera.']];
  const JOINS = { '01': ['One open question', 'It may not work for them. That is worth a paper.'], 12: ['Known already', 'Phones already unlock this way, so it is no gap.'], '02': ['No link', 'Nothing follows from these two. Try another pair.'] };
  class Gap extends Demo {
    constructor() { super(); this.name = 'Gap Finder'; this.font = '"Source Serif 4", Georgia, serif'; this.c = 0; this.picks = []; let s = 9; const roll = () => (s = (s * 16807) % 2147483647) / 2147483647; this.dots = Array.from({ length: 46 }, () => [roll() * W, roll() * H]); }
    get join() { return this.picks.length === 2 ? JOINS[[...this.picks].sort().join('')] : null; }
    get status() { return !this.join ? 'Pick two facts' : this.c < 4.2 ? 'Searching' : this.join[0]; }
    get buttons() { return FACTS.map((f, i) => ({ label: f.join(' '), on: this.picks.includes(i), run: () => this.pick(i) })); }
    // Nothing is picked beforehand: that is the visitor's move. Only the small tile on All Projects shows a pair by itself.
    example() { this.picks = [0, 1]; this.loop = true; }
    take() { if (this.loop) this.picks = []; this.loop = false; super.take(); }
    pick(i) { if (this.picks.length === 2) this.picks = []; this.picks = this.picks.includes(i) ? this.picks.filter((k) => k !== i) : [...this.picks, i]; this.c = 0; }
    step(dt) { this.c += calm.matches ? 9 : dt; if (this.loop && !calm.matches && this.c > 11) this.c = 0; }
    draw(g) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e9ebee'; g.lineWidth = 1; this.dots.forEach((a, i) => { for (const b of this.dots.slice(i + 1)) if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 92) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }); for (const [x, y] of this.dots) disc(g, x, y, 2.5, '#d5d9df');
      const J = this.join, on = clamp((this.c - 0.2) / 0.9), look = clamp((this.c - 1.2) / 3), end = J ? clamp((this.c - 4.2) / 0.6) : 0;
      const n = this.picks.length; say(g, !n ? 'Pick two facts' : n === 1 ? 'Now pick one more' : end >= 1 && !this.loop ? 'Now try another pair' : 'Two facts, joined', 320, 48, 30, '#14161a', 600, 'center'); g.strokeStyle = '#1240e0'; g.lineWidth = 2.5; if (J) for (const i of this.picks) { const x = 114 + i * 206; g.beginPath(); g.moveTo(x, 164); g.lineTo(lerp(x, 320, on), lerp(164, 276, on)); g.stroke(); }
      FACTS.forEach(([a, b], i) => { const x = 114 + i * 206, sel = this.picks.includes(i); if (n < 2 && !sel) nudge(g, this, x - 95, 74, 190, 92, 0, '#1240e0', i / 3); box(g, x - 95, 74, 190, 92, 0, sel ? '#eef2ff' : '#fff'); g.strokeStyle = sel ? '#1240e0' : '#14161a'; g.lineWidth = sel ? 3 : 1.5; g.stroke(); say(g, a, x, 114, 21, '#14161a', 500, 'center'); say(g, b, x, 142, 21, '#14161a', 500, 'center'); this.hit(x - 95, 74, 190, 92, () => this.pick(i)); });
      if (!J) {                                                                         // two empty places, waiting for the facts
        for (const k of [0, 1]) { const x = k ? 336 : 84, f = FACTS[this.picks[k]]; g.strokeStyle = f ? '#1240e0' : '#8a92a0'; g.lineWidth = f ? 3 : 2; g.setLineDash(f ? [] : [9, 8]); box(g, x, 262, 220, 84, 0, f ? '#eef2ff' : '#fff'); g.stroke(); g.setLineDash([]); if (f) { say(g, f[0], x + 110, 298, 21, '#14161a', 500, 'center'); say(g, f[1], x + 110, 326, 21, '#14161a', 500, 'center'); } else say(g, k ? 'Second fact' : 'First fact', x + 110, 311, 22, '#5b6371', 500, 'center'); }
        say(g, '+', 320, 314, 32, '#14161a', 500, 'center'); say(g, n ? 'One picked. One to go.' : 'Click two of the cards above, and see what follows.', 320, 402, 22, '#14161a', 500, 'center'); return;
      }
      if (on >= 1) disc(g, 320, 276, 7, '#1240e0'); if (this.c > 1.2) { say(g, 'Has anyone studied what follows?', 320, 322, 22, '#14161a', 500, 'center'); for (let i = 0; i < 9; i++) box(g, 206 + i * 26, 340, 18, 9, 0, look * 9 > i ? '#1240e0' : '#dfe3ea'); }
      if (end) { g.globalAlpha = end; say(g, J[0], 320, 402, 28, '#14161a', 600, 'center'); say(g, J[1], 320, 436, 22, '#14161a', 500, 'center'); g.globalAlpha = 1; }
    }
  }

  Demos.make.gap = () => new Gap();
}
