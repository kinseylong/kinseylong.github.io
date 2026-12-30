'use strict';
/* Chibi mascots, drawn as SVG. Origin (0,0) is the point between the feet. */
const INK = '#3d2b3a';
const SKIN = ['#ffe3c8', '#f7cda4', '#e6ab7b', '#c2855a', '#96603f', '#6b432e'];
const HAIR = ['#2b2130', '#5a3a2e', '#a8643a', '#e3b55c', '#ddd6cb', '#e8788a', '#6f7fd6', '#4fa58c'];
const CLOTH = ['#e5533f', '#f2a93b', '#5fae7a', '#3f8fc9', '#8d6fd1', '#f08fb0', '#f6f1e6', '#4a4458'];
const HAIRSTYLES = ['Bob', 'Long', 'Buns', 'Ponytail', 'Short', 'Curly'];
const OUTFITS = ['Tee', 'Hoodie', 'Overalls', 'Dress', 'Stripes', 'Lab coat'];
const CHARACTERS = ['You', 'Marshmallow', 'Egg tart', 'Axolotl', 'Shrimp tempura', 'Chess piece', 'Baby dinosaur', 'Cowboy frog', 'Cavalier', 'Tabby cat'];

const CO = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
const cE = (cx, cy, rx, ry, f, ex = CO) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
const cP = (d, f, ex = CO) => `<path d="${d}" fill="${f}" ${ex}/>`;
const cL = (d, c = INK, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Union of circles with a single outline around the whole silhouette.
const blob = (cs, f) => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="${INK}" stroke-width="5"/>`).join('') +
  cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');
const mirror = s => s + `<g transform="scale(-1,1)">${s}</g>`;
const feet = (f, dx = 8, rx = 6.5, ry = 4.5) =>
  `<g class="fl">${cE(-dx, -3.5, rx, ry, f)}</g><g class="fr">${cE(dx, -3.5, rx, ry, f)}</g>`;

function face(cx, cy, o = {}) {
  const g = o.gap ?? 9, s = o.size ?? 1;
  const eye = x => `<ellipse cx="${cx + x}" cy="${cy}" rx="${3.3 * s}" ry="${4.4 * s}" fill="${INK}"/><circle cx="${cx + x + 1.1}" cy="${cy - 1.7}" r="${1.3 * s}" fill="#fff"/>`;
  const shut = x => cL(`M${cx + x - 3.6},${cy} q3.6,3.6 7.2,0`, INK, 2);
  const mouth = o.mouth === undefined
    ? `<path d="M${cx - 3.6},${cy + 5.5} q3.6,5 7.2,0z" fill="#e0606a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`
    : o.mouth;
  const bl = o.blush === false ? '' : mirrorAt(cx, `<ellipse cx="${cx + g + 5}" cy="${cy + 6}" rx="4" ry="2.6" fill="${o.blush || '#ff8a8a'}" opacity=".6"/>`);
  return `<g class="face"><g class="eo">${eye(-g)}${eye(g)}</g><g class="ec">${shut(-g)}${shut(g)}</g>${bl}${mouth}${o.extra || ''}</g>`;
}
const mirrorAt = (cx, s) => s + `<g transform="translate(${2 * cx},0) scale(-1,1)">${s}</g>`;

function human(L) {
  const skin = SKIN[L.skin] || SKIN[0], hair = HAIR[L.hair] || HAIR[0], c = CLOTH[L.cloth] || CLOTH[0];
  const dark = shade(c, -.2), white = '#f6f1e6', hs = L.style, of = L.outfit;
  const cap = cP('M-22.5,-43 C-27,-76 27,-76 22.5,-43 C19,-52 12,-56 5,-55.5 C3,-51 -12,-52 -22.5,-43Z', hair);
  let back = '', front = cap, top = '';
  if (hs === 0) back = cP('M-25,-48 C-28,-78 28,-78 25,-48 L26,-31 Q26,-24 19,-24 L-19,-24 Q-26,-24 -26,-31Z', hair);
  if (hs === 1) back = cP('M-25,-48 C-28,-78 28,-78 25,-48 L28,-15 Q21,-8 14,-13 L-14,-13 Q-21,-8 -28,-15Z', hair);
  if (hs === 2) top = mirror(cE(19, -67, 9, 9, hair) + cL('M15,-70 q4,-3 7,0', shade(hair, .35), 1.6));
  if (hs === 3) back = cP('M12,-66 C36,-70 42,-44 31,-27 C30,-38 25,-46 15,-50Z', hair) + cE(19, -62, 3.6, 3.6, c);
  if (hs === 4) front = cP('M-22.5,-43 C-27,-74 -8,-72 -6,-74 C-4,-70 0,-72 2,-75 C4,-71 8,-72 11,-73 C24,-70 25,-56 22.5,-43 C20,-50 14,-53 8,-51 C2,-55 -6,-54 -10,-50 C-15,-51 -20,-48 -22.5,-43Z', hair);
  if (hs === 5) {
    back = blob([[-23, -42, 8], [-24, -54, 8.5], [-17, -65, 9], [-5, -71, 9], [8, -70, 9], [19, -63, 9], [24, -52, 8.5], [23, -41, 8], [-24, -32, 6.5], [24, -32, 6.5]], hair);
    front = blob([[-14, -58, 7], [-3, -61, 7.5], [9, -59, 7], [17, -53, 5.5], [-20, -51, 5.5]], hair);
  }
  const sleeve = of === 2 || of === 5 ? white : c;
  const arms = mirror(`<g transform="rotate(-14 15 -20)">${cE(15, -19, 4.6, 7.5, sleeve)}${cE(15, -12.5, 3.7, 3.7, skin)}</g>`);
  const legCol = of === 3 ? skin : of === 2 ? c : '#4d5a82';
  let torso = cP('M-12,-27.5 Q0,-30.5 12,-27.5 L14,-8 Q0,-4 -14,-8Z', of === 2 || of === 5 ? white : c), det = '';
  if (of === 1) det = cP('M-13,-29 Q0,-21 13,-29 Q11,-22 0,-20.5 Q-11,-22 -13,-29Z', dark) + cP('M-7,-14 h14 l2,6 h-18z', dark, '') + cL('M-3,-21 v5 M3,-21 v5', white, 1.4);
  if (of === 2) det = cP('M-8,-21 h16 v7 h5.5 v6.6 Q0,-4 -13.5,-7.4 v-6.6 h5.5z', c) + cL('M-7,-21 L-9,-28 M7,-21 L9,-28', dark, 3) + cE(-5.5, -19, 1.2, 1.2, '#ffd97a', '') + cE(5.5, -19, 1.2, 1.2, '#ffd97a', '');
  if (of === 3) { torso = cP('M-10,-27.5 Q0,-30.5 10,-27.5 L20,-7 Q0,0 -20,-7Z', c); det = cP('M-6,-28.5 Q0,-23 6,-28.5 L0,-26Z', white, `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`) + cL('M-17,-10 Q0,-4 17,-10', shade(c, .4), 1.8); }
  if (of === 4) det = cL('M-12.6,-21.5 Q0,-24 12.6,-21.5 M-13.4,-14.5 Q0,-17 13.4,-14.5', white, 3.2);
  if (of === 5) det = cP('M-5.5,-28.5 L0,-17 L5.5,-28.5 Q0,-30 -5.5,-28.5Z', c, `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`) + cL('M0,-17 V-6', INK, 1.5) + cL('M5,-14 h5 v4 h-5z', '#b9c4cf', 1.3) + cL('M7,-16 v3', '#3f8fc9', 1.6);
  return back + cP('M-10,-10 h20 v6 h-20z', legCol, '') + feet(of === 3 ? '#e5533f' : '#f6f1e6', 6.5, 6, 4.2) + arms + torso + det +
    mirror(cE(21, -42.5, 4, 4.6, skin)) + cE(0, -46, 21, 21, skin) + face(0, -42.5) + front + top +
    `<g class="back">${cE(0, -46.5, 22.5, 22.5, hair)}${top}${hs === 3 ? cE(19, -62, 3.6, 3.6, c) : ''}</g>`;
}

const MASCOTS = [
  human,
  // Marshmallow
  () => feet('#fff8ee', 9) + mirror(cE(24, -24, 5.5, 4.5, '#fff8ee')) +
    `<rect x="-23" y="-57" width="46" height="51" rx="14" fill="#fffaf2" ${CO}/>` +
    cP('M-21.5,-22 Q-21.5,-8 -9,-8 H9 Q21.5,-8 21.5,-22 Q10,-13 0,-14 Q-10,-13 -21.5,-22Z', '#f3e7d8', '') +
    cP('M-21.7,-44 Q-21.7,-55.7 -9,-55.7 H9 Q21.7,-55.7 21.7,-44 Q11,-38 0,-40.5 Q-11,-38 -21.7,-44Z', '#ecc084', '') +
    cE(-3, -50.5, 10, 3.2, '#c9894a', 'opacity=".75"') + cE(11, -47, 4, 1.8, '#c9894a', 'opacity=".55"') +
    `<rect x="-23" y="-57" width="46" height="51" rx="14" fill="none" ${CO}/>` + face(0, -27),
  // Hong Kong egg tart
  () => feet('#d99a4e', 10) + mirror(cE(28, -20, 5, 4.2, '#e8b062')) +
    cP('M-31,-40 L-22,-9 Q0,-2 22,-9 L31,-40Z', '#e8b062') +
    cL('M-23,-36 L-16,-8 M-12,-34 L-8,-6 M12,-34 L8,-6 M23,-36 L16,-8', '#c88838', 2) +
    blob([-28, -19, -9, 0, 9, 19, 28].map((x, i) => [x, -41 - (3 - Math.abs(i - 3)) * .4, 6.2]).concat([[0, -41, 9]]), '#f2c57c') +
    cE(0, -42, 30, 10.5, '#f2c57c', '') + cE(0, -42.5, 25.5, 8, '#ffd23f', `stroke="#d9951f" stroke-width="2"`) +
    cE(-9, -43.5, 5.5, 2.2, '#e39a2e', 'opacity=".75"') + cE(8, -40.5, 4, 1.6, '#e39a2e', 'opacity=".6"') + cL('M10,-46 q5,.5 8,3', '#fff6c2', 2) +
    face(0, -24),
  // Axolotl
  () => mirror(['M22,-44 L39,-58', 'M25,-38 L44,-39', 'M22,-31 L39,-22'].map(d => cL(d, INK, 11) + cL(d, '#f0719c', 6)).join('') +
      cL('M33,-57 l1,5 M38,-52 l-4,2 M38,-41 l-1,4 M33,-21 l0,-5', '#ffb3cc', 2)) +
    cP('M9,-8 C24,-4 36,-8 37,-20 C30,-14 22,-17 12,-20Z', '#f9a8c0') + feet('#fbb6cb', 8, 6, 4.2) +
    cE(0, -14, 14.5, 12, '#fbb6cb') + cE(0, -11, 8.5, 7.5, '#ffe3ec', '') + mirror(cE(15, -17, 5, 4, '#fbb6cb')) +
    cE(0, -38, 26.5, 19, '#fbb6cb') +
    face(0, -38, { gap: 12.5, blush: '#ff7fa8', mouth: cL('M-5.5,-33 q5.5,5 11,0', INK, 2), extra: cE(-4, -47, 1, 1, '#f0719c', '') + cE(2, -49, 1, 1, '#f0719c', '') + cE(6, -46, 1, 1, '#f0719c', '') }),
  // Shrimp tempura
  () => cP('M3,-58 C-3,-78 12,-84 15,-66Z', '#e5533f') + cP('M12,-59 C16,-82 34,-76 22,-57Z', '#ef6b4f') + cL('M8,-74 l2,10 M22,-72 l-4,10', '#ffb199', 1.6) +
    feet('#d99528', 8, 6, 4.2) +
    blob([[0, -15, 14], [-2, -27, 15.5], [1, -39, 15], [5, -50, 12], [9, -58, 7.5], [-15, -20, 6], [14, -22, 6.5], [-16, -34, 6], [16, -38, 6], [-9, -50, 6], [-12, -8, 5], [12, -9, 5], [-19, -27, 5], [19, -29, 5]], '#f4bb4c') +
    cL('M-8,-12 q3,-3 6,0 M6,-16 q3,-2 5,1 M-11,-44 q3,-2 5,1 M8,-47 q3,-2 5,1 M3,-56 q2,-2 4,0', '#d99528', 1.8) +
    cE(-13, -38, 1.6, 1.6, '#ffe59a', '') + cE(13, -14, 1.6, 1.6, '#ffe59a', '') + cE(-4, -52, 1.6, 1.6, '#ffe59a', '') +
    face(0, -31),
  // Chess piece (pawn)
  () => cE(0, -6, 24, 7.5, '#e6d7b8') + cP('M-21,-8 Q-21,-16 -13,-17 L13,-17 Q21,-16 21,-8 Q0,-2 -21,-8Z', '#f1e5cb') +
    cP('M-14,-16.5 C-6,-22 -8,-30 -9,-35 L9,-35 C8,-30 6,-22 14,-16.5Z', '#f7eeda') + cL('M-4,-31 q-1,8 -5,12', '#fffaf0', 2.5) +
    cE(0, -35.5, 15.5, 5.2, '#e6d7b8') + cE(0, -54, 19, 19, '#f7eeda') + cL('M-12,-63 q4,-6 10,-7', '#fffdf6', 3) +
    face(0, -51, { gap: 8.5 }),
  // Baby dinosaur
  () => cP('M9,-8 C24,-6 34,-6 40,-18 C31,-18 24,-22 12,-23Z', '#7cc98f') + cP('M22,-21 l4,-6 l3,6z M30,-19 l4,-5 l2,6z', '#f59a3c') +
    feet('#7cc98f', 8.5, 7, 4.6) + cE(0, -15, 15.5, 13, '#7cc98f') + cE(0, -12, 9.5, 9, '#fff3c9', '') + cL('M-6,-14 h12 M-5,-9 h10', '#ecd9a0', 1.5) +
    mirror(cE(15.5, -20, 5, 4, '#7cc98f')) + cE(0, -42, 22, 20.5, '#7cc98f') + mirror(cE(18, -52, 2, 1.4, '#5fb07a', '')) +
    face(0, -41, { gap: 10.5, extra: cE(-2.5, -46.5, .9, .9, '#3f8f5c', '') + cE(2.5, -46.5, .9, .9, '#3f8f5c', '') }) +
    cP('M-17.5,-55 L-12,-61 L-6,-55.5 L0,-62 L6,-55.5 L12,-61 L17.5,-55 C16,-74 -16,-74 -17.5,-55Z', '#fffaf0') + cL('M-8,-67 q4,-3 9,-3', '#e6dccb', 2),
  // Frog with a cowboy hat
  () => feet('#86c96a', 10, 8, 4.6) + cE(0, -14, 17, 13, '#86c96a') + cE(0, -11, 10.5, 8, '#e9f6bd', '') + mirror(cE(17, -17, 5, 4, '#86c96a')) +
    cP('M-13,-25 Q0,-19 13,-25 L3,-11 Q0,-9 -3,-11Z', '#e5533f') +
    blob([[0, -36, 17], [-12, -35, 14.5], [12, -35, 14.5], [-13, -47, 9], [13, -47, 9]], '#86c96a') +
    `<g class="face">${mirror(cE(13, -47, 6.3, 6.3, '#fffdf0', `stroke="${INK}" stroke-width="1.6"`))}` +
    `<g class="eo">${[-13, 13].map(x => cE(x, -46.5, 3, 4, INK, '') + cE(x + 1, -48, 1.2, 1.2, '#fff', '')).join('')}</g>` +
    `<g class="ec">${cL('M-16.5,-47 q3.5,3.5 7,0 M9.5,-47 q3.5,3.5 7,0', INK, 2)}</g>` +
    mirror(cE(20, -33, 4, 2.6, '#ff8a8a', 'opacity=".6"')) + cL('M-10,-33 Q0,-25 10,-33', INK, 2) + cE(-2, -38, .9, .9, '#4d8f3c', '') + cE(2, -38, .9, .9, '#4d8f3c', '') + `</g>` +
    cP('M-33,-58 Q-22,-51 0,-53.5 Q22,-51 33,-58 Q28,-66 14,-63 L-14,-63 Q-28,-66 -33,-58Z', '#b0703c') +
    cP('M-14,-60 C-17,-80 -6,-83 0,-76 C6,-83 17,-80 14,-60 Q0,-56 -14,-60Z', '#c07f45') + cL('M-14.2,-63.5 Q0,-59.5 14.2,-63.5', '#6b3d22', 4) +
    cP('M0,-67.5 l1.3,2.6 2.9,.4 -2.1,2 .5,2.9 -2.6,-1.4 -2.6,1.4 .5,-2.9 -2.1,-2 2.9,-.4z', '#ffd23f', `stroke="${INK}" stroke-width="1"`),
  // King Charles Cavalier (Blenheim)
  () => cP('M11,-12 C26,-14 34,-24 27,-36 C26,-27 21,-22 12,-21Z', '#b5592a') + feet('#fffaf2', 8, 6.5, 4.5) +
    cE(0, -14, 15.5, 13, '#fffaf2') + cP('M4,-26 Q14,-25 15,-15 Q9,-12 5,-18Z', '#b5592a', '') + cE(0, -14, 15.5, 13, 'none') +
    cE(0, -42, 20.5, 20, '#fffaf2') +
    mirror(cP('M3,-61.6 C14,-63 20.5,-53 20,-40 C14,-33 6,-36 4.5,-44 C3.5,-50 2.5,-56 3,-61.6Z', '#b5592a', '')) + cE(0, -42, 20.5, 20, 'none') +
    mirror(cP('M16,-58 C30,-57 34,-38 29,-23 C27,-17 19,-19 18,-26 C19,-30 15,-33 17,-40 C14,-46 14,-53 16,-58Z', '#9c4a22') + cL('M24,-44 q2,6 0,12 M28,-36 q1,5 -1,9', '#7d3919', 1.5)) +
    cE(0, -34, 8.5, 6.5, '#fffaf2', '') +
    face(0, -43, { gap: 9, blush: false, mouth: cE(0, -37, 3.3, 2.5, INK, '') + cL('M0,-34.5 v2 M-4.5,-31.5 q2.2,2.6 4.5,-1 q2.2,3.6 4.5,1', INK, 1.7) + cP('M-2,-30.2 q2,4.5 4,0z', '#f08fa0', `stroke="${INK}" stroke-width="1.2"`) }),
  // Brown tabby cat
  () => cL('M11,-8 C30,-6 36,-24 26,-38', INK, 11) + cL('M11,-8 C30,-6 36,-24 26,-38', '#a9774a', 6) + cL('M26,-12 l4,-3 M31,-21 l5,-1 M28,-31 l5,-2', '#6b4526', 2.4) +
    feet('#a9774a', 8, 6.5, 4.5) + cE(0, -14, 15.5, 13, '#a9774a') + cE(0, -11.5, 7.5, 8.5, '#f3e0c2', '') +
    cL('M-14,-18 h5 M-15,-12 h5 M14,-18 h-5 M15,-12 h-5', '#6b4526', 2.2) +
    mirror(cP('M19.5,-50 L18,-71 L5,-60Z', '#a9774a') + cP('M17,-54 L16.5,-65 L9.5,-59Z', '#f0a8a8', '')) +
    cE(0, -42, 22.5, 19.5, '#a9774a') + cL('M0,-61 v6 M-6,-60 l1.4,5.5 M6,-60 l-1.4,5.5 M-22,-43 h6 M-21,-37.5 h5 M22,-43 h-6 M21,-37.5 h-5', '#6b4526', 2.4) +
    cE(0, -35, 9.5, 6.5, '#f3e0c2', '') +
    face(0, -44, { gap: 9.5, mouth: cP('M-2.2,-38.6 h4.4 l-2.2,2.6z', '#f08fa0', `stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`) + cL('M-4.5,-33 q2.2,2.6 4.5,-1.4 q2.2,4 4.5,1.4', INK, 1.7) + cL('M-13,-35 l-9,-1.5 M-13,-32.5 l-8,2 M13,-35 l9,-1.5 M13,-32.5 l8,2', '#fff5e0', 1.3) })
];

function charSVG(look, cls = '') {
  const i = look.character || 0;
  return `<svg class="chr ${cls}" viewBox="-48 -90 96 100" width="96" height="100" aria-hidden="true">` +
    `<ellipse class="shadow" cx="0" cy="0" rx="19" ry="5" fill="#2a1c2a" opacity=".28"/><g class="bob">${MASCOTS[i](look)}</g></svg>`;
}
