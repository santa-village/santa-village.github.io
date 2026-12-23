/* 산타마을의 사라진 선물 — 마을 일러스트 엔진 (아이소메트릭 SVG)
   모든 그림은 이 프로젝트를 위해 직접 그린 벡터 일러스트입니다. */
(function () {
  'use strict';

  var TW = 80, TH = 40, HZ = 42;
  var W = 2400, H = 1700, OX = 1200, OY = 400, N = 26;

  function P(x, y, z) { return [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2 - (z || 0) * HZ]; }
  function f(n) { return Math.round(n * 10) / 10; }
  function pt(p) { return f(p[0]) + ',' + f(p[1]); }
  function pts(a) { return a.map(pt).join(' '); }
  function poly(a, fill, extra) { return '<polygon points="' + pts(a) + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

  function h2r(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function r2h(r) { return '#' + r.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { a = h2r(a); b = h2r(b); return r2h([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  function dark(c, t) { return mix(c, '#141B45', t); }
  function light(c, t) { return mix(c, '#FFFFFF', t); }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- 수집기 ---------- */
  var S = {
    items: [],     // 깊이 정렬 대상 {x0,x1,y0,y1,svg}
    pools: [],     // 바닥 조명 [gx,gy,r,alpha]
    lights: [],    // 반짝이는 전구 {x,y,c,ph}
    smokes: [],    // 굴뚝 연기 {x,y}
    glows: [],     // 은은한 빛 {x,y,r,c}
    gifts: [],     // 선물 {id,x,y,pal,level}
    decals: []     // 눈 위 발자국·썰매 자국 (격자 좌표계 SVG)
  };
  var BULBS = ['#FF5B5B', '#FFD34D', '#5BE08F', '#5BB8FF', '#FF8FD8'];

  function add(x0, y0, x1, y1, svg) { S.items.push({ x0: x0, y0: y0, x1: x1, y1: y1, svg: svg }); }
  function sprite(x, y, svg, foot, scale) {
    var p = P(x, y), r = foot == null ? 0.3 : foot;
    add(x - r, y - r, x + r, y + r, '<g transform="translate(' + pt(p) + ')' + (scale && scale !== 1 ? ' scale(' + scale + ')' : '') + '">' + svg + '</g>');
    return p;
  }

  /* ---------- 공용 정의 ---------- */
  function defs() {
    return '<defs>' +
      '<linearGradient id="gWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3C0"/><stop offset=".55" stop-color="#FFCB63"/><stop offset="1" stop-color="#FF9F3D"/></linearGradient>' +
      '<radialGradient id="gGlow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".62"/><stop offset=".5" stop-color="#FFBE66" stop-opacity=".22"/><stop offset="1" stop-color="#FFB050" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gPool"><stop offset="0" stop-color="#FFD58A" stop-opacity=".6"/><stop offset=".55" stop-color="#FFC06A" stop-opacity=".22"/><stop offset="1" stop-color="#FFB050" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gHalo"><stop offset="0" stop-color="#FFF0BF" stop-opacity=".95"/><stop offset=".3" stop-color="#FFD27A" stop-opacity=".5"/><stop offset="1" stop-color="#FFB85C" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gRoofL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D6E2FB"/></linearGradient>' +
      '<linearGradient id="gRoofR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9F0FF"/><stop offset="1" stop-color="#B7C8EE"/></linearGradient>' +
      '<linearGradient id="gAO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1440" stop-opacity=".42"/><stop offset="1" stop-color="#0E1440" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="gPineA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3C9C78"/><stop offset=".55" stop-color="#2A7A60"/><stop offset="1" stop-color="#1B5A4C"/></linearGradient>' +
      '<linearGradient id="gPineB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E8F8A"/><stop offset=".55" stop-color="#2B6E72"/><stop offset="1" stop-color="#1C5060"/></linearGradient>' +
      '<linearGradient id="gPineC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4AA56C"/><stop offset=".55" stop-color="#2F8556"/><stop offset="1" stop-color="#1F6347"/></linearGradient>' +
      '<linearGradient id="gTSnow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C6D6F6"/></linearGradient>' +
      '<radialGradient id="gBall" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#E3ECFF"/><stop offset="1" stop-color="#A9BCEB"/></radialGradient>' +
      '<radialGradient id="gIce" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#C9EEFF"/><stop offset=".6" stop-color="#8CC4F2"/><stop offset="1" stop-color="#5E93DC"/></radialGradient>' +
      '<linearGradient id="gCliffL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9BEEE"/><stop offset=".5" stop-color="#6E86CE"/><stop offset="1" stop-color="#3D4F9E"/></linearGradient>' +
      '<linearGradient id="gCliffR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FA6DF"/><stop offset=".5" stop-color="#566DB9"/><stop offset="1" stop-color="#2F3F88"/></linearGradient>' +
      '<radialGradient id="gUnder"><stop offset="0" stop-color="#7FA2FF" stop-opacity=".35"/><stop offset="1" stop-color="#7FA2FF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gTop" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#E4ECFE"/><stop offset=".65" stop-color="#CBD8F6"/><stop offset="1" stop-color="#AEBFEA"/></radialGradient>' +
      '<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset="1" stop-color="#F2A93B"/></linearGradient>' +
      '<pattern id="pCob" width="1" height="1" patternUnits="userSpaceOnUse">' +
        '<rect width="1" height="1" fill="#8793C2"/>' +
        '<rect x=".04" y=".05" width=".42" height=".27" rx=".1" fill="#B6C1E2"/><rect x=".52" y=".04" width=".44" height=".3" rx=".1" fill="#A6B2D8"/>' +
        '<rect x=".0" y=".39" width=".25" height=".26" rx=".1" fill="#A9B5DA"/><rect x=".31" y=".4" width=".4" height=".25" rx=".1" fill="#C3CCE9"/><rect x=".77" y=".41" width=".23" height=".25" rx=".1" fill="#B0BBDD"/>' +
        '<rect x=".05" y=".72" width=".36" height=".24" rx=".1" fill="#BCC6E5"/><rect x=".47" y=".71" width=".49" height=".25" rx=".1" fill="#A3AED6"/>' +
      '</pattern>' +
      '</defs>';
  }

  /* ---------- 지면 ---------- */
  function ground(roads) {
    var A = P(0, 0), B = P(N, 0), C = P(N, N), D = P(0, N), rnd = rng(77), s = '', i;
    // 섬 아래 빛
    s += '<ellipse cx="' + OX + '" cy="' + f(C[1] + 150) + '" rx="1040" ry="130" fill="url(#gUnder)"/>';
    // 얼음 절벽
    s += poly([[C[0] - 430, C[1] - 60], [C[0] - 300, C[1] + 170], [C[0] - 150, C[1] + 120], [C[0] - 30, C[1] + 260], [C[0] + 110, C[1] + 150], [C[0] + 250, C[1] + 210], [C[0] + 420, C[1] - 40]], '#2B3A84', 'stroke="#2B3A84" stroke-width="30" stroke-linejoin="round"');
    s += poly([[C[0] - 300, C[1] + 170], [C[0] - 150, C[1] + 120], [C[0] - 30, C[1] + 260], [C[0] - 200, C[1] + 40]], '#3D4FA0', 'opacity=".7"');
    var L = [D, [D[0] + 46, D[1] + 62], [D[0] + 210, D[1] + 128], [D[0] + 430, D[1] + 150], [C[0] - 330, C[1] + 92], [C[0] - 130, C[1] + 142], [C[0], C[1] + 110], C];
    var R = [B, [B[0] - 46, B[1] + 62], [B[0] - 220, B[1] + 134], [B[0] - 450, B[1] + 146], [C[0] + 310, C[1] + 96], [C[0] + 120, C[1] + 138], [C[0], C[1] + 110], C];
    s += poly(L, 'url(#gCliffL)', 'stroke="url(#gCliffL)" stroke-width="40" stroke-linejoin="round"');
    s += poly(R, 'url(#gCliffR)', 'stroke="url(#gCliffR)" stroke-width="40" stroke-linejoin="round"');
    // 절벽 결(면)
    for (i = 0; i < 9; i++) {
      var t = (i + .5) / 9, a = lerp(D, C, t), b = lerp(B, C, t);
      var dl = 40 + rnd() * 60, dr = 40 + rnd() * 60;
      s += '<path d="M' + pt([a[0], a[1] + 14]) + ' l' + f(18 + rnd() * 20) + ',' + f(dl) + ' l' + f(30 + rnd() * 30) + ',' + f(-dl * .55) + ' Z" fill="#C9D8FA" opacity=".28"/>';
      s += '<path d="M' + pt([b[0], b[1] + 14]) + ' l' + f(-18 - rnd() * 20) + ',' + f(dr) + ' l' + f(-30 - rnd() * 30) + ',' + f(-dr * .55) + ' Z" fill="#1E2A70" opacity=".22"/>';
    }
    // 고드름
    for (i = 0; i < 46; i++) {
      var tt = rnd(), e = rnd() < .5 ? lerp(D, C, tt) : lerp(B, C, tt), len = 16 + rnd() * 34, wI = 4 + rnd() * 4;
      s += '<path d="M' + f(e[0] - wI) + ',' + f(e[1] + 26) + ' L' + f(e[0] + wI) + ',' + f(e[1] + 26) + ' L' + f(e[0]) + ',' + f(e[1] + 26 + len) + ' Z" fill="#EAF3FF" opacity=".85"/>';
    }
    // 눈 두께 + 윗면
    var dia = [A, B, C, D];
    s += '<polygon points="' + pts(dia.map(function (p) { return [p[0], p[1] + 22]; })) + '" fill="#93A7DE" stroke="#93A7DE" stroke-width="64" stroke-linejoin="round"/>';
    s += '<polygon points="' + pts(dia) + '" fill="url(#gTop)" stroke="#C3D1F3" stroke-width="64" stroke-linejoin="round"/>';
    // 앞쪽 눈 처마 물결
    [[D, C], [C, B]].forEach(function (seg) {
      var n = 26, d = '';
      for (var k = 0; k < n; k++) {
        var p0 = lerp(seg[0], seg[1], k / n), p1 = lerp(seg[0], seg[1], (k + 1) / n), pm = lerp(p0, p1, .5);
        d += (k ? ' ' : 'M' + f(p0[0]) + ',' + f(p0[1] + 30)) + ' Q' + f(pm[0]) + ',' + f(pm[1] + 44 + rnd() * 16) + ' ' + f(p1[0]) + ',' + f(p1[1] + 30);
      }
      s += '<path d="' + d + ' L' + f(seg[1][0]) + ',' + f(seg[1][1]) + ' L' + f(seg[0][0]) + ',' + f(seg[0][1]) + ' Z" fill="#C3D1F3"/>';
    });

    // 지면(격자 좌표계) 장식
    s += '<g transform="matrix(' + [TW / 2, TH / 2, -TW / 2, TH / 2, OX, OY].join(' ') + ')">';
    for (i = 0; i < 46; i++) {
      var gx = 1 + rnd() * (N - 2), gy = 1 + rnd() * (N - 2), rr = .7 + rnd() * 1.7;
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(rr) + '" fill="' + (rnd() < .55 ? '#FFFFFF' : '#B9C9F0') + '" opacity="' + f(.16 + rnd() * .2) + '"/>';
    }
    // 길: 눈둑 → 돌길
    s += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    s += '<path d="' + roads.d + '" stroke="#F6F9FF" stroke-width="1.95" opacity=".9"/>';
    s += '<path d="' + roads.d + '" stroke="#7E8ABB" stroke-width="1.5"/>';
    s += '<path d="' + roads.d + '" stroke="url(#pCob)" stroke-width="1.36"/>';
    s += '</g>';
    roads.circles.forEach(function (c) {
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] + .3) + '" fill="#F6F9FF" opacity=".9"/>';
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] + .07) + '" fill="#7E8ABB"/>';
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="url(#pCob)"/>';
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] * .62) + '" fill="none" stroke="#DCE4F8" stroke-width=".12" opacity=".55"/>';
    });
    // 길 위에 흩날린 눈
    for (i = 0; i < 60; i++) {
      var q = roads.pts[Math.floor(rnd() * roads.pts.length)];
      s += '<ellipse cx="' + f(q[0] + (rnd() - .5) * 1.5) + '" cy="' + f(q[1] + (rnd() - .5) * 1.5) + '" rx="' + f(.12 + rnd() * .3) + '" ry="' + f(.1 + rnd() * .22) + '" fill="#F4F8FF" opacity="' + f(.5 + rnd() * .4) + '"/>';
    }
    s += '</g>';
    // 눈 반짝임
    for (i = 0; i < 170; i++) {
      var sx = 1 + rnd() * (N - 2), sy = 1 + rnd() * (N - 2), sp = P(sx, sy);
      s += '<circle cx="' + f(sp[0]) + '" cy="' + f(sp[1]) + '" r="' + f(.7 + rnd() * 1.1) + '" fill="#FFFFFF" opacity="' + f(.35 + rnd() * .55) + '"/>';
    }
    return s;
  }

  function groundPools() {
    var s = '<g transform="matrix(' + [TW / 2, TH / 2, -TW / 2, TH / 2, OX, OY].join(' ') + ')">';
    S.pools.forEach(function (p) {
      s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(p[2]) + '" fill="url(#gPool)"' + (p[3] ? ' opacity="' + p[3] + '"' : '') + '/>';
    });
    return s + '</g>';
  }

  /* ---------- 눈 처마 / 전구 줄 ---------- */
  function snowLip(p1, p2, rnd, thick) {
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.sqrt(dx * dx + dy * dy);
    var n = Math.max(3, Math.round(len / 24));
    var d = 'M' + f(p1[0]) + ',' + f(p1[1] - thick) + ' L' + f(p2[0]) + ',' + f(p2[1] - thick) + ' L' + f(p2[0]) + ',' + f(p2[1] + 2);
    for (var i = n; i > 0; i--) {
      var t1 = (i - 1) / n, tm = (i - .5) / n, drop = 4 + rnd() * 8;
      d += ' Q' + f(p1[0] + dx * tm) + ',' + f(p1[1] + dy * tm + drop + 4) + ' ' + f(p1[0] + dx * t1) + ',' + f(p1[1] + dy * t1 + 2);
    }
    return d + ' Z';
  }

  function stringLights(p1, p2, sag, phase) {
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.sqrt(dx * dx + dy * dy);
    var n = Math.max(2, Math.round(len / 62)), d = 'M' + pt(p1), dots = '', k = phase || 0;
    for (var i = 0; i < n; i++) {
      var A = lerp(p1, p2, i / n), B = lerp(p1, p2, (i + 1) / n), C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + sag * 2];
      d += ' Q' + pt(C) + ' ' + pt(B);
      [.2, .5, .8].forEach(function (t) {
        var x = (1 - t) * (1 - t) * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0];
        var y = (1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1] + 3;
        var c = BULBS[k % BULBS.length];
        dots += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="3.6" fill="' + c + '"/><circle cx="' + f(x - 1) + '" cy="' + f(y - 1.2) + '" r="1.1" fill="#FFFFFF" opacity=".85"/>';
        S.lights.push({ x: x, y: y, c: c, ph: k * 1.7 });
        k++;
      });
    }
    return '<path d="' + d + '" fill="none" stroke="#232A55" stroke-width="1.3"/>' + dots;
  }

  /* ---------- 벽면(파사드) 부품: 면 좌표계 (u: 가로, v: 위→아래, 단위=격자) ---------- */
  var F = {
    win: function (u, v, w, hh, o) {
      o = o || {};
      var fr = o.frame || '#5A3A2B', x = u - w / 2, s = '';
      s += '<ellipse cx="' + u + '" cy="' + (v + hh / 2) + '" rx="' + (w * 1.35) + '" ry="' + (hh * 1.25) + '" fill="url(#gGlow)"/>';
      if (o.shutter) {
        s += '<rect x="' + (x - .3) + '" y="' + (v - .04) + '" width=".26" height="' + (hh + .08) + '" rx=".03" fill="' + o.shutter + '"/>';
        s += '<rect x="' + (x + w + .04) + '" y="' + (v - .04) + '" width=".26" height="' + (hh + .08) + '" rx=".03" fill="' + o.shutter + '"/>';
      }
      if (o.arch) {
        s += '<path d="M' + (x - .07) + ',' + (v + hh + .07) + ' V' + (v + w / 2) + ' A' + (w / 2 + .07) + ',' + (w / 2 + .07) + ' 0 0 1 ' + (x + w + .07) + ',' + (v + w / 2) + ' V' + (v + hh + .07) + ' Z" fill="' + fr + '"/>';
        s += '<path d="M' + x + ',' + (v + hh) + ' V' + (v + w / 2) + ' A' + (w / 2) + ',' + (w / 2) + ' 0 0 1 ' + (x + w) + ',' + (v + w / 2) + ' V' + (v + hh) + ' Z" fill="url(#gWin)"/>';
      } else {
        s += '<rect x="' + (x - .07) + '" y="' + (v - .07) + '" width="' + (w + .14) + '" height="' + (hh + .14) + '" rx=".06" fill="' + fr + '"/>';
        s += '<rect x="' + x + '" y="' + v + '" width="' + w + '" height="' + hh + '" rx=".03" fill="url(#gWin)"/>';
        s += '<path d="M' + x + ',' + v + ' h' + (w * .34) + ' q-' + (w * .05) + ',' + (hh * .5) + ' -' + (w * .34) + ',' + (hh * .62) + ' Z" fill="#F2853A" opacity=".5"/>';
        s += '<path d="M' + (x + w) + ',' + v + ' h-' + (w * .34) + ' q' + (w * .05) + ',' + (hh * .5) + ' ' + (w * .34) + ',' + (hh * .62) + ' Z" fill="#F2853A" opacity=".5"/>';
      }
      s += '<rect x="' + (u - .028) + '" y="' + (o.arch ? v + .05 : v) + '" width=".056" height="' + (o.arch ? hh - .05 : hh) + '" fill="' + fr + '"/>';
      s += '<rect x="' + x + '" y="' + (v + hh * .48) + '" width="' + w + '" height=".056" fill="' + fr + '"/>';
      s += '<rect x="' + (x - .14) + '" y="' + (v + hh + .03) + '" width="' + (w + .28) + '" height=".1" rx=".03" fill="' + light(fr, .15) + '"/>';
      s += '<ellipse cx="' + u + '" cy="' + (v + hh + .03) + '" rx="' + (w / 2 + .15) + '" ry=".075" fill="#F4F8FF"/>';
      return s;
    },
    round: function (u, v, r, fr) {
      fr = fr || '#5A3A2B';
      return '<circle cx="' + u + '" cy="' + v + '" r="' + (r * 2.6) + '" fill="url(#gGlow)"/>' +
        '<circle cx="' + u + '" cy="' + v + '" r="' + (r + .07) + '" fill="' + fr + '"/><circle cx="' + u + '" cy="' + v + '" r="' + r + '" fill="url(#gWin)"/>' +
        '<rect x="' + (u - .025) + '" y="' + (v - r) + '" width=".05" height="' + (r * 2) + '" fill="' + fr + '"/><rect x="' + (u - r) + '" y="' + (v - .025) + '" width="' + (r * 2) + '" height=".05" fill="' + fr + '"/>';
    },
    door: function (u, hWall, w, hh, col, o) {
      o = o || {};
      var x = u - w / 2, v = hWall - hh, fr = o.frame || '#4A2F24', s = '';
      s += '<rect x="' + (x - .1) + '" y="' + (v - .1) + '" width="' + (w + .2) + '" height="' + (hh + .1) + '" rx=".08" fill="' + fr + '"/>';
      s += '<rect x="' + x + '" y="' + v + '" width="' + w + '" height="' + hh + '" rx=".05" fill="' + col + '"/>';
      s += '<rect x="' + (x + .09) + '" y="' + (v + hh * .52) + '" width="' + (w - .18) + '" height="' + (hh * .38) + '" rx=".04" fill="' + dark(col, .25) + '"/>';
      s += '<rect x="' + (x + .12) + '" y="' + (v + .1) + '" width="' + (w - .24) + '" height="' + (hh * .3) + '" rx=".05" fill="url(#gWin)"/>';
      s += '<circle cx="' + (x + w - .14) + '" cy="' + (v + hh * .56) + '" r=".05" fill="#FFD76A"/>';
      if (o.wreath) {
        var wy = v + hh * .24;
        s += '<circle cx="' + u + '" cy="' + wy + '" r=".2" fill="none" stroke="#2C8A57" stroke-width=".13"/>';
        s += '<circle cx="' + u + '" cy="' + wy + '" r=".2" fill="none" stroke="#4FB37A" stroke-width=".05" stroke-dasharray=".06 .1"/>';
        s += '<circle cx="' + (u - .16) + '" cy="' + (wy - .1) + '" r=".04" fill="#FF5B5B"/><circle cx="' + (u + .17) + '" cy="' + (wy + .06) + '" r=".04" fill="#FF5B5B"/><circle cx="' + (u - .05) + '" cy="' + (wy + .2) + '" r=".04" fill="#FF5B5B"/>';
        s += '<path d="M' + u + ',' + (wy - .2) + ' l-.12,-.09 v.18 Z M' + u + ',' + (wy - .2) + ' l.12,-.09 v.18 Z" fill="#E8474C"/>';
      }
      s += '<ellipse cx="' + u + '" cy="' + (v + hh * .5) + '" rx="' + (w * 1.2) + '" ry="' + (hh * .8) + '" fill="url(#gGlow)" opacity=".55"/>';
      return s;
    },
    sign: function (u, v, w, hh, text, bg, fg) {
      return '<rect x="' + (u - w / 2 - .04) + '" y="' + (v - .04) + '" width="' + (w + .08) + '" height="' + (hh + .08) + '" rx=".1" fill="#3A2419"/>' +
        '<rect x="' + (u - w / 2) + '" y="' + v + '" width="' + w + '" height="' + hh + '" rx=".08" fill="' + bg + '"/>' +
        '<g transform="translate(' + u + ',' + (v + hh * .74) + ') scale(.01)"><text text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="' + Math.round(hh * 72) + '" fill="' + fg + '">' + text + '</text></g>' +
        '<ellipse cx="' + u + '" cy="' + (v - .02) + '" rx="' + (w / 2 + .02) + '" ry=".07" fill="#F4F8FF"/>';
    }
  };

  function faceGroup(k, x0, y0, x1, y1, h) {
    var o = k === 'L' ? P(x0, y1, h) : P(x1, y1, h);
    return { open: '<g transform="matrix(' + [TW / 2, (k === 'L' ? 1 : -1) * TH / 2, 0, HZ, f(o[0]), f(o[1])].join(' ') + ')">', len: k === 'L' ? x1 - x0 : y1 - y0 };
  }

  /* ---------- 집 ---------- */
  function house(o) {
    var x0 = o.x0, y0 = o.y0, x1 = o.x1, y1 = o.y1, h = o.h, rh = o.rh, rx = o.ridge === 'x';
    var a0 = rx ? x0 : y0, a1 = rx ? x1 : y1, b0 = rx ? y0 : x0, b1 = rx ? y1 : x1, bm = (b0 + b1) / 2;
    var Q = function (a, b, z) { return rx ? P(a, b, z) : P(b, a, z); };
    var ov = o.ov || .38, oa = o.oa || .3, slope = rh / ((b1 - b0) / 2), he = h - ov * slope, tk = .2;
    var rz = function (b) { return h + rh - Math.abs(b - bm) * slope; };
    var rnd = rng(o.seed || 1), s = '', gable = rx ? 'R' : 'L';
    var wallL = o.wall, wallR = dark(o.wall, .34), roof = o.roof;

    // 바닥 그림자
    s += poly([P(x0, y1), P(x1, y1), P(x1, y0), P(x1 + .9, y0 + .5), P(x1 + .9, y1 + .9), P(x0 + .5, y1 + .9)], '#16205A', 'opacity=".2"');
    // 뒤쪽 지붕
    s += poly([Q(a0 - oa, b0 - ov, he), Q(a1 + oa, b0 - ov, he), Q(a1 + oa, bm, h + rh), Q(a0 - oa, bm, h + rh)], '#A9BBE8');

    ['L', 'R'].forEach(function (k) {
      var fg = faceGroup(k, x0, y0, x1, y1, h), col = k === 'L' ? wallL : wallR, len = fg.len, v, u;
      var ctx = {
        len: len, h: h, k: k, col: col, rh: rh, rnd: rnd,
        pool: function (uu, r, al) { S.pools.push(k === 'L' ? [x0 + uu, y1 + .95, r || 1.4, al] : [x1 + .95, y1 - uu, r || 1.4, al]); },
        at: function (uu, vv) { return k === 'L' ? P(x0 + uu, y1, h - vv) : P(x1, y1 - uu, h - vv); }
      };
      s += fg.open;
      s += '<rect x="0" y="0" width="' + len + '" height="' + h + '" fill="' + col + '"/>';
      if (k === gable) s += '<polygon points="0,.02 ' + len + ',.02 ' + (len / 2) + ',' + (-rh) + '" fill="' + col + '"/>';
      if (o.planks !== false) {
        for (v = (k === gable ? -rh + .3 : .3); v < h - .32; v += .3) {
          var half = v < 0 ? (len / 2) * (1 - (-v) / rh) : len / 2;
          s += '<rect x="' + f(len / 2 - half) + '" y="' + f(v) + '" width="' + f(half * 2) + '" height=".03" fill="#0B1036" opacity=".16"/>';
        }
      }
      s += '<rect x="0" y="0" width="' + len + '" height=".7" fill="url(#gAO)"/>';
      s += '<rect x="0" y="' + (h - .3) + '" width="' + len + '" height=".3" fill="' + (k === 'L' ? '#8C97C4' : '#6A75AA') + '"/>';
      for (u = .1; u < len - .2; u += .42) s += '<rect x="' + f(u) + '" y="' + (h - .26) + '" width=".34" height=".2" rx=".05" fill="' + (k === 'L' ? '#A3AEDA' : '#7F8BC0') + '"/>';
      if (o.trim) {
        s += '<rect x="0" y="0" width=".13" height="' + h + '" fill="' + (k === 'L' ? o.trim : dark(o.trim, .3)) + '"/>';
        s += '<rect x="' + (len - .13) + '" y="0" width=".13" height="' + h + '" fill="' + (k === 'L' ? o.trim : dark(o.trim, .3)) + '"/>';
      }
      if (k === gable && o.gable) s += o.gable(ctx);
      if (o[k]) s += o[k](ctx);
      // 벽 아래 쌓인 눈
      var d = 'M0,' + (h + .08) + ' L0,' + (h - .1);
      for (u = 0; u < len - .01; u += .5) d += ' Q' + f(u + .25) + ',' + f(h - .16 - rnd() * .2) + ' ' + f(Math.min(len, u + .5)) + ',' + f(h - .06 - rnd() * .06);
      s += '<path d="' + d + ' L' + len + ',' + (h + .08) + ' Z" fill="#EDF3FF"/>';
      s += '</g>';
    });

    // 앞쪽 지붕: 지붕색 기와 위로 눈이 덮인 모습
    var E1 = Q(a0 - oa, b1 + ov, he), E2 = Q(a1 + oa, b1 + ov, he), R1 = Q(a0 - oa, bm, h + rh), R2 = Q(a1 + oa, bm, h + rh), E0 = Q(a1 + oa, b0 - ov, he);
    var rc = rx ? light(roof, .1) : dark(roof, .2), rcd = dark(rc, .34), cover = o.snow == null ? .6 : o.snow, i;
    var edge = function (ta, c) { return lerp(lerp(R1, E1, c), lerp(R2, E2, c), ta); };
    s += poly([E1, E2, R2, R1], rc);
    var rows = Math.max(4, Math.round(Math.hypot(E1[0] - R1[0], E1[1] - R1[1]) / 19)), cols = Math.max(4, Math.round((a1 - a0 + oa * 2) * 2.1));
    for (i = 1; i < rows; i++) {
      var tr = i / rows;
      if (tr < cover - .16) continue;
      s += '<line x1="' + f(edge(0, tr)[0]) + '" y1="' + f(edge(0, tr)[1]) + '" x2="' + f(edge(1, tr)[0]) + '" y2="' + f(edge(1, tr)[1]) + '" stroke="' + rcd + '" stroke-width="2.2" opacity=".6"/>';
      for (var j = 0; j < cols; j++) {
        var tj = (j + (i % 2 ? .5 : 0)) / cols, pa = edge(tj, tr), pb = edge(tj, Math.min(1, tr + 1 / rows));
        if (tj > 0 && tj < 1) s += '<line x1="' + f(pa[0]) + '" y1="' + f(pa[1]) + '" x2="' + f(pb[0]) + '" y2="' + f(pb[1]) + '" stroke="' + rcd + '" stroke-width="1.4" opacity=".42"/>';
      }
    }
    s += poly([edge(0, .82), edge(1, .82), E2, E1], '#0E1440', 'opacity=".1"');
    if (cover > 0) {
      var nW = Math.max(3, Math.round(Math.hypot(E2[0] - E1[0], E2[1] - E1[1]) / 46)), cs = [], dS;
      for (i = 0; i <= nW; i++) cs.push(Math.max(.2, Math.min(.9, cover + (rnd() - .5) * .2)));
      dS = 'M' + pt(R1) + ' L' + pt(R2) + ' L' + pt(edge(1, cs[nW]));
      for (i = nW; i > 0; i--) dS += ' Q' + pt(edge((i - .5) / nW, Math.min(.97, (cs[i] + cs[i - 1]) / 2 + .15))) + ' ' + pt(edge((i - 1) / nW, cs[i - 1]));
      dS += ' Z';
      s += '<path d="' + dS + '" fill="#7A8FC9" opacity=".6" transform="translate(0,5)"/>';
      s += '<path d="' + dS + '" fill="' + (rx ? 'url(#gRoofL)' : 'url(#gRoofR)') + '"/>';
      for (i = 0; i < 3; i++) {
        var ta = .14 + rnd() * .72, tb = .12 + rnd() * Math.max(.05, cover - .3), c0 = edge(ta, tb);
        s += '<ellipse cx="' + f(c0[0]) + '" cy="' + f(c0[1]) + '" rx="' + f(14 + rnd() * 14) + '" ry="' + f(4 + rnd() * 3) + '" fill="' + (rx ? '#C8D7F7' : '#A5B8E6') + '" opacity=".45"/>';
      }
    }
    // 처마 띠(지붕색) + 고드름 + 눈 처마
    var eCol = rx ? roof : dark(roof, .3), bCol = rx ? dark(roof, .3) : roof;
    var E1d = Q(a0 - oa, b1 + ov, he - tk), E2d = Q(a1 + oa, b1 + ov, he - tk);
    s += poly([E1, E2, E2d, E1d], eCol);
    var nI = Math.round((a1 - a0) * (o.icing ? 0 : 2.2));
    for (i = 0; i < nI; i++) {
      var ti = rnd(), ip = lerp(E1d, E2d, ti), il = 6 + rnd() * 12;
      s += '<path d="M' + f(ip[0] - 2.4) + ',' + f(ip[1]) + ' L' + f(ip[0] + 2.4) + ',' + f(ip[1]) + ' L' + f(ip[0]) + ',' + f(ip[1] + il) + ' Z" fill="#E6F0FF" opacity=".9"/>';
    }
    // 박공 띠
    var Rd = Q(a1 + oa, bm, h + rh - tk * 1.25), E2dd = Q(a1 + oa, b1 + ov, he - tk * 1.25), E0d = Q(a1 + oa, b0 - ov, he - tk * 1.25);
    s += poly([E2, R2, E0, E0d, Rd, E2dd], bCol);
    var gc = Math.min(1, cover + .08);
    s += '<polyline points="' + pts([lerp(R2, E2, gc), R2, lerp(R2, E0, gc)]) + '" fill="none" stroke="' + (rx ? '#DDE7FB' : '#FFFFFF') + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
    if (o.icing) { // 과자집: 처마와 박공에 아이싱 물결 + 사탕 장식
      [[E2, R2, 0], [R2, E0, 0], [E1, E2, 1]].forEach(function (sg) {
        var nS = Math.max(3, Math.round(Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]) / 14));
        for (var q = 0; q < nS; q++) {
          var ps = lerp(sg[0], sg[1], (q + .5) / nS);
          s += '<circle cx="' + f(ps[0]) + '" cy="' + f(ps[1] + 4) + '" r="7.4" fill="#FFFFFF"/>';
          if (sg[2] && q % 2 === 0) s += '<circle cx="' + f(ps[0]) + '" cy="' + f(ps[1] + 14) + '" r="4" fill="' + BULBS[(q / 2) % 5] + '"/><circle cx="' + f(ps[0] - 1.2) + '" cy="' + f(ps[1] + 12.8) + '" r="1.2" fill="#FFFFFF" opacity=".8"/>';
        }
      });
    }
    s += '<path d="' + snowLip(E1, E2, rnd, 3) + '" fill="#B9C9EE" transform="translate(0,3)"/>';
    s += '<path d="' + snowLip(E1, E2, rnd, 3) + '" fill="' + (rx ? '#FFFFFF' : '#E9F0FF') + '"/>';
    s += '<line x1="' + f(R1[0]) + '" y1="' + f(R1[1]) + '" x2="' + f(R2[0]) + '" y2="' + f(R2[1]) + '" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>';
    // 전구 줄
    if (o.lights !== false) s += stringLights(Q(a0 - oa, b1 + ov, he - tk - .08), Q(a1 + oa, b1 + ov, he - tk - .08), 5, o.seed || 0);

    var hook = { Q: Q, rz: rz, P: P, h: h, rh: rh, he: he, bm: bm, a0: a0, a1: a1, b0: b0, b1: b1, edge: edge };
    if (o.pre) s += o.pre(hook);
    // 굴뚝
    if (o.chimney) {
      var c = o.chimney, ca = c.a, cw = c.w || .7, cd = c.d || .7, top = h + rh + (c.up || .75), cb = c.b == null ? bm : c.b;
      var brick = c.col || '#9A5548', bl = rx ? brick : dark(brick, .32), br = rx ? dark(brick, .32) : brick;
      // +b 면, +a 면
      s += poly([Q(ca - cw / 2, cb + cd / 2, rz(cb + cd / 2) - .1), Q(ca + cw / 2, cb + cd / 2, rz(cb + cd / 2) - .1), Q(ca + cw / 2, cb + cd / 2, top), Q(ca - cw / 2, cb + cd / 2, top)], bl);
      s += poly([Q(ca + cw / 2, cb - cd / 2, rz(cb - cd / 2) - .1), Q(ca + cw / 2, cb, rz(cb) - .1), Q(ca + cw / 2, cb + cd / 2, rz(cb + cd / 2) - .1), Q(ca + cw / 2, cb + cd / 2, top), Q(ca + cw / 2, cb - cd / 2, top)], br);
      var g = .12;
      s += poly([Q(ca - cw / 2 - g, cb + cd / 2 + g, top - .16), Q(ca + cw / 2 + g, cb + cd / 2 + g, top - .16), Q(ca + cw / 2 + g, cb + cd / 2 + g, top + .04), Q(ca - cw / 2 - g, cb + cd / 2 + g, top + .04)], light(bl, .12));
      s += poly([Q(ca + cw / 2 + g, cb - cd / 2 - g, top - .16), Q(ca + cw / 2 + g, cb + cd / 2 + g, top - .16), Q(ca + cw / 2 + g, cb + cd / 2 + g, top + .04), Q(ca + cw / 2 + g, cb - cd / 2 - g, top + .04)], light(br, .1));
      var tc = Q(ca, cb, top + .1);
      s += '<ellipse cx="' + f(tc[0]) + '" cy="' + f(tc[1]) + '" rx="' + f((cw + cd) * 21 + 6) + '" ry="' + f((cw + cd) * 10.5 + 5) + '" fill="#FFFFFF"/>';
      s += '<ellipse cx="' + f(tc[0] + 4) + '" cy="' + f(tc[1] + 4) + '" rx="' + f((cw + cd) * 14) + '" ry="' + f((cw + cd) * 6) + '" fill="#CBD9F7" opacity=".7"/>';
      if (!c.noSmoke) S.smokes.push({ x: tc[0], y: tc[1] - 8 });
      o._chimTop = tc; o._chim = { rx: (cw + cd) * 21 + 6, ry: (cw + cd) * 10.5 + 5 };
    }
    // 앞 모서리의 밝은 선(입체감)
    var k0 = P(x1, y1, .3), k1 = P(x1, y1, he - .1);
    s += '<line x1="' + f(k0[0]) + '" y1="' + f(k0[1]) + '" x2="' + f(k1[0]) + '" y2="' + f(k1[1]) + '" stroke="' + light(wallL, .45) + '" stroke-width="2" opacity=".5"/>';
    hook.chimTop = o._chimTop; hook.chim = o._chim;
    if (o.extra) s += o.extra(hook);
    add(x0, y0, x1, y1, s);
  }


  /* ---------- 탑(뾰족지붕) ---------- */
  function tower(o) {
    var x0 = o.x0, y0 = o.y0, x1 = o.x1, y1 = o.y1, h = o.h, rh = o.rh, ov = o.ov || .2, rnd = rng(o.seed || 5), s = '';
    var wallL = o.wall, wallR = dark(o.wall, .34), roof = o.roof, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, he = h - .1, ap = P(cx, cy, h + rh);
    s += poly([P(x0, y1), P(x1, y1), P(x1, y0), P(x1 + .7, y0 + .4), P(x1 + .7, y1 + .7), P(x0 + .4, y1 + .7)], '#16205A', 'opacity=".2"');
    ['L', 'R'].forEach(function (k) {
      var fg = faceGroup(k, x0, y0, x1, y1, h), col = k === 'L' ? wallL : wallR, len = fg.len, v, u;
      s += fg.open + '<rect x="0" y="0" width="' + len + '" height="' + h + '" fill="' + col + '"/>';
      for (v = .3; v < h - .32; v += .3) s += '<rect x="0" y="' + f(v) + '" width="' + len + '" height=".03" fill="#0B1036" opacity=".16"/>';
      s += '<rect x="0" y="0" width="' + len + '" height=".7" fill="url(#gAO)"/>';
      s += '<rect x="0" y="' + (h - .3) + '" width="' + len + '" height=".3" fill="' + (k === 'L' ? '#8C97C4' : '#6A75AA') + '"/>';
      if (o.trim) { s += '<rect x="0" y="0" width=".12" height="' + h + '" fill="' + (k === 'L' ? o.trim : dark(o.trim, .3)) + '"/><rect x="' + (len - .12) + '" y="0" width=".12" height="' + h + '" fill="' + (k === 'L' ? o.trim : dark(o.trim, .3)) + '"/>'; }
      if (o[k]) s += o[k]({ len: len, h: h, k: k, col: col, pool: function (uu, r, al) { S.pools.push(k === 'L' ? [x0 + uu, y1 + .8, r || 1.2, al] : [x1 + .8, y1 - uu, r || 1.2, al]); } });
      var d = 'M0,' + (h + .08) + ' L0,' + (h - .1);
      for (u = 0; u < len - .01; u += .5) d += ' Q' + f(u + .25) + ',' + f(h - .16 - rnd() * .18) + ' ' + f(Math.min(len, u + .5)) + ',' + f(h - .06 - rnd() * .06);
      s += '<path d="' + d + ' L' + len + ',' + (h + .08) + ' Z" fill="#EDF3FF"/></g>';
    });
    var A = P(x0 - ov, y1 + ov, he), B = P(x1 + ov, y1 + ov, he), C = P(x1 + ov, y0 - ov, he), cL = light(roof, .1), cR = dark(roof, .22), cover = o.snow == null ? .5 : o.snow, t;
    s += poly([A, B, ap], cL) + poly([B, C, ap], cR);
    for (t = .25; t < 1; t += .19) {
      if (t < cover - .1) continue;
      s += '<polyline points="' + pts([lerp(ap, A, t), lerp(ap, B, t), lerp(ap, C, t)]) + '" fill="none" stroke="' + dark(roof, .45) + '" stroke-width="2" opacity=".55"/>';
    }
    // 꼭대기에 쌓인 눈
    var sA = lerp(ap, A, cover), sB = lerp(ap, B, cover + .08), sC = lerp(ap, C, cover), mAB = lerp(lerp(ap, A, cover + .16), lerp(ap, B, cover + .2), .5), mBC = lerp(lerp(ap, B, cover + .2), lerp(ap, C, cover + .14), .5);
    var dS = 'M' + pt(ap) + ' L' + pt(sA) + ' Q' + pt(mAB) + ' ' + pt(sB) + ' Q' + pt(mBC) + ' ' + pt(sC) + ' Z';
    s += '<path d="' + dS + '" fill="#7A8FC9" opacity=".55" transform="translate(0,4)"/><path d="' + dS + '" fill="#FFFFFF"/>';
    s += poly([ap, sB, mBC, sC], '#C9D7F6', 'opacity=".75"');
    // 처마
    s += poly([A, B, [B[0], B[1] + 7], [A[0], A[1] + 7]], dark(roof, .1)) + poly([B, C, [C[0], C[1] + 7], [B[0], B[1] + 7]], dark(roof, .4));
    s += '<path d="' + snowLip(A, B, rnd, 3) + '" fill="#FFFFFF"/><path d="' + snowLip(B, C, rnd, 3) + '" fill="#E3EBFC"/>';
    var k0 = P(x1, y1, .3), k1 = P(x1, y1, he - .1);
    s += '<line x1="' + f(k0[0]) + '" y1="' + f(k0[1]) + '" x2="' + f(k1[0]) + '" y2="' + f(k1[1]) + '" stroke="' + light(wallL, .45) + '" stroke-width="2" opacity=".5"/>';
    if (o.extra) s += o.extra({ ap: ap, P: P });
    add(x0, y0, x1, y1, s);
  }

  /* ---------- 깊이 정렬 ---------- */
  function sortItems() {
    var it = S.items, n = it.length, i, j, E = 1e-6;
    var after = [], indeg = [];
    for (i = 0; i < n; i++) { after.push([]); indeg.push(0); }
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if (i === j) continue;
      var a = it[i], b = it[j];
      // b가 a보다 앞(관찰자 쪽)에 있으면 a → b
      var bFront = b.x0 >= a.x1 - E || b.y0 >= a.y1 - E, aFront = a.x0 >= b.x1 - E || a.y0 >= b.y1 - E;
      if (bFront && !aFront) { after[i].push(j); indeg[j]++; }
    }
    var out = [], done = [], k;
    for (k = 0; k < n; k++) {
      var best = -1, bk = Infinity;
      for (i = 0; i < n; i++) {
        if (done[i] || indeg[i] > 0) continue;
        var key = it[i].x0 + it[i].x1 + it[i].y0 + it[i].y1;
        if (key < bk) { bk = key; best = i; }
      }
      if (best < 0) { // 순환 방지: 남은 것 중 가장 뒤쪽
        for (i = 0; i < n; i++) if (!done[i]) { var k2 = it[i].x0 + it[i].x1 + it[i].y0 + it[i].y1; if (k2 < bk) { bk = k2; best = i; } }
      }
      done[best] = true; out.push(it[best]);
      after[best].forEach(function (t) { indeg[t]--; });
    }
    return out;
  }

  window.VCore = {
    TW: TW, TH: TH, HZ: HZ, W: W, H: H, OX: OX, OY: OY, N: N,
    P: P, f: f, pt: pt, pts: pts, poly: poly, lerp: lerp, mix: mix, dark: dark, light: light, rng: rng,
    S: S, BULBS: BULBS, add: add, sprite: sprite, defs: defs, ground: ground, groundPools: groundPools,
    snowLip: snowLip, stringLights: stringLights, F: F, house: house, tower: tower, faceGroup: faceGroup, sortItems: sortItems
  };
})();
