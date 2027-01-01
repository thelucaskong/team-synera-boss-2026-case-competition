/*
 * Team Synera at the BOSS 2026 Case Competition
 * site.js: how the page behaves. No libraries, no tracking, no network calls.
 *
 * WHERE THINGS ARE
 *   Page text and figures ......... index.html
 *   Portraits ..................... portraits.js (never edit by hand)
 *   The line under each ranking ... section 7, PLACES
 *
 * CONTENTS
 *   1  Helpers                       8  Business
 *   2  Links                         9  Things that move as they arrive
 *   3  Pointer and cursor light     10  Journey
 *   4  Shared by the star pictures  11  The frame of each part
 *   5  Opening                      12  Page progress, menu and drawing loop
 *   6  Competition                  13  Portrait privacy
 *   7  Ranking                      14  Start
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

  /* ========== 2  Links: one that opens a new tab says so */
  document.querySelectorAll('a[target="_blank"]').forEach((a) => {
    if (a.hasAttribute("aria-label"))
      a.setAttribute("aria-label", a.getAttribute("aria-label") + " " + t("(opens in a new tab)"));
    else
      a.insertAdjacentHTML(
        "beforeend",
        `<span class="visually-hidden"> ${t("(opens in a new tab)")}</span>`,
      );
  });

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

  /* ========== 4  Shared by the star pictures */
  function rnd(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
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
  const small = innerWidth < 700;

  /* ========== 5  Opening: a night sky. Three lights, the three students, meet on the horizon,
     become one gold star, and climb. Tap the sky to see it again. */
  const TEAMS = 84,
    PLACE = 7,
    MEET = 2100, // the three lights come together, in milliseconds
    CLIMB = 3200; // then the star climbs
  function makeSky() {
    const cv = $("sky"),
      g = cv.getContext("2d"),
      ground = document.createElement("canvas"),
      r = rnd(29);
    // every star keeps its place from the top, and a fixed spot across the sky
    const sky = Array.from({ length: TEAMS }, (_, i) => ({
      place: i + 1,
      x: (i * 0.618034 + r() * 0.07) % 1,
      up: r() - 0.5,
      size: 0.7 + r() * 0.75,
      ph: r() * 6.283,
    }));
    let W = 0,
      H = 0,
      wide = true,
      from = [0, 0],
      bend = [0, 0],
      to = [0, 0],
      high = 0, // the top of the sky, and the horizon
      low = 0,
      t0 = 0;
    const radius = () => (wide ? W * 3.4 : W * 1.7);
    const rim = (x) => {
      const R = radius(),
        dx = x - W * 0.5;
      return low + R - Math.sqrt(R * R - dx * dx);
    };
    // the height of a place: the first is at the top, the last is just above the horizon
    const level = (place) => high + (low - 14 - high) * Math.pow((place - 1) / (TEAMS - 1), 0.62);
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      if (!W || !H) return;
      wide = W > 700;
      cv.width = ground.width = W * d;
      cv.height = ground.height = H * d;
      const short = innerHeight < 480,
        bar = $("top").offsetHeight,
        facts = document.querySelector(".hero-facts").getBoundingClientRect(),
        title = document.querySelector(".hero-title").getBoundingClientRect(),
        here = cv.getBoundingClientRect().top;
      high = bar + (wide ? 34 : 26);
      low = wide
        ? short
          ? H * 0.72
          : facts.top - here - Math.max(34, H * 0.055)
        : title.top - here - 34;
      from = [W * (wide ? 0.47 : 0.14), 0];
      from[1] = rim(from[0]);
      to = [W * (wide ? 0.79 : 0.76), 0];
      to[1] = level(PLACE);
      bend = [W * (wide ? 0.73 : 0.7), from[1] - (from[1] - to[1]) * 0.06];
      // the six above are spread out, so that they can be counted. The rest keep clear of the words and of each other
      const R0 = wide ? 27 : 20,
        words = [title, facts].map((b) => [
          b.left - 12,
          b.top - here - 12,
          b.right + 12,
          b.bottom - here + 12,
        ]);
      words.push([to[0] - R0 - 8, to[1] - R0 - 8, to[0] + R0 + 8, to[1] + R0 + 8]);
      const set = [];
      for (const p of sky) {
        if (p.place === PLACE) continue;
        p.y = level(p.place) + (p.place > 9 ? p.up * 12 : 0);
        if (p.place < PLACE)
          p.at =
            W *
            (wide ? [0.45, 0.55, 0.9, 0.64, 0.715, 0.965] : [0.2, 0.33, 0.45, 0.89, 0.07, 0.95])[
              p.place - 1
            ];
        else
          for (let n = 0; n < 60; n++) {
            p.at = W * (0.02 + 0.96 * ((p.x + n * 0.381966) % 1));
            const clear =
              !words.some((b) => p.at > b[0] && p.at < b[2] && p.y > b[1] && p.y < b[3]) &&
              !set.some(
                (q) => Math.hypot(q.at - p.at, q.y - p.y) < (wide ? 46 : 19) * (1 - n / 90),
              );
            if (clear) break;
          }
        set.push(p);
      }
      // the ground is drawn once: a dark world with the light of day behind its edge
      const s = ground.getContext("2d"),
        R = radius(),
        mid = [W * 0.5, low + R];
      s.setTransform(d, 0, 0, d, 0, 0);
      s.clearRect(0, 0, W, H);
      const haze = s.createRadialGradient(
        from[0],
        from[1] + 10,
        0,
        from[0],
        from[1] + 10,
        Math.max(W * 0.55, 300),
      );
      haze.addColorStop(0, "rgba(240,169,28,.34)");
      haze.addColorStop(0.22, "rgba(226,120,40,.16)");
      haze.addColorStop(0.6, "rgba(70,84,170,.10)");
      haze.addColorStop(1, "rgba(40,50,120,0)");
      s.fillStyle = haze;
      s.fillRect(0, 0, W, H);
      const dusk = s.createLinearGradient(0, low - H * 0.3, 0, low + 20);
      dusk.addColorStop(0, "rgba(44,58,140,0)");
      dusk.addColorStop(1, "rgba(62,82,180,.26)");
      s.fillStyle = dusk;
      s.fillRect(0, 0, W, H);
      const shade = s.createLinearGradient(0, low, 0, H);
      shade.addColorStop(0, "#090b16");
      shade.addColorStop(0.35, "#04050b");
      shade.addColorStop(1, "#04050b");
      s.beginPath();
      s.arc(mid[0], mid[1], R, 0, 6.2832);
      s.fillStyle = shade;
      s.fill();
      const edge = s.createLinearGradient(0, 0, W, 0),
        at = from[0] / W;
      edge.addColorStop(0, "rgba(120,140,235,.25)");
      edge.addColorStop(Math.max(0.01, at - 0.12), "rgba(246,196,110,.75)");
      edge.addColorStop(at, "rgba(255,246,222,1)");
      edge.addColorStop(Math.min(0.9, at + 0.16), "rgba(246,184,54,.7)");
      edge.addColorStop(1, "rgba(120,140,235,.22)");
      s.strokeStyle = edge;
      for (const [w, o] of [
        [16, 0.05],
        [8, 0.1],
        [3.5, 0.3],
        [1.3, 1],
      ]) {
        s.globalAlpha = o;
        s.lineWidth = w;
        s.beginPath();
        s.arc(mid[0], mid[1], R, 0, 6.2832);
        s.stroke();
      }
      s.globalAlpha = 1;
    };
    const along = (k) => {
      const a = (1 - k) * (1 - k),
        b = 2 * (1 - k) * k,
        c = k * k;
      return [a * from[0] + b * bend[0] + c * to[0], a * from[1] + b * bend[1] + c * to[1]];
    };
    const glow = (x, y, R, rgb, o) => {
      const f = g.createRadialGradient(x, y, 0, x, y, R);
      f.addColorStop(0, `rgba(${rgb},${o})`);
      f.addColorStop(0.3, `rgba(${rgb},${o * 0.3})`);
      f.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = f;
      g.fillRect(x - R, y - R, R * 2, R * 2);
    };
    const spark = (x, y, R) => {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const q = i % 2 ? R * 0.2 : R;
        g.lineTo(x + Math.sin(i * 0.7854) * q, y - Math.cos(i * 0.7854) * q);
      }
      g.fill();
    };
    const draw = (now) => {
      if (!W || !H) return;
      if (!t0) t0 = now;
      const e = red ? 1e6 : now - t0,
        meet = ease(clamp((e - 500) / (MEET - 500))),
        k = e < MEET ? 0 : 1 - Math.pow(1 - clamp((e - MEET) / CLIMB), 2.6),
        done = clamp((e - MEET - CLIMB * 0.8) / 900);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(ground, 0, 0);
      const d = cv.width / W;
      g.setTransform(d, 0, 0, d, 0, 0);
      // the other 83 teams
      for (const p of sky) {
        if (p.place === PLACE) continue;
        const x = p.at,
          y = p.y,
          above = p.place < PLACE,
          o =
            (above ? 0.95 : 0.42 + p.size * 0.28) *
            (red ? 1 : 0.82 + 0.18 * Math.sin(now / 1100 + p.ph)),
          R = above ? 5.4 : 1.6 + p.size * 1.9;
        g.globalAlpha = o;
        g.fillStyle = above ? "#fff" : "#b9c5ee";
        spark(x, y, R);
      }
      g.globalAlpha = 1;
      // the three who became one
      if (meet < 1) {
        const wait = wide ? W * 0.13 : W * 0.26;
        [0, 1, 2].forEach((i) => {
          const x = from[0] + (wide ? (i - 1) * wait : i * wait) * (1 - meet),
            y = rim(x) - 3 - Math.sin(meet * Math.PI) * (26 + i * 9),
            o = clamp(e / 250);
          glow(x, y, 34, "246,184,54", 0.8 * o);
          g.fillStyle = "#fff3d2";
          g.globalAlpha = o;
          spark(x, y, 7);
          g.globalAlpha = 1;
        });
      }
      if (e > MEET * 0.9) {
        // the path it took, brightest at the star
        const flash = clamp(1 - (e - MEET * 0.9) / 900);
        if (flash > 0 && flash < 1)
          glow(from[0], from[1], 190 * (1.2 - flash * 0.5), "255,214,130", flash * 0.8);
        const [x, y] = along(k),
          path = g.createLinearGradient(from[0], from[1], x + 0.1, y);
        path.addColorStop(0, "rgba(240,169,28,.1)");
        path.addColorStop(0.6, "rgba(240,169,28,.75)");
        path.addColorStop(1, "rgba(255,236,190,1)");
        g.strokeStyle = path;
        g.beginPath();
        for (let i = 0; i <= 60; i++) g.lineTo(...along((i / 60) * k));
        for (const [w, o] of [
          [wide ? 14 : 10, 0.1],
          [wide ? 6 : 4.5, 0.25],
          [wide ? 2.2 : 1.8, 1],
        ]) {
          g.globalAlpha = o;
          g.lineWidth = w;
          g.stroke();
        }
        g.globalAlpha = 1;
        const R =
          (wide ? 27 : 20) * (0.55 + 0.45 * k) * (red ? 1 : 1 + 0.05 * Math.sin(now / 800) * done);
        glow(x, y, R * 5.2, "246,178,48", 0.55);
        glow(x, y, R * 1.7, "255,236,190", 0.9);
        g.fillStyle = "#fff8e6";
        spark(x, y, R);
      }
    };
    size();
    new ResizeObserver(() => {
      size();
      if (red) draw(1);
    }).observe(cv);
    if (document.fonts)
      document.fonts.ready.then(() => {
        size();
        if (red) draw(1);
      });
    scene({ cv, draw, ease: () => {} });
    $("story").addEventListener("click", (e) => {
      if (!e.target.closest("a,button")) t0 = 0;
    });
  }

  /* ========== 6  Competition: one star, Synera. It opens once, then breathes */
  function makeTeams() {
    const cv = $("teams"),
      g = cv.getContext("2d");
    let t0 = 0;
    const draw = (now) => {
      if (!t0) t0 = now;
      const d = Math.min(devicePixelRatio || 1, 2),
        W = cv.clientWidth,
        H = cv.clientHeight;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
        cv.width = Math.round(W * d);
        cv.height = Math.round(H * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, W, H);
      const e = red ? 1e6 : now - t0,
        open = ease(clamp(e / 1300)),
        beat = red ? 0 : Math.sin(now / 1100),
        x = W / 2,
        y = H / 2,
        R = Math.min(W, H) * 0.34 * open * (1 + 0.025 * beat),
        glow = (r, rgb, o) => {
          const f = g.createRadialGradient(x, y, 0, x, y, r);
          f.addColorStop(0, `rgba(${rgb},${o})`);
          f.addColorStop(0.35, `rgba(${rgb},${o * 0.28})`);
          f.addColorStop(1, `rgba(${rgb},0)`);
          g.fillStyle = f;
          g.fillRect(0, 0, W, H);
        },
        star = (r, inner) => {
          g.beginPath();
          for (let k = 0; k < 8; k++) {
            const z = k % 2 ? r * inner : r;
            g.lineTo(x + Math.sin(k * 0.7854) * z, y - Math.cos(k * 0.7854) * z);
          }
          g.fill();
        };
      if (R < 1) return;
      glow(Math.min(W, H) / 2, "240,169,28", 0.7 * open);
      glow(R * 1.1, "255,226,160", (0.6 + 0.1 * beat) * open);
      // a thin ray of light to each side
      const ray = g.createLinearGradient(x - W * 0.46 * open, 0, x + W * 0.46 * open, 0);
      ray.addColorStop(0, "rgba(246,184,54,0)");
      ray.addColorStop(0.5, "rgba(255,236,190,.9)");
      ray.addColorStop(1, "rgba(246,184,54,0)");
      g.fillStyle = ray;
      g.fillRect(x - W * 0.46 * open, y - 0.6, W * 0.92 * open, 1.2);
      const gold = g.createRadialGradient(x, y, 0, x, y, R);
      gold.addColorStop(0, "#fffaf0");
      gold.addColorStop(0.3, "#ffe3a1");
      gold.addColorStop(1, "#f0a91c");
      g.fillStyle = gold;
      star(R, 0.19);
    };
    new ResizeObserver(() => red && draw(1)).observe(cv);
    scene({ cv, draw, ease: () => {} });
  }

  /* ========== 7  Ranking: one set of stars moves closer to home, from the world, to the UK,
     to the ten agencies in Synera's market. The gold star is always Synera.
     LAND and UK are dot maps made from Natural Earth, which is in the public domain. */
  const LAND =
      "AAICUBAcAMBGd0ttKSIAIVa3fb2prc9sSndyU/Od3Lzs5idvOzl52crOznZys5OVmJjs5WcnOzFZyYjOVnIycxWQnKjEZWYrITF5icpMVkIykxWUnKykZScpKTlZykpOUFKyk5SUDKSlJQUpKFhISkoGUlCggJWVDCQlZQEJKEhASsoCFFCQgIQEJCClAUEICkhAQkqCEBSQoIQFBAApJUVACggQUAKCABRQoqAFBAioAUFACgARUQKKiBQEoKAVARgoCUFECgIxUAKCgBQEYKAFAQgogUFACgIQUAKCiBXvYKIFEQAogURECioBUQKIiBRQoqIFEBCogUQECiAhEQKICBRAIgIFEBCIgUQECgARAQCACAAAIEIBAAgAAEAAAAAQIAAABAAAIAAAAAgAAAAAAAAYAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
    UK =
      "AAAAAAAAAAAAgAAAEAAAAAAAAAAAAAAAACAAAAQAAACAAAAAAAB8AADPgAAz4AAEfAABH/wALf+AAP/gABf8AAP/AADv4AAL/AAAfwAAI/gABX+AAG/wAAH/AB5/4APvfgD8H8A/gf4D4D/AAAP8AAB/gAAP8AA3/wAD/+AA//sAB//4AP/+AB//4B//+AP//wBf/4AAf/AAf/+AD//gA/+QAHgAABoAAAYAAAAAAAA=",
    HOME = [53.48, -2.24], // Manchester
    PLACES = [
      "Only six teams worldwide ranked higher",
      "Only one UK team ranked higher",
      "All nine direct competitors ranked lower",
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
    const ten = [33, 34, 35, 36, 47, 48, 49, 50, 61, 62];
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

  /* ========== 8  Business: a river of stars. Its branches are as wide as costs and profit */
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

  /* ========== 9  Things that move as they arrive */
  document
    .querySelectorAll(
      ".ask,.band h2,.band .lead,.pair,.votes,.place,.river,.service-list li,.roles > div,.months > li,.tool,.team,.lessons details",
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

  /* ========== 10 Journey: a light follows the reader from January to June */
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

  /* ========== 11 The frame of each part: the line of stars beside the question, and the pause */
  {
    const parts = [...document.querySelectorAll(".band")],
      star = (x, R) =>
        `<path d="M${[...Array(8).keys()]
          .map((i) => {
            const q = i % 2 ? R * 0.3 : R;
            return `${(x + Math.sin(i * 0.7854) * q).toFixed(1)} ${(17 - Math.cos(i * 0.7854) * q).toFixed(1)}`;
          })
          .join("L")}z"/>`;
    parts.forEach((p, n) => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
        ask = p.querySelector(".ask");
      line.setAttribute("aria-hidden", "true");
      ask.append(line);
      // one star for each part of the page. The stars up to this part are lit, and this one is the largest
      const lay = () => {
        const w = line.clientWidth,
          gap = (w - 12) / (parts.length - 1);
        line.innerHTML =
          w < 60
            ? ""
            : `<line x1="6" y1="17" x2="${w - 6}" y2="17"/>` +
              parts
                .map((_, i) =>
                  star(6 + gap * i, i === n ? 10 : 4.5).replace(
                    "<path",
                    i <= n ? '<path class="lit"' : "<path",
                  ),
                )
                .join("");
      };
      new ResizeObserver(lay).observe(line);
    });
    // a part taller than the window scrolls to its end first, then holds
    const hold = () => {
      const room = innerHeight - $("top").offsetHeight;
      parts.forEach((p) => {
        p.classList.remove("hold");
        if (red || innerHeight < 480) return;
        const h = Math.max(room, p.firstElementChild.getBoundingClientRect().height);
        p.style.setProperty("--h", h + "px");
        p.style.setProperty("--over", Math.max(0, h - room) + "px");
        p.classList.add("hold");
      });
    };
    hold();
    addEventListener("resize", hold);
    addEventListener("load", hold);
    if (document.fonts) document.fonts.ready.then(hold);
  }
  // at the end, the line of stars beside every question runs into the card from both sides
  document.querySelectorAll(".run").forEach((line, side) => {
    new ResizeObserver(() => {
      const w = line.clientWidth;
      line.innerHTML =
        w < 60
          ? ""
          : `<line x1="0" y1="17" x2="${w}" y2="17"/>` +
            [0, 1, 2, 3]
              .map((i) => {
                const k = (i + 0.5) / 4, // 0 is the far end and 1 is the card
                  x = side ? w * (1 - k) : w * k,
                  R = 4 + k * 7,
                  points = [...Array(8).keys()].map((n) => {
                    const q = n % 2 ? R * 0.3 : R;
                    return `${(x + Math.sin(n * 0.7854) * q).toFixed(1)} ${(17 - Math.cos(n * 0.7854) * q).toFixed(1)}`;
                  });
                return `<path class="lit" style="--i:${i}" d="M${points.join("L")}z"/>`;
              })
              .join("");
    }).observe(line);
  });
  // the picture on each tool card is the idea of that site's cover
  {
    const book = document.querySelector(".book .art"),
      mind = document.querySelector(".mind .art"),
      hues = ["#f0935f", "#df7bcf", "#52c7ba", "#6aa2f2", "#95c77b", "#a98cf5"],
      r = rnd(5);
    // six departments feed one total
    book.innerHTML =
      hues
        .map((c, i) => {
          const x = 78 + i * 56;
          return (
            [0, 1, 2, 3]
              .map(
                (k) =>
                  `<rect x="${x}" y="${14 + k * 11}" width="${18 + r() * 24}" height="5" fill="${c}" opacity="${0.45 + r() * 0.5}"/>`,
              )
              .join("") +
            `<path d="M${x + 21} 60C${x + 21} 82 240 74 240 92" fill="none" stroke="${c}" opacity=".55"/>`
          );
        })
        .join("") + '<rect x="196" y="92" width="88" height="14" fill="#f0a91c"/>';
    // many possible months settle into one answer
    mind.innerHTML =
      Array.from({ length: 34 }, (_, i) => {
        const a = 60 + (i - 16.5) * 3.1,
          b = 60 + (r() - 0.5) * 100;
        return `<path d="M-10 60C90 60 110 ${a.toFixed(0)} 200 ${b.toFixed(0)}S330 60 420 60" fill="none" stroke="#fff" opacity="${(0.1 + r() * 0.25).toFixed(2)}"/>`;
      }).join("") +
      '<path d="M330 60H420" stroke="#fff" stroke-width="2"/><rect x="414" y="54" width="12" height="12" fill="#fff"/>';
  }

  /* ========== 12 Page progress and menu */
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

  /* ========== 12b Drawing loop */
  // Only the pictures on screen are drawn, and the loop stops when there are none.
  // If a device cannot keep up, each picture drops some stars.
  const scenes = new Set();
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
    scenes.forEach((s) => s.draw(t));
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
  makeSky();
  makeTeams();
  makeRiver();
  makeRank();
}
