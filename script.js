// Strafe Master — © 2026 Sinura Wahalathanthri. All rights reserved.
(function () {
  "use strict";
  var REPO = "SinuraWahalathanthri/strafe-master-download";

  // ---------- Live release info (version + download count) ----------
  fetch("https://api.github.com/repos/" + REPO + "/releases/latest")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rel) {
      if (!rel) return;
      var asset = (rel.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); })[0];
      document.querySelectorAll(".ver").forEach(function (el) { el.textContent = rel.tag_name; });
      if (asset) {
        document.querySelectorAll("a.dl-link[href*='releases']").forEach(function (a) { a.href = asset.browser_download_url; });
        if (asset.download_count > 0) {
          var c = document.getElementById("dlCount");
          if (c) c.textContent = asset.download_count.toLocaleString() + " downloads";
        }
      }
    })
    .catch(function () { /* offline or rate-limited: static links still work */ });

  // ---------- Hero overlay: scripted loop showing the practice flow ----------
  var hero = document.getElementById("heroOverlay");
  if (hero) {
    var kA = hero.querySelector("[data-k=a]"), kD = hero.querySelector("[data-k=d]"), kL = hero.querySelector("[data-k=lmb]");
    var status = document.getElementById("heroStatus"), stats = document.getElementById("heroStats");
    var shots = 0, straight = 0;
    var frames = [
      { a: 0, d: 0, l: 0, t: "HOLD A + D", s: "", ms: 900 },
      { a: 1, d: 0, l: 0, t: "STRAFING", s: "", recv: "a", ms: 650 },
      { a: 1, d: 1, l: 0, t: "READY — FIRE", s: "s-ready", recv: "d", ms: 520 },
      { a: 1, d: 1, l: 1, t: "STRAIGHT SHOT", s: "s-good", recv: "d", shot: true, good: true, ms: 1100 },
      { a: 0, d: 0, l: 0, t: "HOLD A + D", s: "", ms: 700 },
      { a: 0, d: 1, l: 0, t: "STRAFING", s: "", recv: "d", ms: 500 },
      { a: 0, d: 1, l: 1, t: "MOVING SHOT", s: "s-hot", recv: "d", shot: true, ms: 1000 },
      { a: 0, d: 0, l: 0, t: "HOLD A + D", s: "", ms: 600 },
      { a: 0, d: 1, l: 0, t: "STRAFING", s: "", recv: "d", ms: 450 },
      { a: 1, d: 1, l: 0, t: "READY — FIRE", s: "s-ready", recv: "a", ms: 480 },
      { a: 1, d: 1, l: 1, t: "STRAIGHT SHOT", s: "s-good", recv: "a", shot: true, good: true, ms: 1200 }
    ];
    var i = 0;
    var step = function () {
      var f = frames[i];
      var green = f.l && f.good;
      [[kA, f.a, "a"], [kD, f.d, "d"]].forEach(function (p) {
        p[0].className = "k k-" + p[2] + (p[1] ? (green ? " good" : " on") : "") + (f.recv === p[2] ? " recv" : "");
      });
      kL.className = "k k-lmb" + (f.l ? (green ? " good" : " bad") : "");
      status.textContent = f.t;
      status.className = "ov-status " + f.s;
      hero.classList.toggle("is-good", !!green);
      if (f.shot) {
        shots++; if (f.good) straight++;
        stats.textContent = "SHOTS " + shots + " · STRAIGHT " + straight + " · " + Math.round(straight * 100 / shots) + "%";
      }
      i = (i + 1) % frames.length;
      setTimeout(step, f.ms);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) step();
  }

  // ---------- Interactive snap-tap demo ----------
  var demo = document.getElementById("demo");
  if (!demo) return;
  var toggle = document.getElementById("snapToggle"), label = document.getElementById("snapLabel");
  var hint = document.getElementById("demoHint"), player = document.getElementById("player"), state = document.getElementById("ioState");
  var el = { pA: document.getElementById("pA"), pD: document.getElementById("pD"), gA: document.getElementById("gA"), gD: document.getElementById("gD") };

  var held = [];          // physical keys in press order
  var x = 0, raf = 0, last = 0;

  function gameKeys() {
    var a = held.indexOf("a") >= 0, d = held.indexOf("d") >= 0;
    if (!toggle.checked) return { a: a, d: d };              // normal keyboard: both reach the game
    var lastKey = held[held.length - 1];                      // snap tap: last input wins
    return { a: lastKey === "a", d: lastKey === "d" };
  }

  function render() {
    var g = gameKeys();
    var a = held.indexOf("a") >= 0, d = held.indexOf("d") >= 0;
    el.pA.classList.toggle("on", a); el.pD.classList.toggle("on", d);
    el.gA.classList.toggle("on", g.a); el.gD.classList.toggle("on", g.d);
    var dir = (g.d ? 1 : 0) - (g.a ? 1 : 0);
    var cancelled = g.a && g.d;
    player.classList.toggle("stopped", cancelled);
    state.className = "io-state" + (dir !== 0 ? " moving" : cancelled ? " stop" : "");
    state.textContent = dir > 0 ? "MOVING RIGHT →" : dir < 0 ? "← MOVING LEFT" : cancelled ? "STUCK — BOTH CANCEL" : "IDLE";
    if (dir !== 0 && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function tick(now) {
    var g = gameKeys();
    var dir = (g.d ? 1 : 0) - (g.a ? 1 : 0);
    if (dir === 0) { raf = 0; return; }
    var dt = Math.min(50, now - last); last = now;
    var lane = player.parentElement.clientWidth / 2 - 30;
    x = Math.max(-lane, Math.min(lane, x + dir * dt * 0.55));
    player.style.transform = "translateX(" + x + "px)";
    raf = requestAnimationFrame(tick);
  }

  function press(k) { if (held.indexOf(k) < 0) { held.push(k); render(); } }
  function release(k) { var i = held.indexOf(k); if (i >= 0) { held.splice(i, 1); render(); } }

  function keyOf(e) {
    if (e.code === "KeyA" || e.code === "ArrowLeft") return "a";
    if (e.code === "KeyD" || e.code === "ArrowRight") return "d";
    return null;
  }
  demo.addEventListener("keydown", function (e) { var k = keyOf(e); if (!k) return; e.preventDefault(); press(k); });
  demo.addEventListener("keyup", function (e) { var k = keyOf(e); if (!k) return; e.preventDefault(); release(k); });
  demo.addEventListener("focus", function () { demo.classList.add("active"); hint.textContent = "Hold A, then tap D"; });
  demo.addEventListener("blur", function () { demo.classList.remove("active"); hint.textContent = "Click here, then use A / D"; held = []; render(); });
  demo.addEventListener("click", function () { demo.focus(); });

  toggle.addEventListener("change", function () {
    label.textContent = toggle.checked ? "SNAP TAP ON" : "SNAP TAP OFF";
    label.classList.toggle("off", !toggle.checked);
    render(); demo.focus();
  });
  toggle.parentElement.addEventListener("click", function (e) { e.stopPropagation(); });

  // Touch pads for phones
  [["tapA", "a"], ["tapD", "d"]].forEach(function (p) {
    var b = document.getElementById(p[0]);
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); b.classList.add("on"); press(p[1]); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
      b.addEventListener(ev, function () { b.classList.remove("on"); release(p[1]); });
    });
  });
  render();
})();
