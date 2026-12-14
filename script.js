// Personalize via URL query params: ?to=Lan&from=Minh
const params = new URLSearchParams(window.location.search);
const toName = params.get("to")?.trim();
const fromName = params.get("from")?.trim();

const recipientEl = document.getElementById("recipient-name");
const senderEl = document.getElementById("sender-name");

if (toName) {
  recipientEl.textContent = ` ${toName}`;
  document.title = `Chúc Mừng Sinh Nhật ${toName}!`;
}

if (fromName) {
  senderEl.textContent = `— Thân gửi từ ${fromName}`;
}

// Confetti engine
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let animationId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const COLORS = ["#e11d48", "#fbbf24", "#34d399", "#60a5fa", "#a78bfa", "#fb7185"];

function spawnConfetti(count = 140) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 120,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 4,
      vy: 2.5 + Math.random() * 4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 1,
    });
  }
  if (!animationId) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.y < canvas.height + 40 && p.life > 0.02);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.angle += p.spin;
    p.vy += 0.04;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  if (particles.length > 0) {
    animationId = requestAnimationFrame(animateConfetti);
  } else {
    animationId = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// Initial celebratory burst
window.addEventListener("load", () => {
  spawnConfetti(90);
});

// Candle blowing interaction
const cake = document.getElementById("cake");
const blowBtn = document.getElementById("blow-btn");
const wishStatus = document.getElementById("wish-status");
let isBlown = false;

blowBtn.addEventListener("click", () => {
  isBlown = !isBlown;
  cake.classList.toggle("blown", isBlown);

  if (isBlown) {
    blowBtn.textContent = "Thắp lại nến";
    wishStatus.textContent = "Nến đã tắt! Chúc điều ước của bạn sớm thành hiện thực!";
    spawnConfetti(160);
  } else {
    blowBtn.textContent = "Thổi nến & Ước nguyện";
    wishStatus.textContent = "";
  }
});

// Simple Web Audio API "Happy Birthday" melody
const musicBtn = document.getElementById("music-btn");
let audioCtx = null;
let isPlaying = false;
let stopRequested = false;

const MELODY = [
  [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
  [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [392.00, 0.5], [349.23, 0.9],
  [261.63, 0.3], [261.63, 0.2], [523.25, 0.5], [440.00, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
  [466.16, 0.3], [466.16, 0.2], [440.00, 0.5], [349.23, 0.5], [392.00, 0.5], [349.23, 1.0],
];

function playTone(freq, duration) {
  return new Promise((resolve) => {
    if (stopRequested) {
      resolve();
      return;
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;

    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.92);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);

    setTimeout(resolve, duration * 1000);
  });
}

async function playMelody() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }

  isPlaying = true;
  stopRequested = false;
  musicBtn.textContent = "Dừng nhạc";

  for (const [freq, dur] of MELODY) {
    if (stopRequested) break;
    await playTone(freq, dur);
  }

  isPlaying = false;
  musicBtn.textContent = "Phát nhạc sinh nhật";
}

musicBtn.addEventListener("click", () => {
  if (isPlaying) {
    stopRequested = true;
    musicBtn.textContent = "Phát nhạc sinh nhật";
  } else {
    playMelody();
  }
});
