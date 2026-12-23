/* 서버(Supabase) 연결
   브라우저에는 공개용 키만 있습니다. 표를 직접 읽거나 쓸 수 없고, 서버의 DB 함수만 부를 수 있습니다. */
(function () {
  'use strict';
  var ENV = window.SANTA_ENV || {}, P = (ENV.prefix || 'sv') + '_';
  /* 대시보드의 API URL(…/rest/v1/)을 그대로 붙여 넣어도 프로젝트 주소로 정리 */
  ENV.url = String(ENV.url || '').trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
  ENV.key = String(ENV.key || '').trim();
  var ADMIN = !!window.SANTA_ADMIN_PAGE;
  var client = null, chan = null, chanOk = false, pokeFns = [], lastPoke = 0;

  function configured() { return !!(ENV.url && ENV.key && window.supabase && window.supabase.createClient); }
  function sb() {
    if (client || !configured()) return client;
    client = window.supabase.createClient(ENV.url, ENV.key, {
      auth: ADMIN
        ? { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'santa-village-admin' + (ENV.test ? '-test' : '') }
        : { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 5 } }
    });
    return client;
  }
  function timeout(p, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('timeout')); }, ms);
      p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  /* DB 함수 호출. 서버가 거절한 경우 e.server = true 와 서버의 안내 문구(e.message)를 담아 던짐 */
  function rpc(fn, args, ms) {
    var c = sb();
    if (!c) return Promise.reject(new Error('not-configured'));
    return timeout(Promise.resolve(c.rpc(P + fn, args || {})), ms || 9000).then(function (r) {
      if (r.error) {
        var e = new Error(r.error.message || 'error');
        e.code = r.error.code; e.server = !!r.error.code && !/fetch/i.test(r.error.message || '');
        throw e;
      }
      return r.data;
    });
  }

  /* 실시간 알림: 누군가 선물을 고르면 다른 화면이 곧바로 새로 고치도록 "신호"만 보냄(내용 없음).
     신호가 오지 않아도 주기적으로 서버에 확인하므로 게임 진행에는 지장이 없습니다. */
  function listen() {
    var c = sb();
    if (!c || chan || ENV.realtime === false) return;
    try {
      chan = c.channel('santa-village-' + P + (ENV.test ? 'test' : 'live'), { config: { broadcast: { self: false } } });
      chan.on('broadcast', { event: 'poke' }, function () { pokeFns.forEach(function (f) { try { f(); } catch (e) { } }); });
      chan.subscribe(function (st) { chanOk = st === 'SUBSCRIBED'; });
    } catch (e) { chan = null; }
  }
  function poke() {
    if (!chan || !chanOk) return;
    var t = Date.now();
    if (t - lastPoke < 500) return;
    lastPoke = t;
    try { var p = chan.send({ type: 'broadcast', event: 'poke', payload: {} }); if (p && p.then) p.then(null, function () { }); } catch (e) { }
  }

  window.Backend = {
    env: ENV,
    configured: configured,
    rpc: rpc,
    state: function (token) { return rpc('state', token ? { p_token: token } : {}); },
    join: function (name, code) { return rpc('join', { p_name: name, p_code: code }); },
    pick: function (token, gift) { return rpc('pick', { p_token: token, p_gift: gift }); },
    result: function (token) { return rpc('result', { p_token: token }, 15000); },
    leave: function (token) { return rpc('leave', { p_token: token }); },
    onPoke: function (fn) { pokeFns.push(fn); listen(); },
    poke: poke,
    realtime: function () { return chanOk; },
    auth: {
      signIn: function (email, password) {
        return sb().auth.signInWithPassword({ email: email, password: password }).then(function (r) { if (r.error) throw r.error; return r.data; });
      },
      signOut: function () { return sb().auth.signOut().then(null, function () { }); },
      session: function () { return sb().auth.getSession().then(function (r) { return r.data ? r.data.session : null; }); }
    }
  };
})();
