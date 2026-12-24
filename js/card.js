/* 산타마을의 사라진 선물 — 당첨 카드 그림 (1080×1440)
   게임의 당첨 결과 화면, 저장되는 PNG, 관리자 화면의 카드 미리보기가 모두 이 그림 하나를 씁니다.
   상품 사진은 가로세로 비율을 그대로 유지한 채 액자 안에 맞춰 넣습니다(자르거나 늘리지 않음). */
(function () {
  'use strict';
  var W = 1080, H = 1440;
  var FONT = 'NanumSquareRound, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif', WEIGHTS = ['400', '700', '800'];
  var DEFAULT_QUOTE = '올해도 참 고생 많았구나. 메리 크리스마스!', QUOTE_MAX = 40;

  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function dot(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill(); }
  function spark(x, cx, cy, r) { x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx + r * .14, cy - r * .14, cx + r, cy); x.quadraticCurveTo(cx + r * .14, cy + r * .14, cx, cy + r); x.quadraticCurveTo(cx - r * .14, cy + r * .14, cx - r, cy); x.quadraticCurveTo(cx - r * .14, cy - r * .14, cx, cy - r); x.fill(); }
  function hollyLeaf(x, ang, len) {
    var w = len * .3, g;
    x.save(); x.rotate(ang);
    g = x.createLinearGradient(0, -w, len, w); g.addColorStop(0, '#3C9C6C'); g.addColorStop(1, '#1F6B4A');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0);
    x.quadraticCurveTo(len * .08, -w * .9, len * .2, -w); x.quadraticCurveTo(len * .34, -w * .42, len * .5, -w * 1.05); x.quadraticCurveTo(len * .66, -w * .42, len * .8, -w * .8); x.quadraticCurveTo(len * .9, -w * .3, len, 0);
    x.quadraticCurveTo(len * .9, w * .3, len * .8, w * .8); x.quadraticCurveTo(len * .66, w * .42, len * .5, w * 1.05); x.quadraticCurveTo(len * .34, w * .42, len * .2, w); x.quadraticCurveTo(len * .08, w * .9, 0, 0);
    x.fill();
    x.strokeStyle = 'rgba(200,238,212,.75)'; x.lineWidth = 2.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(len * .1, 0); x.lineTo(len * .88, 0); x.stroke();
    x.restore();
  }
  function holly(x, cx, cy, flip, sc) {
    x.save(); x.translate(cx, cy); x.scale(flip * sc, flip * sc);
    hollyLeaf(x, -.2, 118); hollyLeaf(x, 1.32, 104); hollyLeaf(x, .56, 84);
    [[2, 2, 15], [25, 17, 13], [5, 27, 13]].forEach(function (b) {
      x.fillStyle = '#8E2231'; dot(x, b[0] + 1.5 * flip, b[1] + 2.5 * flip, b[2]);
      x.fillStyle = '#D8433F'; dot(x, b[0], b[1], b[2]);
      x.fillStyle = 'rgba(255,255,255,.75)'; dot(x, b[0] - b[2] * .35 * flip, b[1] - b[2] * .35 * flip, b[2] * .28);
    });
    x.restore();
  }
  function bow(x, cx, cy, sc) {
    x.save(); x.translate(cx, cy); x.scale(sc, sc);
    x.fillStyle = '#A52C34';
    [-1, 1].forEach(function (k) { x.beginPath(); x.moveTo(k * 4, 6); x.lineTo(k * 38, 34); x.lineTo(k * 26, 36); x.lineTo(k * 24, 48); x.lineTo(-k * 4, 14); x.closePath(); x.fill(); });
    [-1, 1].forEach(function (k) {
      x.fillStyle = k < 0 ? '#D8433F' : '#C83C40'; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(k * 20, -46, k * 88, -44, k * 80, 0); x.bezierCurveTo(k * 88, 36, k * 22, 30, 0, 0); x.fill();
      x.fillStyle = 'rgba(122,31,40,.4)'; x.beginPath(); x.moveTo(k * 12, -2); x.bezierCurveTo(k * 30, -22, k * 58, -22, k * 62, 0); x.bezierCurveTo(k * 56, 14, k * 28, 12, k * 12, -2); x.fill();
    });
    x.fillStyle = '#E2524E'; rr(x, -15, -18, 30, 36, 10); x.fill(); x.strokeStyle = '#F0CF86'; x.lineWidth = 3; x.stroke();
    x.restore();
  }
  function stamp(x, cx, cy) {
    var i;
    x.save(); x.translate(cx, cy); x.rotate(.08);
    x.shadowColor = 'rgba(90,50,20,.28)'; x.shadowBlur = 10; x.shadowOffsetY = 3;
    x.fillStyle = '#FFFFFF'; x.fillRect(-54, -66, 108, 132);
    x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
    x.fillStyle = '#FDF6E6';
    for (i = 0; i < 7; i++) { dot(x, -45 + i * 15, -66, 5); dot(x, -45 + i * 15, 66, 5); }
    for (i = 0; i < 9; i++) { dot(x, -54, -60 + i * 15, 5); dot(x, 54, -60 + i * 15, 5); }
    x.fillStyle = '#B5343A'; x.fillRect(-42, -54, 84, 108);
    x.strokeStyle = '#F0CF86'; x.lineWidth = 2; x.strokeRect(-37, -49, 74, 98);
    x.fillStyle = '#7A4A2B'; x.fillRect(-5, 14, 10, 12);
    [[-34, 15, -14], [-22, 21, 2], [-8, 27, 18]].forEach(function (t, n) {
      x.fillStyle = n % 2 ? '#3C9C6C' : '#2F8F62'; x.beginPath(); x.moveTo(0, t[0]); x.lineTo(t[1], t[2]); x.lineTo(-t[1], t[2]); x.closePath(); x.fill();
    });
    x.fillStyle = '#FFE08A'; spark(x, 0, -36, 9);
    x.fillStyle = '#FFFFFF'; dot(x, -8, -4, 2.2); dot(x, 9, 8, 2.2); dot(x, -12, 12, 2.2); dot(x, 5, -14, 2);
    x.font = '800 14px ' + FONT; x.textAlign = 'center'; x.fillStyle = '#FFF4D6'; x.fillText('12.24', 0, 43);
    x.restore();
    // 소인
    x.save(); x.translate(cx - 74, cy + 50); x.rotate(-.12);
    x.strokeStyle = 'rgba(122,74,50,.5)'; x.fillStyle = 'rgba(122,74,50,.62)';
    x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 42, 0, 6.2832); x.stroke();
    x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 34, 0, 6.2832); x.stroke();
    x.textAlign = 'center'; x.font = '800 15px ' + FONT; x.fillText('산타마을', 0, -3); x.font = '700 14px ' + FONT; x.fillText('12 · 24', 0, 17);
    x.restore();
  }

  /* 한마디 다듬기: 줄바꿈·연속 공백은 한 칸으로, 앞뒤를 감싼 따옴표는 뺌(큰따옴표는 카드가 직접 그림), 최대 40자 */
  function chars(s) { return Array.from ? Array.from(s) : s.split(''); }
  function cleanQuote(s) {
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    s = s.replace(/^["'“”‘’]+\s*/, '').replace(/\s*["'“”‘’]+$/, '');
    var a = chars(s);
    return a.length > QUOTE_MAX ? a.slice(0, QUOTE_MAX).join('').trim() : s;
  }
  function quoteLength(s) { return chars(cleanQuote(s)).length; }

  /* 글을 한 줄(우선) 또는 두 줄에 맞춤. 줄은 띄어쓰기에서만 나눕니다(단어 중간에서 자르지 않음).
     o = { max: 한 줄 폭, max2: 두 줄일 때 폭, one: [한 줄 글자 크기 큰→작은], two: [두 줄 글자 크기 큰→작은] } */
  function fit(x, text, weight, o) {
    var words = text.split(' '), fs, i, w, best;
    var font = function (s) { x.font = weight + ' ' + s + 'px ' + FONT; };
    for (fs = o.one[0]; fs >= o.one[1]; fs--) { font(fs); if (x.measureText(text).width <= o.max) return { fs: fs, lines: [text] }; }
    if (words.length > 1) {
      for (fs = o.two[0]; fs >= o.two[1]; fs--) {
        font(fs); best = null;
        for (i = 1; i < words.length; i++) {
          var a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(x.measureText(a).width, x.measureText(b).width);
          if (m <= o.max2 && (!best || m < best.m)) best = { m: m, lines: [a, b] };
        }
        if (best) return { fs: fs, lines: best.lines };
      }
    }
    // 띄어쓰기가 없거나 한 단어가 아주 긴 글: 잘리지 않도록 한 줄로 더 줄임
    fs = o.one[1]; font(fs); w = x.measureText(text).width;
    if (w > o.max) fs = Math.max(12, Math.floor(fs * o.max / w));
    return { fs: fs, lines: [text] };
  }
  /* 빨간 큰따옴표 한 쌍. (cx, cy)는 쌍의 가운데, r는 점의 반지름. open 이면 여는 따옴표(66 모양) */
  function quoteMark(x, cx, cy, r, open) {
    [-1.28, 1.28].forEach(function (k) {
      x.save(); x.translate(cx + k * r, cy); if (open) x.rotate(Math.PI);
      x.beginPath(); x.arc(0, -r * .8, r, 0, 6.2832); x.fill();
      x.beginPath(); x.moveTo(r, -r * .8); x.quadraticCurveTo(r * 1.05, r * 1.05, -r * .85, r * 1.8); x.quadraticCurveTo(r * .3, r * .9, 0, r * .1); x.closePath(); x.fill();
      x.restore();
    });
  }

  /* d = { name 당첨자, prize 상품명, quote 산타의 한마디(없으면 기본 문구), club, title, img(HTMLImageElement 또는 null),
           foot 카드 맨 아래 작은 안내 한 줄(선택. 게임 종료 전 '최종 선물은 ○시에 확정됩니다' 표시용) }
     그린 뒤 배치 정보를 돌려줍니다(검증용). */
  function paint(x, d) {
    var g, fs, tw, i;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setLineDash([]); x.globalAlpha = 1;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';

    // ── 글 맞춤(상품명 · 산타의 한마디)과 세로 배치 계산 ──
    var prize = String(d.prize == null ? '' : d.prize).replace(/\s+/g, ' ').trim();
    var quote = cleanQuote(d.quote) || DEFAULT_QUOTE;
    var foot = String(d.foot == null ? '' : d.foot).replace(/\s+/g, ' ').trim();
    var nf = fit(x, prize, '800', { max: 850, max2: 820, one: [88, 58], two: [64, 34] });
    var qf = fit(x, quote, '800', { max: 572, max2: 552, one: [43, 36], two: [41, 24] });
    var CAP = .86, SUB = 38, nLH = nf.fs * 1.18, qLH = qf.fs * 1.34;
    var hN = nf.fs * CAP + (nf.lines.length - 1) * nLH, hS = SUB * CAP, hQ = qf.fs * CAP + (qf.lines.length - 1) * qLH;
    var G0 = 42, G1 = 30, G2 = 38;                       // 액자↔상품명, 상품명↔소제목, 소제목↔멘트
    var FX0 = 150, FY0 = 456, FW = 780, FH = 606, PAD = 34;
    var STD = 1318;                                      // 멘트 맨 아랫줄의 기준선. 이보다 내려가면 오른쪽 아래 호랑가시 장식과 가까워짐
    var FOOT_Y = 1340, FOOT_GAP = 42;                    // 맨 아래 안내 한 줄의 기준선, 그 줄을 넣을 때 위 글을 올리는 높이
    if (foot) STD -= FOOT_GAP;
    var need = G0 + hN + G1 + hS + G2 + hQ, top = FY0 + FH, over = top + need - STD, shift = 0;
    if (over <= 0) shift = -over / 2;                    // 글이 짧으면 남는 자리를 위아래로 나눔
    else {
      i = Math.min(over, 170); FH -= i; top -= i; over -= i;   // 글이 길면(두 줄) 사진 액자를 그만큼 줄여 자리를 냄
      if (over > 0) { i = Math.max(.4, 1 - over / (G0 + G1 + G2)); G0 *= i; G1 *= i; G2 *= i; }
    }
    var yName = top + G0 + shift + nf.fs * CAP;          // 상품명 첫 줄의 기준선
    var ySub = yName + (nf.lines.length - 1) * nLH + G1 + hS / 2;   // 소제목의 세로 가운데
    var yQuote = ySub + hS / 2 + G2 + qf.fs * CAP;       // 멘트 첫 줄의 기준선
    var AX = FX0 + PAD, AY = FY0 + PAD, AW = FW - PAD * 2, AH = FH - PAD * 2;

    // ── 바깥 테두리: 크리스마스 레드 + 금빛 점선 ──
    g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#C43C40'); g.addColorStop(1, '#A52C34');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,226,160,.6)'; x.lineWidth = 4; x.lineCap = 'round'; x.setLineDash([1, 15]); rr(x, 18, 18, W - 36, H - 36, 20); x.stroke(); x.setLineDash([]); x.lineCap = 'butt';
    // 크림색 종이
    x.shadowColor = 'rgba(70,20,20,.4)'; x.shadowBlur = 18; x.shadowOffsetY = 4;
    g = x.createLinearGradient(0, 36, 0, H - 36); g.addColorStop(0, '#FFFCF3'); g.addColorStop(1, '#FBF0D9');
    x.fillStyle = g; rr(x, 36, 36, W - 72, H - 72, 26); x.fill();
    x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
    x.strokeStyle = '#D2A24C'; x.lineWidth = 4; rr(x, 60, 60, W - 120, H - 120, 14); x.stroke();
    x.strokeStyle = '#E7C988'; x.lineWidth = 2; rr(x, 72, 72, W - 144, H - 144, 8); x.stroke();
    // 옅은 금빛 반짝임
    x.fillStyle = 'rgba(214,170,84,.42)';
    [[300, 150, 11], [246, 352, 13], [836, 378, 15], [112, 742, 11], [968, 690, 13], [116, 1168, 14], [962, 1128, 10], [166, 1326, 10]].forEach(function (p) { spark(x, p[0], p[1], p[2]); });
    holly(x, 108, 112, 1, 1); holly(x, W - 108, H - 112, -1, 1);
    stamp(x, 902, 176);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    // 동호회 리본
    x.font = '800 37px ' + FONT; tw = Math.max(320, x.measureText(d.club).width + 120);
    g = x.createLinearGradient(0, 120, 0, 190); g.addColorStop(0, '#D4453F'); g.addColorStop(1, '#B5343A');
    x.fillStyle = g; x.beginPath(); x.moveTo(540 - tw / 2, 120); x.lineTo(540 + tw / 2, 120); x.lineTo(540 + tw / 2 - 22, 155); x.lineTo(540 + tw / 2, 190); x.lineTo(540 - tw / 2, 190); x.lineTo(540 - tw / 2 + 22, 155); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,226,160,.85)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(540 - tw / 2 + 30, 129); x.lineTo(540 + tw / 2 - 30, 129); x.moveTo(540 - tw / 2 + 30, 181); x.lineTo(540 + tw / 2 - 30, 181); x.stroke();
    x.fillStyle = '#FFF4D6'; x.fillText(d.club, 540, 169);
    x.font = '700 32px ' + FONT; x.fillStyle = '#A07B3A'; x.fillText(d.title, 540, 244);
    // 당첨자 이름
    fs = 92; x.font = '800 ' + fs + 'px ' + FONT;
    while (fs > 56 && x.measureText(d.name).width > 600) { fs -= 4; x.font = '800 ' + fs + 'px ' + FONT; }
    var nw = x.measureText(d.name).width; x.font = '700 48px ' + FONT; var sw = x.measureText(' 님').width, sx = 540 - (nw + sw) / 2;
    x.textAlign = 'left'; x.font = '800 ' + fs + 'px ' + FONT; x.fillStyle = '#3A2418'; x.fillText(d.name, sx, 348);
    x.font = '700 48px ' + FONT; x.fillStyle = '#8A6A4A'; x.fillText(' 님', sx + nw, 344);
    x.textAlign = 'center';
    x.font = '700 36px ' + FONT; x.fillStyle = '#B5343A'; x.fillText('축하합니다! 선물을 찾았어요', 540, 403);
    // 상품 사진 액자
    x.shadowColor = 'rgba(120,80,30,.3)'; x.shadowBlur = 30; x.shadowOffsetY = 12;
    x.fillStyle = '#FFFFFF'; rr(x, FX0, FY0, FW, FH, 22); x.fill();
    x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
    g = x.createLinearGradient(FX0, FY0, FX0 + FW, FY0 + FH); g.addColorStop(0, '#E9C877'); g.addColorStop(.5, '#C99A3F'); g.addColorStop(1, '#E9C877');
    x.strokeStyle = g; x.lineWidth = 6; rr(x, FX0, FY0, FW, FH, 22); x.stroke();
    x.strokeStyle = '#EFDDB2'; x.lineWidth = 2; rr(x, FX0 + 13, FY0 + 13, FW - 26, FH - 26, 13); x.stroke();
    var info = { area: [AX, AY, AW, AH], drawn: null, natural: null };
    if (d.img && d.img.naturalWidth && d.img.naturalHeight) {
      var iw = d.img.naturalWidth, ih = d.img.naturalHeight, sc = Math.min(AW / iw, AH / ih), dw = iw * sc, dh = ih * sc, dx = AX + (AW - dw) / 2, dy = AY + (AH - dh) / 2;
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      try { x.drawImage(d.img, dx, dy, dw, dh); info.drawn = [dx, dy, dw, dh]; info.natural = [iw, ih]; } catch (e) { }
    }
    if (!info.drawn) { x.font = '400 34px ' + FONT; x.fillStyle = '#B9A58A'; x.fillText('상품 사진을 불러오지 못했어요', 540, FY0 + FH / 2 + 12); }
    bow(x, 540, FY0 - 1, .8);

    // ── 상품명 ──
    x.font = '800 ' + nf.fs + 'px ' + FONT; x.fillStyle = '#3A2418';
    var nameW = nf.lines.map(function (t, n) { x.fillText(t, 540, yName + n * nLH); return x.measureText(t).width; });
    // ── 산타의 한마디: 소제목(양옆에 얇은 금색 선과 별) ──
    x.font = '800 ' + SUB + 'px ' + FONT; tw = x.measureText('산타의 한마디').width;
    x.fillStyle = '#B5343A'; x.fillText('산타의 한마디', 540, ySub + SUB * .36);
    x.strokeStyle = '#D2A24C'; x.lineWidth = 2.5; x.lineCap = 'round'; x.beginPath();
    [-1, 1].forEach(function (k) { x.moveTo(540 + k * (tw / 2 + 56), ySub); x.lineTo(540 + k * (tw / 2 + 154), ySub); });
    x.stroke(); x.lineCap = 'butt';
    x.fillStyle = '#D2A24C'; spark(x, 540 - tw / 2 - 31, ySub, 14); spark(x, 540 + tw / 2 + 31, ySub, 14);
    // ── 상품별 멘트: 진한 갈색 글 + 양쪽 빨간 큰따옴표 ──
    x.font = '800 ' + qf.fs + 'px ' + FONT; x.fillStyle = '#3A2418';
    var quoteW = qf.lines.map(function (t, n) { x.fillText(t, 540, yQuote + n * qLH); return x.measureText(t).width; });
    var qr = qf.fs * .135, last = qf.lines.length - 1, mgap = qf.fs * .3 + qr * 2.28;
    x.fillStyle = '#B5343A';
    quoteMark(x, 540 - quoteW[0] / 2 - mgap, yQuote - qf.fs * .64, qr, true);
    quoteMark(x, 540 + quoteW[last] / 2 + mgap, yQuote + last * qLH - qf.fs * .64, qr, false);

    // ── 맨 아래 작은 안내(있을 때만): 멘트보다 작은 차분한 갈색 글씨 ──
    if (foot) {
      fs = Math.max(20, Math.min(28, qf.fs - 6)); x.font = '700 ' + fs + 'px ' + FONT;
      while (fs > 18 && x.measureText(foot).width > 600) { fs--; x.font = '700 ' + fs + 'px ' + FONT; }
      x.fillStyle = '#8A6A4A'; x.fillText(foot, 540, FOOT_Y);
      info.foot = { fs: fs, base: FOOT_Y, text: foot, width: x.measureText(foot).width };
    }

    info.frame = [FX0, FY0, FW, FH];
    info.prize = { fs: nf.fs, lines: nf.lines, base: yName, widths: nameW };
    info.sub = ySub;
    info.quote = { fs: qf.fs, lines: qf.lines, base: yQuote, widths: quoteW, text: quote, right: 540 + quoteW[last] / 2 + mgap + qr * 2.28 };
    info.bottom = yQuote + last * qLH;
    return info;
  }

  /* 카드 글자는 나눔스퀘어라운드 세 굵기를 모두 불러온 뒤에 그립니다(글꼴 파일을 못 찾는 경우에만 8초 뒤 고딕 대체 글꼴로 그림) */
  function loadFonts() {
    if (!(document.fonts && document.fonts.load)) return Promise.resolve();
    var wait = new Promise(function (res) { setTimeout(res, 8000); });
    return Promise.race([Promise.all(WEIGHTS.map(function (w) { return document.fonts.load(w + ' 40px NanumSquareRound', '가A1'); })), wait]).catch(function () { });
  }

  window.SantaCard = { W: W, H: H, FONT: FONT, DEFAULT_QUOTE: DEFAULT_QUOTE, QUOTE_MAX: QUOTE_MAX,
    paint: paint, loadFonts: loadFonts, cleanQuote: cleanQuote, quoteLength: quoteLength };
})();
