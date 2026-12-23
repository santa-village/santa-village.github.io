/* 산타마을의 사라진 선물 — 마을 배치와 소품 일러스트 */
(function () {
  'use strict';
  var V = window.VCore, P = V.P, f = V.f, pt = V.pt, S = V.S, F = V.F, dark = V.dark, light = V.light, rng = V.rng, lerp = V.lerp;
  var TW = V.TW, TH = V.TH, HZ = V.HZ;

  function pp(a, fill, extra) { return '<polygon points="' + a.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function ln(a, b, stroke, w, extra) { return '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + stroke + '" stroke-width="' + w + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function at(p, inner, sc) { return '<g transform="translate(' + pt(p) + ')' + (sc && sc !== 1 ? ' scale(' + sc + ')' : '') + '">' + inner + '</g>'; }
  /* 벽면 좌표계(가로 u, 세로 v)로 그리기: k='L'은 +y를 보는 면, 'R'은 +x를 보는 면 */
  function face(k, origin) { return '<g transform="matrix(' + [TW / 2, (k === 'L' ? 1 : -1) * TH / 2, 0, HZ, f(origin[0]), f(origin[1])].join(' ') + ')">'; }

  /* ---------- 선물상자 ---------- */
  var PAL = [
    { b: '#E5484D', r: '#FFD76A' }, { b: '#2FA66B', r: '#FF6B6B' }, { b: '#4C7DF0', r: '#FFFFFF' },
    { b: '#8B5CF6', r: '#FFD76A' }, { b: '#F06BA8', r: '#FFFFFF' }, { b: '#F2B33D', r: '#E5484D' },
    { b: '#25B5C4', r: '#FFE58A' }, { b: '#F2F5FF', r: '#E5484D' }
  ];
  var PAL_TAKEN = { b: '#8690BB', r: '#B9C2E2' };
  /* 숨김 정도: 0 쉬움(잘 보임) · 1 보통(일부 가려짐) · 2 어려움(대부분 가려짐). 상품 배정과는 무관합니다. */
  var LV_SCALE = [.88, .74, .62];

  function giftArt(c, opened, noShadow) {
    var a = 20, q = a / 2, hb = 22, lh = 8, la = 22.5, lq = la / 2;
    var L = c.b, R = dark(c.b, .32), T = light(c.b, .2), rb = c.r, rbd = dark(c.r, .28);
    var s = noShadow ? '' : '<ellipse cx="6" cy="4" rx="27" ry="10" fill="#16205A" opacity=".32"/>';
    s += pp([[-a, 0], [0, q], [0, q - hb], [-a, -hb]], L) + pp([[0, q], [a, 0], [a, -hb], [0, q - hb]], R);
    s += pp([[-a * .62, q * .38], [-a * .38, q * .62], [-a * .38, q * .62 - hb], [-a * .62, q * .38 - hb]], rb);
    s += pp([[a * .38, q * .62], [a * .62, q * .38], [a * .62, q * .38 - hb], [a * .38, q * .62 - hb]], rbd);
    if (opened) {
      s += pp([[0, -hb - q], [a, -hb], [0, -hb + q], [-a, -hb]], '#3B4478');
      s += '<g transform="translate(24,-3) rotate(16)">' + pp([[-la, 0], [0, lq], [0, lq - lh], [-la, -lh]], light(L, .08)) + pp([[0, lq], [la, 0], [la, -lh], [0, lq - lh]], R) + pp([[0, -lh - lq], [la, -lh], [0, -lh + lq], [-la, -lh]], T) + '</g>';
      return s;
    }
    var y0 = -hb + 1, ty = y0 - lh;
    s += pp([[-la, y0], [0, y0 + lq], [0, y0 + lq - lh], [-la, y0 - lh]], light(L, .1)) + pp([[0, y0 + lq], [la, y0], [la, y0 - lh], [0, y0 + lq - lh]], light(R, .06));
    s += pp([[0, ty - lq], [la, ty], [0, ty + lq], [-la, ty]], T);
    s += pp([[-la * .62, y0 + lq * .38], [-la * .38, y0 + lq * .62], [-la * .38, y0 + lq * .62 - lh], [-la * .62, y0 + lq * .38 - lh]], rb);
    s += pp([[la * .38, y0 + lq * .62], [la * .62, y0 + lq * .38], [la * .62, y0 + lq * .38 - lh], [la * .38, y0 + lq * .62 - lh]], rbd);
    s += pp([[-la * .62, ty + lq * .38], [-la * .38, ty + lq * .62], [la * .62, ty - lq * .38], [la * .38, ty - lq * .62]], rb);
    s += pp([[la * .38, ty + lq * .62], [la * .62, ty + lq * .38], [-la * .38, ty - lq * .62], [-la * .62, ty - lq * .38]], light(rb, .12));
    s += '<path d="M0,' + ty + ' C-5,' + (ty - 17) + ' -23,' + (ty - 17) + ' -17,' + (ty - 6) + ' C-14,' + (ty - 1) + ' -5,' + (ty - 1) + ' 0,' + ty + ' Z" fill="' + rb + '"/>';
    s += '<path d="M0,' + ty + ' C5,' + (ty - 17) + ' 23,' + (ty - 17) + ' 17,' + (ty - 6) + ' C14,' + (ty - 1) + ' 5,' + (ty - 1) + ' 0,' + ty + ' Z" fill="' + rbd + '"/>';
    s += '<path d="M0,' + ty + ' l-9,9 l5,1 Z M0,' + ty + ' l9,9 l-5,1 Z" fill="' + rbd + '"/>';
    s += '<ellipse cx="0" cy="' + (ty - 1) + '" rx="4.6" ry="3.6" fill="' + light(rb, .25) + '"/>';
    s += '<path d="M-17,' + (-hb + 5) + ' l0,' + (hb - 9) + '" stroke="#FFFFFF" stroke-width="2" opacity=".28" stroke-linecap="round"/>';
    return s;
  }

  /* 선물 한 개. (ax, ay)는 마을 전체 좌표, o.local은 다른 그림 안에 넣을 때의 상대 좌표.
     o.clip: 보이는 영역 제한, o.over: 선물 위에 덧그릴 그림(창살·눈 등), o.hx/hy: 터치 영역 중심 */
  var giftIndex = 0;
  function giftSvg(id, ax, ay, o) {
    o = o || {};
    var i = giftIndex++, lv = o.lv || 0, sc = o.s || LV_SCALE[lv], pal = i % PAL.length;
    var hx = o.hx || 0, hy = o.hy == null ? -18 * sc : o.hy, loc = o.local || [ax, ay];
    S.gifts.push({ id: id, x: ax + hx, y: ay + hy, pal: pal, level: lv });
    return '<g class="gift lv' + lv + '" data-id="' + id + '" data-pal="' + pal + '"' + (o.ns ? ' data-ns="1"' : '') + ' transform="translate(' + f(loc[0]) + ',' + f(loc[1]) + ')">' +
      (o.clip ? '<clipPath id="gc-' + id + '">' + o.clip + '</clipPath>' : '') +
      '<g class="gift-art"' + (o.clip ? ' clip-path="url(#gc-' + id + ')"' : '') + '><g class="gift-in" transform="scale(' + sc + ')">' + giftArt(PAL[pal], false, o.ns) + '</g></g>' + (o.over || '') +
      '<circle class="gift-hit" cx="' + f(hx) + '" cy="' + f(hy) + '" r="31" fill="#fff" fill-opacity="0"/></g>';
  }
  function gift(id, x, y, o) { var p = P(x, y); V.add(x - .2, y - .2, x + .2, y + .2, giftSvg(id, p[0], p[1], o)); }

  /* ---------- 나무 ---------- */
  function tierD(w, top, bot) {
    var d = 'M0,' + top + ' C' + f(w * .22) + ',' + f(top + (bot - top) * .5) + ' ' + f(w * .78) + ',' + f(bot - 12) + ' ' + w + ',' + bot, n = 4, st = 2 * w / n;
    for (var i = 0; i < n; i++) d += ' Q' + f(w - st * (i + .5)) + ',' + f(bot + 10) + ' ' + f(w - st * (i + 1)) + ',' + f(bot - (i === n - 1 ? 0 : 3));
    return d + ' C' + f(-w * .78) + ',' + f(bot - 12) + ' ' + f(-w * .22) + ',' + f(top + (bot - top) * .5) + ' 0,' + top + ' Z';
  }
  function tierSnowD(w, top, bot, k) {
    var m = top + (bot - top) * (k || .5), ws = w * .68;
    return 'M0,' + (top - 2) + ' C' + f(ws * .3) + ',' + f(top + (m - top) * .45) + ' ' + f(ws * .82) + ',' + f(m - 9) + ' ' + f(ws) + ',' + f(m) +
      ' Q' + f(ws * .66) + ',' + f(m + 9) + ' ' + f(ws * .33) + ',' + f(m - 1) + ' Q0,' + f(m + 10) + ' ' + f(-ws * .33) + ',' + f(m - 1) + ' Q' + f(-ws * .66) + ',' + f(m + 9) + ' ' + f(-ws) + ',' + f(m) +
      ' C' + f(-ws * .82) + ',' + f(m - 9) + ' ' + f(-ws * .3) + ',' + f(top + (m - top) * .45) + ' 0,' + (top - 2) + ' Z';
  }
  var TREE = {
    A: { g: 'gPineA', t: [[39, -62, -13], [32, -89, -42], [24, -113, -69], [16, -136, -95]], k: .5 },
    B: { g: 'gPineB', t: [[39, -62, -13], [32, -89, -42], [24, -113, -69], [16, -136, -95]], k: .5 },
    C: { g: 'gPineC', t: [[39, -62, -13], [32, -89, -42], [24, -113, -69], [16, -136, -95]], k: .5 },
    F: { g: 'gPineB', t: [[27, -56, -14], [23, -82, -40], [19, -106, -64], [15, -129, -88], [11, -150, -110], [7, -168, -131]], k: .36, trunk: 26 },   // 키 큰 전나무
    S: { g: 'gPineA', t: [[46, -60, -12], [37, -92, -42], [26, -120, -72]], k: .78 },                                                            // 눈을 듬뿍 인 나무
    Y: { g: 'gPineC', t: [[30, -48, -10], [22, -70, -34], [13, -90, -56]], k: .46 }                                                              // 어린 나무
  };
  function pine(type) {
    var T = TREE[type] || TREE.A, th = T.trunk || 24, n = T.t.length;
    var s = '<ellipse cx="9" cy="3" rx="' + f(T.t[0][0] * .92) + '" ry="12" fill="#16205A" opacity=".26"/>';
    s += '<rect x="-5" y="' + (2 - th) + '" width="10" height="' + th + '" rx="2" fill="#4A3327"/><rect x="0" y="' + (2 - th) + '" width="5" height="' + th + '" fill="#2E1F1B"/>';
    T.t.forEach(function (t, i) {
      s += '<path d="' + tierD(t[0], t[1], t[2]) + '" fill="url(#' + T.g + ')"/>';
      s += '<path d="' + tierSnowD(t[0], t[1], t[2], i === n - 1 ? Math.min(.9, T.k + .14) : T.k) + '" fill="url(#gTSnow)"/>';
    });
    return s;
  }
  /* 잎이 진 나무: 가지 위에 눈, 작은 새 한 마리 */
  function bareTree(bird) {
    var br = [['M0,2 C-2,-22 2,-42 0,-60', 8.5], ['M0,-38 C-10,-54 -24,-60 -35,-80', 5.2], ['M0,-50 C10,-64 22,-72 31,-94', 5.2], ['M0,-58 C-2,-78 -8,-92 -5,-116', 4.4],
      ['M-21,-63 C-29,-66 -37,-64 -46,-69', 3], ['M19,-71 C27,-71 35,-67 44,-72', 3], ['M-4,-90 C-12,-97 -16,-105 -23,-112', 2.8], ['M23,-82 C23,-94 19,-103 21,-114', 2.8], ['M-30,-73 C-32,-82 -30,-90 -34,-98', 2.4]];
    var s = '<ellipse cx="8" cy="3" rx="30" ry="10" fill="#16205A" opacity=".24"/>', a = '', b = '';
    br.forEach(function (x) { a += '<path d="' + x[0] + '" fill="none" stroke="#4A3327" stroke-width="' + x[1] + '" stroke-linecap="round"/>'; });
    br.forEach(function (x, i) { if (i) b += '<path d="' + x[0] + '" fill="none" stroke="#FFFFFF" stroke-width="' + f(x[1] * .56) + '" stroke-linecap="round" stroke-dasharray="' + (9 + i * 2) + ' ' + (5 + i) + '" transform="translate(-.6,-' + f(x[1] * .34) + ')"/>'; });
    s += a + '<path d="M2,2 C0,-22 4,-42 2,-58" fill="none" stroke="#2E1F1B" stroke-width="3" stroke-linecap="round" opacity=".6"/>' + b;
    s += '<ellipse cx="0" cy="1" rx="14" ry="5" fill="#F4F8FF"/>';
    if (bird) s += '<g transform="translate(33,-98)"><ellipse cx="0" cy="0" rx="6.5" ry="5" fill="#E5484D"/><circle cx="5" cy="-3.6" r="3.8" fill="#E5484D"/><path d="M8,-4 l5,1.4 l-5,1.6 Z" fill="#F2B33D"/><path d="M-6,0 l-7,-3 l1,6 Z" fill="#B5343C"/><circle cx="6" cy="-4.4" r=".9" fill="#1C1B2E"/><path d="M3,-7 l1,-4 l2,3.4 Z" fill="#E5484D"/></g>';
    return s;
  }
  function bush(berries) {
    var s = '<ellipse cx="5" cy="3" rx="28" ry="8" fill="#16205A" opacity=".24"/>';
    [[-13, -10, 13], [5, -14, 16], [19, -8, 11]].forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="url(#gPineC)"/>'; });
    s += '<path d="M-25,-13 Q-13,-29 -2,-20 Q6,-36 20,-22 Q28,-22 30,-12 Q22,-17 16,-13 Q6,-22 -4,-13 Q-14,-19 -25,-13 Z" fill="url(#gTSnow)"/>';
    if (berries) [[-12, -6], [-4, -3], [10, -5], [18, -2], [2, -10]].forEach(function (c) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.4" fill="#FF5B5B"/>'; });
    return s;
  }
  /* 문 앞의 작은 장식 트리 */
  function miniTree(px, py, seed) {
    var s = '<ellipse cx="4" cy="3" rx="16" ry="6" fill="#16205A" opacity=".28"/><path d="M-9,-12 h18 l-3,14 h-12 Z" fill="#B5433F"/><path d="M0,-12 h9 l-3,14 h-6 Z" fill="#8A2F33"/><rect x="-10" y="-14" width="20" height="4" rx="2" fill="#F4F8FF"/>';
    [[17, -34, -11], [13, -50, -27], [8, -64, -43]].forEach(function (t) { s += '<path d="' + tierD(t[0], t[1], t[2]) + '" fill="url(#gPineC)"/>'; });
    [[-9, -19, 0], [6, -23, 1], [-4, -34, 2], [5, -39, 3], [0, -51, 4]].forEach(function (b) {
      var c = V.BULBS[(b[2] + (seed || 0)) % 5];
      s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.8" fill="' + c + '"/>';
      S.lights.push({ x: px + b[0], y: py + b[1], c: c, ph: (seed || 0) + b[2] * 1.9 });
    });
    s += '<path d="M0,-73 l2.2,5 l5.4,.6 l-4,3.6 l1.2,5.2 l-4.8,-2.8 l-4.8,2.8 l1.2,-5.200 l-4,-3.600 l5.400,-.6 Z" fill="url(#gGold)"/>';
    return s;
  }

  function bigTree(x, y, hidden) {
    var p = P(x, y), s = '', k = 0;
    S.pools.push([x, y, 3.3, .75]);
    s += '<ellipse cx="14" cy="6" rx="112" ry="38" fill="#16205A" opacity=".3"/>';
    s += '<path d="M-34,-40 L34,-40 L28,2 Q0,12 -28,2 Z" fill="#8A5A3A"/><path d="M0,-40 L34,-40 L28,2 Q14,8 0,9 Z" fill="#6B432C"/>';
    s += '<rect x="-34" y="-30" width="68" height="6" fill="#F2B544" opacity=".9"/><ellipse cx="0" cy="-41" rx="36" ry="8" fill="#F4F8FF"/>';
    s += '<rect x="-10" y="-66" width="20" height="30" fill="#4A3327"/>';
    var T = [[118, -158, -52], [100, -212, -116], [83, -262, -170], [65, -306, -220], [47, -346, -266], [29, -380, -310]];
    T.forEach(function (t, i) {
      s += '<path d="' + tierD(t[0], t[1], t[2]) + '" fill="url(#gPineC)"/>';
      s += '<path d="' + tierD(t[0], t[1], t[2]) + '" fill="#0E2A3C" opacity=".12" transform="translate(0,6)"/>';
      s += '<path d="' + tierSnowD(t[0], t[1], t[2], .42) + '" fill="url(#gTSnow)"/>';
      var w = t[0] * .84, by = t[2] - 14, A = [-w, by - 16], B = [w, by - 20], C = [0, by + 14];
      s += '<path d="M' + A + ' Q' + C + ' ' + B + '" fill="none" stroke="#FFE08A" stroke-width="2" opacity=".75"/>';
      var n = i < 2 ? 7 : (i < 4 ? 5 : 3);
      for (var j = 0; j < n; j++) {
        var tt = (j + .5) / n, bx = (1 - tt) * (1 - tt) * A[0] + 2 * (1 - tt) * tt * C[0] + tt * tt * B[0], byy = (1 - tt) * (1 - tt) * A[1] + 2 * (1 - tt) * tt * C[1] + tt * tt * B[1];
        var c = V.BULBS[k % 5];
        s += '<circle cx="' + f(bx) + '" cy="' + f(byy + 3) + '" r="4.6" fill="' + c + '"/><circle cx="' + f(bx - 1.3) + '" cy="' + f(byy + 1.6) + '" r="1.4" fill="#fff" opacity=".9"/>';
        S.lights.push({ x: p[0] + bx, y: p[1] + byy + 3, c: c, ph: k * 2.1, big: 1 });
        k++;
      }
      // 가지 사이에 걸린 선물(다음 층의 가지와 눈이 윗부분을 가림)
      if (hidden && i === 1) s += giftSvg(hidden, p[0] - 47, p[1] - 154, { lv: 2, s: .6, local: [-47, -154], ns: 1, hy: -8, over: '<path d="M0,-34 v-9" stroke="#FFE08A" stroke-width="1.6"/>' });
    });
    [[-58, -92, '#E5484D'], [44, -104, '#FFD34D'], [-30, -146, '#5BB8FF'], [52, -160, '#E5484D'], [-48, -200, '#FFD34D'], [22, -208, '#F06BA8'], [-20, -252, '#E5484D'], [30, -262, '#5BB8FF'], [-8, -300, '#FFD34D'], [12, -336, '#E5484D']].forEach(function (o) {
      s += '<circle cx="' + o[0] + '" cy="' + o[1] + '" r="7.5" fill="' + o[2] + '"/><circle cx="' + (o[0] - 2.4) + '" cy="' + (o[1] - 2.6) + '" r="2.3" fill="#fff" opacity=".8"/><rect x="' + (o[0] - 1.6) + '" y="' + (o[1] - 10.5) + '" width="3.2" height="3.6" rx="1" fill="#F2B544"/>';
    });
    var st = '', R = 23, r = 10;
    for (var a = 0; a < 10; a++) { var rr = a % 2 ? r : R, an = -Math.PI / 2 + a * Math.PI / 5; st += f(Math.cos(an) * rr) + ',' + f(-402 + Math.sin(an) * rr) + ' '; }
    s += '<circle cx="0" cy="-402" r="62" fill="url(#gHalo)"/><polygon points="' + st + '" fill="url(#gGold)" stroke="#FFF6C9" stroke-width="2.5" stroke-linejoin="round"/>';
    S.glows.push({ x: p[0], y: p[1] - 402, r: 90, c: '#FFE08A', star: 1 });
    V.add(x - .55, y - .55, x + .55, y + .55, at(p, s));
  }

  /* ---------- 캐릭터·소품 ---------- */
  function snowman(kind) {
    var s = '<ellipse cx="9" cy="4" rx="36" ry="12" fill="#16205A" opacity=".28"/>';
    s += '<circle cx="0" cy="-24" r="26" fill="url(#gBall)"/><circle cx="0" cy="-59" r="19" fill="url(#gBall)"/><circle cx="0" cy="-87" r="15" fill="url(#gBall)"/>';
    s += '<path d="M-17,-64 l-25,-15 m9,5 l-3,-10 m-3,7 l-10,1" fill="none" stroke="#5A3B2A" stroke-width="3.2" stroke-linecap="round"/>';
    s += '<path d="M17,-64 l25,-13 m-9,5 l4,-10 m2,7 l10,2" fill="none" stroke="#5A3B2A" stroke-width="3.2" stroke-linecap="round"/>';
    s += '<circle cx="0" cy="-64" r="2.4" fill="#252C58"/><circle cx="0" cy="-54" r="2.4" fill="#252C58"/><circle cx="0" cy="-32" r="2.6" fill="#252C58"/><circle cx="0" cy="-20" r="2.6" fill="#252C58"/>';
    var sc = kind === 2 ? '#3F9A8F' : '#E5484D';
    s += '<path d="M-14,-78 Q0,-68 14,-78 L15,-71 Q0,-60 -15,-71 Z" fill="' + sc + '"/>';
    s += '<path d="M5,-71 l11,1 l3,22 l-10,2 Z" fill="' + dark(sc, .15) + '"/><path d="M8,-52 l10,-2 M7,-59 l10,-1" stroke="#fff" stroke-width="2" opacity=".8"/>';
    s += '<circle cx="-5.5" cy="-91" r="2.2" fill="#1C1B2E"/><circle cx="5.5" cy="-91" r="2.2" fill="#1C1B2E"/>';
    s += '<path d="M-6,-82 q6,5 12,0" fill="none" stroke="#1C1B2E" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".1 3.2"/>';
    s += '<path d="M0,-88 L18,-84.5 L0,-82.5 Z" fill="#FF8A3D"/>';
    s += '<circle cx="-9" cy="-85" r="3.2" fill="#FF9D9D" opacity=".55"/><circle cx="9" cy="-85" r="3.2" fill="#FF9D9D" opacity=".55"/>';
    if (kind === 2) {
      s += '<path d="M-14,-96 Q-12,-120 0,-121 Q12,-120 14,-96 Z" fill="#3F9A8F"/><rect x="-15.5" y="-100" width="31" height="7" rx="3.5" fill="#F4F8FF"/><circle cx="0" cy="-123" r="6" fill="#F4F8FF"/>';
    } else {
      s += '<rect x="-11" y="-120" width="22" height="20" rx="2" fill="#252C58"/><rect x="-17" y="-102" width="34" height="5" rx="2.5" fill="#252C58"/><rect x="-11" y="-108" width="22" height="5" fill="#E5484D"/><ellipse cx="0" cy="-120" rx="11" ry="3.5" fill="#F4F8FF"/>';
    }
    return s;
  }

  function rudolph(px, py) {
    var s = '<ellipse cx="6" cy="5" rx="50" ry="14" fill="#16205A" opacity=".28"/>';
    s += '<rect x="-23" y="-30" width="8" height="30" rx="3" fill="#8A5636"/><rect x="13" y="-30" width="8" height="30" rx="3" fill="#8A5636"/><rect x="-23" y="-5" width="8" height="7" rx="2" fill="#33241F"/><rect x="13" y="-5" width="8" height="7" rx="2" fill="#33241F"/>';
    s += '<ellipse cx="-39" cy="-52" rx="7" ry="5.5" fill="#F3E6D0"/>';
    s += '<ellipse cx="-5" cy="-45" rx="35" ry="21" fill="#B97A4A"/><ellipse cx="-3" cy="-35" rx="25" ry="10" fill="#E9CCA6" opacity=".9"/>';
    s += '<circle cx="-20" cy="-57" r="2.6" fill="#F3E6D0" opacity=".75"/><circle cx="-10" cy="-61" r="2.2" fill="#F3E6D0" opacity=".75"/><circle cx="-26" cy="-50" r="2" fill="#F3E6D0" opacity=".75"/>';
    s += '<rect x="-14" y="-28" width="9" height="30" rx="3" fill="#A96C40"/><rect x="21" y="-28" width="9" height="30" rx="3" fill="#A96C40"/><rect x="-14" y="-3" width="9" height="7" rx="2" fill="#33241F"/><rect x="21" y="-3" width="9" height="7" rx="2" fill="#33241F"/>';
    s += '<path d="M12,-58 Q20,-76 27,-88 L46,-76 Q36,-58 27,-38 Z" fill="#B97A4A"/>';
    s += '<path d="M16,-64 Q28,-57 40,-68 L42,-61 Q29,-49 15,-57 Z" fill="#E5484D"/><circle cx="29" cy="-51" r="5" fill="#FFD34D"/><circle cx="29" cy="-49.5" r="1.3" fill="#8A5A1E"/>';
    s += '<path d="M33,-106 q-4,-16 -13,-22 m7,9 q-9,-1 -13,-10 m17,6 q2,-8 -2,-14" fill="none" stroke="#8C6C4C" stroke-width="3.8" stroke-linecap="round"/>';
    s += '<path d="M46,-107 q2,-16 13,-22 m-8,9 q9,-2 13,-10 m-16,5 q-1,-8 3,-13" fill="none" stroke="#A07E5C" stroke-width="3.8" stroke-linecap="round"/>';
    s += '<path d="M29,-101 q-13,-8 -15,3 q7,6 17,4 Z" fill="#A96C40"/><path d="M27,-99.5 q-8,-4 -9,2 q4,3 10,2 Z" fill="#F2A7A0"/>';
    s += '<ellipse cx="41" cy="-92" rx="18" ry="15.5" fill="#C0834F"/><ellipse cx="55" cy="-86" rx="12.5" ry="10" fill="#E9CCA6"/>';
    s += '<ellipse cx="45" cy="-94" rx="3.2" ry="4.2" fill="#1C1B2E"/><circle cx="46" cy="-95.5" r="1.2" fill="#fff"/>';
    s += '<circle cx="38" cy="-84" r="4.2" fill="#FF9D9D" opacity=".6"/><path d="M53,-80 q5,3.5 9,0" fill="none" stroke="#7A4A2B" stroke-width="1.6" stroke-linecap="round"/>';
    s += '<circle cx="66" cy="-88" r="17" fill="url(#gNose)"/><circle cx="66" cy="-88" r="6.8" fill="#FF3B3B"/><circle cx="64" cy="-90.5" r="2" fill="#fff" opacity=".85"/>';
    S.glows.push({ x: px + 66, y: py - 88, r: 30, c: '#FF5A5A' });
    return s;
  }

  function lamp(x, y) {
    var p = P(x, y);
    S.pools.push([x, y, 2.3, .95]);
    S.glows.push({ x: p[0], y: p[1] - 114, r: 58, c: '#FFD27A' });
    var s = '<ellipse cx="4" cy="2" rx="14" ry="5" fill="#16205A" opacity=".32"/>';
    s += '<path d="M-8,1 L-5.5,-11 L5.5,-11 L8,1 Z" fill="#232A58"/><rect x="-2.8" y="-100" width="5.6" height="90" fill="#2C3468"/><rect x="-2.8" y="-100" width="1.8" height="90" fill="#4C5899"/>';
    s += '<rect x="-5.5" y="-62" width="11" height="4.5" rx="2" fill="#232A58"/>';
    s += '<path d="M-1,-76 l-9,-5 v10 Z M1,-76 l9,-5 v10 Z" fill="#E5484D"/><circle cx="0" cy="-76" r="2.6" fill="#FFD34D"/>';
    s += '<circle cx="0" cy="-114" r="54" fill="url(#gHalo)"/>';
    s += '<rect x="-10.5" y="-103" width="21" height="3.5" rx="1.5" fill="#232A58"/>';
    s += '<path d="M-9,-103 L-11.5,-126 L11.5,-126 L9,-103 Z" fill="url(#gWin)" stroke="#232A58" stroke-width="1.8" stroke-linejoin="round"/><path d="M0,-103 V-126" stroke="#232A58" stroke-width="1.4"/>';
    s += '<path d="M-15,-126 L0,-139 L15,-126 Z" fill="#232A58"/><path d="M-16,-126.5 Q-7,-144 0,-141 Q7,-144 16,-126.5 Q0,-133 -16,-126.5 Z" fill="#FFFFFF"/><circle cx="0" cy="-143" r="2.4" fill="#232A58"/>';
    V.add(x - .15, y - .15, x + .15, y + .15, at(p, s));
  }

  /* 썰매: 선물은 자루 사이에 깊숙이 놓여 윗부분만 보임 */
  function sleigh(giftId, px, py) {
    var s = '<ellipse cx="6" cy="5" rx="72" ry="17" fill="#16205A" opacity=".3"/>';
    s += '<path d="M-62,-4 H46 Q66,-4 66,-24 Q66,-34 56,-33" fill="none" stroke="#F2B544" stroke-width="5" stroke-linecap="round"/>';
    s += '<path d="M-38,-4 V-20 M22,-4 V-20" stroke="#D9982E" stroke-width="4"/>';
    s += '<path d="M-36,-56 Q-50,-90 -24,-98 Q-14,-108 -4,-98 Q20,-92 12,-56 Z" fill="#8F6240"/><path d="M-12,-98 Q10,-92 6,-58 L12,-56 Q20,-92 -4,-98 Z" fill="#6F4A30"/>';
    s += '<ellipse cx="-14" cy="-100" rx="10" ry="5" fill="#B98A5E"/><rect x="-28" y="-80" width="12" height="10" rx="2" fill="#D9A86A" transform="rotate(-10 -22 -75)"/>';
    if (giftId) s += giftSvg(giftId, px + 31, py - 45, { lv: 1, local: [31, -45], ns: 1, hy: -24 });
    s += '<path d="M-62,-20 L48,-20 Q64,-24 64,-50 Q52,-47 44,-58 L-30,-58 Q-42,-60 -48,-76 Q-66,-66 -62,-20 Z" fill="#C63D3F"/>';
    s += '<path d="M-62,-20 L48,-20 Q64,-24 64,-50 L58,-49 Q56,-30 44,-27 L-58,-27 Z" fill="#9E2E36"/>';
    s += '<path d="M-62,-20 L48,-20 Q64,-24 64,-50 Q52,-47 44,-58 L-30,-58 Q-42,-60 -48,-76" fill="none" stroke="#FFD76A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M-20,-38 q8,-10 16,0 q-8,8 -12,2" fill="none" stroke="#FFD76A" stroke-width="2.5" stroke-linecap="round"/>';
    s += '<path d="M-48,-77 Q-40,-66 -30,-60 L44,-60 Q50,-52 62,-51" fill="none" stroke="#F4F8FF" stroke-width="5" stroke-linecap="round"/>';
    return s;
  }

  function well() {
    var s = '<ellipse cx="6" cy="4" rx="38" ry="14" fill="#16205A" opacity=".3"/>';
    s += '<path d="M-27,-32 V-6 A27,12 0 0 0 27,-6 V-32 Z" fill="#8792C4"/><path d="M0,-20 V6 A27,12 0 0 0 27,-6 V-32 Z" fill="#6772AA"/>';
    s += '<path d="M-27,-18 A27,12 0 0 0 27,-18 M-14,-24 v9 M4,-21 v10 M18,-25 v9 M-6,-10 v10 M12,-9 v9" fill="none" stroke="#4E5890" stroke-width="1.5" opacity=".7"/>';
    s += '<ellipse cx="0" cy="-32" rx="27" ry="12" fill="#C3CCE9"/><ellipse cx="0" cy="-32" rx="19.5" ry="8.3" fill="#1B2258"/><path d="M-9,-31 q9,4 18,0" stroke="#6FA9F0" stroke-width="1.5" fill="none" opacity=".7"/>';
    s += '<rect x="-25" y="-92" width="5.5" height="62" fill="#5A3B2A"/><rect x="19.5" y="-92" width="5.5" height="62" fill="#44291F"/><rect x="-24" y="-80" width="48" height="4.5" rx="2" fill="#6B4630"/>';
    s += '<path d="M0,-78 V-56" stroke="#D9C7A6" stroke-width="1.6"/><path d="M-6,-56 h12 l-2,10 h-8 Z" fill="#8F6240"/>';
    s += '<path d="M-38,-86 L0,-114 L38,-86 Z" fill="#9C4F4A"/><path d="M0,-114 L38,-86 L0,-86 Z" fill="#7A3A3C"/>';
    s += '<path d="M-40,-85 Q-22,-108 0,-118 Q22,-108 40,-85 Q30,-92 20,-88 Q10,-96 0,-92 Q-10,-98 -20,-89 Q-30,-93 -40,-85 Z" fill="#FFFFFF"/>';
    return s;
  }

  function bench(giftId, px, py) {
    var s = '<ellipse cx="6" cy="5" rx="46" ry="12" fill="#16205A" opacity=".28"/>';
    s += '<rect x="-34" y="-16" width="5" height="17" fill="#44291F"/><rect x="28" y="-20" width="5" height="19" fill="#44291F"/><rect x="-20" y="-8" width="5" height="14" fill="#5A3B2A"/><rect x="40" y="-12" width="5" height="15" fill="#5A3B2A"/>';
    s += '<path d="M-38,-40 L30,-48 L30,-26 L-38,-18 Z" fill="#9C6A45"/><path d="M-38,-33 L30,-41 M-38,-26 L30,-34" stroke="#6B432C" stroke-width="1.6"/>';
    s += '<path d="M-38,-18 L30,-26 L46,-15 L-22,-7 Z" fill="#B98155"/><path d="M-22,-7 L46,-15 L46,-10 L-22,-2 Z" fill="#7A4E33"/>';
    s += '<path d="M-39,-41 Q-4,-52 31,-49 L30,-44 Q-4,-45 -38,-37 Z" fill="#FFFFFF"/><path d="M-34,-19 L28,-26 L42,-16.5 L-20,-9.5 Z" fill="#F4F8FF"/>';
    if (giftId) s += giftSvg(giftId, px + 6, py - 20, { lv: 0, local: [6, -20] });
    return s;
  }

  function signpost() {
    var s = '<ellipse cx="4" cy="3" rx="16" ry="6" fill="#16205A" opacity=".3"/><rect x="-3.5" y="-96" width="7" height="98" rx="2" fill="#6B4630"/><rect x="0" y="-96" width="3.5" height="98" fill="#4E3223"/>';
    function board(y, dir, txt, col) {
      var d = dir > 0 ? 'M-6,' + y + ' H40 L52,' + (y + 10) + ' L40,' + (y + 20) + ' H-6 Z' : 'M6,' + y + ' H-40 L-52,' + (y + 10) + ' L-40,' + (y + 20) + ' H6 Z';
      return '<path d="' + d + '" fill="' + col + '"/><text x="' + (dir > 0 ? 18 : -18) + '" y="' + (y + 15) + '" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="12" fill="#FFF3D6">' + txt + '</text>' +
        '<path d="M' + (dir > 0 ? -6 : -40) + ',' + (y + 1) + ' q23,-7 46,-1 v3 h-46 Z" fill="#FFFFFF"/>';
    }
    s += board(-92, 1, '쿠키 가게', '#B5533C') + board(-66, -1, '선물 공장', '#2F7D55') + board(-40, 1, '연못', '#4C6FBF');
    s += '<ellipse cx="0" cy="-97" rx="6" ry="3.5" fill="#FFFFFF"/>';
    return s;
  }
  /* 마켓 입구 간판 */
  function marketSign() {
    var s = '<ellipse cx="4" cy="3" rx="34" ry="8" fill="#16205A" opacity=".28"/>';
    s += '<rect x="-31" y="-74" width="6" height="76" rx="2" fill="#6B4630"/><rect x="25" y="-74" width="6" height="76" rx="2" fill="#4E3223"/>';
    s += '<rect x="-40" y="-84" width="80" height="34" rx="7" fill="#3A2419"/><rect x="-37" y="-81" width="74" height="28" rx="5" fill="#B8433F"/><rect x="-37" y="-81" width="74" height="28" rx="5" fill="none" stroke="#FFE39A" stroke-width="1.6"/>';
    s += '<text x="0" y="-69" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="10.5" fill="#FFE9B0">크리스마스</text><text x="0" y="-57" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="12" fill="#FFFFFF">마 켓</text>';
    s += '<path d="M-42,-83 Q-20,-96 0,-90 Q20,-96 42,-83 Q30,-87 20,-84 Q10,-90 0,-85 Q-10,-90 -20,-84 Q-30,-88 -42,-83 Z" fill="#FFFFFF"/>';
    s += '<path d="M-24,-50 q-6,8 -1,14 M24,-50 q6,8 1,14" fill="none" stroke="#2C8A57" stroke-width="4" stroke-linecap="round"/><circle cx="-25" cy="-36" r="3" fill="#FF5B5B"/><circle cx="25" cy="-36" r="3" fill="#FF5B5B"/>';
    return s;
  }

  function woodpile() {
    var s = '<ellipse cx="6" cy="4" rx="40" ry="11" fill="#16205A" opacity=".28"/>';
    [[-22, -8], [-6, -8], [10, -8], [26, -8], [-14, -22], [2, -22], [18, -22], [-6, -36], [10, -36]].forEach(function (c) {
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="8.5" fill="#8F6240"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="5.8" fill="#D9A86A"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.6" fill="none" stroke="#A9794A" stroke-width="1.2"/>';
    });
    s += '<path d="M-17,-40 Q-6,-52 2,-47 Q10,-53 21,-40 Q10,-44 2,-41 Q-6,-45 -17,-40 Z" fill="#FFFFFF"/>';
    return s;
  }
  function crate(col) {
    var a = 17, q = 8.5, h = 19, c = col || '#A9794A';
    var s = '<ellipse cx="5" cy="3" rx="22" ry="8" fill="#16205A" opacity=".28"/>';
    s += pp([[-a, 0], [0, q], [0, q - h], [-a, -h]], c) + pp([[0, q], [a, 0], [a, -h], [0, q - h]], dark(c, .3)) + pp([[0, -h - q], [a, -h], [0, -h + q], [-a, -h]], light(c, .2));
    s += '<path d="M-17,-6 L0,2.5 L17,-6 M-17,-12.5 L0,-4 L17,-12.5" fill="none" stroke="#5A3B2A" stroke-width="1.3" opacity=".7"/>';
    s += '<path d="M-13,-20.5 Q0,-30 13,-20.5 Q0,-14 -13,-20.5 Z" fill="#F4F8FF"/>';
    return s;
  }
  function barrel() {
    var s = '<ellipse cx="5" cy="3" rx="18" ry="7" fill="#16205A" opacity=".28"/>';
    s += '<path d="M-13,-28 Q-17,-14 -13,0 A13,5.5 0 0 0 13,0 Q17,-14 13,-28 Z" fill="#9C6A45"/><path d="M0,5.5 A13,5.5 0 0 0 13,0 Q17,-14 13,-28 L0,-28 Z" fill="#7A4E33"/>';
    s += '<path d="M-15.2,-20 A15,5 0 0 0 15.2,-20 M-15.2,-8 A15,5 0 0 0 15.2,-8" fill="none" stroke="#4A5594" stroke-width="2.6"/>';
    s += '<ellipse cx="0" cy="-28" rx="13" ry="5.5" fill="#F4F8FF"/>';
    return s;
  }
  function rock(k) {
    var s = '<ellipse cx="5" cy="4" rx="' + (26 * k) + '" ry="' + (8 * k) + '" fill="#16205A" opacity=".26"/>';
    s += '<g transform="scale(' + k + ')"><path d="M-24,2 Q-28,-14 -12,-22 Q4,-30 18,-18 Q28,-8 22,2 Q0,8 -24,2 Z" fill="#7F8BC0"/><path d="M4,-25 Q20,-22 22,2 Q10,5 2,5 Z" fill="#5F6BA6"/>';
    s += '<path d="M-20,-12 Q-10,-28 4,-26 Q16,-24 20,-14 Q10,-18 2,-15 Q-8,-19 -20,-12 Z" fill="#FFFFFF"/></g>';
    return s;
  }
  function mound(k) {
    return '<g transform="scale(' + k + ')"><ellipse cx="0" cy="-2" rx="34" ry="13" fill="#B9C9F0"/><path d="M-34,-2 Q-30,-22 0,-22 Q30,-22 34,-2 Q0,6 -34,-2 Z" fill="#F7FAFF"/><path d="M6,-21 Q30,-20 34,-2 Q20,2 10,2 Z" fill="#D5E0F8"/></g>';
  }
  function mailbox() {
    var s = '<ellipse cx="3" cy="3" rx="12" ry="5" fill="#16205A" opacity=".3"/><rect x="-2.5" y="-34" width="5" height="36" fill="#6B4630"/>';
    s += '<path d="M-14,-36 V-48 Q-14,-58 -2,-58 H14 V-36 Z" fill="#E5484D"/><path d="M4,-58 H14 V-36 H4 Z" fill="#B5343C"/><rect x="-9" y="-46" width="9" height="2.5" rx="1" fill="#7A1F28"/>';
    s += '<rect x="14" y="-56" width="2.5" height="12" fill="#FFD34D"/><path d="M16.5,-56 h8 v6 h-8 Z" fill="#FFD34D"/><path d="M-15,-50 Q-12,-63 0,-62 H15 V-57 H-2 Q-11,-57 -13,-48 Z" fill="#FFFFFF"/>';
    return s;
  }
  function hay() {
    var s = '<ellipse cx="5" cy="3" rx="26" ry="8" fill="#16205A" opacity=".26"/><rect x="-22" y="-24" width="44" height="26" rx="6" fill="#E2B04A"/><rect x="2" y="-24" width="20" height="26" rx="6" fill="#C08E32"/>';
    s += '<path d="M-10,-24 v26 M8,-24 v26" stroke="#8A5A1E" stroke-width="2"/><path d="M-20,-24 Q0,-33 20,-24 Q0,-19 -20,-24 Z" fill="#F4F8FF"/>';
    return s;
  }
  function trough() {
    var s = '<ellipse cx="5" cy="4" rx="30" ry="8" fill="#16205A" opacity=".26"/>';
    s += pp([[-26, -4], [8, 13], [8, 0], [-26, -17]], '#9C6A45') + pp([[8, 13], [26, 4], [26, -9], [8, 0]], '#7A4E33') + pp([[-26, -17], [8, 0], [26, -9], [-8, -26]], '#6B432C');
    s += pp([[-21, -17], [8, -3], [21, -9.500], [-8, -23]], '#9FD0F5') + '<path d="M-12,-17 l12,6 M2,-18 l8,4" stroke="#FFFFFF" stroke-width="1.4" opacity=".8"/>';
    return s;
  }
  function reeds() {
    return '<path d="M-6,0 q-2,-18 -5,-26 M0,0 q1,-20 3,-32 M6,0 q3,-14 8,-22" fill="none" stroke="#7A6A4C" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="-11" cy="-27" rx="2.6" ry="5" fill="#F4F8FF"/><ellipse cx="3" cy="-33" rx="2.6" ry="5.5" fill="#F4F8FF"/><ellipse cx="14" cy="-23" rx="2.6" ry="4.5" fill="#F4F8FF"/>';
  }
  /* 모닥불 화로 */
  function brazier(x, y) {
    var p = P(x, y);
    S.pools.push([x, y, 2.2, .9]);
    S.glows.push({ x: p[0], y: p[1] - 30, r: 52, c: '#FF9A3D' });
    var s = '<ellipse cx="4" cy="4" rx="24" ry="8" fill="#16205A" opacity=".3"/>';
    s += '<path d="M-12,2 l4,-12 M12,2 l-4,-12 M0,5 v-12" stroke="#232A58" stroke-width="3.4" stroke-linecap="round"/>';
    s += '<path d="M-20,-22 Q-18,-6 0,-6 Q18,-6 20,-22 Z" fill="#2C3468"/><path d="M0,-6 Q18,-6 20,-22 L0,-22 Z" fill="#1B2258"/><ellipse cx="0" cy="-22" rx="20" ry="7" fill="#3E4A86"/><ellipse cx="0" cy="-22" rx="16" ry="5" fill="#2A1612"/>';
    s += '<path d="M-10,-22 l16,-5 M10,-22 l-16,-6" stroke="#6B432C" stroke-width="4.5" stroke-linecap="round"/>';
    s += '<circle cx="0" cy="-34" r="34" fill="url(#gHalo)" opacity=".8"/>';
    s += '<path d="M-10,-24 C-14,-36 -4,-40 -6,-52 C4,-46 4,-40 8,-46 C14,-36 14,-28 8,-23 C2,-19 -6,-19 -10,-24 Z" fill="#FF8A3D"/>';
    s += '<path d="M-5,-24 C-7,-32 0,-34 -1,-42 C6,-37 9,-30 5,-24 C2,-21 -3,-21 -5,-24 Z" fill="#FFD34D"/><path d="M-2,-24 C-2,-28 1,-29 1,-33 C4,-30 4,-26 2,-24 Z" fill="#FFF6C9"/>';
    V.add(x - .25, y - .25, x + .25, y + .25, at(p, s));
  }
  /* 과자집 앞 막대사탕 */
  function lollipop(col) {
    var s = '<ellipse cx="3" cy="2" rx="9" ry="4" fill="#16205A" opacity=".28"/><rect x="-2" y="-46" width="4" height="48" rx="2" fill="#FFFFFF"/><path d="M-2,-10 l4,-4 M-2,-22 l4,-4 M-2,-34 l4,-4" stroke="#E5484D" stroke-width="2.200"/>';
    s += '<circle cx="0" cy="-58" r="15" fill="' + col + '"/><path d="M0,-58 m0,-11 a11,11 0 1 1 -11,11 a8,8 0 1 1 8,8 a5,5 0 1 1 5,-5" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M-10,-69 q10,-8 20,0 q-10,-3 -20,0 Z" fill="#FFFFFF"/>';
    return s;
  }
  /* 장난감 */
  function teddy() {
    return '<circle cx="-7" cy="-27" r="4.5" fill="#A9714A"/><circle cx="7" cy="-27" r="4.5" fill="#A9714A"/><ellipse cx="0" cy="-9" rx="10" ry="10.5" fill="#B97F55"/><ellipse cx="0" cy="-8" rx="5.5" ry="6" fill="#E9CCA6"/>' +
      '<circle cx="0" cy="-22" r="9" fill="#B97F55"/><ellipse cx="0" cy="-19.5" rx="4" ry="3" fill="#E9CCA6"/><circle cx="-3.2" cy="-24" r="1.1" fill="#1C1B2E"/><circle cx="3.2" cy="-24" r="1.1" fill="#1C1B2E"/><circle cx="0" cy="-20.5" r="1.2" fill="#5A3B2A"/>' +
      '<circle cx="-10" cy="-12" r="4" fill="#A9714A"/><circle cx="10" cy="-12" r="4" fill="#A9714A"/><path d="M-5,-15 h10 l-5,4 Z" fill="#E5484D"/>';
  }
  function toyBall() { return '<circle cx="0" cy="-10" r="10" fill="#4C7DF0"/><path d="M-10,-10 a10,10 0 0 1 20,0 q-10,-6 -20,0 Z" fill="#FFD34D"/><path d="M-7,-3 q7,6 14,0 q-7,-4 -14,0 Z" fill="#E5484D"/><circle cx="-3.500" cy="-14" r="2.4" fill="#FFFFFF" opacity=".7"/>'; }
  function toyDuck() { return '<ellipse cx="-1" cy="-7" rx="10" ry="7.500" fill="#FFD34D"/><circle cx="6" cy="-16" r="6" fill="#FFD34D"/><path d="M11,-16 l7,1.500 l-7,2.500 Z" fill="#FF8A3D"/><circle cx="7.500" cy="-17.500" r="1.100" fill="#1C1B2E"/><path d="M-10,-8 q-4,-6 0,-8 q2,5 6,6 Z" fill="#F2B33D"/>'; }

  /* 공장 굴뚝(원통): 지붕 뒤에서 솟아오름 */
  function smokestack(x, y, hgt) {
    var p = P(x, y), H = hgt * HZ, r0 = 23, r1 = 17, s = '';
    function rad(t) { return r0 + (r1 - r0) * t; }
    function band(t0, t1, col) {
      var a = rad(t0), b = rad(t1), y0 = -H * t0, y1 = -H * t1;
      return '<path d="M' + (-a) + ',' + f(y0) + ' A' + a + ',' + f(a * .42) + ' 0 0 0 ' + a + ',' + f(y0) + ' L' + b + ',' + f(y1) + ' A' + b + ',' + f(b * .42) + ' 0 0 1 ' + (-b) + ',' + f(y1) + ' Z" fill="' + col + '"/>';
    }
    s += '<ellipse cx="6" cy="4" rx="30" ry="11" fill="#16205A" opacity=".28"/>';
    s += '<path d="M' + (-r0) + ',0 A' + r0 + ',' + f(r0 * .42) + ' 0 0 0 ' + r0 + ',0 L' + r1 + ',' + (-H) + ' L' + (-r1) + ',' + (-H) + ' Z" fill="url(#gStack)"/>';
    for (var t = .08; t < .8; t += .075) s += '<path d="M' + f(-rad(t)) + ',' + f(-H * t) + ' A' + f(rad(t)) + ',' + f(rad(t) * .42) + ' 0 0 0 ' + f(rad(t)) + ',' + f(-H * t) + '" fill="none" stroke="#5E2E2A" stroke-width="1.200" opacity=".38"/>';
    s += band(.8, .86, '#F4F1EA') + band(.9, .96, '#F4F1EA');
    s += '<path d="M' + f(rad(.8) * .2) + ',' + f(-H * .8 + 8) + ' L' + f(rad(.8)) + ',' + f(-H * .8) + ' L' + f(rad(.96)) + ',' + f(-H * .96) + ' L' + f(rad(.96) * .2) + ',' + f(-H * .96 + 6) + ' Z" fill="#141B45" opacity=".16"/>';
    s += '<ellipse cx="0" cy="' + (-H) + '" rx="' + (r1 + 3) + '" ry="' + f((r1 + 3) * .42) + '" fill="#FFFFFF"/><ellipse cx="1" cy="' + (-H + 1) + '" rx="' + (r1 - 5) + '" ry="' + f((r1 - 5) * .42) + '" fill="#3A2A33"/>';
    s += '<path d="M' + (-r1 - 3) + ',' + (-H) + ' q4,12 9,4 q5,10 10,2 q5,9 10,0 q5,8 8,-6" fill="#FFFFFF"/>';
    S.smokes.push({ x: p[0], y: p[1] - H - 6 }); S.smokes.push({ x: p[0] + 4, y: p[1] - H - 16 });
    V.add(x - .32, y - .32, x + .32, y + .32, at(p, s));
  }

  /* 컨베이어: 공장에서 나오는 장난감들. 그 사이에 선물 하나가 섞여 있음 */
  function conveyor(x0, y0, x1, y1, giftId) {
    var z = .46, s = '', i, n = 7;
    s += pp([P(x0, y1), P(x1, y1), P(x1, y0), P(x1 + .5, y0 + .3), P(x1 + .5, y1 + .5), P(x0 + .3, y1 + .5)], '#16205A', 'opacity=".2"');
    s += pp([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z)], '#8E9AC8') + pp([P(x1, y1, 0), P(x1, y0, 0), P(x1, y0, z), P(x1, y1, z)], '#5F6BA6');
    for (i = 0; i < 4; i++) { var c = P(x0 + .22 + i * (x1 - x0 - .3) / 3.2, y1, z * .46); s += '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="5" fill="#3A4476"/><circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="2" fill="#B6C1E2"/>'; }
    s += pp([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], '#2C3260');
    for (i = 0; i < n; i++) { var xa = x0 + (x1 - x0) * (i + .15) / n, xb = x0 + (x1 - x0) * (i + .6) / n; s += pp([P(xa, y0 + .08, z), P(xb, y0 + .08, z), P(xb, y1 - .08, z), P(xa, y1 - .08, z)], '#4A5290'); }
    s += ln(P(x0, y1, z), P(x1, y1, z), '#C9D4F5', 2, 'opacity=".8"');
    var ym = (y0 + y1) / 2, t1 = P(x0 + .3, ym, z), g = P(x0 + .76, ym, z), t2 = P(x0 + 1.2, ym, z), t3 = P(x0 + 1.6, ym, z);
    s += at(t1, teddy());
    if (giftId) s += giftSvg(giftId, g[0], g[1] + 3, { lv: 1, s: .6, ns: 1, hy: -14 });
    s += at(t2, toyBall()) + at(t3, toyDuck());
    V.add(x0, y0, x1, y1, s);
  }
  function toyCrate() {
    var s = crate('#B98155').replace(/<path d="M-13,-20.5[^>]*>/, '');
    return s + at([-6, -18], teddy(), .8) + at([7, -15], toyBall(), .75);
  }

  function fence(xa, ya, xb, yb, step) {
    var len = Math.max(Math.abs(xb - xa), Math.abs(yb - ya)), n = Math.round(len / (step || 1.25)), i;
    for (i = 0; i <= n; i++) {
      var x = xa + (xb - xa) * i / n, y = ya + (yb - ya) * i / n, p = P(x, y), s = '';
      if (i < n) {
        var q = P(xa + (xb - xa) * (i + 1) / n, ya + (yb - ya) * (i + 1) / n);
        s += '<path d="M' + f(p[0]) + ',' + f(p[1] - 21) + ' L' + f(q[0]) + ',' + f(q[1] - 21) + ' M' + f(p[0]) + ',' + f(p[1] - 10) + ' L' + f(q[0]) + ',' + f(q[1] - 10) + '" stroke="#8D6040" stroke-width="4.5" stroke-linecap="round"/>';
        s += '<path d="M' + f(p[0]) + ',' + f(p[1] - 24.5) + ' L' + f(q[0]) + ',' + f(q[1] - 24.5) + '" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>';
      }
      s += '<rect x="' + f(p[0] - 3.5) + '" y="' + f(p[1] - 30) + '" width="7" height="32" rx="2" fill="#7A5236"/><rect x="' + f(p[0]) + '" y="' + f(p[1] - 30) + '" width="3.5" height="32" fill="#5C3C28"/><ellipse cx="' + f(p[0]) + '" cy="' + f(p[1] - 31) + '" rx="6" ry="3.5" fill="#FFFFFF"/>';
      var x2 = i < n ? xa + (xb - xa) * (i + 1) / n : x, y2 = i < n ? ya + (yb - ya) * (i + 1) / n : y;
      V.add(Math.min(x, x2) - .06, Math.min(y, y2) - .06, Math.max(x, x2) + .06, Math.max(y, y2) + .06, s);
    }
  }

  function pond(cx, cy, r) {
    var s = '<g transform="matrix(' + [TW / 2, TH / 2, -TW / 2, TH / 2, V.OX, V.OY].join(' ') + ')">';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + .42) + '" fill="#F7FAFF"/><circle cx="' + (cx + .08) + '" cy="' + (cy + .08) + '" r="' + (r + .14) + '" fill="#9FB3E4"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#gIce)"/>';
    s += '<g fill="none" stroke-linecap="round">';
    s += '<path d="M' + (cx - 1.7) + ',' + (cy - .5) + ' q.5,-1.1 1.7,-1.4 M' + (cx - 1.2) + ',' + (cy + .2) + ' q.3,-.5 .8,-.7" stroke="#FFFFFF" stroke-width=".16" opacity=".8"/>';
    s += '<path d="M' + (cx + .3) + ',' + (cy + 1.5) + ' q1.2,-.2 1.6,-1.3" stroke="#FFFFFF" stroke-width=".1" opacity=".55"/>';
    s += '<path d="M' + (cx - .6) + ',' + (cy + .4) + ' c.5,-.9 1.4,-.9 1.5,0 c.1,.9 -1,1 -1.2,.2 c-.2,-.9 1,-1.5 1.8,-.9" stroke="#EAF6FF" stroke-width=".05" opacity=".8"/>';
    s += '<path d="M' + (cx + .9) + ',' + (cy - 1.5) + ' l.3,.5 l-.2,.4 l.5,.3 M' + (cx + 1.2) + ',' + (cy - 1) + ' l.5,-.1" stroke="#FFFFFF" stroke-width=".04" opacity=".7"/>';
    s += '</g></g>';
    return s;
  }

  /* ---------- 마켓 가판대 ---------- */
  function mug(col) { return '<path d="M-5,-11 h10 v8 q0,3 -3,3 h-4 q-3,0 -3,-3 Z" fill="' + col + '"/><path d="M5,-9 h2.500 q2.500,0 2.500,2.500 q0,2.500 -2.500,2.500 h-2.500" fill="none" stroke="' + col + '" stroke-width="1.800"/><ellipse cx="0" cy="-11" rx="5" ry="1.800" fill="#6B3F2A"/><circle cx="-1.500" cy="-11.300" r="1.500" fill="#FFFFFF"/><circle cx="1.800" cy="-11" r="1.300" fill="#FFFFFF"/><path d="M-1,-15 q-3,-4 0,-7 M3,-15 q-3,-4 0,-7" fill="none" stroke="#FFFFFF" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>'; }
  function candyJar() { return '<path d="M-6,-15 h12 v12 q0,3 -3,3 h-6 q-3,0 -3,-3 Z" fill="#CFE8FF" opacity=".75"/><path d="M-3,-15 v-9 q0,-4 4,-4" fill="none" stroke="#FFFFFF" stroke-width="2.400" stroke-linecap="round"/><path d="M-3,-15 v-9 q0,-4 4,-4" fill="none" stroke="#E5484D" stroke-width="2.400" stroke-linecap="round" stroke-dasharray="2.400 2.400"/><path d="M3,-15 v-7 q0,-4 -4,-4" fill="none" stroke="#FFFFFF" stroke-width="2.400" stroke-linecap="round"/><path d="M3,-15 v-7 q0,-4 -4,-4" fill="none" stroke="#2FA66B" stroke-width="2.400" stroke-linecap="round" stroke-dasharray="2.400 2.400"/><circle cx="-2" cy="-5" r="2.200" fill="#F06BA8"/><circle cx="2.500" cy="-7" r="2.200" fill="#FFD34D"/><circle cx="1" cy="-3" r="2.200" fill="#5BB8FF"/>'; }
  function ginger() { return '<circle cx="0" cy="-17" r="4.600" fill="#B9753F"/><path d="M-7,-12 h14 v4 h-4 v10 h-2.500 v-6 h-1 v6 h-2.500 v-10 h-4 Z" fill="#B9753F" stroke="#B9753F" stroke-width="2" stroke-linejoin="round"/><path d="M-6,-10 h12" stroke="#FFFFFF" stroke-width="1.200" stroke-dasharray="1.500 1.500"/><circle cx="-1.600" cy="-18" r=".8" fill="#FFFFFF"/><circle cx="1.600" cy="-18" r=".8" fill="#FFFFFF"/><circle cx="0" cy="-6" r="1" fill="#E5484D"/>'; }
  function chestnutBag() { return '<path d="M-6,0 l-2,-13 h16 l-2,13 Z" fill="#D9B98A"/><path d="M-8,-13 h16 l-2,3 h-12 Z" fill="#B98A5E"/><circle cx="-3" cy="-15" r="3.400" fill="#6B3F2A"/><circle cx="3" cy="-15.500" r="3.400" fill="#7A4A2B"/><circle cx="0" cy="-18" r="3.200" fill="#5A3424"/>'; }
  function stall(o) {
    var fR = o.face === 'R', W = fR ? o.y1 - o.y0 : o.x1 - o.x0, D = fR ? o.x1 - o.x0 : o.y1 - o.y0, wood = o.wood || '#9C6A45';
    function Q(a, b, z) { return fR ? P(o.x0 + b, o.y1 - a, z) : P(o.x0 + a, o.y0 + b, z); }
    var front = fR ? dark(wood, .3) : wood, side = fR ? wood : dark(wood, .3), aE = fR ? 0 : W, aI = fR ? W : 0, s = '', i, z;
    var HC = .68, HT = 1.56, n = o.n || 6, zb = 2.06, zf = 1.5, bb = -.12, bf = D + .4, a0 = -.16, a1 = W + .16;
    s += pp([Q(-.15, -.1, 0), Q(W + .2, -.1, 0), Q(W + .2, D + .55, 0), Q(-.15, D + .55, 0)], '#16205A', 'opacity=".22"');
    s += pp([Q(0, 0, 0), Q(W, 0, 0), Q(W, 0, HT + .3), Q(0, 0, HT + .3)], dark(wood, .52)) + pp([Q(aI, 0, 0), Q(aI, D, 0), Q(aI, D, HT + .1), Q(aI, 0, HT + .3)], dark(wood, .44));
    var gl = Q(W / 2, D * .5, 1.05);
    s += '<ellipse cx="' + f(gl[0]) + '" cy="' + f(gl[1]) + '" rx="' + f(W * 22 + 8) + '" ry="26" fill="url(#gGlow)"/>';
    if (o.back) s += o.back(Q, W, D);
    s += pp([Q(aE, 0, 0), Q(aE, D, 0), Q(aE, D, HT + .1), Q(aE, 0, HT + .3)], side);
    for (z = .3; z < HT; z += .3) s += ln(Q(aE, 0, z), Q(aE, D, z), '#0B1036', 1.2, 'opacity=".2"');
    s += pp([Q(0, D, 0), Q(W, D, 0), Q(W, D, HC), Q(0, D, HC)], front);
    for (z = .22; z < HC; z += .22) s += ln(Q(0, D, z), Q(W, D, z), '#0B1036', 1.2, 'opacity=".2"');
    s += pp([Q(0, D - .36, HC), Q(W, D - .36, HC), Q(W, D, HC), Q(0, D, HC)], light(wood, .3));
    if (o.sign) s += face(fR ? 'R' : 'L', Q(0, D, HC)) + F.sign(W / 2, .14, Math.min(W - .3, 1.15), .34, o.sign, o.signBg || '#3A2419', '#FFE9B0').replace(/<ellipse[^>]*>$/, '') + '</g>';
    var sn = Q(0, D + .02, 0), sm = Q(W, D + .02, 0);
    s += '<path d="M' + pt(sn) + ' Q' + pt(lerp(sn, sm, .25)).replace(/,([-\d.]+)$/, function (m, y) { return ',' + f(+y - 9); }) + ' ' + pt(lerp(sn, sm, .5)) + ' T' + pt(sm) + ' L' + f(sm[0]) + ',' + f(sm[1] + 5) + ' L' + f(sn[0]) + ',' + f(sn[1] + 5) + ' Z" fill="#EDF3FF"/>';
    if (o.goods) s += o.goods(Q, W, D, HC);
    [0, W].forEach(function (a) { s += ln(Q(a, D, HC), Q(a, D, HT + .12), '#5A3B2A', 5, 'stroke-linecap="round"'); });
    for (i = 0; i < n; i++) {
      var aa = a0 + (a1 - a0) * i / n, ab = a0 + (a1 - a0) * (i + 1) / n, col = i % 2 ? o.c2 : o.c1;
      if (fR) col = dark(col, .14);
      s += pp([Q(aa, bb, zb), Q(ab, bb, zb), Q(ab, bf, zf), Q(aa, bf, zf)], col);
      var v0 = Q(aa, bf, zf), v1 = Q(ab, bf, zf), vm = Q((aa + ab) / 2, bf, zf - .44);
      s += '<path d="M' + pt(v0) + ' L' + pt(v1) + ' Q' + pt(vm) + ' ' + pt(v0) + ' Z" fill="' + dark(col, .14) + '"/>';
    }
    var aC = fR ? a0 : a1, cA = Q(aC, bb, zb), cB = Q(aC, bf, zf);
    s += pp([cA, cB, [cB[0], cB[1] + 6], [cA[0], cA[1] + 6]], dark(o.c1, .45));
    // 차양 위에 쌓인 눈
    var Qm = function (a, t) { return lerp(Q(a, bb, zb), Q(a, bf, zf), t); }, rnd = rng(o.seed || 3), d = 'M' + pt(Qm(a0, 0)) + ' L' + pt(Qm(a1, 0)) + ' L' + pt(Qm(a1, .46));
    for (i = 4; i > 0; i--) d += ' Q' + pt(Qm(a0 + (a1 - a0) * (i - .5) / 4, .5 + rnd() * .22)) + ' ' + pt(Qm(a0 + (a1 - a0) * (i - 1) / 4, .34 + rnd() * .14));
    s += '<path d="' + d + ' Z" fill="#7A8FC9" opacity=".5" transform="translate(0,4)"/><path d="' + d + ' Z" fill="' + (fR ? '#E6EDFC' : '#FFFFFF') + '"/>';
    s += V.stringLights(Q(0, bf, zf - .26), Q(W, bf, zf - .26), 3, (o.seed || 0) + 1);
    if (fR) S.pools.push([o.x1 + .9, (o.y0 + o.y1) / 2, 1.5, .85]); else S.pools.push([(o.x0 + o.x1) / 2, o.y1 + .9, 1.5, .85]);
    V.add(o.x0, o.y0, o.x1 + (fR ? .4 : 0), o.y1 + (fR ? 0 : .4), s);
  }

  /* ---------- 눈 위의 자국 ---------- */
  function footprints(pts, o) {
    o = o || {};
    var step = o.step || .34, gap = o.gap == null ? .085 : o.gap, s = '', k = 0, i;
    for (i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / step)), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, ang = Math.atan2(uy, ux) * 180 / Math.PI;
      for (var j = 0; j < n; j++, k++) {
        var t = (j + .5) / n, sd = k % 2 ? 1 : -1, x = a[0] + (b[0] - a[0]) * t - uy * gap * sd, y = a[1] + (b[1] - a[1]) * t + ux * gap * sd;
        if (o.hoof) s += '<g transform="translate(' + f(x) + ',' + f(y) + ') rotate(' + f(ang) + ')"><ellipse cx="0" cy="-.032" rx=".05" ry=".024" fill="#7388C6" opacity=".6"/><ellipse cx="0" cy=".032" rx=".05" ry=".024" fill="#7388C6" opacity=".6"/></g>';
        else s += '<g transform="translate(' + f(x) + ',' + f(y) + ') rotate(' + f(ang) + ')"><ellipse cx="0" cy="0" rx=".085" ry=".046" fill="#7388C6" opacity=".55"/><ellipse cx=".02" cy="-.012" rx=".06" ry=".026" fill="#EEF3FF" opacity=".5"/></g>';
      }
    }
    S.decals.push(s);
  }
  function tracks(xa, ya, xb, yb) {
    var len = Math.hypot(xb - xa, yb - ya), nx = -(yb - ya) / len * .3, ny = (xb - xa) / len * .3;
    function two(off, col, w, op) {
      return '<path d="M' + f(xa + nx + off) + ',' + f(ya + ny + off) + ' L' + f(xb + nx + off) + ',' + f(yb + ny + off) + ' M' + f(xa - nx + off) + ',' + f(ya - ny + off) + ' L' + f(xb - nx + off) + ',' + f(yb - ny + off) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" opacity="' + op + '" stroke-linecap="round"/>';
    }
    S.decals.push(two(0, '#7F93CF', .075, .55) + two(.04, '#FFFFFF', .035, .6));
  }

  /* ---------- 배치 ---------- */
  var HOUSES = [
    [7, 3, 12, 7], [12.2, 1.8, 13.7, 3.3], [1.4, 7.6, 6, 11.6], [16.5, 7.5, 21, 11.5], [8.4, 18.2, 11.6, 21.2], [21.5, 14.5, 24.5, 17.5], [1.9, 18.6, 4.6, 21],
    [3.3, 13.8, 7.2, 15.4], [2, 15.3, 3.6, 17.1], [6, 8.8, 8.0, 9.7], [4.3, 19, 7.8, 22.4]
  ];
  var ROAD_SEGS = [[9.9, 12.5, 2.2, 12.5], [9.5, 7.3, 9.5, 12.5], [15.1, 12.5, 23.2, 12.5], [18.5, 11.6, 18.5, 12.5], [12.5, 15.1, 12.5, 23.4], [11.6, 19.7, 12.5, 19.7], [17.6, 12.5, 17.6, 16.7], [12.5, 22.6, 9.2, 22.6], [9.2, 22.6, 9.2, 23.4], [23, 17.6, 23, 19], [23, 19, 21.1, 19], [2.7, 11.7, 2.7, 12.5], [8.2, 12.5, 8.2, 16.2], [8.2, 16.2, 7, 16.2]];
  var POND = [18.6, 19, 2.5], PLAZA = [12.5, 12.5, 2.7];

  function blocked(x, y, pad) {
    var i, h, r;
    for (i = 0; i < HOUSES.length; i++) { h = HOUSES[i]; if (x > h[0] - pad && x < h[2] + pad && y > h[1] - pad && y < h[3] + pad) return true; }
    for (i = 0; i < ROAD_SEGS.length; i++) { r = ROAD_SEGS[i]; if (x > Math.min(r[0], r[2]) - .9 - pad * .4 && x < Math.max(r[0], r[2]) + .9 + pad * .4 && y > Math.min(r[1], r[3]) - .9 - pad * .4 && y < Math.max(r[1], r[3]) + .9 + pad * .4) return true; }
    if (Math.hypot(x - POND[0], y - POND[1]) < POND[2] + .7 + pad * .3) return true;
    if (Math.hypot(x - PLAZA[0], y - PLAZA[1]) < PLAZA[2] + .6) return true;
    return false;
  }

  function candyPosts(u, h) {
    function one(x, dir) { var d = 'M' + x + ',' + h + ' v-1.05 q0,-.2 ' + (dir * .15) + ',-.2 q' + (dir * .15) + ',0 ' + (dir * .15) + ',.2'; return '<path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-width=".1" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#E5484D" stroke-width=".1" stroke-dasharray=".12 .12"/>'; }
    return one(u - .78, 1) + one(u + .78, -1);
  }
  function gear(u, v, r) {
    var s = '', i;
    for (i = 0; i < 8; i++) s += '<rect x="' + (u - r * .17) + '" y="' + (v - r * 1.28) + '" width="' + (r * .34) + '" height="' + (r * .4) + '" rx=".03" fill="url(#gGold)" transform="rotate(' + (i * 45) + ' ' + u + ' ' + v + ')"/>';
    return '<circle cx="' + u + '" cy="' + v + '" r="' + (r * 2.1) + '" fill="url(#gGlow)" opacity=".7"/>' + s + '<circle cx="' + u + '" cy="' + v + '" r="' + r + '" fill="url(#gGold)"/><circle cx="' + u + '" cy="' + v + '" r="' + (r * .62) + '" fill="#8E2F33"/>' +
      '<path d="M' + (u - r * .3) + ',' + (v - r * .12) + ' h' + (r * .6) + ' v' + (r * .44) + ' h-' + (r * .6) + ' Z M' + (u - r * .36) + ',' + (v - r * .3) + ' h' + (r * .72) + ' v' + (r * .18) + ' h-' + (r * .72) + ' Z" fill="#FFE9B0"/><rect x="' + (u - r * .06) + '" y="' + (v - r * .3) + '" width="' + (r * .12) + '" height="' + (r * .62) + '" fill="#E5484D"/>';
  }
  function cookieSign(u, v, r) {
    var s = '<circle cx="' + u + '" cy="' + v + '" r="' + (r * 1.9) + '" fill="url(#gGlow)" opacity=".6"/><circle cx="' + u + '" cy="' + v + '" r="' + (r + .05) + '" fill="#5A3424"/><circle cx="' + u + '" cy="' + v + '" r="' + r + '" fill="#D9A45B"/><circle cx="' + (u - r * .12) + '" cy="' + (v - r * .14) + '" r="' + (r * .8) + '" fill="#E6B873"/>';
    [[-.45, -.3], [.3, -.42], [.42, .2], [-.2, .38], [0, -.02], [-.5, .12], [.12, .5]].forEach(function (c) { s += '<circle cx="' + f(u + c[0] * r) + '" cy="' + f(v + c[1] * r) + '" r="' + f(r * .13) + '" fill="#5A3424"/>'; });
    return s + '<path d="M' + (u - r * .8) + ',' + (v - r * .62) + ' Q' + u + ',' + (v - r * 1.4) + ' ' + (u + r * .8) + ',' + (v - r * .62) + ' Q' + u + ',' + (v - r * 1.02) + ' ' + (u - r * .8) + ',' + (v - r * .62) + ' Z" fill="#FFFFFF"/>';
  }
  /* 목조 뼈대가 드러난 벽(오두막) */
  function timber(len, h, col) {
    var s = '', w = .11, n = Math.round(len / 1.2), i;
    s += '<rect x="0" y=".42" width="' + len + '" height="' + w + '" fill="' + col + '"/><rect x="0" y="' + (h - .42) + '" width="' + len + '" height="' + w + '" fill="' + col + '"/>';
    for (i = 0; i <= n; i++) s += '<rect x="' + f(Math.min(len - w, len * i / n)) + '" y="0" width="' + w + '" height="' + h + '" fill="' + col + '"/>';
    for (i = 0; i < n; i++) if (i % 2 === 0) s += '<path d="M' + f(len * i / n + w) + ',' + (h - .42) + ' L' + f(len * (i + 1) / n) + ',' + (.42 + w) + '" stroke="' + col + '" stroke-width="' + w + '"/>';
    return s;
  }

  var GIFT_KEEP = [];
  function layout() {
    var rnd = rng(2026), i;
    giftIndex = 0; GIFT_KEEP.length = 0;
    function g(id, x, y, o) { GIFT_KEEP.push([x, y]); gift(id, x, y, o); }

    /* ── 산타의 집: 초록 지붕, 별이 달린 탑 ── */
    V.tower({
      x0: 12.3, y0: 1.9, x1: 13.6, y1: 3.2, h: 3.7, rh: 2.6, wall: '#C24E45', roof: '#2E6B4F', trim: '#F3E9D8', seed: 13, snow: .46,
      L: function (c) { c.pool(.65, 1.1, .7); return F.win(.65, 1.5, .52, .8, { arch: 1 }) + F.round(.65, .72, .22); },
      extra: function (k) {
        S.glows.push({ x: k.ap[0], y: k.ap[1] - 16, r: 34, c: '#FFE08A', star: 0 });
        var st = '', a;
        for (a = 0; a < 10; a++) { var rr = a % 2 ? 4.6 : 10.5, an = -Math.PI / 2 + a * Math.PI / 5; st += f(k.ap[0] + Math.cos(an) * rr) + ',' + f(k.ap[1] - 16 + Math.sin(an) * rr) + ' '; }
        return ln(k.ap, [k.ap[0], k.ap[1] - 8], '#F2B544', 2.4) + '<circle cx="' + f(k.ap[0]) + '" cy="' + f(k.ap[1] - 16) + '" r="24" fill="url(#gHalo)" opacity=".8"/><polygon points="' + st + '" fill="url(#gGold)" stroke="#FFF6C9" stroke-width="1.4" stroke-linejoin="round"/>';
      }
    });
    V.house({
      x0: 7, y0: 3, x1: 12, y1: 7, h: 2.7, rh: 2.0, ridge: 'x', wall: '#B8433F', roof: '#2E6B4F', trim: '#F3E9D8', seed: 11, snow: .56,
      L: function (c) {
        c.pool(2.5, 1.9); c.pool(.95, 1.2, .7); c.pool(4.05, 1.2, .7);
        return F.win(.95, 1.0, .8, .95, { shutter: '#F3E9D8' }) + F.win(4.05, 1.0, .8, .95, { shutter: '#F3E9D8' }) +
          F.door(2.5, c.h, .95, 1.55, '#2F7D55', { wreath: 1 }) + F.sign(2.5, .7, 1.7, .38, 'SANTA', '#F8E7B5', '#B8433F') + candyPosts(2.5, c.h);
      },
      R: function (c) { c.pool(2, 1.5); return F.win(1.15, 1.0, .75, 1.0, { arch: 1 }) + F.win(2.85, 1.0, .75, 1.0, { arch: 1 }); },
      gable: function () { return F.round(2, -.72, .34) + '<circle cx="2" cy="-.72" r=".5" fill="none" stroke="#2C8A57" stroke-width=".14"/><circle cx="2" cy="-.72" r=".5" fill="none" stroke="#4FB37A" stroke-width=".05" stroke-dasharray=".06 .1"/><path d="M2,-.24 l-.14,-.1 v.2 Z M2,-.24 l.14,-.1 v.2 Z" fill="#E8474C"/>'; },
      pre: function (k) { var q = k.Q(7.42, 5.1, k.rz(5.1)); return giftSvg('g11', q[0], q[1] + 2, { lv: 1, ns: 1 }); },   // 굴뚝 뒤
      chimney: { a: 8.3, w: .95, d: .85, up: .95, col: '#A65B4A' }
    });
    var sp = P(13.3, 5.6); V.add(12.7, 5.0, 13.9, 6.2, at(sp, sleigh('g09', sp[0], sp[1])));
    V.sprite(10.55, 7.55, mailbox(), .12);
    g('g04', 11.05, 7.8, { lv: 0 });
    var mt = P(8.25, 7.5); V.add(8.1, 7.35, 8.4, 7.65, at(mt, miniTree(mt[0], mt[1], 1)));

    /* ── 산타의 선물 공장: 톱니 간판, 줄무늬 굴뚝, 컨베이어 ── */
    smokestack(2.5, 7.15, 6.3);
    V.house({
      x0: 1.4, y0: 7.6, x1: 6, y1: 11.6, h: 2.9, rh: 2.0, ridge: 'x', wall: '#3F8C80', roof: '#B4443F', trim: '#F3E9D8', seed: 37, snow: .48,
      L: function (c) {
        c.pool(1.3, 2.0); c.pool(3.4, 1.4, .8);
        var s = '<path d="M.52,' + c.h + ' V1.74 Q1.3,1.16 2.08,1.74 V' + c.h + ' Z" fill="#3A2419"/><path d="M.62,' + c.h + ' V1.78 Q1.3,1.28 1.98,1.78 V' + c.h + ' Z" fill="#8A5A3A"/>';
        s += '<path d="M1.3,1.54 V' + c.h + '" stroke="#3A2419" stroke-width=".05"/><path d="M.62,2.36 H1.98 M.62,2.66 H1.98" stroke="#5A3B2A" stroke-width=".05" opacity=".8"/>';
        s += '<rect x=".82" y="1.86" width=".34" height=".34" rx=".04" fill="url(#gWin)"/><rect x="1.44" y="1.86" width=".34" height=".34" rx=".04" fill="url(#gWin)"/><circle cx="1.2" cy="2.5" r=".04" fill="#FFD76A"/><circle cx="1.4" cy="2.5" r=".04" fill="#FFD76A"/>';
        s += '<ellipse cx="1.3" cy="2.1" rx="1.1" ry="1" fill="url(#gGlow)" opacity=".45"/>';
        s += F.sign(1.3, .82, 1.9, .4, '선물 공장', '#F8E7B5', '#8E2F33');
        s += F.win(3.05, .95, .6, 1.2, { arch: 1 }) + F.win(3.95, .95, .6, 1.2, { arch: 1 });
        return s;
      },
      R: function (c) {
        c.pool(2.35, 1.3, .8);
        return F.win(.8, .95, .62, 1.0, { arch: 1 }) + F.win(3.25, .95, .62, 1.0, { arch: 1 }) +
          '<rect x="1.82" y="' + (c.h - 1.16) + '" width="1.06" height=".82" rx=".06" fill="#3A2419"/><rect x="1.9" y="' + (c.h - 1.08) + '" width=".9" height=".66" fill="#241A1C"/><rect x="1.9" y="' + (c.h - 1.08) + '" width=".9" height=".66" fill="url(#gWin)" opacity=".5"/>' +
          '<path d="M1.9,' + (c.h - 1.08) + ' h.9 l-.1,.2 h-.7 Z" fill="#E5484D"/><path d="M2.05,' + (c.h - 1.08) + ' l-.03,.2 M2.35,' + (c.h - 1.08) + ' v.2 M2.65,' + (c.h - 1.08) + ' l.03,.2" stroke="#FFFFFF" stroke-width=".05"/>';
      },
      gable: function () { return gear(2, -.82, .42); }
    });
    conveyor(6, 8.95, 7.85, 9.55, 'g17');
    V.sprite(5.35, 11.98, toyCrate(), .22);

    /* ── 쿠키 가게: 과자집 ── */
    V.house({
      x0: 16.5, y0: 7.5, x1: 21, y1: 11.5, h: 2.4, rh: 1.9, ridge: 'y', wall: '#B9753F', roof: '#7A4630', trim: '#FFF6E8', seed: 23, snow: .4, icing: 1, lights: false,
      L: function (c) {
        c.pool(2.0, 1.9); c.pool(3.5, 1.3);
        var s = '', n;
        s += '<path d="M0,.5 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0 q.14,.16 .28,0" fill="none" stroke="#FFFFFF" stroke-width=".07" stroke-linecap="round"/>';
        s += F.win(3.45, .95, 1.5, .98, { frame: '#5A3424' });
        s += '<rect x="2.76" y="1.56" width="1.38" height=".05" fill="#5A3424"/>';
        [[2.95, 1.4], [3.28, 1.42], [3.62, 1.4], [3.95, 1.42]].forEach(function (b, k) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r=".12" fill="' + (k % 2 ? '#C98A4A' : '#E6B873') + '"/><circle cx="' + (b[0] - .03) + '" cy="' + (b[1] - .03) + '" r=".025" fill="#5A3424"/><circle cx="' + (b[0] + .04) + '" cy="' + (b[1] + .02) + '" r=".025" fill="#5A3424"/>'; });
        [[3.1, 1.82], [3.5, 1.8], [3.86, 1.82]].forEach(function (b) { s += '<path d="M' + (b[0] - .1) + ',' + (b[1] - .1) + ' h.2 l-.03,.16 h-.14 Z" fill="#F06BA8"/><circle cx="' + b[0] + '" cy="' + (b[1] - .12) + '" r=".09" fill="#FFF6E8"/><circle cx="' + b[0] + '" cy="' + (b[1] - .2) + '" r=".035" fill="#E5484D"/>'; });
        for (n = 0; n < 7; n++) s += '<path d="M' + f(2.58 + n * .249) + ',.5 h.249 v.3 q-.124,.15 -.249,0 Z" fill="' + (n % 2 ? '#FFF6E8' : '#F06BA8') + '"/>';
        s += '<ellipse cx="3.45" cy=".5" rx=".92" ry=".07" fill="#FFFFFF"/>';
        s += F.door(2.0, c.h, .85, 1.5, '#E0605A', { frame: '#5A3424' }) + candyPosts(2.0, c.h);
        s += '<path d="M2,1.22 c-.1,-.14 -.26,-.02 -.14,.12 l.14,.14 l.14,-.14 c.12,-.14 -.04,-.26 -.14,-.12 Z" fill="#FFF6E8"/>';
        s += F.round(.72, 1.2, .3, '#5A3424');
        return s;
      },
      gable: function () { return cookieSign(2.25, -.92, .4) + F.sign(2.25, -.36, 1.5, .36, '쿠키 가게', '#5A3424', '#FFE9B0'); },
      R: function (c) { c.pool(1.1, 1.3, .8); c.pool(2.9, 1.3, .8); return F.win(1.1, .95, .8, .95, { shutter: '#E0605A', frame: '#5A3424' }) + F.win(2.9, .95, .8, .95, { shutter: '#E0605A', frame: '#5A3424' }); },
      chimney: { a: 8.5, w: .75, d: .75, up: .8, col: '#8A5548' }
    });
    g('g14', 21.26, 10.06, { lv: 1 });   // 상자와 술통 사이
    V.sprite(21.62, 10.5, crate(), .22); V.sprite(21.62, 9.72, barrel(), .2); V.sprite(22.1, 10.08, crate('#B98155'), .22, .8);
    V.sprite(16.05, 11.85, lollipop('#F06BA8'), .12); V.sprite(21.5, 11.95, lollipop('#5BB8FF'), .12, .85);
    g('g06', 20.72, 12.02, { lv: 0 });

    /* ── 크리스마스 마켓: 가판대 셋, 모닥불 ── */
    stall({
      x0: 3.4, y0: 13.9, x1: 5.0, y1: 14.9, c1: '#D9534A', c2: '#FFF6E8', sign: '코코아', seed: 3,
      back: function (Q, W) { var a = Q(W * .3, 0, 1.3), b = Q(W * .7, 0, 1.3); return at(a, '<circle r="9" fill="none" stroke="#2C8A57" stroke-width="4.500"/><path d="M0,9 l-4,5 h8 Z" fill="#E5484D"/>') + at(b, '<rect x="-9" y="-8" width="18" height="15" rx="2" fill="#F8E7B5"/><path d="M-5,-3 h10 M-5,1 h10" stroke="#8A5A3A" stroke-width="1.400"/>'); },
      goods: function (Q, W, D, HC) { return at(Q(W * .2, D - .18, HC), mug('#FFFFFF')) + at(Q(W * .42, D - .18, HC), mug('#E5484D')) + at(Q(W * .64, D - .18, HC), mug('#FFFFFF')) + at(Q(W * .86, D - .18, HC), ginger()); }
    });
    stall({
      x0: 5.5, y0: 13.9, x1: 7.1, y1: 14.9, c1: '#2F8F62', c2: '#FFF6E8', sign: '트리 장식', seed: 8,
      back: function (Q, W) { var s = '', cs = ['#E5484D', '#FFD34D', '#5BB8FF', '#F06BA8', '#FFD34D']; for (var i = 0; i < 5; i++) { var q = Q(W * (.14 + i * .18), 0, 1.5), L = 9 + (i % 2) * 8; s += '<path d="M' + f(q[0]) + ',' + f(q[1]) + ' v' + L + '" stroke="#FFE08A" stroke-width="1"/><circle cx="' + f(q[0]) + '" cy="' + f(q[1] + L + 5) + '" r="5.200" fill="' + cs[i] + '"/><circle cx="' + f(q[0] - 1.500) + '" cy="' + f(q[1] + L + 3.500) + '" r="1.500" fill="#fff" opacity=".8"/>'; } return s; },
      goods: function (Q, W, D, HC) { var s = at(Q(W * .2, D - .18, HC), candyJar()); [[.45, '#E5484D'], [.6, '#5BB8FF'], [.75, '#FFD34D']].forEach(function (b) { s += at(Q(W * b[0], D - .18, HC), '<circle cx="0" cy="-6" r="5.600" fill="' + b[1] + '"/><rect x="-1.500" y="-13.500" width="3" height="3" fill="#F2B544"/><circle cx="-1.800" cy="-7.800" r="1.600" fill="#fff" opacity=".8"/>'); }); return s + at(Q(W * .9, D - .18, HC), '<path d="M0,-18 l2,5 l5,.5 l-3.800,3.400 l1.100,5 l-4.300,-2.600 l-4.300,2.600 l1.100,-5 l-3.800,-3.400 l5,-.5 Z" fill="url(#gGold)"/>'); }
    });
    stall({
      x0: 2.1, y0: 15.4, x1: 3.1, y1: 17.0, face: 'R', c1: '#F2B33D', c2: '#FFF6E8', sign: '군밤', seed: 14,
      goods: function (Q, W, D, HC) { return at(Q(W * .2, D - .18, HC), chestnutBag()) + at(Q(W * .44, D - .18, HC), chestnutBag()) + at(Q(W * .72, D - .18, HC), '<ellipse cx="0" cy="-3" rx="11" ry="4.500" fill="#2C3468"/><ellipse cx="0" cy="-5" rx="9" ry="3.200" fill="#5A3424"/><circle cx="-3" cy="-6" r="2.400" fill="#7A4A2B"/><circle cx="3" cy="-5.500" r="2.400" fill="#6B3F2A"/><path d="M-2,-10 q-3,-4 0,-7 M3,-10 q-3,-4 0,-7" fill="none" stroke="#FFFFFF" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>'); }
    });
    g('g20', 5.24, 14.68, { lv: 2, s: .6, ns: 1, hx: -4 });   // 가판대 사이 좁은 틈
    brazier(5.25, 16.35);
    g('g07', 6.0, 16.75, { lv: 0 });
    V.sprite(7.6, 15.45, marketSign(), .2);
    V.sprite(7.5, 14.25, barrel(), .2);
    V.sprite(3.9, 15.5, crate('#B98155'), .2, .8);

    /* ── 목조 오두막 ── */
    var CB = { x0: 8.4, y0: 18.2, x1: 11.6, y1: 21.2, h: 1.9 }, WB = { u: 1.6, v: .78, w: 1.05, h: .82 };
    V.house({
      x0: CB.x0, y0: CB.y0, x1: CB.x1, y1: CB.y1, h: CB.h, rh: 1.5, ridge: 'y', wall: '#EFE0C4', roof: '#4F64A8', seed: 41, snow: .66, planks: false,
      R: function (c) { c.pool(1.5, 1.5); return timber(c.len, c.h, '#6B4630') + F.win(.52, .76, .5, .72) + F.win(2.48, .76, .5, .72) + F.door(1.5, c.h, .74, 1.24, '#C8504A', { wreath: 1 }); },
      L: function (c) { c.pool(1.6, 1.4); return timber(c.len, c.h, '#7A5236') + F.win(WB.u, WB.v, WB.w, WB.h, { shutter: '#4F64A8' }); },
      gable: function () { return F.round(1.6, -.52, .25); },
      extra: function () {   // 창문 안쪽 창턱에 놓인 선물
        var o = P(CB.x0, CB.y1, CB.h), q = P(CB.x0 + WB.u - .2, CB.y1, CB.h - WB.v - WB.h + .02), x0 = WB.u - WB.w / 2;
        var cl = [P(CB.x0 + x0, CB.y1, CB.h - WB.v), P(CB.x0 + x0 + WB.w, CB.y1, CB.h - WB.v), P(CB.x0 + x0 + WB.w, CB.y1, CB.h - WB.v - WB.h), P(CB.x0 + x0, CB.y1, CB.h - WB.v - WB.h)];
        var bars = face('L', [o[0] - q[0], o[1] - q[1]]) + '<rect x="' + x0 + '" y="' + WB.v + '" width="' + WB.w + '" height="' + WB.h + '" fill="#FFB85C" opacity=".3"/>' +
          '<rect x="' + (WB.u - .028) + '" y="' + WB.v + '" width=".056" height="' + WB.h + '" fill="#5A3A2B"/><rect x="' + x0 + '" y="' + (WB.v + WB.h * .48) + '" width="' + WB.w + '" height=".056" fill="#5A3A2B"/></g>';
        return giftSvg('g19', q[0], q[1], { lv: 2, s: .66, ns: 1, hy: -14, over: bars, clip: '<polygon points="' + cl.map(function (p) { return f(p[0] - q[0]) + ',' + f(p[1] - q[1]); }).join(' ') + '"/>' });
      }
    });
    g('g16', 8.55, 21.7, { lv: 1 });     // 장작더미 뒤
    V.sprite(9.3, 21.72, woodpile(), .28, .9);
    var mt2 = P(11.95, 20.75); V.add(11.8, 20.6, 12.1, 20.9, at(mt2, miniTree(mt2[0], mt2[1], 3)));

    /* ── 노란 오두막: 굴뚝 속에 선물 ── */
    V.house({
      x0: 21.5, y0: 14.5, x1: 24.5, y1: 17.5, h: 1.9, rh: 1.5, ridge: 'x', wall: '#D9A860', roof: '#5E8A5A', trim: '#FFF1D6', seed: 53, snow: .7,
      L: function (c) { c.pool(2.1, 1.3); c.pool(.85, 1.1, .8); return F.win(.85, .7, .75, .8, { shutter: '#5E8A5A' }) + F.door(2.1, c.h, .75, 1.28, '#B5533C', { wreath: 1 }); },
      R: function (c) { c.pool(1.5, 1.3); return F.win(1.5, .72, .85, .82, { arch: 1 }); },
      chimney: { a: 22.4, w: .7, d: .7, up: .7, noSmoke: 1 },
      extra: function (k) {
        var t = k.chimTop, rx = k.chim.rx, ry = k.chim.ry;
        var rim = '<path d="M' + (-rx) + ',-17 A' + f(rx) + ',' + f(ry) + ' 0 0 0 ' + f(rx) + ',-17 L' + f(rx) + ',-10 L' + (-rx) + ',-10 Z" fill="#FFFFFF"/><path d="M' + f(-rx * .6) + ',' + f(-17 + ry * .72) + ' q' + f(rx * .6) + ',9 ' + f(rx * 1.2) + ',0" fill="none" stroke="#CBD9F7" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
        return '<ellipse cx="' + f(t[0]) + '" cy="' + f(t[1] - 1) + '" rx="' + f(rx * .56) + '" ry="' + f(ry * .5) + '" fill="#3A2A33"/>' + giftSvg('g21', t[0], t[1] + 17, { lv: 2, ns: 1, hy: -24, over: rim });
      }
    });

    /* ── 루돌프 마구간 ── */
    V.house({
      x0: 1.9, y0: 18.6, x1: 4.6, y1: 21, h: 1.75, rh: 1.2, ridge: 'y', wall: '#8B6A4E', roof: '#5B4636', seed: 67, ov: .3, snow: .5,
      R: function (c) {
        c.pool(1.2, 1.6);
        return '<path d="M.38,' + c.h + ' V.75 Q1.2,.2 2.02,.75 V' + c.h + ' Z" fill="#241A1C"/><ellipse cx="1.2" cy="1.1" rx=".9" ry=".7" fill="url(#gGlow)"/>' +
          '<path d="M1.2,.42 v.3" stroke="#3A2419" stroke-width=".04"/><rect x="1.1" y=".7" width=".2" height=".24" rx=".04" fill="url(#gWin)"/>';
      },
      L: function () { return F.sign(1.35, .7, 1.3, .36, '루돌프', '#F8E7B5', '#7A4A2B') + '<path d="M1.1,1.26 a.25,.25 0 1 0 .5,0 v.1 a.25,.25 0 1 1 -.5,0 Z" fill="none" stroke="#C9D4F5" stroke-width=".07" stroke-linecap="round"/>'; },
      extra: function () {   // 어두운 마구간 안, 건초 더미 뒤
        var o = P(4.6, 21, 1.75), q = P(4.6, 21 - 1.56, 0);
        var front = '<ellipse cx="0" cy="-12" rx="17" ry="17" fill="#1A1320" opacity=".42"/>' + face('R', [o[0] - q[0], o[1] - q[1]]) + '<path d="M.45,1.75 q.3,-.5 .75,-.35 q.4,-.25 .8,.35 Z" fill="#E2B04A"/><path d="M.8,1.75 q.1,-.3 .3,-.32 M1.5,1.75 q-.02,-.26 .16,-.3" fill="none" stroke="#B8872E" stroke-width=".04"/></g>';
        return giftSvg('g22', q[0], q[1] - 4, { lv: 2, ns: 1, hy: -16, over: front });
      }
    });
    var rp = P(6.65, 19.75); V.add(6.3, 19.4, 7.0, 20.1, at(rp, rudolph(rp[0], rp[1])));
    g('g13', 4.74, 21.28, { lv: 1 });    // 건초 뒤
    V.sprite(5.02, 21.62, hay(), .28);
    V.sprite(6.35, 21.55, trough(), .3);
    fence(4.4, 22.35, 7.7, 22.35, 1.1); fence(7.7, 22.35, 7.7, 19.1, 1.08);

    /* ── 광장: 큰 트리, 가로등, 벤치, 표지판 ── */
    bigTree(12.5, 12.5, 'g23');
    [[14.65, 14.65], [14.65, 10.35], [10.35, 14.65], [20.3, 13.5], [13.5, 21.2], [5.9, 13.3], [15.2, 18.0], [3.9, 12.05], [12.9, 8.3]].forEach(function (l) { lamp(l[0], l[1]); });
    var bp = P(10.75, 13.55); V.add(10.4, 13.2, 11.1, 13.9, at(bp, bench('g02', bp[0], bp[1])));
    V.sprite(15.05, 11.25, signpost(), .15);
    g('g01', 13.62, 12.92, { lv: 0 });

    /* ── 눈사람 ── */
    V.sprite(15.75, 15.85, snowman(1), .3); g('g03', 16.5, 15.55, { lv: 0 });
    g('g12', 13.45, 20.35, { lv: 1 });   // 눈사람 뒤
    V.sprite(13.95, 20.3, snowman(2), .3, .86);

    /* ── 연못 ── */
    g('g05', 18.9, 18.55, { lv: 0 });
    g('g15', 16.06, 20.64, { lv: 1 });   // 바위 뒤
    V.sprite(16.35, 20.95, rock(1), .3);
    V.sprite(21.0, 20.55, rock(.75), .22); V.sprite(17.0, 16.75, rock(.6), .2);
    V.sprite(20.6, 17.0, reeds(), .1); V.sprite(16.2, 18.4, reeds(), .1); V.sprite(19.9, 21.4, reeds(), .1); V.sprite(15.75, 20.45, reeds(), .1);

    /* ── 우물 ── */
    V.sprite(9.2, 24.0, well(), .35); g('g08', 9.95, 24.4, { lv: 0 });

    /* ── 숲: 여러 종류의 나무를 섞어 배치 ── */
    g('g10', 21.42, 3.22, { lv: 1 });    // 숲 속 나무 뒤
    g('g18', 23.2, 22.8, { lv: 1 });    // 눈더미에 파묻힘
    V.sprite(23.52, 23.17, mound(1.05), .2);
    var trees = [
      [1.2, 15.6, 1.2, 'F'], [1.5, 17.4, 1.15, 'S'], [.9, 13.6, 1.0, 'A'],
      [22.0, 3.1, 1.3, 'A'], [23.4, 4.5, 1.15, 'F'], [24.4, 2.7, 1.1, 'S'], [19.8, 2.9, 1.05, 'B'], [20.8, 5.0, .9, 'Y'],
      [22.7, 22.3, 1.0, 'Y'], [24.7, 22.4, 1.1, 'F'], [22.3, 24.4, 1.25, 'S'], [24.4, 21.4, .9, 'Y'], [20.9, 24.5, 1.05, 'A'],
      [24.0, 8.0, 1.15, 'S'], [24.6, 10.4, .95, 'A'], [23.3, 9.5, .85, 'Y'],
      [15.3, 24.3, 1.1, 'A'], [16.8, 23.5, .95, 'F'], [14.5, 23.0, .8, 'Y'],
      [2.3, 23.6, 1.2, 'A'], [3.7, 24.4, 1.0, 'S'], [1.3, 22.4, .95, 'F'], [5.9, 24.5, 1.1, 'B'], [7.7, 24.7, .85, 'Y'],
      [3.3, 3.4, 1.3, 'S'], [4.6, 4.2, 1.05, 'F'], [5.5, 2.6, 1.15, 'B'], [3.2, 5.6, .95, 'Y'],
      [15.2, 2.3, 1.2, 'F'], [16.2, 3.6, 1.0, 'S'], [15.9, 9.2, .8, 'Y'], [9.3, 15.6, .9, 'C'],
      [20.3, 15.4, .8, 'Y'], [24.9, 13.0, 1.0, 'F'], [.9, 20.0, 1.05, 'A']
    ];
    var fixed = trees.length, types = ['A', 'F', 'S', 'B', 'A', 'Y', 'C'];
    for (i = 0; i < 17; i++) {
      trees.push([.6 + rnd() * 1.3, 1.0 + i * 1.5 + rnd() * .7, .85 + rnd() * .55, types[Math.floor(rnd() * types.length)]]);
      trees.push([1.9 + i * 1.42 + rnd() * .7, .55 + rnd() * 1.3, .85 + rnd() * .55, types[Math.floor(rnd() * types.length)]]);
    }
    var placed = [];
    trees.forEach(function (t, idx) {
      if (idx >= fixed && blocked(t[0], t[1], .6)) return;
      if (t[0] < .4 || t[1] < .4 || t[0] > 25.3 || t[1] > 25.3) return;
      for (var k = 0; k < placed.length; k++) if (Math.hypot(placed[k][0] - t[0], placed[k][1] - t[1]) < .95) return;
      if (idx >= fixed) for (var q = 0; q < GIFT_KEEP.length; q++) if (Math.hypot(GIFT_KEEP[q][0] - t[0], GIFT_KEEP[q][1] - t[1]) < 1.4) return;
      placed.push(t);
      V.sprite(t[0], t[1], pine(t[3]), .28, t[2]);
    });
    [[18.2, 4.2, 1, 1], [1.0, 9.6, .95, 0], [25.0, 19.2, 1.05, 1], [13.7, 24.9, .9, 0], [25.0, 6.2, .9, 0]].forEach(function (t) { V.sprite(t[0], t[1], bareTree(t[3]), .2, t[2]); });
    [[7.3, 7.6, 1, 1], [12.3, 7.5, .9, 1], [16.1, 12.0, .85, 0], [21.6, 17.9, .9, 1], [11.9, 21.1, .85, 1], [1.6, 11.9, .9, 0], [19.2, 16.2, .8, 0], [14.2, 16.9, .85, 1], [6.6, 12.0, .8, 1]].forEach(function (t) { V.sprite(t[0], t[1], bush(t[3]), .2, t[2]); });

    /* 눈더미 */
    for (i = 0; i < 24; i++) {
      var mx = 1.5 + rnd() * 23, my = 1.5 + rnd() * 23, ok = !blocked(mx, my, .5);
      for (var q2 = 0; ok && q2 < GIFT_KEEP.length; q2++) if (Math.hypot(GIFT_KEEP[q2][0] - mx, GIFT_KEEP[q2][1] - my) < 1.1) ok = false;
      if (ok) V.sprite(mx, my, mound(.5 + rnd() * .7), .2);
    }
    /* 가장자리 울타리 */
    fence(3.2, 25.55, 25.55, 25.55, 1.3); fence(25.55, 25.55, 25.55, 3.2, 1.3);

    /* 눈 위의 발자국과 썰매 자국 */
    tracks(14.2, 5.0, 17.4, 1.3);
    footprints([[9.6, 7.5], [10.6, 8.2], [12.2, 7.5], [12.9, 6.6]]);
    footprints([[14.3, 6.0], [16.6, 5.4], [19.4, 4.2], [21.2, 3.5]]);
    footprints([[13.6, 15.1], [14.8, 15.9], [15.4, 16.1]]);
    footprints([[5.3, 15.3], [4.6, 16.0], [5.6, 16.9], [6.6, 16.0], [5.9, 15.3]]);
    footprints([[20.9, 19.6], [21.9, 20.9], [23.0, 22.5]]);
    footprints([[12.9, 19.0], [13.5, 19.6], [13.5, 20.0]]);
    footprints([[21.9, 17.9], [20.8, 18.3]]);
    footprints([[5.2, 19.6], [6.0, 20.4], [5.6, 21.2], [6.8, 21.0]], { hoof: 1, step: .3, gap: .07 });
  }

  function roads() {
    var d = '', ptsArr = [];
    ROAD_SEGS.forEach(function (r) {
      d += 'M' + r[0] + ',' + r[1] + ' L' + r[2] + ',' + r[3] + ' ';
      for (var t = 0; t <= 1.001; t += .2) ptsArr.push([r[0] + (r[2] - r[0]) * t, r[1] + (r[3] - r[1]) * t]);
    });
    return { d: d, circles: [PLAZA], pts: ptsArr };
  }

  function sceneDefs() {
    return '<defs><radialGradient id="gNose"><stop offset="0" stop-color="#FF6B6B" stop-opacity=".9"/><stop offset="1" stop-color="#FF4D4D" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gStack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C87A62"/><stop offset=".45" stop-color="#B0604E"/><stop offset="1" stop-color="#7C3F3A"/></linearGradient></defs>';
  }

  function build(svg) {
    S.items.length = 0; S.pools.length = 0; S.lights.length = 0; S.smokes.length = 0; S.glows.length = 0; S.gifts.length = 0; S.decals.length = 0;
    layout();
    var html = V.defs() + sceneDefs() + V.ground(roads()) + pond(POND[0], POND[1], POND[2]);
    html += '<g transform="matrix(' + [TW / 2, TH / 2, -TW / 2, TH / 2, V.OX, V.OY].join(' ') + ')">' + S.decals.join('') + '</g>' + V.groundPools();
    V.sortItems().forEach(function (it) { html += it.svg; });
    svg.setAttribute('viewBox', '0 0 ' + V.W + ' ' + V.H);
    svg.setAttribute('width', V.W); svg.setAttribute('height', V.H);
    svg.innerHTML = html;
  }

  function giftPreview(pal) {
    return '<svg viewBox="-36 -64 72 82" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + giftArt(PAL[pal % PAL.length]) + '</svg>';
  }
  function setTaken(svg, id) {
    var g = svg.querySelector('.gift[data-id="' + id + '"]');
    if (!g || g.classList.contains('taken')) return;
    g.classList.add('taken');
    g.querySelector('.gift-in').innerHTML = giftArt(PAL_TAKEN, true, g.hasAttribute('data-ns'));
  }
  function resetGifts(svg) {
    Array.prototype.forEach.call(svg.querySelectorAll('.gift'), function (g) {
      g.classList.remove('taken');
      g.querySelector('.gift-in').innerHTML = giftArt(PAL[+g.getAttribute('data-pal')], false, g.hasAttribute('data-ns'));
    });
  }

  window.Village = {
    W: V.W, H: V.H, build: build, lights: S.lights, smokes: S.smokes, glows: S.glows, gifts: S.gifts,
    giftPreview: giftPreview, setTaken: setTaken, resetGifts: resetGifts, PAL: PAL,
    focus: { santa: P(9.5, 5.5, 1.6), plaza: P(12.5, 12.5, 3), all: [V.W / 2, 940] }
  };
})();
