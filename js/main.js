// PMUS 랜딩 — 비교 슬라이더, 디자인 바꾸기, 기존 눈썹 흐리기, 스크롤 등장
(function () {
    "use strict";

    // 첫 화면 비교: 투명한 range 를 사진 위에 깔아 터치·마우스·키보드를 한 번에 받는다
    document.querySelectorAll("[data-compare]").forEach(function (fig) {
        var frame = fig.querySelector(".compare-frame");
        var range = fig.querySelector(".compare-range");
        function set(v) { frame.style.setProperty("--pos", v + "%"); }
        range.addEventListener("input", function () { set(range.value); });
        set(range.value);
    });

    // 디자인 바꾸기
    var chips = document.querySelectorAll("[data-pick]");
    chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
            var key = chip.getAttribute("data-pick");
            chips.forEach(function (c) { c.classList.toggle("is-on", c === chip); });
            document.querySelectorAll(".swap-img").forEach(function (img) {
                img.classList.toggle("is-on", img.getAttribute("data-design") === key);
            });
        });
    });

    // 기존 눈썹 진하기: 100 = 원래 눈썹 그대로인 그림을 위에 덮고, 0 이면 걷어 낸다
    var fade = document.querySelector("[data-fade]");
    var fadeTop = document.querySelector(".fade-top");
    var fadeOut = document.querySelector("[data-fade-out]");
    if (fade && fadeTop) {
        var apply = function () {
            fadeTop.style.opacity = fade.value / 100;
            if (fadeOut) fadeOut.textContent = fade.value;
        };
        fade.addEventListener("input", apply);
        apply();
    }

    // 스크롤 등장
    var targets = document.querySelectorAll(".section-head, .ask-col, .ask-punch, .pain, .shift, .voice-card, .feat, .more-grid, .consult-scene, .flow-list, .price-wrap, .price-table-wrap, .apply > *");
    if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
            });
        }, { rootMargin: "0px 0px -10% 0px" });
        targets.forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
    }

    // 가격 (2026-12-11) — 날짜로 오픈가 · 행사가 · 정상가를 골라 채우던 코드(js/pricing.js)는 새 정책(설치한 날부터 30일 무료 →
    // 무료 · 라이트 · 스탠다드 · 프로)으로 없앴다. #price 는 index.html 에 글로만 있다 (2026-12-31 확정 요금표 포함). 아래 T · L 은 [data-todo] 알림이 쓴다.
    // 언어팩 (2026-11-21) — 한국어는 예전 문장 그대로, 다른 언어는 {이름} 자리가 있는 문장 틀을 사전에서 찾아 채운다.
    var I = window.PMUS_I18N;
    var tr = function () { return !!(I && I.lang !== "ko" && I.dict && I.dict()); };
    var L = function (ko) { return tr() ? I.t(ko) : ko; };
    var T = function (ko, v) {
        var d = tr() ? I.dict() : null, s = ko;
        if (d) {
            // 사전 열쇠는 숫자를 {#} 로 적는다 (tools/i18n-extract.mjs) — 숫자는 차례대로 되돌려 넣는다
            var NUM = /\d[\d,]*(?:\.\d+)?/g, nums = ko.match(NUM) || [], k2 = ko.replace(NUM, "{#}"), i = 0;
            if (d[ko]) s = d[ko];
            else if (d[k2]) s = d[k2].replace(/\{#\}/g, function () { return nums[i++] || ""; });
        }
        return s.replace(/\{([a-z]+)\}/g, function (m, k) { return v && k in v ? v[k] : m; });
    };

    // 엠버서더 모집 링크 (2026-11-24) — www.pmus.io/?ref=엠버서더번호 로 들어오면 기억해 두고,
    // 앱으로 가는 단추(PMUS 열기 · 무료 체험)에 같은 번호를 붙인다. 앱은 체험 신청 때 그 엠버서더를 미리 골라 둔다.
    (function () {
        var REF = "pmus.ref", ref = "";
        try {
            var q = new URLSearchParams(location.search).get("ref");
            if (q && /^[A-Za-z0-9_.-]{1,60}$/.test(q)) localStorage.setItem(REF, q);
            ref = localStorage.getItem(REF) || "";
        } catch (e) { /* 저장소를 못 쓰는 창 */ }
        if (!ref) return;
        document.querySelectorAll('a[href^="https://app.pmus.io/"]').forEach(function (a) {
            var u = new URL(a.getAttribute("href"));
            u.searchParams.set("ref", ref);
            a.setAttribute("href", u.toString());
        });
    })();

    // 아직 연결하지 않은 버튼은 누르면 알려 준다 (결제·상담 링크 연결 전)
    document.querySelectorAll("[data-todo]").forEach(function (a) {
        a.addEventListener("click", function (e) {
            if (a.getAttribute("href") === "#") {
                e.preventDefault();
                alert(T("{what}는 준비 중입니다.", { what: L(a.getAttribute("data-todo")) }));
            }
        });
    });
})();
