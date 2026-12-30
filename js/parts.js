// What is bolted onto the TV for each game: on its roof, beside its screen, next to it.
// Parts[name] builds it once and gives back what moves (tick), what can be clicked (clicks) and how the TV shakes (shake).
// A project without an entry here gets `plain`.
//   add(x, y, z, size, parent)   a holder for parts, which pops up with the project
//   d                            the game on the screen
{
  const { M, col, mat, mesh, group, cube, tube, ball, slab, lerp, clamp, calm } = Kit;
  const dark = mat('#241a1c', { roughness: 0.55 }), steel = mat('#e8e4dc', { roughness: 0.35, metalness: 0.2 });
  const X = 2.2, FRONT = 1.31, ROOF = 1.98;                                             // the panel beside the screen, and the top
  const knob = (p, x, y, r, c = steel) => { const k = mesh(tube(r, r * 1.08, 0.2), c, x, y, 0.1, p); k.rotation.x = Math.PI / 2; mesh(cube(0.05, 0.06, r * 0.9), dark, 0, 0.1, -r * 0.4, k); return k; };
  const speaker = (p) => { for (let i = 0; i < 5; i++) mesh(cube(0.84, 0.07, 0.05), steel, 0, -0.55 - i * 0.19, 0.02, p); };

  window.Parts = {
    dark, steel,

    // the first page: speaker, knobs, rabbit ears
    welcome({ add, stage, shell }) {
      const a = add(X, 0, FRONT), k1 = knob(a, 0, 1.05, 0.36, shell), k2 = knob(a, 0, 0.12, 0.28); speaker(a);
      const ears = add(0, ROOF, -0.2); mesh(tube(0.3, 0.42, 0.24), dark, 0, 0.1, 0, ears); for (const s of [-1, 1]) { const e = group(ears, s * 0.08, 0.2, 0); mesh(tube(0.03, 0.04, 2, 10), steel, 0, 1, 0, e); mesh(ball(0.11), mat('#f4502a'), 0, 2, 0, e); e.rotation.z = -s * 0.52; }
      return { tick(t) { k1.rotation.y = stage.turn * Math.PI * 2 + (calm.matches ? 0 : t * 0.3); k2.rotation.y = -stage.turn * Math.PI * 2; } };
    },

    // any project without parts of its own: a dial, a knob and a speaker
    plain({ add, stage }) { const s = add(X, 0, FRONT), k = knob(s, 0, 1.02, 0.36); knob(s, 0, 0.12, 0.24); speaker(s); return { tick() { k.rotation.y = stage.turn * Math.PI * 2; } }; },

    // Sneeze Shield: a nose to rub where the knobs were, a sticker that says so, a mic to hit, and a guard in between
    sneeze({ add, d, rig, play, near }) {
      const nose = M.nose(), mic = M.mic('#231708'), guard = M.guard(), RUB = 2.3;      // four to six strokes across the nose
      add(X + 0.04, 0.2, FRONT + 0.12, 0.5).add(nose); add(3.5, 0, -0.5, 0.62, rig).add(mic); const g = add(3.06, 0, 0.1, 0.62, rig); g.add(guard); g.rotation.y = -0.35;
      const plate = Kit.label('Rub the\nnose!', { w: 384, h: 256, size: 84, ink: '#ffe08a', weight: 400, font: Kit.face('sneeze').family }), sticker = add(X - 0.02, -1.08, FRONT + 0.05); mesh(new THREE.PlaneGeometry(1.14, 0.76), new THREE.MeshBasicMaterial({ map: plate, transparent: true }), 0, 0, 0, sticker).castShadow = false;
      return {
        clicks: () => [{ object: nose, run: play(() => d.sneeze()), rub: (far) => { if (near(0.3) < 0.9) return; if (d.auto) d.take(); d.rub(Math.min(far, 0.12) * RUB); } }],
        tick(t, dt, on) {
          nose.tick(t, dt, d); mic.tick(t, dt, d); guard.tick(t, dt, on ? d : null); sticker.rotation.z = calm.matches || d.phase !== 'idle' ? 0 : Math.sin(t * 3) * 0.05;
          plate.write(d.phase === 'sneeze' ? 'Achoo!' : d.phase === 'windup' ? 'Ah… ah…' : d.tickle > 0.55 ? 'Nearly…' : d.tickle > 0.02 ? 'Keep\ngoing' : 'Rub the\nnose!');
        },
        shake() { const wind = d.wind.head, burst = d.phase === 'sneeze' ? Math.sin(clamp(d.c / 0.5) * Math.PI) : 0; return { x: burst * 0.14 - wind * 0.08, down: burst * 0.1, tall: burst * 0.04 }; },
      };
    },

    // Who Broke Production?: a city on the roof, a siren and three switches in the panel
    oncall({ add, d, play, near }) {
      const city = M.city(6, 0.6); add(-0.4, ROOF - 0.02, -0.1, 0.34).add(city);
      const siren = add(X, 0.75, FRONT); mesh(tube(0.5, 0.54, 0.16), steel, 0, 0, 0.08, siren).rotation.x = Math.PI / 2; const bulb = mat('#ff4a45', { emissive: col('#ff2020'), roughness: 0.3 }); mesh(ball(0.42), bulb, 0, 0, 0.18, siren);
      const panel = add(X, -0.7, FRONT), switches = ['#46dd75', '#ffe23d', '#ff74ba'].map((c, i) => { const s = group(panel); mesh(slab(0.24, 0.62, 0.1, 0.06, 0.02), steel, (i - 1) * 0.36, 0, 0.02, s); mesh(slab(0.15, 0.26, 0.16, 0.05, 0.02), c, (i - 1) * 0.36, i === 1 ? -0.13 : 0.13, 0.1, s); return s; });
      return {
        clicks: () => [{ object: siren, run: play(() => d.buttons.length === 1 && d.buttons[0].run()) }, ...switches.map((s, n) => ({ object: s, run: play(() => d.look(Demos.CLUES[n])) }))],
        tick(t, dt) {
          city.rise = near(0.45); city.tick(t, dt, d); bulb.color.copy(col(d.ok ? '#46dd75' : '#ff4a45')); bulb.emissive.copy(col(d.ok ? '#1d9a50' : '#ff2020')).multiplyScalar(d.ok ? 0.6 : 0.4 + 0.6 * Math.abs(Math.sin(t * 6)));
          switches.forEach((s, n) => { s.children[1].position.y = lerp(s.children[1].position.y, d.seen.includes(Demos.CLUES[n].id) ? 0.13 : -0.13, 0.2); });
        },
        shake: (t) => ({ z: d.state === 'ringing' ? Math.sin(t * 50) * 0.008 : 0 }),
      };
    },

    // Murdoku Helper: the case on the roof, a key for each person in the panel
    murdoku({ add, d, play }) {
      const board = M.board(0.86), b = add(-0.4, ROOF + 0.32, 0.1, 0.56); b.rotation.x = 0.36; b.add(board); mesh(cube(2.6, 1.3, 0.12), dark, 0, -0.6, -0.8, b).rotation.x = -0.36;
      const keys = [...'ABCV'].map((L, i) => { const g = add(X, 1.08 - i * 0.72, FRONT); mesh(slab(0.84, 0.6, 0.2, 0.12, 0.04), L === 'V' ? '#c8281e' : '#fffdf6', 0, 0, 0.08, g); mesh(new THREE.PlaneGeometry(0.86, 0.43), new THREE.MeshBasicMaterial({ map: Kit.label(L, { w: 256, h: 128, size: 92, ink: L === 'V' ? '#fff' : '#0d1c3c', weight: 800 }), transparent: true }), 0, 0, 0.19, g).castShadow = false; g.key = L; return g; });
      return {
        clicks: () => keys.map((g) => ({ object: g, run: play(() => d.pick(g.key)) })),
        tick(t, dt) { board.tick(t, dt, d); for (const g of keys) { const m = g.children[0], on = d.letter === g.key && !d.placed[g.key]; g.position.z = lerp(g.position.z, FRONT + (on ? -0.07 : 0.03), 0.2); m.material.emissive.copy(col(on ? '#ffb300' : '#000000')).multiplyScalar(on ? 0.35 : 0); } },
      };
    },

    // Legal Simplifier: nothing on top, only the app's stamp in the panel. A click stamps it again
    legal({ add }) {
      const side = add(X, 0, FRONT); knob(side, 0, 1.02, 0.36); knob(side, 0, 0.18, 0.24); const stamp = add(X, -0.92, FRONT + 0.05), face = Kit.face('legal');
      const ink = Kit.label('Objection!', { w: 512, h: 220, size: 92, ink: '#a90f18', back: '#f1f8ee', weight: 400, font: face.family, frame: '#a90f18' }); mesh(new THREE.PlaneGeometry(1.12, 0.48), new THREE.MeshBasicMaterial({ map: ink }), 0, 0, 0, stamp).castShadow = false; stamp.rotation.z = 0.12; let hit = 0;
      return { clicks: () => [{ object: stamp, run: () => { hit = 1; } }], tick(t, dt) { hit = Math.max(0, hit - dt * 4); stamp.children[0].scale.setScalar(1 + (calm.matches ? 0 : Math.sin(hit * Math.PI) * 0.28)); } };
    },

    // Gap Finder: almost nothing
    gap({ add }) { const papers = M.papers(); add(-0.4, ROOF, 0, 0.62).add(papers); const s = add(X, 0, FRONT); knob(s, 0, 1.02, 0.26); for (let i = 0; i < 14; i++) mesh(cube(0.72, 0.025, 0.03), steel, 0, 0.35 - i * 0.11, 0, s); return { tick: (t) => papers.tick(t) }; },
  };
}
