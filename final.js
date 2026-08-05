document.addEventListener('DOMContentLoaded', () => {
  const surpriseBtn = document.getElementById('surpriseBtn');
  const heartsContainer = document.getElementById('heartsContainer');

  // Next page redirection for the surprise
  const surprisePageUrl = "surprise.html";

  // Exact Date and Time of Birth: August 9, 2005 at 9:15 PM (21:15)
  const birthDate = new Date("August 9, 2005 21:15:00");

  function updateTimer() {
    const now = new Date();

    // Calculating exact chronological time passed since birth
    let years = now.getFullYear() - birthDate.getFullYear();
    let months = now.getMonth() - birthDate.getMonth();
    let days = now.getDate() - birthDate.getDate();
    let hours = now.getHours() - birthDate.getHours();
    let minutes = now.getMinutes() - birthDate.getMinutes();
    let seconds = now.getSeconds() - birthDate.getSeconds();

    // Adjust negative values across time units
    if (seconds < 0) {
      seconds += 60;
      minutes--;
    }
    if (minutes < 0) {
      minutes += 60;
      hours--;
    }
    if (hours < 0) {
      hours += 24;
      days--;
    }
    if (days < 0) {
      const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthLastDay;
      months--;
    }
    if (months < 0) {
      months += 12;
      years--;
    }

    const weeks = Math.floor(days / 7);
    const remDays = days % 7;

    // Update DOM
    document.getElementById('years').innerText = years;
    document.getElementById('months').innerText = months;
    document.getElementById('weeks').innerText = weeks;
    document.getElementById('days').innerText = remDays;
    document.getElementById('hours').innerText = hours < 10 ? '0' + hours : hours;
    document.getElementById('minutes').innerText = minutes < 10 ? '0' + minutes : minutes;
    document.getElementById('seconds').innerText = seconds < 10 ? '0' + seconds : seconds;
  }

  setInterval(updateTimer, 1000);
  updateTimer();

  // Redirect to new page when button is clicked
  surpriseBtn.addEventListener('click', () => {
    window.location.href = surprisePageUrl;
  });

  // Smooth Floating Background Icons
  function createHeart() {
    if (heartsContainer.childElementCount > 25) return;

    const heart = document.createElement('div');
    heart.classList.add('heart');
    const icons = ['💖', '🎈', '✨', '🎉', '⭐'];
    heart.innerText = icons[Math.floor(Math.random() * icons.length)];
    heart.style.left = Math.random() * 95 + 'vw';
    
    const duration = Math.random() * 2 + 4;
    heart.style.animationDuration = duration + 's';
    
    heartsContainer.appendChild(heart);

    setTimeout(() => { heart.remove(); }, duration * 1000);
  }

  setInterval(createHeart, 500);
});