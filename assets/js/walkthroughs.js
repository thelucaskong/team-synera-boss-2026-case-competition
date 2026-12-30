/*
 * Team Synera at the BOSS 2026 Case Competition
 * walkthroughs.js: the two walkthroughs and the demos inside them.
 * It stands alone, so it can move to another site with walkthroughs.css and its part of index.html.
 *
 * WHERE THINGS ARE
 *   Step text ..................... index.html, <article class="ts">
 *   Highlight boxes ............... section 7, HOT. Each box is
 *                                   [left %, top %, width %, height %, caption]
 *   End screens ................... section 6, TUT
 *
 * CONTENTS
 *   1  Helpers                       5  Stress test
 *   2  Full-size pictures            6  Player
 *   3  Decision card                 7  Demo playback
 *   4  Chance of each plan           8  Keyboard and start
 */
{
  /* ========== 1  Helpers */
  const $ = (id) => document.getElementById(id),
    red = matchMedia("(prefers-reduced-motion:reduce)").matches,
    clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // words in the page's own language, from assets/js/languages. English needs no file
  const t = (s, v = {}) =>
    ((window.SYNERA_TEXT || {})[s] || s).replace(/\{(\w)\}/g, (m, k) => (k in v ? v[k] : m));

  /* ========== 2  Full-size pictures */
  let lbBack = null;
  const openLB = (src) => {
    const f = document.querySelector(`[data-full="${src}"] img`);
    $("lbi").alt = f && f.alt ? f.alt : t("Screenshot, full size");
    $("lbi").src = src;
    lbBack = document.activeElement;
    $("lb").classList.add("on");
    $("lb").scrollTop = 0;
    setTimeout(() => $("lbx").focus(), 30);
  };
  const closeLB = () => {
    $("lb").classList.remove("on");
    if (lbBack && lbBack.focus) lbBack.focus({ preventScroll: true });
    lbBack = null;
  };
  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-full]");
    if (f) {
      e.preventDefault();
      openLB(f.dataset.full);
    }
  });
  $("lbx").addEventListener("click", closeLB);
  $("lb").addEventListener("click", (e) => {
    if (e.target.id === "lb") closeLB();
  });

  /* ========== 3  Decision card: three picks show how the team would settle it */
  const OPT = ["A", "B", "C"],
    pick = ["B", "B", "C"];
  $("seats").innerHTML = [1, 2, 3]
    .map((n) => t("Member {n}", { n }))
    .map(
      (c, i) =>
        `<div class="seat"><span>${c}</span><div>${OPT.map((o) => `<button type="button" data-s="${i}" data-o="${o}" aria-label="${t("Supplier {o}", { o })}">${o}</button>`).join("")}</div></div>`,
    )
    .join("");
  function verdict() {
    $("seats")
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("on", pick[+b.dataset.s] === b.dataset.o));
    const n = new Set(pick).size,
      v = $("verdict");
    v.className = "verdict " + (n === 1 ? "u" : n === 2 ? "m" : "d");
    v.querySelector("b").textContent = t(n === 1 ? "Unanimous" : n === 2 ? "Majority" : "Discuss");
    v.querySelector("span").textContent = t(
      n === 1
        ? "All three agree. The card is settled."
        : n === 2
          ? "Two agree. The odd pick is flagged for the meeting."
          : "No two picks match. The team talks it through and settles it together.",
    );
  }
  $("seats").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    pick[+b.dataset.s] = b.dataset.o;
    verdict();
  });
  verdict();

  /* ========== 4  Chance of each plan, round by round */
  const ROUNDS = [
    {
      r: "April",
      q: "Chance of finishing 1st in the market",
      e: "Synera Intelligence, version {n}",
      team: 1,
      pl: [
        ["Plan A", "", 78],
        ["Plan B", "", 89],
        ["Plan C", "", 87],
        ["No change", "Repeat March", 0],
      ],
      res: [
        "1st of ten in April",
        "The team voted for Plan B",
        "Synera ranked 1st of ten in April and rose from 8th to 2nd overall.",
      ],
    },
    {
      r: "May",
      q: "Chance of finishing 1st in the market",
      e: "Synera Intelligence, version {n}",
      team: 3,
      pl: [
        ["Plan A", "", 90.8],
        ["Plan B", "", 81],
        ["Plan C", "", 86.9],
        ["Plan E", "", 89.8],
        ["No change", "Repeat April", 39.8],
      ],
      res: [
        "1st in May, and 1st overall",
        "The team voted for Plan E",
        "A plan of the team's own, with a chance close to the best. Synera ranked 1st again in May and took the lead in its market.",
      ],
    },
    {
      r: "June",
      q: "Chance of a global top three",
      e: "Synera Intelligence, version {n}",
      team: 0,
      pl: [
        ["Plan A", "", 67.2],
        ["Plan B", "", 65.4],
        ["Plan C", "", 58.5],
        ["No change", "Repeat May", 41.6],
      ],
      res: [
        "7th of 84 worldwide",
        "The team voted for Plan A",
        "The plan that held up best in the stress tests. Synera finished 7th of 84 teams, so it missed the top three.",
      ],
    },
  ];
  const planName = (p) => (/^Plan .$/.test(p) ? t("Plan {o}", { o: p.slice(-1) }) : t(p));
  let round = 0,
    plan = 0,
    running = false;
  const seen = new Set();
  $("rtab").innerHTML = ROUNDS.map(
    (d, i) => `<button type="button" data-i="${i}">${t(d.r)}</button>`,
  ).join("");
  function drawPlans() {
    const d = ROUNDS[round];
    $("pl").innerHTML = d.pl
      .map((p, i) => {
        const k = round + ":" + i;
        return `<button type="button" data-i="${i}" class="${i === plan ? "on" : ""}${$("out").classList.contains("on") && i === d.team ? " team" : ""}"><b>${planName(p[0])}</b>${p[1] ? `<small>${t(p[1])}</small>` : ""}<i class="${seen.has(k) ? "v" : ""}">${seen.has(k) ? p[2] + "%" : "?"}</i></button>`;
      })
      .join("");
  }
  function showRound(i) {
    round = i;
    plan = 0;
    $("rtab")
      .querySelectorAll("button")
      .forEach((b, k) => b.classList.toggle("on", k === i));
    $("q2").textContent = t(ROUNDS[i].q);
    $("eng").textContent = t(ROUNDS[i].e, { n: i + 1 });
    $("out").classList.remove("on");
    $("rev").style.display = "";
    $("pct").textContent = "0%";
    $("pcs").textContent = t("Pick a plan, then tap Show chance");
    drawPlans();
    dialClear();
  }
  $("rtab").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && !running) showRound(+b.dataset.i);
  });
  $("pl").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || running) return;
    plan = +b.dataset.i;
    drawPlans();
    $("pct").textContent = "0%";
    $("pcs").textContent = t("Ready");
    dialClear();
  });
  const dial = $("field"),
    pen = dial.getContext("2d");
  let dialW = 0,
    dialH = 0;
  function dialSize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    dialW = dial.clientWidth;
    dialH = dial.clientHeight;
    dial.width = dialW * d;
    dial.height = dialH * d;
    pen.setTransform(d, 0, 0, d, 0, 0);
  }
  function gauge(v, col) {
    dialSize();
    pen.clearRect(0, 0, dialW, dialH);
    const cx = dialW / 2,
      cy = dialH / 2,
      r = Math.min(dialW, dialH) * 0.38;
    pen.lineCap = "round";
    pen.lineWidth = Math.max(10, r * 0.16);
    pen.strokeStyle = "#1f2029";
    pen.beginPath();
    pen.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5);
    pen.stroke();
    if (v > 0) {
      pen.strokeStyle = col || "#f0a91c";
      pen.beginPath();
      pen.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, v));
      pen.stroke();
    }
  }
  function dialClear() {
    gauge(0);
  }
  new ResizeObserver(() => {
    if (!running) dialClear();
  }).observe(dial);
  $("run").addEventListener("click", () => {
    if (running) return;
    running = true;
    const d = ROUNDS[round],
      p = d.pl[plan][2] / 100;
    $("pcs").textContent = t("Working it out");
    const t0 = performance.now(),
      dur = red ? 0 : 1300;
    const step = (now) => {
      const e = dur ? Math.min(1, (now - t0) / dur) : 1,
        q = 1 - Math.pow(1 - e, 3);
      gauge(p * q);
      $("pct").textContent = Math.round(d.pl[plan][2] * q) + "%";
      if (e < 1) requestAnimationFrame(step);
      else {
        running = false;
        $("pct").textContent = d.pl[plan][2] + "%";
        $("pcs").textContent = t("{p}, estimated chance", { p: planName(d.pl[plan][0]) });
        seen.add(round + ":" + plan);
        drawPlans();
      }
    };
    requestAnimationFrame(step);
  });
  $("rev").addEventListener("click", () => {
    const d = ROUNDS[round];
    d.pl.forEach((_, i) => seen.add(round + ":" + i));
    $("out").classList.add("on");
    $("rev").style.display = "none";
    $("osm").textContent = t(d.res[0]);
    $("oh").textContent = t(d.res[1]);
    $("op").textContent = t(d.res[2]);
    drawPlans();
  });
  showRound(2);

  /* ========== 5  Stress test: the June plans, one belief changed at a time */
  const STRESS_PLANS = ["Plan A", "Plan B", "Plan C", "No change"];
  const SCENARIOS = [
    ["As expected", [67.2, 65.4, 58.5, 41.6]],
    ["Price matters less", [69.7, 66.1, 59.0, 41.6]],
    ["Price matters more", [61.5, 61.4, 54.5, 40.9]],
    ["Demand dips again", [66.0, 67.7, 62.7, 41.4]],
    ["Demand bounces back", [64.3, 59.4, 51.4, 38.3]],
  ];
  $("bel").innerHTML = SCENARIOS.map(
    (b, i) => `<button type="button" data-i="${i}" aria-pressed="false">${t(b[0])}</button>`,
  ).join("");
  $("sb").innerHTML = STRESS_PLANS.map(
    (n, i) =>
      `<div class="r${i === 0 ? " a" : ""}"><span>${planName(n)}</span><div class="t"><i style="width:0"></i></div><b>0%</b></div>`,
  ).join("");
  function showScenario(i) {
    $("bel")
      .querySelectorAll("button")
      .forEach((b, k) => {
        b.classList.toggle("on", k === i);
        b.setAttribute("aria-pressed", k === i);
      });
    const v = SCENARIOS[i][1],
      mx = Math.max(...v);
    $("sb")
      .querySelectorAll(".r")
      .forEach((r, k) => {
        r.querySelector("i").style.width = v[k] + "%";
        r.querySelector("b").textContent = v[k].toFixed(1) + "%";
        r.classList.toggle("top", v[k] === mx);
      });
  }
  $("bel").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) showScenario(+b.dataset.i);
  });

  /* ========== 6  Player: opens from #tutorial-workbook and #tutorial-intelligence */
  const TUT = {
    wb: {
      k: "Workbook walkthrough",
      back: "decisions",
      after: "decisions",
      done: [
        "Workbook walkthrough complete",
        "That is how the team worked through Rounds 1 to 3, and how it kept a record of every round after that.",
        "Watch the Synera Intelligence walkthrough",
        "#tutorial-intelligence",
      ],
    },
    si: {
      k: "Synera Intelligence walkthrough",
      back: "decisions",
      after: "team",
      done: [
        "Synera Intelligence walkthrough complete",
        "That is how the team tested each plan before deciding in Rounds 4 to 6.",
        "Watch the workbook walkthrough",
        "#tutorial-workbook",
      ],
    },
  };
  function tEnd(on) {
    const e = $("tend");
    if (!on) {
      e.classList.remove("on");
      return;
    }
    tStop();
    tPlay = false;
    $("tPP").innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>';
    $("tbar").style.width = "100%";
    const d = TUT[tSet].done;
    $("tendK").textContent = t(TUT[tSet].k);
    $("tendT").textContent = t(d[0]);
    $("tendP").textContent = t(d[1]);
    $("tendB").innerHTML =
      `<button type="button" class="pri" data-go="next">${t("Continue the journey")}</button><button type="button" data-go="other">${t(d[2])}</button><button type="button" class="q" data-go="replay">${t("Replay this walkthrough")}</button>`;
    e.classList.add("on");
    setTimeout(() => $("tendB").querySelector("button").focus(), 60);
  }
  function tContinue() {
    const nx = TUT[tSet].after;
    tOpen = false;
    tStop();
    tEnd(false);
    tut.classList.remove("on");
    document.documentElement.style.overflow = "";
    history.replaceState(null, "", location.pathname + location.search);
    const el = $(nx);
    scrollTo(0, el ? el.getBoundingClientRect().top + scrollY : tBackY);
  }
  const tut = $("tut"),
    allTS = [...tut.querySelectorAll(".ts")];
  let tSet = null,
    tI = 0,
    tOpen = false,
    tBackY = 0;
  function tSteps() {
    return allTS.filter((a) => a.dataset.set === tSet);
  }
  function tShow(i, dir) {
    const st = tSteps();
    tI = clamp(i, 0, st.length - 1);
    allTS.forEach((a) => {
      a.classList.toggle("on", a === st[tI]);
      a.classList.toggle("back", dir < 0);
    });
    const a = st[tI];
    a.querySelectorAll("img[data-src]").forEach((im) => {
      im.src = im.dataset.src;
      im.removeAttribute("data-src");
    });
    $("tutT").textContent = a.dataset.t;
    // fetch the next step's picture early
    if (st[tI + 1])
      st[tI + 1].querySelectorAll("img[data-src]").forEach((im) => {
        new Image().src = im.dataset.src;
      });
    $("tCount").textContent = t("Step {i} of {n}", { i: tI + 1, n: st.length });
    $("tprog").style.width = ((tI + 1) / st.length) * 100 + "%";
    $("tdots")
      .querySelectorAll("button")
      .forEach((b, k) => {
        b.classList.toggle("on", k === tI);
        b.classList.toggle("done", k < tI);
        b.setAttribute("aria-current", k === tI ? "step" : "false");
      });
    $("tPrev").disabled = tI === 0;
    $("tNext").textContent = t(tI === st.length - 1 ? "Finish" : "Next");
    tEnd(false);
    $("tbody").scrollTop = 0;
    if (a.querySelector("#field"))
      requestAnimationFrame(() => {
        if (!running) dialClear();
      });
    if (a.querySelector("#bel")) setTimeout(() => showScenario(0), red ? 0 : 250);
    if (tPlay) tRun();
    else {
      tStop();
      $("tbar").style.width = "0%";
    }
  }
  let tTrig = null;
  function tOpenSet(s) {
    if (!TUT[s]) return;
    tEnd(false);
    if (!tOpen) tTrig = document.activeElement;
    if (!tOpen) tBackY = scrollY;
    tSet = s;
    tOpen = true;
    tut.classList.toggle("si", s === "si");
    tut.classList.add("on");
    document.documentElement.style.overflow = "hidden";
    $("tutK").textContent = t(TUT[s].k);
    $("tdots").innerHTML = tSteps()
      .map(
        (a, k) =>
          `<button type="button" data-i="${k}" aria-label="${t("Step {i}, {s}", { i: k + 1, s: a.dataset.t })}"><i></i><span>${a.dataset.t}</span></button>`,
      )
      .join("");
    tPlay = true;
    tSetPlay(true);
    tShow(0, 1);
    setTimeout(() => $("tutX").focus(), 480);
  }
  function tClose() {
    if (!tOpen) return;
    tOpen = false;
    tStop();
    tut.classList.remove("on");
    document.documentElement.style.overflow = "";
    const back = TUT[tSet].back;
    history.replaceState(null, "", location.pathname + location.search);
    scrollTo(0, tBackY || $(back).offsetTop);
    if (tTrig && tTrig.focus && tTrig !== document.body) tTrig.focus({ preventScroll: true });
    tTrig = null;
  }
  function route() {
    const h = location.hash;
    if (h === "#tutorial-workbook") tOpenSet("wb");
    else if (h === "#tutorial-intelligence") tOpenSet("si");
    else if (tOpen) tClose();
  }
  addEventListener("hashchange", route);
  $("tutX").addEventListener("click", tClose);
  $("tPrev").addEventListener("click", () => tShow(tI - 1, -1));
  $("tNext").addEventListener("click", () => {
    const st = tSteps();
    if (tI < st.length - 1) return tShow(tI + 1, 1);
    tEnd(true);
  });
  $("tendB").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const g = b.dataset.go;
    if (g === "next") tContinue();
    else if (g === "other") {
      tEnd(false);
      location.hash = TUT[tSet].done[3];
    } else {
      tEnd(false);
      tPlay = true;
      tSetPlay(true);
      tShow(0, 1);
    }
  });
  $("tdots").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) tShow(+b.dataset.i, +b.dataset.i >= tI ? 1 : -1);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("lb").classList.contains("on")) closeLB();
      else tClose();
      return;
    }
    if (!tOpen || $("lb").classList.contains("on")) return;
    if (e.key === "ArrowRight") $("tNext").click();
    if (e.key === "ArrowLeft" && tI > 0) $("tPrev").click();
  });
  {
    let sx = null,
      sy = 0;
    $("tbody").addEventListener(
      "touchstart",
      (e) => {
        if (e.target.closest(".con,.bel,.card2")) {
          sx = null;
          return;
        }
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      },
      { passive: true },
    );
    $("tbody").addEventListener(
      "touchend",
      (e) => {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx,
          dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          if (dx < 0) $("tNext").click();
          else if (tI > 0) $("tPrev").click();
        }
        sx = null;
      },
      { passive: true },
    );
  }

  /* ========== 7  Demo playback: zoom, highlight, caption and timing */
  const HOT = {
    "assets/images/workbook/01-cover.jpg": [
      [2.6, 40.8, 97.4, 15.6, "This file: the version, the deadline and the plan voted for"],
      [2.6, 66, 97.4, 15.8, "Where the team stands, straight from the game"],
      [2.6, 90.8, 97.4, 9.2, "Each team member and their role"],
    ],
    "assets/images/workbook/02-sheet-tabs.jpg": [
      [2.3, 5.3, 18.4, 16.6, "Gold tabs, where the work happens"],
      [2.3, 22.2, 18.4, 32.7, "Purple tabs, which fill themselves in"],
      [2.3, 55.2, 18.4, 36.7, "Grey tabs, for facts and earlier rounds"],
    ],
    "assets/images/workbook/03-plans-april.jpg": [
      [6, 26.2, 14.1, 10.3, "One choice at the top picks the plan"],
      [3.4, 63.9, 96.2, 35.9, "Each plan's chance of finishing first, side by side"],
    ],
    "assets/images/workbook/04-chances-may.jpg": [
      [0.2, 47.9, 99.4, 13.2, "The answer sits at the top of the page"],
      [3.4, 60.9, 96.1, 38.6, "Each plan's estimated chance of finishing first"],
    ],
    "assets/images/workbook/05-results-may.jpg": [
      [0, 23.9, 96.6, 13.7, "Profit, cash, clients and score, from the game"],
      [0, 39.9, 96.6, 14.8, "The team's estimate beside the game, line by line"],
      [0, 54.6, 100, 45.4, "Line-by-line detail, confidential"],
    ],
    "assets/images/synera-intelligence/02-guide.jpg": [
      [3, 12.4, 70, 15.8, "Every number starts in the game"],
      [4, 53, 92, 27.5, "Screens and files read, round by round"],
      [4, 82.4, 92, 13.7, "567 screens and files read, 96% traced to a source"],
    ],
    "assets/images/synera-intelligence/03-review-june.jpg": [
      [0.4, 22.8, 99.2, 5.4, "The same seven steps every round"],
      [3, 36, 67, 10.5, "What last month taught the team"],
      [2.5, 62, 95, 37, "The review itself, confidential"],
    ],
    "assets/images/synera-intelligence/04-plans-june.jpg": [
      [4, 12.5, 92, 5.5, "Decision before the round, result after it"],
      [3, 58, 95, 23, "Each plan's chance and typical final score"],
      [3, 82, 95, 18, "The full plan, confidential"],
    ],
    "assets/images/synera-intelligence/06-vote-june.jpg": [
      [3, 18.5, 24, 4, "The team's decision"],
      [3, 37, 50, 7, "The team decides"],
      [6, 72, 88, 27, "The chosen plan's chances, score and profit"],
    ],
    "assets/images/synera-intelligence/07-result-may.jpg": [
      [3, 16, 94, 7, "After the round, the site switches to the result"],
      [3, 46, 44, 12, "First in May, and first overall"],
      [3, 71, 94, 28, "Score, cumulative score, profit and clients served"],
    ],
  };
  /* zoom so the highlighted box stays fully inside the frame */
  function fitZoom(h, base) {
    const w = h[2],
      hh = h[3];
    let z = Math.max(1, Math.min(base, 92 / (w + 4), 92 / (hh + 4)));
    const ax = (a, len) => {
      const c = a + len / 2;
      if (z <= 1.001) return c;
      const lo = (z * (a + len) - 97) / (z - 1),
        hi = (z * a - 3) / (z - 1);
      return Math.min(100, Math.max(0, Math.min(hi, Math.max(lo, c))));
    };
    const ox = ax(h[0], w),
      oy = ax(h[1], hh),
      cx = h[0] + w / 2,
      cy = h[1] + hh / 2;
    return { z, ox, oy, px: ox + z * (cx - ox), py: oy + z * (cy - oy) };
  }
  const CURSOR =
    '<svg viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.6L9.6 19z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  document.querySelectorAll("#tut .vis figure.shot").forEach((f) => {
    const img = f.querySelector("img"),
      dz = document.createElement("div");
    dz.className = "dz";
    dz.innerHTML = '<div class="dzi"></div>';
    img.parentNode.insertBefore(dz, img);
    dz.firstChild.appendChild(img);
    dz.firstChild.insertAdjacentHTML("beforeend", '<div class="dhl"></div>');
    dz.insertAdjacentHTML("beforeend", `<div class="dcur">${CURSOR}</div>`);
    dz.insertAdjacentHTML(
      "afterend",
      `<div class="dcap"><em></em><span>${t("The highlights play here")}</span></div>`,
    );
  });
  document
    .querySelectorAll("#tut .ts .tx2")
    .forEach((x) =>
      x.insertAdjacentHTML(
        "afterbegin",
        `<span class="chap"><i></i><b>${t("Demo playing")}</b></span>`,
      ),
    );
  let tPlay = true,
    tTimers = [],
    tStart = 0,
    tDur = 0,
    tRAF = 0;
  const tLater = (ms, fn) => tTimers.push(setTimeout(fn, ms));
  function tStop() {
    tTimers.forEach(clearTimeout);
    tTimers = [];
    cancelAnimationFrame(tRAF);
  }
  function tBar() {
    const k = tDur ? clamp((performance.now() - tStart) / tDur) : 0;
    $("tbar").style.width = k * 100 + "%";
    if (k < 1 && tPlay) tRAF = requestAnimationFrame(tBar);
  }
  function tSetPlay(on) {
    tPlay = on;
    $("tPP").innerHTML = on
      ? '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="3.5" height="12"/><rect x="9.5" y="2" width="3.5" height="12"/></svg>'
      : '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>';
    $("tPP").setAttribute("aria-label", t(on ? "Pause the demo" : "Play the demo"));
    document
      .querySelectorAll("#tut .chap b")
      .forEach((b) => (b.textContent = t(on ? "Demo playing" : "Demo paused")));
    document
      .querySelectorAll("#tut .chap i")
      .forEach((i) => (i.style.animationPlayState = on ? "running" : "paused"));
    if (on) {
      tEnd(false);
      tRun();
    } else {
      tStop();
    }
  }
  function demoShot(a, f) {
    const dz = f.querySelector(".dz"),
      zi = dz.firstChild,
      hl = zi.querySelector(".dhl"),
      cur = dz.querySelector(".dcur"),
      cap = f.querySelector(".dcap"),
      hs = HOT[f.dataset.full.replace("../", "")] || [];
    const small = innerWidth < 700;
    let at = 1600;
    cur.style.left = "88%";
    cur.style.top = "92%";
    hl.classList.remove("on");
    cap.classList.remove("on");
    zi.style.setProperty("--zs", 1);
    hs.forEach((h, i) => {
      tLater(at, () => {
        const F = fitZoom(h, red ? 1 : small ? 1.55 : 1.35),
          cx = F.px,
          cy = F.py;
        zi.style.setProperty("--ox", F.ox + "%");
        zi.style.setProperty("--oy", F.oy + "%");
        zi.style.setProperty("--zs", F.z);
        hl.style.left = h[0] + "%";
        hl.style.top = h[1] + "%";
        hl.style.width = h[2] + "%";
        hl.style.height = h[3] + "%";
        hl.classList.add("on");
        cur.style.left = cx + "%";
        cur.style.top = cy + "%";
        tLater(1150, () => {
          cur.classList.remove("tap");
          void cur.offsetWidth;
          cur.classList.add("tap");
        });
        cap.querySelector("em").textContent = t("{i} of {n}", { i: i + 1, n: hs.length });
        cap.querySelector("span").textContent = t(h[4]);
        cap.classList.add("on");
      });
      at += 5600;
    });
    tLater(at, () => {
      zi.style.setProperty("--zs", 1);
      hl.classList.remove("on");
    });
    return at + 1600;
  }
  function demoStep(a) {
    const f = a.querySelector(".vis figure.shot[data-full]");
    if (f) return demoShot(a, f);
    if (a.querySelector("#seats")) {
      const seq = [
        ["B", "B", "B"],
        ["B", "B", "C"],
        ["A", "B", "C"],
        ["B", "B", "B"],
      ];
      seq.forEach((s, i) =>
        tLater(1500 + i * 3200, () => {
          s.forEach((v, k) => (pick[k] = v));
          verdict();
        }),
      );
      return 1500 + seq.length * 3200 + 1500;
    }
    if (a.querySelector("#field")) {
      tLater(700, () => {
        if (!running) $("run").click();
      });
      tLater(7000, () => {
        if ($("rev").style.display !== "none") $("rev").click();
      });
      return 13000;
    }
    if (a.querySelector("#bel")) {
      SCENARIOS.forEach((_, i) => tLater(1200 + i * 3000, () => showScenario(i)));
      return 1200 + SCENARIOS.length * 3000 + 1500;
    }
    return 9000;
  }
  const readMs = (a) => {
    // Chinese has no spaces between words, so two characters count as one word
    const text = (a.querySelector(".tx2") || a).textContent.trim(),
      han = (text.match(/\p{Script=Han}/gu) || []).length,
      w =
        text
          .replace(/\p{Script=Han}+/gu, " ")
          .trim()
          .split(/\s+/).length +
        han / 2;
    return 2500 + w * 320;
  };
  function tRun() {
    tStop();
    if (!tOpen) return;
    const st = tSteps(),
      a = st[tI];
    tDur = Math.max(demoStep(a), readMs(a));
    tStart = performance.now();
    if (tPlay) {
      tBar();
      tLater(tDur, () => {
        if (tPlay && tI < st.length - 1) tShow(tI + 1, 1);
        else if (tPlay) {
          tLater(900, () => tEnd(true));
        }
      });
    }
  }
  $("tPP").addEventListener("click", () => tSetPlay(!tPlay));
  $("tbody").addEventListener("pointerdown", (e) => {
    if (e.target.closest(".vis") && e.isTrusted && tPlay) tSetPlay(false);
  });

  /* ========== 8  Keyboard and start */
  // walkthrough captions are announced, gently
  document.querySelectorAll("#tut .dcap").forEach((c) => c.setAttribute("aria-live", "polite"));
  // keep keyboard focus inside an open walkthrough
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !tOpen) return;
    if (!tut.contains(document.activeElement)) {
      e.preventDefault();
      $("tutX").focus();
      return;
    }
    const f = [...tut.querySelectorAll('button,a[href],[tabindex="0"]')].filter(
      (x) =>
        !x.disabled &&
        x.getClientRects().length &&
        getComputedStyle(x).visibility !== "hidden" &&
        !x.closest('[aria-hidden="true"]'),
    );
    if (!f.length) return;
    const a = f[0],
      z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  });
  $("lb").addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      $("lbx").focus();
    }
  });
  route();
}
