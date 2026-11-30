// Strafe Master — © 2026 Sinura Wahalathanthri. All rights reserved.
// Scroll animations: reveal-on-scroll, staggered cards, count-up stats, progress bar, active nav link, hero parallax.
(function () {
  "use strict";
  window.__smAnim = 1;
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- Scroll progress bar, nav shadow, hero parallax ----------
  var bar = document.createElement("div");
  bar.className = "scroll-bar";
  document.body.appendChild(bar);
  var nav = document.querySelector(".nav");
  var heroOv = document.getElementById("heroOverlay");
  var ticking = false, pending = [], reveal = function () {};
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset, max = root.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      if (nav) nav.classList.toggle("scrolled", y > 10);
      // Hero parallax only when the hero is side by side; when stacked (phones/tablets) the overlay sits right above the stats strip.
      if (heroOv && !reduce) {
        var sideBySide = window.innerWidth > 960;
        heroOv.style.transform = sideBySide && y > 0 ? "translateY(" + Math.min(40, y * 0.12).toFixed(1) + "px)" : "";
      }
      // Backup for fast flicks / nav-link jumps: anything at or above the fold is revealed.
      if (pending.length) {
        var limit = window.innerHeight * 0.94;
        pending.slice().forEach(function (el) { if (el.getBoundingClientRect().top < limit) reveal(el); });
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (!("IntersectionObserver" in window)) { root.classList.remove("anim"); return; }

  // ---------- Highlight the nav link of the section on screen ----------
  var links = {};
  $$(".links a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var navIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var a = links[e.target.id];
      if (a && e.isIntersecting) {
        $$(".links a.active").forEach(function (x) { x.classList.remove("active"); });
        a.classList.add("active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) navIo.observe(s); });

  if (!root.classList.contains("anim")) return;   // reduced motion: no reveal effects

  // ---------- Mark what reveals, and with which delay ----------
  function mark(els, opts) {
    opts = opts || {};
    els.forEach(function (el, i) {
      el.classList.add("rv");
      if (opts.cls) el.classList.add(opts.cls);
      var n = opts.cols ? i % opts.cols : i;
      el.style.setProperty("--d", ((opts.base || 0) + n * (opts.step || 0)).toFixed(2) + "s");
    });
  }
  function cols(grid) {
    var t = getComputedStyle(grid).gridTemplateColumns;
    return t && t !== "none" ? t.split(" ").length : 1;
  }

  mark($$(".hero-copy > *"), { step: 0.1 });
  mark($$(".hero-visual"), { cls: "zoom", base: 0.3 });
  mark($$(".strip > div"), { step: 0.08 });

  $$(".section").forEach(function (sec) {
    mark($$(":scope > .kicker, :scope > h2, :scope > .sub", sec), { step: 0.08 });
  });
  mark($$("#try .demo"), { cls: "zoom", base: 0.1 });

  $$(".grid, .pro-grid").forEach(function (g) {
    var c = $$(":scope > .card", g);
    mark(c, { step: 0.09, cols: cols(g) });
    c.forEach(function (card) { card.classList.add("pop"); });
  });

  mark($$("#overlay .split > div:first-child > *, #overlay > div:first-child > *"), { step: 0.08 });
  mark($$("#overlay .legend li"), { cls: "from-l", base: 0.25, step: 0.1 });
  mark($$(".shot-stack > .ov"), { cls: "from-r", base: 0.1, step: 0.15 });

  mark($$(".pro-buy"), { base: 0.1 });
  mark($$(".download-card"), { cls: "zoom" });
  mark($$(".download-card .steps li"), { cls: "from-l", base: 0.3, step: 0.12 });
  mark($$("#faq details"), { step: 0.06 });
  mark($$(".footer"), {});

  // ---------- Count-up for the stats strip ----------
  function countUp(el) {
    var m = /^([\d.]+)(.*)$/.exec(el.textContent.trim());
    if (!m) return;
    var target = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, rest = m[2], t0 = 0;
    function frame(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toFixed(dec) + rest;
      if (p < 1) requestAnimationFrame(frame);
    }
    el.textContent = (0).toFixed(dec) + rest;
    requestAnimationFrame(frame);
  }

  // ---------- Reveal when scrolled into view ----------
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) reveal(e.target); });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  reveal = function (el) {
    var i = pending.indexOf(el);
    if (i < 0) return;
    pending.splice(i, 1);
    io.unobserve(el);
    el.classList.add("in");
    var v = el.parentElement && el.parentElement.classList.contains("strip") ? el.querySelector(".v") : null;
    if (v) setTimeout(function () { countUp(v); }, parseFloat(el.style.getPropertyValue("--d") || 0) * 1000);
  };
  pending = $$(".rv");
  pending.forEach(function (el) { io.observe(el); });
  onScroll();
})();
