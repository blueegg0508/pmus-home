/* 홈페이지 방문 통계 (2026-12-15) — 물장터 방문 통계를 PMUS 에 맞춤.
 * 페이지를 열 때와 'PMUS 앱 열기'(app.pmus.io) · '카톡 상담'(pf.kakao.com) 단추를 누를 때
 * www.pmus.io/api/track 으로 알린다. 쿠키 · IP 주소 · 개인 정보는 쓰지 않는다.
 * 방문 번호는 이 브라우저 탭(sessionStorage)에만 있고 탭을 닫으면 사라진다.
 * 방문의 첫 페이지가 들어온 곳(?src=ig · 이전 사이트)을 기억해, 같은 방문의 다음 페이지도 같은 곳으로 센다.
 * 관리자 화면(www.pmus.io/admin)을 연 기기는 localStorage 'pmus_staff' 가 있어 세지 않는다.
 * 보는 곳: www.pmus.io/admin/stats.html · 받는 곳: D:\PMUS_어드민\api\track.js */
(function () {
  'use strict';
  var URL_TRACK = 'https://www.pmus.io/api/track';
  var KEY = 'pmus_visit';
  try {
    if (!/^https:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    if (localStorage.getItem('pmus_staff') === '1') return;
    if (navigator.webdriver) return;
  } catch (e) { return; }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }

  // /pmus-home/company.html → /company , /index.html → /
  function cleanPath() {
    var p = location.pathname.replace(/^\/pmus-home(?=\/|$)/, '') || '/';
    p = p.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    return p || '/';
  }

  var visit = null, first = false;
  try { visit = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { visit = null; }
  if (!visit || !visit.id) {
    var q = new URLSearchParams(location.search);
    visit = {
      id: uuid(),
      source: q.get('src') || q.get('utm_source'),
      medium: q.get('utm_medium'),
      campaign: q.get('utm_campaign'),
      referrer: document.referrer || null
    };
    first = true;
    try { sessionStorage.setItem(KEY, JSON.stringify(visit)); } catch (e) { /* 개인 정보 보호 모드: 페이지마다 새 방문으로 센다 */ }
  }

  function send(kind, landing) {
    try {
      var body = JSON.stringify({
        sessionId: visit.id, kind: kind, path: cleanPath(), landing: !!landing,
        source: visit.source, medium: visit.medium, campaign: visit.campaign, referrer: visit.referrer,
        lang: (document.documentElement.getAttribute('lang') || '').slice(0, 8)
      });
      var blob = new Blob([body], { type: 'text/plain' });
      if (!(navigator.sendBeacon && navigator.sendBeacon(URL_TRACK, blob))) {
        fetch(URL_TRACK, { method: 'POST', body: body, keepalive: true, mode: 'cors' }).catch(function () {});
      }
    } catch (e) { /* 통계는 홈페이지를 막지 않는다 */ }
  }

  send('view', first);

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^https:\/\/app\.pmus\.io/i.test(href)) send('app');
    else if (/^https:\/\/pf\.kakao\.com/i.test(href)) send('kakao');
  }, true);
})();
