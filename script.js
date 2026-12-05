const entries = ["Yes", "No", "Maybe", "Ask again"];
const colors = ["#16a34a", "#dc2626", "#2563eb", "#d97706"];
const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const btn = document.getElementById("spin");
const out = document.getElementById("result");
const soundBtn = document.getElementById("sound");
const slice = (2 * Math.PI) / entries.length;
const SPIN_MS = 4000;
let rotation = 0;

function draw() {
  const r = canvas.width / 2;
  entries.forEach((label, i) => {
    const start = i * slice - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(r, r);
    ctx.arc(r, r, r - 4, start, start + slice);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.save();
    ctx.translate(r, r);
    ctx.rotate(start + slice / 2);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px system-ui";
    ctx.textAlign = "right";
    ctx.fillText(label, r - 24, 8);
    ctx.restore();
  });
}

// Unbiased random integer in [0, n) using rejection sampling
function fairIndex(n) {
  const max = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= max);
  return buf[0] % n;
}

/* ---------- Sound (Web Audio, no files needed) ---------- */
let audio = null;
let soundOn = true;
try { soundOn = localStorage.getItem("fsw-sound") !== "off"; } catch (e) {}

function audioCtx() {
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio = new AC();
  }
  if (audio.state === "suspended") audio.resume();
  return audio;
}

function tone(freq, start, dur, type = "sine", vol = 0.2) {
  const ac = audioCtx();
  if (!ac || !soundOn) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

const playTick = () => tone(1400, 0, 0.035, "square", 0.06);
function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.35, "triangle", 0.22));
}

function updateSoundBtn() {
  soundBtn.textContent = soundOn ? "🔊 Sound on" : "🔇 Sound off";
  soundBtn.setAttribute("aria-pressed", String(soundOn));
}
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  try { localStorage.setItem("fsw-sound", soundOn ? "on" : "off"); } catch (e) {}
  updateSoundBtn();
});

// Ticks: read the wheel's live angle while the CSS transition runs
function currentAngle() {
  const m = getComputedStyle(canvas).transform;
  if (!m || m === "none") return 0;
  const [a, b] = m.match(/matrix\(([^)]+)\)/)[1].split(",").map(Number);
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}
function tickWhileSpinning(endAt) {
  const sliceDeg = 360 / entries.length;
  let last = Math.floor(currentAngle() / sliceDeg);
  (function loop() {
    const seg = Math.floor(currentAngle() / sliceDeg);
    if (seg !== last) { playTick(); last = seg; }
    if (performance.now() < endAt) requestAnimationFrame(loop);
  })();
}

/* ---------- Confetti (canvas overlay, no library) ---------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti() {
  if (reduceMotion) return;
  const c = document.createElement("canvas");
  c.className = "confetti";
  c.width = innerWidth * devicePixelRatio;
  c.height = innerHeight * devicePixelRatio;
  document.body.appendChild(c);
  const g = c.getContext("2d");
  g.scale(devicePixelRatio, devicePixelRatio);
  const palette = ["#facc15", "#3b82f6", "#16a34a", "#dc2626", "#d97706", "#a855f7", "#ec4899"];
  const pieces = Array.from({ length: 160 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120,
    y: innerHeight * 0.45,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 14 - 6,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: palette[Math.floor(Math.random() * palette.length)],
  }));
  const t0 = performance.now();
  (function frame(now) {
    const t = now - t0;
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.globalAlpha = t > 2200 ? Math.max(0, 1 - (t - 2200) / 800) : 1;
    pieces.forEach(p => {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      g.fillStyle = p.color; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 2);
      g.restore();
    });
    if (t < 3000) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

/* ---------- Spin ---------- */
btn.addEventListener("click", () => {
  btn.disabled = true;
  out.innerHTML = "&nbsp;";
  audioCtx(); // unlock audio on the user's click
  const winner = fairIndex(entries.length); // decided BEFORE the animation
  const sliceDeg = 360 / entries.length;
  const target = 360 - (winner * sliceDeg + sliceDeg / 2);
  rotation += 360 * 5 + ((target - (rotation % 360)) + 360) % 360;
  canvas.style.transform = "rotate(" + rotation + "deg)";
  tickWhileSpinning(performance.now() + SPIN_MS);
  setTimeout(() => {
    out.textContent = entries[winner] + "!";
    playWin();
    confetti();
    btn.disabled = false;
  }, SPIN_MS + 100);
});

updateSoundBtn();
draw();
