document.addEventListener('DOMContentLoaded', () => {
  const wishBox = document.getElementById('wishBox');
  const instruction = document.getElementById('instruction');
  const micBtn = document.getElementById('micBtn');
  const ageInput = document.getElementById('ageInput');
  const candlesArea = document.getElementById('candlesArea');
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');

  let isCelebrated = false;
  let candles = [];

  // --- DYNAMIC NON-LINEAR CANDLE POSITIONING ENGINE ---
  function updateCandlesCount(targetCount) {
    const count = Math.min(Math.max(parseInt(targetCount) || 1, 1), 40);
    
    candlesArea.innerHTML = '';
    candles = [];
    isCelebrated = false;
    wishBox.style.display = 'none';

    // Center origin of top cake ellipse (Width: 320px, Height: 100px)
    const centerX = 160;
    const centerY = 50;

    // Use Golden Ratio distribution to avoid straight lines or grids
    const goldenAngle = 137.5 * (Math.PI / 180);

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const candle = document.createElement('div');
        candle.classList.add('candle-item');

        // Distance from center expands as count increases
        const radiusFraction = count === 1 ? 0 : Math.sqrt((i + 1) / count);
        
        // Dynamic radii matching top oval shape
        const rx = radiusFraction * 110; // Max horizontal spread
        const ry = radiusFraction * 30;  // Max vertical spread

        const angle = i * goldenAngle;

        // Calculate unique position with slight organic jitter
        const posX = centerX + rx * Math.cos(angle) + (Math.random() - 0.5) * 6;
        const posY = centerY + ry * Math.sin(angle) + (Math.random() - 0.5) * 4;

        // Depth scale for 3D perspective
        const depthScale = 0.85 + (posY / 100) * 0.3;
        candle.style.setProperty('--candle-scale', depthScale);

        candle.style.left = `${posX}px`;
        candle.style.top = `${posY}px`;
        candle.style.zIndex = Math.floor(posY) + 10; // Sort candles in 3D space

        candle.innerHTML = `
          <div class="wick"></div>
          <div class="flame" title="Blow or tap to extinguish"></div>
        `;

        const flame = candle.querySelector('.flame');
        flame.addEventListener('click', (e) => {
          e.stopPropagation();
          candle.classList.add('extinguished');
          checkAllExtinguished();
        });

        candlesArea.appendChild(candle);
        candles.push(candle);
      }, i * 35);
    }
  }

  // Initialize
  updateCandlesCount(ageInput.value);

  ageInput.addEventListener('input', (e) => {
    updateCandlesCount(e.target.value);
  });

  function extinguishAllCandles() {
    candles.forEach(candle => {
      candle.classList.add('extinguished');
    });
    checkAllExtinguished();
  }

  function checkAllExtinguished() {
    const allOff = candles.length > 0 && candles.every(c => c.classList.contains('extinguished'));
    if (allOff && !isCelebrated) {
      triggerCelebration();
    }
  }

  function triggerCelebration() {
    if (isCelebrated) return;
    isCelebrated = true;

    instruction.innerText = "🎉 All Candles Blown Out! Happy Birthday! 💖";
    wishBox.style.display = 'block';
    triggerConfettiBurst();
  }

  // --- MIC BLOW DETECTION ENGINE ---
  let audioContext, analyser, microphone, javascriptNode;
  let ambientNoiseLevel = 0;
  let isCalibrating = false;

  function initMicBlowDetection() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Microphone access is not supported in this browser.");
      return;
    }

    navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      },
      video: false
    })
    .then(stream => {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      microphone = audioContext.createMediaStreamSource(stream);
      javascriptNode = audioContext.createScriptProcessor(2048, 1, 1);

      analyser.fftSize = 512;
      microphone.connect(analyser);
      analyser.connect(javascriptNode);
      javascriptNode.connect(audioContext.destination);

      micBtn.classList.add('active');
      micBtn.innerText = "⏳ Calibrating room noise... Stay quiet";
      isCalibrating = true;

      let calibrationSamples = [];

      setTimeout(() => {
        if (calibrationSamples.length > 0) {
          const sum = calibrationSamples.reduce((a, b) => a + b, 0);
          ambientNoiseLevel = sum / calibrationSamples.length;
        } else {
          ambientNoiseLevel = 15;
        }
        isCalibrating = false;
        micBtn.innerText = "🎙️ Mic Ready: Blow directly into Mic!";
      }, 1200);

      javascriptNode.onaudioprocess = () => {
        const timeData = new Uint8Array(analyser.fftSize);
        analyser.getByteTimeDomainData(timeData);

        let sumSquares = 0;
        for (let i = 0; i < timeData.length; i++) {
          const normalized = (timeData[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / timeData.length) * 100;

        if (isCalibrating) {
          calibrationSamples.push(rms);
          return;
        }

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(freqData);

        let lowFreqSum = 0;
        for (let i = 0; i < 8; i++) {
          lowFreqSum += freqData[i];
        }
        const lowFreqAvg = lowFreqSum / 8;

        const blowThreshold = Math.max(ambientNoiseLevel * 3.8, 30);

        if (rms > blowThreshold && lowFreqAvg > 60) {
          extinguishAllCandles();
        }
      };
    })
    .catch(err => {
      console.error("Mic access error:", err);
      micBtn.innerText = "⚠️ Mic Access Denied (Click Flames Instead)";
    });
  }

  if (micBtn) {
    micBtn.addEventListener('click', () => {
      initMicBlowDetection();
    });
  }

  // --- CONFETTI BURST ---
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const particles = [];
  const colors = ['#ff2a6d', '#fffa65', '#32ff7e', '#00f5d4', '#9d4edd', '#ff9e00'];

  class Confetti {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.size = Math.random() * 8 + 4;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 3;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 4;
      this.gravity = 0.15;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 10 - 5;
      this.opacity = 1;
    }

    update() {
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;
      if (this.y > canvas.height) {
        this.opacity -= 0.02;
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = Math.max(0, this.opacity);
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 1.5);
      ctx.restore();
    }
  }

  function triggerConfettiBurst() {
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight / 2;

    for (let i = 0; i < 150; i++) {
      particles.push(new Confetti(originX, originY));
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw();
      if (p.opacity <= 0 || p.y > canvas.height + 50) {
        particles.splice(i, 1);
      }
    }

    requestAnimationFrame(animateConfetti);
  }
  animateConfetti();
});