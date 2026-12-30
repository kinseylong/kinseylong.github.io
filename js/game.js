'use strict';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const world = $('#world'), modal = $('dialog'), body = $('article');
const coarse = matchMedia('(pointer:coarse)').matches;

/* ---------- saved character ---------- */
let look = { character: 0, skin: 2, hair: 1, style: 1, cloth: 4, outfit: 5, name: '' };
let firstVisit = true;
try { const saved = JSON.parse(localStorage.kinseyHomeV5 || 'null'); if (saved) { Object.assign(look, saved); firstVisit = false; } } catch {}
const save = () => { try { localStorage.kinseyHomeV5 = JSON.stringify(look); } catch {} };

/* ---------- build the world ---------- */
const seen = new Set();
world.innerHTML = baseSVG() + SPRITES.map(s => {
  const [x, y, w, h] = s.box, first = s.spot && !seen.has(s.spot);
  if (s.spot) seen.add(s.spot);
  return `<svg class="spr ${s.cls || ''} ${s.spot ? 'hot' : ''}" data-id="${s.id}" ${s.spot ? `data-spot="${s.spot}"` : ''} ` +
    (first ? `role="button" tabindex="0" aria-label="${SPOTS[s.spot].label}" ` : 'aria-hidden="true" ') +
    `style="left:${x}px;top:${y}px;z-index:${Math.round(s.base)}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${s.svg()}</svg>`;
}).join('') + '<div id="player" class="d-down"><div class="flip"></div><span id="nametag"></span></div><div id="tip"></div><div id="fx"></div>';
const player = $('#player'), tip = $('#tip'), fx = $('#fx');
for (const [id, sp] of Object.entries(SPOTS)) {
  const boxes = SPRITES.filter(s => s.spot === id).map(s => s.box);
  const l = Math.min(...boxes.map(b => b[0])), r = Math.max(...boxes.map(b => b[0] + b[2])), t = Math.min(...boxes.map(b => b[1]));
  sp.anchor = [(l + r) / 2, t + 6];
  sp.els = $$(`.spr[data-spot="${id}"]`);
}

function redraw() {
  $('#player .flip').innerHTML = charSVG(look);
  $('#lookIcon').innerHTML = charSVG(look);
  $('#nametag').textContent = look.name;
}
redraw();

/* ---------- sound ---------- */
let sound = false, ac;
function tone(hz, time = .15, delay = 0, type = 'sine') {
  if (!sound) return;
  ac ??= new AudioContext(); ac.resume();
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + time);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + time);
}
function audioIcon() {
  $('#audio').innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor"/>${sound ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  $('#audio').ariaLabel = sound ? 'Turn sound off' : 'Turn sound on'; $('#audio').setAttribute('aria-pressed', sound);
}
audioIcon();
$('#audio').onclick = () => { sound = !sound; audioIcon(); tone(523); tone(784, .2, .08); };

/* ---------- movement ---------- */
const inRect = (a, b, r) => a >= r[0] && a <= r[2] && b >= r[1] && b <= r[3];
const walkable = (a, b) => ZONES.some(z => inRect(a, b, z)) && !BLOCKS.some(z => inRect(a, b, z));
let x = 676, y = 630, facing = 'down', route = [], target = null, near = null, hover = null, last = 0, action = null;
const keys = new Set();
let hx = 0, hy = 1;
const dirs = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] };

function setFace(f) { if (f === 'up') f = 'down'; if (f === facing) return; player.classList.replace('d-' + facing, 'd-' + f); facing = f; }
function place(px, py, z) { player.style.left = px + 'px'; player.style.top = py + 'px'; player.style.zIndex = Math.round(z ?? py); }

// Breadth-first search over a coarse grid so clicks route around furniture.
function walk(a, b, spot) {
  stopAction();
  const step = 8, start = [x, y, null], q = [start], visited = new Set(), dist = p => Math.hypot(p[0] - a, p[1] - b);
  let best = start;
  for (let i = 0; i < q.length; i++) {
    const p = q[i]; if (dist(p) < dist(best)) best = p;
    if (dist(best) < step * .6) break;
    for (const [u, v] of [[step, 0], [-step, 0], [0, step], [0, -step], [step, step], [-step, step], [step, -step], [-step, -step]]) {
      const l = p[0] + u, t = p[1] + v, k = Math.round(l) * 4096 + Math.round(t);
      if (!visited.has(k) && walkable(l, t) && walkable(l, p[1]) && walkable(p[0], t)) { visited.add(k); q.push([l, t, p]); }
    }
  }
  let pts = []; for (let p = best; p; p = p[2]) pts.push(p);
  if (spot && dist(best) < step && walkable(a, b)) pts.unshift([a, b]);
  // Pull the grid path taut: skip every waypoint that can be reached in a straight line.
  route = [pts[0]];
  for (let i = 0; i < pts.length - 1;) {
    let j = pts.length - 1;
    while (j > i + 1 && !clear(pts[i], pts[j])) j--;
    route.push(pts[j]); i = j;
  }
  target = spot || null; keys.clear();
}
function clear(p, q) {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(d / 4);
  for (let i = 1; i < n; i++) if (!walkable(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) return false;
  return true;
}
function go(id) {
  const [a, b] = SPOTS[id].stand;
  if (action && action.id === id) return;
  if (Math.hypot(x - a, y - b) < 5) { stopAction(); interact(id); } else walk(a, b, id);
}

function tick(t) {
  const dt = Math.min(50, t - last); last = t;
  let budget = dt * .27;
  const a = x, b = y;
  if (keys.size && !action) {
    let u = 0, v = 0; keys.forEach(k => { u += dirs[k][0]; v += dirs[k][1]; });
    const m = budget / (Math.hypot(u, v) || 1);
    if (walkable(x + u * m, y)) x += u * m;
    if (walkable(x, y + v * m)) y += v * m;
  }
  while (route.length && budget > 0) {
    const [l, h] = route.at(-1), d = Math.hypot(l - x, h - y);
    if (d <= budget) { x = l; y = h; route.pop(); budget -= d; }
    else { x += (l - x) * budget / d; y += (h - y) * budget / d; budget = 0; }
  }
  const moving = a !== x || b !== y;
  if (moving) {
    // Smooth the heading so the face only turns on a sustained change of direction.
    const k = Math.min(1, dt / 140), d = Math.hypot(x - a, y - b) || 1;
    hx += ((x - a) / d - hx) * k; hy += ((y - b) / d - hy) * k;
    if (Math.abs(hx) > .5) setFace(hx > 0 ? 'right' : 'left');
    else if (Math.abs(hx) < .25) setFace('down');
    place(x, y); update();
  }
  player.classList.toggle('walk', moving);
  if (target && !route.length) { const id = target; target = null; interact(id); }
  requestAnimationFrame(tick);
}

const DOORS = [['doorBed', 285, 390, 62, 74], ['doorStudy', 625, 390, 62, 74], ['doorFront', 675, 766, 62, 74]];
const doorState = {};
function update() {
  for (const [id, cx, cy, rx, ry] of DOORS) {
    const open = Math.abs(x - cx) < rx && Math.abs(y - cy) < ry;
    if (open !== !!doorState[id]) { doorState[id] = open; $('#' + id).classList.toggle('open', open); tone(open ? 196 : 147, .12); }
  }
  let best = null, shortest = 58;
  for (const [id, sp] of Object.entries(SPOTS)) { const d = Math.hypot(x - sp.stand[0], y - sp.stand[1]); if (d < shortest) { best = id; shortest = d; } }
  if (best !== near) { near = best; showTip(); }
  camera();
}
function showTip() {
  const id = hover || near;
  for (const [k, sp] of Object.entries(SPOTS)) sp.els.forEach(el => { el.classList.toggle('near', k === near && !action); el.classList.toggle('hover', k === hover); });
  if (!id || action) return tip.classList.remove('on');
  const sp = SPOTS[id];
  tip.innerHTML = sp.label + (id === near && !coarse ? '<kbd>E</kbd>' : '');
  tip.style.left = sp.anchor[0] + 'px'; tip.style.top = sp.anchor[1] - 6 + 'px'; tip.classList.add('on');
}

/* ---------- camera: fit the flat on big screens, follow the player on small ones ---------- */
let scale = 1, camX = 0, camY = 0;
function camera() {
  const vw = innerWidth, top = 64, vh = innerHeight - top;
  scale = Math.max(Math.min(vw / W, vh / H), Math.min(.8, innerHeight / 620));
  const pan = (size, view, p) => size <= view ? (view - size) / 2 : Math.max(view - size, Math.min(0, view / 2 - p * scale));
  camX = pan(W * scale, vw, x); camY = top + pan(H * scale, vh, y);
  world.style.transform = `translate(${camX}px,${camY}px) scale(${scale})`;
}
addEventListener('resize', camera);

/* ---------- interactions ---------- */
let fxTimer;
function say(text, px, py, ms = 1800) {
  clearTimeout(fxTimer);
  fx.textContent = text; fx.style.left = Math.max(90, Math.min(W - 90, px)) + 'px'; fx.style.top = py + 'px';
  fx.classList.remove('on'); void fx.offsetWidth; fx.classList.add('on');
  if (ms) fxTimer = setTimeout(() => fx.classList.remove('on'), ms);
}
const LIE_FACE = [-42.5, -27, -24, -38, -31, -51, -41, -40, -43, -44];
function rest(id, cls, px, py, label) {
  action = { id };
  player.classList.add(cls); player.classList.remove('walk'); setFace('down');
  place(px, py);
  if (cls === 'lying') { player.classList.add('asleep'); say('z z z', px + 30, py - 76, 0); tone(330, .5); tone(262, .7, .3); }
  else { say('Yum cha!', px, py - 84, 1600); tone(523, .12); tone(659, .15, .1); }
  $('#stand').textContent = label; $('#rest').hidden = false;
  showTip();
}
function stopAction() {
  if (!action) return;
  action = null;
  player.classList.remove('lying', 'sitting', 'asleep');
  place(x, y); fx.classList.remove('on'); $('#rest').hidden = true; showTip();
}
$('#stand').onclick = stopAction;

const running = {};
function run(id, ms, during, after, notes = []) {
  if (running[id]) return;
  const sp = SPOTS[id], els = sp.els;
  running[id] = true; els.forEach(el => el.classList.add('on'));
  say(during, sp.anchor[0], sp.anchor[1] - 4, ms - 200);
  notes.forEach(([hz, d, len, type]) => tone(hz, len || .2, d, type));
  setTimeout(() => {
    els.forEach(el => el.classList.remove('on')); running[id] = false;
    if (after) { say(after, sp.anchor[0], sp.anchor[1] - 4, 1700); tone(784, .18); tone(1047, .3, .12); }
  }, ms);
}
function interact(id) {
  const sp = SPOTS[id];
  if (sp.face) setFace(sp.face);
  switch (id) {
    case 'bed': return rest(id, 'lying', 120, 179 - LIE_FACE[look.character], 'Wake up');
    case 'dine': return rest(id, 'sitting', 1040, 531, 'Stand up');
    case 'coffee': return run(id, 5600, 'Brewing…', 'Yuenyeung is ready!', [[110, 0, 3, 'sawtooth']]);
    case 'sink': return run(id, 3000, 'Scrub scrub…', '', [[880, 0, .1], [990, .3, .1]]);
    case 'cooker': return run(id, 3800, 'Steaming rice…', 'Ding! Rice is ready.');
    case 'stove': return run(id, 4400, 'Wok hei!', 'Fried rice, done.', [[160, 0, .2, 'square'], [160, .52, .2, 'square'], [160, 1.04, .2, 'square']]);
    case 'fridge': return run(id, 3800, 'Lemon tea or leftovers?', '');
    case 'mail': run(id, 1100, '', ''); return openPanel('contact');
    default: return openPanel(id);
  }
}

world.addEventListener('click', e => {
  const hot = e.target.closest('.hot');
  if (hot) return go(hot.dataset.spot);
  walk((e.clientX - camX) / scale, (e.clientY - camY) / scale);
});
// Touch: keep a finger down and the character follows it.
let dragAt = 0;
world.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' || !e.buttons || e.timeStamp - dragAt < 140) return;
  dragAt = e.timeStamp; walk((e.clientX - camX) / scale, (e.clientY - camY) / scale);
});
world.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const hot = e.target.closest('.hot'); const id = hot ? hot.dataset.spot : null; if (id !== hover) { hover = id; showTip(); } });
world.addEventListener('pointerleave', () => { hover = null; showTip(); });
world.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.spot) { e.preventDefault(); go(e.target.dataset.spot); } });

/* ---------- panels ---------- */
const ext = (href, name) => `<a target="_blank" rel="noopener" href="${href}">${name}</a>`;
const icon = {
  mail: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7.5 12 13l8.5-5.5"/></svg>',
  sky: '<svg viewBox="0 0 24 24" width="26" height="26" fill="#3f8fc9" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 11C10.5 8 7 4.5 4.5 4.5C2.5 4.5 2.5 7 3 9.5C3.4 11.5 4.5 13 7 13C4.5 13.5 3.5 15 5 17C6.5 19 10 18.5 12 14C14 18.5 17.5 19 19 17C20.5 15 19.5 13.5 17 13C19.5 13 20.6 11.5 21 9.5C21.5 7 21.5 4.5 19.5 4.5C17 4.5 13.5 8 12 11Z"/></svg>',
  inn: '<svg viewBox="0 0 24 24" width="26" height="26"><rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#3f6fc9" stroke="currentColor" stroke-width="1.8"/><path d="M7 10.2v7M7 6.8v.2M11 17.2v-7M11 13.5c0-4 6-4.5 6-.5v4.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
  gram: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".8" fill="currentColor"/></svg>'
};
const pages = {
  about: () => `<img class="portrait" src="images/headshot.png" alt="Kinsey Long"><p class="hello">Hello, my name is</p><p class="name">Kinsey Long.</p>
<p>I'm a <a href="https://qb3.berkeley.edu/biophysics/">Biophysics</a> PhD student at UC Berkeley in <a href="https://www.banfieldlab.com/">Jill Banfield's lab</a>. My research interests broadly lie in understanding the sequence-to-structure evolutionary landscape of proteins, particularly those found in microbes from diverse environments.</p>
<p>I completed my B.Sc. at UC Berkeley in Chemical Biology, with a double minor in Data Science and Bioengineering. As an undergraduate, I developed functional annotation methods for uncharacterized fungal and algal proteins at the <a href="https://jgi.doe.gov/">Joint Genome Institute</a>. I also pursued chemical biology research in the <a href="https://www.mbfberkeley.com/">Francis Lab</a> and at <a href="https://aralezbio.com/">Aralez Bio</a>. Prior to starting graduate school, I spent a wonderful summer working at the <a href="https://www.airc.aist.go.jp/en/">Artificial Intelligence Research Institute</a> in Tokyo, Japan.</p>
<p>I grew up in Hong Kong and now reside in the beautiful San Francisco Bay Area. My hobbies include making ceramics, hiking and playing board games.</p>
<p>Feel free to contact me via email (kinsey at berkeley dot edu), <a href="https://www.linkedin.com/in/kinsey-long/">LinkedIn</a> or <a href="https://bsky.app/profile/kinseylong.bsky.social">Bluesky</a>!</p>`,
  contact: () => `<p>Drop a letter in the box. I'd love to hear from you.</p><div class="links">
<a class="btn" href="mailto:kinsey@berkeley.edu">${icon.mail}<div>Email<span>kinsey at berkeley dot edu</span></div></a>
<a class="btn" target="_blank" rel="noopener" href="https://bsky.app/profile/kinseylong.bsky.social">${icon.sky}<div>Bluesky<span>@kinseylong.bsky.social</span></div></a>
<a class="btn" target="_blank" rel="noopener" href="https://www.linkedin.com/in/kinsey-long/">${icon.inn}<div>LinkedIn<span>kinsey-long</span></div></a></div>`
};
const titles = { about: 'About Me', contact: 'Mailbox', photos: 'Photography', cats: 'Cats', clay: 'Pottery', avatar: 'Your avatar', menu: 'Kinsey Long' };
const thumbOf = path => /photography|mycats/.test(path) ? 'images/thumbs/' + path.split('/').pop().replace(/\.\w+$/, '.jpg') : path;
let current = '', slide = null, swiped = false;

function show(title, html, wide = false) {
  $('#title').textContent = title; body.innerHTML = html; modal.classList.toggle('wide', wide);
  if (!modal.open) modal.showModal(); modal.scrollTop = 0;
}
function board(id) {
  slide = null;
  const gram = { photos: 'its.a.long.shot', cats: 'thecalcats', clay: 'clayinthebay' }[id];
  show(titles[id], '<div class="board">' + albums[id].map(([src, name, cap], i) =>
    `<button data-pic="${i}"><img loading="lazy" src="${thumbOf(src)}" alt="${id === 'photos' ? name + ', ' + cap : id === 'cats' ? cap : 'Ceramic piece ' + (i + 1)}">${id === 'clay' ? '' : name}</button>`).join('') + '</div>' +
    (gram ? `<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://www.instagram.com/${gram}/">${icon.gram}@${gram} on Instagram</a></div>` : ''), true);
}
function album(i) {
  const arr = albums[current]; slide = (i + arr.length) % arr.length;
  const [path, name, cap] = arr[slide];
  show(titles[current], `<figure><a href="${path}" target="_blank" rel="noopener"><img class="photo" src="${path}" alt="${current === 'clay' ? 'Ceramic piece' : name}"></a>${current === 'clay' ? '' : `<figcaption><strong>${name}</strong>${current === 'photos' ? `<span>${cap}</span>` : ''}</figcaption>`}</figure>` +
    `<div class="row"><button id="prev" aria-label="Previous">←</button><span>${slide + 1} / ${arr.length}</span><button id="next" aria-label="Next">→</button><button data-go="${current}">All</button>` +
    (current === 'clay' ? `<a class="btn" target="_blank" rel="noopener" href="https://www.instagram.com/clayinthebay/p/${cap}/">${icon.gram}Original post</a>` : '') + '</div>', true);
  let sx = null; const pic = $('.photo');
  pic.onpointerdown = e => { sx = e.clientX; };
  pic.onpointerup = pic.onpointercancel = e => { const d = e.clientX - sx; if (sx !== null && e.type === 'pointerup' && Math.abs(d) > 40) { swiped = true; album(slide + (d < 0 ? 1 : -1)); } sx = null; };
  pic.parentNode.onclick = e => { if (swiped) { e.preventDefault(); swiped = false; } };
  $('#prev').onclick = () => { album(slide - 1); $('#prev').focus(); }; $('#next').onclick = () => { album(slide + 1); $('#next').focus(); };
}

function customize() {
  const sw = (key, list) => `<div class="opt"><strong>${{ skin: 'Skin', hair: 'Hair color', cloth: 'Clothes color' }[key]}</strong><div class="swatches">` +
    list.map((c, i) => `<button class="swatch" style="background:${c}" data-set="${key}" data-i="${i}" aria-label="${key} ${i + 1}"></button>`).join('') + '</div></div>';
  const chips = (key, list, name) => `<div class="opt"><strong>${name}</strong><div class="chips">` + list.map((v, i) => `<button class="chip" data-set="${key}" data-i="${i}">${v}</button>`).join('') + '</div></div>';
  show(firstVisit ? 'Welcome!' : titles.avatar,
    (firstVisit ? '<p class="bubble">Welcome! Introduce yourself and come explore my home!</p>' : '') +
    '<div class="roster" role="group" aria-label="Characters">' + CHARACTERS.map((n, i) => `<button data-set="character" data-i="${i}">${charSVG({ ...look, character: i })}${n}</button>`).join('') + '</div>' +
    `<div class="creator"><div class="stage" id="stage"></div><div class="opts"><div><label for="visitor">Your name</label><input id="visitor" maxlength="16" autocomplete="off" placeholder="User"></div>` +
    `<div id="humanOpts" class="opts">${sw('skin', SKIN)}${sw('hair', HAIR)}${chips('style', HAIRSTYLES, 'Hair style')}${chips('outfit', OUTFITS, 'Clothes')}${sw('cloth', CLOTH)}</div></div></div>` +
    `<div class="actions">${firstVisit ? '<button id="skip" title="Random avatar named User">Skip</button>' : ''}<button id="rand">Surprise me</button><button id="done">${firstVisit ? 'Explore' : 'Done'}</button></div>`);
  const field = $('#visitor'); field.value = look.name;
  field.oninput = () => { look.name = field.value.trim(); $('#nametag').textContent = look.name; };
  field.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) modal.close(); };
  $('#done').onclick = () => modal.close();
  const randomize = () => {
    const r = n => Math.floor(Math.random() * n);
    Object.assign(look, { character: r(CHARACTERS.length), skin: r(SKIN.length), hair: r(HAIR.length), style: r(HAIRSTYLES.length), cloth: r(CLOTH.length), outfit: r(OUTFITS.length) });
  };
  $('#rand').onclick = () => { randomize(); syncCreator(); tone(660, .1); tone(880, .15, .08); };
  if (firstVisit) $('#skip').onclick = () => { randomize(); look.name = 'User'; firstVisit = false; save(); redraw(); openPanel('menu'); };
  syncCreator();
}
function syncCreator() {
  redraw();
  $('#stage').innerHTML = charSVG(look);
  $('#humanOpts').hidden = look.character !== 0;
  $('.roster button').innerHTML = charSVG({ ...look, character: 0 }) + CHARACTERS[0];
  $$('article [data-set]').forEach(b => b.setAttribute('aria-pressed', look[b.dataset.set] === +b.dataset.i));
}
function openPanel(id) {
  stopAction(); keys.clear(); route = []; target = null; current = id; slide = null; tone(659, .1);
  if (id === 'avatar') customize();
  else if (albums[id]) board(id);
  else if (id === 'menu') show(titles.menu, '<div class="grid">' + ['about', 'photos', 'cats', 'clay', 'mail'].map(k => `<button data-walk="${k}">${SPOTS[k].menu}</button>`).join('') + '</div>' +
    (coarse ? '<p class="help">Tap anywhere to walk, or hold and drag to lead the way. Tap an object to use it.</p>'
      : '<p class="help">Click or tap anywhere to walk, and click any glowing object to use it. On a keyboard, move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys and press <kbd>E</kbd> next to something.</p>'));
  else show(titles[id], pages[id]());
}
body.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const { set, i, pic, go: g, walk: w } = b.dataset;
  if (set) { look[set] = +i; syncCreator(); tone(440 + 40 * i, .08); }
  if (pic !== undefined) album(+pic);
  if (g) board(g);
  if (w) { modal.close(); go(w); }
};
$('#look').onclick = () => openPanel('avatar');
$('#menu').onclick = () => openPanel('menu');
$('#close').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) { const r = modal.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close(); } };
modal.onclose = () => {
  if (current === 'avatar') { firstVisit = false; save(); redraw(); }
  current = ''; slide = null;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
};

/* ---------- keyboard ---------- */
addEventListener('blur', () => keys.clear());
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('keydown', e => {
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (modal.open) {
    if (slide !== null && (k === 'arrowleft' || k === 'arrowright')) { e.preventDefault(); album(slide + (k === 'arrowleft' ? -1 : 1)); }
    return;
  }
  if (e.target.closest('input,textarea')) return;
  if (k === 'escape' || dirs[k]) stopAction();
  if (dirs[k]) { e.preventDefault(); route = []; target = null; keys.add(k); }
  if (k === 'e' && !e.repeat) { if (action) stopAction(); else if (near) go(near); }
});

/* ---------- start ---------- */
$('#hint').innerHTML = '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or click to walk · <kbd>E</kbd> to use things';
for (const [id, sp] of Object.entries(SPOTS)) if (!walkable(...sp.stand)) console.warn('Unreachable spot', id);
place(x, y); update(); requestAnimationFrame(tick);
function deepLink() { const id = location.hash.slice(1); if (pages[id] || albums[id]) { firstVisit = false; openPanel(id); return true; } }
addEventListener('hashchange', deepLink);
if (!deepLink() && firstVisit) openPanel('avatar');
