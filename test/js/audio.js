/* 산타마을의 사라진 선물 — 오르골풍 배경음악과 효과음 (Web Audio로 직접 합성, 외부 음원 없음)
   배경음악은 두 곡을 번갈아 연주합니다. 한 곡이 끝나면 잠깐 쉬었다가 다음 곡으로 넘어갑니다.
   ① 위 위시 유 어 메리 크리스마스 (We Wish You a Merry Christmas, 영국 전래 캐럴, 퍼블릭 도메인)
   ② 징글벨 (1857년 곡, 퍼블릭 도메인) */
(function () {
  'use strict';

  var ac = null, master = null, on = false, timer = 0;
  var TRACKS = [], cur = 0, idx = 0, t0 = 0;
  var GAP = 1.4;   // 곡과 곡 사이 쉬는 시간(초)

  /* mel: [미디 음, 박자] 목록, bass: {t, m, d, v} 목록, len: 곡 길이(박), beat: 한 박의 길이(초) */
  function track(beat, len, mel, bass) {
    var ev = [], t = 0;
    mel.forEach(function (n) { ev.push({ t: t, m: n[0], d: n[1], v: .2 }); t += n[1]; });
    bass.forEach(function (b) { ev.push(b); });
    ev.sort(function (a, b) { return a.t - b.t; });
    TRACKS.push({ beat: beat, len: len, ev: ev });
  }

  /* ① 위 위시 유 어 메리 크리스마스 — 3/4박자, 못갖춘마디(각 악구가 1박 먼저 시작) */
  (function () {
    var VERSE = [
      [67, 1],
      [72, 1], [72, .5], [74, .5], [72, .5], [71, .5], [69, 1], [69, 1], [69, 1],
      [74, 1], [74, .5], [76, .5], [74, .5], [72, .5], [71, 1], [67, 1], [67, 1],
      [76, 1], [76, .5], [77, .5], [76, .5], [74, .5], [72, 1], [69, 1], [67, .5], [67, .5],
      [69, 1], [74, 1], [71, 1], [72, 2]
    ];
    var REFRAIN = [
      [67, 1],
      [72, 1], [72, 1], [72, 1], [71, 2], [71, 1], [72, 1], [71, 1], [69, 1], [67, 2], [74, 1],
      [76, 1], [74, 1], [72, 1], [79, 1], [67, 1], [67, .5], [67, .5],
      [69, 1], [74, 1], [71, 1], [72, 2]
    ];
    // 마디별 근음. [53, 55] 는 한 마디 안에서 화음이 바뀌는 곳
    var ROOT_V = [48, 53, 50, 55, 52, 45, [53, 55], 48];
    var ROOT_R = [48, 55, 45, 55, 48, 48, [53, 55], 48];
    var bass = [];
    [ROOT_V, ROOT_R, ROOT_V].forEach(function (roots, ph) {
      roots.forEach(function (r, bar) {
        var t = ph * 24 + 1 + bar * 3;
        if (r.length) bass.push({ t: t, m: r[0], d: 1, v: .1 }, { t: t + 1, m: r[1], d: 1, v: .09 }, { t: t + 2, m: r[1] + 7, d: 1, v: .06 });
        else bass.push({ t: t, m: r, d: 2, v: .1 }, { t: t + 1, m: r + 7, d: 1, v: .06 }, { t: t + 2, m: r + 12, d: 1, v: .07 });
      });
    });
    track(.44, 73, VERSE.concat(REFRAIN, VERSE), bass);
  })();

  /* ② 징글벨 — 4/4박자 */
  (function () {
    var MEL = [
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]
    ];
    var ROOT = [48, 48, 48, 48, 53, 48, 50, 55, 48, 48, 48, 48, 53, 48, 55, 48]; // 마디별 근음
    var bass = [];
    ROOT.forEach(function (r, bar) {
      bass.push({ t: bar * 4, m: r, d: 2, v: .1 }, { t: bar * 4 + 1, m: r + 7, d: 1, v: .06 }, { t: bar * 4 + 2, m: r + 12, d: 1, v: .07 }, { t: bar * 4 + 3, m: r + 7, d: 1, v: .06 });
    });
    track(.52, 64, MEL, bass);
  })();

  function ensure() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      ac = new C();
      master = ac.createGain(); master.gain.value = .0001; master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function bell(m, t, dur, vol) {
    var f = hz(m), g = ac.createGain();
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.5, dur));
    g.connect(master);
    [[1, 1], [2, .32], [3.01, .12], [4.2, .05]].forEach(function (h) {
      var o = ac.createOscillator(), og = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * h[0]; og.gain.value = h[1];
      o.connect(og); og.connect(g); o.start(t); o.stop(t + Math.max(.5, dur) + .05);
    });
  }
  function schedule() {
    if (!on || !ac) return;
    var tr = TRACKS[cur], due = t0 + tr.ev[idx].t * tr.beat;
    // 화면이 가려져 있던 동안 밀린 음을 한꺼번에 울리지 않도록 박자를 현재 시각에 다시 맞춤
    if (due < ac.currentTime - .6) t0 += ac.currentTime - due + .05;
    while (t0 + tr.ev[idx].t * tr.beat < ac.currentTime + .35) {
      var e = tr.ev[idx];
      bell(e.m, Math.max(ac.currentTime, t0 + e.t * tr.beat), e.d * tr.beat * 1.9 + .5, e.v);
      if (++idx >= tr.ev.length) {           // 한 곡이 끝남 → 잠깐 쉬고 다음 곡
        t0 += tr.len * tr.beat + GAP;
        cur = (cur + 1) % TRACKS.length; idx = 0; tr = TRACKS[cur];
      }
    }
  }
  function setOn(v) {
    if (v && !ensure()) return false;
    on = !!v;
    if (on) {
      idx = 0; t0 = ac.currentTime + .15;    // 켤 때는 지금 차례인 곡의 처음부터
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(Math.max(.0001, master.gain.value), ac.currentTime); master.gain.exponentialRampToValueAtTime(.8, ac.currentTime + .6);
      clearInterval(timer); timer = setInterval(schedule, 90); schedule();
    } else if (ac) {
      clearInterval(timer);
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(Math.max(.0001, master.gain.value), ac.currentTime); master.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .4);
    }
    return on;
  }
  function sfx(name) {
    if (!on || !ac) return;
    var t = ac.currentTime + .01;
    if (name === 'tap') bell(88, t, .25, .1);
    else if (name === 'pick') { bell(79, t, .4, .14); bell(84, t + .09, .5, .14); }
    else if (name === 'notice') { bell(84, t, .9, .16); bell(79, t + .22, 1.1, .16); }
    else if (name === 'start') { bell(72, t, .6, .15); bell(76, t + .12, .6, .15); bell(79, t + .24, .6, .15); bell(84, t + .36, 1.2, .18); }
    else if (name === 'open') { [72, 76, 79, 84, 88, 91, 96].forEach(function (m, i) { bell(m, t + i * .07, 1.4, .13); }); }
    else if (name === 'shake') { bell(60, t, .18, .08); bell(62, t + .16, .18, .08); bell(60, t + .32, .18, .08); }
  }

  window.Sound = { setOn: setOn, isOn: function () { return on; }, sfx: sfx, _tracks: TRACKS, _state: function () { return { cur: cur, idx: idx, t0: t0 }; } };
})();
