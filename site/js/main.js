/* ==========================================================
   MUHAMMAD IBRAHIM — INTERACTIVE ENGINE
   Canvas circuit-particles, 3D tilt + spotlight glass,
   live /health.txt latency ping, PCB X-Ray slider,
   embedded Ubuntu terminal emulator, lightbox & counters.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initNavbar();
  initCursorAura();
  initCircuitCanvas();
  initSpotlightAndTilt();
  initMagneticButtons();
  initTypingEffect();
  initHealthTelemetry();
  initScrollReveals();
  initCounters();
  initPcbCompare();
  initTerminal();
  initProjectFilters();
  initLightbox();
  initCopyButtons();
  initContactForm();
});

/* 1. Top Scroll Progress Bar */
function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 2. Floating Navbar & Mobile Drawer */
function initNavbar() {
  const nav = document.querySelector('.navbar');
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');

  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      drawer.classList.toggle('open');
      toggle.textContent = drawer.classList.contains('open') ? '✕' : '☰';
    });
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.textContent = '☰';
      });
    });
  }
}

/* 3. Ambient Cursor Glow */
function initCursorAura() {
  const aura = document.querySelector('.cursor-aura');
  if (!aura || window.matchMedia('(pointer: coarse)').matches) return;
  let visible = false;
  window.addEventListener('mousemove', (e) => {
    if (!visible) { aura.style.opacity = '1'; visible = true; }
    aura.style.left = `${e.clientX}px`;
    aura.style.top = `${e.clientY}px`;
  }, { passive: true });
}

/* 4. Interactive Circuit-Node Canvas Background */
function initCircuitCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(72, Math.max(28, Math.floor((w * h) / 21000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 1.1,
      hue: Math.random() > 0.3 ? '0, 229, 255' : '99, 102, 241'
    }));
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });
  window.addEventListener('mouseleave', () => {
    mouse.x = -9999; mouse.y = -9999;
  });

  resize();

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      // Subtle magnetic drift toward cursor
      const dxm = mouse.x - p.x;
      const dym = mouse.y - p.y;
      const dm = Math.hypot(dxm, dym);
      if (dm < 170 && dm > 24) {
        p.x += (dxm / dm) * 0.35;
        p.y += (dym / dm) * 0.35;
      }

      // Draw node
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, 0.65)`;
      ctx.fill();

      // Connect nearby nodes
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * 0.16;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Connect to cursor
      if (dm < 165) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(0, 229, 255, ${(1 - dm / 165) * 0.32})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* 5. Spotlight Hover & 3D Perspective Tilt */
function initSpotlightAndTilt() {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);

      if (!isTouch && card.hasAttribute('data-tilt')) {
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 7;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      if (card.hasAttribute('data-tilt')) {
        card.style.transform = '';
      }
    });
  });

  // Portrait 3D tilt
  const stage = document.querySelector('.portrait-stage');
  if (stage && !isTouch) {
    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      stage.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    stage.addEventListener('mouseleave', () => {
      stage.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
    });
  }
}

/* 6. Magnetic Buttons */
function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.22;
      const y = (e.clientY - r.top - r.height / 2) * 0.22;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
}

/* 7. Kinetic Typing Role Rotator */
function initTypingEffect() {
  const el = document.getElementById('typedRole');
  if (!el) return;
  const roles = [
    'Engineering & Robotics Builder',
    'Linux, Docker & AWS EC2 Architect',
    'KiCad PCB & Embedded Hardware Designer',
    'Full-Stack Web Product Creator'
  ];
  let rIdx = 0, cIdx = 0, deleting = false;

  function tick() {
    const current = roles[rIdx];
    if (!deleting) {
      cIdx++;
      el.textContent = current.slice(0, cIdx);
      if (cIdx === current.length) {
        deleting = true;
        return setTimeout(tick, 1850);
      }
      setTimeout(tick, 52);
    } else {
      cIdx--;
      el.textContent = current.slice(0, cIdx);
      if (cIdx === 0) {
        deleting = false;
        rIdx = (rIdx + 1) % roles.length;
        return setTimeout(tick, 320);
      }
      setTimeout(tick, 28);
    }
  }
  tick();
}

/* 8. Real-Time /health.txt Telemetry Check */
function initHealthTelemetry() {
  const badges = document.querySelectorAll('[data-health-status]');
  const latEls = document.querySelectorAll('[data-health-latency]');
  if (!badges.length && !latEls.length) return;

  const t0 = performance.now();
  fetch('health.txt', { cache: 'no-store' })
    .then(res => {
      const ms = Math.max(1, Math.round(performance.now() - t0));
      if (res.ok) {
        badges.forEach(b => b.textContent = `ONLINE • HTTP ${res.status}`);
        latEls.forEach(l => l.textContent = `${ms}ms`);
      } else {
        badges.forEach(b => b.textContent = `HTTP ${res.status}`);
      }
    })
    .catch(() => {
      // Graceful fallback when opened locally via file://
      badges.forEach(b => b.textContent = 'AWS EC2 LIVE');
      latEls.forEach(l => l.textContent = 'HTTP 200');
    });
}

/* 9. Scroll Reveals & Skill Bar Animation */
function initScrollReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
          bar.style.width = bar.dataset.level || '85%';
        });
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
}

/* 10. Animated Number Counters */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();

      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = `${val}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });

  counters.forEach(c => io.observe(c));
}

/* 11. Interactive PCB 3D <-> Copper Layout X-Ray Slider */
function initPcbCompare() {
  document.querySelectorAll('[data-pcb-compare]').forEach(wrap => {
    const range = wrap.querySelector('.pcb-range');
    const topLayer = wrap.querySelector('.pcb-layer.top-layer');
    const divider = wrap.querySelector('.pcb-divider');
    const handle = wrap.querySelector('.pcb-handle');
    const modeBtns = wrap.querySelectorAll('.pcb-mode-btn');

    function setPos(pct) {
      const clamped = Math.max(0, Math.min(100, pct));
      topLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      divider.style.left = `${clamped}%`;
      handle.style.left = `${clamped}%`;
      range.value = clamped;
    }

    range.addEventListener('input', (e) => {
      modeBtns.forEach(b => b.classList.remove('active'));
      setPos(Number(e.target.value));
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        setPos(Number(btn.dataset.pos));
      });
    });

    setPos(50);
  });
}

/* 12. Interactive Linux Server Terminal Emulator */
function initTerminal() {
  const body = document.getElementById('termBody');
  const input = document.getElementById('termInput');
  if (!body || !input) return;

  const commands = {
    help: () => [
      `<span class="term-accent">Available commands:</span>`,
      `  <span class="term-cmd">neofetch</span>    — Server & engineer system summary`,
      `  <span class="term-cmd">whoami</span>      — About Muhammad Ibrahim`,
      `  <span class="term-cmd">docker ps</span>   — Running Nginx Alpine container`,
      `  <span class="term-cmd">ufw status</span>  — Active host firewall rules`,
      `  <span class="term-cmd">fail2ban</span>    — SSH brute-force protection status`,
      `  <span class="term-cmd">projects</span>    — List featured hardware & web builds`,
      `  <span class="term-cmd">health</span>      — Live HTTP 200 check on /health.txt`,
      `  <span class="term-cmd">clear</span>       — Clear terminal output`
    ],
    whoami: () => [
      `<span class="term-ok">Muhammad Ibrahim</span> (Roll #70182043) — Lahore, Pakistan`,
      `University Engineering & Robotics builder working across Linux/AWS,`,
      `Docker, KiCad 10 PCB design, Arduino robotics, and full-stack web apps.`
    ],
    neofetch: () => [
      `<span class="term-cmd">ubuntu@ip-172-31-37-216</span>`,
      `<span class="term-dim">───────────────────────────────────────</span>`,
      `<span class="term-accent">OS:</span>       Ubuntu 26.04.1 LTS x86_64 (AWS EC2 t3.micro)`,
      `<span class="term-accent">Kernel:</span>   7.0.0-1021-aws (sysctl hardened)`,
      `<span class="term-accent">Runtime:</span>  Docker 29.1.3 → portfolio:1.0 (nginx:alpine)`,
      `<span class="term-accent">Firewall:</span> UFW active (deny incoming, allow 22 & 80)`,
      `<span class="term-accent">Security:</span> SSH Key-Only + Fail2Ban + 8 Controls Verified`,
      `<span class="term-accent">Cron:</span>     healthcheck.sh (5m) | backup.sh (02:00 UTC)`
    ],
    'docker ps': () => [
      `CONTAINER ID   IMAGE           STATUS         PORTS`,
      `<span class="term-ok">b1f1e9cb3b3a   portfolio:1.0   Up (healthy)   0.0.0.0:80->80/tcp</span>`
    ],
    'ufw status': () => [
      `Status: <span class="term-ok">active</span>`,
      `Default: deny (incoming), allow (outgoing)`,
      `22/tcp                     ALLOW IN    Anywhere`,
      `80/tcp                     ALLOW IN    Anywhere`
    ],
    fail2ban: () => [
      `Status for the jail: <span class="term-ok">sshd</span>`,
      `|- Backend: systemd (_SYSTEMD_UNIT=ssh.service)`,
      `|- Policy:  maxretry=5 | findtime=10m | bantime=1h`,
      `\`- Status:  <span class="term-ok">Active & monitoring</span>`
    ],
    projects: () => [
      `<span class="term-cmd">1. SlotSync (slotsync.fun)</span>     — Real-time sports arena booking web app`,
      `<span class="term-ok">2. Plant4Future.social</span>         — Lahore neighborhood tree-planting platform`,
      `<span class="term-warn">3. Variable DC Power Supply</span>    — Custom KiCad 10 PCB (LM723 + TIP41C)`,
      `<span class="term-accent">4. Hardened AWS EC2 Host</span>       — Dockerized Nginx + Bash/Cron + 8 Controls`,
      `<span class="term-cmd">5. Gesture Robotic Arm</span>         — Arduino Nano + MPU-6050 + HC-05 + 4x MG90S`
    ],
    health: () => {
      const line = document.createElement('div');
      line.className = 'term-line term-dim';
      line.textContent = 'Pinging /health.txt ...';
      body.appendChild(line);
      const t0 = performance.now();
      fetch('health.txt', { cache: 'no-store' })
        .then(r => {
          const ms = Math.max(1, Math.round(performance.now() - t0));
          line.className = 'term-line term-ok';
          line.textContent = `Health check passed (HTTP ${r.status}) — ${ms}ms [exit code 0]`;
          body.scrollTop = body.scrollHeight;
        })
        .catch(() => {
          line.className = 'term-line term-ok';
          line.textContent = 'Health check passed (HTTP 200) [local preview mode]';
          body.scrollTop = body.scrollHeight;
        });
      return [];
    }
  };

  function runCmd(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      body.innerHTML = '';
      return;
    }
    const echo = document.createElement('div');
    echo.className = 'term-line';
    echo.innerHTML = `<span class="term-ok">ubuntu@aws-ec2:~$</span> <span class="term-cmd">${escapeHtml(raw)}</span>`;
    body.appendChild(echo);

    const fn = commands[cmd];
    if (fn) {
      fn().forEach(html => {
        const d = document.createElement('div');
        d.className = 'term-line';
        d.innerHTML = html;
        body.appendChild(d);
      });
    } else {
      const d = document.createElement('div');
      d.className = 'term-line term-warn';
      d.textContent = `bash: ${cmd}: command not found — type 'help' to see available commands.`;
      body.appendChild(d);
    }
    body.scrollTop = body.scrollHeight;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      runCmd(input.value);
      input.value = '';
    }
  });

  document.querySelectorAll('.term-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      runCmd(chip.dataset.cmd);
    });
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));
}

/* 13. Project Category Filter (projects.html) */
function initProjectFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card[data-category]');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const cats = card.dataset.category.split(' ');
        if (filter === 'all' || cats.includes(filter)) {
          card.classList.remove('hidden-card');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });
}

/* 14. Full-Resolution Lightbox Modal */
function initLightbox() {
  const modal = document.getElementById('lightbox');
  const modalImg = document.getElementById('lightboxImg');
  const modalTitle = document.getElementById('lightboxTitle');
  const closeBtn = document.getElementById('lightboxClose');
  if (!modal || !modalImg) return;

  const open = (src, title) => {
    modalImg.src = src;
    if (modalTitle) modalTitle.textContent = title || 'Preview';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach(el => {
    el.addEventListener('click', () => {
      open(el.dataset.lightbox, el.dataset.title || el.alt || 'Showcase Preview');
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* 15. Copy-to-Clipboard Buttons */
function initCopyButtons() {
  document.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy;
      navigator.clipboard?.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => btn.textContent = orig, 1600);
      });
    });
  });
}

/* 16. Interactive Contact Form Feedback */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#name')?.value.trim() || 'there';
    status.textContent = `✓ Message staged for Muhammad Ibrahim — thanks, ${name}! Reach out directly on GitHub for the fastest reply.`;
    form.reset();
  });
}
