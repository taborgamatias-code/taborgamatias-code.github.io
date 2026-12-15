const $ = (s) => document.querySelector(s),
  R = document.documentElement,
  D = Math.PI / 180,
  motion = matchMedia("(prefers-reduced-motion:reduce)");
let rm = motion.matches;
const th = $("#th");
const systemTheme = matchMedia("(prefers-color-scheme: light)");
function updateThemeControl() {
  const light = R.dataset.t ? R.dataset.t === "light" : systemTheme.matches;
  th.textContent = light ? "Dark" : "Light";
  th.setAttribute(
    "aria-label",
    "Switch to " + th.textContent.toLowerCase() + " mode",
  );
}
th.hidden = false;
updateThemeControl();
systemTheme.addEventListener("change", () => {
  updateThemeControl();
  tick(true);
});
th.addEventListener("click", () => {
  R.dataset.t = th.textContent === "Dark" ? "dark" : "light";
  try {
    localStorage.setItem("portfolio-theme", R.dataset.t);
  } catch {}
  updateThemeControl();
  tick(true);
});

const video = $("#vd");
video.closest("details").addEventListener("toggle", (event) => {
  if (event.currentTarget.open) video.poster = video.dataset.poster;
  else video.pause();
});
const H = $(".hero"),
  mv = (x, y) => {
    H.style.setProperty("--mx", x);
    H.style.setProperty("--my", y);
  };
H.addEventListener("pointermove", (e) => {
  if (rm || e.pointerType != "mouse") return;
  const r = H.getBoundingClientRect();
  mv(
    ((e.clientX - r.left) / r.width - 0.5) * 2,
    ((e.clientY - r.top) / r.height - 0.5) * 2,
  );
});
H.addEventListener("pointerleave", () => mv(0, 0));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => e.target.classList.toggle("on", e.isIntersecting)),
    { rootMargin: "-35% 0px -35% 0px" },
  );
  document.querySelectorAll(".fl li").forEach((l) => io.observe(l));
}
const cv = $("#gl"),
  cx = cv.getContext("2d"),
  stage = $(".globe-stage"),
  A = [-16.5, -68.15],
  B = [40.71, -74.0],
  sm = (x) => x * x * (3 - 2 * x);
let p = 0;
let manualCenter;
let coastlines = [];
const routeCenter = [12.1, -71.1];
const compactGlobe = matchMedia("(max-width: 800px), (pointer: coarse)");

function updateGlobeHelp() {
  $("#globe-help").textContent = compactGlobe.matches
    ? "Scroll to follow the route. Tap the arrows to turn the globe."
    : "Drag to turn, or focus the globe and use the arrow keys.";
}

updateGlobeHelp();

function rotateGlobe(latitude, longitude) {
  const center = manualCenter || routeCenter;
  manualCenter = [
    Math.max(-85, Math.min(85, center[0] + latitude)),
    ((center[1] + longitude + 540) % 360) - 180,
  ];
  tick(true);
}
function resetGlobe() {
  manualCenter = undefined;
  tick(true);
}
if (cx) {
  cv.hidden = false;
  $("#globe-controls").hidden = false;
  const keys = {
    ArrowLeft: [0, -12],
    ArrowRight: [0, 12],
    ArrowUp: [12, 0],
    ArrowDown: [-12, 0],
  };
  cv.addEventListener("keydown", (event) => {
    if (event.key in keys) {
      event.preventDefault();
      rotateGlobe(...keys[event.key]);
    } else if (event.key === "Home") {
      event.preventDefault();
      resetGlobe();
    }
  });
  $("#globe-controls").addEventListener("click", (event) => {
    const direction = event.target.dataset.turn;
    if (direction === "reset") resetGlobe();
    else if (direction) rotateGlobe(0, Number(direction));
  });

  let drag;
  cv.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || event.pointerType === "touch")
      return;
    drag = { x: event.clientX, y: event.clientY, active: false };
    cv.setPointerCapture(event.pointerId);
  });
  cv.addEventListener("pointermove", (event) => {
    if (!drag || !cv.hasPointerCapture(event.pointerId)) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active && Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    drag = { x: event.clientX, y: event.clientY, active: true };
    rotateGlobe(dy * 0.35, -dx * 0.45);
  });
  cv.addEventListener("lostpointercapture", () => {
    drag = undefined;
  });

  async function loadCoastlines() {
    try {
      const response = await fetch("assets/coastlines.json");
      if (!response.ok) return;
      const lines = await response.json();
      coastlines = lines.map((line) => line.map(([lo, la]) => V(la, lo)));
      tick(true);
    } catch {
      // Keep the graticule and the route when the map asset is unavailable.
    }
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadCoastlines();
      },
      { rootMargin: "240px" },
    );
    observer.observe(stage);
  }
}
const V = (la, lo, r = 1) => {
  la *= D;
  lo *= D;
  return [
    r * Math.cos(la) * Math.sin(lo),
    r * Math.sin(la),
    r * Math.cos(la) * Math.cos(lo),
  ];
};
function draw() {
  const w = cv.clientWidth,
    h = cv.clientHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  if (!w || !h || !cx) return;
  if (cv.width != Math.round(w * d) || cv.height != Math.round(h * d)) {
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
  }
  cx.setTransform(d, 0, 0, d, 0, 0);
  cx.clearRect(0, 0, w, h);
  const S = getComputedStyle(R),
    fg = S.getPropertyValue("--fg"),
    mu = S.getPropertyValue("--mut"),
    ac = S.getPropertyValue("--ac");
  const e = rm || manualCenter ? 1 : 0.22 + sm(p) * 0.78,
    [la0, lo0] =
      manualCenter ||
      (rm ? routeCenter : [routeCenter[0] + (p - 0.5) * 20, routeCenter[1]]),
    f = la0 * D,
    o = lo0 * D,
    c0 = Math.cos(f),
    s0 = Math.sin(f),
    cl = Math.cos(o),
    sl = Math.sin(o),
    Rd = Math.min(w, h) * 0.43,
    cxx = w * 0.5,
    cyy = h * 0.5;
  const PV = ([x, y, z]) => {
      const X = x * cl - z * sl,
        Z = x * sl + z * cl;
      return [cxx + X * Rd, cyy - (y * c0 - Z * s0) * Rd, y * s0 + Z * c0];
    },
    P = (la, lo, r) => PV(V(la, lo, r));
  const surface = cx.createRadialGradient(
    cxx - Rd * 0.36,
    cyy - Rd * 0.42,
    Rd * 0.04,
    cxx + Rd * 0.18,
    cyy + Rd * 0.12,
    Rd * 1.17,
  );
  surface.addColorStop(0, S.getPropertyValue("--globe-lit"));
  surface.addColorStop(0.64, S.getPropertyValue("--pa"));
  surface.addColorStop(1, S.getPropertyValue("--bg"));
  cx.fillStyle = surface;
  cx.beginPath();
  cx.arc(cxx, cyy, Rd, 0, Math.PI * 2);
  cx.fill();

  cx.lineWidth = 1;
  cx.strokeStyle = mu;
  cx.globalAlpha = 0.4;
  const line = (pts) => {
    let on = false;
    cx.beginPath();
    pts.forEach((q) => {
      if (q[2] < 0) {
        on = false;
        return;
      }
      on ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]);
      on = true;
    });
    cx.stroke();
  };
  for (let lo = -180; lo < 180; lo += 15) {
    const a = [];
    for (let la = -90; la <= 90; la += 3) a.push(P(la, lo, 1));
    line(a);
  }
  for (let la = -75; la <= 75; la += 15) {
    const a = [];
    for (let lo = -180; lo <= 180; lo += 3) a.push(P(la, lo, 1));
    line(a);
  }
  cx.strokeStyle = fg;
  cx.globalAlpha = 0.66;
  coastlines.forEach((coast) => line(coast.map(PV)));
  cx.globalAlpha = 1;
  cx.beginPath();
  cx.arc(cxx, cyy, Rd, 0, 7);
  cx.stroke();
  const a = V(...A),
    b = V(...B),
    Om = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]),
    arc = (t) => {
      const k = 1 + 0.3 * Math.sin(Math.PI * t),
        u = Math.sin((1 - t) * Om) / Math.sin(Om),
        v = Math.sin(t * Om) / Math.sin(Om);
      return PV([0, 1, 2].map((i) => (a[i] * u + b[i] * v) * k));
    };
  const route = Array.from({ length: 61 }, (_, i) => arc((e * i) / 60));
  cx.strokeStyle = ac;
  cx.lineWidth = 7;
  cx.globalAlpha = 0.18;
  line(route);
  cx.globalAlpha = 1;
  cx.lineWidth = 2.2;
  line(route);
  const tip = arc(e);
  if (tip[2] >= 0) {
    cx.fillStyle = ac;
    cx.beginPath();
    cx.arc(tip[0], tip[1], 3.5, 0, 7);
    cx.fill();
  }
  cx.font = "500 14px 'Instrument Sans',sans-serif";
  [
    [A, "La Paz", 0],
    [B, "New York", 1],
  ].forEach(([c, n, i]) => {
    const q = P(c[0], c[1], 1);
    if (q[2] < 0) return;
    cx.fillStyle = i && e > 0.97 ? ac : fg;
    cx.beginPath();
    cx.arc(q[0], q[1], 5, 0, 7);
    cx.fill();
    cx.strokeStyle = fg;
    cx.lineWidth = 1;
    cx.beginPath();
    cx.arc(q[0], q[1], 11, 0, 7);
    cx.stroke();
    cx.fillStyle = fg;
    const labelWidth = cx.measureText(n).width;
    const labelX =
      q[0] + 16 + labelWidth < w ? q[0] + 16 : q[0] - labelWidth - 16;
    cx.fillText(n, Math.max(0, labelX), q[1] + 5);
  });
}
// Avoid repainting the globe while it is outside the viewport.
let q = 0;
function tick(force = false) {
  if (force) delete cv.dataset.ready;
  const vh = innerHeight,
    j = $(".jr-in").getBoundingClientRect();
  const progress = compactGlobe.matches
    ? (vh * 0.92 - stage.getBoundingClientRect().top) / (vh * 0.48)
    : (vh * 0.55 - j.top) / (j.height - vh * 0.5);
  p = Math.max(0, Math.min(1, progress));
  if (
    cx &&
    j.top < vh &&
    j.bottom > 0 &&
    (force || (!rm && !manualCenter) || !cv.dataset.ready)
  ) {
    draw();
    cv.dataset.ready = "1";
  }
  if (!rm && scrollY < H.offsetHeight) {
    H.style.setProperty("--exit", Math.min(1, scrollY / H.offsetHeight));
  }
  const portrait = $(".portrait-study img");
  if (!rm && portrait) {
    const k = $(".portrait-study").getBoundingClientRect(),
      t = (k.top + k.height / 2 - vh / 2) / vh;
    if (k.top > vh || k.bottom < 0) return;
    portrait.style.transform = `translate3d(0,${(t * -7).toFixed(2)}%,0) scale(1.09)`;
  }
}
const go = () => {
  if (!q) {
    q = 1;
    requestAnimationFrame(() => {
      q = 0;
      tick();
    });
  }
};
addEventListener("scroll", go, { passive: true });
addEventListener("resize", () => tick(true));
compactGlobe.addEventListener("change", () => {
  updateGlobeHelp();
  tick(true);
});
motion.addEventListener("change", (event) => {
  rm = event.matches;
  mv(0, 0);
  H.style.removeProperty("--exit");
  $(".portrait-study img")?.style.removeProperty("transform");
  delete cv.dataset.ready;
  tick(true);
});
if ("ResizeObserver" in window)
  new ResizeObserver(() => tick(true)).observe(cv);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);
tick();

const studio = $("#studio-demo");
const fail = studio.querySelector('[data-check="failure"]');
const recover = studio.querySelector('[data-check="recovery"]');
const studioStatus = studio.querySelector('[role="status"]');
let consecutiveFailures = 0;

fail.addEventListener("click", () => {
  consecutiveFailures += 1;
  recover.disabled = false;
  studioStatus.textContent =
    consecutiveFailures === 1
      ? "HTTP failed. Opened one critical incident."
      : `HTTP failed ${consecutiveFailures} times. Updated the same critical incident. One incident open.`;
});
recover.addEventListener("click", () => {
  consecutiveFailures = 0;
  fail.focus();
  recover.disabled = true;
  studioStatus.textContent = "HTTP healthy. The critical incident is resolved.";
});
studio.querySelector('[data-check="reset"]').addEventListener("click", () => {
  consecutiveFailures = 0;
  recover.disabled = true;
  studioStatus.textContent = "HTTP healthy. No incidents.";
});

const entra = $("#entra-demo");
const outcomes = {
  standard:
    "Preflight passed. Sign-in block and session revocation simulated. Shared mailbox verified. License and membership cleanup simulated.",
  mailbox:
    "Preflight passed. Sign-in block and session revocation simulated. Mailbox conversion failed. Verification skipped. License and membership cleanup blocked.",
  protected:
    "Preflight blocked the protected account. Mailbox, licensing and membership steps skipped.",
};
const fixture = $("#fixture");
const entraStatus = entra.querySelector('[role="status"]');
fixture.addEventListener("change", () => {
  entraStatus.textContent = "Ready to run the selected scenario.";
});
entra.querySelector("button").addEventListener("click", () => {
  entraStatus.textContent = outcomes[fixture.value];
});

for (const demo of [studio, entra]) {
  demo.querySelector(".demo-controls").hidden = false;
  demo.querySelector(".demo-fallback").hidden = true;
}

const deferredPhotos = document.querySelectorAll(".deferred-photo");
function showPhoto(placeholder) {
  const image = placeholder.querySelector("template").content.cloneNode(true);
  placeholder.append(image);
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        showPhoto(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "140px" },
  );
  deferredPhotos.forEach((placeholder) => observer.observe(placeholder));
} else {
  deferredPhotos.forEach(showPhoto);
}

async function unfoldHeroPhoto() {
  if (rm || !CSS.supports("transform", "rotateY(30deg)")) return;

  const picture = $(".hero-image");
  const original = picture.querySelector("img");
  const fold = document.createElement("div");
  fold.className = "photo-fold";
  fold.setAttribute("aria-hidden", "true");

  try {
    await original.decode();
    const images = ["left", "center", "right"].map((side) => {
      const panel = document.createElement("div");
      panel.className = `fold-panel fold-${side}`;
      const image = new Image();
      image.alt = "";
      image.src = original.currentSrc;
      panel.append(image);
      fold.append(panel);
      return image;
    });
    await Promise.all(images.map((image) => image.decode()));
  } catch {
    return;
  }

  if (rm || picture.getBoundingClientRect().bottom <= 0) return;
  picture.append(fold);
  picture.classList.add("has-fold");

  function restorePhoto() {
    picture.classList.remove("has-fold");
    fold.remove();
  }
  fold.addEventListener("animationend", (event) => {
    if (event.target === fold) restorePhoto();
  });
  setTimeout(restorePhoto, 1700);
}

unfoldHeroPhoto();

const workflow = $(".hero-workflow");
workflow.querySelector("a").addEventListener("click", () => {
  studio.open = true;
});

const opsStatus = workflow.querySelector("[data-ops-status]");
const opsPause = workflow.querySelector(".ops-pause");
const opsPhases = [
  ["probe", "Sending HTTP check", 900],
  ["failure", "HTTP check failed · Incident open", 1100],
  ["retry", "Sending verification check", 1000],
  ["resolved", "Resolved · HTTP check passed", 1700],
];
let opsTimer;
let opsVisible = !("IntersectionObserver" in window);
let opsPaused = false;

function showOpsPhase(phase, message) {
  workflow.dataset.phase = phase;
  opsStatus.textContent = message;
}

function advanceOps(index = 0) {
  const [phase, message, delay] = opsPhases[index];
  showOpsPhase(phase, message);
  opsTimer = setTimeout(
    () => advanceOps((index + 1) % opsPhases.length),
    delay,
  );
}

function syncOpsPlayback() {
  opsPause.hidden = motion.matches;
  opsPause.textContent = opsPaused ? "Resume animation" : "Pause animation";
  const shouldPlay =
    opsVisible && !document.hidden && !motion.matches && !opsPaused;
  if (shouldPlay) {
    if (opsTimer === undefined) advanceOps();
  } else {
    clearTimeout(opsTimer);
    opsTimer = undefined;
    showOpsPhase("resolved", opsPhases.at(-1)[1]);
  }
}

opsPause.addEventListener("click", () => {
  opsPaused = !opsPaused;
  syncOpsPlayback();
});
motion.addEventListener("change", syncOpsPlayback);
document.addEventListener("visibilitychange", syncOpsPlayback);
syncOpsPlayback();

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    opsVisible = entry.isIntersecting;
    syncOpsPlayback();
  });
  observer.observe(workflow);
}
