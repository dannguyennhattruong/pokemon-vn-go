// Day/Night Cycle + Weather System

class WorldClock {
  constructor() {
    this.update();
    setInterval(() => this.update(), 60000); // update every minute
  }

  update() {
    const hour = new Date().getHours();

    // Time of day
    if (hour >= 6 && hour < 12) this.timeOfDay = 'morning';
    else if (hour >= 12 && hour < 17) this.timeOfDay = 'afternoon';
    else if (hour >= 17 && hour < 20) this.timeOfDay = 'evening';
    else this.timeOfDay = 'night';

    this.hour = hour;
    this.isDark = hour < 6 || hour >= 19;

    // Simulated weather (changes every 3 hours based on hour)
    const weatherSeed = Math.floor(hour / 3) + new Date().getDate();
    const weatherRoll = (weatherSeed * 7919) % 100;

    if (weatherRoll < 40) this.weather = 'clear';
    else if (weatherRoll < 60) this.weather = 'cloudy';
    else if (weatherRoll < 80) this.weather = 'rain';
    else if (weatherRoll < 90) this.weather = 'storm';
    else this.weather = 'fog';

    this.applyMapOverlay();
    this.updateWeatherUI();
  }

  applyMapOverlay() {
    let overlay = document.getElementById('map-time-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'map-time-overlay';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none;transition:background 3s ease';
      const mapEl = document.getElementById('map');
      if (mapEl) mapEl.parentNode.insertBefore(overlay, mapEl.nextSibling);
    }

    // Time overlay
    const timeColors = {
      morning: 'rgba(255, 200, 100, 0.05)',
      afternoon: 'rgba(0, 0, 0, 0)',
      evening: 'rgba(255, 100, 50, 0.08)',
      night: 'rgba(0, 0, 40, 0.25)',
    };

    // Weather overlay
    const weatherColors = {
      clear: 'rgba(0,0,0,0)',
      cloudy: 'rgba(100, 100, 120, 0.08)',
      rain: 'rgba(50, 50, 80, 0.12)',
      storm: 'rgba(20, 20, 40, 0.2)',
      fog: 'rgba(200, 200, 200, 0.1)',
    };

    overlay.style.background = `${timeColors[this.timeOfDay]}, ${weatherColors[this.weather]}`;

    // Rain effect
    let rainEl = document.getElementById('map-rain-overlay');
    if (this.weather === 'rain' || this.weather === 'storm') {
      if (!rainEl) {
        rainEl = document.createElement('div');
        rainEl.id = 'map-rain-overlay';
        rainEl.style.cssText = `position:fixed;inset:0;z-index:3;pointer-events:none;
          background:repeating-linear-gradient(transparent 0px, transparent 18px, rgba(150,180,255,0.04) 18px, rgba(150,180,255,0.04) 20px);
          animation:rain-fall 0.6s linear infinite`;
        overlay.parentNode.insertBefore(rainEl, overlay.nextSibling);
      }
      rainEl.style.display = 'block';
    } else if (rainEl) {
      rainEl.style.display = 'none';
    }
  }

  updateWeatherUI() {
    let el = document.getElementById('hud-weather');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hud-weather';
      el.style.cssText = 'position:fixed;top:58px;right:12px;z-index:1000;font-size:0.7rem;color:rgba(255,255,255,0.5);display:flex;align-items:center;gap:0.3rem;background:rgba(10,10,26,0.7);padding:0.2rem 0.5rem;border-radius:10px;backdrop-filter:blur(10px)';
      document.getElementById('game-screen')?.appendChild(el);
    }

    const weatherIcons = { clear: '☀️', cloudy: '⛅', rain: '🌧️', storm: '⛈️', fog: '🌫️' };
    const timeIcons = { morning: '🌅', afternoon: '☀️', evening: '🌇', night: '🌙' };

    el.innerHTML = `${timeIcons[this.timeOfDay]} ${weatherIcons[this.weather]}`;
  }

  // Get spawn type boost based on weather
  getTypeBoosts() {
    const boosts = {};

    // Weather boosts
    switch (this.weather) {
      case 'rain': boosts.water = 2.0; boosts.wind = 1.5; break;
      case 'storm': boosts.water = 2.5; boosts.wind = 2.0; boosts.fire = 0.5; break;
      case 'clear': boosts.fire = 1.5; boosts.earth = 1.3; break;
      case 'fog': boosts.spirit = 2.0; break;
      case 'cloudy': boosts.wind = 1.3; break;
    }

    // Night boosts
    if (this.isDark) {
      boosts.spirit = (boosts.spirit || 1) * 2;
      boosts.fire = (boosts.fire || 1) * 0.7;
    }

    return boosts;
  }
}

const worldClock = new WorldClock();
