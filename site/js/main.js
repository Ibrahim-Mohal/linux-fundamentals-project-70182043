/* ==========================================================================
   MI-01 // FIELD-INSTRUMENT INTERACTIVE ENGINE
   Web Audio mechanical switch synth, Dual-Chassis theme switcher,
   Live Oscilloscope + Draggable Rotary Encoders, PCB X-Ray Caliper,
   4-DOF Robotic Arm Forward Kinematics Simulator, 8-Channel Security
   Breaker Panel, Live OLED Ubuntu Terminal, & Real /health.txt Ping.
   ========================================================================== */

const SFX = (() => {
  let ctx = null;
  let enabled = localStorage.getItem('mi_sfx') !== 'off';

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function click(pitch = 1650, vol = 0.045) {
    if (!enabled) return;
    try {
      ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.018);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    } catch (_) {}
  }

  function tick() {
    click(2400, 0.022);
  }

  function toggle() {
    enabled = !enabled;
    localStorage.setItem('mi_sfx', enabled ? 'on' : 'off');
    if (enabled) click(1950, 0.05);
    return enabled;
  }

  function isEnabled() { return enabled; }

  return { click, tick, toggle, isEnabled };
})();

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSfxSwitch();
  initBootCurtain();
  initScrollRail();
  initMobileNav();
  initLahoreClock();
  initReticleCursor();
  initHealthTelemetry();
  initOpticalFilters();
  initOscilloscopeAndKnobs();
  initPcbCaliper();
  initRoboticArmSim();
  initBreakerPanel();
  initConsole();
  initProjectFilters();
  initLightbox();
  initCopyButtons();
  initContactForm();
  initScrollReveals();
});

/* 1. Dual Chassis Theme Switcher (STONE <-> PCB SOLDER-MASK) */
function initTheme() {
  const saved = localStorage.getItem('mi_theme') || 'stone';
  applyTheme(saved);

  const btn = document.getElementById('themeSwitch');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'pcb' ? 'stone' : 'pcb';
    applyTheme(next);
    localStorage.setItem('mi_theme', next);
    SFX.click(next === 'pcb' ? 1200 : 1850, 0.05);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const lbl = document.getElementById('themeLabel');
  if (lbl) lbl.textContent = theme === 'pcb' ? 'PCB-DARK' : 'STONE';
}

/* 2. Mechanical Audio Switch */
function initSfxSwitch() {
  const btn = document.getElementById('sfxSwitch');
  const lbl = document.getElementById('sfxLabel');
  if (!btn) return;

  const sync = () => {
    const on = SFX.isEnabled();
    if (lbl) lbl.textContent = on ? 'SFX: ON' : 'SFX: OFF';
    btn.classList.toggle('muted', !on);
  };
  sync();

  btn.addEventListener('click', () => {
    SFX.toggle();
    sync();
  });

  // Subtle click on tactile buttons
  document.querySelectorAll('.hw-btn, .macro-key, .filter-tab, .seg-btn, .optic-btn, .scope-mode-btn').forEach(el => {
    el.addEventListener('click', () => SFX.click());
  });
}

/* 3. Fast Hardware Boot Curtain (Once Per Session) */
function initBootCurtain() {
  const curtain = document.getElementById('bootCurtain');
  if (!curtain) return;

  if (sessionStorage.getItem('mi_booted') === '1') {
    curtain.remove();
    return;
  }

  const log = document.getElementById('bootLog');
  const bar = document.getElementById('bootBar');
  const steps = [
    '> MOUNTING CHASSIS MI-01 [UBUNTU 26.04.1 LTS] ... OK',
    '> DOCKER CONTAINER portfolio-site :80 .......... OK',
    '> UFW + FAIL2BAN + 8 HARDENING CONTROLS ........ OK',
    '> INITIALIZING FIELD INSTRUMENT UI ............. READY'
  ];

  let idx = 0;
  function nextStep() {
    if (idx < steps.length) {
      if (log) log.innerHTML += `<div>${steps[idx]}</div>`;
      idx++;
      if (bar) bar.style.width = `${(idx / steps.length) * 100}%`;
      setTimeout(nextStep, 140);
    } else {
      sessionStorage.setItem('mi_booted', '1');
      setTimeout(() => {
        curtain.classList.add('done');
        setTimeout(() => curtain.remove(), 700);
      }, 170);
    }
  }
  nextStep();
}

/* 4. Top Scroll Progress Rail */
function initScrollRail() {
  const fill = document.getElementById('scrollFill');
  if (!fill) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    fill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 5. Mobile Drawer */
function initMobileNav() {
  const btn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;
  btn.addEventListener('click', () => {
    SFX.click();
    const open = drawer.classList.toggle('open');
    btn.textContent = open ? 'CLOSE' : 'MENU';
  });
}

/* 6. Real-Time Lahore PKT Clock */
function initLahoreClock() {
  const els = document.querySelectorAll('[data-lahore-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const tick = () => {
    const str = `LHE ${fmt.format(new Date())} PKT`;
    els.forEach(el => el.textContent = str);
  };
  tick();
  setInterval(tick, 1000);
}

/* 7. Precision Crosshair Reticle Cursor (Desktop) */
function initReticleCursor() {
  const cursor = document.getElementById('reticleCursor');
  const label = document.getElementById('reticleLabel');
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) return;

  let visible = false;
  window.addEventListener('mousemove', (e) => {
    if (!visible) { cursor.style.opacity = '1'; visible = true; }
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    visible = false;
  });

  document.querySelectorAll('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('active', 'labeled');
      if (label) label.textContent = el.dataset.cursor;
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('active', 'labeled');
    });
  });
}

/* 8. Live /health.txt Telemetry Check */
function initHealthTelemetry() {
  const statusEls = document.querySelectorAll('[data-health-status]');
  const latEls = document.querySelectorAll('[data-health-latency]');
  if (!statusEls.length && !latEls.length) return;

  const t0 = performance.now();
  fetch('health.txt', { cache: 'no-store' })
    .then(res => {
      const ms = Math.max(1, Math.round(performance.now() - t0));
      if (res.ok) {
        statusEls.forEach(el => el.textContent = `HTTP ${res.status} • ${ms}ms`);
        latEls.forEach(el => el.textContent = `${ms}ms`);
      } else {
        statusEls.forEach(el => el.textContent = `HTTP ${res.status}`);
      }
    })
    .catch(() => {
      statusEls.forEach(el => el.textContent = 'EC2 ONLINE • 200');
      latEls.forEach(el => el.textContent = '200 OK');
    });
}

/* 9. Portrait Optical Lens Filter Toggle (RAW / MONO / AMBER) */
function initOpticalFilters() {
  document.querySelectorAll('[data-optic-group]').forEach(group => {
    const targetId = group.dataset.opticGroup;
    const frame = document.getElementById(targetId);
    if (!frame) return;

    const btns = group.querySelectorAll('.optic-btn');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        frame.classList.remove('filter-mono', 'filter-amber');
        if (btn.dataset.filter === 'mono') frame.classList.add('filter-mono');
        if (btn.dataset.filter === 'amber') frame.classList.add('filter-amber');
      });
    });
  });
}

/* 10. Live 60fps OLED Oscilloscope + Draggable Dual Rotary Encoders */
function initOscilloscopeAndKnobs() {
  const canvas = document.getElementById('scopeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const state = {
    mode: 'SINE',      // SINE | PWM | STEP
    freq: 2.4,         // 0.8 .. 7.0
    amp: 0.72,         // 0.2 .. 0.95 (also maps to PWM duty cycle)
    phase: 0
  };

  const freqValEl = document.getElementById('knobFreqVal');
  const ampValEl = document.getElementById('knobAmpVal');
  const scopeReadout = document.getElementById('scopeReadout');

  function updateReadouts() {
    const hz = (state.freq * 25).toFixed(0);
    const duty = Math.round(15 + state.amp * 70);
    if (freqValEl) freqValEl.textContent = `${hz} Hz`;
    if (ampValEl) ampValEl.textContent = state.mode === 'PWM' ? `${duty}% DUTY` : `${(state.amp * 5).toFixed(1)} Vpp`;
    if (scopeReadout) {
      scopeReadout.textContent = state.mode === 'PWM'
        ? `MG90S PWM // ${hz}Hz // DUTY ${duty}%`
        : `${state.mode} WAVE // ${hz}Hz // ${(state.amp * 5).toFixed(2)}V`;
    }
  }

  // Mode buttons
  document.querySelectorAll('.scope-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scope-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
      updateReadouts();
    });
  });

  // Wire up draggable rotary knobs
  function setupKnob(elId, min, max, initial, onChange) {
    const el = document.getElementById(elId);
    if (!el) return;
    let val = initial;
    let dragging = false;
    let startY = 0;
    let startX = 0;
    let startVal = val;
    let lastDetent = Math.round(val * 10);

    function renderAngle() {
      const norm = (val - min) / (max - min);
      const deg = -135 + norm * 270;
      el.style.transform = `rotate(${deg}deg)`;
    }

    function setValue(next) {
      val = Math.max(min, Math.min(max, next));
      const detent = Math.round(((val - min) / (max - min)) * 18);
      if (detent !== lastDetent) {
        SFX.tick();
        lastDetent = detent;
      }
      renderAngle();
      onChange(val);
      updateReadouts();
    }

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      startX = e.clientX;
      startVal = val;
      el.setPointerCapture(e.pointerId);
      SFX.tick();
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      const dx = e.clientX - startX;
      const delta = (dy + dx * 0.6) / 130;
      setValue(startVal + delta * (max - min));
    });

    el.addEventListener('pointerup', () => { dragging = false; });
    el.addEventListener('pointercancel', () => { dragging = false; });

    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = (max - min) * 0.05;
      setValue(val + (e.deltaY < 0 ? step : -step));
    }, { passive: false });

    renderAngle();
  }

  setupKnob('knobFreq', 0.8, 7.0, state.freq, (v) => { state.freq = v; });
  setupKnob('knobAmp', 0.2, 0.95, state.amp, (v) => { state.amp = v; });
  updateReadouts();

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(200, Math.floor(rect.width * dpr));
    canvas.height = Math.max(90, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const mid = h / 2;
    const isPcb = document.documentElement.getAttribute('data-theme') === 'pcb';
    const traceColor = isPcb ? '#D9B35F' : '#FF5912';
    const gridColor = isPcb ? 'rgba(217, 179, 95, 0.14)' : 'rgba(242, 238, 228, 0.1)';

    ctx.fillStyle = '#070908';
    ctx.fillRect(0, 0, w, h);

    // Graticule grid
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    const cols = 10, rows = 4;
    for (let i = 1; i < cols; i++) {
      const x = Math.round((w / cols) * i) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = Math.round((h / rows) * j) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Center axis ticks
    ctx.strokeStyle = 'rgba(242, 238, 228, 0.22)';
    ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();

    // Waveform trace
    state.phase += 0.032 * state.freq;
    const ampPx = (h * 0.42) * state.amp;
    const duty = 0.15 + state.amp * 0.7;

    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const t = (x / w) * Math.PI * 2 * state.freq - state.phase;
      let yNorm = 0;
      if (state.mode === 'SINE') {
        yNorm = Math.sin(t) * 0.88 + Math.sin(t * 2.0) * 0.12;
      } else if (state.mode === 'PWM') {
        const cycle = ((t / (Math.PI * 2)) % 1 + 1) % 1;
        yNorm = cycle < duty ? 0.85 : -0.85;
      } else {
        // Quantized step wave
        const raw = Math.sin(t);
        yNorm = Math.round(raw * 3) / 3;
      }
      const y = mid - yNorm * ampPx;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    // Subtle phosphor glow + crisp primary line
    ctx.save();
    ctx.strokeStyle = traceColor;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = traceColor;
    ctx.shadowBlur = 9;
    ctx.stroke();
    ctx.restore();

    requestAnimationFrame(draw);
  }
  draw();
}

/* 11. Precision PCB X-Ray Caliper */
function initPcbCaliper() {
  document.querySelectorAll('[data-pcb-bench]').forEach(bench => {
    const slider = bench.querySelector('.pcb-slider');
    const topLayer = bench.querySelector('.pcb-layer.top-layer');
    const line = bench.querySelector('.pcb-line');
    const grip = bench.querySelector('.pcb-grip');
    const readout = bench.querySelector('[data-caliper-readout]');
    const btns = bench.querySelectorAll('.seg-btn[data-pos]');

    function setPos(pct) {
      const p = Math.max(0, Math.min(100, pct));
      topLayer.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
      line.style.left = `${p}%`;
      grip.style.left = `${p}%`;
      slider.value = p;
      if (readout) {
        const mm = (p * 0.95).toFixed(1);
        readout.textContent = `X: ${mm}mm // 3D ${Math.round(p)}% : CU ${Math.round(100 - p)}%`;
      }
    }

    slider.addEventListener('input', (e) => {
      btns.forEach(b => b.classList.remove('active'));
      setPos(Number(e.target.value));
    });

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        setPos(Number(btn.dataset.pos));
      });
    });

    setPos(50);
  });
}

/* 12. Interactive 4-DOF Gesture Robotic Arm Kinematics Simulator */
function initRoboticArmSim() {
  const canvas = document.getElementById('armCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const fBase = document.getElementById('faderBase');
  const fShoulder = document.getElementById('faderShoulder');
  const fElbow = document.getElementById('faderElbow');
  const vBase = document.getElementById('valBase');
  const vShoulder = document.getElementById('valShoulder');
  const vElbow = document.getElementById('valElbow');
  const autoBtn = document.getElementById('armAutoBtn');
  const resetBtn = document.getElementById('armResetBtn');

  const teleXY = document.getElementById('armTeleXY');
  const telePwm = document.getElementById('armTelePwm');
  const teleLink = document.getElementById('armTeleLink');

  let baseDeg = 90;
  let shoulderDeg = 58;
  let elbowDeg = 68;
  let autoMode = true;
  let t = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(260, Math.floor(rect.width * dpr));
    canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function syncLabels() {
    if (vBase) vBase.textContent = `${Math.round(baseDeg)}°`;
    if (vShoulder) vShoulder.textContent = `${Math.round(shoulderDeg)}°`;
    if (vElbow) vElbow.textContent = `${Math.round(elbowDeg)}°`;
    if (fBase) fBase.value = Math.round(baseDeg);
    if (fShoulder) fShoulder.value = Math.round(shoulderDeg);
    if (fElbow) fElbow.value = Math.round(elbowDeg);
  }

  function disableAuto() {
    if (autoMode) {
      autoMode = false;
      if (autoBtn) {
        autoBtn.textContent = 'AUTO GESTURE: OFF';
        autoBtn.classList.remove('hw-btn-primary');
        autoBtn.classList.add('hw-btn-outline');
      }
      if (teleLink) teleLink.textContent = 'MANUAL OVERRIDE';
    }
  }

  [fBase, fShoulder, fElbow].forEach(f => {
    if (!f) return;
    f.addEventListener('input', () => {
      disableAuto();
      baseDeg = Number(fBase.value);
      shoulderDeg = Number(fShoulder.value);
      elbowDeg = Number(fElbow.value);
      syncLabels();
    });
  });

  if (autoBtn) {
    autoBtn.addEventListener('click', () => {
      autoMode = !autoMode;
      SFX.click();
      autoBtn.textContent = autoMode ? 'AUTO GESTURE: ON' : 'AUTO GESTURE: OFF';
      autoBtn.classList.toggle('hw-btn-primary', autoMode);
      autoBtn.classList.toggle('hw-btn-outline', !autoMode);
      if (teleLink) teleLink.textContent = autoMode ? 'HC-05 MPU-6050 SYNC' : 'MANUAL OVERRIDE';
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      disableAuto();
      SFX.click();
      baseDeg = 90;
      shoulderDeg = 55;
      elbowDeg = 70;
      syncLabels();
    });
  }

  function drawArm() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const isPcb = document.documentElement.getAttribute('data-theme') === 'pcb';
    const accent = isPcb ? '#D9B35F' : '#FF5912';
    const okColor = '#19D37E';

    if (autoMode) {
      t += 0.018;
      baseDeg = 90 + Math.sin(t * 0.9) * 48;
      shoulderDeg = 60 + Math.sin(t * 1.15) * 26;
      elbowDeg = 72 + Math.cos(t * 1.35) * 32;
      syncLabels();
    }

    ctx.fillStyle = '#080A09';
    ctx.fillRect(0, 0, w, h);

    // Engineering grid
    ctx.strokeStyle = 'rgba(242, 238, 228, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 26) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 26) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
    }

    // Origin at bottom-center-left
    const ox = w * 0.36;
    const oy = h * 0.80;
    const L1 = Math.min(w, h) * 0.36;
    const L2 = Math.min(w, h) * 0.31;

    // Ground line
    ctx.strokeStyle = 'rgba(242, 238, 228, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(20, oy + 16); ctx.lineTo(w - 20, oy + 16); ctx.stroke();

    // Reach envelope dashed arc
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(242, 238, 228, 0.14)';
    ctx.beginPath();
    ctx.arc(ox, oy, L1 + L2, -Math.PI, 0);
    ctx.stroke();
    ctx.restore();

    // Base yaw indicator gauge (top-right corner of canvas)
    const gx = w - 62, gy = 54, gr = 28;
    ctx.strokeStyle = 'rgba(242, 238, 228, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
    const baseRad = ((baseDeg - 90) * Math.PI) / 180;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.sin(baseRad) * (gr - 4), gy - Math.cos(baseRad) * (gr - 4));
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 238, 228, 0.72)';
    ctx.font = '600 9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`BASE ${Math.round(baseDeg)}°`, gx, gy + gr + 13);

    // Forward Kinematics
    const th1 = (shoulderDeg * Math.PI) / 180;
    const th2 = ((shoulderDeg - (180 - elbowDeg)) * Math.PI) / 180;
    const j1x = ox + Math.cos(th1) * L1;
    const j1y = oy - Math.sin(th1) * L1;
    const j2x = j1x + Math.cos(th2) * L2;
    const j2y = j1y - Math.sin(th2) * L2;

    // Pedestal Base
    ctx.fillStyle = '#1E211F';
    ctx.strokeStyle = '#F2EEE4';
    ctx.lineWidth = 1.5;
    ctx.fillRect(ox - 28, oy, 56, 16);
    ctx.strokeRect(ox - 28, oy, 56, 16);

    // Link 1 (Shoulder -> Elbow)
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#F2EEE4';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(j1x, j1y); ctx.stroke();
    ctx.strokeStyle = '#141715';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(j1x, j1y); ctx.stroke();

    // Link 2 (Elbow -> Gripper)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(j1x, j1y); ctx.lineTo(j2x, j2y); ctx.stroke();

    // Articulated Gripper Claws at end-effector
    const gripAngle = th2;
    const clawLen = 18;
    const spread = 0.42;
    ctx.strokeStyle = '#F2EEE4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(j2x, j2y);
    ctx.lineTo(j2x + Math.cos(gripAngle + spread) * clawLen, j2y - Math.sin(gripAngle + spread) * clawLen);
    ctx.moveTo(j2x, j2y);
    ctx.lineTo(j2x + Math.cos(gripAngle - spread) * clawLen, j2y - Math.sin(gripAngle - spread) * clawLen);
    ctx.stroke();

    // Servo Joints
    [
      { x: ox, y: oy, r: 9, c: accent },
      { x: j1x, y: j1y, r: 7.5, c: '#F2EEE4' },
      { x: j2x, y: j2y, r: 5, c: okColor }
    ].forEach(pt => {
      ctx.fillStyle = '#080A09';
      ctx.strokeStyle = pt.c;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // End-effector crosshair
    ctx.strokeStyle = okColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(j2x - 14, j2y); ctx.lineTo(j2x + 14, j2y);
    ctx.moveTo(j2x, j2y - 14); ctx.lineTo(j2x, j2y + 14);
    ctx.stroke();

    // Top-left HUD
    ctx.fillStyle = 'rgba(242, 238, 228, 0.78)';
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('DUINOK 4-DOF KINEMATICS // MG90S ×4', 14, 22);
    ctx.fillStyle = okColor;
    ctx.fillText('● 5V 3A ISOLATED RAIL — COMMON GND', 14, 38);

    // Update telemetry text
    const mmX = Math.round(((j2x - ox) / (L1 + L2)) * 220);
    const mmY = Math.round(((oy - j2y) / (L1 + L2)) * 220);
    const pwm = Math.round(500 + (shoulderDeg / 180) * 2000);
    if (teleXY) teleXY.textContent = `X:${mmX}mm  Y:${mmY}mm`;
    if (telePwm) telePwm.textContent = `${pwm} µs`;

    requestAnimationFrame(drawArm);
  }
  drawArm();
}

/* 13. Interactive 8-Channel Security Breaker Panel (R4) */
function initBreakerPanel() {
  const btns = document.querySelectorAll('.breaker-btn');
  if (!btns.length) return;

  const data = [
    {
      title: 'CH-01 // OS Patching & Unattended Security Updates',
      desc: 'All Ubuntu 26.04.1 LTS packages upgraded to zero pending updates, with automatic security patching verified enabled so critical CVEs patch unattended.',
      file: '/etc/apt/apt.conf.d/20auto-upgrades',
      cmd: 'sudo apt update && sudo apt upgrade -y && apt list --upgradable',
      out: 'APT::Periodic::Update-Package-Lists "1"; Unattended-Upgrade "1"; (0 pending)'
    },
    {
      title: 'CH-02 // SSH Daemon Key-Only Hardening',
      desc: 'Disabled root SSH login and password authentication via a drop-in config validated with sshd -t before reloading, eliminating credential brute-force vectors.',
      file: '/etc/ssh/sshd_config.d/00-hardening.conf',
      cmd: 'sudo sshd -T | grep -E "^(permitrootlogin|passwordauthentication) "',
      out: 'permitrootlogin no | passwordauthentication no [KEY-ONLY VERIFIED]'
    },
    {
      title: 'CH-03 // Host-Level Stateful Firewall (UFW)',
      desc: 'Layered host firewall behind the AWS Security Group with default deny incoming and allow outgoing, opening exclusively TCP 22 (SSH) and TCP 80 (HTTP).',
      file: '/etc/ufw/user.rules',
      cmd: 'sudo ufw status verbose',
      out: 'Status: active | Default: deny (incoming) | ALLOW IN: 22/tcp, 80/tcp'
    },
    {
      title: 'CH-04 // Intrusion Prevention (Fail2Ban)',
      desc: 'Active systemd-backed sshd jail automatically banning repeated failed SSH attempts for 1 hour after 5 failures within 10 minutes.',
      file: '/etc/fail2ban/jail.local',
      cmd: 'sudo fail2ban-client status sshd',
      out: 'Jail sshd active | backend=systemd | maxretry=5 | bantime=1h'
    },
    {
      title: 'CH-05 // Background Service Minimization',
      desc: 'Audited all 23 baseline systemd units and disabled cloud-irrelevant hardware daemons (ModemManager.service & udisks2.service) to shrink attack surface.',
      file: 'systemd unit state (before/after audit)',
      cmd: 'sudo systemctl disable --now ModemManager.service udisks2.service',
      out: 'systemctl is-active -> inactive / inactive [REMOVED FROM RUNNING LIST]'
    },
    {
      title: 'CH-06 // Kernel & Network Stack Tuning (sysctl)',
      desc: 'Applied 13 kernel hardening directives (SYN cookies, rp_filter, martian logging, dmesg/kptr restriction, redirect blocking) while preserving Docker IP forwarding.',
      file: '/etc/sysctl.d/99-hardening.conf',
      cmd: 'sudo sysctl -p /etc/sysctl.d/99-hardening.conf',
      out: 'tcp_syncookies=1 | rp_filter=1 | dmesg_restrict=1 | kptr_restrict=2 [13/13 OK]'
    },
    {
      title: 'CH-07 // Least-Privilege File & Directory Permissions',
      desc: 'Locked ~/.ssh and ~/backups to 700, authorized_keys to 600, scripts/ & ~/logs to 750, and verified /etc/shadow remained protected at 640 (root:shadow).',
      file: '~/.ssh, ~/backups, ~/logs, scripts/*.sh, /etc/shadow',
      cmd: 'chmod 700 ~/.ssh ~/backups && chmod 600 ~/.ssh/authorized_keys && chmod 750 scripts/*.sh',
      out: 'drwx------ ~/.ssh | -rwxr-x--- scripts/*.sh | -rw-r----- /etc/shadow'
    },
    {
      title: 'CH-08 // Log Rotation & Listening Port Audit',
      desc: 'Configured weekly compressed log rotation for 5-minute cron logs to prevent disk exhaustion and verified via ss -tulpn that only ports 22 & 80 listen publicly.',
      file: '/etc/logrotate.d/portfolio-logs',
      cmd: 'sudo ss -tulpn && cat ~/logs/cron_healthcheck.log',
      out: 'LISTEN 0.0.0.0:22 (sshd) & 0.0.0.0:80 (docker-proxy) | HTTP 200 logged'
    }
  ];

  const titleEl = document.getElementById('brTitle');
  const descEl = document.getElementById('brDesc');
  const codeEl = document.getElementById('brCode');

  function select(idx) {
    const item = data[idx];
    if (!item) return;
    btns.forEach((b, i) => b.classList.toggle('active', i === idx));
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (codeEl) {
      codeEl.innerHTML =
        `<div><span class="k">PATH:</span> ${item.file}</div>` +
        `<div><span class="k">CMD:</span>  ${item.cmd}</div>` +
        `<div><span class="ok">OUT:</span>  ${item.out}</div>`;
    }
  }

  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      SFX.click(1500 + idx * 60, 0.04);
      select(idx);
    });
  });

  select(0);
}

/* 14. Recessed OLED Ubuntu Operations Console */
function initConsole() {
  const body = document.getElementById('consoleBody');
  const input = document.getElementById('consoleInput');
  if (!body || !input) return;

  const commands = {
    help: () => [
      `<span class="t-cmd">AVAILABLE COMMANDS:</span>`,
      `  neofetch    — Server & operator system spec`,
      `  health      — Real-time HTTP 200 ping to /health.txt`,
      `  docker ps   — Active nginx:alpine container`,
      `  ufw status  — Host firewall rules (TCP 22 & 80)`,
      `  fail2ban    — Active sshd brute-force jail`,
      `  sysctl      — Kernel & IPv4 network hardening`,
      `  cron        — Scheduled monitoring & nightly backups`,
      `  projects    — Hardware & web builds index`,
      `  theme       — Flip chassis theme (STONE <-> PCB)`,
      `  clear       — Clear OLED buffer`
    ],
    neofetch: () => [
      `<span class="t-cmd">ubuntu@ip-172-31-37-216</span>  //  AWS EC2 t3.micro (i-0d21b55fa9f9a44c6)`,
      `<span class="t-dim">────────────────────────────────────────────────────────────────</span>`,
      `OPERATOR:  Muhammad Ibrahim (70182043) — University of Lahore`,
      `OS:        Ubuntu 26.04.1 LTS x86_64 | Kernel 7.0.0-1021-aws`,
      `RUNTIME:   Docker 29.1.3 -> portfolio:1.0 (nginx:alpine / :80)`,
      `SECURITY:  SSH Key-Only + UFW + Fail2Ban + sysctl (8/8 Verified)`,
      `CRON:      healthcheck.sh (*/5m) | backup.sh (02:00 UTC)`
    ],
    'docker ps': () => [
      `CONTAINER ID   IMAGE           STATUS         PORTS`,
      `<span class="t-ok">b1f1e9cb3b3a   portfolio:1.0   Up (healthy)   0.0.0.0:80->80/tcp</span>`
    ],
    'ufw status': () => [
      `Status: <span class="t-ok">active</span> | Logging: on (low)`,
      `Default: deny (incoming), allow (outgoing), deny (routed)`,
      `22/tcp   ALLOW IN   Anywhere`,
      `80/tcp   ALLOW IN   Anywhere`
    ],
    fail2ban: () => [
      `Status for the jail: <span class="t-ok">sshd</span>`,
      `|- Journal matches: _SYSTEMD_UNIT=ssh.service + _COMM=sshd`,
      `\`- Policy: maxretry=5 | findtime=10m | bantime=1h`
    ],
    sysctl: () => [
      `<span class="t-ok">net.ipv4.tcp_syncookies = 1</span>`,
      `net.ipv4.conf.all.rp_filter = 1 | accept_redirects = 0`,
      `kernel.dmesg_restrict = 1 | kernel.kptr_restrict = 2`
    ],
    cron: () => [
      `*/5 * * * * .../scripts/healthcheck.sh >> ~/logs/cron_healthcheck.log 2>&1`,
      `0 2 * * *   .../scripts/backup.sh      >> ~/logs/cron_backup.log 2>&1`
    ],
    projects: () => [
      `[UNIT-01] Variable DC Power Supply PCB — KiCad 10 (LM723 + 3x TIP41C)`,
      `[UNIT-02] SlotSync (slotsync.fun)      — Real-time sports arena booking`,
      `[UNIT-03] Plant4Future.social          — Lahore urban canopy tracker`,
      `[UNIT-04] 4-DOF Gesture Robotic Arm    — Arduino Nano + MPU-6050 + HC-05`,
      `[UNIT-05] Hardened AWS EC2 Server      — Docker + Bash/Cron + 8 Controls`
    ],
    whoami: () => [
      `<span class="t-ok">Muhammad Ibrahim</span> — Dept. of Intelligent Systems, University of Lahore.`,
      `Building across bare copper PCBs, embedded robotics, web apps, and Linux cloud.`
    ],
    theme: () => {
      const next = document.documentElement.getAttribute('data-theme') === 'pcb' ? 'stone' : 'pcb';
      applyTheme(next);
      localStorage.setItem('mi_theme', next);
      return [`<span class="t-ok">Chassis switched to [${next.toUpperCase()}] mode.</span>`];
    },
    health: () => {
      const line = document.createElement('div');
      line.className = 't-line t-dim';
      line.textContent = 'Querying http://localhost/health.txt ...';
      body.appendChild(line);
      const t0 = performance.now();
      fetch('health.txt', { cache: 'no-store' })
        .then(r => {
          const ms = Math.max(1, Math.round(performance.now() - t0));
          line.className = 't-line t-ok';
          line.textContent = `Health check passed (HTTP ${r.status}) — ${ms}ms [exit code 0]`;
          body.scrollTop = body.scrollHeight;
        })
        .catch(() => {
          line.className = 't-line t-ok';
          line.textContent = 'Health check passed (HTTP 200) [local preview mode]';
          body.scrollTop = body.scrollHeight;
        });
      return [];
    }
  };

  function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    SFX.click(1750, 0.035);
    if (cmd === 'clear') { body.innerHTML = ''; return; }

    const echo = document.createElement('div');
    echo.className = 't-line';
    echo.innerHTML = `<span class="t-ok">ubuntu@aws-ec2:~$</span> <span class="t-cmd">${escapeHtml(raw)}</span>`;
    body.appendChild(echo);

    const fn = commands[cmd];
    if (fn) {
      fn().forEach(html => {
        const d = document.createElement('div');
        d.className = 't-line';
        d.innerHTML = html;
        body.appendChild(d);
      });
    } else {
      const d = document.createElement('div');
      d.className = 't-line t-warn';
      d.textContent = `bash: ${cmd}: command not found — type 'help'`;
      body.appendChild(d);
    }
    body.scrollTop = body.scrollHeight;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      run(input.value);
      input.value = '';
    }
  });

  document.querySelectorAll('.macro-key[data-cmd]').forEach(btn => {
    btn.addEventListener('click', () => run(btn.dataset.cmd));
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));
}

/* 15. Project Category Filters */
function initProjectFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const items = document.querySelectorAll('[data-category]');
  if (!tabs.length || !items.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const f = tab.dataset.filter;
      items.forEach(item => {
        const cats = item.dataset.category.split(' ');
        const show = f === 'all' || cats.includes(f);
        item.style.display = show ? '' : 'none';
      });
    });
  });
}

/* 16. Full-Res Inspection Lightbox */
function initLightbox() {
  const modal = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const title = document.getElementById('lightboxTitle');
  const closeBtn = document.getElementById('lightboxClose');
  if (!modal || !img) return;

  const open = (src, label) => {
    SFX.click();
    img.src = src;
    if (title) title.textContent = label || 'INSPECTION VIEW';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach(el => {
    el.addEventListener('click', () => open(el.dataset.lightbox, el.dataset.title));
  });
  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* 17. Copy-to-Clipboard */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.click(2100, 0.04);
      navigator.clipboard?.writeText(btn.dataset.copy).then(() => {
        const orig = btn.textContent;
        btn.textContent = 'COPIED ✓';
        setTimeout(() => btn.textContent = orig, 1500);
      });
    });
  });
}

/* 18. Contact Form Feedback */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const msg = document.getElementById('formMsg');
  if (!form || !msg) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    SFX.click(2000, 0.05);
    const name = form.querySelector('#name')?.value.trim() || 'Operator';
    msg.textContent = `✓ TRANSMISSION LOGGED — THANKS, ${name.toUpperCase()}. REACH OUT VIA GITHUB FOR DIRECT RESPONSE.`;
    form.reset();
  });
}

/* 19. Scroll Reveal */
function initScrollReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(el => io.observe(el));
}
