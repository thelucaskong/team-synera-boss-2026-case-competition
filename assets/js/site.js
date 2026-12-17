/*
 * Team Synera at the BOSS 2026 Case Competition
 * site.js: the one script for the whole page. No libraries, no tracking, no network calls.
 *
 * HOW TO EDIT
 *   Story text and figures ........ search "the tour" (the S list: one entry per step)
 *   Glossary words ................ search "glossary"
 *   Charts and their figures ...... search "results charts"
 *   Lessons ....................... search "growth and lessons"
 *   Workbook versions ............. search "versions"
 *   Walkthrough highlight boxes ... search "const HOT" ([left %, top %, width %, height %, caption])
 *   Portrait privacy .............. search "Portrait privacy" (portraits are in portraits.js)
 *
 * CONTENTS (in page order)
 *   1  Helpers and screen height
 *   2  Glossary
 *   3  The tour: intro steps and the six rounds
 *   4  Particles behind the tour
 *   5  Control room (drawing, scroll effects, warp)
 *   6  Loader
 *   7  Results charts, lessons, cursor light and count-ups
 *   8  Final ranking animation
 *   9  The workbook section and the decision card
 *  10  Synera Intelligence section and stress test
 *  11  Walkthroughs (tutorial player and demo playback)
 *  12  Live demos, page progress, record cards
 *  13  Portrait privacy
 *  14  Start-up and accessibility touches
 *
 * Everything runs inside one block so nothing leaks into the global scope.
 * Respects "reduce motion": the variable `red` switches animations off.
 */
{
  /* ========== 1  Helpers and screen height */
  const $ = (id) => document.getElementById(id);
  const red = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  let VH = innerHeight,
    VW = innerWidth;
  const setVH = () => document.documentElement.style.setProperty("--vh", VH / 100 + "px");
  setVH();
  addEventListener("resize", () => {
    if (Math.abs(innerWidth - VW) > 2) {
      VW = innerWidth;
      VH = innerHeight;
      setVH();
    }
  });
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  /* ========== 2  Glossary: tap a dotted word to see its meaning */
  const G = {
    boss: [
      "BOSS",
      "An online business simulation competition run by Revas for university teams. Each team runs a virtual company, one month per round.",
    ],
    sim: [
      "Business simulation",
      "A computer model of a market. Teams make the decisions a real company would, and the model works out what clients, staff and rivals do in return.",
    ],
    br: [
      "Business result",
      "The game's monthly score. It multiplies five scores (profit, staff, clients, growth and debt), so higher is better, and a month with a loss scores zero.",
    ],
    run: [
      "Cumulative score",
      "The game averages each score over every month from February and multiplies the averages. This cumulative score decides the final ranking.",
    ],
    exp: [
      "Expected price",
      "The price the game says clients expect to pay for each service. Pricing above or below it changes how many clients come.",
    ],
    si: [
      "Synera Intelligence",
      "The team's own planning tool, used from Round 4. It sets whole plans side by side and estimates each plan's chance before the vote.",
    ],
    plan: [
      "Plan",
      "A full set of decisions for one month (services, prices, staff, suppliers and finance), tested and voted on as one package.",
    ],
    wb: [
      "Team workbook",
      "The team's shared Excel file, used in all six rounds. It holds every decision, record and financial figure.",
    ],
  };
  const gl = (k, t) => `<button type="button" class="g" data-g="${k}">${t}</button>`;
  const tip = $("tip");
  function showTip(el) {
    const d = G[el.dataset.g];
    if (!d) return;
    tip.innerHTML = `<b>${d[0]}</b>${d[1]}`;
    tip.style.display = "block";
    const r = el.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    let x = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10),
      y = r.top - h - 10;
    if (y < 70) y = r.bottom + 10;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("button.g");
    if (g) {
      e.preventDefault();
      showTip(g);
    } else tip.style.display = "none";
  });
  document.addEventListener("mouseover", (e) => {
    const g = e.target.closest("button.g");
    if (g && matchMedia("(hover:hover)").matches) showTip(g);
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest && e.target.closest("button.g") && matchMedia("(hover:hover)").matches)
      tip.style.display = "none";
  });
  addEventListener(
    "scroll",
    () => {
      tip.style.display = "none";
    },
    { passive: true },
  );

  /* ========== 3  The tour: intro steps, then the six rounds (all figures are the game's own) */
  const C1 = "Briefing";
  const S = [
    {
      shape: "neb",
      rail: "Start",
      hero: 1,
      html: `<div class="idt"><b>Synera</b><span class="aff"><span>Alliance Manchester Business School</span><span>The University of Manchester</span></span></div><h1>From zero in February to the world&rsquo;s top ten by <span>June.</span></h1><p>In February, Synera lost money and sat 8th of 10. The game scored the month zero, a mark it would carry to the very end. Four months later, the same agency stood 1st in its market and 7th of 84 teams worldwide. This is the story of how three students from The University of Manchester came back, one month at a time.</p><div class="hs"><div><b data-count="7" data-suf="th">7th</b><span>of 84 teams worldwide</span></div><div><b data-count="2" data-suf="nd" data-from="9">2nd</b><span>of teams from 15 UK universities</span></div><div><b data-count="1" data-suf="st">1st</b><span>in its market of ten</span></div></div>`,
    },
    {
      shape: "planet",
      rail: "The game",
      ch: C1,
      h: "What is BOSS?",
      p: `<p>${gl("boss", "BOSS")} is a ${gl("sim", "business simulation")} competition run by Revas. University teams each run a virtual company against rival teams in the same market. Six weekly rounds ran from 4 November to 13 December 2026, and each round stood for one month of business. Every market feeds one global ranking.</p>`,
      k: [
        ["6", "weekly rounds", ""],
        ["84", "teams worldwide", ""],
        ["30", "countries", ""],
      ],
    },
    {
      shape: "10",
      rail: "Market",
      ch: C1,
      h: "The agency and its market",
      p: `<p>Synera was a virtual digital marketing agency. It sold social media, websites, design and mobile apps to the same clients as nine rival agencies, like ten ships on one route. Price and quality decided who won each client.</p>`,
      k: [
        ["10", "agencies in the market", ""],
        ["12", "services on offer", ""],
        ["6", "rounds to win", ""],
      ],
    },
    {
      shape: "× 5",
      rail: "Scoring",
      ch: C1,
      h: "How you win",
      p: `<p>Each month, five scores (profit, staff, clients, growth and debt) are multiplied into one ${gl("br", "Business result")}. A loss makes the month zero. The ${gl("run", "cumulative score")}, the average from February, decides the final ranking.</p>`,
      k: [
        ["5", "scores a month", ""],
        ["×", "multiplied, not added", ""],
        ["0", "for any month with a loss", "neg"],
      ],
    },
    {
      shape: "SET UP",
      rail: "Jan",
      ch: "Round 1 in January",
      h: "A quiet beginning",
      tag: "Set-up month, not scored",
      p: `<p>The team built the agency from nothing, from its name and first services to its office and first hires. The month closed on the planned set-up loss of <b>€7,330</b>, just €4 from the team's estimate. Everything was going to plan.</p>`,
      k: [
        ["−€7,330", "set-up loss", "neg"],
        ["€4", "from the estimate", ""],
        ["€0", "debt", ""],
      ],
    },
    {
      shape: "8TH",
      mk: 8,
      rail: "Feb",
      ch: "Round 2 in February",
      h: "The fall",
      tag: "8th of 10",
      p: `<p>Then the clients did not come. Far fewer arrived than forecast, the month ended in a loss, and the game scored it zero. Synera sat 8th of 10. That zero would stay in the cumulative score until the very last round.</p>`,
      k: [
        ["−€10,070", "profit before tax", "neg"],
        ["8th", "of 10 in the market", ""],
        ["0.000", "monthly score", ""],
      ],
    },
    {
      shape: "3RD",
      mk: 8,
      rail: "Mar",
      ch: "Round 3 in March",
      h: "Back on its feet",
      tag: "3rd of 10 this month",
      p: `<p>The team went back to the evidence and changed course. New services brought in more clients than the agency could serve. It was the first profit and the first sign of a way back. Yet February's zero still held Synera 8th overall.</p>`,
      k: [
        ["€15,791", "profit before tax", ""],
        ["3rd", "of 10 this month", ""],
        ["0.717", "monthly score", ""],
      ],
    },
    {
      shape: "1ST",
      am: 1,
      cel: 1,
      mk: 2,
      rail: "Apr",
      ch: "Round 4 in April",
      h: "The turning point",
      tag: "1st of 10 this month",
      p: `<p>The team built a new tool, ${gl("si", "Synera Intelligence")}, to compare whole ${gl("plan", "plans")} before each vote. Then it chose to grow. Synera came <b>1st</b> in the month and climbed from 8th to 2nd overall in a single round.</p>`,
      k: [
        ["€55,302", "profit before tax", ""],
        ["2nd", "overall, up from 8th", ""],
        ["2.820", "monthly score", "am"],
      ],
    },
    {
      shape: "1ST*",
      am: 2,
      cel: 2,
      mk: 1,
      rail: "May",
      ch: "Round 5 in May",
      h: "From chaser to leader",
      tag: "1st of 10, and 1st overall",
      p: `<p>There was no time to slow down. The team kept growing and sharpened its plan. Synera came <b>1st</b> again, took the lead in its market, and broke into the global top ten in 6th place.</p>`,
      k: [
        ["€75,213", "profit before tax", ""],
        ["1.552", "cumulative score, 1st", "am"],
        ["6th", "global top ten", ""],
      ],
    },
    {
      shape: "7TH",
      am: 3,
      cel: 3,
      mk: 1,
      rail: "Jun",
      ch: "Round 6 in June",
      h: "The final stand",
      tag: "7th of 84 worldwide",
      p: `<p>One round left, a lead to protect and the world ranking within reach. The team chose a steady plan built to hold its ground. Synera won the month, finished 1st in its market, and placed <b>7th of 84 teams</b> worldwide. From 8th of 10 to the world's top ten.</p>`,
      k: [
        ["7th", "of 84 worldwide", "am"],
        ["2nd", "of teams from 15 UK universities", ""],
        ["1st", "in its market", ""],
      ],
    },
  ];
  const NS = S.length,
    story = $("story"),
    stg = $("stage");
  story.style.setProperty("--n", NS + 1);
  const goStage = (s) => {
    const top = story.offsetTop + (s / (NS - 1)) * (story.offsetHeight - VH);
    scrollTo({ top, behavior: red ? "auto" : "smooth" });
  };
  S.forEach((s, i) => {
    const d = document.createElement("div");
    d.className = "pn" + (s.hero ? " hero" : "");
    d.dataset.s = i;
    d.innerHTML = s.hero
      ? s.html +
        `<div class="hbt"><button type="button" class="nx" data-go="1">Begin the journey</button><button type="button" class="nx2" id="autoplay"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>Play the story</button></div>`
      : `<small>${s.ch}</small><h3>${s.h}</h3>${s.tag ? `<span class="tag${s.am ? " am" : ""}">${s.tag}</span>` : ""}${s.p}${s.k ? `<div class="k">${s.k.map((x) => `<div><b class="${x[2]}">${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div>` : ""}<button type="button" class="nx" data-go="${i === NS - 1 ? "bridge" : i + 1}">${i === NS - 1 ? "Enter mission control" : "Next"}</button>`;
    stg.insertBefore(d, $("rail"));
  });
  stg.addEventListener("click", (e) => {
    const b = e.target.closest(".nx");
    if (!b) return;
    const g = b.dataset.go;
    if (g === "bridge") $("bridge").scrollIntoView({ behavior: red ? "auto" : "smooth" });
    else goStage(+g);
  });
  const panels = [...stg.querySelectorAll(".pn")];

  /* ---------- 3a Keep the opening screen inside the window
     The hero sits near the bottom of the stage. On a short window, or where a
     browser draws the text wider, it could grow up under the fixed header and
     out of reach. Measure it and scale it down just enough to fit. */
  {
    const hero = stg.querySelector(".pn.hero");
    const fit = () => {
      hero.style.transform = "";
      const head = document.getElementById("top");
      const top = (head ? head.getBoundingClientRect().height : 0) + 14;
      const bottom = parseFloat(getComputedStyle(hero).bottom) || 0;
      const room = stg.clientHeight - top - bottom;
      const k = Math.min(1, room / hero.offsetHeight);
      if (k < 1) {
        hero.style.transformOrigin = "left bottom";
        hero.style.transform = `scale(${Math.max(0.6, k).toFixed(3)})`;
      }
    };
    fit();
    addEventListener("resize", fit);
    if (document.fonts) document.fonts.ready.then(fit);
  }

  /* ---------- 3b The story in one minute
     Plays the whole tour on its own, like a short film: it glides to each step,
     holds long enough to read, then lands on the final ranking. Any wheel, touch,
     key or tap hands control straight back to the reader. */
  {
    const HOLD = [0, 5200, 5200, 5600, 5200, 5600, 5600, 6200, 6200, 7000];
    const chip = document.createElement("div");
    chip.id = "playchip";
    chip.setAttribute("role", "status");
    chip.innerHTML = '<i aria-hidden="true"></i><span></span><button type="button">Stop</button>';
    document.body.appendChild(chip);
    let playing = false,
      timer = 0,
      raf = 0;
    const glide = (to, ms, done) => {
      const from = scrollY,
        t0 = performance.now();
      if (red) {
        scrollTo(0, to);
        return done();
      }
      const step = (t) => {
        const k = clamp((t - t0) / ms),
          e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        scrollTo(0, from + (to - from) * e);
        if (k < 1 && playing) raf = requestAnimationFrame(step);
        else if (playing) done();
      };
      raf = requestAnimationFrame(step);
    };
    const stepTop = (s) => story.offsetTop + (s / (NS - 1)) * (story.offsetHeight - VH);
    const stop = () => {
      if (!playing) return;
      playing = false;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      chip.classList.remove("on");
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach((ev) =>
        removeEventListener(ev, onUser, true),
      );
    };
    const onUser = (e) => {
      if (!e.isTrusted || chip.contains(e.target)) return;
      stop();
    };
    const play = (s) => {
      if (!playing) return;
      if (s >= NS) {
        chip.querySelector("span").textContent = "The final ranking";
        const f = $("final");
        glide(f.offsetTop, 1800, () => {
          timer = setTimeout(stop, 600);
        });
        return;
      }
      chip.querySelector("span").textContent = `Playing the story, ${s} of ${NS - 1}`;
      glide(stepTop(s), 1400, () => {
        timer = setTimeout(() => play(s + 1), HOLD[s] || 5600);
      });
    };
    $("autoplay").addEventListener("click", () => {
      playing = true;
      chip.classList.add("on");
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach((ev) =>
        addEventListener(ev, onUser, { capture: true, passive: true }),
      );
      play(1);
    });
    chip.querySelector("button").addEventListener("click", stop);
  }
  {
    const lad = document.querySelector("#alt .lad");
    let s = "";
    for (let k = 1; k <= 10; k++) {
      const y = ((k - 1) / 9) * 100;
      s += `<i style="top:${y}%"></i>${k === 1 || k === 10 || k === 8 || k === 2 ? `<em style="top:${y}%">${k}</em>` : ""}`;
    }
    lad.innerHTML = s + '<u id="altu"></u>';
  }
  const SPS = [];
  let sflashT = 0;
  function celebrate(lvl, t) {
    if (red) return;
    const n = [0, 120, 240, 420][lvl];
    const r = rnd(Math.floor(t) + lvl);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283,
        v = [0, 1.4, 2, 2.6][lvl] + r() * [0, 5, 8, 11][lvl];
      SPS.push({
        x: area.x,
        y: area.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 1.5,
        l: 1,
        c: lvl === 3 ? (r() < 0.5 ? 2 : 1) : r() < 0.75,
      });
    }
    if (lvl >= 2) sflashT = t;
  }
  $("rail").innerHTML = S.map(
    (s, i) =>
      (i === 4 ? "<hr>" : "") +
      `<button type="button" data-s="${i}"><span>${s.rail}</span><i></i></button>`,
  ).join("");
  const railB = [...$("rail").querySelectorAll("button")];
  $("rail").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) goStage(+b.dataset.s);
  });

  /* ========== 4  Particles: the shapes behind each tour step (colour steps up in Rounds 4, 5 and 6) */
  const cv = $("cv"),
    cx = cv.getContext("2d");
  let W = 0,
    H = 0,
    N = 0,
    P = [],
    T = {},
    area = { x: 0, y: 0, s: 1 };
  function rnd(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function gauss(r) {
    return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r());
  }
  function textPts(txt) {
    const c = document.createElement("canvas"),
      w = 900,
      h = 300;
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    let fs = 230;
    g.font = `800 ${fs}px Barlow, Arial, sans-serif`;
    while (g.measureText(txt).width > w * 0.94 && fs > 60) {
      fs -= 10;
      g.font = `800 ${fs}px Barlow, Arial, sans-serif`;
    }
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(txt, w / 2, h / 2 + fs * 0.04);
    const d = g.getImageData(0, 0, w, h).data,
      pts = [];
    for (let y = 0; y < h; y += 2)
      for (let x = 0; x < w; x += 2)
        if (d[(y * w + x) * 4 + 3] > 140) pts.push([(x - w / 2) / w, (y - h / 2) / w]);
    return pts.length ? pts : [[0, 0]];
  }
  const PAL = [
    [
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
    ],
    [
      [236, 170, 112],
      [214, 142, 84],
      [246, 198, 146],
    ],
    [
      [255, 198, 64],
      [240, 169, 28],
      [255, 222, 124],
    ],
    [
      [255, 246, 220],
      [255, 216, 112],
      [255, 176, 64],
    ],
  ];
  let GRP = [[], [], []];
  function tenPts() {
    const pts = [];
    for (let j = 0; j < 10; j++) {
      const a = -Math.PI / 2 + (j * Math.PI * 2) / 10,
        cx0 = Math.cos(a) * 0.3,
        cy0 = Math.sin(a) * 0.3;
      for (let k = 0; k < 60; k++) {
        const rr = Math.sqrt(k / 60) * (j === 0 ? 0.07 : 0.045),
          t = k * 2.39;
        pts.push([cx0 + Math.cos(t) * rr, cy0 + Math.sin(t) * rr, j === 0 ? 1 : 0]);
      }
    }
    return pts;
  }
  // A laurel wreath around "1ST" for Round 5, when Synera took the lead in its market.
  // Two branches rise from the bottom and curve up each side, with paired leaves
  // that get smaller towards the tips.
  function laurelPt(rr) {
    const side = rr() < 0.5 ? -1 : 1;
    const RX = 0.33,
      RY = 0.21,
      A0 = 1.7,
      A1 = 4.05; // from just left of the bottom to the upper left, in radians
    const at = (t) => {
      const th = A0 + (A1 - A0) * t;
      return [Math.cos(th) * RX, Math.sin(th) * RY, th];
    };
    if (rr() < 0.16) {
      const [x, y] = at(rr());
      return [side * x, y, 1];
    }
    const LEAVES = 8,
      k = Math.floor(rr() * LEAVES),
      t = (k + 0.5) / LEAVES;
    const [x, y, th] = at(t);
    let tx = -Math.sin(th) * RX,
      ty = Math.cos(th) * RY;
    const tl = Math.hypot(tx, ty);
    tx /= tl;
    ty /= tl;
    const o = rr() < 0.5 ? 1 : -1; // leaf on the outer or inner side of the stem
    let dx = tx * 0.55 + -ty * o * 0.85,
      dy = ty * 0.55 + tx * o * 0.85;
    const dl = Math.hypot(dx, dy);
    dx /= dl;
    dy /= dl;
    const size = 1 - t * 0.45,
      len = 0.042 * size,
      wid = 0.016 * size;
    const u = rr() * 2 - 1,
      v = (rr() * 2 - 1) * Math.sqrt(1 - u * u);
    const cx = x + dx * len,
      cy = y + dy * len;
    return [side * (cx + dx * u * len - dy * v * wid), cy + dy * u * len + dx * v * wid, 1];
  }

  function build() {
    const r = rnd(7);
    N = W < 700 ? 1800 : 5200;
    P = Array.from({ length: N }, () => ({
      a: 0.35 + r() * 0.65,
      ph: r() * 6.283,
      u: r(),
      v: r(),
      g1: gauss(r),
      g2: gauss(r),
      k: r(),
    }));
    GRP = [[], [], []];
    P.forEach((p, i) => GRP[i % 3].push(i));
    T = {};
    const rr = rnd(11),
      ten = tenPts();
    T["10"] = P.map(() => ten[Math.floor(rr() * ten.length)]);
    for (const s of new Set(S.map((x) => x.shape))) {
      if (["neb", "planet", "ring", "10"].includes(s)) continue;
      if (s === "1ST*") {
        const pts = textPts("1ST");
        T[s] = P.map((_, i) => {
          // one particle in three forms a laurel wreath: the market leader's crown
          if (i % 3 === 0) return laurelPt(rr);
          const q = pts[Math.floor(rr() * pts.length)];
          return [q[0] * 0.82, q[1] * 0.82];
        });
        continue;
      }
      const pts = textPts(s);
      T[s] = P.map(() => pts[Math.floor(rr() * pts.length)]);
    }
  }
  function layout() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    area =
      W > 860
        ? { x: W * 0.3, y: H * 0.5, s: Math.min(W * 0.5, H * 1.25) }
        : { x: W * 0.5, y: H * 0.27, s: Math.min(W * 0.92, H * 0.75) };
  }
  function pos(s, p, i, t, o) {
    o[2] = 1;
    o[3] = 0;
    if (s === "neb") {
      const sx = area.s * 0.3,
        sy = area.s * 0.15;
      o[0] = W * 0.6 + p.g1 * sx + Math.sin(t / 3000 + p.ph) * 6;
      o[1] = H * 0.4 + p.g2 * sy + Math.cos(t / 3400 + p.ph) * 6;
      return;
    }
    if (s === "planet" || s === "ring") {
      const rot = t / 9000 + (s === "ring" ? 1.2 : 0),
        R0 = area.s * (s === "ring" ? 0.2 : 0.24);
      if (p.k < (s === "ring" ? 0.45 : 0.78)) {
        const th = Math.acos(2 * p.u - 1),
          fi = p.v * 6.283 + rot,
          x = Math.sin(th) * Math.cos(fi),
          y = Math.cos(th),
          z = Math.sin(th) * Math.sin(fi),
          f = 1 / (1.9 - z * 0.6);
        o[0] = area.x + x * R0 * f * 1.3;
        o[1] = area.y + y * R0 * f * 1.3;
        o[2] = z > 0 ? 1 : 0.35;
        return;
      }
      const a = p.v * 6.283 + rot * 1.6,
        r2 = R0 * (1.75 + p.g1 * 0.05),
        x = Math.cos(a) * r2,
        y = Math.sin(a) * r2 * 0.28,
        c = Math.cos(-0.35),
        sn = Math.sin(-0.35);
      o[0] = area.x + x * c - y * sn;
      o[1] = area.y + x * sn + y * c;
      o[2] = Math.sin(a) > 0 ? 1 : 0.45;
      return;
    }
    // Round 6: "7TH" inside a slowly turning globe of meridians and parallels,
    // because June's result was a world ranking. The globe uses the cool accent,
    // the figure the gold gradient, so the final step reads as a different league.
    if (s === "7TH" && p.k < 0.3) {
      const rot = red ? 0.6 : t / 7000,
        R0 = area.s * 0.345;
      let lat, lon;
      if (p.u < 0.55) {
        lon = (Math.floor((p.u / 0.55) * 12) / 12) * 6.283 + rot;
        lat = (p.v - 0.5) * 3.1416;
      } else {
        lat = ((Math.floor(((p.u - 0.55) / 0.45) * 7) + 1) / 8 - 0.5) * 3.1416;
        lon = p.v * 6.283 + rot;
      }
      const x = Math.cos(lat) * Math.sin(lon),
        y0 = Math.sin(lat),
        z0 = Math.cos(lat) * Math.cos(lon),
        tilt = 0.38,
        y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt),
        z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
      o[0] = area.x + x * R0;
      o[1] = area.y + y * R0;
      o[2] = z > 0 ? 0.95 : 0.22;
      o[3] = 1;
      return;
    }
    const q = T[s][i],
      sc = s === "7TH" ? 0.78 : 1;
    o[0] = area.x + q[0] * area.s * sc + Math.sin(t / 700 + p.ph) * 0.8;
    o[1] = area.y + q[1] * area.s * sc + Math.cos(t / 800 + p.ph) * 0.8;
    o[3] = q[2] || 0;
  }
  const A = [0, 0, 1, 0],
    B = [0, 0, 1, 0];
  let lastAct = -1,
    waveT = 0,
    waveAm = 0;
  function draw(t) {
    const pr = clamp((scrollY - story.offsetTop) / (story.offsetHeight - VH)) * (NS - 1);
    const k = Math.min(NS - 2, Math.floor(pr)),
      f = pr - k,
      m = ease(clamp((f - 0.3) / 0.55));
    cx.clearRect(0, 0, W, H);
    {
      const q = pr / (NS - 1),
        gr = cx.createRadialGradient(area.x, area.y, 0, area.x, area.y, Math.max(W, H) * 0.75);
      gr.addColorStop(
        0,
        `rgba(${Math.round(70 + 170 * q)},${Math.round(90 + 80 * q)},${Math.round(210 - 180 * q)},${(0.08 + 0.2 * q).toFixed(3)})`,
      );
      gr.addColorStop(0.55, `rgba(60,50,140,${(0.05 + 0.06 * q).toFixed(3)})`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      cx.globalCompositeOperation = "source-over";
      cx.globalAlpha = 1;
      cx.fillStyle = gr;
      cx.fillRect(0, 0, W, H);
    }
    const s0 = S[k],
      s1 = S[k + 1],
      am = (s0.am || 0) + ((s1.am || 0) - (s0.am || 0)) * m,
      L0 = Math.floor(am),
      L1 = Math.min(3, L0 + 1),
      lf = am - L0;
    const cols = [0, 1, 2].map((g) => {
      const a = PAL[L0][g],
        b = PAL[L1][g];
      return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * lf)).join(",")})`;
    });
    const psz = 1.6 + 0.22 * am,
      tw = Math.max(0, am - 2);
    let grad = null;
    if (tw > 0) {
      const sh = red ? 0 : ((t / 2600) % 2) - 0.5,
        x0 = area.x - area.s * 0.6,
        x1 = area.x + area.s * 0.6;
      grad = cx.createLinearGradient(
        x0 + sh * area.s * 0.5,
        area.y - area.s * 0.3,
        x1 + sh * area.s * 0.5,
        area.y + area.s * 0.3,
      );
      grad.addColorStop(0, "#ff8a3d");
      grad.addColorStop(0.3, "#ffc24a");
      grad.addColorStop(0.5, "#fff7e2");
      grad.addColorStop(0.7, "#ffd36b");
      grad.addColorStop(1, "#ff7a59");
      const hg = cx.createRadialGradient(area.x, area.y, 0, area.x, area.y, area.s * 0.55);
      hg.addColorStop(0, `rgba(255,200,110,${(0.22 * tw).toFixed(3)})`);
      hg.addColorStop(1, "rgba(255,140,60,0)");
      cx.globalAlpha = 1;
      cx.fillStyle = hg;
      cx.fillRect(0, 0, W, H);
    }
    cx.globalCompositeOperation = "lighter";
    for (let pass = 0; pass < 2; pass++)
      for (let g = 0; g < 3; g++) {
        cx.fillStyle = pass
          ? tw > 0.5
            ? "#9cc2ff"
            : "#f0a91c"
          : grad && tw > 0.5 && g !== 1
            ? grad
            : cols[g];
        for (const i of GRP[g]) {
          const p = P[i];
          pos(s0.shape, p, i, t, A);
          pos(s1.shape, p, i, t, B);
          const hl = A[3] + (B[3] - A[3]) * m;
          if (pass ? hl < 0.5 : hl >= 0.5) continue;
          const sw = Math.sin(m * Math.PI) * area.s * 0.05 * p.g1;
          let px = A[0] + (B[0] - A[0]) * m + sw,
            py = A[1] + (B[1] - A[1]) * m - sw * 0.6;
          if (ptr.on) {
            const dx = px - ptr.x,
              dy = py - ptr.y,
              d2 = dx * dx + dy * dy;
            if (d2 < 14400) {
              const d = Math.sqrt(d2) || 1,
                f = ((120 - d) / 120) * 38;
              px += (dx / d) * f;
              py += (dy / d) * f;
            }
          }
          cx.globalAlpha =
            p.a *
            (A[2] + (B[2] - A[2]) * m) *
            (red ? 1 : 1 - tw * 0.35 * (0.5 + 0.5 * Math.sin(t / 240 + p.ph * 3)));
          cx.fillRect(px, py, psz, psz);
        }
      }
    cx.globalCompositeOperation = "source-over";
    if (waveT && !red) {
      const q = (t - waveT) / 1000;
      if (q < 1) {
        const c = waveAm ? "240,169,28" : "255,255,255";
        for (let r2 = 0; r2 < 2; r2++) {
          const qq = clamp(q - r2 * 0.12);
          cx.globalAlpha = (1 - qq) * (1 - qq) * 0.5;
          cx.strokeStyle = `rgb(${c})`;
          cx.lineWidth = 2 - r2;
          cx.beginPath();
          cx.arc(area.x, area.y, area.s * (0.1 + qq * 0.6), 0, 6.283);
          cx.stroke();
        }
      }
    }
    if (SPS.length) {
      cx.globalCompositeOperation = "lighter";
      for (let i = SPS.length - 1; i >= 0; i--) {
        const s = SPS[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.1;
        s.vx *= 0.985;
        s.l -= 0.011;
        if (s.l <= 0) {
          SPS.splice(i, 1);
          continue;
        }
        cx.globalAlpha = s.l;
        cx.fillStyle = s.c === 2 ? "#fff1cc" : s.c ? "#f0a91c" : "#fff";
        cx.fillRect(s.x, s.y, 2, 2);
      }
      cx.globalCompositeOperation = "source-over";
    }
    $("sflash").style.opacity = sflashT ? Math.max(0, 1 - (t - sflashT) / 800) : 0;
    if (waveT && S[lastAct] && S[lastAct].cel === 2 && !red) {
      const q = (t - waveT - 180) / 1100;
      if (q > 0 && q < 1) {
        cx.globalAlpha = (1 - q) * 0.7;
        cx.strokeStyle = "#f0a91c";
        cx.lineWidth = 3;
        cx.beginPath();
        cx.arc(area.x, area.y, area.s * (0.15 + q * 0.9), 0, 6.283);
        cx.stroke();
      }
    }
    cx.globalAlpha = 1;
    const act = Math.round(pr);
    if (act !== lastAct) {
      if (lastAct >= 0 && act > 0) {
        waveT = t;
        waveAm = S[act].am ? 1 : 0;
        if (act > lastAct && S[act].cel) celebrate(S[act].cel, t);
      }
      lastAct = act;
      const mk = S[act].mk;
      $("alt").classList.toggle("on", !!mk);
      if (mk) {
        $("altu").style.top = ((mk - 1) / 9) * 100 + "%";
        $("altv").textContent = mk + (mk === 1 ? "st" : mk === 2 ? "nd" : mk === 3 ? "rd" : "th");
        $("altv").classList.toggle("top", mk === 1);
      }
      panels.forEach((el) => el.classList.toggle("on", +el.dataset.s === act));
      railB.forEach((b) => b.classList.toggle("on", +b.dataset.s === act));
      $("hud").innerHTML =
        act === 0 ? "" : `Step <b>${String(act).padStart(2, "0")}</b> of ${NS - 1}`;
    }
    $("bar").style.width = (pr / (NS - 1)) * 100 + "%";
  }

  /* ========== 5  Control room: the drawing (an SVG built once) */
  const SV = $("bsvg");
  {
    const r = rnd(42);
    let st = "";
    for (let i = 0; i < 220; i++) {
      const x = 150 + r() * 1300,
        y = 60 + r() * 480,
        a = (0.25 + r() * 0.75).toFixed(2),
        s = (r() * 1.4 + 0.4).toFixed(1);
      st += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s}" fill="#fff" opacity="${a}"/>`;
    }
    let dots = "";
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 14; i++) {
        const x = 1182 + i * 22,
          y = 622 + j * 20;
        dots += `<circle cx="${x}" cy="${y}" r="3" fill="${r() < 0.67 ? "#f0a91c" : "#3a3b45"}" opacity=".9"/>`;
      }
    let cells = "";
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 4; i++)
        cells += `<rect x="${136 + i * 74}" y="${619 + j * 20}" width="66" height="13" fill="${(i + j) % 5 === 0 ? "#f0a91c" : "#2a2b33"}" opacity="${(i + j) % 5 === 0 ? 0.85 : 1}"/>`;
    SV.innerHTML = `<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#01020a"/><stop offset="1" stop-color="#0a0b18"/></linearGradient>
 <radialGradient id="glowG" cx=".62" cy="1.55" r="1"><stop offset=".62" stop-color="#f0a91c" stop-opacity="0"/><stop offset=".655" stop-color="#f0a91c" stop-opacity=".55"/><stop offset=".7" stop-color="#7fa8ff" stop-opacity=".12"/><stop offset=".85" stop-color="#000" stop-opacity="0"/></radialGradient>
 <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22232b"/><stop offset=".08" stop-color="#131419"/><stop offset="1" stop-color="#050507"/></linearGradient>
 <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0d12"/><stop offset="1" stop-color="#000"/></linearGradient>
 <linearGradient id="mon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2b33"/><stop offset="1" stop-color="#16171c"/></linearGradient>
 <clipPath id="win"><path d="M150 60 H1450 L1540 560 H60 Z"/></clipPath></defs>
 <rect width="1600" height="900" fill="url(#floor)"/>
 <g clip-path="url(#win)"><rect width="1600" height="600" fill="url(#sky)"/>${st}
  <rect width="1600" height="600" fill="url(#glowG)"/>
  <circle cx="1000" cy="1500" r="1060" fill="#030306"/>
  <path d="M 120 520 A 1060 1060 0 0 1 1880 520" fill="none" stroke="#ffd68c" stroke-opacity=".55" stroke-width="2" transform="translate(-120,-0)"/>
 </g>
 <path fill="#0b0b10" fill-rule="evenodd" d="M0 0 H1600 V600 H0 Z M150 60 H1450 L1540 560 H60 Z"/>
 <path d="M150 60 H1450 L1540 560 H60 Z" fill="none" stroke="#2c2d36" stroke-width="3"/>
 <path d="M600 60 L560 560 M1000 60 L1040 560" stroke="#0b0b10" stroke-width="22"/>
 <path d="M600 60 L560 560 M1000 60 L1040 560" stroke="#2c2d36" stroke-width="2"/>
 <path d="M0 0 H1600 V22 H0 Z" fill="#14151b"/>
 <g fill="#f0a91c" opacity=".7">${[260, 480, 700, 900, 1120, 1340].map((x) => `<rect x="${x}" y="8" width="40" height="4" rx="2"/>`).join("")}</g>
 <path d="M0 600 H1600 V900 H0 Z" fill="url(#floor)"/>
 <path d="M60 780 Q800 700 1540 780 L1600 900 H0 Z" fill="url(#desk)"/>
 <path d="M60 780 Q800 700 1540 780" fill="none" stroke="#3a3b46" stroke-width="2"/>
 <g><path d="M100 590 L460 590 L480 760 L80 760 Z" fill="url(#mon)"/><path d="M120 604 L440 604 L456 744 L104 744 Z" fill="#060709"/>${cells}</g>
 <g><path d="M1140 590 L1500 590 L1520 760 L1120 760 Z" fill="url(#mon)"/><path d="M1160 604 L1480 604 L1496 744 L1144 744 Z" fill="#060709"/>${dots}</g>
 ${[
   [280, 236, "THE WORKBOOK"],
   [1320, 320, "SYNERA INTELLIGENCE"],
 ]
   .map(
     ([c, w, t]) =>
       `<g><rect x="${c - 8}" y="760" width="16" height="6" fill="#1b1c22"/><rect x="${c - w / 2}" y="766" width="${w}" height="34" rx="6" fill="#101117" stroke="#4a4b58"/><circle cx="${c - w / 2 + 18}" cy="783" r="4" fill="#f0a91c"/><text x="${c + 9}" y="789" text-anchor="middle" font-family="Barlow" font-size="16" letter-spacing="3.4" fill="#d8d9e0" font-weight="600">${t}</text></g>`,
   )
   .join("")}
 <path d="M760 645 H840 L860 740 H740 Z" fill="#14151b"/>
 <g fill="#f0a91c">${[560, 1040].map((x, i) => `<circle cx="${x}" cy="${800}" r="4" opacity=".8"/>`).join("")}</g>
 <g fill="#ffffff" opacity=".55">${[600, 1000].map((x, i) => `<circle cx="${x}" cy="${800}" r="4"/>`).join("")}</g>
 <rect x="730" y="752" width="140" height="58" rx="6" fill="#0d0e13" stroke="#2c2d36"/>
 ${[0, 1, 2].map((j) => `<path d="M746 ${768 + j * 15} l5 5 l9 -9" stroke="#f0a91c" stroke-width="2.5" fill="none"/><rect x="770" y="${766 + j * 15}" width="${80 - j * 16}" height="5" rx="2" fill="#2f3039"/>`).join("")}`;
  }
  const STN = [
    {
      x: 22,
      y: 16,
      n: "01",
      t: "Read",
      title: "Read the market",
      p: "The window is the market. Each round began by reading every screen the game showed.",
      k: "Every screen, every round",
    },
    {
      x: 17.5,
      y: 94,
      n: "02",
      t: "Build",
      title: "Build it in the workbook",
      p: "Every decision became a card in the shared workbook, linked to its effect on profit and score. From Round 4, the workbook fed every number into the plans.",
      k: "Used in all six rounds",
    },
    {
      x: 82.5,
      y: 94,
      n: "03",
      t: "Test",
      title: "Test in Synera Intelligence",
      p: "From Round 4, whole plans were compared in Synera Intelligence, each with its estimated chance of reaching the goal.",
      k: "Used in Rounds 4 to 6",
    },
    {
      x: 50,
      y: 30,
      n: "04",
      t: "Decide",
      title: "Vote together",
      p: "The main screen. All three looked at the options together and voted, one vote each. The tools informed the choice. The team made it.",
      k: "1 vote each, majority wins",
    },
    {
      x: 50,
      y: 94,
      n: "05",
      t: "Check",
      title: "Enter and check",
      p: "Each plan was entered from a written list and checked line by line before it was submitted.",
      k: "Every entry checked",
    },
  ];
  $("stations").innerHTML = STN.map(
    (s, i) =>
      `<button type="button" class="st" data-i="${i}" style="left:${s.x}%;top:${s.y}%"><em>${s.n}</em><span>${s.t}</span></button>`,
  ).join("");
  function pickStation(i, fromFlow) {
    const s = STN[i];
    $("stations")
      .querySelectorAll(".st")
      .forEach((b, k) => b.classList.toggle("on", k === i));
    $("chips")
      .querySelectorAll("button")
      .forEach((b, k) => b.classList.toggle("on", k === i));
    $("bcs").textContent = `Mission control, station ${s.n} of 05`;
    $("bct").textContent = s.title;
    $("bcp").textContent = s.p;
    $("bck").textContent = s.k;
  }
  $("stations").addEventListener("click", (e) => {
    const b = e.target.closest(".st");
    if (b) pickStation(+b.dataset.i);
  });
  $("chips").innerHTML = STN.map(
    (s, i) => `<button type="button" data-i="${i}"><em>${s.n}</em>${s.t}</button>`,
  ).join("");
  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) pickStation(+b.dataset.i);
  });
  const PL = [
    ["Plan A", 67.2, "The team's choice"],
    ["Plan B", 65.4, ""],
    ["Plan C", 58.5, ""],
    ["No change", 41.6, ""],
  ];
  $("srows").innerHTML = PL.map(
    (p, i) =>
      `<button type="button" class="row${i === 0 ? " on" : ""}" data-i="${i}"><span>${p[0]}</span><span class="t"><i style="width:${p[1]}%"></i></span><b>${p[1]}%</b></button>`,
  ).join("");
  $("srows").addEventListener("click", (e) => {
    const b = e.target.closest(".row");
    if (!b) return;
    const p = PL[+b.dataset.i];
    $("srows")
      .querySelectorAll(".row")
      .forEach((x) => x.classList.toggle("on", x === b));
    $("sbig").textContent = p[1] + "%";
    $("snm").textContent = p[0] + (p[2] ? ". " + p[2] : "");
  });
  const scene = $("scene");
  function sceneSize() {
    scene.style.fontSize = Math.max(6, scene.clientWidth / 80) + "px";
  }
  new ResizeObserver(sceneSize).observe(scene);

  /* ---------- 5b Control room: scroll effects and zoom */
  const bridge = $("bridge"),
    zoom = null;
  function secP(el) {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / (el.offsetHeight - VH));
  }
  function scrollFx() {
    const b = secP(bridge),
      e = ease(clamp((b - 0.18) / 0.5));
    scene.style.transform = `scale(${2.4 - 1.4 * e})`;
    scene.style.opacity = clamp((b - 0.1) / 0.16);
    $("bcap").classList.toggle("on", e > 0.9);
    if (zoom) {
      const z = secP(zoom);
      $("zt").style.transform = `scale(${1 + z ** 3 * 46})`;
      $("zf").style.opacity = Math.sin(Math.PI * clamp((z - 0.5) / 0.42));
      $("zw").style.opacity = clamp((z - 0.86) / 0.12);
    }
  }

  /* ---------- 5c Control room: warp-speed entry */
  const wc = $("warp"),
    wx = wc.getContext("2d");
  let WW = 0,
    WH = 0;
  const WS = [];
  {
    const r = rnd(5);
    for (let i = 0; i < 320; i++) WS.push({ a: r() * 6.283, d: r(), s: 0.4 + r() * 0.9 });
  }
  function warpLayout() {
    const d = Math.min(devicePixelRatio || 1, 2);
    WW = wc.clientWidth;
    WH = wc.clientHeight;
    wc.width = WW * d;
    wc.height = WH * d;
    wx.setTransform(d, 0, 0, d, 0, 0);
  }
  function warpDraw(t) {
    const b = secP(bridge),
      w = clamp(1 - b / 0.3),
      fade = clamp(b / 0.05);
    wx.clearRect(0, 0, WW, WH);
    if (w <= 0) return;
    const cxw = WW / 2,
      cyw = WH / 2,
      M = Math.hypot(WW, WH) / 2;
    wx.globalCompositeOperation = "lighter";
    for (const s of WS) {
      const sp = red ? 0 : (t / 1000) * s.s * 0.35;
      const d = (s.d + sp) % 1,
        r1 = d * d * M,
        len = (8 + w * w * M * 0.5) * d;
      const x1 = cxw + Math.cos(s.a) * r1,
        y1 = cyw + Math.sin(s.a) * r1,
        x2 = cxw + Math.cos(s.a) * (r1 + len),
        y2 = cyw + Math.sin(s.a) * (r1 + len);
      wx.globalAlpha = Math.min(1, d * 1.6) * w * Math.max(fade, 0.35);
      wx.strokeStyle = s.s > 1.1 ? "#f0a91c" : "#dfe8ff";
      wx.lineWidth = 0.6 + d * 1.6;
      wx.beginPath();
      wx.moveTo(x1, y1);
      wx.lineTo(x2, y2);
      wx.stroke();
    }
    wx.globalCompositeOperation = "source-over";
    wx.globalAlpha = 1;
  }

  /* ========== 6  Loader */
  // The launch dial: an orbit, 60 ticks, six arcs (one per round) and the months.
  function buildDial() {
    const cx = 100,
      pt = (r, a) => [
        cx + r * Math.cos((a * Math.PI) / 180),
        cx + r * Math.sin((a * Math.PI) / 180),
      ],
      arc = (r, a0, a1) => {
        const [x0, y0] = pt(r, a0),
          [x1, y1] = pt(r, a1);
        return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
      };
    let ticks = "",
      track = "",
      segs = "",
      labels = "";
    for (let i = 0; i < 60; i++) {
      const a = -90 + i * 6,
        [x1, y1] = pt(86, a),
        [x2, y2] = pt(i % 5 ? 90 : 92, a);
      ticks += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`;
    }
    ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"].forEach((m, i) => {
      const a0 = -90 + i * 60 + 3,
        a1 = -90 + (i + 1) * 60 - 3,
        d = arc(76, a0, a1),
        [lx, ly] = pt(106, (a0 + a1) / 2);
      track += `<path d="${d}"/>`;
      segs += `<path class="sg" d="${d}" pathLength="100"/>`;
      labels += `<text class="ml" x="${lx.toFixed(1)}" y="${(ly + 2.5).toFixed(1)}" text-anchor="middle">${m}</text>`;
    });
    $("ldial").innerHTML =
      '<defs><linearGradient id="lgr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fb4ff"/><stop offset="1" stop-color="#f0a91c"/></linearGradient></defs>' +
      '<g class="spin2"><circle cx="100" cy="100" r="97" class="orb"/><circle cx="100" cy="3" r="2.2" class="sat"/></g>' +
      `<g class="tk">${ticks}</g><g class="trk">${track}</g><g class="seg">${segs}</g><g class="mls">${labels}</g>`;
  }

  function loader() {
    const L = $("load");
    buildDial();
    if (red) {
      L.classList.add("done");
      return;
    }
    const c = $("lcv"),
      g = c.getContext("2d"),
      d = Math.min(devicePixelRatio || 1, 2);
    let w = 0,
      h = 0;
    const size = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * d;
      c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const st = [];
    for (let i = 0; i < 460; i++)
      st.push({
        a: Math.random() * 6.283,
        r: Math.random(),
        s: 0.35 + Math.random() * 0.9,
        c: Math.random() < 0.18,
      });
    // The ring is the six rounds: each arc lights up as loading passes its month.
    const segs = [...L.querySelectorAll(".sg")],
      months = [...L.querySelectorAll(".ml")];
    const msg = [
      [0, "Entering the market"],
      [34, "Six rounds ahead"],
      [67, "84 teams, one ranking"],
      [96, "Launch"],
    ];
    const t0 = performance.now(),
      D = 2400;
    let end = 0;
    (function f(n) {
      const k = Math.max(0, Math.min(1, (n - t0) / D)),
        v = Math.round((1 - Math.pow(1 - k, 2.2)) * 100);
      $("lc").textContent = v;
      segs.forEach((sg, i) => {
        const f = clamp((v / 100) * 6 - i);
        sg.style.strokeDashoffset = (100 * (1 - f)).toFixed(1);
        months[i].classList.toggle("on", f >= 1);
      });
      const m = msg.filter((x) => v >= x[0]).pop()[1];
      if ($("lst").textContent !== m) $("lst").textContent = m;
      const sp = end ? 0.06 : 0.0015 + 0.028 * k * k,
        M = Math.hypot(w, h) / 2;
      g.globalCompositeOperation = "source-over";
      g.fillStyle = end ? "rgba(4,5,11,.2)" : "rgba(4,5,11,.38)";
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (const s of st) {
        const r0 = s.r;
        s.r += sp * s.s * (0.25 + s.r);
        if (s.r > 1) {
          s.r = 0.02 + Math.random() * 0.05;
          s.a = Math.random() * 6.283;
          continue;
        }
        const a = Math.cos(s.a),
          b = Math.sin(s.a),
          r1 = r0 * r0 * M,
          r2 = s.r * s.r * M + 1.5;
        g.globalAlpha = Math.min(1, s.r * 2.2);
        g.strokeStyle = s.c ? "#f0a91c" : s.s > 1 ? "#ffffff" : "#a9c3ff";
        g.lineWidth = 0.6 + s.r * 2.2;
        g.beginPath();
        g.moveTo(w / 2 + a * r1, h / 2 + b * r1);
        g.lineTo(w / 2 + a * r2, h / 2 + b * r2);
        g.stroke();
      }
      g.globalAlpha = 1;
      if (k >= 1 && !end) {
        end = n;
        const fl = $("lflash");
        fl.style.transition = "none";
        fl.style.opacity = 1;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            fl.style.transition = "opacity .9s";
            fl.style.opacity = 0;
          }),
        );
        L.classList.add("done");
      }
      if (k < 1 || n - end < 1000) requestAnimationFrame(f);
    })(t0);
  }

  /* ========== 7  Results charts (profit, monthly score, place in the market) */
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    PF = [-7330, -10070, 15791, 55302, 75213, 69199],
    SC = [null, 0, 0.717, 2.82, 2.785, 2.207],
    K = [null, 8, 8, 2, 1, 1],
    KM = [null, 8, 3, 1, 1, 1];
  const eur = (n) => (n < 0 ? "−€" : "€") + Math.abs(n).toLocaleString("en-GB");
  function profit() {
    const mx = 80000,
      mn = -15000,
      sp = mx - mn,
      z = (-mn / sp) * 100;
    return `<div class="bars">${M.map((m, i) => {
      const v = PF[i];
      if (v == null)
        return `<div class="bar na"><span>${m}</span><div class="tk"><u style="left:${z}%"></u></div><b>To come</b></div>`;
      const w = (Math.abs(v) / sp) * 100,
        l = v < 0 ? z - w : z;
      return `<div class="bar"><span>${m}</span><div class="tk"><u style="left:${z}%"></u><i class="${v < 0 ? "neg" : v === 75213 ? "top" : ""}" style="left:${l}%;width:${w}%"></i></div><b>${eur(v)}</b></div>`;
    }).join("")}</div>`;
  }
  function score() {
    return `<div class="bars">${M.map((m, i) => {
      const v = SC[i];
      if (i === 0)
        return `<div class="bar na"><span>${m}</span><div class="tk"></div><b>Not scored</b></div>`;
      if (v == null)
        return `<div class="bar na"><span>${m}</span><div class="tk"></div><b>To come</b></div>`;
      return `<div class="bar"><span>${m}</span><div class="tk"><i class="${v === 2.82 ? "top" : ""}" style="left:0;width:${(v / 3) * 100}%"></i></div><b>${v.toFixed(3)}</b></div>`;
    }).join("")}</div>`;
  }
  function rank() {
    const W2 = 640,
      H2 = 336,
      l = 56,
      r = 24,
      t = 58,
      b = 42,
      x = (i) => l + ((i - 1) * (W2 - l - r)) / 4,
      y = (k) => t + ((k - 1) * (H2 - t - b)) / 9,
      pts = [1, 2, 3, 4, 5].map((i) => [x(i), y(K[i])]),
      pm = [1, 2, 3, 4, 5].map((i) => [x(i), y(KM[i])]);
    const ord = (n) => n + (["st", "nd", "rd"][n - 1] || "th");
    const grid = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      .map(
        (k) =>
          `<line x1="${l}" x2="${W2 - r}" y1="${y(k)}" y2="${y(k)}" stroke="#22222a"/><text x="${l - 14}" y="${y(k) + 4}" text-anchor="end" font-size="12" fill="#8d8d98" font-family="Barlow">${k}</text>`,
      )
      .join("");
    const lab = ["FEB", "MAR", "APR", "MAY", "JUN"]
      .map(
        (m, j) =>
          `<text x="${x(j + 1)}" y="${H2 - 12}" text-anchor="middle" font-size="12" fill="#8d8d98" font-family="Barlow" letter-spacing="1.5">${m}</text>`,
      )
      .join("");
    const mdots = pm
      .map(
        (p, j) =>
          `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#0b0d16" stroke="#8fb4ff" stroke-width="2"/>${KM[j + 1] !== K[j + 1] ? `<text x="${p[0] + (j === 2 ? -12 : 14)}" y="${p[1] + (j === 2 ? -12 : 5)}" text-anchor="${j === 2 ? "end" : "start"}" font-size="13" font-weight="700" fill="#8fb4ff" font-family="Barlow">${ord(KM[j + 1])} in ${["Feb", "March", "April", "May", "June"][j]}</text>` : ""}`,
      )
      .join("");
    const dots = pts
      .map(
        (p, j) =>
          `<circle cx="${p[0]}" cy="${p[1]}" r="${j >= 3 ? 8 : 6}" fill="${j >= 3 ? "#f0a91c" : "#fff"}"/><text x="${j === 2 ? p[0] + 14 : p[0]}" y="${j === 2 ? p[1] + 18 : p[1] - 14}" text-anchor="${j === 2 ? "start" : "middle"}" font-size="15" font-weight="700" fill="#fff" font-family="Barlow">${ord(K[j + 1])}</text>`,
      )
      .join("");
    const key = `<g font-family="Barlow" font-size="12" fill="#c9c9d1"><line x1="${l}" x2="${l + 26}" y1="12" y2="12" stroke="#fff" stroke-width="2.5"/><text x="${l + 34}" y="16">Cumulative score</text><line x1="${l + 160}" x2="${l + 186}" y1="12" y2="12" stroke="#8fb4ff" stroke-width="2" stroke-dasharray="5 4"/><text x="${l + 194}" y="16">Monthly score</text></g>`;
    return `<svg id="rank" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Place in the market of ten. Cumulative score: 8th after February and March, 2nd after April, 1st after May and June. Monthly score: 8th in February, 3rd in March, 1st in April, May and June">${grid}${lab}${key}<polyline points="${pm.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#8fb4ff" stroke-width="2" stroke-dasharray="5 4" opacity=".85"/>${mdots}<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#fff" stroke-width="2.5"/>${dots}</svg>`;
  }
  const CH = {
    profit: [
      "Profit before tax, by month",
      "Two loss months while setting up, then profit every month from March.",
      profit,
    ],
    score: [
      "Business result, by month",
      "The game multiplies five scores (profit, staff, clients, growth, and debt). A month with a loss scores zero.",
      score,
    ],
    rank: [
      "Place in the market of ten",
      "Two views of the same months. In March Synera came 3rd for the month, but the cumulative score, which averages every month from February and decides the final ranking, still had it 8th because of February\u2019s loss. It led on both from May and finished 1st with a cumulative score of 1.761.",
      rank,
    ],
  };
  function showC(c) {
    document
      .querySelectorAll(".seg button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === c));
    $("cTitle").textContent = CH[c][0];
    $("cSub").textContent = CH[c][1];
    $("cBody").innerHTML = CH[c][2]();
  }
  document
    .querySelectorAll(".seg button")
    .forEach((b) => b.addEventListener("click", () => showC(b.dataset.c)));
  showC("profit");
  new IntersectionObserver(
    (es, o) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          o.disconnect();
          const bars = [...$("cBody").querySelectorAll(".tk i")];
          const ws = bars.map((b) => [b.style.left, b.style.width]);
          bars.forEach((b) => {
            b.style.width = "0%";
          });
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              bars.forEach((b, k) => {
                b.style.width = ws[k][1];
              }),
            ),
          );
        }
      }),
    { threshold: 0.3 },
  ).observe($("cBody"));

  pickStation(3);

  /* ---------- 7b Lessons */
  const L = [
    [
      "A setback is information",
      "February's forecast was too hopeful, and far fewer clients came. The comeback began when every forecast started from real results.",
    ],
    [
      "A loss wipes out the month",
      "Five scores are multiplied, so one loss scores the month zero and drags the cumulative score to the very end.",
    ],
    [
      "Capacity is revenue",
      "In March, clients were turned away because the agency was full. Growing in April turned that lost demand into the first month at the top.",
    ],
    [
      "Build the base before the big decisions",
      "The workbook held every number from Round 1. When whole plans had to be compared in Round 4, the data was already there, so Synera Intelligence could be built on top of it in time.",
    ],
  ];
  $("les").innerHTML = L.map(
    (l, i) =>
      `<details${i === 0 ? " open" : ""}><summary><em>0${i + 1}</em><b>${l[0]}</b><i aria-hidden="true">+</i></summary><p>${l[1]}</p></details>`,
  ).join("");

  /* ---------- 7c Cursor light, particle push, reveal on scroll, count-ups */
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const ptr = { x: -9999, y: -9999, on: false };
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.on = true;
      if (fine && !red) {
        const gw = $("glow");
        gw.style.opacity = 1;
        gw.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      }
      const c = e.target.closest && e.target.closest(".lit2");
      if (c) {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      }
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    ptr.on = false;
    $("glow").style.opacity = 0;
  });
  document
    .querySelectorAll(
      ".band h2,.band .lead,.band .eb,.chart,.seg,.team,.lessons details,.brief,.eng3,.shared,.sk4 div,.tl,.tlx",
    )
    .forEach((el) => el.classList.add("rv"));
  document.querySelectorAll(".chart").forEach((el) => el.classList.add("lit2"));
  document.querySelectorAll(".band h2").forEach((el) => {
    el.classList.add("sp");
    el.innerHTML = el.textContent
      .split(" ")
      .map(
        (w, i) => `<span class="w"><span style="transition-delay:${i * 70}ms">${w}</span></span>`,
      )
      .join(" ");
  });
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  document.querySelectorAll(".rv").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    io.observe(el);
  });
  function countUp(el) {
    const to = +el.dataset.count,
      suf = el.dataset.suf || "";
    if (red) {
      el.textContent = to + suf;
      return;
    }
    const from = el.dataset.from != null ? +el.dataset.from : to < 10 ? 84 : 0,
      t0 = performance.now();
    (function f(n) {
      const k = clamp((n - t0) / 1400),
        v = Math.round(from + (to - from) * ease(k));
      el.textContent = v + (k >= 1 ? suf : "");
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  const heroCounts = () => document.querySelectorAll(".pn.hero [data-count]").forEach(countUp);

  /* ========== 8  Final ranking: 84 teams in orbit, Synera spiralling in to 7th */
  const fc = $("fc"),
    fx = fc.getContext("2d"),
    fin = $("final");
  let FW = 0,
    FH = 0,
    NEB = null,
    OX = 0,
    OY = 0,
    R0 = 0,
    R1 = 0,
    SM = false;
  const TEAMS = [],
    SPK = [],
    TRAIL = [];
  {
    const r = rnd(84);
    for (let k = 1; k <= 84; k++) {
      if (k === 7) continue;
      TEAMS.push({ rank: k, a: r() * 6.283, ph: r() * 6.28, sz: 0.8 + r() * 0.5 });
    }
  }
  function finLayout() {
    const d = Math.min(devicePixelRatio || 1, 2);
    FW = fc.clientWidth;
    FH = fc.clientHeight;
    fc.width = FW * d;
    fc.height = FH * d;
    fx.setTransform(d, 0, 0, d, 0, 0);
    SM = FW < 860;
    OX = SM ? FW / 2 : FW * 0.64;
    OY = SM ? FH * 0.63 : FH * 0.52;
    R1 = SM ? Math.min(FW * 0.47, FH * 0.34) : Math.min(FW * 0.34, FH * 0.44);
    R0 = R1 * 0.12;
    NEB = document.createElement("canvas");
    NEB.width = Math.max(1, Math.round(FW / 2));
    NEB.height = Math.max(1, Math.round(FH / 2));
    const n = NEB.getContext("2d"),
      W2 = NEB.width,
      H2 = NEB.height;
    n.fillStyle = "#04050b";
    n.fillRect(0, 0, W2, H2);
    const blob = (x, y, rr, c) => {
      const g = n.createRadialGradient(x * W2, y * H2, 0, x * W2, y * H2, rr * Math.max(W2, H2));
      g.addColorStop(0, c);
      g.addColorStop(1, "rgba(4,5,11,0)");
      n.fillStyle = g;
      n.fillRect(0, 0, W2, H2);
    };
    blob(OX / FW - 0.22, OY / FH - 0.1, 0.5, "rgba(96,64,210,.30)");
    blob(OX / FW + 0.2, OY / FH + 0.15, 0.45, "rgba(36,112,214,.26)");
    blob(OX / FW, OY / FH, 0.22, "rgba(240,169,28,.16)");
    blob(0.1, 0.95, 0.35, "rgba(170,60,150,.16)");
    const r = rnd(9);
    for (let i = 0; i < 300; i++) {
      n.globalAlpha = 0.2 + r() * 0.6;
      n.fillStyle = r() < 0.2 ? "#bcd0ff" : "#fff";
      const s = r() < 0.08 ? 1.4 : 0.7;
      n.fillRect(r() * W2, r() * H2, s, s);
    }
    n.globalAlpha = 1;
  }
  const rOf = (k) => R0 + ((k - 1) / 83) * (R1 - R0);
  let boomT = 0,
    lastPhase = -1,
    lastN = 84,
    msT = 0,
    msLvl = 0,
    usX = 0,
    usY = 0,
    usA = -1.2;
  const MS = [
    [42, "Top half"],
    [21, "Top quarter"],
    [10, "Global top 10"],
  ];
  function rings(x, y, t0, t, n, col, maxR) {
    for (let k = 0; k < n; k++) {
      const q = (t - t0 - k * 160) / 1200;
      if (q > 0 && q < 1) {
        fx.globalAlpha = (1 - q) * 0.75;
        fx.strokeStyle = col;
        fx.lineWidth = 2.5 - k * 0.5;
        fx.beginPath();
        fx.arc(x, y, 6 + q * maxR, 0, 6.283);
        fx.stroke();
      }
    }
  }
  function finDraw(t) {
    const p = secP(fin),
      cl = clamp((p - 0.08) / 0.64),
      fl = p >= 0.72;
    const nF = fl ? 7 : 84 - 77 * ease(cl),
      n = fl ? 7 : Math.max(7, Math.round(nF));
    if (!NEB) return;
    fx.globalAlpha = 1;
    fx.globalCompositeOperation = "source-over";
    fx.drawImage(NEB, 0, 0, FW, FH);
    const tt = red ? 0 : t;
    // the core: the destination, brighter as Synera gets closer
    const glow = 0.25 + 0.75 * cl + (boomT ? 0.5 : 0);
    fx.globalCompositeOperation = "lighter";
    let g = fx.createRadialGradient(OX, OY, 0, OX, OY, R0 * 3.2);
    g.addColorStop(0, `rgba(255,226,160,${(0.9 * glow).toFixed(2)})`);
    g.addColorStop(0.35, `rgba(240,169,28,${(0.45 * glow).toFixed(2)})`);
    g.addColorStop(1, "rgba(240,169,28,0)");
    fx.fillStyle = g;
    fx.beginPath();
    fx.arc(OX, OY, R0 * 3.2, 0, 6.283);
    fx.fill();
    // orbit guides
    fx.globalCompositeOperation = "source-over";
    for (let k = 1; k <= 84; k += 6) {
      fx.globalAlpha = 0.07;
      fx.strokeStyle = "#9fb4e8";
      fx.lineWidth = 1;
      fx.beginPath();
      fx.ellipse(OX, OY, rOf(k), rOf(k) * 0.92, 0, 0, 6.283);
      fx.stroke();
    }
    // gates
    const fs = SM ? 9 : 10.5;
    fx.font = `600 ${fs}px Barlow, Arial`;
    fx.textAlign = "center";
    const GA = [-1.5708, -0.7854, -2.3562];
    MS.forEach((m, mi) => {
      const gr = rOf(m[0] + 0.5),
        past = nF <= m[0] + 0.5;
      fx.globalAlpha = past ? 0.85 : 0.4;
      fx.strokeStyle = past ? "#f0a91c" : "#8fb4ff";
      fx.lineWidth = past ? 1.6 : 1;
      fx.setLineDash([5, 7]);
      fx.beginPath();
      fx.ellipse(OX, OY, gr, gr * 0.92, 0, 0, 6.283);
      fx.stroke();
      fx.setLineDash([]);
      const a = GA[mi],
        lx = OX + Math.cos(a) * (gr + 8),
        ly = OY + Math.sin(a) * (gr * 0.92 + 8);
      fx.textAlign = mi === 0 ? "center" : mi === 1 ? "left" : "right";
      fx.fillStyle = past ? "#f0a91c" : "#c3d0f2";
      fx.globalAlpha = past ? 1 : 0.75;
      fx.fillText(m[1].toUpperCase(), lx, ly - 2);
    });
    fx.textAlign = "center";
    // rival teams, orbiting
    for (const tm of TEAMS) {
      const rr = rOf(tm.rank),
        w = 0.00006 * (1 + 40 / (tm.rank + 6)),
        a = tm.a + tt * w,
        x = OX + Math.cos(a) * rr,
        y = OY + Math.sin(a) * rr * 0.92,
        ahead = tm.rank < nF;
      fx.globalAlpha = ahead ? 0.95 : 0.3;
      fx.fillStyle = ahead ? (tm.rank <= 10 ? "#ffffff" : "#b8c8f0") : "#5d6580";
      fx.beginPath();
      fx.arc(x, y, (ahead ? 2.4 : 1.8) * tm.sz * (SM ? 0.85 : 1), 0, 6.283);
      fx.fill();
      if (fl && tm.rank <= 10) {
        fx.globalAlpha = 0.85;
        fx.fillStyle = "#cfdaf7";
        fx.fillText(tm.rank, x, y - 7);
      }
      if (n < lastN && tm.rank < lastN && tm.rank >= n && !red)
        for (let i = 0; i < 8; i++) {
          const b = Math.random() * 6.283,
            v = 0.5 + Math.random() * 1.8;
          SPK.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, l: 0.7, c: 0 });
        }
    }
    // Synera: a gold comet spiralling inwards
    usA += red ? 0 : 0.004 + (1 - nF / 84) * 0.006;
    const ur = rOf(nF);
    usX = OX + Math.cos(usA) * ur;
    usY = OY + Math.sin(usA) * ur * 0.92;
    TRAIL.push([usX, usY]);
    if (TRAIL.length > 60) TRAIL.shift();
    fx.globalCompositeOperation = "lighter";
    for (let i = 1; i < TRAIL.length; i++) {
      const k = i / TRAIL.length;
      fx.globalAlpha = k * 0.6;
      fx.strokeStyle = "#f0a91c";
      fx.lineWidth = 0.6 + k * 4;
      fx.beginPath();
      fx.moveTo(TRAIL[i - 1][0], TRAIL[i - 1][1]);
      fx.lineTo(TRAIL[i][0], TRAIL[i][1]);
      fx.stroke();
    }
    g = fx.createRadialGradient(usX, usY, 0, usX, usY, 26);
    g.addColorStop(0, "rgba(255,214,140,.9)");
    g.addColorStop(1, "rgba(240,169,28,0)");
    fx.globalAlpha = 1;
    fx.fillStyle = g;
    fx.beginPath();
    fx.arc(usX, usY, 26, 0, 6.283);
    fx.fill();
    fx.globalCompositeOperation = "source-over";
    fx.fillStyle = "#fff3d6";
    fx.beginPath();
    fx.arc(usX, usY, 4.2, 0, 6.283);
    fx.fill();
    fx.fillStyle = "#ffd27a";
    fx.font = `700 ${fs + 2}px Barlow, Arial`;
    fx.textAlign = "left";
    fx.fillText("SYNERA", usX + 12, usY + 4);
    // milestones and the landing
    if (!red) {
      if (msT)
        rings(usX, usY, msT, t, msLvl, "#f0a91c", Math.max(FW, FH) * (msLvl === 3 ? 0.28 : 0.16));
      if (boomT) rings(usX, usY, boomT, t, 4, "#ffd27a", Math.max(FW, FH) * 0.6);
    }
    if (n < lastN) {
      for (let k = 0; k < MS.length; k++) {
        const m = MS[k];
        if (lastN > m[0] && n <= m[0]) {
          msT = t;
          msLvl = k + 1;
          $("fms").innerHTML = `<span>${m[1]}</span>`;
        }
      }
    }
    if (n > lastN) {
      const cur = MS.filter((m) => n <= m[0]).pop();
      $("fms").innerHTML = cur ? `<span>${cur[1]}</span>` : "";
    }
    lastN = n;
    const fnE = $("fn"),
      txt = fl ? "7th" : String(n);
    if (fnE.textContent !== txt) fnE.textContent = txt;
    fnE.classList.toggle("lit", fl);
    $("fl").textContent =
      p < 0.08
        ? "teams from 30 countries"
        : fl
          ? "of 84 teams worldwide"
          : "Synera's place in the world ranking";
    const fkH = fl
      ? '<span class="idt" style="margin:0"><b>Synera</b><span>Alliance Manchester Business School</span></span>'
      : "05 The final ranking";
    if ($("fk").dataset.h !== String(fl)) {
      $("fk").innerHTML = fkH;
      $("fk").dataset.h = String(fl);
    }
    const ph = fl ? 1 : 0;
    if (ph !== lastPhase) {
      lastPhase = ph;
      if (ph === 1) {
        $("fms").innerHTML = "<span>Global top 10</span>";
        if (!red) {
          boomT = t;
          for (let i = 0; i < 300; i++) {
            const a = Math.random() * 6.283,
              v = 1.5 + Math.random() * 8;
            SPK.push({ x: usX, y: usY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: 1 });
          }
        }
      } else boomT = 0;
    }
    if (SPK.length) {
      fx.globalCompositeOperation = "lighter";
      for (let i = SPK.length - 1; i >= 0; i--) {
        const s = SPK[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.97;
        s.vy *= 0.97;
        s.l -= 0.012;
        if (s.l <= 0) {
          SPK.splice(i, 1);
          continue;
        }
        fx.globalAlpha = s.l;
        fx.fillStyle = s.c ? (Math.random() < 0.7 ? "#f0a91c" : "#fff") : "#bcd0ff";
        fx.fillRect(s.x, s.y, 2.2, 2.2);
      }
      fx.globalCompositeOperation = "source-over";
    }
    fx.globalAlpha = 1;
    $("fflash").style.opacity = boomT ? Math.max(0, 1 - (t - boomT) / 900) : 0;
    $("fprog").firstChild.style.width = cl * 100 + "%";
    $("fnote").classList.toggle("on", p > 0.8);
  }

  /* ========== 9  The team workbook (lightbox, decision card) */
  const VER = [
    [
      "V1",
      "January",
      "The record",
      "Every set-up decision in one place, with who entered it and who checked it.",
      "19",
      "decisions",
    ],
    [
      "V2",
      "February",
      "Linked to the score",
      "Each option shows its likely effect on profit and score before the team commits.",
      "5",
      "scores tracked",
    ],
    [
      "V3",
      "March",
      "Decision cards",
      "Every choice became a card, linked to the rest, with each team member's pick and the outcome logged afterwards.",
      "108",
      "decisions",
    ],
    [
      "V4",
      "April",
      "A new role",
      "Redesigned to work alongside Synera Intelligence. The workbook becomes the single source of data, records and finance, and one vote fills every card with the chosen plan.",
      "82,839",
      "formulas",
    ],
    [
      "V5",
      "May",
      "The record keeper",
      "Results, finance, the vote and the meeting log kept in one place, ready for each new plan.",
      "96,546",
      "formulas",
    ],
    [
      "V6",
      "June",
      "The full record",
      "Every round kept in one file, so the whole journey can be reviewed.",
      "6",
      "rounds in one file",
    ],
  ];
  $("tl").insertAdjacentHTML(
    "beforeend",
    VER.map(
      (v, i) =>
        `<button type="button" data-i="${i}"><b>${v[0]}</b><span>${v[1].slice(0, 3)}</span></button>`,
    ).join(""),
  );
  function showV(i) {
    const v = VER[i];
    $("tl")
      .querySelectorAll("button")
      .forEach((b, k) => {
        b.classList.toggle("on", k === i);
        b.classList.toggle("done", k < i);
      });
    $("tlf").style.width = (i / 5) * 84 + "%";
    $("tlt").textContent = `${v[0]} in ${v[1]}, ${v[2].toLowerCase()}`;
    $("tlp").textContent = v[3];
    $("tle").innerHTML = `${v[4]}<small>${v[5]}</small>`;
  }
  $("tl").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) showV(+b.dataset.i);
  });
  showV(5);

  /* lightbox, for any screenshot */
  let lbBack = null;
  const openLB = (src) => {
    const f = document.querySelector(`[data-full="${src}"] img`);
    $("lbi").alt = f && f.alt ? f.alt : "Screenshot, full size";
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
  document.addEventListener("keydown", (e) => {
    const f = e.target.closest && e.target.closest("figure[data-full]");
    if (f && e.key === "Enter") openLB(f.dataset.full);
  });
  $("lbx").addEventListener("click", closeLB);
  $("lb").addEventListener("click", (e) => {
    if (e.target.id === "lb") closeLB();
  });

  /* decision card */
  const OPT = ["A", "B", "C"],
    pick = ["B", "B", "C"];
  $("seats").innerHTML = ["Member 1", "Member 2", "Member 3"]
    .map(
      (c, i) =>
        `<div class="seat"><span>${c}</span><div>${OPT.map((o) => `<button type="button" data-s="${i}" data-o="${o}" aria-label="Supplier ${o}">${o}</button>`).join("")}</div></div>`,
    )
    .join("");
  function verdict() {
    $("seats")
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("on", pick[+b.dataset.s] === b.dataset.o));
    const n = new Set(pick).size,
      v = $("verdict");
    v.className = "verdict " + (n === 1 ? "u" : n === 2 ? "m" : "d");
    v.querySelector("b").textContent = n === 1 ? "Unanimous" : n === 2 ? "Majority" : "Discuss";
    v.querySelector("span").textContent =
      n === 1
        ? "All three agree. The card is settled."
        : n === 2
          ? "Two agree. The odd pick is flagged for the meeting."
          : "No two picks match. The team talks it through and settles it together.";
  }
  $("seats").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    pick[+b.dataset.s] = b.dataset.o;
    verdict();
  });
  verdict();

  /* ========== 10 Synera Intelligence (versions by round, stress test) */
  const EN = [
    [
      "April",
      "Version 1",
      "The first version, built on February and March.",
      [
        ["Goal", "1st in the market"],
        ["Chose", "Plan B, 89%"],
        ["Result", "1st of 10"],
      ],
    ],
    [
      "May",
      "Version 2",
      "Rebuilt on what April revealed.",
      [
        ["Goal", "1st in the market"],
        ["Chose", "Plan E, 89.8%"],
        ["Result", "1st, and 1st overall"],
      ],
    ],
    [
      "June",
      "Version 3",
      "Learned from May, then aimed higher.",
      [
        ["Goal", "A global top three"],
        ["Chose", "Plan A, 67.2%"],
        ["Result", "7th of 84 worldwide"],
      ],
    ],
  ];
  $("eng3").innerHTML = EN.map(
    (e, i) =>
      `<button type="button" data-i="${i}" aria-pressed="false"><small>${e[0]}</small><b>${e[1]}</b><span>${e[2]}</span><dl>${e[3].map((d) => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join("")}</dl></button>`,
  ).join("");
  const showE = (i) =>
    $("eng3")
      .querySelectorAll("button")
      .forEach((b, k) => {
        b.classList.toggle("on", k === i);
        b.setAttribute("aria-pressed", k === i);
      });
  $("eng3").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) showE(+b.dataset.i);
  });
  showE(2);

  const RD = [
    {
      r: "April",
      q: "Chance of finishing 1st in the market",
      e: "Synera Intelligence, version 1",
      team: 1,
      pl: [
        ["Plan A", "", 78],
        ["Plan B", "", 89],
        ["Plan C", "", 87],
        ["No change", "Repeat March", 0],
      ],
      res: [
        "1st of 10 in April",
        "The team voted for Plan B",
        "April ranked 1st of 10, and Synera rose from 8th to 2nd overall.",
      ],
    },
    {
      r: "May",
      q: "Chance of finishing 1st in the market",
      e: "Synera Intelligence, version 2",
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
        "A plan of the team's own, with a chance close to the best. May ranked 1st again, and Synera took the lead in its market.",
      ],
    },
    {
      r: "June",
      q: "Chance of a global top three",
      e: "Synera Intelligence, version 3",
      team: 0,
      pl: [
        ["Plan A", "", 67.2],
        ["Plan B", "", 65.4],
        ["Plan C", "", 58.5],
        ["No change", "Repeat May", 41.6],
      ],
      res: [
        "7th of 84 worldwide in June",
        "The team voted for Plan A",
        "The plan that held up best in the stress tests. Synera finished 7th of 84 teams, in the global top ten.",
      ],
    },
  ];
  let ri2 = 0,
    pi = 0,
    running = false;
  const seen = new Set();
  $("rtab").innerHTML = RD.map(
    (d, i) => `<button type="button" data-i="${i}">${d.r}</button>`,
  ).join("");
  function drawPL() {
    const d = RD[ri2];
    $("pl").innerHTML = d.pl
      .map((p, i) => {
        const k = ri2 + ":" + i;
        return `<button type="button" data-i="${i}" class="${i === pi ? "on" : ""}${$("out").classList.contains("on") && i === d.team ? " team" : ""}"><b>${p[0]}</b>${p[1] ? `<small>${p[1]}</small>` : ""}<i class="${seen.has(k) ? "v" : ""}">${seen.has(k) ? p[2] + "%" : "?"}</i></button>`;
      })
      .join("");
  }
  function showR2(i) {
    ri2 = i;
    pi = 0;
    $("rtab")
      .querySelectorAll("button")
      .forEach((b, k) => b.classList.toggle("on", k === i));
    $("q2").textContent = RD[i].q;
    $("eng").textContent = RD[i].e;
    $("out").classList.remove("on");
    $("rev").style.display = "";
    $("pct").textContent = "0%";
    $("pcs").textContent = "Pick a plan, then show";
    drawPL();
    fieldClear();
  }
  $("rtab").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && !running) showR2(+b.dataset.i);
  });
  $("pl").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || running) return;
    pi = +b.dataset.i;
    drawPL();
    $("pct").textContent = "0%";
    $("pcs").textContent = "Ready";
    fieldClear();
  });
  const fc2 = $("field"),
    fg = fc2.getContext("2d");
  let F2W = 0,
    F2H = 0;
  function fieldSize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    F2W = fc2.clientWidth;
    F2H = fc2.clientHeight;
    fc2.width = F2W * d;
    fc2.height = F2H * d;
    fg.setTransform(d, 0, 0, d, 0, 0);
  }
  function gauge(v, col) {
    fieldSize();
    fg.clearRect(0, 0, F2W, F2H);
    const cx = F2W / 2,
      cy = F2H / 2,
      r = Math.min(F2W, F2H) * 0.38;
    fg.lineCap = "round";
    fg.lineWidth = Math.max(10, r * 0.16);
    fg.strokeStyle = "#1f2029";
    fg.beginPath();
    fg.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5);
    fg.stroke();
    if (v > 0) {
      fg.strokeStyle = col || "#f0a91c";
      fg.beginPath();
      fg.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, v));
      fg.stroke();
    }
  }
  function fieldClear() {
    gauge(0);
  }
  new ResizeObserver(() => {
    if (!running) fieldClear();
  }).observe(fc2);
  $("run").addEventListener("click", () => {
    if (running) return;
    running = true;
    const d = RD[ri2],
      p = d.pl[pi][2] / 100;
    $("pcs").textContent = "Working it out";
    const t0 = performance.now(),
      dur = red ? 0 : 1300;
    const step = (now) => {
      const e = dur ? Math.min(1, (now - t0) / dur) : 1,
        q = 1 - Math.pow(1 - e, 3);
      gauge(p * q);
      $("pct").textContent = Math.round(d.pl[pi][2] * q) + "%";
      if (e < 1) requestAnimationFrame(step);
      else {
        running = false;
        $("pct").textContent = d.pl[pi][2] + "%";
        $("pcs").textContent = `${d.pl[pi][0]}, estimated chance`;
        seen.add(ri2 + ":" + pi);
        drawPL();
      }
    };
    requestAnimationFrame(step);
  });
  $("rev").addEventListener("click", () => {
    const d = RD[ri2];
    d.pl.forEach((_, i) => seen.add(ri2 + ":" + i));
    $("out").classList.add("on");
    $("rev").style.display = "none";
    $("osm").textContent = d.res[0];
    $("oh").textContent = d.res[1];
    $("op").textContent = d.res[2];
    drawPL();
  });
  showR2(2);

  /* stress test: the June plans, one belief changed at a time (figures from Synera Intelligence) */
  const SPN = ["Plan A", "Plan B", "Plan C", "No change"];
  const BEL = [
    ["As expected", [67.2, 65.4, 58.5, 41.5]],
    ["Price matters less", [69.7, 66.1, 59.0, 41.6]],
    ["Price matters more", [61.5, 61.4, 54.5, 40.9]],
    ["Demand dips again", [66.0, 67.7, 62.7, 41.4]],
    ["Demand bounces back", [64.3, 59.4, 51.4, 38.3]],
  ];
  $("bel").innerHTML = BEL.map(
    (b, i) => `<button type="button" data-i="${i}" aria-pressed="false">${b[0]}</button>`,
  ).join("");
  $("sb").innerHTML = SPN.map(
    (n, i) =>
      `<div class="r${i === 0 ? " a" : ""}"><span>${n}</span><div class="t"><i style="width:0"></i></div><b>0%</b></div>`,
  ).join("");
  function showB(i) {
    $("bel")
      .querySelectorAll("button")
      .forEach((b, k) => {
        b.classList.toggle("on", k === i);
        b.setAttribute("aria-pressed", k === i);
      });
    const v = BEL[i][1],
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
    if (b) showB(+b.dataset.i);
  });

  /* ========== 11 Walkthroughs: full-screen player, step by step */
  const TUT = {
    wb: {
      k: "Workbook walkthrough",
      back: "workbook",
      after: "intel",
      done: [
        "Workbook walkthrough complete",
        "That is how the team worked through Rounds 1 to 3, and how it kept a record of every round after that.",
        "Watch the Intelligence walkthrough",
        "#tutorial-intelligence",
      ],
    },
    si: {
      k: "Synera Intelligence walkthrough",
      back: "intel",
      after: "final",
      done: [
        "Intelligence walkthrough complete",
        "That is how the team tested each plan before deciding in Rounds 4 to 6. The final ranking comes next.",
        "Watch the Workbook walkthrough",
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
    $("tendK").textContent = TUT[tSet].k;
    $("tendT").textContent = d[0];
    $("tendP").textContent = d[1];
    $("tendB").innerHTML =
      `<button type="button" class="pri" data-go="next">Continue the journey</button><button type="button" data-go="other">${d[2]}</button><button type="button" class="q" data-go="replay">Replay this walkthrough</button>`;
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
    {
      const nx = st[tI + 1];
      if (nx)
        nx.querySelectorAll("img[data-src]").forEach((im) => {
          const pre = new Image();
          pre.src = im.dataset.src;
        });
    }
    $("tCount").textContent = `Step ${tI + 1} of ${st.length}`;
    $("tprog").style.width = ((tI + 1) / st.length) * 100 + "%";
    $("tdots")
      .querySelectorAll("button")
      .forEach((b, k) => {
        b.classList.toggle("on", k === tI);
        b.classList.toggle("done", k < tI);
      });
    $("tPrev").disabled = tI === 0;
    $("tNext").textContent = tI === st.length - 1 ? "Finish" : "Next";
    tEnd(false);
    $("tbody").scrollTop = 0;
    if (a.querySelector("#field"))
      requestAnimationFrame(() => {
        if (!running) fieldClear();
      });
    if (a.querySelector("#bel")) setTimeout(() => showB(0), red ? 0 : 250);
    if (typeof tRun === "function") {
      if (tPlay) tRun();
      else {
        tStop();
        $("tbar").style.width = "0%";
      }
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
    $("tutK").textContent = TUT[s].k;
    $("tdots").innerHTML = tSteps()
      .map(
        (a, k) => `<button type="button" data-i="${k}"><i></i><span>${a.dataset.t}</span></button>`,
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
  document.querySelectorAll(".kpis [data-count]").forEach((el) =>
    new IntersectionObserver(
      (es, o) => {
        if (es[0].isIntersecting) {
          o.disconnect();
          countUp(el);
        }
      },
      { threshold: 0.6 },
    ).observe(el),
  );

  /* ---------- 11b Holographic film on team cards and record badges */
  document.querySelectorAll(".holo").forEach((el) => {
    const mv = (e) => {
      const r = el.getBoundingClientRect(),
        px = clamp((e.clientX - r.left) / r.width),
        py = clamp((e.clientY - r.top) / r.height);
      el.style.setProperty("--px", px.toFixed(3));
      el.style.setProperty("--py", py.toFixed(3));
      if (!red && e.pointerType === "mouse") {
        el.style.setProperty("--rx", ((0.5 - py) * 10).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((px - 0.5) * 12).toFixed(2) + "deg");
      }
      el.classList.add("on");
    };
    el.addEventListener("pointermove", mv);
    el.addEventListener("pointerdown", mv);
    el.addEventListener("pointerleave", () => {
      el.classList.remove("on");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
    el.addEventListener("pointerup", (e) => {
      if (e.pointerType !== "mouse") setTimeout(() => el.classList.remove("on"), 900);
    });
  });

  /* ---------- 11c Walkthrough demo playback (zoom, highlight, caption, timing) */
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
    "assets/images/synera-intelligence/01-overview.jpg": [
      [1.2, 57, 43, 29, "The guide walks through each step"],
      [48.8, 41.5, 20.5, 11.8, "Every plan, side by side"],
      [49.2, 80, 49.6, 15.2, "Each plan's chance of a global top three"],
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
    "assets/images/synera-intelligence/05-run-june.jpg": [
      [3.2, 42, 37.4, 11, "Every plan on one screen"],
      [3, 70, 94, 8, "Switch between measures"],
      [3, 81, 94, 15, "Each plan's chance of a global top three"],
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
      '<div class="dcap"><em></em><span>The highlights play here</span></div>',
    );
  });
  document
    .querySelectorAll("#tut .ts .tx2")
    .forEach((x) =>
      x.insertAdjacentHTML("afterbegin", '<span class="chap"><i></i><b>Demo playing</b></span>'),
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
    $("tPP").setAttribute("aria-label", on ? "Pause the demo" : "Play the demo");
    document
      .querySelectorAll("#tut .chap b")
      .forEach((b) => (b.textContent = on ? "Demo playing" : "Demo paused"));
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
      hs = HOT[f.dataset.full] || [];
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
        cap.querySelector("em").textContent = `${i + 1} of ${hs.length}`;
        cap.querySelector("span").textContent = h[4];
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
      BEL.forEach((_, i) => tLater(1200 + i * 3000, () => showB(i)));
      return 1200 + BEL.length * 3000 + 1500;
    }
    return 9000;
  }
  const readMs = (a) => {
    const w = (a.querySelector(".tx2") || a).textContent.trim().split(/\s+/).length;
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

  /* ========== 12 Decisions chart, Rounds 1 to 3 (from the round records) */
  {
    const D = [
      ["Round 1", "January", 12, 7, 0],
      ["Round 2", "February", 40, 14, 8],
      ["Round 3", "March", 78, 13, 17],
      ["In all", "Rounds 1 to 3", 130, 34, 25],
    ];
    $("dec").innerHTML = D.map((d, i) => {
      const t = d[2] + d[3] + d[4];
      return `<div class="r${i === 3 ? " tot" : ""}"><span>${d[0]}<small>${d[1]}</small></span><div class="bar">${[
        ["u", d[2]],
        ["m", d[3]],
        ["d", d[4]],
      ]
        .map(
          (x) =>
            `<i class="${x[0]}" data-w="${((x[1] / t) * 100).toFixed(2)}" title="${x[1]}">${x[1] >= 5 ? x[1] : ""}</i>`,
        )
        .join("")}</div><b>${t}</b></div>`;
    }).join("");
    new IntersectionObserver(
      (es, o) => {
        if (es[0].isIntersecting) {
          o.disconnect();
          $("dec")
            .querySelectorAll(".bar i")
            .forEach((b, k) =>
              setTimeout(() => (b.style.width = b.dataset.w + "%"), red ? 0 : k * 90),
            );
        }
      },
      { threshold: 0.3 },
    ).observe($("dec"));
  }

  /* ---------- 12b Workbook versions: cycle on their own until someone taps */
  {
    let auto = true,
      ei = 2,
      tm = 0;
    const cyc = () => {
      if (!auto) return;
      ei = (ei + 1) % 3;
      showE(ei);
      tm = setTimeout(cyc, 3200);
    };
    $("eng3").addEventListener("click", () => {
      auto = false;
      clearTimeout(tm);
    });
    new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting && auto && !red) {
          clearTimeout(tm);
          tm = setTimeout(cyc, 1600);
        } else clearTimeout(tm);
      },
      { threshold: 0.4 },
    ).observe($("eng3"));
  }

  /* ---------- 12c Live demos on the main page screenshots */
  document.querySelectorAll(".shot.live").forEach((f) => {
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
      '<div class="dcap"><em></em><span>The highlights play here</span></div>',
    );
    const zi = dz.firstChild,
      hl = zi.querySelector(".dhl"),
      cur = dz.querySelector(".dcur"),
      cap = f.querySelector(".dcap"),
      hs = HOT[f.dataset.full] || [];
    let i = 0,
      tm = 0,
      on = false;
    const step = () => {
      if (!on || !hs.length) return;
      const h = hs[i % hs.length],
        F = fitZoom(h, red ? 1 : innerWidth < 700 ? 1.4 : 1.2),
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
      setTimeout(() => {
        cur.classList.remove("tap");
        void cur.offsetWidth;
        cur.classList.add("tap");
      }, 1150);
      cap.querySelector("em").textContent = `${(i % hs.length) + 1} of ${hs.length}`;
      cap.querySelector("span").textContent = h[4];
      cap.classList.add("on");
      i++;
      tm = setTimeout(() => {
        if (i % hs.length === 0) {
          zi.style.setProperty("--zs", 1);
          hl.classList.remove("on");
          cap.classList.remove("on");
          tm = setTimeout(step, 2600);
        } else step();
      }, 5200);
    };
    cur.style.left = "88%";
    cur.style.top = "90%";
    new IntersectionObserver(
      (es) => {
        const v = es[0].isIntersecting;
        if (v && !on) {
          on = true;
          tm = setTimeout(step, 700);
        } else if (!v && on) {
          on = false;
          clearTimeout(tm);
        }
      },
      { threshold: 0.45 },
    ).observe(f);
  });

  /* ---------- 12d Page progress bar and active menu item */
  {
    const sp = $("sprog"),
      links = [...document.querySelectorAll("#nav a")],
      secs = links.map((a) => document.querySelector(a.getAttribute("href")));
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      sp.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
      let cur = 0;
      secs.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) cur = i;
      });
      links.forEach((a, i) => a.classList.toggle("on", i === cur));
    };
    addEventListener("scroll", upd, { passive: true });
    upd();
  }

  /* ---------- 12e Flip the record cards */
  document.querySelectorAll(".fc").forEach((b) =>
    b.addEventListener("click", () => {
      const on = !b.classList.contains("flip");
      b.classList.toggle("flip", on);
      b.setAttribute("aria-pressed", on);
    }),
  );

  /* ========== 13 Portrait privacy
   Goal: handle team members' personal images with care, for privacy reasons,
   and make casual copying hard.

   13a What is stored
       No image files. The portraits live in portraits.js as scrambled bytes, and
       nothing in the HTML points to a picture of a face.

   13b When a portrait is drawn
       Only in a real visitor's browser: after a real human input (pointer, touch,
       wheel or key), when the team section is near the screen, and never in an
       automated browser or a known crawler. Until then each frame shows a quiet
       placeholder. Drawn pixels cannot be exported with the usual canvas calls.

   13c After drawing (computers)
       A transparent shield blocks "Save image", drag and long-press. Portraits
       blur when the page is hidden or loses focus, or when a screenshot shortcut
       starts, and come back on the next real pointer move or tap.

   13d Phones and tablets
       Phones take screenshots outside the browser and never tell the page, so
       no website can blur in time. On phones, portraits still blur whenever the
       page is hidden, so the app switcher preview usually shows them blurred.

   Limits: no website can stop a phone's own screenshot or a photo of the screen.
   These measures stop automated collection and casual saving. */
  {
    /* 13a Read the encoded portraits once, then remove them from the page's globals */
    const DATA = window.SYNERA_PORTRAITS || {};
    try {
      delete window.SYNERA_PORTRAITS;
    } catch (_) {
      window.SYNERA_PORTRAITS = undefined;
    }
    const hash = (str) => {
      let x = 2166136261;
      for (const c of new TextEncoder().encode(str)) x = Math.imul(x ^ c, 16777619) >>> 0;
      return x;
    };
    const keystream = (seed) => {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return (t ^ (t >>> 14)) >>> 0;
      };
    };
    const decode = (key) => {
      const raw = atob(DATA[key] || "");
      const out = new Uint8Array(raw.length);
      const next = keystream(hash("synera:" + key));
      for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i) ^ (next() & 255);
      return out;
    };

    /* 13b Draw for real visitors only */
    const ua = navigator.userAgent || "";
    const automated =
      navigator.webdriver === true ||
      /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|selenium|python|curl|wget|scrapy|httpclient/i.test(
        ua,
      );
    const toImage = async (bytes) => {
      const blob = new Blob([bytes], { type: "image/jpeg" });
      if (window.createImageBitmap) {
        try {
          return await createImageBitmap(blob);
        } catch (_) {}
      }
      const url = URL.createObjectURL(blob);
      try {
        return await new Promise((ok, fail) => {
          const im = new Image();
          im.onload = () => ok(im);
          im.onerror = fail;
          im.src = url;
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    const draw = async (cv) => {
      if (cv.dataset.drawn) return;
      cv.dataset.drawn = "1";
      const bytes = decode(cv.dataset.portrait);
      if (!bytes.length) return;
      try {
        const pic = await toImage(bytes);
        const ctx = cv.getContext("2d");
        ctx.drawImage(pic, 0, 0, cv.width, cv.height);
        ctx.getImageData = () => new ImageData(1, 1);
        cv.toDataURL = () => "data:,";
        cv.toBlob = (cb) => cb && cb(null);
        cv.classList.add("on");
      } catch (_) {}
    };
    let human = false;
    let near = false;
    const tryDraw = () => {
      if (human && near && !automated) document.querySelectorAll("canvas.portrait").forEach(draw);
    };
    const INPUTS = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"];
    const onHuman = (e) => {
      if (!e.isTrusted) return;
      human = true;
      INPUTS.forEach((ev) => removeEventListener(ev, onHuman, true));
      tryDraw();
    };
    INPUTS.forEach((ev) => addEventListener(ev, onHuman, { capture: true, passive: true }));
    const team = document.getElementById("team");
    if (team)
      new IntersectionObserver(
        (entries, obs) => {
          if (entries.some((x) => x.isIntersecting)) {
            near = true;
            obs.disconnect();
            tryDraw();
          }
        },
        { rootMargin: "600px 0px" },
      ).observe(team);

    /* 13c Shields, blur on screenshot shortcuts and focus loss, no save menu */
    document.querySelectorAll(".ph").forEach((p) => {
      const s = document.createElement("span");
      s.className = "shield";
      s.setAttribute("aria-hidden", "true");
      p.appendChild(s);
    });
    const root = document.documentElement;
    let hold = 0;
    const guard = () => {
      root.classList.add("guard");
      hold = performance.now() + 900;
    };
    const clear = () => {
      if (performance.now() > hold) root.classList.remove("guard");
    };
    addEventListener(
      "keydown",
      (e) => {
        if (
          e.key === "PrintScreen" ||
          (e.shiftKey && (e.metaKey || e.key === "Meta")) ||
          (e.metaKey && e.key === "Shift")
        )
          guard();
      },
      true,
    );
    addEventListener(
      "keyup",
      (e) => {
        if (e.key === "PrintScreen") {
          guard();
          try {
            navigator.clipboard && navigator.clipboard.writeText("");
          } catch (_) {}
        }
      },
      true,
    );
    addEventListener("blur", guard);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) guard();
    });
    ["pointermove", "pointerdown", "touchstart", "wheel"].forEach((ev) =>
      addEventListener(ev, clear, { passive: true }),
    );
    ["contextmenu", "dragstart", "selectstart", "copy"].forEach((ev) =>
      document.addEventListener(ev, (e) => {
        if (e.target.closest && e.target.closest(".ph")) e.preventDefault();
      }),
    );
  }

  /* ========== 14 Start-up */
  function inView(el) {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }
  function frame(t) {
    if (tOpen) {
      requestAnimationFrame(frame);
      return;
    }
    if (inView(story)) draw(t);
    scrollFx();
    if (inView(bridge)) warpDraw(t);
    if (inView(fin)) finDraw(t);
    requestAnimationFrame(frame);
  }
  function start() {
    layout();
    build();
    sceneSize();
    finLayout();
    warpLayout();
    heroCounts();
    if (red) {
      draw(0);
      scrollFx();
      finDraw(0);
      warpDraw(0);
      addEventListener(
        "scroll",
        () => {
          draw(0);
          scrollFx();
          finDraw(0);
          warpDraw(0);
        },
        { passive: true },
      );
    } else requestAnimationFrame(frame);
  }
  new ResizeObserver(() => {
    if (!P.length) return;
    layout();
    if (red) draw(0);
  }).observe(cv);
  new ResizeObserver(() => {
    finLayout();
    if (red) finDraw(0);
  }).observe(fc);
  new ResizeObserver(() => {
    warpLayout();
    if (red) warpDraw(0);
  }).observe(wc);

  /* ---------- 14b Accessibility touches applied once the page is built */
  {
    document.querySelectorAll("#stage .pn h3").forEach((h) => h.setAttribute("aria-level", "2"));
    document.querySelectorAll("#scr .bd h4").forEach((h) => h.setAttribute("aria-level", "3"));
    // external links say they open a new tab
    document.querySelectorAll('a[target="_blank"]').forEach((a) => {
      if (!a.querySelector(".vh"))
        a.insertAdjacentHTML("beforeend", '<span class="vh"> (opens in a new tab)</span>');
      if (a.hasAttribute("aria-label"))
        a.setAttribute("aria-label", a.getAttribute("aria-label") + " (opens in a new tab)");
    });
    // screenshot figures: the accessible name starts with what the frame shows
    document.querySelectorAll("figure[data-full][aria-label]").forEach((f) => {
      const t = f.querySelector(".bar3 span");
      if (t) f.setAttribute("aria-label", t.textContent.trim() + ". Open full size");
    });
    // flip cards: only the visible face is read out
    document.querySelectorAll(".fc").forEach((b) => {
      b.removeAttribute("aria-label");
      const fr = b.querySelector(".ff"),
        bk = b.querySelector(".fbk");
      const sync = () => {
        const on = b.classList.contains("flip");
        fr.setAttribute("aria-hidden", on);
        bk.setAttribute("aria-hidden", !on);
      };
      sync();
      b.addEventListener("click", () => setTimeout(sync, 0));
    });
    // tutorial captions are announced, gently
    document.querySelectorAll("#tut .dcap").forEach((c) => c.setAttribute("aria-live", "polite"));
    document.querySelectorAll(".shot.live").forEach((f) => {
      const c = f.querySelector(".dcap");
      if (c) c.setAttribute("aria-hidden", "true");
      f.removeAttribute("aria-label");
      f.insertAdjacentHTML("beforeend", '<span class="vh">. Open full size</span>');
    });
    // the menu marks the current section
    const nl = [...document.querySelectorAll("#nav a")];
    new MutationObserver(() =>
      nl.forEach((a) =>
        a.classList.contains("on")
          ? a.setAttribute("aria-current", "true")
          : a.removeAttribute("aria-current"),
      ),
    ).observe($("nav"), { subtree: true, attributes: true, attributeFilter: ["class"] });
    // keep keyboard focus inside an open tutorial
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
  }
  loader();
  route();
  (document.fonts && document.fonts.load
    ? Promise.race([
        document.fonts.load("800 100px Barlow"),
        new Promise((r) => setTimeout(r, 2500)),
      ])
    : Promise.resolve()
  ).then(start);
}
