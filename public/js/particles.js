// Particle animation for auth screen
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.emojis = ['🐉', '🐢', '🦊', '🐲', '🌟', '🔴', '🌺', '⭐', '🦅', '🐠'];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.init();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    for (let i = 0; i < 25; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    return {
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -Math.random() * 0.5 - 0.2,
      size: Math.random() * 16 + 12,
      emoji: this.emojis[Math.floor(Math.random() * this.emojis.length)],
      opacity: Math.random() * 0.4 + 0.1,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 2,
    };
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;

      if (p.y < -30) {
        p.y = this.canvas.height + 30;
        p.x = Math.random() * this.canvas.width;
      }
      if (p.x < -30) p.x = this.canvas.width + 30;
      if (p.x > this.canvas.width + 30) p.x = -30;

      this.ctx.save();
      this.ctx.globalAlpha = p.opacity;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.font = `${p.size}px serif`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(p.emoji, 0, 0);
      this.ctx.restore();
    });

    requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.particles = [];
  }
}

let particleSystem = null;

function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (canvas && !particleSystem) {
    particleSystem = new ParticleSystem(canvas);
  }
}

function destroyParticles() {
  if (particleSystem) {
    particleSystem.destroy();
    particleSystem = null;
  }
}

document.addEventListener('DOMContentLoaded', initParticles);
