/* 산타마을의 사라진 선물 — 게임 진행
   시각 판정, 상품 배정(게임 시작 때 1회), 선택 확정, 종료 처리는 모두 서버(DB 함수)가 맡습니다.
   이 파일은 서버가 알려 준 상태를 화면에 그리고, 참여자의 입력을 서버에 전달합니다.
   회원 명단·참여 코드·상품 목록은 이 파일에도, 브라우저에도 내려오지 않습니다. */
(function () {
  'use strict';

  var CFG = window.GameData.CONFIG, ENV = window.SANTA_ENV || {}, API = window.Backend;
  var V = window.Village, Art = window.Art, FX = window.FX, Sound = window.Sound;
  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  var qs = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); qs[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
  /* 기기·브라우저 구분(이미지 저장 방식을 고르는 데만 사용) */
  var UA = navigator.userAgent || '';
  // 테스트 주소에서만: ?ua=kakao | ioskakao | ios 로 휴대폰·카카오톡 화면을 흉내 낼 수 있음
  UA = { kakao: 'Mozilla/5.0 (Linux; Android 14; SM-S911N; wv) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 KAKAOTALK 10.4.5', ioskakao: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 KAKAOTALK 10.4.5', ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1' }[qs.ua] || UA;
  var IS_IOS = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var IN_APP = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|FB_IAB|\bLine\/|DaumApps|everytimeApp|BAND\/|; wv\)/i.test(UA);
  var SKEY = 'santa-village:' + (ENV.prefix || 'sv') + (ENV.test ? ':test' : '') + ':session' + (qs.view ? ':' + qs.view : '');

  /* ---------- 저장소 (사용할 수 없으면 메모리로 대체) ---------- */
  var mem = {}, LS = null;
  try { LS = window.localStorage; } catch (e) { }
  function sGet(st, k) { try { if (st) return st.getItem(k); } catch (e) { } return mem[k] === undefined ? null : mem[k]; }
  function sSet(st, k, v) { try { if (st) { st.setItem(k, v); return; } } catch (e) { } mem[k] = v; }
  function sDel(st, k) { try { if (st) { st.removeItem(k); return; } } catch (e) { } delete mem[k]; }

  /* ---------- 시간 표기 (항상 한국 표준시) ---------- */
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function kst(ms) { var d = new Date(ms + 9 * 3600000); return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds(), dow: DOW[d.getUTCDay()] }; }
  function fmtTime(ms) { var k = kst(ms), h = k.h % 12 || 12; return (k.h < 12 ? '오전 ' : '오후 ') + h + (k.mi ? ':' + p2(k.mi) : '시'); }
  function fmtDay(ms) { var k = kst(ms); return k.mo + '월 ' + k.d + '일(' + k.dow + ')'; }
  function fmtDate(ms) { return fmtDay(ms) + ' ' + fmtTime(ms); }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return p2(Math.floor(s / 60)) + ':' + p2(s % 60); }

  /* =====================================================================
     서버 상태
     서버가 내려 주는 것: 게임 시각, 진행 단계, (입장한 뒤) 이미 선택된 상자와 가려진 이름, 내 선택 여부
     ===================================================================== */
  var S = { synced: false, phase: 'before', start: CFG.startAt, end: CFG.endAt, until: CFG.resultUntil, ready: false,
    club: CFG.club, title: CFG.title, members: 0, claims: {}, me: null };
  var RANK = { wait: -1, before: 0, live: 1, ended: 2, expired: 3 };
  var offset = 0, polling = null, pollAt = 0, pollFails = 0, offline = false, textKey = '', started = false;

  function now() { return Date.now() + offset; }   // 서버 시각(내 기기 시계와의 차이를 보정)
  function phaseAt(t) {
    if (!S.synced) return 'wait';
    if (S.phase === 'before') return 'before';      // 서버가 시작(배정)을 알려 줄 때까지는 시작 전
    var tp = t < S.end ? 'live' : t < S.until ? 'ended' : 'expired';
    return RANK[tp] > RANK[S.phase] ? tp : S.phase;
  }
  function randInt(n) {
    var c = window.crypto || window.msCrypto;
    if (!c || !c.getRandomValues) return Math.floor(Math.random() * n);
    var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
    do { c.getRandomValues(a); } while (a[0] >= lim);
    return a[0] % n;
  }

  function applyState(d, t0, t1) {
    var rtt = t1 - t0;
    if (!S.synced || rtt < 1500) offset = d.now + rtt / 2 - t1;
    if (d.end !== S.end) shown = {};
    S.synced = true; S.phase = d.phase; S.start = d.start; S.end = d.end; S.until = d.until; S.ready = !!d.ready;
    S.club = d.club || CFG.club; S.title = d.title || CFG.title; S.members = d.members || 0;
    var claims = {};
    (d.taken || []).forEach(function (x) { claims[x.g] = { n: x.n || '', me: !!x.me }; });
    S.claims = claims; S.me = d.me || null;
  }
  function poll() {
    if (polling) return polling;
    var t0 = Date.now(), tk = session.token || null;
    polling = API.state(tk).then(function (d) {
      polling = null; pollFails = 0;
      if ((session.token || null) !== tk) { pollAt = 0; return; }   // 그 사이에 입장하거나 나감: 곧바로 다시 조회
      applyState(d, t0, Date.now());
      setOffline(false);
      pollAt = Date.now() + pollGap();
      try { if (tk && !d.auth) expireSession(); afterState(); } catch (e) { if (window.console) console.error(e); }
    }, function () {
      polling = null; pollFails++;
      if (pollFails >= 2) setOffline(true);
      pollAt = Date.now() + Math.min(8000, 1500 * pollFails);
    });
    return polling;
  }
  function pollFresh() { return (polling || Promise.resolve()).then(function () { return poll(); }); }
  function pollSoon(ms) { pollAt = Math.min(pollAt, Date.now() + (ms || 0)); }
  function pollGap() {
    if (document.hidden) return 15000;
    var t = now(), ph = phaseAt(t), d;
    if (ph === 'before') { d = S.start - t; return d > 20000 ? 5000 : d > -60000 ? 1000 : 3000; }
    if (ph === 'live') return (me && !myPick() && (screen === 'hunt' || screen === 'story')) ? 2500 : (S.end - t < 20000 ? 2000 : 6000);
    return ph === 'ended' ? 20000 : 60000;
  }
  function setOffline(v) {
    if (v === offline) return;
    offline = v;
    if (!S.synced) { updateEntry(); return; }
    if (v) banner('서버와 연결이 잠시 끊겼어요. 다시 연결하고 있어요…', 600000);
    else banner('다시 연결되었어요', 2200);
  }
  function applyTexts() {
    var key = [S.start, S.end, S.until, S.members, S.club, S.title].join('|');
    if (key === textKey) return;
    textKey = key;
    syncBoxes();
    var n = V.gifts.length;
    $('logo').innerHTML = Art.logo(S.club);
    document.title = S.title + ' · ' + S.club;
    $('guideEnd').textContent = '게임은 ' + fmtTime(S.end) + '에 종료돼요. 시간 내에 선택하지 못하면 꼴등 선물이 자동으로 배정돼요.';
    $('rulesTime').textContent = fmtDay(S.start) + ' ' + fmtTime(S.start) + '부터 ' + fmtTime(S.end) + '까지 진행돼요. 모든 참여자가 같은 시각에 함께 끝나요.';
    $('rulesPick').textContent = '마을 곳곳에 숨은 선물상자 ' + n + '개 중 하나를 골라 열어 보세요. 한 사람이 하나만 고를 수 있고, 한 번 고르면 바꿀 수 없어요.';
    $('rulesAuto').textContent = fmtTime(S.end) + '까지 상자를 고르지 못하면 꼴등 선물이 자동으로 배정돼요.';
    updateEntry();
  }
  function afterState() {
    applyTexts();
    refreshGifts(true);
    tick();
    if (!started) {                                  // 첫 연결: 이전에 입장해 둔 기기라면 이어서 진행
      started = true;
      if (me) { if (phase === 'live' || phase === 'ended') route(); else { logout(); updateEntry(); } }
    } else if (me && phase === 'live' && myPick() && !picking && (screen === 'hunt' || screen === 'story')) {
      closeModals(); showResult(true);               // 다른 기기에서 이미 선물을 고른 경우
    }
  }

  /* =====================================================================
     화면 상태
     ===================================================================== */
  var me = null, session = {}, screen = 'entry', phase = null, shown = {}, confirmId = null, booted = false;
  var myResult = null, picking = false, joining = false, resultBusy = false, resultTries = 0;
  function myPick() { return me && S.me && S.me.done ? { gift: S.me.gift || null, auto: !!S.me.auto } : null; }
  function myPrize() { return myResult; }
  function saveSession() { sSet(LS, SKEY, JSON.stringify(session)); }
  function logoutLocal() { me = null; session = {}; sDel(LS, SKEY); confirmId = null; myResult = null; resultTries = 0; S.me = null; S.claims = {}; pollAt = 0; }
  function logout() { var tk = session.token; logoutLocal(); if (tk) API.leave(tk).then(null, function () { }); refreshGifts(false); }
  function expireSession() {
    var had = !!me;
    logoutLocal(); closeModals(); refreshGifts(false);
    if (screen !== 'entry') go('entry'); else updateEntry();
    if (had && booted) toast('접속 정보가 만료되었어요. 다시 입장해 주세요.', 3600);
  }
  function svgUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }

  /* ---------- 토스트 · 안내 띠 · 모달 ---------- */
  function toast(msg, ms) {
    var box = $('toasts'), el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg; box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 420); }, ms || 2600);
  }
  var bannerT = 0;
  function banner(msg, ms) { var b = $('banner'); b.textContent = msg; b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(function () { b.classList.remove('on'); }, ms || 4800); }
  var MODALS = ['mGuide', 'mConfirm', 'mEnded', 'mRules', 'mSave'];
  function openModal(id, focusId) {
    var m = $(id); m.classList.add('on');
    var b = focusId ? $(focusId) : m.querySelector('.btn-primary');
    if (b) setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) { } }, 40);
  }
  function closeModal(id) { $(id).classList.remove('on'); if (id === 'mConfirm') confirmId = null; }
  function closeModals() { MODALS.forEach(closeModal); }
  function modalOpen() { return MODALS.some(function (id) { return $(id).classList.contains('on'); }); }

  /* =====================================================================
     카메라 (마을 이동·확대)
     ===================================================================== */
  var cam = { x: 0, y: 0, k: 1 }, vw = 0, vh = 0, world = $('world'), viewport = $('viewport');
  var CX = 1200, CY = 900, HY = 892, KMAX = 1.7, rafCam = 0, drifting = false, settleT = 0;

  function measure() { vw = viewport.clientWidth || window.innerWidth; vh = viewport.clientHeight || window.innerHeight; }
  function fitK() { return Math.min(vw / 2150, vh / 1290); }   // 섬 전체가 여백 없이 꽉 차는 배율
  function clampK(k) { return Math.max(fitK() * .9, Math.min(KMAX, k)); }
  function apply() { world.style.transform = 'translate(' + cam.x.toFixed(1) + 'px,' + cam.y.toFixed(1) + 'px) scale(' + cam.k.toFixed(4) + ')'; }
  function camAt(cx, cy, k, ax, ay) { return { k: k, x: vw * (ax == null ? .5 : ax) - cx * k, y: vh * (ay == null ? .5 : ay) - cy * k }; }
  function clampCam(c) {
    c = c || cam;
    var hw = vw / c.k / 2, hh = vh / c.k / 2, cx = (vw / 2 - c.x) / c.k, cy = (vh / 2 - c.y) / c.k;
    var rx = Math.max(0, 1100 - hw) + 140, ry = Math.max(0, 800 - hh) + 140;
    cx = Math.max(CX - rx, Math.min(CX + rx, cx)); cy = Math.max(CY - ry, Math.min(CY + ry, cy));
    c.x = vw / 2 - cx * c.k; c.y = vh / 2 - cy * c.k;
    return c;
  }
  function targetCam(name) {
    var small = vw < 700, f;
    if (name === 'entry') return camAt(CX, 850, Math.max(vw / 1750, vh / 1180));
    if (name === 'story') { f = V.focus.santa; return camAt(f[0], f[1], small ? .62 : Math.min(1.05, Math.max(.8, vh / 900)), .5, small ? .3 : .36); }
    if (name === 'hunt') { f = fitK(); return f >= .4 ? camAt(CX, HY, f, .5, .53) : camAt(CX, 860, .46); }
    return null;
  }
  function stopCam() { drifting = false; cancelAnimationFrame(rafCam); rafCam = 0; }
  var hitR = 0;
  function crisp() {
    world.classList.remove('moving');
    // 작게 보일수록 터치 영역을 넓혀, 화면에서 지름 48px 안팎을 유지
    var r = Math.round(Math.max(31, Math.min(60, 24 / cam.k)));
    if (r !== hitR) { hitR = r; each(document.querySelectorAll('#village .gift-hit'), function (c) { c.setAttribute('r', r); }); }
  }
  function settle() { clearTimeout(settleT); settleT = setTimeout(function () { if (!rafCam && !gesture) crisp(); }, 180); }
  function fly(to, ms, done) {
    stopCam();
    if (reduceMotion || !ms) { cam.x = to.x; cam.y = to.y; cam.k = to.k; apply(); crisp(); if (done) done(); return; }
    var k0 = cam.k, c0 = [(vw / 2 - cam.x) / k0, (vh / 2 - cam.y) / k0], c1 = [(vw / 2 - to.x) / to.k, (vh / 2 - to.y) / to.k];
    var l0 = Math.log(k0), l1 = Math.log(to.k), t0 = performance.now();
    world.classList.add('moving');
    function step(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / ms)), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      cam.k = Math.exp(l0 + (l1 - l0) * e);
      cam.x = vw / 2 - (c0[0] + (c1[0] - c0[0]) * e) * cam.k; cam.y = vh / 2 - (c0[1] + (c1[1] - c0[1]) * e) * cam.k;
      apply();
      if (p < 1) rafCam = requestAnimationFrame(step); else { rafCam = 0; crisp(); if (done) done(); }
    }
    rafCam = requestAnimationFrame(step);
  }
  function startDrift() {
    if (reduceMotion) return;
    stopCam();
    var bx = cam.x, t0 = 0, n = 0; drifting = true;
    function step(t) {
      if (!drifting) return;
      if (++n === 3) { world.classList.add('moving'); t0 = t; }
      if (n > 3) { cam.x = bx + Math.sin((t - t0) / 1000 * .17) * 34 * cam.k; apply(); }
      rafCam = requestAnimationFrame(step);
    }
    rafCam = requestAnimationFrame(step);
  }
  function cameraFor(name, animate) {
    var t = targetCam(name);
    if (!t) { stopCam(); crisp(); return; }
    var after = function () { if (screen === 'entry' || screen === 'story') startDrift(); };
    fly(t, animate ? (name === 'hunt' ? 1200 : 1000) : 0, after);
  }
  function zoomBy(f) { var c = { k: clampK(cam.k * f) }, wx = (vw / 2 - cam.x) / cam.k, wy = (vh / 2 - cam.y) / cam.k; c.x = vw / 2 - wx * c.k; c.y = vh / 2 - wy * c.k; fly(clampCam(c), 260); }
  function zoomAt(sx, sy, f) {
    var k = clampK(cam.k * f), wx = (sx - cam.x) / cam.k, wy = (sy - cam.y) / cam.k;
    cam.k = k; cam.x = sx - wx * k; cam.y = sy - wy * k; clampCam(); world.classList.add('moving'); apply(); settle();
  }

  /* 드래그·핀치·휠 */
  var pts = {}, gesture = null;
  function ptIds() { return Object.keys(pts); }
  function startGesture() {
    var ids = ptIds(), a, b;
    if (ids.length === 1) { a = pts[ids[0]]; gesture = { mode: 'pan', sx: a.x, sy: a.y, cx: cam.x, cy: cam.y, moved: gesture ? true : false, t: Date.now() }; }
    else if (ids.length >= 2) {
      a = pts[ids[0]]; b = pts[ids[1]];
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      gesture = { mode: 'pinch', d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), k0: cam.k, wx: (mx - cam.x) / cam.k, wy: (my - cam.y) / cam.k, moved: true };
      world.classList.add('moving');
    } else gesture = null;
  }
  viewport.addEventListener('pointerdown', function (e) {
    if (screen !== 'hunt' || (e.pointerType === 'mouse' && e.button !== 0)) return;
    stopCam();
    try { viewport.setPointerCapture(e.pointerId); } catch (err) { }
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    startGesture();
  });
  viewport.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId] || !gesture) return;
    pts[e.pointerId].x = e.clientX; pts[e.pointerId].y = e.clientY;
    if (gesture.mode === 'pan') {
      var dx = e.clientX - gesture.sx, dy = e.clientY - gesture.sy;
      if (!gesture.moved && Math.hypot(dx, dy) > (e.pointerType === 'mouse' ? 4 : 8)) { gesture.moved = true; }
      if (gesture.moved) { viewport.classList.add('dragging'); world.classList.add('moving'); hideHint(); cam.x = gesture.cx + dx; cam.y = gesture.cy + dy; clampCam(); apply(); }
    } else {
      var ids = ptIds(), a = pts[ids[0]], b = pts[ids[1]];
      if (!a || !b) return;
      var k = clampK(gesture.k0 * Math.hypot(a.x - b.x, a.y - b.y) / gesture.d0), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      cam.k = k; cam.x = mx - gesture.wx * k; cam.y = my - gesture.wy * k; clampCam(); apply(); hideHint();
    }
  });
  function endPointer(e) {
    if (!pts[e.pointerId]) return;
    var g = gesture;
    delete pts[e.pointerId];
    try { viewport.releasePointerCapture(e.pointerId); } catch (err) { }
    if (g && g.mode === 'pan' && !g.moved && e.type === 'pointerup' && Date.now() - g.t < 700) tapAt(e.clientX, e.clientY);
    if (ptIds().length) startGesture(); else { gesture = null; viewport.classList.remove('dragging'); settle(); }
  }
  viewport.addEventListener('pointerup', endPointer);
  viewport.addEventListener('pointercancel', endPointer);
  viewport.addEventListener('wheel', function (e) {
    if (screen !== 'hunt') return;
    e.preventDefault(); stopCam(); hideHint();
    var dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    zoomAt(e.clientX, e.clientY, Math.exp(-dy * (e.ctrlKey ? .01 : .0016)));
  }, { passive: false });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  function tapAt(x, y) {
    var el = document.elementFromPoint(x, y), g = el && el.closest ? el.closest('.gift') : null;
    if (g) onGift(g.getAttribute('data-id'));
  }

  /* =====================================================================
     화면 전환
     ===================================================================== */
  function go(name) {
    if (screen === 'result' && name !== 'result') { FX.Burst.stop(); clearTimeout(revealT1); clearTimeout(revealT2); }
    if (name !== 'story') clearInterval(typeT);
    if (screen === 'hunt' && name !== 'hunt') clueStop();
    screen = name; document.body.setAttribute('data-screen', name);
    ['entry', 'story', 'hunt', 'result'].forEach(function (n) { $('scr-' + n).classList.toggle('on', n === name); });
    cameraFor(name, booted);
    if (name === 'entry') updateEntry();
  }

  /* ---------- ① 입장 ---------- */
  function updateEntry() {
    var panel = document.querySelector('.entry-panel');
    var mode = phase === 'before' ? 'before' : phase === 'expired' ? 'expired' : (phase === 'live' || phase === 'ended') ? 'form' : 'wait';
    panel.setAttribute('data-mode', mode);
    if (!joining) $('btnStart').disabled = false;
    if (mode === 'wait') {
      var conf = API.configured(), bad = conf && pollFails >= 2;
      $('waitTitle').textContent = !conf ? '아직 준비 중이에요' : bad ? '서버에 연결하지 못했어요' : '산타마을로 가는 중이에요';
      $('waitDesc').innerHTML = !conf ? '게임 서버가 아직 연결되지 않았어요.' : bad ? '인터넷 연결을 확인해 주세요.<br>자동으로 다시 연결하고 있어요.' : '잠시만 기다려 주세요.';
      $('entryFoot').textContent = '';
      return;
    }
    if (mode === 'before') {
      var late = now() >= S.start;
      $('beforeTitle').textContent = late ? '곧 시작해요' : '게임 시작까지';
      $('beforeDesc').innerHTML = late ? '운영진이 시작을 준비하고 있어요.<br>이 화면을 켜 둔 채로 잠시만 기다려 주세요.' : '시간이 되면 새로고침 없이 바로 입장할 수 있어요.<br>이 화면을 켜 둔 채로 기다려 주세요.';
    }
    if (phase === 'ended') {
      $('formTitle').textContent = '게임이 종료되었어요';
      $('formDesc').textContent = '이름과 참여 코드를 입력하면 내 선물을 확인할 수 있어요.';
      if (!joining) $('btnStart').textContent = '내 선물 확인하기';
      $('entryFoot').textContent = '결과 확인 기한 · ' + fmtDate(S.until) + '까지';
    } else {
      $('formTitle').textContent = '산타마을에 오신 걸 환영해요';
      $('formDesc').textContent = '이름과 개인별 참여 코드를 입력해 주세요.';
      if (!joining) $('btnStart').textContent = '게임 시작';
      $('entryFoot').textContent = phase === 'before' ? '게임 시간 · ' + fmtDay(S.start) + ' ' + fmtTime(S.start) + ' ~ ' + fmtTime(S.end)
        : phase === 'live' ? fmtTime(S.end) + '에 모두 함께 종료돼요' : '';
    }
  }
  function norm(s) { return (s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function loginError(msg) {
    $('loginError').textContent = msg;
    var p = document.querySelector('.entry-panel'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
  }
  function waitText(sec) { sec = Math.max(1, sec || 0); return sec >= 60 ? Math.ceil(sec / 60) + '분' : sec + '초'; }
  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (joining || phase !== 'live' && phase !== 'ended') return;
    var name = $('inName').value.replace(/\s+/g, ''), code = norm($('inCode').value), btn = $('btnStart');
    if (!name || !code) { loginError('이름과 참여 코드를 모두 입력해 주세요.'); return; }
    function done() { joining = false; btn.disabled = false; updateEntry(); }
    joining = true; btn.disabled = true; btn.textContent = '확인하는 중…'; $('loginError').textContent = '';
    API.join(name, code).then(function (r) {
      if (!r || !r.ok) {
        done();
        var er = r && r.error;
        if (er === 'locked') loginError('여러 번 틀려서 잠시 잠겼어요. ' + waitText(r.wait) + ' 뒤에 다시 시도해 주세요.');
        else if (er === 'closed') { pollSoon(0); loginError('지금은 입장할 수 없어요. 잠시 후 다시 시도해 주세요.'); }
        else if (r && r.left === 0) loginError('이름 또는 참여 코드가 맞지 않아요. 5번 틀려서 3분 동안 입장이 잠겨요.');
        else loginError('이름 또는 참여 코드가 맞지 않아요. 다시 확인해 주세요.' + (r && r.left > 0 && r.left <= 2 ? ' (' + r.left + '번 더 틀리면 3분 동안 잠겨요)' : ''));
        return;
      }
      $('inName').value = ''; $('inCode').value = '';
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      myResult = null; resultTries = 0;
      session = { token: r.token, name: r.name };
      me = { name: r.name };
      saveSession();
      Sound.sfx('start');
      pollFresh().then(function () { done(); if (me) route(); });
    }, function () { done(); loginError('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); });
  });
  function route() {
    $('hudMe').textContent = me.name + '님';
    if (myPick()) { showResult(!session.seen); return; }
    if (phase !== 'live') { waitDone(0); return; }
    if (session.story) { enterHunt(); return; }
    startStory();
  }
  /* 종료 직후: 서버가 미참여자를 자동 확정할 때까지 잠깐 기다렸다가 결과로 이동 */
  function waitDone(n) {
    pollFresh().then(function () {
      if (!me) return;
      if (myPick() || phase === 'live') { route(); return; }
      if (phase !== 'ended') { logout(); go('entry'); return; }
      if (n < 8) setTimeout(function () { waitDone(n + 1); }, 800);
      else toast('결과를 아직 불러오지 못했어요. 잠시 후 다시 시도해 주세요.', 4000);
    });
  }

  /* ---------- ② 스토리 ---------- */
  var LINES = [
    '호호호! 메리 크리스마스!',
    '이런, 큰일이구나!\n선물을 배달하던 중 마을 곳곳에 떨어뜨리고 말았단다.',
    '마을에 숨겨진 선물을 찾아보렴!',
    '서두르지 않아도 괜찮단다.\n어느 상자가 더 좋고 나쁜 건 없으니, 마음에 드는 상자를 고르렴!',
    '과연 어떤 선물이 기다리고 있을까?'
  ];
  var li = 0, typeT = 0, typing = false;
  function startStory() { go('story'); li = -1; nextLine(); }
  function nextLine() {
    li++;
    if (li >= LINES.length) { endStory(); return; }
    var line = LINES[li], n = 0, dlg = $('dialog'), txt = $('dialogText'), dots = '';
    for (var i = 0; i < LINES.length; i++) dots += '<i' + (i <= li ? ' class="on"' : '') + '></i>';
    $('dialogDots').innerHTML = dots;
    $('dialogNext').textContent = li === LINES.length - 1 ? '선물 찾으러 가기' : '다음';
    dlg.classList.remove('ready'); txt.textContent = ''; typing = true;
    clearInterval(typeT);
    if (reduceMotion) { txt.textContent = line; typing = false; dlg.classList.add('ready'); return; }
    typeT = setInterval(function () {
      n++; txt.textContent = line.slice(0, n);
      if (n >= line.length) { clearInterval(typeT); typing = false; dlg.classList.add('ready'); }
    }, 42);
  }
  function advance() {
    if (screen !== 'story' || modalOpen()) return;
    if (typing) { clearInterval(typeT); typing = false; $('dialogText').textContent = LINES[li]; $('dialog').classList.add('ready'); }
    else { Sound.sfx('tap'); nextLine(); }
  }
  function endStory() { clearInterval(typeT); typing = false; session.story = true; saveSession(); enterHunt(); }
  $('scr-story').addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#btnSkip')) return; advance(); });
  $('btnSkip').addEventListener('click', function () { if (screen === 'story') endStory(); });

  /* ---------- ③ 보물찾기 ---------- */
  var hintT = 0, shownTaken = {};
  function moveText() { return coarse ? '밀어서 이동 · 두 손가락으로 확대' : '드래그로 마을을 둘러보고, 휠로 확대해 보세요'; }
  function showHint() { var h = $('hudHint'); $('hudHintText').textContent = moveText(); h.classList.remove('hide'); clearTimeout(hintT); hintT = setTimeout(hideHint, 8000); }
  function hideHint() { $('hudHint').classList.add('hide'); }
  function enterHunt() {
    go('hunt'); refreshGifts(false); updateHud(); pollSoon(0);
    if (!session.guide) { hideHint(); clueStop(); openModal('mGuide'); } else { showHint(); clueArm(); }
  }
  $('btnGuideOk').addEventListener('click', function () {
    closeModal('mGuide'); if (me) { session.guide = true; saveSession(); }
    if (screen === 'hunt') { showHint(); if (!clueBase && !clueReady && !clue) clueArm(); }
  });

  /* 힌트: 보물찾기 화면에 들어온 뒤(또는 마지막으로 선물을 발견한 뒤) 1분 동안 선물을 발견하지 못하면 버튼이 켜집니다.
     누르면 아직 아무도 고르지 않은 선물 한 개의 '주변'을 은은하게 비춥니다. 상품 배정과는 무관합니다. */
  var CLUE_WAIT = 60000, CLUE_SHOW = 30000, CLUE_R = 150;
  var clueBase = 0, clueReady = false, clue = null, clueOffT = 0, clueTxt = '', clueSt = '';
  function clueRender() {
    var b = $('btnClue'), st, txt;
    if (clue) { st = 'on'; txt = '빛나는 곳을 살펴보세요'; }
    else if (clueReady) { st = 'ready'; txt = '힌트 보기'; }
    else { st = 'wait'; txt = '힌트 ' + mmss(clueBase ? CLUE_WAIT - (Date.now() - clueBase) : CLUE_WAIT); }
    if (st !== clueSt) {
      clueSt = st; b.setAttribute('data-st', st); b.disabled = st !== 'ready';
      b.setAttribute('aria-label', st === 'ready' ? '힌트 보기' : st === 'on' ? '힌트를 표시하고 있어요' : '힌트 준비 중');
    }
    if (txt !== clueTxt) { clueTxt = txt; $('clueLabel').textContent = txt; }
  }
  function clueClear() { clearTimeout(clueOffT); if (clue) { clue = null; FX.setHint(null); } }
  function clueArm() { clueClear(); clueBase = Date.now(); clueReady = false; clueRender(); }
  function clueStop() { clueClear(); clueBase = 0; clueReady = false; clueRender(); }
  function clueTick() {
    if (screen !== 'hunt') return;
    if (phase !== 'live' || !me || myPick()) { if (clueBase || clueReady || clue) clueStop(); return; }
    if (clue && S.claims[clue.id]) {   // 알려 준 선물을 다른 분이 먼저 고른 경우: 바로 다시 쓸 수 있게
      clueClear(); clueReady = true; toast('힌트로 알려 드린 선물을 다른 분이 먼저 골랐어요. 힌트를 다시 쓸 수 있어요.', 3600);
    } else if (!clue && !clueReady && clueBase && Date.now() - clueBase >= CLUE_WAIT) {
      clueReady = true; Sound.sfx('notice'); if (!modalOpen()) toast('힌트 버튼이 켜졌어요. 왼쪽 아래를 눌러 보세요');
    }
    clueRender();
  }
  function clueUse() {
    if (!clueReady || screen !== 'hunt' || phase !== 'live' || !me || myPick()) return;
    var free = V.gifts.filter(function (g) { return !S.claims[g.id]; });
    if (!free.length) { toast('남은 선물이 없어요'); return; }
    // 지금 보고 있는 곳에서 가까운 선물을 우선하되, 늘 같은 곳만 가리키지 않도록 가까운 셋 중 하나
    var cx = (vw / 2 - cam.x) / cam.k, cy = (vh / 2 - cam.y) / cam.k, i, h = 7;
    free.sort(function (a, b) { return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy); });
    var g = free[randInt(Math.min(3, free.length))];
    // 선물이 표시 영역 한가운데에 오지 않도록 중심을 조금 비켜 둠(선물은 항상 영역 안에 있음)
    for (i = 0; i < g.id.length; i++) h = (h * 31 + g.id.charCodeAt(i)) % 997;
    var an = h / 997 * 6.283, off = 36 + h % 34;
    clue = { id: g.id, x: g.x + Math.cos(an) * off, y: g.y + Math.sin(an) * off * .7, r: CLUE_R };
    clueReady = false; clueBase = Date.now();
    FX.setHint(clue); hideHint(); Sound.sfx('notice');
    fly(clampCam(camAt(clue.x, clue.y, Math.min(1.15, Math.max(cam.k, .8)))), 700);
    clearTimeout(clueOffT); clueOffT = setTimeout(function () { clueClear(); clueRender(); }, CLUE_SHOW);
    toast('산타의 힌트! 빛나는 곳 근처를 살펴보세요', 3600);
    clueRender();
  }
  $('btnClue').addEventListener('click', clueUse);
  $('btnHelp').addEventListener('click', function () { openModal('mGuide'); });
  $('btnRules').addEventListener('click', function () { openModal('mRules', 'btnRulesOk'); });
  $('btnRulesOk').addEventListener('click', function () { closeModal('mRules'); });
  $('btnZoomIn').addEventListener('click', function () { zoomBy(1.4); });
  $('btnZoomOut').addEventListener('click', function () { zoomBy(1 / 1.4); });
  $('btnZoomFit').addEventListener('click', function () { fly(camAt(CX, HY, fitK(), .5, .53), 500); });

  function updateHud() {
    $('hudGifts').textContent = V.gifts.filter(function (g) { return !S.claims[g.id]; }).length;
  }
  /* 선물상자 수는 참여 인원을 따라갑니다. 마을에 그려 둔 상자보다 인원이 적으면 남는 상자를 치웁니다.
     치우는 순서: 따로 놓인 상자부터. 풍경과 한 몸으로 그린 상자(썰매·굴뚝·우물 등)는 맨 나중 */
  var ALL_GIFTS = null, boxN = -1;
  var BOX_DROP = ['g23', 'g18', 'g15', 'g12', 'g16', 'g13', 'g14', 'g10', 'g08', 'g05', 'g03', 'g01', 'g07', 'g06', 'g04', 'g20', 'g02', 'g17', 'g09', 'g11', 'g22', 'g21', 'g19'];
  function syncBoxes() {
    if (!ALL_GIFTS) ALL_GIFTS = V.gifts.slice();
    var n = Math.min(ALL_GIFTS.length, S.members || ALL_GIFTS.length), off = {}, i;
    if (n === boxN) return;
    boxN = n;
    for (i = 0; i < ALL_GIFTS.length - n; i++) off[BOX_DROP[i]] = 1;
    V.gifts.length = 0;
    ALL_GIFTS.forEach(function (g) { if (!off[g.id]) V.gifts.push(g); });
    each($('village').querySelectorAll('.gift'), function (el) { el.style.display = off[el.getAttribute('data-id')] ? 'none' : ''; });
    each(document.querySelectorAll('.pill-gift i'), function (el) { el.textContent = '/ ' + V.gifts.length; });
    $('guideBoxes').textContent = '선물상자는 모두 ' + V.gifts.length + '개';
    FX.setGifts(V.gifts.filter(function (g) { return !S.claims[g.id]; }));
    updateHud();
  }
  function refreshGifts(announce) {
    var svg = $('village'), claims = S.claims, ids = Object.keys(claims), fresh = [], k, changed = false;
    for (k in shownTaken) if (!claims[k]) { V.resetGifts(svg); shownTaken = {}; changed = true; break; }
    ids.forEach(function (id) { if (!shownTaken[id]) { shownTaken[id] = 1; V.setTaken(svg, id); fresh.push(id); } });
    if (fresh.length || changed) {
      FX.setGifts(V.gifts.filter(function (g) { return !claims[g.id]; }));
      each(svg.querySelectorAll('.gift'), function (g) { var t = !!claims[g.getAttribute('data-id')]; g.setAttribute('aria-label', t ? '이미 선택된 선물상자' : '선물상자'); g.setAttribute('aria-disabled', t ? 'true' : 'false'); });
    }
    updateHud();
    if (confirmId && claims[confirmId] && !claims[confirmId].me) confirmTaken();
    if (announce && screen === 'hunt' && fresh.length) {
      // 다른 참여자의 이름은 서버가 가운데 글자를 가려서 내려 줍니다(예: 김*늘)
      var names = fresh.filter(function (id) { return !claims[id].me; }).map(function (id) { return claims[id].n || '다른 분'; });
      if (names.length === 1) toast(names[0] + '님이 선물을 골랐어요');
      else if (names.length > 1) toast(names[0] + '님 외 ' + (names.length - 1) + '명이 선물을 골랐어요');
    }
  }
  function giftInfo(id) { for (var i = 0; i < V.gifts.length; i++) if (V.gifts[i].id === id) return V.gifts[i]; return null; }
  function pickButtons(busy) { $('btnPick').disabled = busy; $('btnMore').disabled = busy; $('btnPick').textContent = busy ? '여는 중…' : '선택하기'; }
  function onGift(id) {
    if (screen !== 'hunt' || phase !== 'live' || modalOpen() || !me || picking) return;
    var g = giftInfo(id); if (!g) return;
    hideHint();
    if (S.claims[id]) { var c = S.claims[id]; toast((c.n ? c.n + '님이' : '다른 분이') + ' 먼저 고른 선물이에요'); return; }
    if (myPick()) return;
    if (cam.k < .4) { fly(clampCam(camAt(g.x, g.y, .85)), 520); return; } // 너무 작게 보일 땐 먼저 가까이
    confirmId = id; Sound.sfx('tap');
    clueArm();   // 선물을 발견했으므로 힌트 대기 시간을 처음부터 다시 셈
    $('confirmArt').innerHTML = V.giftPreview(g.pal);
    $('mConfirmT').textContent = '이 선물을 선택하시겠어요?';
    $('confirmDesc').textContent = '한 번 선택하면 바꿀 수 없어요.';
    $('btnPick').style.display = '';
    pickButtons(false);
    openModal('mConfirm', 'btnMore');
  }
  function confirmTaken() {
    $('mConfirmT').textContent = '앗, 방금 다른 분이 먼저 골랐어요';
    $('confirmDesc').textContent = '아쉽지만 다른 선물을 찾아볼까요?';
    $('btnPick').style.display = 'none';
    $('btnMore').disabled = false;
  }
  $('btnMore').addEventListener('click', function () { if (!picking) closeModal('mConfirm'); });
  $('btnPick').addEventListener('click', function () {
    if (picking) return;
    if (!me || !confirmId) { closeModal('mConfirm'); return; }
    var id = confirmId;
    picking = true; pickButtons(true);
    function reset() { picking = false; pickButtons(false); }
    API.pick(session.token, id).then(function (r) {
      if (r && r.ok) {
        // 서버가 선택을 확정함 → 내 선물 정보를 받아 상자를 엽니다
        S.me = S.me || { name: me.name }; S.me.done = true; S.me.gift = id; S.me.auto = false;
        S.claims[id] = { n: '', me: true };
        Sound.sfx('pick'); API.poke(); refreshGifts(false);
        var open = function () { reset(); closeModal('mConfirm'); showResult(true); };
        return loadResult().then(open, open);
      }
      reset();
      var er = r && r.error;
      if (er === 'taken') { if (!S.claims[id]) S.claims[id] = { n: '', me: false }; confirmId = id; refreshGifts(false); confirmTaken(); pollSoon(0); }
      else if (er === 'already') { closeModal('mConfirm'); pollFresh().then(function () { if (me && myPick()) showResult(true); }); }
      else if (er === 'auth') { closeModal('mConfirm'); expireSession(); }
      else { closeModal('mConfirm'); pollSoon(0); tick(); }
    }, function () { reset(); toast('연결이 불안정해요. 다시 한 번 눌러 주세요.', 3200); });
  });
  $('btnEndedOk').addEventListener('click', function () { closeModal('mEnded'); if (me) route(); else go('entry'); });

  /* ---------- ⑤ 결과 ---------- */
  var revealT1 = 0, revealT2 = 0, cardBlob = null, cardToken = 0;
  /* 내 선물 정보(상품명·사진)는 선택이 확정된 뒤에만, 본인 것만 서버에서 받아 옵니다 */
  function loadResult() {
    if (myResult) return Promise.resolve(myResult);
    var tk = session.token;
    return API.result(tk).then(function (r) {
      if (r && r.ok) {
        var res = { name: r.prize, img: r.image || '', gift: r.gift || null, auto: !!r.auto, changed: !!r.changed };
        if (session.token === tk) myResult = res;
        return res;
      }
      var e = new Error('result'); e.kind = r && r.error; throw e;
    });
  }
  /* 종료 처리에서 내 선물이 더 좋은 것으로 바뀔 수 있어, 종료 순간 결과 화면에 있던 사람은 다시 확인합니다 */
  function recheckResult(n) {
    if (!me || !myResult || screen !== 'result') return;
    var old = myResult, tk = session.token;
    var again = function () { if (n < 2) setTimeout(function () { recheckResult(n + 1); }, 6000); };
    API.result(tk).then(function (r) {
      if (!me || session.token !== tk || screen !== 'result' || myResult !== old) return;
      if (r && r.ok && (r.prize !== old.name || !!r.changed !== old.changed)) {
        myResult = { name: r.prize, img: r.image || '', gift: r.gift || null, auto: !!r.auto, changed: !!r.changed };
        reveal(false, myResult);
        if (myResult.changed) toast('선물이 더 좋은 것으로 바뀌었어요!', 4200);
      } else again();
    }, again);
  }
  function showResult(animate) {
    if (resultBusy || !me) return;
    resultBusy = true;
    loadResult().then(function (res) {
      resultBusy = false; resultTries = 0;
      if (me && myResult === res) reveal(animate, res);
    }, function (e) {
      resultBusy = false;
      if (!me) return;
      if (e && e.kind === 'auth') { expireSession(); return; }
      if (e && e.kind === 'expired') { pollSoon(0); return; }
      if (++resultTries > 6) { resultTries = 0; toast('선물 정보를 불러오지 못했어요. 잠시 후 다시 입장해 주세요.', 4200); return; }
      if (resultTries === 2) toast('선물 정보를 불러오고 있어요…', 2600);
      setTimeout(function () { if (me && screen !== 'result') showResult(animate); }, 1500);
    });
  }
  function reveal(animate, res) {
    closeModals();
    var g = res.gift ? giftInfo(res.gift) : null, scr = $('scr-result');
    var cv = $('cardCv'); cv.classList.remove('ready'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    var ci = $('cardImg'); ci.classList.remove('ready'); ci.removeAttribute('src');
    cv.setAttribute('aria-label', '축하합니다! ' + me.name + '님이 찾은 선물은 ' + res.name + '입니다.');
    $('resultNote').textContent = (res.auto ? '시간 안에 고르지 못해 선물이 자동으로 배정되었어요.\n' : res.changed ? '고르지 못한 분이 있어, 더 좋은 선물로 바뀌었어요!\n' : '') + '결과는 ' + fmtDate(S.until) + '까지 볼 수 있어요.';
    $('opening').innerHTML = Art.bigGift(V.PAL[g ? g.pal : 0], 'O');
    scr.classList.remove('st-shake', 'st-open', 'st-card');
    go('result');
    FX.Burst.start($('burst'));
    clearTimeout(revealT1); clearTimeout(revealT2);
    cardBlob = null;
    drawCard(++cardToken, function (b, tk) { if (tk === cardToken) cardBlob = b; });
    if (animate && !reduceMotion) {
      void scr.offsetWidth; scr.classList.add('st-shake'); Sound.sfx('shake');
      revealT1 = setTimeout(function () {
        scr.classList.add('st-open'); Sound.sfx('open');
        var r = $('opening').getBoundingClientRect(); FX.Burst.boom(r.left + r.width / 2, r.top + r.height * .45);
        revealT2 = setTimeout(function () { scr.classList.add('st-card'); markSeen(); }, 950);
      }, 1350);
    } else { scr.classList.add('st-card'); FX.Burst.rain(); markSeen(); }
  }
  function markSeen() { if (me && !session.seen) { session.seen = true; saveSession(); } }
  $('btnHome').addEventListener('click', function () { logout(); go('entry'); });

  /* 당첨 엽서 — 화면에 보이는 카드와 저장되는 PNG는 같은 그림입니다(1080×1440).
     상품 사진은 가로세로 비율을 그대로 유지한 채 액자 안에 맞춰 넣습니다(자르거나 늘리지 않음). */
  function imgSrc(p) { return /^\s*</.test(p.img) ? svgUrl(p.img) : p.img; }   // SVG 문자열 또는 이미지 파일 경로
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
  function stamp(x, cx, cy, FONT) {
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
  var cardInfo = null;
  var CARD_FONT = 'NanumSquareRound, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif', CARD_WEIGHTS = ['400', '700', '800'];
  function paintCard(x, d) {
    var W = 1080, H = 1440, FONT = d.FONT, g, fs, tw;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setLineDash([]); x.globalAlpha = 1;
    // 바깥 테두리: 크리스마스 레드 + 금빛 점선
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
    [[300, 150, 11], [246, 352, 13], [836, 378, 15], [112, 742, 11], [968, 690, 13], [116, 1168, 14], [962, 1128, 10], [214, 1318, 10]].forEach(function (p) { spark(x, p[0], p[1], p[2]); });
    holly(x, 108, 112, 1, 1); holly(x, W - 108, H - 112, -1, 1);
    stamp(x, 902, 176, FONT);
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
    var FX0 = 150, FY0 = 456, FW = 780, FH = 606, PAD = 34, AX = FX0 + PAD, AY = FY0 + PAD, AW = FW - PAD * 2, AH = FH - PAD * 2;
    x.shadowColor = 'rgba(120,80,30,.3)'; x.shadowBlur = 30; x.shadowOffsetY = 12;
    x.fillStyle = '#FFFFFF'; rr(x, FX0, FY0, FW, FH, 22); x.fill();
    x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
    g = x.createLinearGradient(FX0, FY0, FX0 + FW, FY0 + FH); g.addColorStop(0, '#E9C877'); g.addColorStop(.5, '#C99A3F'); g.addColorStop(1, '#E9C877');
    x.strokeStyle = g; x.lineWidth = 6; rr(x, FX0, FY0, FW, FH, 22); x.stroke();
    x.strokeStyle = '#EFDDB2'; x.lineWidth = 2; rr(x, FX0 + 13, FY0 + 13, FW - 26, FH - 26, 13); x.stroke();
    cardInfo = { area: [AX, AY, AW, AH], drawn: null, natural: null };
    if (d.img && d.img.naturalWidth && d.img.naturalHeight) {
      var iw = d.img.naturalWidth, ih = d.img.naturalHeight, sc = Math.min(AW / iw, AH / ih), dw = iw * sc, dh = ih * sc, dx = AX + (AW - dw) / 2, dy = AY + (AH - dh) / 2;
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      try { x.drawImage(d.img, dx, dy, dw, dh); cardInfo.drawn = [dx, dy, dw, dh]; cardInfo.natural = [iw, ih]; } catch (e) { }
    }
    if (!cardInfo.drawn) { x.font = '400 34px ' + FONT; x.fillStyle = '#B9A58A'; x.fillText('상품 사진을 불러오지 못했어요', 540, FY0 + FH / 2 + 12); }
    bow(x, 540, FY0 - 1, .8);
    // 상품명
    fs = 88; x.font = '800 ' + fs + 'px ' + FONT;
    while (fs > 48 && x.measureText(d.prize).width > 850) { fs -= 4; x.font = '800 ' + fs + 'px ' + FONT; }
    x.fillStyle = '#3A2418'; x.fillText(d.prize, 540, 1180);
    x.strokeStyle = '#D2A24C'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(350, 1224); x.lineTo(506, 1224); x.moveTo(574, 1224); x.lineTo(730, 1224); x.stroke(); x.lineCap = 'butt';
    x.fillStyle = '#D2A24C'; spark(x, 540, 1224, 17);
    x.font = '400 36px ' + FONT; x.fillStyle = '#7A5A45'; x.fillText('따뜻하고 행복한 크리스마스 보내세요', 540, 1286);
    x.font = '700 28px ' + FONT; x.fillStyle = '#A07B3A'; x.fillText(d.year + ' 크리스마스 보물찾기', 540, 1340);
  }
  function drawCard(tk, cb) {
    var prize = myPrize(), name = me ? me.name : '', c = $('cardCv');
    if (!prize) { cb(null, tk); return; }
    var wait = function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); };
    // 카드 글자는 나눔스퀘어라운드 세 굵기를 모두 불러온 뒤에 그림(글꼴 파일을 못 찾는 경우에만 8초 뒤 고딕 대체 글꼴로 그림)
    var fonts = (document.fonts && document.fonts.load) ? Promise.race([Promise.all(CARD_WEIGHTS.map(function (w) { return document.fonts.load(w + ' 40px NanumSquareRound', '가A1'); })), wait(8000)]).catch(function () { }) : Promise.resolve();
    var img = new Image(), imgReady = new Promise(function (res) { img.onload = function () { res(true); }; img.onerror = function () { res(false); }; });
    if (prize.img) img.src = imgSrc(prize); else img.onerror();
    Promise.all([fonts, Promise.race([imgReady, wait(4000)])]).then(function (r) {
      if (tk !== cardToken) { cb(null, tk); return; }
      paintCard(c.getContext('2d'), { name: name, prize: prize.name, club: S.club, title: S.title, year: kst(S.start).y, img: r[1] === true ? img : null, FONT: CARD_FONT });
      c.classList.add('ready');
      // 같은 그림을 img 로도 올려 둠: 캔버스는 길게 눌러도 저장 메뉴가 나오지 않지만 img 는 어느 브라우저에서나 나옴
      try { var ci = $('cardImg'); ci.src = c.toDataURL('image/png'); ci.alt = c.getAttribute('aria-label') || '당첨 카드'; ci.classList.add('ready'); } catch (e) { }
      try { c.toBlob(function (b) { cb(b, tk); }, 'image/png'); } catch (e) { cb(null, tk); }
    });
  }
  function withCard(cb) { if (cardBlob) cb(cardBlob); else drawCard(++cardToken, function (b) { cardBlob = b; cb(b); }); }
  /* 길게 눌러 저장 안내: 카카오톡 같은 앱 안의 화면과 아이폰에서는 파일 내려받기가 사진첩으로 가지 않음 */
  function openSaveHelp() {
    var src = $('cardImg').getAttribute('src');
    if (!src) { toast('이미지를 만들지 못했어요. 화면을 캡처해 주세요.'); return; }
    $('saveImg').src = src;
    openModal('mSave', 'btnSaveClose');
  }
  function saveImage() {
    withCard(function (blob) {
      if (!blob || !me) { toast('이미지를 만들지 못했어요. 화면을 캡처해 주세요.'); return; }
      // 앱 안의 화면과 아이폰은 파일 내려받기가 사진첩으로 가지 않으므로 ‘길게 눌러 저장’으로 안내
      if (IN_APP || IS_IOS) { openSaveHelp(); return; }
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = '산타마을-당첨카드-' + me.name + '.png';
      document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast('당첨 카드 이미지를 저장했어요');
    });
  }
  $('btnSave').addEventListener('click', saveImage);
  $('btnSaveClose').addEventListener('click', function () { closeModal('mSave'); });

  /* ---------- 배경음악 ---------- */
  function setBgm(on) {
    var ok = Sound.setOn(on);
    each([$('btnBgmEntry'), $('btnBgmHud')], function (b) {
      b.setAttribute('aria-pressed', ok ? 'true' : 'false');
      b.querySelector('.ic').innerHTML = Art.icon[ok ? 'musicOn' : 'musicOff'];
      var lb = b.querySelector('.lb'); if (lb) lb.textContent = ok ? '배경음악 끄기' : '배경음악 켜기';
    });
    if (on && !ok) toast('이 브라우저에서는 소리를 재생할 수 없어요');
  }
  $('btnBgmEntry').addEventListener('click', function () { setBgm(!Sound.isOn()); });
  $('btnBgmHud').addEventListener('click', function () { setBgm(!Sound.isOn()); });

  /* ---------- 키보드 ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName;
    if (e.key === 'Escape') {
      if ($('mConfirm').classList.contains('on')) { if (!picking) closeModal('mConfirm'); }
      else if ($('mSave').classList.contains('on')) closeModal('mSave');
      else if ($('mRules').classList.contains('on')) closeModal('mRules');
      else if ($('mGuide').classList.contains('on')) $('btnGuideOk').click();
      return;
    }
    if (tag === 'INPUT' || tag === 'BUTTON' || modalOpen() || e.repeat) return;
    if (screen === 'story' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); return; }
    if (screen !== 'hunt') return;
    var g = e.target && e.target.closest ? e.target.closest('.gift') : null;
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onGift(g.getAttribute('data-id')); return; }
    if (e.key === '+' || e.key === '=') zoomBy(1.4);
    else if (e.key === '-') zoomBy(1 / 1.4);
    else if (e.key.indexOf('Arrow') === 0) {
      e.preventDefault(); stopCam();
      cam.x += e.key === 'ArrowLeft' ? 90 : e.key === 'ArrowRight' ? -90 : 0; cam.y += e.key === 'ArrowUp' ? 90 : e.key === 'ArrowDown' ? -90 : 0;
      clampCam(); apply();
    }
  });
  $('village').addEventListener('focusin', function (e) {
    var g = e.target && e.target.closest ? e.target.closest('.gift') : null, ok = false;
    try { ok = g && g.matches(':focus-visible'); } catch (err) { }
    if (ok && screen === 'hunt') { var info = giftInfo(g.getAttribute('data-id')); if (info) fly(clampCam(camAt(info.x, info.y, Math.max(cam.k, .8))), 400); }
  });

  /* =====================================================================
     시계: 서버 시각 기준으로 모든 상태를 판정
     ===================================================================== */
  var lateShown = null;
  function tick() {
    if (!polling && Date.now() >= pollAt && API.configured()) poll();
    var t = now(), ph = phaseAt(t);
    if (ph !== phase) { var prev = phase; phase = ph; onPhase(prev, ph); }
    render(t);
    if (ph === 'live') notices(t);
    clueTick();
  }
  function modalOpenExceptConfirm() { return ['mGuide', 'mEnded', 'mSave'].some(function (id) { return $(id).classList.contains('on'); }); }
  function onPhase(prev, ph) {
    updateEntry();
    pollSoon(0);                                   // 단계가 바뀌는 순간 서버에 바로 확인
    if (prev === null || prev === 'wait') return;
    if (ph === 'live' && prev === 'before') { if (screen === 'entry') { banner('게임이 시작되었어요! 지금 입장해 주세요'); Sound.sfx('start'); } }
    else if (ph === 'ended') {
      if (me && screen === 'result') setTimeout(function () { recheckResult(0); }, 1500); else myResult = null;
      if (me && (screen === 'hunt' || screen === 'story')) { picking = false; closeModals(); hideHint(); openModal('mEnded'); Sound.sfx('notice'); }
      else if (screen === 'entry' && prev === 'live') banner('게임이 종료되었어요');
    }
    else if (ph === 'expired') { closeModals(); logout(); go('entry'); }
    else if (ph === 'before' && me) { closeModals(); logout(); go('entry'); }
  }
  function notices(t) {
    var rem = S.end - t;
    CFG.notices.forEach(function (n) {
      if (shown[n] || rem > n * 60000 || rem <= n * 60000 - 4000) return;
      shown[n] = 1;
      if (me && !myPick() && (screen === 'hunt' || screen === 'story')) {
        banner(n === 1 ? '게임 종료 1분 전! 서둘러 선물을 골라 주세요' : '게임 종료 ' + n + '분 전이에요. 아직 고르지 않았다면 서둘러 주세요');
        Sound.sfx('notice');
      }
    });
  }
  function render(t) {
    if (phase === 'before') {
      var s = Math.max(0, Math.ceil((S.start - t) / 1000)), late = t >= S.start;
      $('cdD').textContent = Math.floor(s / 86400); $('cdH').textContent = p2(Math.floor(s % 86400 / 3600)); $('cdM').textContent = p2(Math.floor(s % 3600 / 60)); $('cdS').textContent = p2(s % 60);
      if (late !== lateShown) { lateShown = late; updateEntry(); }
    }
    if (screen === 'hunt') {
      var rem = S.end - t;
      $('hudTime').textContent = mmss(rem);
      $('pillTime').classList.toggle('warn', rem <= 60000 && rem > 0);
    }
  }

  /* 테스트 환경 전용 연결 고리 (운영용 묶음에는 이 부분이 들어가지 않습니다) */
  if (ENV.test) window.SantaApp = {
    S: S, gifts: V.gifts, toast: toast, poll: pollFresh, now: now, kst: kst, p2: p2,
    screen: function () { return screen; }, phase: function () { return phase; }, me: function () { return me; },
    confirmId: function () { return confirmId; }, picked: function () { return !!myPick(); }, busy: modalOpenExceptConfirm,
    fill: function (name, code) {
      if (screen !== 'entry') { logout(); closeModals(); go('entry'); }
      $('inName').value = name; $('inCode').value = code; $('loginError').textContent = '';
    },
    drop: function (msg) { var had = !!me; logoutLocal(); closeModals(); refreshGifts(false); if (screen !== 'entry') go('entry'); else updateEntry(); if (msg && (had || booted)) toast(msg); },
    clueNow: function () {
      if (screen !== 'hunt' || !me || myPick() || phase !== 'live') return false;
      clueClear(); clueBase = Date.now() - CLUE_WAIT; clueReady = false; clueTick(); return true;
    }
  };

  /* =====================================================================
     시작
     ===================================================================== */
  V.build($('village'));
  each($('village').querySelectorAll('.gift'), function (g) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', '선물상자'); });
  each(document.querySelectorAll('[data-ic]'), function (el) { el.innerHTML = Art.icon[el.getAttribute('data-ic')] || ''; });
  $('santa').innerHTML = Art.santa();
  $('endedArt').innerHTML = Art.santa();
  each(document.querySelectorAll('.pill-gift i'), function (el) { el.textContent = '/ ' + V.gifts.length; });
  $('twinkles').innerHTML = [[8, 16, 16, 0], [19, 62, 11, 1.3], [12, 84, 14, 2.4], [27, 30, 9, .7], [31, 90, 10, 3.1], [44, 7, 12, 1.9], [58, 94, 13, .4], [69, 9, 10, 2.8], [74, 78, 9, 1.6], [83, 24, 15, 3.3], [90, 58, 11, .9], [93, 88, 13, 2.1], [4, 44, 9, 3.6], [96, 40, 9, 1.1]]
    .map(function (t) { return '<i style="left:' + t[0] + '%;top:' + t[1] + '%;--s:' + t[2] + 'px;--d:-' + t[3] + 's"></i>'; }).join('');
  clueRender();
  measure();
  // 이 기기에서 이전에 입장한 기록(접속 토큰)이 있으면 이어서 진행. 토큰이 유효한지는 서버가 판단
  try { session = JSON.parse(sGet(LS, SKEY) || '{}') || {}; } catch (e) { session = {}; }
  if (session.token && session.name) me = { name: session.name }; else session = {};

  FX.init($('fx'), cam, V);
  FX.setGifts(V.gifts);
  applyTexts();
  refreshGifts(false);
  tick();
  go('entry');
  booted = true;
  setInterval(tick, 250);
  API.onPoke(function () { pollSoon(150); });                                   // 다른 참여자가 선물을 고르면 곧바로 새로 고침
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pollSoon(0); });
  window.addEventListener('online', function () { pollSoon(0); });
  window.addEventListener('resize', function () {
    measure();
    if (screen === 'hunt') { cam.k = clampK(cam.k); clampCam(); apply(); }
    else cameraFor(screen, false);
  });
  // 화면 전체가 밀려 올라가는 일을 막음(포커스 이동·자동 스크롤 대비)
  each([$('app'), $('viewport')], function (el) { el.addEventListener('scroll', function () { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } }); });
  window.addEventListener('scroll', function () { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); });
})();
