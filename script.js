const entries = ["Yes", "No", "Maybe", "Ask again"];
const colors = ["#16a34a", "#dc2626", "#2563eb", "#d97706"];
const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const btn = document.getElementById("spin");
const out = document.getElementById("result");
const slice = (2 * Math.PI) / entries.length;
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

btn.addEventListener("click", () => {
  btn.disabled = true;
  out.innerHTML = "&nbsp;";
  const winner = fairIndex(entries.length); // decided BEFORE the animation
  const sliceDeg = 360 / entries.length;
  const target = 360 - (winner * sliceDeg + sliceDeg / 2);
  rotation += 360 * 5 + ((target - (rotation % 360)) + 360) % 360;
  canvas.style.transform = "rotate(" + rotation + "deg)";
  setTimeout(() => {
    out.textContent = entries[winner] + "!";
    btn.disabled = false;
  }, 4100);
});

draw();
