/* ═══════════════════════════════════════════════════════════
   AXION AI — Enhanced Interaction Scripts
   Effects: Particle constellation canvas, custom magnetic
   cursor, 3D tilt cards, parallax, text scramble, animated
   counter with particles, button ripple, scroll progress,
   terminal typewriter, navbar shrink, smooth reveals
   ═══════════════════════════════════════════════════════════ */

/* ─── Custom cursor (dot + ring) ──────────────────────────── */
const cursorDot = document.createElement('div');
cursorDot.id = 'cursor-dot';
const cursorRing = document.createElement('div');
cursorRing.id = 'cursor-ring';
document.body.appendChild(cursorDot);
document.body.appendChild(cursorRing);

let mouseX = -100, mouseY = -100;
let ringX = -100, ringY = -100;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = `${mouseX}px`;
  cursorDot.style.top = `${mouseY}px`;
});

function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = `${ringX}px`;
  cursorRing.style.top = `${ringY}px`;
  requestAnimationFrame(animateRing);
}
animateRing();

document.addEventListener('mouseleave', () => {
  cursorDot.style.opacity = '0';
  cursorRing.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorDot.style.opacity = '1';
  cursorRing.style.opacity = '1';
});

/* ─── Third aurora blob ───────────────────────────────────── */
const auroraBlob = document.createElement('div');
auroraBlob.className = 'aurora-blob-3';
auroraBlob.setAttribute('aria-hidden', 'true');
document.body.appendChild(auroraBlob);

/* ─── Interactive particle constellation canvas ───────────── */
const canvas = document.getElementById('particle-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  let canvasMouseX = -9999, canvasMouseY = -9999;

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  document.addEventListener('mousemove', (e) => {
    canvasMouseX = e.clientX;
    canvasMouseY = e.clientY;
  });
  document.addEventListener('mouseleave', () => {
    canvasMouseX = -9999;
    canvasMouseY = -9999;
  });

  const PARTICLE_COUNT = Math.max(50, Math.min(140, Math.floor((window.innerWidth * window.innerHeight) / 12000)));
  const CONNECTION_DIST = 130;
  const MOUSE_RADIUS = 180;
  const COLORS = ['52,211,153', '34,211,238', '167,139,250', '255,255,255'];

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.1,
      pulseSpeed: Math.random() * 0.02 + 0.005,
      pulsePhase: Math.random() * Math.PI * 2,
    };
  }

  particles = Array.from({ length: PARTICLE_COUNT }, createParticle);

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    const time = performance.now() * 0.001;

    for (const p of particles) {
      // Mouse repulsion
      const dmx = p.x - canvasMouseX;
      const dmy = p.y - canvasMouseY;
      const distMouse = Math.sqrt(dmx * dmx + dmy * dmy);
      if (distMouse < MOUSE_RADIUS) {
        const force = (MOUSE_RADIUS - distMouse) / MOUSE_RADIUS * 0.015;
        p.vx += (dmx / distMouse) * force;
        p.vy += (dmy / distMouse) * force;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.995;
      p.vy *= 0.995;

      // Wrap around edges
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      // Pulsing alpha
      const pulse = Math.sin(time * p.pulseSpeed * 60 + p.pulsePhase) * 0.3 + 0.7;
      const drawAlpha = p.alpha * pulse;

      // Glow effect
      ctx.beginPath();
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grad.addColorStop(0, `rgba(${p.color},${drawAlpha})`);
      grad.addColorStop(1, `rgba(${p.color},0)`);
      ctx.fillStyle = grad;
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${drawAlpha * 1.5})`;
      ctx.fill();
    }

    // Connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(52,211,153,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Mouse connection lines
    if (canvasMouseX > 0) {
      for (const p of particles) {
        const dx = p.x - canvasMouseX;
        const dy = p.y - canvasMouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          const alpha = (1 - dist / MOUSE_RADIUS) * 0.3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(canvasMouseX, canvasMouseY);
          ctx.strokeStyle = `rgba(34,211,238,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  /* ─── Shooting meteors ─────────────────────────────────── */
  const meteors = [];
  function spawnMeteor() {
    meteors.push({
      x: Math.random() * W * 1.2,
      y: -20,
      len: Math.random() * 100 + 60,
      speed: Math.random() * 6 + 3,
      angle: Math.PI / 4 + (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.6 + 0.3,
      life: 0,
      maxLife: Math.random() * 50 + 30,
    });
  }

  function drawMeteors() {
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += Math.cos(m.angle) * m.speed;
      m.y += Math.sin(m.angle) * m.speed;
      m.life++;

      const fade = m.life > m.maxLife * 0.7
        ? 1 - (m.life - m.maxLife * 0.7) / (m.maxLife * 0.3)
        : 1;

      const tailX = m.x - Math.cos(m.angle) * m.len;
      const tailY = m.y - Math.sin(m.angle) * m.len;

      const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      grad.addColorStop(0, `rgba(52,211,153,0)`);
      grad.addColorStop(1, `rgba(52,211,153,${m.alpha * fade})`);

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(m.x, m.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (m.life >= m.maxLife) meteors.splice(i, 1);
    }

    if (Math.random() < 0.005) spawnMeteor();
    requestAnimationFrame(drawMeteors);
  }
  drawMeteors();
}

/* ─── Scroll fade-up reveals ──────────────────────────────── */
const fadeEls = document.querySelectorAll('.fade-up');

const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);

fadeEls.forEach((el) => fadeObserver.observe(el));

/* ─── Navbar shrink on scroll ─────────────────────────────── */
const topbar = document.querySelector('.topbar');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  if (topbar) {
    topbar.classList.toggle('scrolled', window.scrollY > 50);
  }
  lastScrollY = window.scrollY;
}, { passive: true });

/* ─── Metric counter with particle burst ──────────────────── */
const metricH3s = document.querySelectorAll('.metric h3[data-count]');

if (metricH3s.length) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        if (el.dataset.animated) return;
        el.dataset.animated = '1';

        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const isFloat = String(target).includes('.');
        const duration = 2000;
        const start = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Spring easing
          const eased = 1 - Math.pow(1 - progress, 4);
          const current = eased * target;

          el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            // Particle burst on completion
            createBurst(el);
          }
        }

        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.5 }
  );

  metricH3s.forEach((el) => counterObserver.observe(el));
}

function createBurst(el) {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 12; i++) {
    const dot = document.createElement('span');
    dot.style.cssText = `
      position: fixed;
      left: ${cx}px; top: ${cy}px;
      width: 4px; height: 4px;
      background: ${Math.random() > 0.5 ? '#34d399' : '#22d3ee'};
      border-radius: 50%;
      pointer-events: none;
      z-index: 9998;
    `;
    document.body.appendChild(dot);

    const angle = (Math.PI * 2 / 12) * i;
    const velocity = 40 + Math.random() * 30;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity;

    dot.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
    ], { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
      .onfinish = () => dot.remove();
  }
}

/* ─── Terminal typewriter (enhanced) ──────────────────────── */
const typedLine = document.querySelector('.typed-line');

if (typedLine) {
  const text = typedLine.dataset.text;
  let charIdx = 0;

  function typeNext() {
    if (charIdx <= text.length) {
      typedLine.textContent = text.slice(0, charIdx);
      charIdx++;
      setTimeout(typeNext, 35 + Math.random() * 40);
    } else {
      typedLine.style.borderRight = 'none';
      const outputs = document.querySelectorAll('.terminal-output');
      outputs.forEach((line, idx) => {
        line.style.opacity = '0';
        line.style.transform = 'translateX(-8px)';
        line.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        setTimeout(() => {
          line.style.opacity = '1';
          line.style.transform = 'translateX(0)';
        }, 300 + idx * 450);
      });
    }
  }

  document.querySelectorAll('.terminal-output').forEach((l) => (l.style.opacity = '0'));
  setTimeout(typeNext, 600);
}

/* ─── Mobile menu toggle ──────────────────────────────────── */
const menuBtn = document.querySelector('.menu-btn');
const mobileNav = document.getElementById('mobile-nav');

if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    menuBtn.classList.toggle('active');
  });
}

/* ─── 3D card tilt effect ─────────────────────────────────── */
const tiltCards = document.querySelectorAll(
  '.card, .feature-card, .testimonial-card, .agent-panel, .tech-card'
);

for (const card of tiltCards) {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 14;
    const rotateX = (y - 0.5) * -10;
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.01)`;

    // Update spotlight position
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

/* ─── Card spotlight glow ─────────────────────────────────── */
document.querySelectorAll('.card').forEach((card) => {
  if (!card.querySelector('.card-glow')) {
    const glow = document.createElement('div');
    glow.className = 'card-glow';
    card.appendChild(glow);
  }
});

/* ─── Animated gradient border on cards ───────────────────── */
const borderAngleStyle = document.createElement('style');

// Use @property for animating CSS custom properties
borderAngleStyle.textContent = `
  @property --border-angle {
    syntax: '<angle>';
    initial-value: 0deg;
    inherits: false;
  }
  .card {
    animation: border-rotate 4s linear infinite;
  }
  @keyframes border-rotate {
    to { --border-angle: 360deg; }
  }
`;
document.head.appendChild(borderAngleStyle);

/* ─── Button ripple effect ────────────────────────────────── */
document.querySelectorAll('.btn').forEach((btn) => {
  btn.style.position = 'relative';
  btn.style.overflow = 'hidden';

  btn.addEventListener('click', (e) => {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});

/* ─── Scroll progress bar ─────────────────────────────────── */
const scrollBar = document.createElement('div');
scrollBar.id = 'scroll-progress';
scrollBar.setAttribute('aria-hidden', 'true');
document.body.appendChild(scrollBar);

window.addEventListener(
  'scroll',
  () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollBar.style.width = `${progress}%`;
  },
  { passive: true }
);

/* ─── Smooth anchor links ─────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ─── Menu button hamburger → X animation ─────────────────── */
const menuStyle = document.createElement('style');
menuStyle.textContent = `
  .menu-btn.active span:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }
  .menu-btn.active span:nth-child(2) {
    opacity: 0;
    transform: scaleX(0);
  }
  .menu-btn.active span:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }
`;
document.head.appendChild(menuStyle);

/* ─── Hero text scramble effect ───────────────────────────── */
const heroH1 = document.querySelector('.hero-content h1');
if (heroH1) {
  const glitchSpan = heroH1.querySelector('.glitch');
  if (glitchSpan) {
    const finalText = glitchSpan.textContent;
    const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01234789!@#$%&';
    const TOTAL_FRAMES = 50;
    let frame = 0;

    function scramble() {
      glitchSpan.textContent = finalText
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' ';
          const reveal = (frame / TOTAL_FRAMES) * finalText.length;
          if (i < reveal) return finalText[i];
          return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        })
        .join('');
      glitchSpan.setAttribute('data-text', glitchSpan.textContent);
      frame++;
      if (frame <= TOTAL_FRAMES) {
        requestAnimationFrame(scramble);
      } else {
        glitchSpan.textContent = finalText;
        glitchSpan.setAttribute('data-text', finalText);
      }
    }

    setTimeout(scramble, 500);
  }
}

/* ─── Parallax on scroll ──────────────────────────────────── */
const parallaxElements = document.querySelectorAll('[data-parallax]');

if (parallaxElements.length) {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    parallaxElements.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const rect = el.getBoundingClientRect();
      const offsetY = (rect.top + scrollY - window.innerHeight / 2) * speed;
      el.style.transform = `translateY(${offsetY}px)`;
    });
  }, { passive: true });
}

/* ─── Hero orb follow mouse subtly ────────────────────────── */
const heroOrb = document.querySelector('.hero-orb');
if (heroOrb) {
  document.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    heroOrb.style.transform += ''; // preserve morph animation
    heroOrb.style.marginLeft = `${dx * 20}px`;
    heroOrb.style.marginTop = `${dy * 15}px`;
  });
}

/* ─── Section heading char-by-char reveal ─────────────────── */
const revealHeadings = document.querySelectorAll('.fade-up h2, .fade-up > h1');

revealHeadings.forEach((heading) => {
  const text = heading.textContent;
  heading.innerHTML = '';
  heading.setAttribute('aria-label', text);

  text.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.className = 'split-char';
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.transitionDelay = `${i * 0.025}s`;
    heading.appendChild(span);
  });
});

// Trigger char reveals when parent becomes visible
const charObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.split-char').forEach((c) => {
          c.classList.add('visible');
        });
        charObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.3 }
);

revealHeadings.forEach((h) => charObserver.observe(h));

/* ─── Magnetic buttons ────────────────────────────────────── */
document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.2;
    const dy = (e.clientY - cy) * 0.2;
    btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`;
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

/* ─── Floating decoration particles in hero ───────────────── */
const heroSection = document.querySelector('.hero');
if (heroSection) {
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('div');
    p.className = 'float-particle';
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${Math.random() * 100}%`;
    p.style.animationDelay = `${Math.random() * 8}s`;
    p.style.animationDuration = `${6 + Math.random() * 6}s`;
    p.style.width = `${2 + Math.random() * 3}px`;
    p.style.height = p.style.width;
    heroSection.appendChild(p);
  }
}

/* ─── Scroll overlay panels — scroll-driven reveal ───────── */
const overlayPanels = document.querySelectorAll('[data-overlay]');

if (overlayPanels.length) {
  const overlayReveal = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.15 }
  );

  overlayPanels.forEach((el) => overlayReveal.observe(el));
}

/* ─── Benchmark bar fill on scroll ────────────────────────── */
const benchFills = document.querySelectorAll('.benchmark-fill');
if (benchFills.length) {
  const benchObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          benchObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  benchFills.forEach((el) => benchObserver.observe(el));
}

/* ─── Smooth section scroll reveal with parallax depth ────── */
const allSections = document.querySelectorAll('.section');
let sectionTicking = false;

function updateSectionParallax() {
  const scrollY = window.scrollY;
  const viewH = window.innerHeight;

  allSections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const sectionMiddle = rect.top + rect.height / 2;
    const viewMiddle = viewH / 2;
    const distFromCenter = (sectionMiddle - viewMiddle) / viewH;

    // Apply subtle parallax/depth effect to sections
    if (rect.top < viewH && rect.bottom > 0) {
      const translateY = distFromCenter * 15;
      section.style.setProperty('--section-parallax', `${translateY}px`);
    }
  });

  sectionTicking = false;
}

window.addEventListener('scroll', () => {
  if (!sectionTicking) {
    requestAnimationFrame(updateSectionParallax);
    sectionTicking = true;
  }
}, { passive: true });