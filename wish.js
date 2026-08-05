// High-DPI Canvas Setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const pumpBtn = document.getElementById('pumpBtn');

let dpr = window.devicePixelRatio || 1;
let w, h;

// Next page redirection after blast
const nextPageUrl = "final.html";

function resizeCanvas() {
  dpr = window.devicePixelRatio || 1;
  w = window.innerWidth;
  h = window.innerHeight;

  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  ctx.scale(dpr, dpr);
}

resizeCanvas();
window.addEventListener('resize', () => {
  resizeCanvas();
  setupSentences();
});

const sentences = [
  "HAPPY BIRTHDAY DEAR!"
];

const colors = [
  '#ff4d4d', '#ffaf40', '#fffa65', '#32ff7e', 
  '#18dcff', '#7d5fff', '#ff4b4b', '#ff9ff3'
];

// Fireworks Rocket for opening reveal
class FireworkRocket {
  constructor(targetX, targetY, color, onExplode) {
    this.x = (targetX !== undefined) ? targetX + (Math.random() - 0.5) * 30 : Math.random() * (w - 100) + 50;
    this.y = h + 10;
    this.targetY = (targetY !== undefined) ? targetY : Math.random() * (h * 0.5) + 50;
    this.color = color || colors[Math.floor(Math.random() * colors.length)];
    this.vy = -12 - Math.random() * 3;
    this.gravity = 0.22; 
    this.trail = [];
    this.exploded = false;
    this.onExplode = onExplode;
  }

  update() {
    this.trail.push({ x: this.x, y: this.y, alpha: 0.8 });
    if (this.trail.length > 8) this.trail.shift();

    this.y += this.vy;
    this.vy += this.gravity;

    this.trail.forEach(t => t.alpha -= 0.08);

    if (this.vy >= -0.5 || this.y <= this.targetY) {
      if (!this.exploded) {
        this.exploded = true;
        if (this.onExplode) {
          this.onExplode(this.x, this.y, this.color);
        } else {
          createSparkBurst(this.x, this.y, this.color, 45);
        }
      }
    }
  }

  draw() {
    if (this.exploded) return;

    ctx.save();
    for (let i = 0; i < this.trail.length; i++) {
      const pt = this.trail[i];
      if (pt.alpha > 0) {
        ctx.fillStyle = `rgba(255, 220, 150, ${pt.alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// REALISTIC SPARK BURST FOR POP EFFECT
class RealisticSpark {
  constructor(x, y, color, highSpeed = false) {
    this.x = x;
    this.y = y;
    
    const angle = Math.random() * Math.PI * 2;
    const baseSpeed = highSpeed ? (Math.random() * 22 + 8) : (Math.random() * 8 + 2); 
    this.vx = Math.cos(angle) * baseSpeed;
    this.vy = Math.sin(angle) * baseSpeed;
    
    this.color = color;
    this.alpha = 1;
    this.friction = 0.95; 
    this.gravity = 0.18;    
    this.decay = Math.random() * 0.02 + 0.01;
    this.history = [];      
  }

  update() {
    this.history.push({ x: this.x, y: this.y });
    if (this.history.length > 5) this.history.shift();

    this.vx *= this.friction;
    this.vy *= this.friction;
    this.vy += this.gravity;

    this.x += this.vx;
    this.y += this.vy;

    this.alpha -= this.decay;
  }

  draw() {
    if (this.alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = Math.max(this.alpha, 0);

    if (this.history.length > 1) {
      ctx.beginPath();
      ctx.moveTo(this.history[0].x, this.history[0].y);
      for (let i = 1; i < this.history.length; i++) {
        ctx.lineTo(this.history[i].x, this.history[i].y);
      }
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function createSparkBurst(x, y, color, count = 60, highSpeed = false) {
  for (let i = 0; i < count; i++) {
    sparks.push(new RealisticSpark(x, y, color, highSpeed));
  }
}

// Letter Particle class (Anchored in place, automatically inflates & vibrates)
class LetterParticle {
  constructor(char, targetX, targetY, color) {
    this.char = char;
    this.targetX = targetX;
    this.targetY = targetY;
    this.color = color;

    this.x = targetX;
    this.y = targetY;
    this.alpha = 0;
    this.visible = false;
    
    this.scale = 1;          // Initial scale
    this.maxScale = 2.5;     // Auto-blast size threshold
    this.shake = 0;          // Air vibration strength
    this.fontSize = 28;
  }

  reveal(burstX, burstY) {
    this.x = burstX;
    this.y = burstY;
    this.visible = true;
  }

  update(phase) {
    if (!this.visible) return;

    if (phase === 'building') {
      this.x += (this.targetX - this.x) * 0.06;
      this.y += (this.targetY - this.y) * 0.06;
      if (this.alpha < 1) this.alpha += 0.035;
    } else if (phase === 'auto-inflating') {
      // Smooth continuous air pumping speed
      this.scale += 0.012;

      // Tremble violently under air pressure before pop
      if (this.scale > 1.3) {
        this.shake = (this.scale - 1.3) * 12;
      }
    }
  }

  draw() {
    if (!this.visible || animationPhase === 'blasted') return;

    ctx.save();
    ctx.globalAlpha = Math.max(this.alpha, 0);

    // Air-pressure jitter offsets
    let offsetX = (Math.random() - 0.5) * this.shake;
    let offsetY = (Math.random() - 0.5) * this.shake;

    ctx.translate(this.x + offsetX, this.y + offsetY);
    ctx.scale(this.scale, this.scale);

    const currentFontSize = this.fontSize;
    ctx.font = `700 ${currentFontSize}px 'Fredoka One', cursive, sans-serif`;

    // Glow effect under pressure
    if (this.scale > 1.2) {
      ctx.shadowColor = this.color;
      ctx.shadowBlur = (this.scale - 1) * 18;
    }

    ctx.fillStyle = this.color;
    ctx.fillText(this.char, 0, 0);

    // Balloon 3D Gloss Highlight
    if (this.scale > 1.3) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillText(this.char, -1, -1);
    }

    ctx.restore();
  }
}

const letterParticles = [];
const rockets = [];
const sparks = [];
let currentLineIndex = 0;
let animationPhase = 'building'; // 'building', 'ready', 'auto-inflating', 'blasted'
let hasRedirected = false;

function setupSentences() {
  letterParticles.length = 0;
  const letterSpacing = 24;
  const startY = h / 2;

  sentences.forEach((sentence, lineIndex) => {
    const lineX = w / 2 - (sentence.length * letterSpacing) / 2;
    for (let i = 0; i < sentence.length; i++) {
      const char = sentence[i];
      if (char !== ' ') {
        const targetX = lineX + i * letterSpacing;
        const targetY = startY;
        const color = colors[i % colors.length];

        const particle = new LetterParticle(char, targetX, targetY, color);
        particle.lineIndex = lineIndex;
        letterParticles.push(particle);
      }
    }
  });
}

function launchSentenceSequence() {
  if (currentLineIndex >= sentences.length) {
    setTimeout(() => {
      pumpBtn.classList.add('show');
      animationPhase = 'ready';
    }, 1200);
    return;
  }

  const lineParticles = letterParticles.filter(p => p.lineIndex === currentLineIndex);
  if (lineParticles.length === 0) return;

  const targetX = lineParticles[Math.floor(lineParticles.length / 2)].targetX;
  const targetY = lineParticles[0].targetY - 10;
  const burstColor = colors[currentLineIndex % colors.length];

  const rocket = new FireworkRocket(targetX, targetY, burstColor, (burstX, burstY) => {
    createSparkBurst(burstX, burstY, burstColor, 85);

    lineParticles.forEach((particle, idx) => {
      setTimeout(() => {
        particle.reveal(burstX, burstY);
      }, idx * 45);
    });

    currentLineIndex++;
    setTimeout(launchSentenceSequence, 1800);
  });

  rockets.push(rocket);
}

// SINGLE CLICK LISTENER: TRIGGERS AUTOMATIC INFLATION AND BLAST
pumpBtn.addEventListener('click', () => {
  if (animationPhase === 'ready') {
    pumpBtn.classList.remove('show');
    pumpBtn.classList.add('hide');
    animationPhase = 'auto-inflating';
  }
});

setupSentences();
setTimeout(launchSentenceSequence, 600);

// Background rockets
setInterval(() => {
  if (animationPhase !== 'blasted') {
    rockets.push(new FireworkRocket());
  }
}, 450);

function animate() {
  ctx.fillStyle = 'rgba(3, 3, 3, 0.25)';
  ctx.fillRect(0, 0, w, h);

  // Update & Draw Rockets
  for (let i = rockets.length - 1; i >= 0; i--) {
    rockets[i].update();
    rockets[i].draw();
    if (rockets[i].exploded) {
      rockets.splice(i, 1);
    }
  }

  // Update & Draw Sparks
  for (let j = sparks.length - 1; j >= 0; j--) {
    sparks[j].update();
    sparks[j].draw();
    if (sparks[j].alpha <= 0) {
      sparks.splice(j, 1);
    }
  }

  // Update & Draw Inflating Letter Particles
  letterParticles.forEach(p => {
    p.update(animationPhase);
    p.draw();
  });

  // Check if air pressure threshold is hit -> AUTOMATIC BLAST!
  if (animationPhase === 'auto-inflating') {
    const sample = letterParticles[0];
    if (sample && sample.scale >= sample.maxScale) {
      animationPhase = 'blasted';

      // Shatter every letter into high-speed sparks
      letterParticles.forEach(p => {
        createSparkBurst(p.x, p.y, p.color, 40, true);
      });

      // Central burst effect
      createSparkBurst(w / 2, h / 2, '#ffffff', 140, true);

      // Redirect to next page after blast
      setTimeout(() => {
        if (!hasRedirected) {
          hasRedirected = true;
          window.location.href = nextPageUrl;
        }
      }, 1600);
    }
  }

  requestAnimationFrame(animate);
}

animate();