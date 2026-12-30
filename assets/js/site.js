/*
 * Team Synera at the BOSS 2026 Case Competition
 * site.js: how the page behaves. No libraries, no tracking, no network calls.
 *
 * WHERE THINGS ARE
 *   Page text and figures ......... index.html
 *   Walkthroughs .................. walkthroughs.js
 *   Portraits ..................... portraits.js (never edit by hand)
 *   The two sums in the opening ... section 5, MONEY
 *   The line under each ranking ... section 6, PLACES
 *   Glossary words ................ section 2, GLOSSARY
 *
 * CONTENTS
 *   1  Helpers                       8  Things that move as they arrive
 *   2  Glossary                      9  Timeline
 *   3  Pointer and cursor light     10  Keep the opening on one screen
 *   4  Star figures                 11  Page progress and menu
 *   5  Opening                      12  Drawing loop
 *   6  Ranking                      13  Portrait privacy
 *   7  Impact                       14  Start
 *
 * Everything sits inside one block, so nothing leaks into the global scope.
 * `red` is true when a visitor asks for reduced motion. Each effect then shows its last frame.
 */
{
  /* ========== 1  Helpers */
  const $ = (id) => document.getElementById(id);
  const red = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // words in the page's own language, from assets/js/languages. English needs no file
  const t = (s, v = {}) =>
    ((window.SYNERA_TEXT || {})[s] || s).replace(/\{(\w)\}/g, (m, k) => (k in v ? v[k] : m));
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
  // scroll work runs at most once for each picture the screen draws
  function onScroll(f) {
    let due = false;
    addEventListener(
      "scroll",
      () => {
        if (due) return;
        due = true;
        requestAnimationFrame(() => {
          due = false;
          f();
        });
      },
      { passive: true },
    );
  }

  /* ========== 2  Glossary: tap a dotted word to see its meaning */
  const GLOSSARY = {
    boss: [
      "BOSS",
      "An online competition for university teams, run by Revas. It lasted over five weeks, from 5 November to 13 December 2026. Each of the six rounds stood for one month in the life of a virtual company.",
    ],
    sim: [
      "Business simulation",
      "A computer model of a market. Teams make the decisions a real company would, and the model works out what clients, staff and rivals do in return.",
    ],
  };
  const tip = $("glossary-tip");
  function showTip(el) {
    const d = GLOSSARY[el.dataset.g];
    if (!d) return;
    tip.innerHTML = `<b>${t(d[0])}</b>${t(d[1])}`;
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
    const g = e.target.closest("button.term");
    if (g) {
      e.preventDefault();
      showTip(g);
    } else tip.style.display = "none";
  });
  document.addEventListener("mouseover", (e) => {
    const g = e.target.closest("button.term");
    if (g && matchMedia("(hover:hover)").matches) showTip(g);
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest && e.target.closest("button.term") && matchMedia("(hover:hover)").matches)
      tip.style.display = "none";
  });
  addEventListener(
    "scroll",
    () => {
      tip.style.display = "none";
    },
    { passive: true },
  );

  /* ========== 3  Pointer and cursor light */
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const ripple = { x: 0, y: 0, t: -9999 };
  const ptr = { x: -9999, y: -9999, on: false };
  addEventListener(
    "pointermove",
    (e) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.on = true;
      if (e.pointerType !== "mouse") return;
      if (fine && !red) {
        const spot = $("cursor-light");
        spot.style.opacity = 1;
        spot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      }
    },
    { passive: true },
  );
  addEventListener("pointerdown", (e) => {
    ripple.x = e.clientX;
    ripple.y = e.clientY;
    ripple.t = performance.now();
  });
  const lift = (e) => {
    if (e.pointerType !== "mouse") ptr.on = false;
  };
  addEventListener("pointerup", lift);
  addEventListener("pointercancel", lift);
  document.addEventListener("pointerleave", () => {
    ptr.on = false;
    $("cursor-light").style.opacity = 0;
  });

  /* ========== 4  Star figures: loose stars gather into a sum of money */
  function rnd(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r());
  // Points that spell a word, measured from its centre, one unit wide.
  function textPts(txt) {
    const c = document.createElement("canvas"),
      w = 900,
      h = 300;
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    let fs = 230;
    const face = () => (g.font = `800 ${fs}px Barlow, Arial, sans-serif`);
    face();
    while (g.measureText(txt).width > w * 0.94 && fs > 60) {
      fs -= 10;
      face();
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
  // Stars move away from the mouse or finger, and a tap sends a ripple through them.
  function nudge(cv) {
    const age = performance.now() - ripple.t,
      wave = age < 900 && !red;
    if (!ptr.on && !wave) return null;
    const { left, top } = cv.getBoundingClientRect(),
      R = age * 0.75,
      out = [0, 0];
    return (x, y) => {
      out[0] = out[1] = 0;
      if (ptr.on) {
        const dx = x + left - ptr.x,
          dy = y + top - ptr.y,
          d2 = dx * dx + dy * dy;
        if (d2 < 10000) {
          const d = Math.sqrt(d2) || 1,
            f = ((1 - d / 100) * 30) / d;
          out[0] = dx * f;
          out[1] = dy * f;
        }
      }
      if (wave) {
        const dx = x + left - ripple.x,
          dy = y + top - ripple.y,
          d = Math.hypot(dx, dy) || 1,
          near = 1 - Math.abs(d - R) / 70;
        if (near > 0) {
          const f = (near * 34 * (1 - age / 900)) / d;
          out[0] += dx * f;
          out[1] += dy * f;
        }
      }
      return out;
    };
  }
  // Figures spelt in stars. `figs` is a list of { txt, rgb, share } and go(i) moves to one.
  // `share` is the part of the stars that spell it. The others wait around it.
  function starField(cv, figs, place, count) {
    const g = cv.getContext("2d"),
      r = rnd(7),
      rr = rnd(11),
      N = count,
      P = Array.from({ length: N }, () => ({
        ph: r() * 6.283,
        g1: gauss(r),
        g2: gauss(r),
        u: r(),
        v: r(),
        star: r() < 0.12,
      })),
      pts = figs.map((f) => {
        const t = textPts(f.txt);
        return P.map(() => (rr() < (f.share || 1) ? t[Math.floor(rr() * t.length)] : null));
      });
    let W = 0,
      H = 0,
      A = { x: 0, y: 0, s: 1 },
      from = -1,
      to = 0,
      t0 = 0,
      sparks = [],
      live = N;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * d;
      cv.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      A = place(W, H);
    };
    const at = (k, p, i, out) => {
      const q = k < 0 ? null : pts[k][i];
      out[0] = A.x + (q ? q[0] : p.g1 * 0.42) * A.s;
      out[1] = A.y + (q ? q[1] : p.g2 * 0.26) * A.s;
      return q ? (figs[k].share ? 1.6 : 1) : k < 0 ? 0.8 : 0.4; // waiting stars are faint
    };
    const a = [0, 0],
      b = [0, 0];
    const draw = (t) => {
      if (!t0) t0 = t;
      const e = red ? 9999 : t - t0,
        m = ease(clamp(e / (from < 0 ? 1200 : 1500))),
        c0 = from < 0 ? [255, 255, 255] : figs[from].rgb,
        c1 = figs[to].rgb,
        push = nudge(cv),
        dot = small ? 1.8 : 1.7;
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      // three brightness groups and the loose stars, so the colour changes only four times
      for (let q = 0; q < 4; q++) {
        g.globalAlpha = q === 3 ? 0.45 : 0.55 + q * 0.2;
        g.fillStyle =
          q === 3 ? "#fff" : `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * m)).join()})`;
        for (let i = 0; i < live; i++) {
          const p = P[i];
          if (p.star ? q !== 3 : i % 3 !== q) continue;
          const dr = red ? 0 : t;
          let x,
            y,
            z = 1;
          if (p.star) {
            x = A.x + p.g1 * A.s * 0.42 + Math.sin(dr / 3000 + p.ph) * 6;
            y = A.y + p.g2 * A.s * 0.26 + Math.cos(dr / 3400 + p.ph) * 6;
          } else {
            z = at(to, p, i, b);
            x = b[0] + Math.sin(dr / 700 + p.ph) * 0.6;
            y = b[1] + Math.cos(dr / 800 + p.ph) * 0.6;
            if (m < 1) {
              z += (at(from, p, i, a) - z) * (1 - m);
              const sw = Math.sin(m * Math.PI) * A.s * 0.07 * p.g1;
              x += (a[0] - b[0]) * (1 - m) + sw;
              y += (a[1] - b[1]) * (1 - m) - sw * 0.6;
            }
          }
          if (push) {
            const q2 = push(x, y);
            x += q2[0];
            y += q2[1];
          }
          g.fillRect(x, y, dot * z, dot * z);
        }
      }
      // sparks fly out as the money turns to gold
      const k = (e - 1250) / 1000;
      if (from >= 0 && to > from && k > 0 && k < 1 && !red) {
        if (!sparks.length)
          sparks = Array.from({ length: 70 }, () => [Math.random() * 6.283, 0.3 + Math.random()]);
        const o = 1 - Math.pow(1 - k, 3);
        g.globalAlpha = 1 - k;
        g.fillStyle = "#fff1cc";
        for (const [an, v] of sparks)
          g.fillRect(
            A.x + Math.cos(an) * v * o * A.s * 0.6,
            A.y + Math.sin(an) * v * o * A.s * 0.36,
            2.2,
            2.2,
          );
      }
      g.globalAlpha = 1;
    };
    size();
    new ResizeObserver(() => {
      size();
      if (red) draw(1);
    }).observe(cv);
    return {
      cv,
      draw,
      ease: () => (live = Math.max(N >> 2, Math.floor(live * 0.65))),
      go(i, start) {
        from = start ? -1 : to;
        to = i;
        t0 = 0;
        sparks = [];
        if (red) draw(1);
      },
    };
  }
  const WHITE = [255, 255, 255],
    GOLD = [246, 184, 54];
  const small = innerWidth < 700;

  /* ========== 5  Opening: the starting cash becomes the final cash. Tap to play it again.
     One star in five spells €40,000 and all of them spell €197,158, because it grew that much. */
  const MONEY = [
    { txt: "€40,000", rgb: WHITE, share: 40000 / 197158 },
    { txt: "€197,158", rgb: GOLD },
  ];
  let hero = null,
    heroT = 0;
  function playHero(start) {
    clearTimeout(heroT);
    hero.go(red ? 1 : 0, start);
    if (!red) heroT = setTimeout(() => hero.go(1), 2500);
  }
  function makeHero() {
    hero = starField(
      $("opening-stars"),
      MONEY,
      (W, H) =>
        W > 900
          ? { x: W * 0.73, y: H * 0.47, s: W * 0.42 }
          : innerHeight < 480
            ? { x: W * 0.79, y: H * 0.5, s: W * 0.36 }
            : { x: W * 0.5, y: Math.min(H * 0.24, 300), s: Math.min(W * 0.92, H * 0.6) },
      small ? 2400 : 5000,
    );
    playHero(true);
    scene(hero);
    $("stage").addEventListener("click", (e) => {
      if (!e.target.closest("a,button")) playHero();
    });
  }

  /* ========== 6  Ranking: one set of stars moves closer to home, from the world, to the UK,
     to the ten agencies in Synera's market. The gold star is always Synera.
     LAND and UK are dot maps made from Natural Earth, which is in the public domain. */
  const LAND =
      "AAICUBAcAMBGd0ttKSIAIVa3fb2prc9sSndyU/Od3Lzs5idvOzl52crOznZys5OVmJjs5WcnOzFZyYjOVnIycxWQnKjEZWYrITF5icpMVkIykxWUnKykZScpKTlZykpOUFKyk5SUDKSlJQUpKFhISkoGUlCggJWVDCQlZQEJKEhASsoCFFCQgIQEJCClAUEICkhAQkqCEBSQoIQFBAApJUVACggQUAKCABRQoqAFBAioAUFACgARUQKKiBQEoKAVARgoCUFECgIxUAKCgBQEYKAFAQgogUFACgIQUAKCiBXvYKIFEQAogURECioBUQKIiBRQoqIFEBCogUQECiAhEQKICBRAIgIFEBCIgUQECgARAQCACAAAIEIBAAgAAEAAAAAQIAAABAAAIAAAAAgAAAAAAAAYAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
    UK =
      "AAAAAAAAAAAAgAAAEAAAAAAAAAAAAAAAACAAAAQAAACAAAAAAAB8AADPgAAz4AAEfAABH/wALf+AAP/gABf8AAP/AADv4AAL/AAAfwAAI/gABX+AAG/wAAH/AB5/4APvfgD8H8A/gf4D4D/AAAP8AAB/gAAP8AA3/wAD/+AA//sAB//4AP/+AB//4B//+AP//wBf/4AAf/AAf/+AD//gA/+QAHgAABoAAAYAAAAAAAA=",
    HOME = [53.48, -2.24], // Manchester
    PLACES = [
      "Only six teams in the world finished higher.",
      "Only one UK team finished higher.",
      "All nine direct rivals finished lower.",
    ];
  function makeRank() {
    const box = document.querySelector(".place-list"),
      bs = [...box.children],
      cap = document.querySelector(".place-note"),
      cv = $("ranking-stars"),
      g = cv.getContext("2d"),
      RAD = Math.PI / 180,
      bits = (s) =>
        [...atob(s)].flatMap((c, k) =>
          [...Array(8).keys()].filter((n) => c.charCodeAt(0) & (128 >> n)).map((n) => k * 8 + n),
        );
    const land = bits(LAND).map((i) => [
        Math.asin(1 - (2 * (i + 0.5)) / 2800),
        (((i * 137.50776405) % 360) - 180) * RAD,
      ]),
      uk = bits(UK).map((i) => {
        const row = Math.floor(i / 27);
        return [((i % 27) + (row % 2 ? 1 : 0.5) - 14) / 26, (row + 0.5 - 26) / 26];
      }),
      N = land.length,
      r = rnd(3),
      lag = Array.from({ length: N }, () => r() * 0.35);
    // ten agencies in rows of one, two, three and four, with Synera at the top
    const ten = [];
    for (let row = 0; row < 4; row++)
      for (let k = 0; k <= row; k++) ten.push([(k - row / 2) * 0.54, row * 0.48 - 0.72]);
    let W = 0,
      H = 0,
      R = 0,
      from = 0,
      to = 0,
      t0 = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      R = Math.min(W, H) * 0.47;
      cv.width = W * d;
      cv.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    // a point on the globe, seen from above Europe. out[2] is below zero at the back.
    const globe = (la, lo, t, out) => {
      const l = lo + (-4 - (red ? 0 : 22 * Math.sin(t / 5200))) * RAD,
        c = Math.cos(la) * Math.cos(l);
      out[0] = Math.cos(la) * Math.sin(l);
      out[1] = -(Math.sin(la) * 0.77 - c * 0.64);
      out[2] = Math.sin(la) * 0.64 + c * 0.77;
    };
    const at = (k, i, t, out) => {
      if (k === 0) return globe(land[i][0], land[i][1], t, out);
      out[2] = 1;
      if (k === 1) {
        const q = uk[i % uk.length];
        out[0] = q[0];
        out[1] = q[1];
        return;
      }
      const c = ten[i % 10],
        n = Math.floor(i / 10),
        part = (n + 0.5) / (N / 10),
        rad = i % 10 ? Math.sqrt(part) * 0.17 : Math.sqrt(0.24 + part * 0.76) * 0.25;
      out[0] = c[0] + Math.cos(n * 2.4) * rad;
      out[1] = c[1] + Math.sin(n * 2.4) * rad;
    };
    const home = (k, t, out) => {
      if (k === 0) return globe(HOME[0] * RAD, HOME[1] * RAD, t, out);
      out[0] = k === 1 ? (16.7 - 14) / 26 : 0;
      out[1] = k === 1 ? (35.3 - 26) / 26 : -0.72;
    };
    const a = [0, 0, 1],
      b = [0, 0, 1];
    const draw = (t) => {
      if (!t0) t0 = t;
      const e = red ? 1 : clamp((t - t0) / 1500),
        push = nudge(cv),
        dot = Math.max(1.8, R * 0.0145),
        near = to >= from; // moving closer to home, or back out
      g.clearRect(0, 0, W, H);
      // the edge of the globe
      const rim = (to === 0 ? ease(e) : 0) + (from === 0 && to !== 0 ? 1 - ease(clamp(e * 2)) : 0);
      if (rim > 0) {
        g.globalAlpha = Math.min(1, rim) * 0.35;
        g.strokeStyle = "#8fa3dc";
        g.lineWidth = 1;
        g.beginPath();
        g.arc(W / 2, H / 2, R, 0, 6.283);
        g.stroke();
      }
      // place every star once, then draw them in three groups: front, back and gold
      const groups = [[], [], []];
      for (let i = 0; i < N; i++) {
        const m = ease(clamp((e * 1.35 - lag[i]) / 1));
        at(to, i, t, b);
        let x = b[0],
          y = b[1],
          z = b[2];
        if (m < 1) {
          at(from, i, t, a);
          const s0 = near ? 1 + m * 0.7 : 1 - m * 0.4,
            s1 = near ? 0.4 + 0.6 * m : 1.7 - 0.7 * m;
          x = a[0] * s0 * (1 - m) + b[0] * s1 * m;
          y = a[1] * s0 * (1 - m) + b[1] * s1 * m;
          z = a[2] + (b[2] - a[2]) * m;
        }
        const gold = i % 10 === 0 && (to === 2 ? m > 0.5 : from === 2 && m < 0.5);
        x = W / 2 + x * R;
        y = H / 2 + y * R;
        if (push) {
          const o = push(x, y);
          x += o[0];
          y += o[1];
        }
        groups[gold ? 2 : z < 0 ? 1 : 0].push(x - dot / 2, y - dot / 2);
      }
      groups.forEach((list, q) => {
        g.globalAlpha = [0.95, 0.16, 1][q];
        g.fillStyle = q === 2 ? "#f6b836" : "#a9b9e8";
        for (let i = 0; i < list.length; i += 2) g.fillRect(list[i], list[i + 1], dot, dot);
      });
      // Synera: a gold star, with a ring that says "here"
      const m = ease(e);
      home(from, t, a);
      home(to, t, b);
      const x = W / 2 + (a[0] + (b[0] - a[0]) * m) * R,
        y = H / 2 + (a[1] + (b[1] - a[1]) * m) * R,
        s = R * 0.095,
        p = red ? 0.35 : (t / 2400) % 1;
      g.globalAlpha = (1 - p) * 0.9;
      g.strokeStyle = "#f6b836";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(x, y, s * (0.6 + p * (to === 2 ? 3.6 : 2.6)), 0, 6.283);
      g.stroke();
      g.globalAlpha = 1;
      g.fillStyle = "#ffc845";
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const d = k % 2 ? s * 0.32 : s;
        g.lineTo(x + Math.sin(k * 0.7854) * d, y - Math.cos(k * 0.7854) * d);
      }
      g.fill();
    };
    size();
    new ResizeObserver(() => {
      size();
      if (red) draw(1);
    }).observe(cv);
    let cur = 0,
      tm = 0,
      auto = !red;
    const show = (i) => {
      from = cur;
      cur = to = i;
      t0 = 0;
      if (red) draw(1);
      cap.textContent = t(PLACES[i]);
      box.classList.toggle("auto", auto);
      bs.forEach((b, k) => {
        b.classList.toggle("on", k === i);
        b.setAttribute("aria-pressed", k === i);
      });
    };
    const choose = (i) => {
      auto = false;
      clearInterval(tm);
      show(i);
    };
    bs.forEach((b, i) => b.addEventListener("click", () => choose(i)));
    // swipe the stars to the side for the next or last place
    let x0 = null;
    cv.addEventListener("pointerdown", (e) => (x0 = e.clientX));
    cv.addEventListener("pointerup", (e) => {
      const d = x0 === null ? 0 : e.clientX - x0;
      x0 = null;
      if (Math.abs(d) > 36) choose((cur + (d < 0 ? 1 : 2)) % 3);
    });
    scene({ cv, draw, ease: () => {} }); // light enough for any device
    new IntersectionObserver(
      (es) => {
        clearInterval(tm);
        const run = es[0].isIntersecting && auto;
        box.classList.toggle("auto", run);
        if (run) tm = setInterval(() => show((cur + 1) % 3), 5200);
      },
      { threshold: 0.4 },
    ).observe(cv);
  }

  /* ========== 7  Impact: a river of stars. Its branches are as wide as costs and profit */
  function makeRiver() {
    const cv = $("impact-stars"),
      g = cv.getContext("2d"),
      r = rnd(5),
      N = small ? 1300 : 3200,
      COST = 479245 / 677350,
      P = Array.from({ length: N }, () => ({
        v: r(),
        x: r(),
        s: 0.7 + r() * 0.6,
        ph: r() * 6.283,
      }));
    let W = 0,
      H = 0,
      T = 0,
      L = 0,
      G = 0,
      t0 = 0,
      last = 0,
      live = N;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      L = W < 700 ? 52 : 72; // room for the figures above and below
      G = W < 700 ? 34 : 50; // gap between the branches
      T = H - 2 * L - G;
      cv.width = W * d;
      cv.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    // height of a lane at u (0 to 1 across). Costs bend up, profit bends down.
    const lane = (v, u, gain) => {
      const k = ease(clamp((u - 0.3) / 0.36));
      return H * 0.5 + (v - 0.5) * T + ((gain ? 1 : -1) * k * G) / 2;
    };
    const ribbon = (v0, v1, gain, col, end) => {
      g.beginPath();
      for (let n = 0; n <= 50; n++) g.lineTo((n / 50) * end * W, lane(v0, (n / 50) * end, gain));
      for (let n = 50; n >= 0; n--) g.lineTo((n / 50) * end * W, lane(v1, (n / 50) * end, gain));
      const f = g.createLinearGradient(0, 0, W, 0);
      f.addColorStop(0, "rgba(255,255,255,.1)");
      f.addColorStop(0.3, "rgba(255,255,255,.1)");
      f.addColorStop(0.62, col);
      g.fillStyle = f;
      g.fill();
    };
    const draw = (t) => {
      if (!t0) t0 = last = t;
      const end = red ? 1 : ease(clamp((t - t0) / 1900)),
        step = red ? 0 : Math.min(t - last, 60) / 5200,
        push = nudge(cv);
      last = t;
      g.clearRect(0, 0, W, H);
      ribbon(0, COST, false, "rgba(126,146,205,.2)", end);
      ribbon(COST, 1, true, "rgba(240,169,28,.26)", end);
      for (let q = 0; q < 3; q++) {
        g.fillStyle = ["#fff", "#93a7e0", "#ffc23d"][q];
        for (let i = 0; i < live; i++) {
          const p = P[i],
            gain = p.v > COST;
          if (q === 0) p.x = (p.x + step * p.s) % 1;
          if (p.x > end || q !== (p.x < 0.36 + 0.16 * Math.sin(p.ph) ? 0 : gain ? 2 : 1)) continue;
          let x = p.x * W,
            y = lane(p.v, p.x, gain) + (red ? 0 : Math.sin(t / 900 + p.ph) * 1.2);
          if (push) {
            const o = push(x, y);
            x += o[0];
            y += o[1];
          }
          g.fillRect(x, y, 1.7, 1.7);
        }
      }
    };
    size();
    new ResizeObserver(() => {
      size();
      if (red) draw(1);
    }).observe(cv);
    scene({ cv, draw, ease: () => (live = Math.max(N >> 2, Math.floor(live * 0.65))) });
  }

  /* ========== 8  Things that move as they arrive */
  document
    .querySelectorAll(
      ".band h2,.band .lead,.place,.river,.service-list li,.roles > div,.months > li,.tool,.team,.fair,.lessons details",
    )
    .forEach((el) => el.classList.add("reveal"));
  document.querySelectorAll(".band h2").forEach((el) => {
    el.classList.add("split");
    // each word rises on its own and keeps its colour
    let i = 0;
    el.innerHTML = [...el.childNodes]
      .map((n) =>
        n.textContent.replace(
          /\S+/g,
          (w) =>
            `<span class="word ${n.className || ""}"><span style="transition-delay:${i++ * 70}ms">${w}</span></span>`,
        ),
      )
      .join("");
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
  // moving light rests in the sections that are off screen
  {
    const rest = new IntersectionObserver((es) =>
      es.forEach((en) => en.target.classList.toggle("live", en.isIntersecting)),
    );
    document.querySelectorAll(".band").forEach((el) => rest.observe(el));
  }
  // figures roll up to their value as they arrive
  const rollers = ".river b,.roles b,.service-list .facts b,.profit-row b";
  function roll(el) {
    const end = el.textContent,
      m = end.match(/[\d,.]+/),
      to = parseFloat(m[0].replace(/,/g, "")),
      dec = (m[0].split(".")[1] || "").length,
      t0 = performance.now();
    (function f(n) {
      const k = clamp((n - t0) / 1100),
        v = to * (1 - Math.pow(1 - k, 3));
      el.textContent =
        k < 1
          ? end.replace(
              m[0],
              v.toLocaleString("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec }),
            )
          : end;
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  if (!red) {
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((en) => {
          if (!en.isIntersecting) return;
          seen.unobserve(en.target);
          roll(en.target);
        }),
      { threshold: 0.8 },
    );
    document.querySelectorAll(rollers).forEach((el) => seen.observe(el));
  }
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    io.observe(el);
  });

  /* ========== 9  Timeline: a light follows the reader from January to June */
  {
    const ol = document.querySelector(".months"),
      li = [...ol.children];
    const go = () => {
      const r = ol.getBoundingClientRect(),
        k = red ? 1 : clamp((innerHeight * 0.74 - r.top) / r.height);
      ol.style.setProperty("--k", k.toFixed(4));
      li.forEach((x) => x.classList.toggle("past", x.offsetTop + 14 <= k * r.height));
    };
    onScroll(go);
    addEventListener("resize", go);
    go();
  }

  /* ========== 10 Keep the opening on one screen. On a short window it could grow up under the
     menu, so it is measured and scaled down just enough to fit. */
  {
    const stage = $("stage"),
      hero = stage.querySelector(".hero");
    const fit = () => {
      hero.style.transform = "";
      if (innerHeight < 480) return; // a phone on its side: the opening grows instead
      const top = $("top").offsetHeight + 14;
      const bottom = parseFloat(getComputedStyle(hero).bottom) || 0;
      const room = stage.clientHeight - top - bottom;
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

  /* ========== 11 Page progress and menu */
  {
    const bar = $("page-progress"),
      links = [...document.querySelectorAll("#nav a")],
      secs = links.map((a) => document.querySelector(a.getAttribute("href")));
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? clamp(scrollY / h) : 0})`;
      let cur = -1; // the opening has no menu item
      secs.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < Math.min(innerHeight * 0.45, 260)) cur = i;
      });
      if (scrollY >= h - 2) cur = secs.length - 1; // the foot of the page
      links.forEach((a, i) => {
        a.classList.toggle("on", i === cur);
        if (i === cur) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      if (cur !== shown) follow((shown = cur));
    };
    // On a phone or tablet the menu is wider than the screen, so it slides to
    // keep the current section in the middle.
    const nav = $("nav");
    let shown = -1;
    const follow = (i) => {
      const a = links[Math.max(0, i)],
        x = a.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
      nav.scrollTo({
        left: x - (nav.clientWidth - a.offsetWidth) / 2,
        behavior: red ? "auto" : "smooth",
      });
    };
    // the fade at the right edge goes away once there is nothing more to see
    const edge = () =>
      nav.classList.toggle("end", nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 2);
    nav.addEventListener("scroll", edge, { passive: true });
    addEventListener("resize", () => {
      follow(shown);
      edge();
    });
    onScroll(upd);
    upd();
    edge();
  }

  /* ========== 12 Drawing loop */
  // Only the pictures on screen are drawn, and the loop stops when there are none.
  // If a device cannot keep up, each picture drops some stars.
  const scenes = new Set(),
    tut = $("tut");
  let ticking = false,
    before = 0,
    slow = 0;
  function scene(s) {
    if (red) return s.draw(1);
    new IntersectionObserver((es) => {
      if (es[es.length - 1].isIntersecting) scenes.add(s);
      else scenes.delete(s);
      if (scenes.size && !ticking) {
        ticking = true;
        before = 0;
        requestAnimationFrame(frame);
      }
    }).observe(s.cv);
  }
  function frame(t) {
    if (!scenes.size) return void (ticking = false);
    if (!tut.classList.contains("on")) scenes.forEach((s) => s.draw(t));
    const gap = before ? t - before : 0;
    before = t;
    if (gap && gap < 400) slow = gap > 26 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24) {
      slow = 0;
      scenes.forEach((s) => s.ease());
    }
    requestAnimationFrame(frame);
  }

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

  /* ========== 14 Start */
  // links that open a new tab say so
  document.querySelectorAll('a[target="_blank"]').forEach((a) => {
    if (a.hasAttribute("aria-label"))
      a.setAttribute("aria-label", a.getAttribute("aria-label") + " " + t("(opens in a new tab)"));
    else
      a.insertAdjacentHTML(
        "beforeend",
        `<span class="visually-hidden"> ${t("(opens in a new tab)")}</span>`,
      );
  });
  // the language menu keeps the reader's place, and closes on a tap elsewhere
  {
    const menu = document.querySelector(".language");
    menu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        const here = document.querySelector("#nav a.on");
        a.hash = here ? here.hash : "";
      }),
    );
    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target)) menu.open = false;
    });
    menu.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      menu.open = false;
      menu.firstElementChild.focus();
    });
  }
  // the star figures are traced from the heading font, so wait for it, but not for long
  Promise.race([
    document.fonts ? document.fonts.load("800 100px Barlow") : null,
    new Promise((r) => setTimeout(r, 2500)),
  ]).then(() => {
    makeHero();
    makeRiver();
    makeRank();
  });
}
