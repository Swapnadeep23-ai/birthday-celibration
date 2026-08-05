document.addEventListener('DOMContentLoaded', () => {
  const cake = document.getElementById('cake');
  const blowBtn = document.getElementById('blowBtn');
  const flames = document.querySelectorAll('.flame');
  const windOverlay = document.getElementById('windOverlay');
  const darkOverlay = document.querySelector('.dark-overlay');

  // Lock Screen Elements
  const lockScreen = document.getElementById('lockScreen');
  const passcodeInput = document.getElementById('passcodeInput');
  const unlockBtn = document.getElementById('unlockBtn');
  const errorMsg = document.getElementById('errorMsg');
  const lockCard = document.querySelector('.lock-card');

  // Animated Cake Elements
  const cakeText = document.querySelector('.cake-text');
  const frosting = document.querySelector('.frosting');
  const face = document.querySelector('.face');
  const sprinklesBottom = document.querySelector('.sprinkles-bottom');
  const candles = document.querySelectorAll('.candle');

  // Secret Code
  const SECRET_CODE = "AS140421J298166";

  // Next Page URL
  const nextPageUrl = "wish.html";

  // --- TRIGGER CAKE ANIMATIONS ---
  function startCakeAnimation() {
    darkOverlay.classList.add('active');
    cakeText.classList.add('animate');
    frosting.classList.add('animate');
    face.classList.add('animate');
    sprinklesBottom.classList.add('animate');
    
    candles.forEach(candle => candle.classList.add('animate'));
    flames.forEach(flame => flame.classList.add('animate'));
    
    blowBtn.classList.add('animate');
  }

  // --- PASSCODE LOGIC ---
  function checkPasscode() {
    const entered = passcodeInput.value.trim();

    if (entered === SECRET_CODE) {
      errorMsg.style.display = 'none';
      unlockBtn.innerText = "Unlocked! ✨";
      unlockBtn.style.background = "#32ff7e";
      unlockBtn.style.color = "#000";

      // Fade out lock screen and trigger cake animation
      setTimeout(() => {
        lockScreen.classList.add('unlocked');
        startCakeAnimation();
      }, 400);
    } else {
      errorMsg.style.display = 'block';
      lockCard.classList.remove('shake');
      void lockCard.offsetWidth; // Reflow for animation reset
      lockCard.classList.add('shake');
      passcodeInput.value = '';
      passcodeInput.focus();
    }
  }

  unlockBtn.addEventListener('click', checkPasscode);

  passcodeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      checkPasscode();
    }
  });

  // --- WIND & BLOWING STORM LOGIC ---
  function generateOrganicWindSVG() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "wind-svg-layer");
    svg.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);

    const lineCount = Math.floor(Math.random() * 8) + 18;

    for (let i = 0; i < lineCount; i++) {
      const path = document.createElementNS(svgNS, "path");
      
      const startX = window.innerWidth + Math.random() * 200;
      const startY = Math.random() * window.innerHeight;
      
      const controlX1 = window.innerWidth * 0.7 + (Math.random() - 0.5) * 300;
      const controlY1 = startY + (Math.random() - 0.5) * 250;
      
      const controlX2 = window.innerWidth * 0.3 + (Math.random() - 0.5) * 300;
      const controlY2 = startY + (Math.random() - 0.5) * 250;
      
      const endX = -200 - Math.random() * 200;
      const endY = startY + (Math.random() - 0.5) * 180;

      const d = `M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`;
      
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "rgba(255, 255, 255, 0.85)");
      
      const strokeWidth = (Math.random() * 6.5 + 1.5).toFixed(1);
      const strokeDash = Math.floor(Math.random() * 200 + 150);
      
      path.setAttribute("stroke-width", strokeWidth);
      path.setAttribute("stroke-dasharray", `${strokeDash} ${strokeDash * 1.5}`);
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("class", "wind-curve-path");

      path.style.animationDelay = `${(Math.random() * 1.2).toFixed(2)}s`;
      path.style.animationDuration = `${(Math.random() * 1.5 + 2.5).toFixed(2)}s`;

      svg.appendChild(path);
    }

    windOverlay.appendChild(svg);
  }

  function triggerStormAndOpenNewPage() {
    blowBtn.classList.add('hide');

    windOverlay.innerHTML = '';
    generateOrganicWindSVG();

    for (let j = 0; j < 25; j++) {
      const particle = document.createElement('div');
      particle.classList.add('debris-particle');

      const size = Math.random() * 6 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.top = `${Math.random() * 90}%`;
      particle.style.setProperty('--drift-y', `${(Math.random() - 0.5) * 100}px`);
      particle.style.animationDelay = `${Math.random() * 1.5}s`;

      windOverlay.appendChild(particle);
    }

    setTimeout(() => {
      flames.forEach(flame => {
        flame.classList.add('out');
      });
      cake.classList.add('wind-hit');
    }, 450);

    setTimeout(() => {
      cake.classList.add('blown-away');
    }, 950);

    setTimeout(() => {
      window.location.href = nextPageUrl;
    }, 2800);
  }

  blowBtn.addEventListener('click', triggerStormAndOpenNewPage);
  cake.addEventListener('click', triggerStormAndOpenNewPage);
});