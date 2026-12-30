// The story, the scroll that stays in place, the 3D models and the contact form.
{
  const { clamp, lerp, calm, W, H } = window.Demos;
  const ease = (t) => t * t * (3 - 2 * t);
  const pop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

  // ---------------------------------------------------------------- the story
  // All of it comes from content.js: the first page, then the projects that are on the TV.
  const PROJECTS = SITE.projects.filter((p) => !p.hidden), skinned = (s) => ({ ...s, skin: s.look, nav: s.tab || s.name });
  const STEPS = [{ id: 'hello', ...SITE.welcome }, ...PROJECTS.filter((p) => p.tv !== false)].map(skinned);
  for (const p of PROJECTS) { const lacks = ['id', 'name', 'kind', 'about'].filter((f) => !p[f]); if (lacks.length) console.warn(`content.js: the project "${p.name || p.id || '?'}" still needs: ${lacks.join(', ')}`); if (p.demo && !Demos.make[p.demo]) console.warn(`content.js: "${p.name}" asks for the game "${p.demo}", which is not in js/games`); if (PROJECTS.some((q) => q !== p && q.id === p.id)) console.warn(`content.js: two projects have the id "${p.id}"`); }

  // ---------------------------------------------------------------- scroll in place
  // Nothing on the page moves up or down. `w` holds how much of each step is showing (it adds up to 1),
  // and `turn` counts the spins. Scrolling walks from step to step. A click on the menu leaps: one spin,
  // straight from this step to that one, however far apart they are.
  // It is a circle: `pos`, `goal` and `turn` just keep counting, and `wrap` says which step that is.
  const LEAP = 0.8, N = STEPS.length, wrap = (v) => ((v % N) + N) % N, apart = (pos, i) => wrap(pos - i + N / 2) - N / 2;     // apart: how far pos is from step i, the short way round
  class Stage {
    constructor({ onStep = () => {} } = {}) {
      const first = Math.max(0, STEPS.findIndex((s) => '#' + s.id === location.hash));
      Object.assign(this, { pos: first, goal: first, turn: first, step: -1, idle: 0, thru: 0, leap: null, onStep, w: STEPS.map((_, i) => +(i === first)) });
      const push = (d) => { if (this.leap) return; this.goal += d; this.idle = 0; this.dir = Math.sign(d) || this.dir; };
      addEventListener('wheel', (e) => { if (e.target.closest?.('dialog,[data-scrolls]') || e.ctrlKey) return; e.preventDefault(); const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; push(clamp(d * (e.deltaMode ? 24 : 1), -90, 90) * 0.0016); }, { passive: false });
      let y = null; addEventListener('touchstart', (e) => { y = e.target.closest?.('dialog,button,a,nav') ? null : e.touches[0].clientY; }, { passive: true });
      addEventListener('touchmove', (e) => { if (y === null) return; const n = e.touches[0].clientY; push((y - n) * 0.0042); y = n; }, { passive: true });
      addEventListener('keydown', (e) => {
        if (e.target.closest?.('dialog,input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
        const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); this.spin(Math.round(this.goal) + d); }
      });
      addEventListener('hashchange', () => { const i = STEPS.findIndex((s) => '#' + s.id === location.hash); if (i >= 0) this.go(i); });
    }
    go(i) { this.spin(i + this.goal - wrap(this.goal)); }                                                  // to step i, on this round
    spin(i) {
      if (i === this.goal && (this.leap || this.pos === i)) return;
      const dir = i >= this.pos ? 1 : -1; this.goal = i; this.dir = dir; this.idle = 9; this.leap = { t: 0, w: [...this.w], pos: this.pos, turn: this.turn, speed: this.speed || 0, to: dir > 0 ? Math.ceil(this.turn + 0.4) : Math.floor(this.turn - 0.4) };
    }
    update(dt) { const was = this.turn; this.move(dt); if (dt) this.speed = this.leap || this.pos !== this.goal ? (this.turn - was) / dt : 0; }
    move(dt) {
      if (calm.matches) { this.leap = null; this.pos = this.turn = this.goal = Math.round(this.goal); this.w = this.w.map((_, i) => +(i === wrap(this.pos))); }
      else if (this.leap) {
        const L = this.leap; L.t += dt / LEAP; const e = ease(clamp(L.t)); this.w = L.w.map((v, i) => lerp(v, +(i === wrap(this.goal)), e)); this.pos = lerp(L.pos, this.goal, e); const k = clamp(L.t); this.turn = lerp(L.turn, L.to, e) + L.speed * LEAP * k * (1 - k) ** 2;
        if (L.t >= 1) { this.leap = null; this.pos = this.turn = this.goal; this.thru = 0; }
      } else {
        this.idle += dt; if (this.idle > 0.16 && this.goal % 1) this.goal = Math.round(this.goal + (this.dir || 0) * 0.28);
        const gap = this.goal - this.pos, far = Math.abs(gap), top = dt * (2.2 + 2 * Math.max(0, far - 1)); this.pos += clamp(gap * (1 - Math.exp(-dt * 4.2)), -top, top); if (Math.abs(this.goal - this.pos) < 0.0006) this.pos = this.goal;
        // On the way past a step, keep spinning through it. Easing and linear meet half way, so that is where it switches.
        const a = Math.floor(this.pos), f = this.pos - a, up = gap >= 0; if ((up ? f : 1 - f) > 0.4) this.past = up ? this.goal > a + 1.02 : this.goal < a - 0.02;
        this.thru += (+!!this.past - this.thru) * Math.min(1, dt * 16);
        this.turn = a + lerp(ease(f), f, this.thru); this.w = this.w.map((_, i) => clamp(1 - Math.abs(apart(this.pos, i))));
      }
      if (!this.leap && this.pos === this.goal && this.pos !== wrap(this.pos)) this.pos = this.goal = this.turn = wrap(this.pos);       // at rest: count from this round again
      const s = this.w.indexOf(Math.max(...this.w)); if (s !== this.step) { this.step = s; wear(STEPS[s].skin); this.onStep(s, STEPS[s]); }
    }
    near(i, width = 0.5) { return clamp(1 - (1 - this.w[i]) / width); }                                    // 1 on the step, 0 further away
    off(i) { return (1 - this.w[i]) * (apart(this.pos, i) >= 0 ? 1 : -1); }                                           // which side it leaves or enters from
    mix(list, out) { out.setRGB(0, 0, 0); list.forEach((c, i) => { const w = this.w[i]; if (w) { out.r += c.r * w; out.g += c.g * w; out.b += c.b * w; } }); return out; }
    sum(list) { return list.reduce((n, v, i) => n + v * this.w[i], 0); }
  }

  // ---------------------------------------------------------------- a face for each project
  // Which letters a look uses is written in skins.css. The canvases ask here.
  const faces = {}, face = (skin = '') => { if (!faces[skin]) { const p = document.createElement('i'); if (skin) p.dataset.skin = skin; document.documentElement.append(p); const c = getComputedStyle(p); faces[skin] = { family: c.getPropertyValue('--face').trim() || 'sans-serif', weight: c.getPropertyValue('--weight').trim() || 400 }; p.remove(); } return faces[skin]; };
  const CUTS = [['#fffdf4', '#1d1d1f', '"Special Elite"'], ['#b3261e', '#ffffff', 'Anton'], ['#ffd23f', '#1d1d1f', '"Abril Fatface"'], ['#1d1d1f', '#fffdf4', '"Courier Prime"'], ['#1a4fb5', '#ffffff', '"Abril Fatface"'], ['#fffdf4', '#b3261e', 'Anton'], ['#e4d9bf', '#1d1d1f', '"Courier Prime"']];
  // The title, cut into letters where the face needs it. Screen readers get the plain words.
  function title(text, skin) {
    let n = 0; const letter = (c) => { const i = n++; if (skin === 'murdoku') { const [back, ink, font] = CUTS[(i * 5 + (i >> 2)) % 7]; return `<i style="--cut:${back};--cut-ink:${ink};--cut-face:${font.replaceAll('"', "'")};--turn:${((i * 37) % 11) - 5}deg">${(i * 3) % 4 === 1 ? c.toUpperCase() : c}</i>`; } return `<i style="--x:${(((i * 53) % 17) / 8 - 1).toFixed(2)};--y:${(((i * 29) % 13) / 7 - 1.3).toFixed(2)}">${c}</i>`; };
    const cut = skin === 'sneeze' || skin === 'murdoku' ? text.split('\n').map((l) => l.split(' ').map((w) => `<b>${[...w].map(letter).join('')}</b>`).join(' ')).join('<br>') : text.replaceAll('\n', '<br>');
    return `<span class="sr">${text.replaceAll('\n', ' ')}</span><span class="face" aria-hidden="true">${cut}</span>`;
  }
  const wear = (skin) => { if (skin) document.body.dataset.skin = skin; else delete document.body.dataset.skin; };
  // Titles follow the demo: they lean back with the sneeze, and ring with the alarm.
  function react(stage, demos) {
    const s = demos[stage.step], game = STEPS[stage.step].demo, state = game === 'oncall' ? s.state : ''; if (document.body.dataset.state !== state) document.body.dataset.state = state;
    if (game !== 'sneeze' || calm.matches) return; const burst = s.phase === 'sneeze' ? Math.sin(clamp(s.c / 0.7) * Math.PI) * (s.shield ? 0.07 : 1) : 0;
    for (const f of document.querySelectorAll('#copy [data-skin=sneeze] .face, #big [data-skin=sneeze] .face')) { f.style.setProperty('--wind', s.wind.k.toFixed(3)); f.style.setProperty('--burst', burst.toFixed(3)); }
  }

  // Text for each step. Only the one in view can be reached.
  function copy(el, { stage, contact, extra = () => '' }) {
    el.innerHTML = STEPS.map((s, i) => `<section class="step${s.skin ? `" data-skin="${s.skin}` : ' own'}" data-i="${i}"><${i ? 'h2' : 'h1'}>${title(s.title || s.name, s.skin)}</${i ? 'h2' : 'h1'}><p>${s.text || s.about}</p>${s.play ? `<p class="hint">${s.play}</p>` : ''}${extra(s, i)}
      <div class="acts">${i === 0 ? `<button type="button" class="main" data-go="1">${s.start}</button><button type="button" class="line" data-contact>${s.contact}</button>` : `<button type="button" class="main" data-contact="${s.id}">${SITE.form.join}</button><a class="plain" href="all-projects.html#${s.id}">${s.more || 'See more'}</a>`}</div></section>`).join('');
    el.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'), c = e.target.closest('[data-contact]'); if (g) stage.go(+g.dataset.go); if (c) contact(c.dataset.contact); });
    const all = [...el.children];
    return () => all.forEach((k, i) => { const d = stage.off(i), a = clamp(1 - Math.abs(d) * 2.6); k.style.opacity = a; k.style.transform = `translateY(${calm.matches ? 0 : -d * 70}px)`; k.style.visibility = a > 0.01 ? 'visible' : 'hidden'; });
  }

  // The menu. It packs closer when the tabs get too many for the row, and slides when that isn't enough.
  // The look with the widest letters decides for all of them, so the menu keeps its place from project to project.
  function nav(el, stage) {
    el.innerHTML = STEPS.map((s, i) => (s.nav ? `<button type="button" data-go="${i}">${s.nav}</button>` : '')).join('');
    const row = el.parentElement, looks = [...new Set(STEPS.map((s) => s.skin || ''))], open = () => el.querySelector('[aria-current]');
    const fade = () => { el.style.setProperty('--l', Math.min(44, el.scrollLeft) + 'px'); el.style.setProperty('--r-fade', clamp(el.scrollWidth - el.clientWidth - el.scrollLeft, 0, 44) + 'px'); };
    const show = (b, soft) => b && el.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - el.clientWidth / 2, behavior: soft && !calm.matches ? 'smooth' : 'auto' });
    const pack = (look) => { const r = row.cloneNode(true), bar = r.firstElementChild; let n = 0; if (look) r.dataset.skin = look; r.inert = true; r.style.visibility = 'hidden'; row.after(r); for (; n < 2; n++) { r.dataset.pack = n; if (bar.scrollWidth <= bar.clientWidth + 1) break; } r.remove(); return n; };
    const keep = () => { if (el.hasAttribute('data-scrolls')) { show(open()); fade(); } };
    const fit = () => { const n = Math.max(...looks.map(pack)); row.dataset.pack = n; el.toggleAttribute('data-scrolls', n === 2); keep(); };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) stage.go(+b.dataset.go); });
    el.addEventListener('scroll', fade, { passive: true }); el.addEventListener('wheel', (e) => { if (!el.hasAttribute('data-scrolls')) return; e.preventDefault(); el.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; }, { passive: false });
    el.addEventListener('focusin', (e) => show(e.target.closest('button'), true)); addEventListener('resize', fit); document.fonts?.addEventListener?.('loadingdone', fit);
    const mark = (i) => { for (const b of el.querySelectorAll('[data-go]')) +b.dataset.go === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); keep(); };
    fit(); return Object.assign(mark, { fit });
  }

  // ---------------------------------------------------------------- contact
  // The page sends the message itself, through Formspree, which passes it on as an email. The form's address is in content.js.
  let fenced = false; document.addEventListener('securitypolicyviolation', (e) => { fenced ||= e.blockedURI.includes('formspree'); });   // a preview may forbid it
  async function post(m) {
    if (location.protocol === 'file:') throw Object.assign(new Error('Opened as a file'), { file: true });
    const r = await fetch(SITE.sendTo, { method: 'POST', signal: AbortSignal.timeout(30000), headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: `Portfolio: ${m.want}, ${m.project}`, _gotcha: m.trap, name: m.name || 'No name given', email: m.email, 'I want to': m.want, project: m.project, message: m.message || 'No message' }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || j.ok !== true) throw new Error(j.error || 'Not sent');
  }
  function contactForm() {
    const d = document.createElement('dialog'); d.className = 'contact'; d.setAttribute('aria-labelledby', 'c-title');
    d.innerHTML = `<form novalidate><h2 id="c-title">${SITE.form.title}</h2>
      <fieldset><legend>I want to</legend>${SITE.form.wants.map((t, i, all) => `<label class="chip"><input type="radio" name="want" id="want-${i}" value="${t}"${i === all.length - 1 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <label for="c-which">Project</label><select id="c-which"><option value="">${SITE.form.anything}</option>${PROJECTS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select>
      <div class="two"><div><label for="c-name">Your name</label><input id="c-name" type="text" autocomplete="name"></div><div><label for="c-mail">Your email</label><input id="c-mail" type="email" autocomplete="email" aria-describedby="c-err"></div></div><p id="c-err" class="err" role="alert"></p>
      <label for="c-note">${SITE.form.note}</label><textarea id="c-note" rows="3"></textarea><input type="text" id="c-trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" hidden>
      <div class="acts"><button type="submit" class="main" id="c-send">Send message</button><button type="button" class="plain" id="c-close">Close</button></div><p class="sent" role="status"></p></form>`;
    document.body.append(d); const $ = (s) => d.querySelector(s), send = $('#c-send'), said = $('.sent'), say = (html, bad) => { said.innerHTML = html; said.classList.toggle('bad', !!bad); };
    $('form').onsubmit = async (e) => {
      e.preventDefault(); if (send.disabled) return; const email = $('#c-mail').value.trim(), ok = /^\S+@\S+\.\S+$/.test(email); $('.err').textContent = ok ? '' : 'Enter an email address like name@example.com, so I can reply.'; $('#c-mail').setAttribute('aria-invalid', !ok); if (!ok) return $('#c-mail').focus();
      send.disabled = true; send.textContent = 'Sending…'; say('');
      const m = { want: $('[name=want]:checked').value, project: $('#c-which').selectedOptions[0].text, name: $('#c-name').value.trim(), email, message: $('#c-note').value.trim(), trap: $('#c-trap').value };
      const slow = setTimeout(() => say('Still sending. One moment.'), 5000);
      try { await post(m); say(SITE.form.sent); $('#c-note').value = ''; }
      catch (e) { await new Promise((r) => setTimeout(r, 60)); say(e.file ? 'The form can’t send from a file on your computer. It needs the page to be opened from a web address.' : fenced ? 'This preview isn’t allowed to send email. The form sends once the site is online.' : 'That didn’t go through. Your message is still here, so try again in a moment.', true); }
      clearTimeout(slow); send.disabled = false; send.textContent = 'Send message';
    };
    $('#c-close').onclick = () => d.close(); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    return (id) => { const s = $('#c-which'); s.value = id || ''; if (s.selectedIndex < 0) s.value = ''; say(''); $('.err').textContent = ''; $('#c-mail').removeAttribute('aria-invalid'); d.showModal(); };
  }

  // ---------------------------------------------------------------- 3D
  const col = (c) => new THREE.Color(c).convertSRGBToLinear();
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.72, metalness: 0, ...o });
  const flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: col(c), ...o });
  const mesh = (geo, m, x = 0, y = 0, z = 0, parent) => { const k = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; if (parent) parent.add(k); return k; };
  const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; };
  const cube = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const tube = (r1, r2, h, n = 32) => new THREE.CylinderGeometry(r1, r2, h, n);
  const ball = (r, n = 28) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
  function slab(w, h, d, r = 0.2, b = 0.06) {                       // a box with round corners and a soft edge
    const x = w / 2 - b, y = h / 2 - b, q = Math.min(r, x, y), s = new THREE.Shape();
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * b) / 2); return g;
  }
  const cable = (points, r, m, parent) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 40, r, 10), m, 0, 0, 0, parent);

  function world(canvas, { fov = 30, ortho = 0, shadow = 9 } = {}) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), camera = ortho ? new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 120) : new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
    const sky = new THREE.HemisphereLight(0xffffff, 0xc9b8a8, 0.72), sun = new THREE.DirectionalLight(0xfff4e2, 0.85); sun.position.set(-6, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 0.1, far: 50 }); scene.add(sky, sun, sun.target);
    const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(w, h, false); if (ortho) { const k = ortho / 2, a = w / h; Object.assign(camera, { left: -k * a, right: k * a, top: k, bottom: -k }); } else camera.aspect = w / h; me.aspect = w / h; me.onsize?.(w, h); camera.updateProjectionMatrix(); };
    const me = { renderer, scene, camera, sun, sky, size, aspect: 1, render: () => renderer.render(scene, camera) }; new ResizeObserver(size).observe(canvas); return me;
  }

  // The playable screen: a demo drawn on a texture, with clicks mapped back to the demo.
  function screen(w) {
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.75), new THREE.MeshBasicMaterial({ map: tex }));
    return { plane, paint(draw) { g.setTransform(2, 0, 0, 2, 0, 0); draw(g); tex.needsUpdate = true; } };
  }
  // list() gives [{ object, demo?, run? }]. A part listed later wins over the body it sits on.
  function pointer(canvas, view, list) {
    const ray = new THREE.Raycaster(), m = new THREE.Vector2();
    const find = (e) => { const r = canvas.getBoundingClientRect(); m.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(m, view.camera);
      let best = null; for (const k of list()) { const h = ray.intersectObject(k.object, true)[0]; if (h && (!best || h.distance <= best.h.distance + 1e-4)) best = { h, k }; } return best; };
    const spot = (b) => [b.h.uv.x * W, (1 - b.h.uv.y) * H]; let from = null, was = null;
    canvas.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', (e) => { if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9) return; const b = find(e); if (b) b.k.demo ? b.k.demo.down(...spot(b)) : b.k.run?.(); });
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const b = find(e); const p = [e.clientX, e.clientY]; if (b?.k.rub && was) b.k.rub(Math.hypot(p[0] - was[0], p[1] - was[1]) / canvas.getBoundingClientRect().height); was = b?.k.rub ? p : null; canvas.style.cursor = b?.k.rub ? 'grab' : b && (b.k.run || b.k.demo?.at(...spot(b))) ? 'pointer' : 'default'; });
  }

  const label = (text, { w = 512, h = 128, size = 60, ink = '#fff', back = null, weight = 700, font = 'Figtree, sans-serif', align = 'center', frame = null } = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
    const write = (t) => { if (t === tex.said) return; tex.said = t; g.clearRect(0, 0, w, h); if (back) { g.fillStyle = back; g.fillRect(0, 0, w, h); } if (frame) { g.strokeStyle = frame; g.lineWidth = 7; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48); } g.fillStyle = ink; g.textAlign = align; g.textBaseline = 'middle'; const lines = t.split('\n'); lines.forEach((l, i) => { let s = size; do g.font = `${weight} ${s}px ${font}`; while (g.measureText(l).width > w - 24 && (s -= 3) > 12); g.fillText(l, align === 'left' ? 14 : w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15 + size * 0.05); }); tex.needsUpdate = true; };
    write(text); document.fonts?.ready.then(() => { tex.said = null; write(text); }); tex.write = (t) => { text = t; write(t); }; return tex;
  };

  // ---- models. Each has `tick(t, dt, demo)`, and moves the way its project does.
  const M = {
    nose(c = '#f2a07b') {                                           // joke-shop glasses: the eyes shut as the sneeze builds
      const g = group(), skin = mat(c), dark = mat('#2a1512'), body = group(g), white = mat('#ffffff', { roughness: 0.4 });
      const bridge = mesh(tube(0.2, 0.7, 1.5, 36), skin, 0, 0.12, 0, body); bridge.scale.z = 0.72; bridge.rotation.x = -0.16; const base = mesh(ball(0.76), skin, 0, -0.62, 0.14, body); base.scale.set(1.06, 0.6, 0.88);
      for (const s of [-1, 1]) { const n = mesh(ball(0.17), dark, s * 0.29, -0.7, 0.66, body); n.scale.set(1, 1.15, 0.7); }
      const eyes = [], brows = []; for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(0.56, 0.1, 14, 44), dark, s * 0.78, 0.62, 0.3, body); const w = mesh(tube(0.53, 0.53, 0.08, 36), white, s * 0.78, 0.62, 0.26, body); w.rotation.x = Math.PI / 2; eyes.push(mesh(ball(0.2), dark, s * 0.72, 0.6, 0.34, body)); const b = mesh(slab(0.95, 0.24, 0.24, 0.1, 0.05), dark, s * 0.8, 1.42, 0.3, body); b.rotation.z = -s * 0.12; b.side = s; brows.push(b); } mesh(tube(0.08, 0.08, 0.5, 12), dark, 0, 0.72, 0.36, body).rotation.z = Math.PI / 2;
      const cool = col(c), hot = col('#e23a30'); let k = 0;
      g.tick = (t, dt, d) => { const want = d ? d.wind.k : 0.12 + 0.12 * Math.sin(t * 2); k += (want - k) * Math.min(1, dt * 12); const burst = d?.phase === 'sneeze' ? 1 - clamp(d.c / 0.5) : 0, shut = clamp(Math.max(k * 1.6 - 0.3, burst)); body.scale.set(1 + burst * 0.18, 1 - k * 0.1 + burst * 0.12, 1 + burst * 0.3); body.rotation.x = -0.1 - k * 0.42 + burst * 0.5; const itch = d?.tickle || 0; body.position.x = k > 0.5 && !calm.matches ? Math.sin(t * 60) * 0.03 : 0; body.rotation.z = itch && !calm.matches ? Math.sin(t * 34) * 0.13 * itch : 0;
        for (const e of eyes) e.scale.set(1 + shut * 1.1, 1 - shut * 0.82, 0.6); for (const b of brows) { b.position.y = 1.42 - shut * 0.16 + burst * 0.3; b.rotation.z = b.side * (-0.12 + shut * 0.42); } skin.color.copy(cool).lerp(hot, d?.muted ? 0.5 : Math.max(k * 0.35, itch * 0.75)); };
      return g;
    },
    mic(c = '#2b2d36') {
      const g = group(), m = mat(c), steel = mat('#d9dce2', { roughness: 0.35, metalness: 0.35 }); mesh(tube(0.62, 0.7, 0.14), m, 0, 0.07, 0, g); mesh(tube(0.07, 0.07, 1.5), steel, 0, 0.85, 0, g);
      const head = group(g, 0, 1.6, 0), light = mat('#46dd75', { emissive: col('#1d8a50') }); const cap = group(head, 0, 0.5, 0); mesh(tube(0.42, 0.42, 0.6), steel, 0, 0.35, 0, cap); mesh(ball(0.42), steel, 0, 0.65, 0, cap); mesh(tube(0.44, 0.44, 0.1), m, 0, 0.3, 0, cap); mesh(tube(0.42, 0.3, 0.5), m, 0, -0.18, 0, cap); mesh(ball(0.09), light, 0, -0.1, 0.4, cap);
      for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(0.425, 0.012, 6, 40), m, 0, 0.44 + i * 0.08, 0, cap).rotation.x = Math.PI / 2;
      let a = 0; g.tick = (t, dt, d) => { const off = d?.muted ? 1 : 0; a += (off - a) * Math.min(1, dt * 9); head.rotation.z = a * 1.25; light.color.copy(col(off ? '#e23030' : '#46dd75')); light.emissive.copy(col(off ? '#c21818' : '#1d8a50')); }; return g;
    },
    guard() {                                                       // a real sneeze guard, up when the mic is off
      const g = group(), pane = group(g), glass = mat('#bfe9ff', { transparent: true, opacity: 0.38, roughness: 0.1, side: THREE.DoubleSide }), rim = mat('#ffffff'); mesh(slab(0.09, 2.6, 2.7, 0.04, 0.03), glass, 0, 1.3, 0, pane).castShadow = false; mesh(cube(0.14, 0.1, 2.8), rim, 0, 2.62, 0, pane); for (const z of [-1.36, 1.36]) mesh(cube(0.14, 2.6, 0.1), rim, 0, 1.3, z, pane);
      const drops = Array.from({ length: 26 }, () => { const k = mesh(ball(0.05 + Math.random() * 0.07, 10), '#8fdcff', 0, 0, 0, g); k.visible = false; return k; }); let up = 0, seen = 0;
      g.tick = (t, dt, d) => { up += ((d?.muted ? 1 : 0) - up) * Math.min(1, dt * 11); pane.scale.y = Math.max(0.02, up); pane.visible = up > 0.03;
        if (d && d.blows !== seen) { seen = d.blows; drops.forEach((k) => { k.visible = true; k.position.set(-2.4, 1.5, (Math.random() - 0.5) * 0.4); k.v = [5 + Math.random() * 5, (Math.random() - 0.2) * 3, (Math.random() - 0.5) * 4]; k.stuck = false; k.life = 1.6; k.through = !d.shield; }); }
        for (const k of drops) { if (!k.visible) continue; k.life -= dt; if (k.life < 0) { k.visible = false; continue; } if (k.stuck) { k.position.y -= dt * 0.5; continue; } k.v[1] -= dt * 6; k.position.x += k.v[0] * dt; k.position.y += k.v[1] * dt; k.position.z += k.v[2] * dt; if (!k.through && k.position.x > -0.12 && up > 0.4) { k.position.x = -0.1; k.stuck = true; } if (k.position.y < 0.05) { k.position.y = 0.05; k.stuck = true; } } };
      return g;
    },
    city(n = 6, k = 0.62) {
      const g = group(); let seed = 11; const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const win = (hue) => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = hue; x.fillRect(0, 0, 64, 128); for (let a = 0; a < 4; a++) for (let b = 0; b < 9; b++) if (roll() < 0.55) { x.fillStyle = roll() < 0.25 ? '#ff9bce' : '#ffe08a'; x.fillRect(7 + a * 14, 8 + b * 13, 8, 6); } const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; };
      const walls = ['#1b2f66', '#22307c', '#2d2a70'].map((h) => { const t = win(h); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.8 }); }), roof = mat('#3950a8');
      const red = win('#7a1230'), alarm = new THREE.MeshStandardMaterial({ map: red, emissive: 0xffffff, emissiveMap: red, emissiveIntensity: 0.9 }), top = mat('#e2304a'), lamp = mat('#ff5a55', { emissive: col('#ff2f2f') }); const list = []; let tower;
      for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) { const t = x === (n >> 1) && z === (n >> 1) - 1; if (!t && roll() < 0.12) continue; const h = t ? 3.1 : 0.35 + roll() * roll() * 1.5 + (z < n / 2 ? 0.3 : 0), w = walls[(roll() * 3) | 0], m = t ? [alarm, alarm, top, top, alarm, alarm] : [w, w, roof, roof, w, w], geo = cube(k * 0.8, 1, k * 0.8); geo.translate(0, 0.5, 0); const b = mesh(geo, m, (x - (n - 1) / 2) * k, 0, (z - (n - 1) / 2) * k, g); b.scale.y = h; b.h = h; b.d = roll(); list.push(b); if (t) tower = b; }
      const bulb = mesh(ball(0.16), lamp, tower.position.x, 3.25, tower.position.z, g), glow = new THREE.PointLight(0xff4040, 0, 5); glow.position.copy(bulb.position); g.add(glow);
      g.rise = 1; g.tick = (t, dt, d) => { const ok = !!d?.ok, beat = 0.5 + 0.5 * Math.sin(t * 7); for (const b of list) b.scale.y = Math.max(0.01, b.h * pop(clamp(g.rise * 1.6 - b.d * 0.6))); bulb.position.y = tower.scale.y + 0.14; glow.position.y = bulb.position.y; glow.color.set(ok ? 0x46dd75 : 0xff4040); glow.intensity = (ok ? 1 : 0.4 + beat * 1.5) * g.rise; bulb.scale.setScalar(ok ? 1 : 0.8 + beat * 0.5); const c = ok ? '#46dd75' : '#ff5a55'; if (c !== g.c) { g.c = c; lamp.color.copy(col(c)); lamp.emissive.copy(col(ok ? '#1d9a50' : '#ff2f2f')); top.color.copy(col(ok ? '#2aa862' : '#e2304a')); alarm.color.copy(col(ok ? '#8dffb8' : '#ffffff')); } }; return g;
    },
    pawn(c) { const pts = [[0, 0], [0.3, 0], [0.31, 0.07], [0.22, 0.15], [0.13, 0.34], [0.1, 0.5], [0.17, 0.55], [0.17, 0.6], [0, 0.6]].map(([x, y]) => new THREE.Vector2(x, y)), g = group(), m = mat(c, { roughness: 0.45 }); mesh(new THREE.LatheGeometry(pts, 28), m, 0, 0, 0, g); mesh(ball(0.2), m, 0, 0.74, 0, g); return g; },
    board(s = 0.86) {                                               // the case on the roof: the same 4 x 4 rooms as on the screen
      const { CASE } = window.Demos, n = CASE.n, g = group(), at = (r, c) => [(c - (n - 1) / 2) * s, (r - (n - 1) / 2) * s], floor = { k: '#a9d8d4', l: '#d9a066', g: '#9ccb6b', h: '#e3d5ee' }, wash = col('#ef6f64');
      mesh(slab(n * s + 0.36, n * s + 0.36, 0.26, 0.14, 0.05), '#1d1d1f', 0, 0.02, 0, g).rotation.x = -Math.PI / 2; const tiles = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const [x, z] = at(r, c), k = mesh(cube(s * 0.96, 0.1, s * 0.96), mat(floor[CASE.rooms[r][c]]), x, 0.17, z, g); Object.assign(k, { r, c, was: col(floor[CASE.rooms[r][c]]) }); tiles.push(k); }
      const thing = { table(x, z) { mesh(tube(s * 0.3, s * 0.3, 0.07), '#f4f0e6', x, 0.5, z, g); mesh(tube(s * 0.07, s * 0.12, 0.3), '#8a4b2a', x, 0.35, z, g); }, plant(x, z) { mesh(tube(s * 0.2, s * 0.15, 0.24), '#b9542f', x, 0.34, z, g); for (let i = 0; i < 5; i++) mesh(ball(s * 0.17, 12), '#2f7d3b', x + Math.cos(i * 1.26) * s * 0.15, 0.62 + (i % 2) * 0.1, z + Math.sin(i * 1.26) * s * 0.15, g); }, books(x, z) { mesh(cube(s * 0.8, 0.6, s * 0.3), '#6b3a1f', x, 0.5, z - s * 0.2, g); ['#d5493f', '#f2c14e', '#2f6fb5', '#f4f0e6', '#3f9a4b'].forEach((h, i) => mesh(cube(s * 0.11, 0.36, 0.05), h, x + (i - 2) * s * 0.145, 0.54, z - s * 0.03, g)); } };
      for (const k in CASE.things) { const [r, c] = k.split(',').map(Number), [x, z] = at(r, c); thing[CASE.things[k]](x, z); }
      const wall = mat('#1d1d1f'), put = (x, z, w, d) => mesh(cube(w, 0.3, d), wall, x, 0.34, z, g); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const [x, z] = at(r, c); if (c < n - 1 && CASE.rooms[r][c] !== CASE.rooms[r][c + 1]) put(x + s / 2, z, 0.07, s + 0.07); if (r < n - 1 && CASE.rooms[r][c] !== CASE.rooms[r + 1][c]) put(x, z + s / 2, s + 0.07, 0.07); }
      const men = {}, all = Object.keys(CASE.people); all.forEach((L, i) => { const p = M.pawn({ A: '#f2b81d', B: '#1a4fb5', C: '#7a3fc0', V: '#c8281e' }[L]); p.scale.setScalar(s * 1.05); const rest = [(i - 1.5) * s * 0.95, 0.02, (n / 2 + 0.72) * s]; p.position.set(...rest); p.rest = rest; p.k = 0; g.add(p); men[L] = p; });
      g.tick = (t, dt, d) => { const on = d ? d.placed : {}; for (const L in men) { const p = men[L], q = on[L]; if (q) p.to = [at(...q)[0], 0.22, at(...q)[1]]; p.k = clamp(p.k + (q ? dt : -dt) * 2.6); if (!p.to) continue; const e = ease(p.k); p.position.set(lerp(p.rest[0], p.to[0], e), lerp(p.rest[1], p.to[1], e) + Math.sin(e * Math.PI) * 1.1, lerp(p.rest[2], p.to[2], e)); if (L === 'V') { p.rotation.z = e * 1.42; p.position.y += e * 0.14; p.position.x -= e * 0.3; } }
        for (const k of tiles) { const hit = Object.values(on).some(([a, b]) => (a === k.r) !== (b === k.c)); k.material.color.lerp(hit ? wash : k.was, Math.min(1, dt * 6)); } }; return g;
    },
    papers() {                                                      // two stacks of papers, and the gap between them
      const g = group(), page = mat('#ffffff'), ink = mat('#c3c8d2'), blue = mat('#1240e0'); for (const s of [-1, 1]) { const a = group(g, s * 1.15, 0, 0); for (let i = 0; i < 9; i++) mesh(cube(1.35, 0.075, 1.8), page, (i * 7 % 5 - 2) * 0.016, 0.05 + i * 0.085, (i * 3 % 5 - 2) * 0.014, a).rotation.y = ((i * 5 % 7) - 3) * 0.008; for (let i = 0; i < 6; i++) mesh(cube(i ? (i === 5 ? 0.5 : 1) : 0.7, 0.012, i ? 0.05 : 0.11), i ? ink : mat('#14161a'), i === 5 ? -0.25 : i ? 0 : -0.15, 0.78, -0.62 + i * 0.22, a); mesh(ball(0.12), '#14161a', 0, 1.3, 0, a); mesh(tube(0.02, 0.02, 0.5, 8), '#14161a', 0, 1.02, 0, a); }
      const dots = Array.from({ length: 9 }, (_, i) => { const k = (i + 0.5) / 9; return mesh(ball(0.05, 12), blue, lerp(-1.05, 1.05, k), 1.3 + Math.sin(k * Math.PI) * 0.55, 0, g); }); g.tick = (t) => { const n = calm.matches ? 9 : (t * 3.2) % 14; dots.forEach((d, i) => d.scale.setScalar(clamp(n - i, 0.35, 1))); }; return g;
    },
    mailbox(c = '#f4502a') {
      const g = group(), m = mat(c), dark = mat('#2a1512'); mesh(tube(0.13, 0.13, 1.5, 16), '#6d4a36', 0, 0.75, 0, g); const s = new THREE.Shape(); s.moveTo(-0.55, 0); s.lineTo(0.55, 0); s.lineTo(0.55, 0.55); s.absarc(0, 0.55, 0.55, 0, Math.PI); s.lineTo(-0.55, 0); const b = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 20 }); b.translate(0, 0, -0.85); mesh(b, m, 0, 1.5, 0, g);
      mesh(cube(0.5, 0.06, 0.03), dark, 0, 2.2, 0.91, g); const door = mesh(tube(0.07, 0.07, 0.08, 12), dark, 0, 2.4, 0.92, g); door.rotation.x = Math.PI / 2; const flag = group(g, 0.62, 1.9, -0.2); mesh(cube(0.05, 0.9, 0.09), '#ffffff', 0, 0.42, 0, flag); mesh(cube(0.05, 0.3, 0.5), '#ffd23f', 0, 0.75, 0.22, flag); const letter = group(g, 0, 2.05, 0.4); mesh(cube(0.8, 0.52, 0.04), '#fffdf6', 0, 0, 0, letter); mesh(ball(0.07, 12), '#d62828', 0, 0, 0.04, letter);
      g.up = 0; g.tick = (t) => { flag.rotation.x = lerp(1.5, 0, pop(g.up)); const k = calm.matches ? 0.5 : (Math.sin(t * 1.8) + 1) / 2; letter.position.set(0, 3.45 + k * 0.22, 0.2); letter.rotation.y = Math.sin(t) * 0.3; letter.scale.setScalar(Math.max(0.001, g.up)); }; return g;
    },
  };

  function loop(run) { let was = 0; const f = (now) => { requestAnimationFrame(f); if (document.hidden) { was = now; return; } const dt = Math.min(0.05, (now - was) / 1000 || 0.016); was = now; run(now / 1000, dt); }; requestAnimationFrame(f); }
  const mix = (list, pos, out = new THREE.Color()) => { const i = Math.floor(pos), n = Math.min(list.length - 1, i + 1); return out.copy(list[i]).lerp(list[n], ease(pos - i)); };

  window.Kit = { STEPS, PROJECTS, face, Stage, title, wear, react, copy, nav, contactForm, col, mat, flat, mesh, group, cube, tube, ball, slab, cable, world, screen, pointer, label, M, loop, mix, ease, pop, clamp, lerp, calm };
}
