// BadRise site: the live session chrono of the hero, the animated court and the reveal on
// scroll. Plain JavaScript, no library. With prefers-reduced-motion nothing moves: the page
// shows the still states written in the HTML.
(function () {
  "use strict";
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Runs [step] only while [el] is on screen and the tab is visible.
  function whileVisible(el, start, stop) {
    var seen = false;
    function update() {
      if (seen && !document.hidden) start(); else stop();
    }
    new IntersectionObserver(function (entries) {
      seen = entries[0].isIntersecting;
      update();
    }).observe(el);
    document.addEventListener("visibilitychange", update);
  }

  // ---------- Reveal on scroll ----------
  var reveal = document.querySelectorAll(".reveal, .reveal-children");
  if (!still && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add("in"); });
  }

  if (still) return;

  // ---------- The live session: EFFORT, then RÉCUP, set after set ----------
  // Shorter than a real exercise, so that a visitor sees the switch: 20 s of effort,
  // 10 s of rest, in real seconds. The first effort starts near its end.
  var lv = document.querySelector(".lv");
  if (lv) {
    var EFFORT = 20, REST = 10, SETS = 10;
    var time = lv.querySelector("[data-time]");
    var bar = lv.querySelector("[data-bar]");
    var setLabel = lv.querySelector("[data-set]");
    var banner = lv.querySelector("[data-banner]");
    var mid = lv.querySelector("[data-mid]");
    var left = lv.querySelector("[data-left]");
    var state = { phase: "effort", remaining: 7, set: 4, minutes: 21 };
    var timer = null;

    function render() {
      var r = state.phase === "effort";
      lv.dataset.phase = state.phase;
      banner.textContent = r ? "EFFORT" : "RÉCUP";
      mid.textContent = r ? "Fin série" : "Passer";
      setLabel.textContent = r ? "Série " + state.set + " / " + SETS
                               : "Ensuite : série " + (state.set % SETS + 1) + " / " + SETS;
      time.textContent = "0:" + String(state.remaining).padStart(2, "0");
      bar.style.width = (100 * state.remaining / (r ? EFFORT : REST)) + "%";
      left.textContent = state.minutes;
      if (state.remaining <= 3 && state.remaining > 0) {
        time.classList.remove("tick");
        void time.offsetWidth;  // restart the animation
        time.classList.add("tick");
      }
    }

    function tick() {
      state.remaining -= 1;
      if (state.remaining < 0) {
        if (state.phase === "effort") {
          state.phase = "rest";
          state.remaining = REST;
        } else {
          state.phase = "effort";
          state.remaining = EFFORT;
          state.set = state.set % SETS + 1;
          if (state.set === 1) state.minutes = 21;
        }
        if (state.phase === "rest" && state.minutes > 1) state.minutes -= 1;
        document.dispatchEvent(new CustomEvent("badrise:phase"));
      }
      render();
    }

    render();
    whileVisible(lv, function () {
      if (!timer) timer = setInterval(tick, 1000);
    }, function () {
      clearInterval(timer);
      timer = null;
    });
  }

  // ---------- A shuttle crossing the hero, in a high arc (a clear) ----------
  // Once soon after the page opens, then at each EFFORT / RÉCUP switch of the chrono,
  // left to right then back, like a rally. Cork first, as a real shuttle flies.
  var sky = document.querySelector(".hero-sky");
  if (sky) {
    var bird = sky.querySelector("[data-shuttle-fly]");
    var trailSvg = sky.querySelector(".hero-trail");
    var trail = sky.querySelector("[data-trail]");
    var hero = sky.parentElement;
    var flying = false, heroSeen = false, toRight = true;

    function point(a, b, c, t) {
      var u = 1 - t;
      return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
    }

    function fly() {
      if (flying || !heroSeen || document.hidden) return;
      flying = true;
      var w = hero.clientWidth, h = hero.clientHeight;
      var size = bird.clientWidth || bird.getBoundingClientRect().width || 220;
      // From low on one side, up over the title, down on the other side.
      var a = [-0.08 * w, 0.82 * h], b = [0.46 * w, -0.42 * h], c = [1.08 * w, 0.58 * h];
      if (!toRight) { a = [1.08 * w, 0.8 * h]; c = [-0.08 * w, 0.6 * h]; }
      toRight = !toRight;
      trailSvg.setAttribute("viewBox", "0 0 " + w + " " + h);
      trail.classList.remove("gone");
      var points = [], DURATION = w < 700 ? 1900 : 2600, t0 = null;

      function frame(ts) {
        if (t0 === null) t0 = ts;
        var u = Math.min(1, (ts - t0) / DURATION);
        var t = 1 - Math.pow(1 - u, 1.5);      // fast off the racket, slower at the end
        var p = point(a, b, c, t);
        var q = point(a, b, c, Math.min(1, t + 0.01));
        var angle = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
        points.push(p[0].toFixed(1) + " " + p[1].toFixed(1));
        trail.setAttribute("d", "M" + points.join(" L"));
        bird.style.opacity = u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1;
        bird.style.transform = "translate(" + (p[0] - size / 2) + "px," + (p[1] - size / 4) + "px) rotate(" + angle + "deg)";
        if (u < 1) {
          requestAnimationFrame(frame);
        } else {
          bird.style.opacity = 0;
          trail.classList.add("gone");
          flying = false;
        }
      }
      requestAnimationFrame(frame);
    }

    new IntersectionObserver(function (entries) { heroSeen = entries[0].isIntersecting; }).observe(hero);
    document.addEventListener("badrise:phase", fly);
    setTimeout(fly, 1300);
  }

  // ---------- The court: exercise « Dégagé, amorti, smash » (clear-drop-smash) ----------
  var court = document.querySelector("[data-court]");
  if (court) {
    var NS = "http://www.w3.org/2000/svg";
    var trails = court.querySelector("[data-trails]");
    var shuttle = court.querySelector("[data-shuttle]");
    var shadow = court.querySelector("[data-shadow]");
    var players = [court.querySelector('[data-player="0"]'), court.querySelector('[data-player="1"]')];
    var home = [[3.8, 3.05], [8.9, 3.05]];   // Joueur, Relanceur
    // hitter, from, to, colour, flight (s): the rally of base.json.
    // flight (s) and height (0 to 1) as the app works them out (lib/domain/rally.dart): a lift
    // (lob) flies 0.8 s + 0.06 s a metre and goes high; the attack, as a drop, lower.
    var shots = [
      { hitter: 1, from: [8.9, 3.05], to: [1.6, 2.3], color: "white", flight: 1.25, height: 1 },
      { hitter: 0, from: [1.6, 2.3], to: [8.6, 3.5], color: "citron", flight: 0.95, height: 0.45 },
      { hitter: 1, from: [8.6, 3.5], to: [1.6, 4.0], color: "white", flight: 1.25, height: 1 },
    ];
    var GAP = 0.35, END = 1.1, RESET = 0.8;

    // The timeline: each shot, then a pause, then everybody back home.
    var plan = [], t = 0;
    shots.forEach(function (s, i) {
      plan.push({ kind: "shot", i: i, start: t, end: t + s.flight });
      t += s.flight + GAP;
    });
    plan.push({ kind: "reset", start: t + END, end: t + END + RESET });
    var LOOP = t + END + RESET + 0.4;

    function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    function clamp(x) { return Math.max(0, Math.min(1, x)); }

    // Where each player is at time [now]: they run to where the shuttle lands, hit, and go
    // back home during the next flight.
    function playerAt(p, now) {
      var at = home[p];
      for (var i = 0; i < shots.length; i++) {
        var s = shots[i], step = plan[i];
        if (now < step.start) break;
        var k = ease(clamp((now - step.start) / (s.flight * 0.9)));
        if (s.hitter === p) at = lerp(s.from, home[p], k);
        else at = lerp(at, s.to, k);
      }
      var last = plan[plan.length - 1];
      if (now >= last.start) at = lerp(at, home[p], ease(clamp((now - last.start) / RESET)));
      return at;
    }

    var lines = shots.map(function (s) {
      var l = document.createElementNS(NS, "line");
      l.setAttribute("class", "trail " + s.color);
      l.setAttribute("x1", s.from[0]);
      l.setAttribute("y1", s.from[1]);
      l.setAttribute("x2", s.from[0]);
      l.setAttribute("y2", s.from[1]);
      l.style.display = "none";
      trails.appendChild(l);
      return l;
    });

    function place(el, at, angle) {
      el.setAttribute("transform", "translate(" + at[0].toFixed(3) + " " + at[1].toFixed(3) + ")" +
        (angle === undefined ? "" : " rotate(" + angle.toFixed(1) + ")"));
    }

    function draw(now) {
      var flying = null;
      shots.forEach(function (s, i) {
        var step = plan[i];
        var line = lines[i];
        if (now < step.start) { line.style.display = "none"; return; }
        line.style.display = "";
        var k = clamp((now - step.start) / s.flight);
        var p = lerp(s.from, s.to, k);
        line.setAttribute("x2", p[0]);
        line.setAttribute("y2", p[1]);
        line.classList.toggle("old", now > step.end + GAP);
        line.classList.toggle("gone", now > plan[plan.length - 1].start);
        if (now <= step.end + GAP) flying = { s: s, p: p, k: k };
      });
      var last = shots[shots.length - 1];
      var s = flying ? flying.s : (now < plan[0].start ? shots[0] : last);
      var p = flying ? flying.p : (now < plan[0].start ? s.from : last.to);
      var angle = Math.atan2(s.to[1] - s.from[1], s.to[0] - s.from[0]) * 180 / Math.PI;
      // As in the app: cork first; up high it is bigger and its shadow falls away from it.
      var k = flying ? flying.k : 0;
      var h = flying ? s.height * 4 * k * (1 - k) : 0;
      shuttle.setAttribute("transform", "translate(" + p[0].toFixed(3) + " " + p[1].toFixed(3) + ") rotate(" +
        angle.toFixed(1) + ") scale(" + (1 + 0.6 * h).toFixed(3) + ")");
      shadow.setAttribute("cx", (p[0] + 0.179 * h).toFixed(3));
      shadow.setAttribute("cy", (p[1] + 0.268 * h).toFixed(3));
      shadow.style.opacity = h > 0.02 ? 1 : 0;
      var off = now > plan[plan.length - 1].start ? 0 : 1;
      shuttle.style.opacity = off;
      if (!off) shadow.style.opacity = 0;
      players.forEach(function (el, i) { place(el, playerAt(i, now)); });
    }

    var raf = null, origin = null, paused = 0;
    function frame(ts) {
      if (origin === null) origin = ts - paused * 1000;
      var now = ((ts - origin) / 1000) % LOOP;
      paused = now;
      draw(now);
      raf = requestAnimationFrame(frame);
    }
    draw(0);
    whileVisible(court, function () {
      if (!raf) { origin = null; raf = requestAnimationFrame(frame); }
    }, function () {
      cancelAnimationFrame(raf);
      raf = null;
    });
  }
})();
