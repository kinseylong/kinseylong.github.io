'use strict';
/* The apartment, drawn in world coordinates (1280 x 880). */
const W = 1280, H = 880;
const O = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const O2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const Ro = (x, y, w, h, f, rx = 0, ex = O) => R(x, y, w, h, f, rx, ex);
const E = (cx, cy, rx, ry, f, ex = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
const Eo = (cx, cy, rx, ry, f, ex = O) => E(cx, cy, rx, ry, f, ex);
const P = (d, f, ex = O) => `<path d="${d}" fill="${f}" ${ex}/>`;
const Ln = (d, c = INK, w = 2, ex = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
const G = (cls, s, ex = '') => `<g class="${cls}" ${ex}>${s}</g>`;
const steam = (x, y, n = 2) => G('steam', Array.from({ length: n }, (_, i) =>
  Ln(`M${x + i * 9 - (n - 1) * 4.5},${y} q-4,-5 0,-10 q4,-5 0,-10`, '#ffffff', 3, `style="animation-delay:${-i * .7}s"`)).join(''));

const C = { wood: '#c58450', woodD: '#a9683f', woodL: '#dba56c', rose: '#7a3f2e', cream: '#f8ecd6', jade: '#7fb8a4', jadeD: '#4f8f7c', red: '#e5533f', steel: '#cfd6dc', white: '#fbf7ee' };

let winId = 0;
function win(x, y, w, h, night = false) {
  const id = 'wv' + (winId++), gx = x + 5, gy = y + 5, gw = w - 10, gh = h - 10;
  const cols = ['#eaa79c', '#f3d6a0', '#a9c6d8', '#cdd8bd', '#d9b3c9', '#f0c2a4'];
  let b = '';
  for (let i = 0, bx = gx - 4; bx < gx + gw; i++) {
    const bw = 14 + (i * 7) % 11, bh = gh * (.45 + ((i * 5 + winId * 3) % 7) / 14);
    b += R(bx, gy + gh - bh, bw, bh, cols[(i + winId) % cols.length]) + R(bx, gy + gh - bh, bw, bh, 'url(#pWin)') + R(bx + bw - 3, gy + gh - bh, 3, bh, '#0001');
    bx += bw + 2;
  }
  return Ro(x - 3, y + h - 2, w + 6, 7, '#e9dcc0', 2) + Ro(x, y, w, h, C.jadeD, 3) +
    `<clipPath id="${id}"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}"/></clipPath>` +
    `<g clip-path="url(#${id})">${R(gx, gy, gw, gh, night ? 'url(#dusk)' : 'url(#sky)')}${E(gx + gw * .75, gy + gh * .28, 6, 6, '#fff6c9', 'opacity=".9"')}${b}</g>` +
    Ln(`M${x + w / 2},${y + 4} V${y + h - 4} M${x + 4},${y + h * .36} H${x + w - 4}`, C.jadeD, 4) + R(gx, gy, gw, gh, 'none', 0, `stroke="${INK}" stroke-width="2"`) +
    Ln(`M${gx + 5},${gy + gh - 6} l8,-12 M${gx + 14},${gy + gh - 6} l5,-8`, '#ffffff', 2, 'opacity=".55"');
}
function plant(x, y, kind = 0) {
  const pot = kind === 2
    ? P(`M${x - 13},${y - 20} h26 l-3,18 q-10,4 -20,0z`, '#fbf7ee') + Ln(`M${x - 9},${y - 13} q9,5 18,0 M${x - 6},${y - 8} l3,-3 l3,3 l3,-3 l3,3`, '#3f6fc9', 1.8)
    : P(`M${x - 12},${y - 18} h24 l-3,16 q-9,4 -18,0z`, kind ? '#e5533f' : '#c9704a') + R(x - 14, y - 22, 28, 6, kind ? '#c9412f' : '#b05d3a', 2, O2);
  const leaf = (a, l, c) => `<g transform="rotate(${a} ${x} ${y - 22})">${P(`M${x},${y - 22} q-9,-${l * .5} 0,-${l} q9,${l * .5} 0,${l}z`, c, O2)}${Ln(`M${x},${y - 24} v-${l - 8}`, '#3f7a52', 1.3)}</g>`;
  if (kind === 1) { // kumquat tree
    return pot + Ln(`M${x},${y - 22} v-16`, '#7a4a2e', 4) + Eo(x, y - 52, 20, 19, '#5fa86a', O2) + E(x - 6, y - 58, 7, 5, '#7cc487') +
      [[-9, -48], [6, -42], [11, -57], [-2, -62], [0, -47], [-13, -57]].map(([a, b]) => Eo(x + a, y + b, 3.2, 3.2, '#f6a52d', `stroke="${INK}" stroke-width="1"`)).join('');
  }
  return pot + leaf(-48, 30, '#5fa86a') + leaf(46, 30, '#5fa86a') + leaf(-20, 38, '#6fbb7a') + leaf(22, 38, '#6fbb7a') + leaf(0, 44, '#7cc487');
}
function sleepingCat(x, y, flip, fur = '#a9774a', dk = '#6b4526') {
  const s = Eo(x, y, 25, 13, fur, O2) + Ln(`M${x - 4},${y - 11} l1,6 M${x + 4},${y - 12} l0,6 M${x + 12},${y - 10} l-1,6`, dk, 2.2) +
    Ln(`M${x + 20},${y + 6} q-16,10 -34,4`, INK, 8) + Ln(`M${x + 20},${y + 6} q-16,10 -34,4`, fur, 4.5) +
    P(`M${x - 27},${y - 6} l1,-10 l8,5z M${x - 13},${y - 9} l5,-9 l4,10z`, fur, O2) + Eo(x - 18, y + 1, 12, 10.5, fur, O2) +
    Ln(`M${x - 18},${y - 9} v4 M${x - 22},${y - 8} l.8,3.5 M${x - 14},${y - 8} l-.8,3.5`, dk, 1.8) + E(x - 18, y + 5, 5, 3.4, '#f3e0c2') +
    Ln(`M${x - 24.5},${y + 1} q2.2,2.4 4.4,0 M${x - 15.9},${y + 1} q2.2,2.4 4.4,0`, INK, 1.6) + P(`M${x - 19.3},${y + 3.4} h2.6 l-1.3,1.7z`, '#f08fa0', `stroke="${INK}" stroke-width=".8"`);
  return G('cat', flip ? `<g transform="translate(${2 * x},0) scale(-1,1)">${s}</g>` : s);
}

/* ---------- base layer: ground, floors, walls, wall decor ---------- */
function baseSVG() {
  const defs = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ea"/><stop offset="1" stop-color="#fbe3c4"/></linearGradient>
  <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59a7a"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2b3a" stop-opacity=".22"/><stop offset="1" stop-color="#3d2b3a" stop-opacity="0"/></linearGradient>
  <pattern id="pWin" width="6" height="7" patternUnits="userSpaceOnUse"><rect x="1.5" y="1.5" width="2.6" height="3" fill="#fff" opacity=".55"/></pattern>
  <pattern id="pWood" width="56" height="28" patternUnits="userSpaceOnUse"><rect width="56" height="28" fill="#e6b57c"/><rect y="14" width="28" height="14" fill="#e0ac70"/><rect x="28" width="28" height="14" fill="#ebbd88"/><path d="M0,.5H56M0,14.5H56M28,0V14M0,14V28M56,14V28" stroke="#c9945c" stroke-width="1.4" fill="none"/></pattern>
  <pattern id="pWood2" width="56" height="28" patternUnits="userSpaceOnUse"><rect width="56" height="28" fill="#cf9a66"/><rect y="14" width="28" height="14" fill="#c8915c"/><rect x="28" width="28" height="14" fill="#d6a472"/><path d="M0,.5H56M0,14.5H56M28,0V14M0,14V28M56,14V28" stroke="#ad7745" stroke-width="1.4" fill="none"/></pattern>
  <pattern id="pTile" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#f6e8cb"/><path d="M23,0V46M0,23H46" stroke="#e3cfa6" stroke-width="1.6"/><path d="M23,17l6,6l-6,6l-6,-6z" fill="#6fae98"/><path d="M0,-4l4,4l-4,4l-4,-4zM46,-4l4,4l-4,4l-4,-4zM0,42l4,4l-4,4l-4,-4zM46,42l4,4l-4,4l-4,-4z" fill="#d9705c"/></pattern>
  <pattern id="pCheck" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f8f1e0"/><rect width="20" height="20" fill="#8cc4b0"/><rect x="20" y="20" width="20" height="20" fill="#8cc4b0"/><path d="M0,20H40M20,0V40M0,.5H40M.5,0V40" stroke="#00000012" stroke-width="1"/></pattern>
  <pattern id="pPave" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#cfc4bc"/><rect x="24" y="12" width="24" height="12" fill="#c6bab1"/><path d="M0,.5H48M0,12.5H48M24,0V12M0,12V24" stroke="#b0a299" stroke-width="1.4" fill="none"/></pattern>
  <pattern id="pWallTile" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#fdf9ef"/><path d="M0,.5H18M.5,0V18" stroke="#dcd4c2" stroke-width="1.2"/></pattern>
  <pattern id="pFacade" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#eab9a6"/><rect x="6" y="6" width="6" height="6" fill="#e4ad99"/><path d="M0,.5H12M.5,0V12M6.5,0V12M0,6.5H12" stroke="#d69c88" stroke-width="1"/></pattern>
  <pattern id="pQuilt" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#7fb8a4"/><circle cx="6" cy="6" r="2.6" fill="#fdf6e8"/><circle cx="18" cy="18" r="2.6" fill="#fdf6e8"/><circle cx="18" cy="6" r="1.4" fill="#f4b9a6"/><circle cx="6" cy="18" r="1.4" fill="#f4b9a6"/></pattern>
  </defs>`;
  const cap = '#59404d';
  const wall = (x, y, w, h, top, dado, split = .58) => R(x, y, w, h, top) + R(x, y + h * split, w, h * (1 - split), dado) +
    R(x, y + h * split - 2, w, 4, '#fffaf0') + R(x, y + h - 5, w, 5, '#00000026') + R(x, y, w, 9, 'url(#shade)');

  // ground + floors
  let s = defs + R(0, 812, W, 68, 'url(#pPave)') + R(0, 866, W, 14, '#8f857f') + Ln('M0,866H1280', '#f2c94c', 4, 'stroke-dasharray="26 18"') + R(0, 812, W, 12, 'url(#shade)') +
    Ro(250, 842, 44, 18, '#8f857f', 3, O2) + Ln('M258,846v10M266,846v10M274,846v10M282,846v10', INK, 2) +
    R(44, 140, 386, 212, 'url(#pWood)') + R(444, 140, 366, 212, 'url(#pWood2)') +
    R(44, 440, 1192, 280, 'url(#pTile)') + R(824, 352, 412, 90, 'url(#pTile)') + R(824, 140, 412, 220, 'url(#pCheck)') +
    R(824, 356, 412, 6, '#59404d55') +
    R(250, 340, 70, 104, '#b98a5e') + R(590, 340, 70, 104, '#b98a5e') + R(640, 716, 70, 100, '#b98a5e') +
    R(44, 140, 386, 14, 'url(#shade)') + R(444, 140, 366, 14, 'url(#shade)') + R(824, 140, 412, 14, 'url(#shade)') + R(44, 440, 780, 14, 'url(#shade)');

  // rugs (flat, under everything)
  s += Ro(232, 214, 140, 84, '#f6dccb', 40, O2) + R(244, 224, 116, 64, 'none', 30, 'stroke="#e59a86" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"') + E(302, 256, 22, 12, '#f1b7a4') +
    Eo(606, 256, 78, 40, '#a9cfdc', O2) + E(606, 256, 62, 30, 'none', 'stroke="#fdf6e8" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"') +
    Ro(62, 520, 170, 112, '#8cc4b0', 10, O2) + R(72, 530, 150, 92, 'none', 6, 'stroke="#fdf6e8" stroke-width="3"') + R(82, 540, 130, 72, 'none', 4, 'stroke="#d9705c" stroke-width="2" stroke-dasharray="6 6"') +
    Eo(1040, 578, 156, 96, '#efb3a3', O2) + E(1040, 578, 140, 82, 'none', 'stroke="#fdf6e8" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"') +
    Ro(644, 672, 62, 36, '#d9483a', 4, O2) + R(649, 677, 52, 26, 'none', 2, 'stroke="#ffd97a" stroke-width="1.6"') +
    `<text x="675" y="694" text-anchor="middle" font-size="11" font-weight="700" fill="#ffd97a" font-family="'PingFang HK','Heiti TC','Microsoft JhengHei',sans-serif">出入平安</text>`;

  // back wall faces
  s += wall(44, 34, 386, 106, C.cream, '#f1b9a8') + wall(444, 34, 366, 106, C.cream, '#a3c9d8') +
    R(824, 34, 412, 106, 'url(#pWallTile)') + R(824, 100, 412, 8, '#6fae98') + R(824, 34, 412, 9, 'url(#shade)') + R(824, 135, 412, 5, '#00000026');
  // decor on back walls
  s += win(70, 44, 100, 56) + win(524, 42, 126, 56) + win(848, 42, 88, 52) +
    // protein poster
    Ro(664, 44, 42, 54, '#fffaf0', 2, O2) + Ln('M672,88 q4,-10 9,-6 q5,4 0,-10 q-5,-12 6,-12 q9,0 4,10 q-4,8 6,10', '#e5533f', 3) + Ln('M672,60 l8,-8 l-1,6 M690,88 h8', '#3f8fc9', 2.4) +
    // kitchen hood + utensil rail
    P('M1010,54 h92 l8,34 h-108z', C.steel) + R(1002, 86, 108, 8, '#aab4bb', 2, O2) + Ln('M1022,62 h68', '#fff', 2, 'opacity=".7"') +
    Ln('M950,62 h50', INK, 3) + Ln('M958,62 v16 M972,62 v14 M986,62 v15', INK, 2) + Eo(958, 83, 5, 6, '#d9a066', O2) + Ro(968, 76, 8, 14, C.steel, 2, O2) + Eo(986, 82, 6, 5, C.steel, O2);

  // wall caps (tops), dark
  const capR = (x, y, w, h) => Ro(x, y, w, h, cap, 3);
  s += capR(30, 20, 1220, 14) + capR(30, 20, 14, 712) + capR(1236, 20, 14, 712) + capR(430, 20, 14, 332) + capR(810, 20, 14, 332);

  // middle wall (bedroom/study | living), with two door openings
  const mid = (x, w) => wall(x, 352, w, 88, C.cream, '#93c7b3', .62) + capR(x - (x === 44 ? 14 : 0), 340, w + (x === 44 ? 14 : 0), 12);
  s += mid(44, 206) + mid(320, 270) + mid(660, 164);
  s += Ro(244, 346, 8, 96, '#8a5a3c', 2, O2) + Ro(318, 346, 8, 96, '#8a5a3c', 2, O2) + Ro(584, 346, 8, 96, '#8a5a3c', 2, O2) + Ro(658, 346, 8, 96, '#8a5a3c', 2, O2);
  // decor on the living-room side of the middle wall
  s += Ro(108, 356, 76, 30, '#fffaf0', 2, O2) + R(112, 360, 68, 22, '#bfe0ea') + P('M112,382 l14,-12 l8,6 l12,-14 l10,10 l8,-5 l16,15z', '#6fae98', '') + E(166, 366, 3, 3, '#f6a52d') +
    // tear-off calendar, clock, switch
    Ro(690, 360, 34, 44, '#d9483a', 3, O2) + R(694, 372, 26, 28, '#fffaf0') + `<text x="707" y="394" text-anchor="middle" font-size="19" font-weight="800" fill="#d9483a" font-family="Georgia,serif">8</text>` + R(696, 363, 22, 5, '#ffd97a') +
    Eo(766, 380, 17, 17, '#fffaf0') + Ln('M766,380 v-10 M766,380 l7,4', INK, 2.4) + E(766, 380, 1.8, 1.8, C.red) +
    Ro(796, 392, 10, 14, '#fffaf0', 2, O2);

  // doors in the middle wall
  const door = (id, x) => `<g id="${id}" class="door">` + G('ajar', R(x, 352, 70, 88, '#3d2b3a', 0, 'opacity=".16"') + P(`M${x},346 l12,6 v84 l-12,6z`, '#b0703c', O2)) +
    G('shut', Ro(x, 350, 70, 92, '#c98a54', 2) + Ro(x + 9, 359, 52, 32, '#d9a066', 3, O2) + Ro(x + 9, 398, 52, 34, '#d9a066', 3, O2) + Eo(x + 59, 396, 3.5, 3.5, '#ffd97a', O2)) + `</g>`;
  s += door('doorBed', 250) + door('doorStudy', 590);

  // front wall: cap + street-facing facade
  s += capR(30, 720, 610, 12) + capR(710, 720, 540, 12) +
    R(30, 732, 610, 80, 'url(#pFacade)') + R(710, 732, 540, 80, 'url(#pFacade)') + R(30, 732, 610, 8, 'url(#shade)') + R(710, 732, 540, 8, 'url(#shade)') +
    R(30, 796, 610, 16, '#b5a8a0') + R(710, 796, 540, 16, '#b5a8a0') + Ln('M30,796H640M710,796H1250', INK, 2) +
    Ln('M30,732V812M1250,732V812M30,812H640M710,812H1250', INK, 3) +
    Ro(632, 728, 10, 86, '#8a5a3c', 2, O2) + Ro(708, 728, 10, 86, '#8a5a3c', 2, O2);
  // facade decor: grille window + AC, laundry pole, pipe, street plate, second window
  s += win(120, 742, 110, 46, true) + Ln('M132,746v38M144,746v38M156,746v38M194,746v38M206,746v38M218,746v38', '#3d2b3a', 1.4, 'opacity=".6"') +
    Ro(246, 752, 44, 30, '#e3e6e3', 3, O2) + Ln('M252,760h22M252,766h22M252,772h22', '#9aa3a3', 2) + Eo(282, 766, 4, 4, '#9aa3a3', O2) + G('drip', E(268, 790, 2, 3, '#7cc4e8')) +
    Ln('M330,748H560', '#c9a35a', 5) + Ln('M330,748H560', INK, 1, 'opacity=".4"') +
    P('M350,750 h10 l8,6 v22 h-26 v-22z', '#f4efe4', O2) + P('M392,750 h30 v30 h-9 v-18 h-12 v18 h-9z', '#3f8fc9', O2) + P('M446,750 h24 l5,26 h-34z', '#f2a93b', O2) + Ro(494, 750, 18, 24, '#e5533f', 2, O2) + Ro(522, 750, 10, 16, '#fffaf0', 2, O2) +
    Ln('M596,732V796', '#8f9aa0', 6) + Ln('M593,760h6', INK, 2) +
    Ro(736, 742, 20, 16, '#fffaf0', 2, O2) + `<text x="746" y="755" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}" font-family="Georgia,serif">8</text>` +
    Ro(848, 744, 124, 30, '#fffaf0', 2) + R(852, 748, 116, 22, 'none', 0, `stroke="${INK}" stroke-width="1.4"`) + `<text x="910" y="765" text-anchor="middle" font-size="15" font-weight="800" letter-spacing="1.5" fill="${INK}" font-family="Arial Narrow,Arial,sans-serif">LONG LANE</text>` +
    win(1020, 742, 150, 46, true) + Ln('M1034,746v38M1048,746v38M1062,746v38M1076,746v38M1114,746v38M1128,746v38M1142,746v38M1156,746v38', '#3d2b3a', 1.4, 'opacity=".6"');
  // front door
  s += `<g id="doorFront" class="door">` + G('ajar', R(640, 732, 70, 80, '#3d2b3a', 0, 'opacity=".14"') + P('M642,728 l12,6 v76 l-12,6z', '#a8372c', O2)) +
    G('shut', Ro(642, 730, 66, 84, '#b9382d', 2) + Ro(650, 738, 50, 68, '#c9483a', 3, O2) + P('M675,750 l16,16 l-16,16 l-16,-16z', '#e5533f', O2) +
      `<text x="675" y="772" text-anchor="middle" font-size="16" font-weight="700" fill="#ffd97a" font-family="'PingFang HK','Heiti TC','Songti TC',serif">福</text>` + Eo(700, 778, 3.5, 3.5, '#ffd97a', O2)) +
    // folded metal gate
    Ro(718, 734, 12, 78, '#aab4bb', 2, O2) + Ln('M721,740l6,8l-6,8l6,8l-6,8l6,8l-6,8l6,8l-6,8', INK, 1.4) + `</g>`;
  return `<svg id="base" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`;
}

/* ---------- sprites: depth-sorted furniture ---------- */
const thumb = n => `images/thumbs/${n}.jpg`;
function frame(x, y, w, h, img, col = '#3d2b3a') {
  return Ro(x, y, w, h, '#fffaf0', 2, `stroke="${col}" stroke-width="3.5" stroke-linejoin="round"`) +
    `<image href="${thumb(img)}" x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" preserveAspectRatio="xMidYMid slice"/>` + R(x + 4, y + 4, w - 8, h - 8, 'none', 0, 'stroke="#0003" stroke-width="1"');
}
const stool = (x, y) => Ln(`M${x - 11},${y} l-3,15 M${x + 11},${y} l3,15 M${x},${y + 2} v16`, INK, 6) + Ln(`M${x - 11},${y} l-3,15 M${x + 11},${y} l3,15 M${x},${y + 2} v16`, '#c9412f', 3) + Eo(x, y, 17, 9, '#e5533f', O2) + E(x, y - 1, 6, 3, '#c9412f');

const SPRITES = [
  /* ----- bedroom ----- */
  { id: 'bed', spot: 'bed', box: [50, 96, 140, 216], base: 150, svg: () =>
    Ro(58, 102, 124, 54, C.woodD, 9) + Ro(67, 110, 106, 38, C.wood, 6, O2) + Ro(60, 140, 120, 162, '#fdf6e8', 10) +
    Ro(82, 146, 76, 36, '#ffffff', 12, O2) + Ln('M94,176 q26,5 52,0', '#e6dccb', 2) },
  { id: 'blanket', spot: 'bed', box: [50, 180, 140, 130], base: 310, svg: () =>
    P('M60,198 Q120,187 180,198 V292 Q180,300 172,300 H68 Q60,300 60,292Z', 'url(#pQuilt)') + P('M60,198 Q120,187 180,198 V213 Q120,202 60,213Z', '#fdf6e8', O2) +
    Ro(57, 292, 126, 15, C.woodD, 5) },
  { id: 'nightstand', box: [186, 96, 56, 84], base: 178, svg: () =>
    E(214, 116, 26, 20, '#ffe9a8', 'opacity=".35"') + Ro(193, 134, 42, 44, C.wood, 4) + Ro(199, 146, 30, 13, C.woodL, 3, O2) + E(214, 152.5, 2.5, 2.5, '#ffd97a', O2) +
    Ro(189, 128, 50, 11, C.woodL, 4) + R(211, 118, 6, 11, '#e9dcc0', 0, O2) + P('M203,100 h22 l6,20 h-34z', '#ffd97a') },
  { id: 'photos', spot: 'photos', box: [244, 38, 112, 96], base: 141, svg: () =>
    R(242, 36, 108, 98, '#fff', 4, 'fill-opacity="0" style="pointer-events:all"') + frame(248, 42, 52, 38, 'mtfuji1') + frame(308, 42, 34, 44, 'rain-window-bw', '#8a5a3c') + frame(252, 88, 34, 40, 'hkbutcher', '#8a5a3c') + frame(294, 94, 50, 34, 'monterey') },
  { id: 'wardrobe', box: [358, 44, 72, 136], base: 180, svg: () =>
    Ro(362, 50, 64, 128, C.wood, 6) + R(362, 50, 64, 10, C.woodD, 6, O) + Ro(368, 64, 25, 104, C.woodL, 3, O2) + Ro(395, 64, 25, 104, C.woodL, 3, O2) +
    E(390, 118, 2.4, 4, '#ffd97a', O2) + E(398, 118, 2.4, 4, '#ffd97a', O2) + Ro(372, 36, 30, 14, '#e9a9a0', 3, O2) + Ro(380, 28, 28, 10, '#a3c9d8', 3, O2) },
  { id: 'bedplant', box: [380, 250, 50, 86], base: 332, svg: () => plant(406, 332, 2) },

  /* ----- study ----- */
  { id: 'bookshelf', box: [448, 30, 64, 150], base: 180, svg: () => {
    const cols = ['#e5533f', '#f2a93b', '#5fae7a', '#3f8fc9', '#8d6fd1', '#f08fb0', '#fbf7ee'];
    let b = '';
    [64, 102, 140].forEach((y, r) => { for (let i = 0, x = 459; i < 6; i++) { const w = 5 + (i * 3 + r) % 4, h = 22 + (i * 5 + r * 3) % 8; b += Ro(x, y + 30 - h, w, h, cols[(i + r * 2) % 7], 1, O2); x += w + 1; } });
    return Ro(452, 52, 56, 128, C.woodD, 4) + R(457, 60, 46, 34, '#7a4a2e') + R(457, 98, 46, 34, '#7a4a2e') + R(457, 136, 46, 34, '#7a4a2e') + b +
      Ln('M454,95.5h52M454,133.5h52M454,171.5h52', INK, 3) + Eo(470, 44, 9, 8, '#a3c9d8', O2) + R(465, 36, 10, 4, '#fbf7ee', 2, O2) + P('M486,52 v-14 h14 v14z', '#fbf7ee', O2) + Ln('M489,42h8M489,46h8', '#3f8fc9', 1.6);
  } },
  { id: 'desk', spot: 'about', box: [512, 70, 190, 126], base: 194, svg: () =>
    Ro(522, 158, 170, 36, C.woodD, 3) + R(576, 162, 62, 32, '#6b3d28') + Ro(528, 164, 44, 12, C.wood, 2, O2) + Ro(528, 179, 44, 12, C.wood, 2, O2) + Ro(642, 164, 44, 27, C.wood, 2, O2) +
    E(550, 170, 2, 2, '#ffd97a', O2) + E(550, 185, 2, 2, '#ffd97a', O2) + E(648, 177, 2, 2, '#ffd97a', O2) +
    Ro(516, 126, 182, 36, C.woodL, 5) +
    // monitor
    Ro(598, 118, 16, 16, '#6b6478', 2, O2) + Ro(588, 131, 36, 6, '#6b6478', 3, O2) + Ro(570, 76, 72, 48, '#3d3a48', 6) + R(576, 82, 60, 36, '#d6f0e6', 2) +
    Ln('M584,110 q4,-10 9,-5 q5,5 2,-8 q-2,-10 8,-9 q8,1 3,9 q-3,6 6,8', '#e5533f', 2.6) + Ln('M616,90h14M616,96h10M616,102h14M616,108h8', '#7fb8a4', 2) +
    Ro(578, 142, 50, 11, '#fbf7ee', 3, O2) + Ln('M583,147.5h40', '#cfc6b8', 3, 'stroke-dasharray="3 2.5"') + Eo(640, 148, 5, 6, '#fbf7ee', O2) +
    // lamp, papers, mug
    Eo(538, 148, 11, 5, C.jadeD, O2) + Ln('M538,146 L534,116 L548,104', INK, 5) + Ln('M538,146 L534,116 L548,104', '#8f9aa0', 2.4) + P('M540,98 l20,2 l-2,12 q-10,4 -20,-3z', C.jade, O2) + E(549, 122, 12, 16, '#ffe9a8', 'opacity=".3"') +
    Ro(652, 134, 30, 20, '#fffaf0', 2, O2) + Ln('M657,140h20M657,145h20M657,150h12', '#b9c4cf', 1.6) + Ro(664, 112, 15, 16, '#5b86c9', 4, O2) + Ln('M679,116 q7,4 0,9', INK, 2.4) + E(671.5, 113.5, 5, 1.6, '#5a3a2e') },
  { id: 'chair', spot: 'about', box: [578, 176, 56, 60], base: 228, svg: () =>
    Ln('M606,214 v10 M594,228 h24', INK, 5) + Eo(606, 212, 21, 9, '#d9483a', O2) + Ro(586, 178, 40, 30, '#e5533f', 10) + Ln('M594,186 q12,-4 24,0', '#f28b7b', 2.5) },
  { id: 'coffee', spot: 'coffee', box: [708, 40, 98, 156], base: 194, svg: () =>
    Ro(716, 60, 80, 7, C.woodD, 2, O2) + Ro(722, 46, 13, 14, '#5b86c9', 4, O2) + P('M744,60 q-4,-16 5,-18 q9,2 5,18z', '#6fae98', O2) + Ro(764, 44, 12, 16, '#f6e3c6', 4, O2) + Eo(784, 54, 8, 6, '#3f6fc9', O2) +
    Ro(718, 158, 76, 36, '#fbf7ee', 3) + Ro(723, 164, 32, 26, '#f1e8d8', 2, O2) + Ro(757, 164, 32, 26, '#f1e8d8', 2, O2) + E(751, 177, 2, 2, C.woodD, O2) + E(761, 177, 2, 2, C.woodD, O2) +
    Ro(712, 128, 88, 34, C.woodL, 5) +
    // evaporated-milk tin + sugar
    Ro(716, 118, 13, 18, '#fffaf0', 2, O2) + R(717.5, 123, 10, 7, C.red) + Ro(784, 120, 13, 16, '#f6e3c6', 3, O2) + R(784, 118, 13, 4, C.woodD, 2, O2) +
    // machine
    Ro(732, 78, 50, 64, '#4a4458', 8) + R(733.5, 79.5, 47, 14, '#5d566e', 7) + Ro(738, 96, 38, 13, '#2e2836', 3, O2) + G('lamp', E(745, 102.5, 2.6, 2.6, '#7a6f8a')) + E(753, 102.5, 2.6, 2.6, '#ffd97a') + Ln('M760,102.5h11', '#8d86a0', 2.4) +
    R(740, 111, 34, 26, '#2e2836', 3) + Ro(750, 109, 14, 8, C.steel, 2, O2) + Ro(737, 136, 40, 7, '#2e2836', 3, O2) +
    G('stream', Ln('M757,117V132', '#5a3a2e', 3.4)) +
    `<clipPath id="cupClip"><path d="M749.5,123 h15 v9.5 q0,3.5 -3.5,3.5 h-8 q-3.5,0 -3.5,-3.5z"/></clipPath>` +
    P('M749,122 h16 v10.5 q0,4 -4,4 h-8 q-4,0 -4,-4z', '#fffaf0', O2) + `<g clip-path="url(#cupClip)"><rect class="fill" x="748" y="123" width="18" height="14" fill="#8a5a3c"/></g>` + Ln('M765,125 q6,3 0,8', INK, 2) +
    G('csteam', steam(757, 118)) },
  { id: 'studyplant', box: [450, 250, 50, 86], base: 332, svg: () => plant(474, 332, 0) },

  /* ----- kitchen ----- */
  { id: 'counter', box: [828, 96, 330, 102], base: 196, svg: () => {
    let d = '';
    for (let x = 842; x < 1000; x += 52) d += Ro(x, 166, 46, 26, '#93c7b3', 2, O2) + Ln(`M${x + 16},171 h14`, '#fffaf0', 3);
    return Ro(836, 160, 316, 36, C.jade, 3) + d + Ro(1010, 166, 92, 26, '#e9e2d6', 2, O2) + [1024, 1044, 1068, 1088].map(x => Eo(x, 179, 5.5, 5.5, '#4a4458', O2) + Ln(`M${x},176v3`, '#fff', 1.6)).join('') +
      Ro(1108, 166, 40, 26, '#93c7b3', 2, O2) + Ln('M1121,171h14', '#fffaf0', 3) + Ro(832, 126, 324, 38, '#efe8dc', 5) + Ln('M838,133h312', '#fffaf0', 2.5) +
      // thermos with peonies, chopstick jar
      Ro(1114, 96, 20, 46, C.red, 6) + Ro(1116, 90, 16, 10, C.steel, 3, O2) + E(1124, 116, 5, 5, '#ffb3c0') + E(1124, 116, 2, 2, '#ffd97a') + E(1120, 128, 3, 3, '#ffb3c0') + Ln('M1134,104 q8,8 0,20', INK, 2.4) +
      Ln('M1142,124 l-3,-20 M1146,124 l1,-21 M1149,124 l4,-18', '#c9a35a', 2.2) + Ro(1138, 122, 15, 20, '#3f6fc9', 3, O2) + Ln('M1141,130h9', '#fff', 1.6);
  } },
  { id: 'sink', spot: 'sink', cls: 'sink', box: [846, 96, 110, 64], base: 197, svg: () =>
    Ro(850, 130, 80, 28, C.steel, 6) + R(856, 135, 68, 18, '#9fb0b8', 5, O2) + G('pool', R(858, 143, 64, 9, '#7cc4e8', 4)) +
    Ln('M878,132 V112 Q878,104 888,104 Q898,104 898,114 V120', INK, 8) + Ln('M878,132 V112 Q878,104 888,104 Q898,104 898,114 V120', C.steel, 4) + Ro(866, 126, 9, 6, C.red, 2, O2) +
    G('water', Ln('M898,122V148', '#7cc4e8', 5) + Ln('M898,122V148', '#e6f6ff', 1.6, 'stroke-dasharray="4 5" class="flow"') + E(890, 148, 2.2, 2.2, '#e6f6ff') + E(906, 147, 2.6, 2.6, '#e6f6ff')) +
    Ro(936, 122, 12, 22, '#f2a93b', 3, O2) + R(939, 116, 6, 7, '#fffaf0', 1, O2) },
  { id: 'cooker', spot: 'cooker', cls: 'cooker', box: [952, 80, 60, 78], base: 197, svg: () =>
    Ro(958, 114, 48, 38, '#fffaf0', 11) + G('lid', P('M958,124 q0,-16 24,-16 q24,0 24,16z', '#f1e8d8') + Ro(975, 102, 14, 8, '#4a4458', 3, O2)) +
    E(968, 140, 3, 3, '#ffb3c0') + E(972, 144, 2, 2, '#f08fb0') + E(996, 140, 3, 3, '#ffb3c0') + Ro(974, 132, 16, 12, '#4a4458', 3, O2) + G('light', E(982, 138, 3, 3, '#e5533f')) +
    G('csteam', steam(982, 100, 3)) },
  { id: 'stove', spot: 'stove', cls: 'stove', box: [1004, 80, 106, 86], base: 197, svg: () =>
    Ro(1008, 128, 96, 32, '#3d3a48', 4) + Eo(1038, 144, 22, 9, '#2a2733', O2) + Eo(1084, 144, 15, 7, '#2a2733', O2) +
    G('flame', [1026, 1034, 1042, 1050].map((x, i) => P(`M${x},148 q-4,-6 0,-12 q4,6 0,12z`, i % 2 ? '#ffd23f' : '#f6772d', 'stroke="none"')).join('') + [1078, 1084, 1090].map(x => P(`M${x},147 q-3,-4 0,-8 q3,4 0,8z`, '#7cc4e8', 'stroke="none"')).join('')) +
    // clay pot on the back burner
    P('M1070,128 h28 v10 q0,7 -7,7 h-14 q-7,0 -7,-7z', '#b9643a', O2) + P('M1068,128 q16,-12 32,0z', '#c9774a', O2) + E(1084, 119, 3, 2.4, '#fffaf0', O2) + G('psteam', steam(1084, 114, 1)) +
    // wok
    G('wok', Ln('M1066,128 l22,-8', INK, 7) + Ln('M1066,128 l22,-8', '#8a5a3c', 3.5) + P('M1008,126 q4,20 30,20 q26,0 30,-20z', '#4a4458') + Eo(1038, 126, 30, 9, '#5d566e') + E(1038, 127, 23, 6, '#f3dc94') +
      [[1026, 126, '#5fae7a'], [1034, 129, '#e5533f'], [1042, 125, '#ffd23f'], [1049, 128, '#5fae7a'], [1038, 124, '#fffaf0'], [1030, 129, '#f2a93b']].map(([x, y, c]) => E(x, y, 2.2, 1.8, c)).join('') +
      G('bits', [[1028, '#5fae7a'], [1036, '#f3dc94'], [1044, '#e5533f'], [1050, '#ffd23f'], [1032, '#f3dc94'], [1040, '#f2a93b']].map(([x, c], i) => `<circle cx="${x}" cy="120" r="2.4" fill="${c}" stroke="${INK}" stroke-width=".8" style="animation-delay:${-i * .09}s"/>`).join(''))) },
  { id: 'fridge', spot: 'fridge', cls: 'fridge', box: [1140, 44, 96, 154], base: 198, svg: () =>
    Ro(1162, 50, 68, 146, '#dff0e8', 9) +
    G('opened', Ro(1167, 96, 58, 96, '#fff6d6', 3, O2) + Ln('M1167,126h58M1167,158h58', '#b9c4cf', 2.5) +
      Ro(1172, 104, 12, 22, '#fffaf0', 2, O2) + R(1172, 110, 12, 7, '#3f8fc9') + Ro(1188, 110, 10, 16, '#f2a93b', 2, O2) + Eo(1210, 119, 7, 6, '#e5533f', O2) +
      [1175, 1185, 1195].map(x => Eo(x, 152, 4.5, 5.5, '#f6e3c6', O2)).join('') + Ro(1204, 142, 16, 16, '#ffd23f', 2, O2) +
      P('M1171,186 q2,-20 12,-16 q10,-6 12,6 q8,-2 6,10z', '#6fbb7a', O2) + Eo(1214, 180, 7, 7, '#f6a52d', O2) +
      P('M1162,92 l-18,8 v94 l18,6z', '#c6dcd2', O2) + Ln('M1150,116v40', '#fffaf0', 3)) +
    G('closed', Ro(1162, 94, 68, 102, '#dff0e8', 6, O2) + Ro(1170, 104, 5, 30, '#8f9aa0', 2, O2) + Ro(1196, 110, 18, 16, '#fff3a8', 1, O2) + Ln('M1200,116h10M1200,121h7', '#a8946a', 1.4) + E(1205, 109, 2.6, 2.6, C.red, O2) + Ro(1200, 140, 14, 14, '#fffaf0', 1, O2) + E(1207, 147, 4, 4, '#f08fb0')) +
    Ln('M1162,92h68', INK, 3) + Ro(1170, 64, 5, 20, '#8f9aa0', 2, O2) + Ln('M1168,58h56', '#fffaf0', 3, 'opacity=".8"') },

  /* ----- dining ----- */
  { id: 'stoolN', spot: 'dine', box: [1016, 496, 48, 36], base: 514, svg: () => stool(1040, 508) },
  { id: 'stoolW', spot: 'dine', box: [922, 556, 48, 36], base: 584, svg: () => stool(946, 568) },
  { id: 'stoolE', spot: 'dine', box: [1110, 556, 48, 36], base: 584, svg: () => stool(1134, 568) },
  { id: 'table', spot: 'dine', box: [954, 506, 172, 124], base: 620, svg: () =>
    Ln('M1040,596 v18 M1014,622 q26,-12 52,0', INK, 12) + Ln('M1040,596 v18 M1014,622 q26,-12 52,0', '#8a5a3c', 7) +
    P('M960,560 a80,44 0 0 0 160,0 v10 a80,44 0 0 1 -160,0z', '#a9683f') + Eo(1040, 560, 80, 44, '#d39a62') + E(1040, 558, 71, 37, 'none', 'stroke="#e6b57c" stroke-width="2"') +
    Eo(1040, 558, 44, 23, '#e8f2ee', `stroke="${INK}" stroke-width="2" opacity=".85"`) +
    // bamboo steamers with dumplings
    Ro(1002, 540, 34, 12, '#e0b276', 3, O2) + Ro(1002, 550, 34, 12, '#d9a868', 3, O2) + Eo(1019, 540, 17, 7, '#f0cc94', O2) + [1011, 1019, 1027].map(x => Eo(x, 539.5, 4, 3, '#fffaf0', `stroke="${INK}" stroke-width="1"`)).join('') + G('tsteam', steam(1019, 532, 2)) +
    // teapot
    Ln('M1064,552 q12,-6 12,-14', INK, 6) + Ln('M1064,552 q12,-6 12,-14', '#fffaf0', 2.6) + Ln('M1040,548 q-9,2 -6,12', INK, 2.4) + Eo(1052, 554, 14, 12, '#fffaf0', O2) + Ln('M1045,556 q7,5 14,0 M1049,550 l3,-3 l3,3', '#3f6fc9', 1.8) + Ro(1046, 540, 12, 5, '#3f6fc9', 2, O2) + E(1052, 538, 2.4, 2.4, '#fffaf0', O2) +
    // egg tarts, bowls, chopsticks
    Eo(1046, 574, 15, 6, '#fffaf0', O2) + [1039, 1047, 1054].map(x => Eo(x, 573, 4, 2.8, '#ffd23f', `stroke="#c88838" stroke-width="1.6"`)).join('') +
    [[990, 566], [1092, 566], [1040, 536], [1040, 590]].map(([x, y], i) => Eo(x, y, 9, 5, '#fffaf0', O2) + E(x, y, 5.5, 2.6, i % 2 ? '#bfe0ea' : '#f6e3c6') + Ln(`M${x + 13},${y - 4} l8,7 M${x + 15},${y - 6} l8,7`, '#8a5a3c', 1.8)).join('') },
  { id: 'stoolS', spot: 'dine', box: [1016, 620, 48, 36], base: 652, svg: () => stool(1040, 632) },
  { id: 'dplant', box: [1180, 630, 56, 86], base: 712, svg: () => plant(1208, 712, 2) },

  /* ----- living room ----- */
  { id: 'couch', spot: 'cats', box: [48, 380, 196, 116], base: 494, svg: () =>
    Ro(58, 386, 176, 62, C.rose, 9) + [78, 104, 130, 156, 182, 208].map(x => Ln(`M${x},394v34`, '#9a5540', 3)).join('') + Ln('M66,392h160', '#9a5540', 3) +
    Ro(58, 474, 176, 18, '#6b3526', 4) + Ro(64, 430, 164, 48, '#8a4a35', 6) + Ro(70, 426, 152, 40, '#f6e8cb', 11) + Ln('M146,428v36', '#e3cfa6', 2) +
    Ro(50, 416, 20, 76, C.rose, 8) + Ro(222, 416, 20, 76, C.rose, 8) +
    G('breathe', sleepingCat(110, 442, false)) + G('breathe b2', sleepingCat(184, 446, true, '#9a6c44', '#5f3d22')) +
    G('zz', `<text x="128" y="420" font-size="13" font-weight="800" fill="${INK}" font-family="inherit">z</text><text x="138" y="410" font-size="10" font-weight="800" fill="${INK}" font-family="inherit">z</text>`) },
  { id: 'ctable', box: [94, 560, 104, 56], base: 612, svg: () =>
    Ro(104, 594, 84, 16, C.woodD, 3) + Ro(98, 566, 96, 32, C.woodL, 7) +
    // mahjong tiles + tea cups
    [[112, 574, '#5fae7a'], [122, 574, C.red], [132, 574, '#3f8fc9']].map(([x, y, c]) => Ro(x, y, 9, 13, '#fffaf0', 2, O2) + E(x + 4.5, y + 6.5, 2, 2.4, c)).join('') + Ro(114, 586, 13, 8, '#5fae7a', 2, O2) +
    Eo(166, 580, 16, 8, '#e9a9a0', O2) + Eo(160, 578, 5, 3.4, '#fffaf0', O2) + Eo(172, 581, 5, 3.4, '#fffaf0', O2) },
  { id: 'fan', box: [50, 610, 60, 96], base: 702, svg: () =>
    Eo(78, 696, 20, 7, '#e9e2d6', O2) + Ln('M78,694V650', INK, 7) + Ln('M78,694V650', '#e9e2d6', 3.5) + Eo(78, 640, 24, 24, '#f4fbf8', `stroke="${INK}" stroke-width="3" fill-opacity=".55"`) +
    G('blades', P('M78,640 q-6,-14 4,-20 q8,8 -4,20z M78,640 q14,-6 20,4 q-8,8 -20,-4z M78,640 q6,14 -4,20 q-8,-8 4,-20z M78,640 q-14,6 -20,-4 q8,-8 20,4z', '#7fb8a4', O2)) +
    E(78, 640, 4, 4, '#fffaf0', O2) + E(78, 640, 24, 24, 'none', `stroke="${INK}" stroke-width="1" stroke-dasharray="2 5"`) + E(78, 640, 14, 14, 'none', `stroke="${INK}" stroke-width="1" opacity=".5"`) },
  { id: 'potshelf', spot: 'clay', box: [330, 344, 134, 106], base: 448, svg: () => {
    const pot = (x, y, k, c) => [
      P(`M${x - 6},${y} q-5,-10 1,-18 h10 q6,8 1,18z`, c, O2) + Ln(`M${x - 5},${y - 10} h11`, '#ffffff', 1.4, 'opacity=".6"'),
      P(`M${x - 9},${y - 9} h18 q0,9 -9,9 q-9,0 -9,-9z`, c, O2),
      Ro(x - 6, y - 13, 12, 13, c, 3, O2) + Ln(`M${x + 6},${y - 10} q6,3 0,7`, INK, 2),
      P(`M${x - 5},${y} q-7,-8 0,-15 q1,-5 -1,-7 h12 q-2,2 -1,7 q7,7 0,15z`, c, O2)
    ][k];
    return Ro(336, 352, 122, 96, C.wood, 4) + R(342, 358, 110, 26, '#a9683f') + R(342, 388, 110, 26, '#a9683f') + R(342, 418, 110, 26, '#a9683f') +
      Ln('M338,386h118M338,416h118M338,446h118', INK, 3) +
      pot(356, 384, 0, '#5b86c9') + pot(380, 384, 2, '#6fae98') + pot(404, 384, 1, '#f6e3c6') + pot(432, 384, 3, '#3f6fc9') +
      pot(358, 414, 1, '#93c7b3') + pot(384, 414, 3, '#e9a9a0') + pot(410, 414, 2, '#5b86c9') + pot(436, 414, 0, '#c9a077') +
      pot(360, 444, 2, '#f6e3c6') + pot(386, 444, 0, '#6fae98') + pot(414, 444, 1, '#3f6fc9') + pot(438, 444, 2, '#d9a066');
  } },
  { id: 'wheel', spot: 'clay', box: [474, 400, 132, 92], base: 488, svg: () =>
    Ro(488, 446, 68, 40, '#8f96a6', 8) + R(496, 470, 20, 8, C.red, 3, O2) + Eo(522, 446, 36, 13, '#c4c9d4') + E(522, 447, 28, 9, '#a9743f', O2) + Eo(522, 444, 20, 6.5, '#dfe2ea', O2) +
    G('spin', P('M510,444 q-7,-12 2,-22 q1,-7 -2,-10 h24 q-3,3 -2,10 q9,10 2,22z', '#c9a077') + Ln('M508,432 h28 M511,420 h22', '#b08a62', 1.8)) +
    // stool, water bucket, tools
    Ln('M576,474 l-3,12 M592,474 l3,12', INK, 5) + Eo(584, 472, 14, 7, C.woodL, O2) +
    P('M472,466 h22 l-3,20 h-16z', '#a3c9d8', O2) + E(483, 468, 9, 3, '#7cc4e8', O2) + Ln('M488,466 l6,-16 M482,466 l-2,-14', '#8a5a3c', 2.6) },
  { id: 'lplant', box: [772, 380, 50, 96], base: 472, svg: () => plant(796, 472, 0) },

  /* ----- outside ----- */
  { id: 'kumquatL', box: [586, 750, 44, 84], base: 830, svg: () => plant(608, 830, 1) },
  { id: 'postbox', spot: 'mail', cls: 'postbox', box: [762, 760, 60, 92], base: 848, svg: () =>
    Ro(772, 836, 40, 10, '#1f6e52', 3) + Ro(774, 780, 36, 60, '#2f9470', 6) + P('M770,784 q20,-22 40,0z', '#2f9470') + Ro(768, 782, 48, 7, '#1f6e52', 3, O2) +
    Ro(780, 796, 24, 7, '#16352b', 3, O2) + G('letter', Ro(784, 790, 16, 10, '#fffaf0', 1, O2) + Ln('M784,790 l8,6 l8,-6', INK, 1.4)) + Ro(781, 808, 22, 14, '#fffaf0', 2, O2) + Ln('M785,813h14M785,817h10', '#2f9470', 1.6) + E(792, 829, 3, 3, '#ffd97a', O2) + Ln('M778,786 v50', '#5fc09a', 2, 'opacity=".7"') },
  { id: 'plantR', box: [826, 760, 44, 74], base: 830, svg: () => plant(846, 830, 1) },
  { id: 'plantFar', box: [1190, 760, 44, 74], base: 830, svg: () => plant(1212, 830, 0) },
  { id: 'plantFarL', box: [50, 760, 44, 74], base: 830, svg: () => plant(72, 830, 2) }
];

/* feet-space collision: walkable zones minus furniture blocks */
const ZONES = [[62, 152, 412, 338], [462, 152, 792, 338], [842, 152, 1218, 714], [62, 450, 1218, 714], [266, 330, 304, 456], [606, 330, 644, 456], [656, 706, 694, 822], [36, 820, 1244, 868]];
const BLOCKS = [
  [44, 140, 198, 310], [186, 140, 244, 184], [352, 140, 432, 186], [386, 304, 430, 340],
  [444, 140, 516, 186], [510, 140, 704, 200], [582, 200, 630, 228], [704, 140, 806, 200], [452, 304, 496, 340],
  [826, 140, 1236, 202],
  [922, 540, 1158, 606], [1016, 606, 1064, 646], [1184, 684, 1236, 716],
  [44, 440, 248, 498], [90, 568, 202, 616], [50, 676, 106, 708], [326, 440, 466, 454], [468, 440, 604, 492], [772, 440, 822, 476],
  [584, 812, 632, 834], [760, 812, 872, 852], [1188, 812, 1236, 834], [48, 812, 96, 834]
];

const SPOTS = {
  bed: { label: 'Bed', stand: [216, 250], room: 'Bedroom' },
  photos: { label: 'Photographs', menu: 'Photography', stand: [298, 162], face: 'up', room: 'Bedroom' },
  about: { label: 'Desk', menu: 'About Me', stand: [606, 240], face: 'up', room: 'Study' },
  coffee: { label: 'Coffee machine', stand: [757, 210], face: 'up', room: 'Study' },
  sink: { label: 'Sink', stand: [892, 212], face: 'up', room: 'Kitchen' },
  cooker: { label: 'Rice cooker', stand: [982, 212], face: 'up', room: 'Kitchen' },
  stove: { label: 'Wok', stand: [1046, 212], face: 'up', room: 'Kitchen' },
  fridge: { label: 'Fridge', stand: [1194, 214], face: 'up', room: 'Kitchen' },
  dine: { label: 'Dining table', stand: [1040, 524], room: 'Dining room' },
  cats: { label: 'Cats', menu: 'Cats', stand: [146, 512], face: 'up', room: 'Living room' },
  clay: { label: 'Pottery wheel', menu: 'Pottery', stand: [522, 506], face: 'up', room: 'Living room' },
  mail: { label: 'Mailbox', menu: 'Contact', stand: [792, 862], face: 'up', room: 'Outside' }
};
