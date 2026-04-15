/* ═══════════════════════════════════════════════════
   Neural Network Particle Canvas + Shared Utilities
═══════════════════════════════════════════════════ */

// ── Neural Network Particles ──────────────────────
class NeuralNetwork {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.nodes = [];
    this.mouse = { x: null, y: null };
    this.animationId = null;
    this.resize();
    this.init();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    this.nodes = [];
    const count = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 14000));
    for (let i = 0; i < count; i++) {
      this.nodes.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.3,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        color: Math.random() > 0.7 ? '#a855f7' : Math.random() > 0.5 ? '#0066ff' : '#00f5ff',
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => { this.resize(); this.init(); });
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }

  drawConnection(n1, n2, opacity) {
    const dist = Math.hypot(n2.x - n1.x, n2.y - n1.y);
    if (dist > 160) return;
    const alpha = (1 - dist / 160) * opacity * 0.35;
    const grad = this.ctx.createLinearGradient(n1.x, n1.y, n2.x, n2.y);
    grad.addColorStop(0, n1.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba').replace('#', 'rgba(').replace(/([0-9a-f]{2})/gi, (m) => parseInt(m, 16) + ','));
    // Simpler approach
    this.ctx.beginPath();
    this.ctx.moveTo(n1.x, n1.y);
    this.ctx.lineTo(n2.x, n2.y);
    this.ctx.strokeStyle = `rgba(0, 200, 255, ${alpha})`;
    this.ctx.lineWidth = 0.5;
    this.ctx.stroke();
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Update nodes
    for (const node of this.nodes) {
      node.x += node.vx;
      node.y += node.vy;
      node.pulse += node.pulseSpeed;

      // Bounce
      if (node.x < 0 || node.x > this.canvas.width) node.vx *= -1;
      if (node.y < 0 || node.y > this.canvas.height) node.vy *= -1;

      // Mouse attraction
      if (this.mouse.x !== null) {
        const dx = this.mouse.x - node.x;
        const dy = this.mouse.y - node.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          node.vx += dx * 0.00006;
          node.vy += dy * 0.00006;
        }
      }

      // Speed limit
      const speed = Math.hypot(node.vx, node.vy);
      if (speed > 0.8) { node.vx *= 0.98; node.vy *= 0.98; }
    }

    // Draw connections
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dist = Math.hypot(this.nodes[j].x - this.nodes[i].x, this.nodes[j].y - this.nodes[i].y);
        if (dist < 160) {
          const alpha = (1 - dist / 160) * 0.3;
          this.ctx.beginPath();
          this.ctx.moveTo(this.nodes[i].x, this.nodes[i].y);
          this.ctx.lineTo(this.nodes[j].x, this.nodes[j].y);
          this.ctx.strokeStyle = `rgba(0, 200, 255, ${alpha})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    // Draw nodes
    for (const node of this.nodes) {
      const pulse = Math.sin(node.pulse) * 0.3 + 0.7;
      const r = node.radius * pulse;
      
      // Glow
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, r * 3, 0, Math.PI * 2);
      const grd = this.ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 3);
      const hex = node.color === '#00f5ff' ? '0,245,255' : node.color === '#a855f7' ? '168,85,247' : '0,102,255';
      grd.addColorStop(0, `rgba(${hex}, ${0.15 * pulse})`);
      grd.addColorStop(1, `rgba(${hex}, 0)`);
      this.ctx.fillStyle = grd;
      this.ctx.fill();

      // Core
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      this.ctx.fillStyle = node.color;
      this.ctx.globalAlpha = node.opacity * pulse;
      this.ctx.fill();
      this.ctx.globalAlpha = 1;
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }
}

// ── Scroll Animations ──────────────────────────────
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
}

// ── Navbar Active Link ─────────────────────────────
function initNavbar() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // Mobile toggle
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.classList.toggle('active');
    });
  }

  // Scroll shadow
  window.addEventListener('scroll', () => {
    const nav = document.querySelector('.nav');
    if (nav) {
      nav.style.boxShadow = window.scrollY > 20
        ? '0 4px 30px rgba(0,0,0,0.5), 0 0 20px rgba(0,245,255,0.05)'
        : '';
    }
  });
}

// ── Counter Animation ──────────────────────────────
function animateCounter(el, target, duration = 2000, suffix = '') {
  const start = performance.now();
  const from = parseInt(el.textContent) || 0;
  
  const update = (time) => {
    const elapsed = time - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(from + (target - from) * eased);
    el.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  
  requestAnimationFrame(update);
}

// ── Progress Bar Animate ───────────────────────────
function animateProgressBars() {
  document.querySelectorAll('.progress-bar-fill[data-width]').forEach(bar => {
    setTimeout(() => {
      bar.style.width = bar.dataset.width + '%';
    }, 300);
  });
}

// ── Typing Effect ──────────────────────────────────
function typeText(el, text, speed = 50) {
  el.textContent = '';
  let i = 0;
  const type = () => {
    if (i < text.length) {
      el.textContent += text[i++];
      setTimeout(type, speed);
    }
  };
  type();
}

// ── Toast Notification ─────────────────────────────
function showToast(message, type = 'info') {
  const colors = { info: '#00f5ff', success: '#00ff88', error: '#ff3366', warn: '#ff8c00' };
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 2rem; right: 2rem; z-index: 9999;
    padding: 1rem 1.5rem; border-radius: 10px;
    background: rgba(10,15,35,0.95); backdrop-filter: blur(20px);
    border: 1px solid ${colors[type]}; color: ${colors[type]};
    font-family: 'Rajdhani', sans-serif; font-size: 0.9rem;
    box-shadow: 0 0 20px ${colors[type]}40;
    transform: translateX(120%); transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; });
  setTimeout(() => {
    toast.style.transform = 'translateX(120%)';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ── Init on DOM Ready ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  new NeuralNetwork('neural-canvas');
  initScrollAnimations();
  initNavbar();
  animateProgressBars();
});
