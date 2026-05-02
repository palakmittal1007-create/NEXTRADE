/* =============================================
   NEXTRADE — PREMIUM STOCK MARKET WEBSITE
   JavaScript: Animations, Canvas, Charts & Interactions
============================================= */

// ============ UTILITY: Wait for DOM ============
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroCanvas();
  initScrollAnimations();
  initSparklines();
  initStockChart();
  initChartTabs();
  initCountUp();
  initNewsletterForm();
});


/* =============================================
   1. NAVIGATION
============================================= */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('navHamburger');
  const navLinks = document.getElementById('navLinks');

  // Scroll effect — add glass bg on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close mobile menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });
}


/* =============================================
   2. HERO CANVAS — Particles + Grid + Glow
============================================= */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  let mouse = { x: -1000, y: -1000 };

  // Resize canvas to fill hero section
  function resize() {
    const hero = document.getElementById('hero');
    width = canvas.width = hero.offsetWidth;
    height = canvas.height = hero.offsetHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  // Track mouse for interactive glow
  document.getElementById('hero').addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  // Particle class
  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.5 + 0.1;
      // Green or cyan or purple tint
      const colors = ['0, 255, 163', '0, 198, 255', '168, 85, 247'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Wrap around
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;

      // Mouse interaction — glow near cursor
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        this.opacity = Math.min(1, this.opacity + 0.02);
        this.size = Math.min(4, this.size + 0.05);
      } else {
        this.opacity = Math.max(0.1, this.opacity - 0.005);
        this.size = Math.max(0.5, this.size - 0.01);
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles
  const particleCount = Math.min(120, Math.floor((width * height) / 8000));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  // Draw grid lines
  function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
    ctx.lineWidth = 1;
    const gridSize = 60;

    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  // Draw animated line chart in background
  let chartOffset = 0;
  function drawBackgroundChart() {
    chartOffset += 0.3;
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(0, 255, 163, 0.06)';
    ctx.lineWidth = 2;

    const baseY = height * 0.55;
    const amplitude = height * 0.15;

    for (let x = 0; x <= width; x += 3) {
      const y = baseY +
        Math.sin((x + chartOffset) * 0.008) * amplitude * 0.6 +
        Math.sin((x + chartOffset) * 0.015) * amplitude * 0.3 +
        Math.sin((x + chartOffset) * 0.003) * amplitude * 0.4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Gradient fill beneath line
    const gradient = ctx.createLinearGradient(0, baseY - amplitude, 0, height);
    gradient.addColorStop(0, 'rgba(0, 255, 163, 0.03)');
    gradient.addColorStop(1, 'rgba(0, 255, 163, 0)');
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  // Draw mouse glow
  function drawMouseGlow() {
    if (mouse.x < 0 || mouse.y < 0) return;
    const grd = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 200);
    grd.addColorStop(0, 'rgba(0, 255, 163, 0.04)');
    grd.addColorStop(1, 'rgba(0, 255, 163, 0)');
    ctx.fillStyle = grd;
    ctx.fillRect(mouse.x - 200, mouse.y - 200, 400, 400);
  }

  // Connect nearby particles with lines
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const opacity = (1 - dist / 120) * 0.08;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0, 255, 163, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    drawGrid();
    drawBackgroundChart();
    drawMouseGlow();

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawConnections();

    requestAnimationFrame(animate);
  }

  animate();
}


/* =============================================
   3. SCROLL ANIMATIONS
============================================= */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.getAttribute('data-delay') || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, parseInt(delay));
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}


/* =============================================
   4. SPARKLINES (Mini charts in stock cards)
============================================= */
function initSparklines() {
  const sparklines = document.querySelectorAll('.stock-sparkline');

  sparklines.forEach(container => {
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    const rect = container.getBoundingClientRect();
    canvas.width = rect.width || 260;
    canvas.height = rect.height || 40;

    const isUp = container.getAttribute('data-trend') === 'up';
    const color = isUp ? '0, 255, 163' : '255, 71, 87';

    // Generate random data points
    const points = [];
    const numPoints = 30;
    let val = 50;
    for (let i = 0; i < numPoints; i++) {
      val += (Math.random() - (isUp ? 0.4 : 0.6)) * 8;
      val = Math.max(10, Math.min(90, val));
      points.push(val);
    }

    // Normalize
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min || 1;
    const normalized = points.map(p => ((p - min) / range));

    // Draw
    const w = canvas.width;
    const h = canvas.height;
    const pad = 2;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${color}, 0.8)`;
    ctx.lineWidth = 1.5;

    normalized.forEach((val, i) => {
      const x = (i / (numPoints - 1)) * w;
      const y = h - pad - val * (h - pad * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Fill gradient beneath line
    const lastX = w;
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, `rgba(${color}, 0.15)`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);

    ctx.lineTo(lastX, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
  });
}


/* =============================================
   5. MAIN STOCK CHART (Section 4)
============================================= */
function initStockChart() {
  const canvas = document.getElementById('stockChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Set canvas size
  function resizeChart() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = canvas.offsetHeight || 380;
  }
  resizeChart();
  window.addEventListener('resize', () => {
    resizeChart();
    drawChart(currentData, currentColor);
  });

  // Stock data sets (simulated)
  const stockData = {
    NVDA: generateStockData(100, 0.55),
    AAPL: generateStockData(100, 0.52),
    TSLA: generateStockData(100, 0.45),
    MSFT: generateStockData(100, 0.54)
  };

  const stockColors = {
    NVDA: { line: '#00ffa3', fill1: 'rgba(0, 255, 163, 0.2)', fill2: 'rgba(0, 255, 163, 0)' },
    AAPL: { line: '#00c6ff', fill1: 'rgba(0, 198, 255, 0.2)', fill2: 'rgba(0, 198, 255, 0)' },
    TSLA: { line: '#ff4757', fill1: 'rgba(255, 71, 87, 0.2)', fill2: 'rgba(255, 71, 87, 0)' },
    MSFT: { line: '#a855f7', fill1: 'rgba(168, 85, 247, 0.2)', fill2: 'rgba(168, 85, 247, 0)' }
  };

  let currentData = stockData.NVDA;
  let currentColor = stockColors.NVDA;
  let animationProgress = 0;
  let animFrame = null;

  function generateStockData(count, bias) {
    const data = [];
    let val = 50;
    for (let i = 0; i < count; i++) {
      val += (Math.random() - (1 - bias)) * 4;
      val = Math.max(5, Math.min(95, val));
      data.push(val);
    }
    return data;
  }

  function drawChart(data, colors) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw horizontal grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = (h / 5) * i + h / 10;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Normalize data
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const pad = 20;
    const drawCount = Math.floor(data.length * animationProgress);

    if (drawCount < 2) return;

    // Draw the line
    ctx.beginPath();
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    let lastX, lastY;
    for (let i = 0; i < drawCount; i++) {
      const x = (i / (data.length - 1)) * w;
      const y = h - pad - ((data[i] - min) / range) * (h - pad * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      lastX = x;
      lastY = y;
    }
    ctx.stroke();

    // Glowing dot at the end
    if (lastX !== undefined) {
      ctx.beginPath();
      ctx.arc(lastX, lastY, 5, 0, Math.PI * 2);
      ctx.fillStyle = colors.line;
      ctx.fill();

      // Glow
      ctx.beginPath();
      ctx.arc(lastX, lastY, 12, 0, Math.PI * 2);
      ctx.fillStyle = colors.fill1;
      ctx.fill();
    }

    // Fill area beneath line
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, colors.fill1);
    gradient.addColorStop(1, colors.fill2);

    ctx.lineTo(lastX, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  // Animate chart drawing
  function animateChart() {
    if (animFrame) cancelAnimationFrame(animFrame);
    animationProgress = 0;

    function step() {
      animationProgress += 0.02;
      if (animationProgress > 1) animationProgress = 1;
      drawChart(currentData, currentColor);

      if (animationProgress < 1) {
        animFrame = requestAnimationFrame(step);
      }
    }
    step();
  }

  // Observe when chart section comes into view
  const chartSection = document.getElementById('charts');
  const chartObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      animateChart();
      chartObserver.unobserve(chartSection);
    }
  }, { threshold: 0.3 });
  chartObserver.observe(chartSection);

  // Expose for tab switching
  window.switchChart = function (stock) {
    currentData = stockData[stock];
    currentColor = stockColors[stock];
    animateChart();
  };
}


/* =============================================
   6. CHART TAB & TIMEFRAME CONTROLS
============================================= */
function initChartTabs() {
  const stockInfo = {
    NVDA: { name: 'NVIDIA Corp.', price: '$875.28', change: '+5.67% today', dir: 'up', open: '$828.40', high: '$881.15', low: '$820.92', vol: '48.2M' },
    AAPL: { name: 'Apple Inc.', price: '$189.84', change: '+2.34% today', dir: 'up', open: '$185.20', high: '$191.05', low: '$184.60', vol: '52.3M' },
    TSLA: { name: 'Tesla Inc.', price: '$248.42', change: '-1.12% today', dir: 'down', open: '$252.10', high: '$255.80', low: '$246.30', vol: '31.5M' },
    MSFT: { name: 'Microsoft', price: '$415.56', change: '+1.89% today', dir: 'up', open: '$408.30', high: '$418.25', low: '$406.10', vol: '26.8M' }
  };

  // Stock tabs
  document.querySelectorAll('.chart-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const stock = tab.getAttribute('data-stock');
      const info = stockInfo[stock];

      // Update displayed info
      document.querySelector('.chart-stock-name').textContent = info.name;
      document.querySelector('.chart-stock-price').textContent = info.price;

      const changeEl = document.querySelector('.chart-stock-change');
      changeEl.textContent = info.change;
      changeEl.className = 'chart-stock-change ' + info.dir;

      // Update overlay stats
      const overlayValues = document.querySelectorAll('.overlay-value');
      overlayValues[0].textContent = info.open;
      overlayValues[1].textContent = info.high;
      overlayValues[2].textContent = info.low;
      overlayValues[3].textContent = info.vol;

      // Switch chart
      if (window.switchChart) window.switchChart(stock);
    });
  });

  // Timeframe buttons
  document.querySelectorAll('.timeframe-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.timeframe-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // Re-animate chart for visual feedback
      const activeTab = document.querySelector('.chart-tab.active');
      if (activeTab && window.switchChart) {
        window.switchChart(activeTab.getAttribute('data-stock'));
      }
    });
  });
}


/* =============================================
   7. COUNT-UP ANIMATION (Hero Stats)
============================================= */
function initCountUp() {
  const statNumbers = document.querySelectorAll('.stat-number');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        animateCount(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => observer.observe(el));

  function animateCount(el, target) {
    const duration = 2000;
    const start = performance.now();

    // Determine display format
    const isPercentage = el.textContent.includes('%');
    const isMoney = target >= 100000;

    function update(timestamp) {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      if (isMoney) {
        el.textContent = '$' + (current / 1000000).toFixed(1) + 'M+';
      } else if (isPercentage) {
        el.textContent = current + '%';
      } else {
        el.textContent = current + '+';
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }
}


/* =============================================
   8. NEWSLETTER FORM
============================================= */
function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newsletterEmail');
    const btn = document.getElementById('newsletterSubmit');

    if (input.value) {
      // Simulate success
      btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>';
      btn.style.background = 'rgba(0, 255, 163, 0.3)';
      input.value = '';
      input.placeholder = 'Subscribed! 🎉';

      setTimeout(() => {
        btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
        btn.style.background = '';
        input.placeholder = 'Enter your email';
      }, 3000);
    }
  });
}


/* =============================================
   9. SMOOTH SCROLL for anchor links
============================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
