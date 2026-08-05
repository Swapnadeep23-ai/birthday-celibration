document.addEventListener('DOMContentLoaded', () => {
  const starsContainer = document.getElementById('starsContainer');
  const celebrateBtn = document.getElementById('celebrateBtn');

  // Next Page Destination
  const cakePageUrl = "cake.html";

  // Mega Dual Corner Party Popper Blast
  if (celebrateBtn) {
    celebrateBtn.addEventListener('click', () => {
      const popperIcons = ['🎉', '✨', '🎈', '💖', '⭐', '🎊', '🌸', '🥳', '🎂', '🥂', '💫', '🎊', '🎀'];
      
      // Wave 1: Immediate massive burst (70 particles per side = 140 total)
      launchCornerCannon('left', popperIcons, 70);
      launchCornerCannon('right', popperIcons, 70);

      // Wave 2: Staggered second burst after 150ms for continuous screen coverage
      setTimeout(() => {
        launchCornerCannon('left', popperIcons, 50);
        launchCornerCannon('right', popperIcons, 50);
      }, 150);

      // Transition to cake page after the full fireworks display
      setTimeout(() => {
        window.location.href = cakePageUrl;
      }, 1400);
    });
  }

  // High-Density Corner Cannon Function
  function launchCornerCannon(side, icons, count) {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    // Origin points at lower screen corners
    const originX = side === 'left' ? 30 : screenWidth - 30;
    const originY = screenHeight - 15;

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.classList.add('popper-particle');
      
      // Mix emoji particles with extra colorful text sprinkles
      if (Math.random() > 0.3) {
        particle.innerText = icons[Math.floor(Math.random() * icons.length)];
      } else {
        const sprinkles = ['✦', '★', '⚡', '♦', '✿', '●', '▲'];
        particle.innerText = sprinkles[Math.floor(Math.random() * sprinkles.length)];
        const colors = ['#ff3366', '#fffa65', '#32ff7e', '#18dcff', '#7d5fff', '#ff9f1a'];
        particle.style.color = colors[Math.floor(Math.random() * colors.length)];
      }

      particle.style.left = originX + 'px';
      particle.style.top = originY + 'px';

      // Wide angle trajectories covering full screen height and center crossover
      const minAngle = side === 'left' ? -88 : -165;
      const maxAngle = side === 'left' ? -15 : -92;
      const angleRad = (Math.random() * (maxAngle - minAngle) + minAngle) * (Math.PI / 180);

      // Ultra velocity boost to shoot high above top boundary
      const power = Math.random() * 0.55 + 0.8;
      const vx = Math.cos(angleRad) * screenWidth * 0.7 * power;
      const vy = Math.sin(angleRad) * screenHeight * 1.35 * power;

      particle.style.setProperty('--vx', `${vx}px`);
      particle.style.setProperty('--vy', `${vy}px`);

      document.body.appendChild(particle);

      setTimeout(() => particle.remove(), 1800);
    }
  }

  // Floating background ambient sparkles
  function createParticle() {
    if (!starsContainer || starsContainer.childElementCount > 30) return;

    const particle = document.createElement('div');
    particle.classList.add('star');

    const icons = ['✨', '⭐', '💖', '🌸', '💫'];
    particle.innerText = icons[Math.floor(Math.random() * icons.length)];
    particle.style.left = Math.random() * 95 + 'vw';

    const duration = Math.random() * 3 + 4;
    particle.style.animationDuration = duration + 's';

    starsContainer.appendChild(particle);

    setTimeout(() => particle.remove(), duration * 1000);
  }

  setInterval(createParticle, 400);
});