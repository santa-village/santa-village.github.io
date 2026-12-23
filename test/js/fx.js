/* 산타마을의 사라진 선물 — 눈, 전구 반짝임, 굴뚝 연기, 선물 반짝임 (캔버스 효과) */
(function () {
  'use strict';

  var cv, ctx, dpr = 1, vw = 0, vh = 0, cam = { x: 0, y: 0, k: 1 };
  var flakes = [], puffs = [], sparks = [], giftPts = [], sprites = {};
  var lights = [], glows = [], smokes = [], last = 0, smokeAcc = 0, running = true, hint = null;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function glowSprite(color, size) {
    var key = color + size;
    if (sprites[key]) return sprites[key];
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.18, color); gr.addColorStop(.5, color + '55'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return (sprites[key] = c);
  }
  function softSprite() {
    if (sprites.soft) return sprites.soft;
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(235,242,255,.35)'); gr.addColorStop(1, 'rgba(235,242,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (sprites.soft = c);
  }

  function haloSprite() {
    if (sprites.halo) return sprites.halo;
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,238,178,.5)'); gr.addColorStop(.55, 'rgba(255,226,140,.36)'); gr.addColorStop(.86, 'rgba(255,220,130,.2)'); gr.addColorStop(1, 'rgba(255,220,130,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return (sprites.halo = c);
  }

  function seedSnow() {
    var n = Math.max(50, Math.min(reduce ? 60 : 220, Math.round(vw * vh / 8500)));
    flakes = [];
    for (var i = 0; i < n; i++) flakes.push(newFlake(true));
  }
  function newFlake(any) {
    var z = Math.random();
    return { x: Math.random() * (vw + 80) - 40, y: any ? Math.random() * vh : -10, r: 1 + z * 3, sp: 18 + z * 52, sw: 8 + Math.random() * 22, ph: Math.random() * 6.28, a: .35 + z * .6 };
  }

  function resize() {
    if (!cv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = cv.clientWidth; vh = cv.clientHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    seedSnow();
  }

  function star4(x, y, r, a) {
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r * .16, y - r * .16, x + r, y);
    ctx.quadraticCurveTo(x + r * .16, y + r * .16, x, y + r); ctx.quadraticCurveTo(x - r * .16, y + r * .16, x - r, y);
    ctx.quadraticCurveTo(x - r * .16, y - r * .16, x, y - r); ctx.fill();
  }

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000 || 0), t = now / 1000, i;
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    // 힌트가 켜지면 그 주변만 남기고 화면을 살짝 어둡게(은은한 조명 효과)
    var hfade = 0;
    if (hint) {
      if (!hint.t0) hint.t0 = t;
      hfade = Math.min(1, (t - hint.t0) / .7);
      var hsx = cam.x + hint.x * cam.k, hsy = cam.y + hint.y * cam.k, hsr = hint.r * cam.k;
      var veil = ctx.createRadialGradient(hsx, hsy, hsr * .92, hsx, hsy, hsr * 2.1);
      veil.addColorStop(0, 'rgba(8,12,45,0)'); veil.addColorStop(1, 'rgba(8,12,45,' + (.46 * hfade).toFixed(3) + ')');
      ctx.fillStyle = veil; ctx.fillRect(0, 0, vw, vh);
    }

    // ----- 마을 좌표계 효과 -----
    var x0 = -cam.x / cam.k - 80, x1 = (vw - cam.x) / cam.k + 80, y0 = -cam.y / cam.k - 80, y1 = (vh - cam.y) / cam.k + 80;
    ctx.save();
    ctx.translate(cam.x, cam.y); ctx.scale(cam.k, cam.k);

    // 굴뚝 연기
    smokeAcc += dt;
    if (smokeAcc > .42 && !reduce) {
      smokeAcc = 0;
      for (i = 0; i < smokes.length; i++) puffs.push({ x: smokes[i].x + (Math.random() - .5) * 6, y: smokes[i].y, r: 7, life: 0, max: 3 + Math.random(), vx: 8 + Math.random() * 8 });
    }
    var soft = softSprite();
    for (i = puffs.length - 1; i >= 0; i--) {
      var p = puffs[i]; p.life += dt;
      if (p.life > p.max) { puffs.splice(i, 1); continue; }
      p.y -= 24 * dt; p.x += p.vx * dt; p.r += 7 * dt;
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
      var k = p.life / p.max;
      ctx.globalAlpha = .34 * (1 - k) * Math.min(1, p.life * 3);
      ctx.drawImage(soft, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }

    ctx.globalCompositeOperation = 'lighter';
    // 은은한 빛(가로등, 별, 루돌프 코)
    for (i = 0; i < glows.length; i++) {
      var g = glows[i];
      if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
      var pulse = reduce ? .5 : .5 + .5 * Math.sin(t * (g.star ? 2.2 : 1.3) + i * 1.9);
      var rr = g.r * (1 + pulse * .12);
      ctx.globalAlpha = .16 + pulse * .2;
      ctx.drawImage(glowSprite(g.c, 128), g.x - rr, g.y - rr, rr * 2, rr * 2);
      if (g.star) {
        ctx.fillStyle = '#FFF3B8';
        star4(g.x, g.y, 34 + pulse * 16, .35 + pulse * .35);
      }
    }
    // 전구 반짝임
    for (i = 0; i < lights.length; i++) {
      var L = lights[i];
      if (L.x < x0 || L.x > x1 || L.y < y0 || L.y > y1) continue;
      var s = reduce ? .6 : Math.pow(Math.max(0, Math.sin(t * 1.9 + L.ph)), 1.5);
      var sz = (L.big ? 19 : 15) * (1 + s * .35);
      ctx.globalAlpha = .28 + s * .72;
      ctx.drawImage(glowSprite(L.c, 48), L.x - sz, L.y - sz, sz * 2, sz * 2);
    }
    // 선물 반짝임
    if (!reduce) {
      for (i = 0; i < giftPts.length; i++) {
        var gp = giftPts[i];
        // 잘 보이는 선물만 자주 반짝이고, 숨은 선물은 아주 가끔만 반짝임(꼭꼭 숨은 선물은 반짝이지 않음)
        if (t > gp.next) { gp.next = t + (gp.lv ? 9 + Math.random() * 10 : 2.2 + Math.random() * 3.6); sparks.push({ x: gp.x + (Math.random() - .5) * (gp.lv ? 18 : 34), y: gp.y - (gp.lv ? 2 : 8) + (Math.random() - .5) * (gp.lv ? 18 : 36), life: 0, max: .8 + Math.random() * .4, r: (gp.lv ? 5 : 7) + Math.random() * (gp.lv ? 4 : 7) }); }
      }
      ctx.fillStyle = '#FFF7D0';
      for (i = sparks.length - 1; i >= 0; i--) {
        var sp = sparks[i]; sp.life += dt;
        if (sp.life > sp.max) { sparks.splice(i, 1); continue; }
        var q = Math.sin(Math.PI * sp.life / sp.max);
        star4(sp.x, sp.y, sp.r * q, q);
      }
    }
    // 힌트: 선물 주변을 은은하게 비춤
    if (hint) {
      var hp = reduce ? .5 : .5 + .5 * Math.sin((t - hint.t0) * 2.2), hr = hint.r * (1 + hp * .035), j;
      ctx.globalAlpha = (.55 + hp * .3) * hfade;
      ctx.drawImage(haloSprite(), hint.x - hr * 1.12, hint.y - hr * 1.12, hr * 2.24, hr * 2.24);
      ctx.globalAlpha = (.7 + hp * .3) * hfade; ctx.strokeStyle = '#FFE9A8'; ctx.lineWidth = Math.max(3, 3 / cam.k); ctx.lineCap = 'round';
      ctx.setLineDash([2, 15]); ctx.lineDashOffset = reduce ? 0 : -(t - hint.t0) * 12;
      ctx.beginPath(); ctx.arc(hint.x, hint.y, hr, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#FFF7D0';
      for (j = 0; j < 6; j++) {
        var ha = j * 1.047 + (reduce ? 0 : (t - hint.t0) * .35), hd = hr * (.42 + .5 * ((j * 37) % 10) / 10), hq = reduce ? .6 : Math.max(0, Math.sin((t - hint.t0) * 2.6 + j * 1.7));
        star4(hint.x + Math.cos(ha) * hd, hint.y + Math.sin(ha) * hd * .8, (7 + (j % 3) * 3) * hq / Math.max(.6, cam.k), .8 * hq * hfade);
      }
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';

    // ----- 화면 좌표계: 눈 -----
    ctx.fillStyle = '#FFFFFF';
    for (i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.sp * dt; f.x += (Math.sin(t * .8 + f.ph) * f.sw + 10) * dt;
      if (f.y > vh + 10 || f.x > vw + 50) { flakes[i] = f = newFlake(false); }
      ctx.globalAlpha = f.a;
      if (f.r > 3) ctx.drawImage(soft, f.x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
      else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  /* ----- 결과 화면: 빛과 눈꽃이 퍼지는 효과 ----- */
  var Burst = (function () {
    var c, x, parts = [], raf = 0, w = 0, h = 0, lastT = 0, rain = false, d = 1;
    function size() { d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; }
    function flake(px, py, r, rot, a, col) {
      x.save(); x.translate(px, py); x.rotate(rot); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = Math.max(1.2, r * .16); x.lineCap = 'round';
      for (var i = 0; i < 6; i++) {
        x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r);
        x.moveTo(0, -r * .55); x.lineTo(r * .22, -r * .78); x.moveTo(0, -r * .55); x.lineTo(-r * .22, -r * .78); x.stroke();
      }
      x.restore();
    }
    function step(now) {
      raf = requestAnimationFrame(step);
      var dt = Math.min(.05, (now - lastT) / 1000 || 0); lastT = now;
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      if (rain && parts.length < 26 && Math.random() < .09) parts.push({ x: Math.random() * w, y: -20, vx: (Math.random() - .5) * 16, vy: 26 + Math.random() * 34, r: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - .5) * 1.2, life: 0, max: 16, kind: Math.random() < .7 ? 0 : 1, col: '#FFE9A8', g: 0 });
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.life += dt;
        if (p.life > p.max || p.y > h + 30) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.vx *= (1 - .9 * dt); if (p.g) p.vy *= (1 - .6 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        var a = Math.min(1, (p.max - p.life) * 1.2) * Math.min(1, p.life * 6);
        if (p.kind === 0) flake(p.x, p.y, p.r, p.rot, a * (p.g ? .9 : .6), '#FFFFFF');
        else { x.globalAlpha = a; x.fillStyle = p.col || '#FFE08A'; x.beginPath(); x.moveTo(p.x, p.y - p.r); x.quadraticCurveTo(p.x + p.r * .15, p.y - p.r * .15, p.x + p.r, p.y); x.quadraticCurveTo(p.x + p.r * .15, p.y + p.r * .15, p.x, p.y + p.r); x.quadraticCurveTo(p.x - p.r * .15, p.y + p.r * .15, p.x - p.r, p.y); x.quadraticCurveTo(p.x - p.r * .15, p.y - p.r * .15, p.x, p.y - p.r); x.fill(); }
      }
      x.globalAlpha = 1;
    }
    return {
      start: function (canvas) { c = canvas; x = c.getContext('2d'); size(); parts = []; rain = false; cancelAnimationFrame(raf); lastT = performance.now(); raf = requestAnimationFrame(step); },
      boom: function (cx, cy) {
        if (!c) return; size();
        var cols = ['#FFE08A', '#FFF6D0', '#FFFFFF', '#F2C45A'];   // 금빛·흰빛만, 수를 줄여 은은하게
        for (var i = 0; i < (reduce ? 14 : 44); i++) {
          var an = Math.random() * 6.283, sp = 110 + Math.random() * 380;
          parts.push({ x: cx, y: cy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 120, r: 4 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - .5) * 3, life: 0, max: 2 + Math.random() * 1.4, kind: Math.random() < .35 ? 0 : 1, col: cols[i % cols.length], g: 200 });
        }
        rain = !reduce;
      },
      rain: function () { rain = !reduce; },
      stop: function () { cancelAnimationFrame(raf); raf = 0; parts = []; rain = false; if (x) x.clearRect(0, 0, w, h); }
    };
  })();

  window.FX = {
    init: function (canvas, camera, scene) {
      cv = canvas; ctx = cv.getContext('2d'); cam = camera;
      lights = scene.lights; glows = scene.glows; smokes = scene.smokes;
      resize(); window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(frame); } });
      last = performance.now(); requestAnimationFrame(frame);
    },
    resize: resize,
    setGifts: function (list) {
      var t = performance.now() / 1000;
      giftPts = list.filter(function (g) { return (g.level || 0) < 2; }).map(function (g) { var lv = g.level || 0; return { x: g.x, y: g.y, lv: lv, next: t + (lv ? 4 + Math.random() * 12 : Math.random() * 4) }; });
    },
    setHint: function (h) { hint = h ? { x: h.x, y: h.y, r: h.r, t0: 0 } : null; },
    Burst: Burst
  };
})();
