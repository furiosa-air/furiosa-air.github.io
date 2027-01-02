/* JumpSpec project page: demo replay, method diagram, result charts. Numbers live in data/results.js. */
(function () {
  "use strict";
  var R = window.JS_RESULTS, P = window.JS_PROMPTS;
  var OURS = "JumpSpec", MAIN = R.main, AR = MAIN.arTokS;
  var RED = "#e21500", G200 = "#d4d4d4", G400 = "#8d8d8d", G600 = "#5a5a5a", G800 = "#2d2d2d";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SMALL = window.innerWidth <= 720; // charts use larger type on phones
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(x, d) { return x.toFixed(d); }
  function each(list, f) { Array.prototype.forEach.call(list, f); }

  document.querySelectorAll("#heroStats .stat").forEach(function (el) {
    var id = el.dataset.target, h = R.hero[id], note = el.querySelector(".note");
    if (id === MAIN.target) { // one source for the headline target
      h.ours = MAIN.T0[OURS][4]; h.next = MAIN.T0[h.name][4];
    }
    el.querySelector(".num").textContent = h.ours.toFixed(2) + "×";
    note.appendChild(document.createElement("b")).textContent = "Highest mean speedup";
    note.appendChild(document.createElement("span")).textContent = Math.round((h.ours / h.next - 1) * 100) + "% higher than " + h.name + ", the next best";
  });

  /* ---------------- Hero dots ---------------- */
  // Dot field in the style of the brand cover. Seeded, so it looks the same on every visit.
  (function dots() {
    var cv = $("dots"), g = cv.getContext("2d");
    function draw() {
      var w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), seed = 7;
      if (!w || !h) return;
      cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h); g.fillStyle = RED;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var narrow = w < 900, N = Math.round(w * h / (narrow ? 14 : 11)), size = narrow ? 1.3 : 1.6;
      // Ridge: height of the fold at horizontal position x, both in 0..1.
      function ridge(x) { return 1.04 - .68 * Math.pow(Math.max(0, (x - .58) / .44), 1.9); }
      for (var i = 0; i < N; i++) {
        var x = rnd(), y = rnd(), p, d = y - ridge(x);
        var fold = .5 + .5 * Math.sin(x * 34 + y * 9 + 2 * Math.sin(y * 7));
        if (d > 0) p = .3 + .35 * Math.exp(-d * 6);
        else p = .34 * Math.exp(d * 7.5) * (.35 + .9 * fold) * Math.min(1, Math.max(0, (x - .3) / .4));
        p += .3 * Math.exp(-(1 - y) * 16) * (.12 + x * .8);                        // floor
        var bx = (x - .87) / .12, by = y / .2;
        p += .5 * Math.exp(-(bx * bx + by * by) * 1.5) * (.5 + .7 * fold);          // upper cluster
        if (narrow) p *= Math.max(0, Math.min(1, (y - .9) / .08), Math.min(.8, (.11 - y) / .08)); // keep the text clear
        else if (y > .3 && y < .89 && x < .8) p *= Math.max(0, (x - .74) / .06);
        if (rnd() < p) g.fillRect(x * w, y * h, size, size);
      }
      if (!narrow) for (i = 0; i < 1500; i++) {                                     // bright ridge line
        var t = .6 + .42 * rnd();
        g.fillRect(t * w + (rnd() - .5) * 3, ridge(t) * h + (rnd() + rnd() - 1) * 5, size, size);
      }
    }
    var timer; draw();
    window.addEventListener("resize", function () { clearTimeout(timer); timer = setTimeout(draw, 150); });
  })();

  /* ---------------- Demo ---------------- */
  // JumpSpec and two baselines. Results lists the others.
  var LANES = [
    { id: OURS, color: RED, soft: ["rgba(226,21,0,.42)", "rgba(226,21,0,.72)"], ours: true },
    { id: "DSpine", color: G200, soft: ["rgba(212,212,212,.16)", "rgba(212,212,212,.32)"] },
    { id: "DSpark", color: G200, soft: ["rgba(212,212,212,.16)", "rgba(212,212,212,.32)"] }
  ];
  var prompts = P.prompts;
  var lanesEl = $("lanes"), raceEl = $("race"), tabsEl = $("promptTabs"), nextInfo = $("nextInfo");
  var pauseBtn = $("pauseBtn"), sumEl = $("raceSum");
  var rate = 0.04, paused = false, advanceTimer = null, countdownTimer = null, current = 0;

  if (P.placeholder) {
    $("demoNote").appendChild(el("strong", null, "Simulation. "));
    $("demoNote").appendChild(document.createTextNode("Sample text, timed from the speedups measured on " + MAIN.target + " in each domain."));
  } else $("demoNote").textContent = "Target model: " + MAIN.target + ". Recorded on one " + P.gpu + ".";

  // A run is what one lane replays: events [ms, new text, tokens so far] and the totals of the request.
  // Sample text stands in, at the mean speed of its domain, until recorded runs are in data/prompts.js.
  function sampleRuns(p) {
    var toks = pieces(p.output), N = toks.length, col = { "Math": 0, "Code": 1, "Chat": 2, "Know.": 3 }[p.category], runs = {};
    LANES.forEach(function (L) {
      var row = MAIN.T0[L.id], x = row[col], ms = 1000 * row[5] / (row[4] * AR), tau = x * AR * ms / 1000, ev = [[0, "", 0]], n = 0;
      for (var i = 1; n < N; i++) {
        var to = Math.min(N, Math.max(n + 1, Math.floor(i * tau)));
        ev.push([i * ms, toks.slice(n, to).join(""), to]); n = to;
      }
      runs[L.id] = { events: ev, tokens: N, ms: ev[ev.length - 1][0], rounds: ev.length - 1, tau: N / (ev.length - 1), x: x };
    });
    return { runs: runs, ar: { tokens: N, ms: 1000 * N / AR, events: [[0, 0], [1000 * N / AR, N]] } };
  }

  // Split text into token-like pieces (leading whitespace attaches to the next piece).
  function pieces(text) {
    return text.match(/\s*(?:[A-Za-z]+|\d|[^\sA-Za-z\d])|\s+$/g) || [];
  }

  // Display form of the raw output: markdown and LaTeX markup become plain text
  // (bold kept as bold). Token counts and timing still come from the raw text.
  var TEX = { times: "×", cdot: "·", div: "÷", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", approx: "≈", pm: "±", to: "→", rightarrow: "→",
              implies: "⇒", Rightarrow: "⇒", circ: "°", quad: " ", left: "", right: "" };
  function texPlain(x) {
    var prev;
    x = x.replace(/\\\$/g, "\u0001").replace(/\\%/g, "%");
    do {
      prev = x;
      x = x.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, function (_, a, b) {
        var wrap = function (t) { return /^[\w.]+$/.test(t) ? t : "(" + t + ")"; };
        return wrap(a) + "/" + wrap(b);
      });
      x = x.replace(/\\(?:text|mathrm|textbf|mathbf|operatorname)\{([^{}]*)\}/g, "$1");
      x = x.replace(/\\boxed\{([^{}]+)\}/g, "**$1**");
    } while (x !== prev);
    x = x.replace(/\^\{?\\circ\}?/g, "°").replace(/\\([A-Za-z]+)/g, function (m, k) { return TEX.hasOwnProperty(k) ? TEX[k] : m; });
    x = x.replace(/\\[,;:!]/g, " ").replace(/\\\\/g, "").replace(/\\[()[\]]/g, "");
    x = x.replace(/\{([:,=])\}/g, "$1").replace(/(\S) {2,}/g, "$1 ");
    x = x.replace(/[ \t]*\$\$[ \t]*/g, "").replace(/\$(?!\s)([^$\n]*?[^\s$])\$(?!\d)/g, "$1");
    return x.replace(/\u0001/g, "$");
  }
  function prose(x) {
    x = x.replace(/^[ \t]*(?:-{3,}|\*{3,})[ \t]*\n/gm, "");
    x = x.replace(/^#{1,6}[ \t]+(.*)$/gm, function (_, h) { return "**" + h.replace(/\*\*/g, "") + "**"; });
    x = texPlain(x.replace(/^([ \t]*)[*-][ \t]+/gm, "$1• ")).replace(/\n{3,}/g, "\n\n");
    x = x.replace(/(^|[^*])\*(?!\*)([^*\n]+?)\*(?!\*)/g, "$1$2").replace(/`([^`\n]+)`/g, "$1"); // italics and inline code
    return x.split("**").map(function (t, i) { return { t: t, b: i % 2 === 1 }; });
  }
  function displaySegments(raw, code) {
    if (code && raw.indexOf("```") < 0) return [{ t: raw, b: false }];
    var out = [];
    raw.split(/^[ \t]*```[\w-]*[ \t]*\n?/m).forEach(function (t, i) { out = out.concat(i % 2 ? [{ t: t, b: false }] : prose(t)); });
    return out;
  }
  // Where each displayed character sits in the raw text: walk both, stepping over markup.
  function align(raw, shown) {
    var at = [], r = 0;
    for (var i = 0; i < shown.length; i++) {
      var k = raw.slice(r, r + 48).indexOf(shown.substr(i, 3));
      if (k < 0) k = raw.slice(r, r + 3).indexOf(shown[i]);
      at.push(k < 0 ? r : r + k);
      if (k >= 0) r += k + 1;
    }
    return at;
  }

  function sec(t) { return fmt(t, 2) + " s"; }
  var state = null, laneUI = {}, raceUI = {};

  function buildLanes() {
    LANES.forEach(function (L) {
      var lane = el("article", "lane" + (L.ours ? " is-ours" : ""));
      var head = el("div", "lane-head"), name = el("div", "lane-name", L.id), speed = el("span", "speed");
      name.appendChild(speed); head.appendChild(name);
      var meters = el("div", "meters"), m = {};
      [["tau", "Tokens per round"], ["rounds", "Rounds"], ["ms", "Time"]].forEach(function (p) {
        var box = el("div", "meter"), v = el("div", "v", "0");
        box.appendChild(el("div", "k", p[1])); box.appendChild(v); m[p[0]] = v; meters.appendChild(box);
      });
      head.appendChild(meters); lane.appendChild(head);
      var body = el("div", "lane-body"), text = el("span"), caret = el("span", "caret");
      caret.style.background = L.color;
      body.appendChild(text); body.appendChild(caret); lane.appendChild(body); lanesEl.appendChild(lane);
      var pick = el("button", "seg-btn", L.id); pick.type = "button";
      pick.addEventListener("click", function () { pickLane(L.id); }); $("laneTabs").appendChild(pick);
      laneUI[L.id] = { lane: lane, pick: pick, body: body, text: text, caret: caret, m: m, speed: speed };
    });
    LANES.map(function (L) { return L.id; }).concat(["AR"]).forEach(function (id) {
      var row = el("div", "race-row" + (id === OURS ? " is-ours" : ""));
      row.appendChild(el("span", "race-name", id === "AR" ? "No drafter" : id));
      var track = el("div", "race-track"), fill = el("div", "race-fill"), time = el("span", "race-time", "");
      fill.style.background = id === OURS ? RED : id === "AR" ? G600 : G400;
      track.appendChild(fill); row.appendChild(track); row.appendChild(time); raceEl.appendChild(row);
      raceUI[id] = { fill: fill, time: time };
    });
  }

  // Narrow screens show one answer at a time.
  function pickLane(id) {
    LANES.forEach(function (L) {
      var u = laneUI[L.id], on = L.id === id;
      u.lane.classList.toggle("is-picked", on); u.pick.classList.toggle("is-on", on); u.pick.setAttribute("aria-pressed", on);
      u.body.scrollTop = u.body.scrollHeight;
    });
  }
  // Answers scroll by hand once the replay stops.
  function freeScroll(on) {
    LANES.forEach(function (L) {
      var b = laneUI[L.id].body;
      b.classList.toggle("is-free", on);
      if (on) { b.tabIndex = 0; b.setAttribute("role", "region"); b.setAttribute("aria-label", L.id + " answer"); }
      else { b.removeAttribute("tabindex"); b.removeAttribute("role"); b.removeAttribute("aria-label"); }
    });
  }

  function buildTabs() {
    prompts.forEach(function (p, i) {
      var t = el("button", "tab", p.label);
      t.type = "button";
      t.addEventListener("click", function () { current = i; start(); });
      tabsEl.appendChild(t);
    });
  }

  function select(i) {
    var p = prompts[i], data = P.placeholder ? sampleRuns(p) : p;
    current = i;
    each(tabsEl.children, function (t, j) { t.classList.toggle("is-on", j === i); t.setAttribute("aria-pressed", j === i); });
    $("promptText").textContent = texPlain(p.prompt);
    var lanes = LANES.map(function (L) {
      var run = data.runs[L.id], raw = run.events.map(function (e) { return e[1]; }).join(""), segs = displaySegments(raw, p.category === "Code");
      return { L: L, run: run, segs: segs, at: align(raw, segs.map(function (g) { return g.t; }).join("")), i: 0, seen: 0, shown: 0, n: 0, rounds: 0, done: false };
    });
    state = { ar: data.ar, arI: 0, lanes: lanes, t: 0, arDoneT: data.ar.ms / 1000, running: false, last: null };
    lanes.forEach(function (ln) {
      var u = laneUI[ln.L.id];
      u.text.textContent = ""; u.body.scrollTop = 0; u.caret.style.display = "";
      u.m.rounds.textContent = "0"; u.m.tau.textContent = "0"; u.m.ms.textContent = "0.00 s";
      u.speed.textContent = (ln.run.tokS ? fmt(ln.run.tokS, 0) + " tok/s · " : "") + fmt(ln.run.x, 2) + "×";
    });
    freeScroll(false);
    Object.keys(raceUI).forEach(function (k) { raceUI[k].fill.style.width = "0%"; raceUI[k].time.textContent = ""; });
  }

  // Show the text of one event: the displayed characters whose raw position it covers.
  function commit(ln, e, last) {
    var u = laneUI[ln.L.id], from = ln.shown, to = from, pos = 0;
    ln.seen += e[1].length; ln.n = e[2];
    while (to < ln.at.length && (last || ln.at[to] < ln.seen)) to++;
    if (ln.i) ln.rounds += 1;                                // the first event is the token of the prompt's own pass
    if (to > from) {
      var span = el("span", "blk");
      ln.segs.forEach(function (g) {
        var t = g.t.slice(Math.max(0, from - pos), Math.max(0, to - pos)); pos += g.t.length;
        if (t) span.appendChild(g.b ? el("strong", null, t) : document.createTextNode(t));
      });
      span.style.background = ln.L.soft[ln.i % 2];
      u.text.appendChild(span);
      u.body.scrollTop = u.body.scrollHeight;
    }
    ln.shown = to; ln.i += 1;
  }

  function step(now) {
    var s = state;
    if (!s || !s.running) return;
    if (s.last == null) s.last = now;
    var dt = Math.min(0.1, (now - s.last) / 1000);
    s.last = now;
    var lanesDone = s.lanes.every(function (x) { return x.done; });
    // After the text lanes finish, the remaining bars run faster so the race closes in a few seconds.
    s.t += reduceMotion ? 1e9 : dt * (lanesDone ? Math.max(rate, (s.arDoneT - s.lanesDoneT) / 3.5) : rate);
    if (lanesDone && rate < 1 && !reduceMotion) nextInfo.textContent = "Last bar sped up";
    s.lanes.forEach(function (ln) {
      var run = ln.run, ev = run.events, u = laneUI[ln.L.id], r = raceUI[ln.L.id];
      while (ln.i < ev.length && ev[ln.i][0] <= s.t * 1000) commit(ln, ev[ln.i], ln.i === ev.length - 1);
      if (!ln.done && ln.i === ev.length) {
        ln.done = true; s.lanesDoneT = Math.max(s.lanesDoneT || 0, run.ms / 1000);
        r.time.textContent = sec(run.ms / 1000); u.caret.style.display = "none";
      }
      u.m.rounds.textContent = String(ln.done ? run.rounds : ln.rounds);
      u.m.tau.textContent = ln.done ? fmt(run.tau, 1) : ln.rounds ? fmt((ln.n - ev[0][2]) / ln.rounds, 1) : "0";
      u.m.ms.textContent = sec(ln.done ? run.ms / 1000 : s.t);
      r.fill.style.width = (100 * ln.n / run.tokens) + "%";
    });
    var ae = s.ar.events, ms = s.t * 1000;                   // [ms, tokens so far] of the run without a drafter
    while (s.arI < ae.length && ae[s.arI][0] <= ms) s.arI += 1;
    var a = ae[s.arI - 1] || [0, 0], b = ae[s.arI] || a, part = b === a ? 0 : (ms - a[0]) / (b[0] - a[0]);
    raceUI.AR.fill.style.width = (100 * (a[1] + part * (b[1] - a[1])) / s.ar.tokens) + "%";
    if (s.t >= s.arDoneT) raceUI.AR.time.textContent = sec(s.arDoneT);
    if (s.t >= s.arDoneT && s.lanes.every(function (x) { return x.done; })) { s.running = false; finish(); return; }
    requestAnimationFrame(step);
  }

  function clearAdvance() { clearTimeout(advanceTimer); clearInterval(countdownTimer); nextInfo.textContent = ""; }

  function finish() {
    var s = state, ours = s.lanes[0];
    clearAdvance();
    function rateOf(r) { return r.tokens / r.ms; }           // answers can differ in length, so compare tokens per second
    var best = s.lanes.slice(1).reduce(function (m, x) { return rateOf(x.run) > rateOf(m.run) ? x : m; });
    var gain = Math.round(100 * (rateOf(ours.run) / rateOf(best.run) - 1));
    freeScroll(true);
    sumEl.textContent = fmt(rateOf(ours.run) / rateOf(s.ar), 2) + "× faster than no drafter" + (gain > 0
      ? ", " + gain + "% faster than " + best.L.id + "." : gain < 0 ? ". " + best.L.id + " is " + Math.round(100 * (rateOf(best.run) / rateOf(ours.run) - 1)) + "% faster here." : ", level with " + best.L.id + ".");
    if (paused || reduceMotion) return;
    var n = 8;
    nextInfo.textContent = "Next prompt in " + n + " s";
    countdownTimer = setInterval(function () { n -= 1; if (n > 0) nextInfo.textContent = "Next prompt in " + n + " s"; }, 1000);
    advanceTimer = setTimeout(function () { current = (current + 1) % prompts.length; start(); }, n * 1000);
  }

  function start() {
    clearAdvance();
    paused = false; pauseBtn.textContent = "Pause"; sumEl.textContent = "";
    select(current);
    state.running = true;
    requestAnimationFrame(step);
  }

  buildLanes(); buildTabs(); pickLane(OURS); select(0);
  $("replayBtn").addEventListener("click", start);
  pauseBtn.addEventListener("click", function () {
    paused = !paused;
    pauseBtn.textContent = paused ? "Play" : "Pause";
    if (paused) { state.running = false; clearAdvance(); freeScroll(true); return; }
    if (state.t >= state.arDoneT) finish();
    else { freeScroll(false); state.running = true; state.last = null; requestAnimationFrame(step); }
  });
  var rateBtns = document.querySelectorAll("[data-rate]");
  each(rateBtns, function (b) {
    b.addEventListener("click", function () {
      each(rateBtns, function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
      rate = parseFloat(b.dataset.rate); start();
    });
  });
  var seen = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !seen) { seen = true; start(); } });
    }, { threshold: 0.3 }).observe(raceEl);
  } else { start(); }

  /* ---------------- Method diagram ---------------- */
  var NS = "http://www.w3.org/2000/svg", svg = $("diagram");
  function S(tag, at, st, parent, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (st) { e.setAttribute("data-s", st); e.style.transition = "opacity .4s"; }
    if (txt != null) e.textContent = txt;
    (parent || svg).appendChild(e); return e;
  }
  function T(x, y, txt, at, st) {
    var a = { x: x, y: y, "font-size": SMALL ? 19 : 15, fill: G600 };
    for (var k in at) a[k] = at[k];
    return S("text", a, st, null, txt);
  }
  // Layers run left to right, tokens are rows, as in Figure 1 of the paper.
  (function diagram() {
    var M = SMALL, W = M ? 420 : 1080, XA = M ? 62 : 200, XB = M ? 330 : 896, mid = (XA + XB) / 2;
    var P = M ? 27 : 33, H = M ? 21 : 25, C = 12, cw = (XB - XA) / C, top = M ? 34 : 42, bw = M ? 46 : 58, fs = 15;
    var OLD = ["cat", "sat", "on", "the", "mat"], NEW = ["soft", "rug", "by", "the", "door"], N = OLD.length, BN = NEW.length, acc = 2;
    var join = top + N * P + (M ? 26 : 30), low = join + (M ? 34 : 40), end = low + BN * P, XT = XA - bw - 8, XO = XB + (M ? 26 : 34);
    svg.setAttribute("viewBox", "0 0 " + W + " " + (end + 4));
    function y(i) { return top + i * P; }
    function yb(i) { return low + i * P; }
    function cell(c, yy, fill, st, delay) {
      var e = S("rect", { x: XA + c * cw + 1.5, y: yy, width: cw - 3, height: H, rx: 2, fill: fill }, st);
      if (delay) e.setAttribute("data-d", delay);
      return e;
    }
    function text(x, yy, s, at, st) { var a = { "font-size": fs, fill: "#000000" }; for (var k in at) a[k] = at[k]; return T(x, yy, s, a, st); }
    function token(x, yy, s, look, st, delay) {
      var c = { plain: ["#ffffff", G400, "#000000"], off: ["#ffffff", G200, G400], mask: ["#ffffff", RED, RED], ours: [RED, RED, "#ffffff"], bonus: ["#000000", "#000000", "#ffffff"] }[look];
      var b = S("rect", { x: x, y: yy, width: bw, height: H, rx: 3, fill: c[0], stroke: c[1] }, st);
      if (look === "mask") b.setAttribute("stroke-dasharray", "4 3");
      var t = text(x + bw / 2, yy + H / 2 + 5, s, { "text-anchor": "middle", fill: c[2] }, st);
      if (delay) { b.setAttribute("data-d", delay); t.setAttribute("data-d", delay); }
    }
    var defs = S("defs", {}), mk = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" }, 0, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: RED }, 0, mk);
    text(XA, top - 14, "First layer", { fill: G600 });
    text(mid, top - 14, "Middle", { "text-anchor": "middle", fill: G600 });
    text(XB, top - 14, "Last layer", { "text-anchor": "end", fill: G600 });
    if (!M) { text(0, y(0) + 19, "Verify", { "font-size": 20 }); text(0, yb(0) + 19, "Draft", { "font-size": 20 }); }
    var i, c, q;
    for (i = 0; i < N; i++) {
      var ok = i <= acc;
      token(XT, y(i), OLD[i], "plain");
      for (c = 0; c < C; c++) {
        cell(c, y(i), "#e4e4e4"); cell(c, y(i), G800, 1, c * 60);
        if (!ok) { q = cell(c, y(i), G200, 2); q.setAttribute("stroke", G200); }
      }
      if (!ok) token(XT, y(i), OLD[i], "off", 2);
      if (i) text(XB + (M ? 13 : 17), y(i) + H / 2 + 5, ok ? "✓" : "✕", { "text-anchor": "middle", fill: ok ? "#000000" : G400 }, 2);
    }
    // Step 2: the last accepted token yields the bonus token
    token(XO, y(acc), "my", "bonus", 2, 250);
    text(XO + bw / 2, y(acc) - 9, "Bonus", { "text-anchor": "middle" }, 2).setAttribute("data-d", 250);
    // Step 3: the middle-layer state and the bonus token enter the block at the middle layer
    function line(d, delay) { var e = S("path", { d: d, fill: "none", stroke: RED, "stroke-width": 2.5, pathLength: 1, "class": "draw" }, 3); if (delay) e.setAttribute("data-d", delay); return e; }
    line("M" + mid + " " + (y(acc) + H / 2) + " V " + (join - 11));
    line("M" + (XO + bw / 2) + " " + (y(acc) + H + 2) + " V " + join + " H " + (mid + 12));
    S("circle", { cx: mid, cy: y(acc) + H / 2, r: M ? 6 : 7, fill: RED, stroke: "#ffffff", "stroke-width": 2 }, 3);
    S("circle", { cx: mid, cy: join, r: 11, fill: "#ffffff", stroke: RED, "stroke-width": 2 }, 3);
    S("path", { d: "M" + (mid - 5) + " " + join + " H " + (mid + 5) + " M " + mid + " " + (join - 5) + " V " + (join + 5), stroke: RED, "stroke-width": 2 }, 3);
    text(mid - 18, join + 5, "Middle-layer state", { "text-anchor": "end" }, 3);
    text((mid + XO + bw / 2) / 2, join - 8, M ? "Bonus" : "Bonus token", { "text-anchor": "middle" }, 3);
    line("M" + mid + " " + (join + 11) + " V " + (low - 1), 450);
    S("rect", { x: XA + 1.5, y: low, width: mid - XA - 7, height: end - low - (P - H), rx: 3, fill: "none", stroke: G400, "stroke-dasharray": "4 5" }, 3);
    S("rect", { x: mid - 2, y: low, width: 4, height: end - low - (P - H), rx: 2, fill: RED }, 3).setAttribute("data-d", 600);
    var jy = yb(2) + H / 2, sp = mid - XA;
    line("M" + (XA + 8) + " " + jy + " C " + (XA + sp * .28) + " " + (low - 14) + " " + (XA + sp * .72) + " " + (low - 14) + " " + (mid - 19) + " " + (jy - 11), 300);
    S("path", { d: "M" + (mid - 21) + " " + (jy - 13) + " L " + (mid - 8) + " " + (jy - 1), fill: "none", stroke: RED, "stroke-width": 3, "marker-end": "url(#arr)" }, 3).setAttribute("data-d", 800);
    text(XA + sp / 2, yb(3) + H / 2 + 7, "Jump", { "text-anchor": "middle", "font-size": M ? 17 : 22, fill: RED }, 3);
    // Step 4: the last half turns every mask into a token in one pass
    for (i = 0; i < BN; i++) {
      token(XT, yb(i), "[M]", "mask", 3, 100);
      token(XO, yb(i), "[M]", "mask", 3, 100);
      for (c = C / 2; c < C; c++) { cell(c, yb(i), "#e4e4e4"); cell(c, yb(i), RED, 4, (c - C / 2) * 90); }
      token(XO, yb(i), NEW[i], "ours", 4, 650);
    }
  })();
  var stepEls = document.querySelectorAll(".step"), cur = 1, autoTimer = null;
  function show(e, on, delay) {
    e.style.transitionDelay = (on && delay ? delay : 0) + "ms";
    e.style.opacity = on ? "" : "0"; e.classList.toggle("on", on);
  }
  function setStep(n, still) {
    var parts = svg.querySelectorAll("[data-s]");
    each(parts, function (e) { if (+e.getAttribute("data-s") >= n) { e.style.transition = "none"; show(e, false); } });
    svg.getBoundingClientRect();                             // apply the hidden state before the parts come in
    each(parts, function (e) {
      var s = +e.getAttribute("data-s");
      e.style.transition = still ? "none" : "opacity .35s, stroke-dashoffset .8s";
      show(e, s <= n, still || s < n ? 0 : +e.getAttribute("data-d"));
    });
    cur = n;
    each(stepEls, function (e) { e.classList.toggle("is-on", +e.dataset.step === n); });
  }
  each(stepEls, function (e) { e.querySelector("button").addEventListener("click", function () { clearInterval(autoTimer); setStep(+e.dataset.step, reduceMotion); }); });
  setStep(4, true);
  if (!reduceMotion) { setStep(1); autoTimer = setInterval(function () { setStep(cur % 4 + 1); }, 3000); }

  /* ---------------- Results ---------------- */
  var COLS = ["Math", "Code", "Chat", "Knowledge", "Mean"], TEMPS = ["T0", "T1"], TEMPNAMES = ["Greedy", "Sampling"];
  function seg(box, label, names, on, pick) {
    var g = el("div", "seg light"); g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
    names.forEach(function (c, i) {
      var b = el("button", "seg-btn" + (i === on ? " is-on" : ""), c);
      b.type = "button"; b.setAttribute("aria-pressed", i === on);
      b.addEventListener("click", function () {
        each(g.children, function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b); });
        pick(i);
      });
      g.appendChild(b);
    });
    box.appendChild(g);
  }
  function table(t, heads, rows) {
    t.innerHTML = "";
    var th = el("thead"), hr = el("tr"), tb = el("tbody");
    heads.forEach(function (h) { var c = el("th", "", h); c.scope = "col"; hr.appendChild(c); });
    th.appendChild(hr); t.appendChild(th);
    rows.forEach(function (r) {
      var tr = el("tr", r[0] === OURS ? "is-ours" : "");
      r.forEach(function (v) { tr.appendChild(el("td", "", v)); }); tb.appendChild(tr);
    });
    t.appendChild(tb);
  }
  // One bar chart with its own temperature and category switches.
  function chart(o) {
    var temp = "T0", col = 4, tg = o.sets ? o.sets[o.models[0]] : o.data;
    function val(n, v, times) {
      if (v == null) return "–";
      return fmt(v, 2) + (times ? "×" : "");
    }
    function draw() {
      var D = tg[temp], box = $(o.bars), max = 6;
      box.innerHTML = "";
      if (o.onDraw) o.onDraw(val(OURS, D[OURS][col], true), col, temp);
      var head = el("div", "bar-row head");
      ["Method", "", "Speedup", col === 4 ? "Tokens per round" : ""].forEach(function (h, i) { head.appendChild(el("span", i > 1 ? "r" : "", h)); });
      box.appendChild(head);
      Object.keys(D).sort(function (a, b) { return D[b][col] - D[a][col]; }).forEach(function (n) {
        var row = el("div", "bar-row" + (n === OURS ? " is-ours" : ""));
        row.setAttribute("role", "listitem");
        var track = el("div", "bar-track"), fill = el("div", "bar-fill");
        track.appendChild(fill); row.appendChild(el("span", "bar-name", n)); row.appendChild(track);
        row.appendChild(el("span", "bar-val", val(n, D[n][col], true)));
        row.appendChild(el("span", "bar-tau", col === 4 ? val(n, D[n][5]) : ""));
        box.appendChild(row);
        requestAnimationFrame(function () { fill.style.width = (100 * (D[n][col] || 0) / max) + "%"; });
      });
      if (o.axis) {
        var foot = el("div", "bar-row foot"), ax = el("div", "axis");
        for (var a = 0; a <= max; a++) { var s = el("span", "", a + "×"); s.style.left = (100 * a / max) + "%"; ax.appendChild(s); }
        foot.appendChild(el("span")); foot.appendChild(ax); box.appendChild(foot);
      }
      if (tg.benches) {
        var B = tg[temp === "T0" ? "B0" : "B1"];
        table($(o.table), ["Method"].concat(tg.benches, ["Mean"]), Object.keys(D).map(function (n) { return [n].concat((B[n] || tg.benches.map(function () { return null; })).concat(D[n][4]).map(function (v) { return val(n, v); })); }));
      } else table($(o.table), ["Method"].concat(COLS, ["Tokens per round (mean)"]), Object.keys(D).sort(function (a, b) { return D[b][4] - D[a][4]; }).map(function (n) { return [n].concat(D[n].map(function (v, i) { return val(n, v, i < 5); })); }));
    }
    if (o.sets) seg($(o.controls), "Model", o.models, 0, function (i) { tg = o.sets[o.models[i]]; draw(); });
    if (tg.T1) seg($(o.controls), "Decoding", TEMPNAMES, 0, function (i) { temp = TEMPS[i]; draw(); });
    seg($(o.controls), "Category", COLS, 4, function (i) { col = i; draw(); });
    draw();
  }
  chart({ data: MAIN, controls: "mainControls", bars: "mainBars", table: "mainTable", onDraw: function (v, col, temp) {
    $("mainHead").textContent = v;
    $("mainLede").textContent = (col === 4 ? "Mean of 11 benchmarks" : COLS[col]) + ", " + TEMPNAMES[TEMPS.indexOf(temp)].toLowerCase() + ", GB300, batch size 1. Baselines are the publicly released drafters. Every method verifies in BF16.";
  } });
  chart({ sets: R.targets, models: Object.keys(R.targets), controls: "subControls", bars: "bars", table: "resTable", axis: true });

  var gridTemp = "T0";
  seg($("gridControls"), "Decoding", TEMPNAMES, 0, function (i) { gridTemp = TEMPS[i]; grid(); });
  function grid() {
    var t = $("grid3"), D = R.grid[gridTemp], hr = el("tr"), th = el("thead"), tb = el("tbody");
    t.innerHTML = "";
    [""].concat(R.gpus).forEach(function (h) { var c = el(h ? "th" : "td", "", h); if (h) c.scope = "col"; hr.appendChild(c); });
    th.appendChild(hr); t.appendChild(th);
    Object.keys(D).forEach(function (m) {
      var tr = el("tr"), name = el("th", "", m); name.scope = "row"; tr.appendChild(name);
      D[m].forEach(function (v) {
        var td = el("td", v[0] > v[2] ? "win" : "", fmt(v[0], 2) + "×");
        td.appendChild(el("small", "", v[1] + " " + fmt(v[2], 2) + "×"));
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
  }
  grid();
  table($("epochTable"), ["Method", "Greedy", "Tokens per round", "Sampling", "Tokens per round"], Object.keys(R.epochs).map(function (n) {
    return [n].concat(R.epochs[n].map(function (v, i) { return fmt(v, 2) + (i % 2 ? "" : "×"); }));
  }));

  /* ---------------- Layer placement and tokens per round ---------------- */
  (function place() {
    var box = $("place"), pl = R.placement;
    function row(cls, cells) {
      var r = el("div", "pl-row " + cls); r.setAttribute("role", "row");
      cells.forEach(function (c) { r.appendChild(c); }); box.appendChild(r);
    }
    function cell(cls, txt, head) { var c = el("span", cls, txt); c.setAttribute("role", head ? "columnheader" : "cell"); return c; }
    row("head", [cell("", "Layers", true), cell("pl-dir", "First to last", true), cell("r", "Tokens per round", true), cell("r", "Speedup", true)]);
    pl.rows.forEach(function (p, i) {
      var strip = cell("pl-strip"), n;
      for (n = 0; n < pl.layers; n++) strip.appendChild(el("i", p[1](n) ? "on" : ""));
      row(i === pl.rows.length - 1 ? "is-ours" : "", [cell("", p[0]), strip, cell("r pl-tau", fmt(p[2], 2)), cell("r pl-spd", fmt(p[3], 2) + "×")]);
    });
  })();
  (function yields() {
    var D = R.targets["Qwen3-8B"].T0;
    [OURS, "DSpine"].forEach(function (k) {
      var r = el("div", "yl-row" + (k === OURS ? " is-ours" : "")), sq = el("div", "yl-sq"), v = D[k][5];
      for (var i = 0; i < 7; i++) {
        var b = el("i"), f = el("b"); f.style.width = (100 * Math.max(0, Math.min(1, v - i))) + "%"; b.appendChild(f); sq.appendChild(b);
      }
      r.appendChild(el("span", "yl-name", k)); r.appendChild(sq);
      var n = el("div", "yl-num"); n.appendChild(el("strong", "", fmt(v, 2))); n.appendChild(el("span", "", fmt(D[k][4], 2) + "× speedup"));
      r.appendChild(n); $("yield").appendChild(r);
    });
  })();

  /* ---------------- Sweeps ---------------- */
  // Brand rule: ours red, baselines black and gray. Dashes and direct labels keep the grays apart.
  var LINE = { "JumpSpec": [RED, 3, ""], "DSpark": ["#000000", 1.6, ""], "DSpine": [G600, 1.6, ""], "DFlash 2": [G400, 1.6, ""], "SoloSpec": [G600, 1.6, "5 4"] };
  function sweep(id, data, ymax, xlab, xf, mark) {
    var root = $(id), W = SMALL ? 370 : 480, H = SMALL ? 300 : 320, L = 40, Rr = 92, Tp = 12, B = 48, X = data.x, n = X.length;
    root.setAttribute("viewBox", "0 0 " + W + " " + H);
    root.setAttribute("aria-label", root.getAttribute("aria-label") + ". " + Object.keys(data.series).map(function (k) {
      return k + ": " + X.map(function (c, i) { return xf(c) + " " + fmt(data.series[k][i], 2) + "×"; }).join(", ");
    }).join(". "));
    function xs(v) { return L + 10 + Math.log2(v / X[0]) / Math.log2(X[n - 1] / X[0]) * (W - L - Rr - 20); }
    function ys(v) { return Tp + (ymax - v) / (ymax - .5) * (H - Tp - B); }
    function A(tag, at, txt) { return S(tag, at, 0, root, txt); }
    for (var v = 1; v <= Math.floor(ymax); v++) {
      A("line", { x1: L, x2: W - Rr, y1: ys(v), y2: ys(v), stroke: v === 1 ? G400 : G200 });
      A("text", { x: L - 8, y: ys(v) + 5, "text-anchor": "end", "font-size": 14, fill: G600, "class": "m" }, v + "×");
    }
    X.forEach(function (c) { A("text", { x: xs(c), y: H - B + 22, "text-anchor": "middle", "font-size": 14, fill: G600, "class": "m" }, xf(c)); });
    A("text", { x: (L + W - Rr) / 2, y: H - 4, "text-anchor": "middle", "font-size": 14, fill: G600 }, xlab);
    var names = Object.keys(data.series), labs = [];
    names.sort(function (a, b) { return (a === OURS) - (b === OURS) || (!!LINE[a]) - (!!LINE[b]); }).forEach(function (k) {
      var st = LINE[k] || [G200, 1.2, ""], pts = data.series[k];
      A("path", { d: pts.map(function (v, i) { return (i ? "L" : "M") + xs(X[i]).toFixed(1) + " " + ys(v).toFixed(1); }).join(" "), fill: "none", stroke: st[0], "stroke-width": st[1], "stroke-dasharray": st[2], "stroke-linejoin": "round" });
      pts.forEach(function (v, i) {
        var c = A("circle", { cx: xs(X[i]), cy: ys(v), r: k === OURS ? 4.5 : LINE[k] ? 3 : 2, fill: st[0] });
        S("title", {}, 0, c, k + ", " + xf(X[i]) + ": " + fmt(v, 2) + "×");
      });
      if (LINE[k]) labs.push({ k: k, y: ys(pts[n - 1]), c: st[0] });
    });
    labs.push({ k: "Others", y: ys(data.series["EAGLE-3"][n - 1]), c: G400 });
    labs.sort(function (a, b) { return a.y - b.y || (b.k === OURS) - (a.k === OURS); });
    for (var i = 1; i < labs.length; i++) labs[i].y = Math.max(labs[i].y, labs[i - 1].y + 16);
    var over = labs[labs.length - 1].y - (H - B); // keep the last label above the axis
    if (over > 0) for (i = labs.length - 1; i >= 0; i--) labs[i].y = Math.min(labs[i].y, (i === labs.length - 1 ? H - B : labs[i + 1].y - 16));
    if (mark) A("text", { x: xs(X[n - 1]), y: ys(data.series[OURS][n - 1]) - 12, "text-anchor": "middle", "font-size": 17, "font-weight": 600, fill: RED, "class": "m" }, fmt(data.series[OURS][n - 1], 2) + "×");
    labs.forEach(function (o) { A("text", { x: xs(X[n - 1]) + 12, y: o.y + 5, "font-size": 14, fill: o.k === "DFlash 2" || o.k === "Others" ? G600 : o.c, "font-weight": o.k === OURS ? 600 : 400 }, o.k); });
  }
  sweep("batchChart", R.batch, 4.4, "Batch size", String);
  sweep("ctxChart", R.context, 3.1, "Context length (tokens)", function (c) { return c + "K"; }, true);

  /* ---------------- Copy buttons ---------------- */
  each(document.querySelectorAll("[data-copy]"), function (b) {
    b.addEventListener("click", function () {
      var src = $(b.dataset.copy);
      function sel() { var r = document.createRange(); r.selectNodeContents(src); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      function ok() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1400); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(src.textContent).then(ok, sel); else sel();
    });
  });
})();
