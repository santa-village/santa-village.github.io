/* 테스트 환경 전용 패널 — 운영용 묶음에는 이 파일이 들어가지 않습니다.
   게임 상태 바로 가기, 체험용 계정 입력, 가상 참여자, 참여 기록 초기화는 모두 "테스트용 DB"의 테스트 전용 함수를 부릅니다. */
(function () {
  'use strict';
  var app = window.SantaApp, API = window.Backend, Art = window.Art;
  if (!app || !API) return;
  function $(id) { return document.getElementById(id); }

  var WARPS = [['before', '시작 30초 전'], ['live', '진행 중'], ['n10', '종료 10분 전'], ['n5', '종료 5분 전'], ['n1', '종료 1분 전'],
    ['end10', '종료 10초 전'], ['ended', '종료 후'], ['expired', '조회 기한 만료'], ['real', '실제 일정']];
  var DEMO = [['참여자 A', '김하늘', 'XM-4K7P'], ['참여자 B', '정유나', 'XM-7B5Q'], ['참여자 C', '한지우', 'XM-5J3M']];
  var PHASE_NAME = { wait: '연결 중', before: '시작 전', live: '진행 중', ended: '종료 후', expired: '조회 기한 만료' };

  var el = document.createElement('aside');
  el.className = 'test'; el.id = 'test'; el.setAttribute('aria-label', '테스트 모드 패널');
  el.innerHTML =
    '<button class="test-tab" id="testTab" type="button" aria-expanded="false"><span class="ic">' + (Art.icon.flask || '') + '</span>테스트 모드</button>' +
    '<div class="test-body">' +
    '<div class="test-head"><b>테스트 모드</b><button class="test-x" id="testClose" type="button" aria-label="닫기">닫기</button></div>' +
    '<p class="test-clock" id="testClock"></p>' +
    '<p class="test-sec">게임 상태 바로 가기</p><div class="test-chips" id="testStates">' +
    WARPS.map(function (w) { return '<button type="button" data-warp="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div>' +
    '<p class="test-sec">체험용 계정 자동 입력</p><div class="test-chips">' +
    DEMO.map(function (d, i) { return '<button type="button" data-fill="' + i + '">' + d[0] + '</button>'; }).join('') + '</div>' +
    '<p class="test-sec">기타</p><div class="test-chips"><button type="button" id="testClue">힌트 바로 켜기</button><button type="button" id="testClash">동시 선택 충돌 체험</button><button type="button" id="testReset">참여 기록 초기화</button></div>' +
    '<p class="test-note">이 패널과 가상 참여자는 테스트 환경 전용이며, 실제 회원·상품·참여 기록과 분리된 테스트용 DB만 사용합니다.</p>' +
    '</div>';
  $('app').appendChild(el);

  function setOpen(open) { el.classList.toggle('open', open); $('testTab').setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function closeOnPhone() { if (window.innerWidth < 700) setOpen(false); }
  function fail() { app.toast('테스트 서버에 연결하지 못했어요.'); }
  $('testTab').addEventListener('click', function () { setOpen(true); });
  $('testClose').addEventListener('click', function () { setOpen(false); });

  Array.prototype.forEach.call(el.querySelectorAll('[data-warp]'), function (b) {
    b.addEventListener('click', function () {
      API.rpc('test_warp', { p_kind: b.getAttribute('data-warp') }).then(function (r) {
        if (r && r.reset) app.drop('참여 기록을 초기화하고 상태를 바꿨어요');
        joined = false;
        return app.poll();
      }).then(closeOnPhone, fail);
    });
  });
  Array.prototype.forEach.call(el.querySelectorAll('[data-fill]'), function (b) {
    b.addEventListener('click', function () {
      var ph = app.phase(), d = DEMO[+b.getAttribute('data-fill')];
      if (ph !== 'live' && ph !== 'ended') { app.toast('지금은 입장할 수 없는 상태예요. 먼저 ‘진행 중’을 눌러 주세요.'); return; }
      app.fill(d[1], d[2]);
      setOpen(false);
      app.toast(d[1] + '님 계정을 입력했어요. 버튼을 눌러 입장해 보세요.');
    });
  });
  $('testReset').addEventListener('click', function () {
    API.rpc('test_reset').then(function () { app.drop('참여 기록을 초기화했어요'); joined = false; return app.poll(); }).then(function () { setOpen(false); }, fail);
  });
  $('testClue').addEventListener('click', function () {
    if (app.clueNow()) setOpen(false); else app.toast('보물찾기 화면에서 눌러 주세요.');
  });
  $('testClash').addEventListener('click', function () {
    var id = app.confirmId();
    if (!id || app.S.claims[id]) { app.toast('선물 선택 확인 창이 열려 있을 때 눌러 주세요.'); return; }
    API.rpc('test_sim', { p_gift: id }).then(function (r) {
      if (r && r.ok) return app.poll();
      app.toast('지금은 충돌을 만들 수 없어요.');
    }, fail);
  });

  /* 가상 참여자: 다른 사람이 선물을 고르는 상황을 테스트 서버에서 실제로 만들어 냄 */
  var SIM_MAX = 14, WGT = [5, 3, 1], simNext = 0, simBusy = false, joined = false;
  function takenCount() { return Object.keys(app.S.claims).length; }
  function simOne() {
    var claims = app.S.claims, except = app.confirmId(), bag = [];
    if (takenCount() >= SIM_MAX || app.gifts.length - takenCount() <= 2) return Promise.resolve(false);
    app.gifts.forEach(function (g) { if (!claims[g.id] && g.id !== except) for (var i = 0; i < WGT[g.level || 0]; i++) bag.push(g.id); });
    if (!bag.length) return Promise.resolve(false);
    return API.rpc('test_sim', { p_gift: bag[Math.floor(Math.random() * bag.length)] }).then(function (r) { return !!(r && r.ok); }, function () { return false; });
  }
  function catchUp() {     // 입장했을 때: 게임이 진행된 시간만큼 이미 선택된 상자를 만들어 둠
    var S = app.S, target = Math.min(SIM_MAX, Math.floor((app.now() - S.start) / (S.end - S.start) * 16)), guard = 0;
    simBusy = true;
    (function step() {
      if (takenCount() >= target || ++guard > 20) { simBusy = false; simNext = Date.now() + 6000; return; }
      simOne().then(function (ok) { if (!ok) { simBusy = false; return; } app.poll().then(step, function () { simBusy = false; }); });
    })();
  }
  function clock() {
    var k = app.kst(app.now()), ph = app.phase();
    $('testClock').textContent = '서버 시각 ' + k.mo + '/' + k.d + '(' + k.dow + ') ' + app.p2(k.h) + ':' + app.p2(k.mi) + ':' + app.p2(k.s) + ' · ' + (PHASE_NAME[ph] || '');
    Array.prototype.forEach.call(el.querySelectorAll('[data-warp]'), function (b) { b.classList.toggle('on', b.getAttribute('data-warp') === ph); });
  }
  setInterval(function () {
    clock();
    if (!app.me()) { joined = false; return; }
    if (app.phase() !== 'live' || app.picked() || simBusy) return;
    if (!joined) { joined = true; catchUp(); return; }
    if (app.screen() !== 'hunt' || app.busy() || Date.now() < simNext) return;
    simNext = Date.now() + 9000 + Math.random() * 9000;
    simBusy = true;
    simOne().then(function (ok) { simBusy = false; if (ok) app.poll(); });
  }, 500);
  clock();

  try {
    if (!sessionStorage.getItem('santa-village:test-hello')) {
      sessionStorage.setItem('santa-village:test-hello', '1');
      setTimeout(function () { app.toast('왼쪽 ‘테스트 모드’ 탭에서 체험용 계정과 게임 상태를 바꿀 수 있어요', 5200); }, 900);
    }
  } catch (e) { }
})();
