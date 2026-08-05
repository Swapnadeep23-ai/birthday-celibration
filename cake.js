document.addEventListener('DOMContentLoaded', () => {
  const memoryOrbs = document.querySelectorAll('.memory-orb');
  const photoModal = document.getElementById('photoModal');
  const modalImg = document.getElementById('modalImg');
  const modalCaption = document.getElementById('modalCaption');
  const closeModal = document.getElementById('closeModal');
  const coreStar = document.getElementById('coreStar');
  const finalCard = document.getElementById('finalCard');
  const instructionText = document.getElementById('instructionText');

  // Custom photo paths
  const memoriesData = [
    {
      img: "image12.jpg", // Change extension to .png if needed
      caption: "Sweetest Moments! 📸✨"
    },
    {
      img: "image26.jpg",
      caption: "Relaxing With The Vibes 🌸💖"
    },
    {
      img: "image25.jpg",
      caption: "Shining Like The Stars ⭐🎉"
    },
    {
      img: "image16.jpg",
      caption: "Cheers To A Great Year! 🥳💫"
    }
  ];

  const viewedIndices = new Set();
  let isCoreUnlocked = false;

  // Initially lock the heart button styling
  coreStar.style.opacity = "0.5";
  coreStar.style.cursor = "not-allowed";
  coreStar.style.filter = "grayscale(70%)";

  // Click Orbs to open Modal Photo
  memoryOrbs.forEach(orb => {
    orb.addEventListener('click', () => {
      const index = parseInt(orb.getAttribute('data-index'));
      const data = memoriesData[index];

      if (data) {
        modalImg.src = data.img;
        modalCaption.innerText = data.caption;
        photoModal.style.display = 'flex';

        // Mark viewed
        orb.classList.add('viewed');
        viewedIndices.add(index);

        checkAllViewed();
      }
    });
  });

  // Close Photo Modal
  function hideModal() {
    photoModal.style.display = 'none';
  }

  closeModal.addEventListener('click', hideModal);
  photoModal.addEventListener('click', (e) => {
    if (e.target === photoModal) {
      hideModal();
    }
  });

  // Check if all 4 memory photos have been checked
  function checkAllViewed() {
    const remaining = memoryOrbs.length - viewedIndices.size;
    
    if (remaining > 0) {
      instructionText.innerText = `🔮 Check all 4 memory orbs to unlock! (${remaining} remaining)`;
    } else {
      isCoreUnlocked = true;
      instructionText.innerText = "✨ All memories unlocked! Click the glowing center heart! 💖";
      
      // Unlock the heart button appearance
      coreStar.style.opacity = "1";
      coreStar.style.cursor = "pointer";
      coreStar.style.filter = "none";
      coreStar.style.transform = "scale(1.1)";
    }
  }

  // Click Central Glowing Heart (Works ONLY after checking all 4 photos)
  coreStar.addEventListener('click', () => {
    if (!isCoreUnlocked) {
      // Shake instruction text if clicked early
      instructionText.style.color = "#ff4757";
      setTimeout(() => {
        instructionText.style.color = "#ffeaa7";
      }, 1000);
      return;
    }

    finalCard.style.display = 'block';
    finalCard.scrollIntoView({ behavior: 'smooth' });
    triggerFireworks();
  });

  // --- BACKGROUND FIREWORKS CANVAS ENGINE ---
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const particles = [];
  const colors = ['#ff2a6d', '#fffa65', '#32ff7e', '#00f5d4', '#9d4edd', '#ff9e00'];

  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.gravity = 0.08;
      this.alpha = 1;
      this.decay = Math.random() * 0.02 + 0.01;
    }

    update() {
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function triggerFireworks() {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const x = Math.random() * canvas.width;
        const y = Math.random() * (canvas.height * 0.6);
        for (let p = 0; p < 60; p++) {
          particles.push(new Particle(x, y));
        }
      }, i * 250);
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw();
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }

    requestAnimationFrame(animate);
  }
  animate();
});