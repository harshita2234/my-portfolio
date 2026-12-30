// The television: it comes forward for a project, steps back to spin, and rebuilds itself on the way round.
// The words and colours come from content.js, the games from js/games, and what is bolted onto the TV from parts.js.
{
  const { STEPS, Stage, col, mat, mesh, group, cube, tube, slab, pop, lerp, clamp, calm } = Kit, { dark } = Parts;
  const $ = (id) => document.getElementById(id), SAYS = SITE.button;
  const LOOK = STEPS.map((s) => ({ wall: '#eceef1', tv: '#fff1d8', ink: '#14161a', word: '#d3d7de', ...s.colours }));
  const CLOSE = STEPS.map((_, i) => (i === 0 ? 0.1 : 1)), QUIET = STEPS.map((s) => +!!s.quiet);     // how far the TV comes forward, and where it holds still

  let view; try { view = Kit.world($('view'), { fov: 27, shadow: 8 }); } catch { document.body.classList.add('no-3d'); throw new Error('No WebGL'); }
  const { scene, camera } = view, contact = Kit.contactForm();
  const demos = STEPS.map((s, i) => (i === 0 ? null : Demos.create(s)));

  // The huge words are as wide as they can be: 74% of the screen on the first page, half of it behind a project.
  $('big').innerHTML = STEPS.map((s, i) => `<span class="word${i === 0 ? ' mid' : ''}${s.skin ? `" data-skin="${s.skin}` : ' own'}">${Kit.title(s.big || s.name, s.skin).replace(/^<span class="sr">[^]*?<\/span>/, '')}</span>`).join('');
  const words = [...$('big').children], sizes = () => { const room = $('room'), k = room.getBoundingClientRect().width / room.offsetWidth; words.forEach((w, i) => { const r = document.createRange(), mid = i === 0, two = (STEPS[i].big || '').includes('\n'); w.style.setProperty('--fit', '100px'); r.selectNodeContents(w); w.style.setProperty('--fit', `min(${(((mid ? 74 : two ? 28 : 52) * 100 * k) / r.getBoundingClientRect().width).toFixed(2)}cqw, ${mid ? 32 : two ? 17 : 38}cqh)`); }); };
  sizes(); document.fonts?.ready.then(sizes); document.fonts?.addEventListener?.('loadingdone', sizes);

  // ---- the TV
  const floor = mesh(tube(4.9, 5.1, 0.32, 80), mat('#ffffff'), 0, -0.16, 0, scene), rig = group(scene), shell = mat('#fff1d8', { roughness: 0.5 });
  const body = group(rig, 0, 2.35, 0); mesh(slab(5.9, 4, 2.4, 0.62, 0.16), shell, 0, 0, 0, body); mesh(slab(5.52, 3.62, 0.2, 0.5, 0.06), dark, 0, 0, 1.19, body);
  mesh(slab(4.24, 3.28, 0.2, 0.3, 0.08), shell, -0.56, 0.02, 1.28, body);
  const tv = Kit.screen(3.96); tv.plane.position.set(-0.56, 0.02, 1.386); body.add(tv.plane);
  for (const x of [-2.05, 2.05]) for (const z of [-0.8, 0.8]) mesh(tube(0.2, 0.14, 0.5), dark, x, -2.16, z, body);
  for (let i = 0; i < 9; i++) mesh(cube(3.8, 0.07, 0.06), dark, 0, -1 + i * 0.25, -1.22, body);                   // vents, seen as it turns

  // ---- what the screen shows when there is no game
  const eye = { x: 0, y: 0 }; addEventListener('pointermove', (e) => { eye.x = (e.clientX / innerWidth) * 2 - 1; eye.y = (e.clientY / innerHeight) * 2 - 1; });
  const smile = (g, t, bg) => { g.fillStyle = bg; g.fillRect(0, 0, 640, 480); g.fillStyle = g.strokeStyle = '#2a0f08'; g.lineCap = 'round'; const blink = t % 4.2 < 0.13 ? 0.08 : 1; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(320 + s * 96 + eye.x * 26, 190 + eye.y * 18, 25, 42 * blink, 0, 0, 7); g.fill(); }); g.lineWidth = 20; g.beginPath(); g.arc(320 + eye.x * 16, 236 + eye.y * 10, 116, 0.45, Math.PI - 0.45); g.stroke(); };

  // Point at the All Projects button, and the TV has an opinion about it. A game on the screen waits meanwhile.
  const nod = { on: false, k: 0, n: -1 }, tag = $('tag'); tag.querySelector('span').textContent = SAYS.text;
  const point = (on) => { if (on && !nod.on) nod.n = (nod.n + 1) % SAYS.praise.length; nod.on = on; }; tag.addEventListener('pointerenter', () => point(true)); tag.addEventListener('pointerleave', () => point(false)); tag.addEventListener('focus', () => tag.matches(':focus-visible') && point(true)); tag.addEventListener('blur', () => point(false));
  const CHEER = { sneeze: ['#fffaf0', '#cf2222'], oncall: ['#07130c', '#46dd75'], murdoku: ['#fffdf4', '#b3261e'] };
  const praise = (g, t, s, k) => {
    const quiet = s.quiet, [back, ink] = quiet ? ['#ffffff', '#14161a'] : CHEER[s.skin] || ['#ffc414', '#2a0f08'], text = quiet ? SAYS.quietPraise : SAYS.praise[nod.n], face = Kit.face(s.skin), open = calm.matches ? 1 : clamp(k * 1.25);
    g.fillStyle = '#0b0908'; g.fillRect(0, 0, 640, 480); g.save(); g.translate(320, 240); g.scale(Math.min(1, 0.3 + open), Math.max(0.012, open ** 3)); g.translate(-320, -240); g.fillStyle = back; g.fillRect(0, 0, 640, 480); g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round'; g.textAlign = 'center';
    let size = 82; do g.font = `${face.weight} ${size}px ${face.family}`; while (g.measureText(text).width > 570 && (size -= 2) > 30); g.fillText(text, 320, quiet ? 262 : 404);
    if (!quiet) { const hop = calm.matches ? 0 : Math.abs(Math.sin(t * 5)) * 10; g.translate(0, -hop); g.lineWidth = 19; for (const s of [-1, 1]) { g.beginPath(); g.arc(320 + s * 92 + 16, 158, 32, Math.PI + 0.25, -0.25); g.stroke(); } g.beginPath(); g.arc(336, 200, 74, 0.15, Math.PI - 0.15); g.closePath(); g.fill(); }
    g.restore();
  };

  const stage = new Stage({ onStep(i) { document.body.dataset.step = i; mark(i); const d = demos[i]; $('keys').hidden = !d; if (d) Demos.controls($('keys'), d); swatches(); } });
  const mark = Kit.nav($('bar'), stage), text = Kit.copy($('copy'), { stage, contact }), chosen = {};
  function swatches() { const i = stage.step, held = document.activeElement?.getAttribute('aria-label'); $('paint').replaceChildren($('paint').firstElementChild, ...Object.entries(SITE.paints).map(([n, c]) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', (chosen[i] || LOOK[i].tv) === c); b.onclick = () => { chosen[i] = c; swatches(); }; return b; })); $('paint').querySelector(`[aria-label="${held}"]`)?.focus(); }

  // ---- each project's own parts
  const parts = STEPS.map((s, i) => {
    const d = demos[i], holders = [], add = (x, y, z, size = 1, parent = body) => { const g = group(parent, x, y, z); g.size = size; holders.push(g); return g; };
    const name = i === 0 ? 'welcome' : Parts[s.parts || s.demo] ? s.parts || s.demo : 'plain', near = (width) => stage.near(i, width), play = (run) => () => { d.take(); run(); d.changed(); };
    return { clicks: () => [], tick() {}, shake: () => ({}), ...Parts[name]({ add, d, rig, shell, stage, near, play }), holders };
  });

  Kit.pointer($('view'), view, () => { const i = stage.step, d = demos[i]; return [{ object: rig }, ...(d ? [{ object: tv.plane, demo: d }] : i === 0 ? [{ object: tv.plane, run: () => stage.go(1) }] : []), ...parts[i].clicks()]; });

  const B = LOOK.map((l) => new THREE.Color(l.wall)), I = LOOK.map((l) => new THREE.Color(l.ink)), S = new THREE.Color(), out = new THREE.Color(), tint = LOOK.map((l) => col(l.tv));
  Kit.loop((t, dt) => {
    stage.update(dt); text(); Kit.react(stage, demos); const i = stage.step, d = demos[i], quiet = clamp(1 - (1 - stage.sum(QUIET)) / 0.5), f = stage.turn - Math.floor(stage.turn), swing = Math.sin(f * Math.PI);
    const root = document.documentElement.style; root.setProperty('--bg', stage.mix(B, out).getStyle()); floor.material.color.copy(out).convertSRGBToLinear().multiplyScalar(quiet > 0.5 ? 0.94 : 0.86); root.setProperty('--ink', '#' + I[i].getHexString());
    words.forEach((w, n) => { const o = stage.off(n), a = clamp(1 - Math.abs(o) * 2.2); w.style.opacity = a; w.style.visibility = a ? 'visible' : 'hidden'; w.style.transform = `translateX(${-o * 60}cqw)`; w.style.color = LOOK[n].word; });
    LOOK.forEach((l, n) => { S.copy(col(chosen[n] || l.tv)); tint[n].lerp(S, Math.min(1, dt * 8)); }); stage.mix(tint, shell.color);

    // The camera: close to a project, further back while the TV turns.
    const near = stage.sum(CLOSE) * (1 - 0.62 * swing), wide = Math.max(1, 1.74 / view.aspect), far = clamp(19.5 * 1.7 / view.aspect, 19, 27), w = $('view').clientWidth, h = $('view').clientHeight;
    camera.position.set(0, lerp(5.2, 3.7, near), lerp(far, 13.3 * wide, near)); camera.lookAt(0, lerp(2.05, 2.36, near), 0); camera.setViewOffset(w, h, -lerp(0.015, 0.134, near) * w, lerp(0, 0.012, near) * h, w, h);

    const lively = calm.matches ? 0 : 1 - quiet, shake = lively ? parts[i].shake(t) : {}; rig.rotation.y = lerp(-0.3, -0.15, near) + Kit.ease(nod.k) * 0.13 * lively + Math.PI * 2 * stage.turn + eye.x * 0.1 * lively + Math.sin(t * 0.7) * 0.03 * lively * (1 - near * 0.6);
    body.rotation.x = (shake.x || 0) + eye.y * 0.035 * lively; body.rotation.z = shake.z || 0; body.position.y = 2.35 + swing * 0.5 - (shake.down || 0); body.scale.set(1, 1 + (shake.tall || 0), 1 - quiet * 0.35);
    nod.k = clamp(nod.k + (nod.on ? dt : -dt) * 5.5); if (d && !nod.on && !document.querySelector('dialog[open]')) d.update(dt);                                          // the clock stops while the form is open
    parts.forEach((p, n) => { const k = pop(clamp(stage.near(n, 0.5) * 1.5 - 0.1)); for (const g of p.holders) { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.001, k * g.size)); } if (stage.w[n]) p.tick(t, dt, n === i); });
    tv.paint((g) => (nod.k > 0 ? praise(g, t, STEPS[i], nod.k) : d ? d.paint(g) : smile(g, t, '#ffc27a'))); view.render();
  });
  window.Home = { nod, stage, demos, tv, camera, sizes };
}
