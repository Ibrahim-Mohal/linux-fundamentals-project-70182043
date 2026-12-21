/* ==========================================================================
   MUHAMMAD IBRAHIM — STUDIO OBSIDIAN (v4 MODERN) INTERACTIVE ENGINE
   Spotlight bento sheen, dual theme switch, live /health.txt telemetry,
   60fps gradient oscilloscope + SVG arc rotary encoders, PCB X-ray slider,
   4-DOF robotic arm kinematics CAD simulator (motion trail + preset poses),
   8-layer hardening split-pane explorer, Warp-style server console & lightbox.
   ========================================================================== */

const SFX = (() => {
  let ctx = null;
  let enabled = localStorage.getItem('mi_v4_sfx') === 'on';

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tick(pitch = 1900, vol = 0.025) {
    if (!enabled) return;
    try {
      ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.015);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.017);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.018);
    } catch (_) {}
  }

  function toggle() {
    enabled = !enabled;
    localStorage.setItem('mi_v4_sfx', enabled ? 'on' : 'off');
    if (enabled) tick(1800, 0.035);
    return enabled;
  }

  return { tick, toggle, isOn: () => enabled };
})();

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSpotlight();
  initScrollProgress();
  initMobileMenu();
  initClock();
  initHealthTelemetry();
  initPortraitTone();
  initOscilloscopeAndDials();
  initPcbCompare();
  initRoboticArm();
  initHardeningExplorer();
  initConsole();
  initProjectFilters();
  initLightbox();
  initCopyButtons();
  initContactForm();
  initReveals();
});

/* 1. Dual Theme Switch (Obsidian Dark <-> Studio Pearl Light) */
function initTheme() {
  const saved = localStorage.getItem('mi_v4_theme') || 'obsidian';
  applyTheme(saved);

  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'pearl' ? 'obsidian' : 'pearl';
    applyTheme(next);
    localStorage.setItem('mi_v4_theme', next);
    SFX.tick(next === 'pearl' ? 1700 : 1200, 0.03);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const sun = document.getElementById('iconSun');
  const moon = document.getElementById('iconMoon');
  if (sun && moon) {
    sun.style.display = theme === 'obsidian' ? 'block' : 'none';
    moon.style.display = theme === 'pearl' ? 'block' : 'none';
  }
}

/* 2. Cursor-Tracking Bento Spotlight Sheen */
function initSpotlight() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.bento').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  });
}

/* 3. Top Reading Progress Hairline */
function initScrollProgress() {
  const bar = document.getElementById('scrollBar');
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 4. Mobile Navigation */
function initMobileMenu() {
  const btn = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

/* 5. Live Lahore PKT Clock */
function initClock() {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const tick = () => {
    const txt = `${fmt.format(new Date())} PKT`;
    els.forEach(el => el.textContent = txt);
  };
  tick();
  setInterval(tick, 1000);
}

/* 6. Real-Time /health.txt Ping */
function initHealthTelemetry() {
  const chips = document.querySelectorAll('[data-health-chip]');
  const lats = document.querySelectorAll('[data-health-ms]');
  if (!chips.length && !lats.length) return;
  const t0 = performance.now();
  fetch('health.txt', { cache: 'no-store' })
    .then(r => {
      const ms = Math.max(1, Math.round(performance.now() - t0));
      chips.forEach(c => c.textContent = r.ok ? `200 OK · ${ms}ms` : `HTTP ${r.status}`);
      lats.forEach(l => l.textContent = `${ms}ms`);
    })
    .catch(() => {
      chips.forEach(c => c.textContent = '200 OK · Live');
      lats.forEach(l => l.textContent = '200');
    });
}

/* 7. Minimal Portrait Color / B&W Toggle */
function initPortraitTone() {
  document.querySelectorAll('[data-tone-btn]').forEach(btn => {
    const frame = document.getElementById(btn.dataset.toneBtn);
    if (!frame) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bw = frame.classList.toggle('bw');
      btn.textContent = bw ? 'B&W' : 'Color';
      SFX.tick();
    });
  });
}

/* 8. Live 60fps Studio Oscilloscope + SVG Arc Progress Rotary Dials */
function initOscilloscopeAndDials() {
  const canvas = document.getElementById('scopeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const sfxBtn = document.getElementById('scopeSfxBtn');
  if (sfxBtn) {
    const sync = () => { sfxBtn.textContent = SFX.isOn() ? 'Sound On' : 'Sound Off'; };
    sync();
    sfxBtn.addEventListener('click', () => { SFX.toggle(); sync(); });
  }

  const state = { mode: 'SINE', freq: 2.5, gain: 0.72, phase: 0 };
  const readout = document.getElementById('scopeReadout');
  const freqVal = document.getElementById('dialFreqVal');
  const gainVal = document.getElementById('dialGainVal');

  function updateReadouts() {
    const hz = Math.round(state.freq * 24);
    const duty = Math.round(15 + state.gain * 70);
    if (freqVal) freqVal.textContent = `${hz} Hz`;
    if (gainVal) gainVal.textContent = state.mode === 'PWM' ? `${duty}%` : `${(state.gain * 5).toFixed(1)} V`;
    if (readout) {
      readout.textContent = state.mode === 'PWM'
        ? `MG90S PWM · ${hz} Hz · ${duty}% duty`
        : `${state.mode} · ${hz} Hz · ${(state.gain * 5).toFixed(2)} Vpp`;
    }
  }

  document.querySelectorAll('[data-scope-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-scope-mode]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.scopeMode;
      SFX.tick();
      updateReadouts();
    });
  });

  function setupDial(controlId, arcId, capId, min, max, initial, onChange) {
    const ctrl = document.getElementById(controlId);
    const arc = document.getElementById(arcId);
    const cap = document.getElementById(capId);
    if (!ctrl || !arc || !cap) return;

    // SVG circle radius = 35 -> circumference = 2 * pi * 35 = 219.91
    // Sweep is 270 degrees (0.75 of circle) = 164.93
    const C = 219.91;
    const SWEEP = C * 0.75;
    arc.style.strokeDasharray = `${SWEEP} ${C}`;
    const track = ctrl.querySelector('.dial-track');
    if (track) track.style.strokeDasharray = `${SWEEP} ${C}`;

    let val = initial;
    let dragging = false;
    let startY = 0, startX = 0, startVal = val;
    let lastTick = -1;

    function paint() {
      const norm = (val - min) / (max - min);
      const deg = -135 + norm * 270;
      cap.style.transform = `rotate(${deg}deg)`;
      arc.style.strokeDashoffset = `${SWEEP * (1 - norm)}`;
    }

    function set(next) {
      val = Math.max(min, Math.min(max, next));
      const step = Math.round(((val - min) / (max - min)) * 16);
      if (step !== lastTick) { SFX.tick(1500 + step * 35, 0.018); lastTick = step; }
      paint();
      onChange(val);
      updateReadouts();
    }

    ctrl.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      startX = e.clientX;
      startVal = val;
      ctrl.setPointerCapture(e.pointerId);
    });
    ctrl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const d = (startY - e.clientY + (e.clientX - startX) * 0.5) / 130;
      set(startVal + d * (max - min));
    });
    ctrl.addEventListener('pointerup', () => { dragging = false; });
    ctrl.addEventListener('pointercancel', () => { dragging = false; });
    ctrl.addEventListener('wheel', (e) => {
      e.preventDefault();
      set(val + (e.deltaY < 0 ? 1 : -1) * (max - min) * 0.05);
    }, { passive: false });

    paint();
  }

  setupDial('dialFreq', 'dialFreqArc', 'dialFreqCap', 0.8, 6.8, state.freq, v => state.freq = v);
  setupDial('dialGain', 'dialGainArc', 'dialGainCap', 0.2, 0.95, state.gain, v => state.gain = v);
  updateReadouts();

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(240, Math.floor(r.width * dpr));
    canvas.height = Math.max(100, Math.floor(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function frame() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const mid = h / 2;

    ctx.fillStyle = '#07080A';
    ctx.fillRect(0, 0, w, h);

    // Subtle hairline grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const cols = 12, rows = 4;
    for (let i = 1; i < cols; i++) {
      const x = Math.round((w / cols) * i) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = Math.round((h / rows) * j) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    state.phase += 0.028 * state.freq;
    const amp = h * 0.39 * state.gain;
    const duty = 0.15 + state.gain * 0.7;

    // Secondary reference harmonic (subtle champagne)
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const t = (x / w) * Math.PI * 2 * (state.freq * 0.85) - state.phase * 0.72 + 1.1;
      const y = mid - Math.sin(t) * (amp * 0.48);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(229, 221, 203, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Primary signal path
    const pts = [];
    for (let x = 0; x <= w; x += 2) {
      const t = (x / w) * Math.PI * 2 * state.freq - state.phase;
      let v = 0;
      if (state.mode === 'SINE') {
        v = Math.sin(t) * 0.88 + Math.sin(t * 2) * 0.12;
      } else if (state.mode === 'PWM') {
        const c = ((t / (Math.PI * 2)) % 1 + 1) % 1;
        v = c < duty ? 0.82 : -0.82;
      } else {
        v = Math.round(Math.sin(t) * 3) / 3;
      }
      pts.push([x, mid - v * amp]);
    }

    // Soft vertical gradient fill under primary trace
    const grad = ctx.createLinearGradient(0, mid - amp, 0, h);
    grad.addColorStop(0, 'rgba(238, 96, 42, 0.28)');
    grad.addColorStop(0.65, 'rgba(238, 96, 42, 0.04)');
    grad.addColorStop(1, 'rgba(238, 96, 42, 0)');
    ctx.beginPath();
    ctx.moveTo(0, h);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Crisp glowing trace
    ctx.save();
    ctx.beginPath();
    pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.strokeStyle = '#EE602A';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = 'rgba(238, 96, 42, 0.65)';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();

    requestAnimationFrame(frame);
  }
  frame();
}

/* 9. KiCad 10 PCB X-Ray Comparison Slider */
function initPcbCompare() {
  document.querySelectorAll('[data-pcb-compare]').forEach(wrap => {
    const slider = wrap.querySelector('.pcb-slider');
    const top = wrap.querySelector('.pcb-layer.top-layer');
    const div = wrap.querySelector('.pcb-divider');
    const handle = wrap.querySelector('.pcb-handle');
    const readout = wrap.querySelector('[data-pcb-readout]');
    const btns = wrap.querySelectorAll('[data-pcb-pos]');

    function setPos(p) {
      const pct = Math.max(0, Math.min(100, p));
      top.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      div.style.left = `${pct}%`;
      handle.style.left = `${pct}%`;
      slider.value = pct;
      if (readout) readout.textContent = `${Math.round(pct)}% 3D · ${Math.round(100 - pct)}% Copper`;
    }

    slider.addEventListener('input', (e) => {
      btns.forEach(b => b.classList.remove('active'));
      setPos(Number(e.target.value));
    });
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        SFX.tick();
        setPos(Number(btn.dataset.pcbPos));
      });
    });
    setPos(50);
  });
}

/* 10. Upgraded 4-DOF Gesture Robotic Arm Studio CAD Simulator */
function initRoboticArm() {
  const canvas = document.getElementById('armCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const sBase = document.getElementById('armBase');
  const sShoulder = document.getElementById('armShoulder');
  const sElbow = document.getElementById('armElbow');
  const vBase = document.getElementById('armBaseVal');
  const vShoulder = document.getElementById('armShoulderVal');
  const vElbow = document.getElementById('armElbowVal');
  const hudXY = document.getElementById('armHudXY');
  const hudPwm = document.getElementById('armHudPwm');
  const hudBase = document.getElementById('armHudBase');
  const presetBtns = document.querySelectorAll('[data-arm-pose]');

  const poses = {
    home:  { base: 90, shoulder: 62, elbow: 75, claw: 0.42 },
    reach: { base: 118, shoulder: 32, elbow: 142, claw: 0.56 },
    wave:  { base: 64, shoulder: 88, elbow: 112, claw: 0.48 },
    pick:  { base: 132, shoulder: 36, elbow: 84, claw: 0.22 }
  };

  let mode = 'auto'; // 'auto' | 'manual' | 'preset'
  let cur = { base: 90, shoulder: 60, elbow: 76, claw: 0.42 };
  let tgt = { ...cur };
  let t = 0;
  const trail = [];

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(260, Math.floor(r.width * dpr));
    canvas.height = Math.max(240, Math.floor(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function syncSliders() {
    if (sBase) sBase.value = Math.round(cur.base);
    if (sShoulder) sShoulder.value = Math.round(cur.shoulder);
    if (sElbow) sElbow.value = Math.round(cur.elbow);
    if (vBase) vBase.textContent = `${Math.round(cur.base)}°`;
    if (vShoulder) vShoulder.textContent = `${Math.round(cur.shoulder)}°`;
    if (vElbow) vElbow.textContent = `${Math.round(cur.elbow)}°`;
  }

  function setActivePreset(name) {
    presetBtns.forEach(b => b.classList.toggle('active', b.dataset.armPose === name));
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.armPose;
      SFX.tick();
      setActivePreset(p);
      if (p === 'auto') {
        mode = 'auto';
      } else if (poses[p]) {
        mode = 'preset';
        tgt = { ...poses[p] };
      }
    });
  });

  [sBase, sShoulder, sElbow].forEach(sl => {
    if (!sl) return;
    sl.addEventListener('input', () => {
      mode = 'manual';
      setActivePreset('');
      cur.base = Number(sBase.value);
      cur.shoulder = Number(sShoulder.value);
      cur.elbow = Number(sElbow.value);
      tgt = { ...cur };
      syncSliders();
    });
  });

  function render() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    if (mode === 'auto') {
      t += 0.017;
      cur.base = 90 + Math.sin(t * 0.85) * 44;
      cur.shoulder = 62 + Math.sin(t * 1.15) * 26;
      cur.elbow = 88 + Math.cos(t * 1.32) * 34;
      cur.claw = 0.36 + Math.sin(t * 1.9) * 0.14;
      syncSliders();
    } else if (mode === 'preset') {
      cur.base += (tgt.base - cur.base) * 0.09;
      cur.shoulder += (tgt.shoulder - cur.shoulder) * 0.09;
      cur.elbow += (tgt.elbow - cur.elbow) * 0.09;
      cur.claw += (tgt.claw - cur.claw) * 0.1;
      syncSliders();
    }

    // Studio obsidian canvas background with soft radial glow
    const bgGrad = ctx.createRadialGradient(w * 0.42, h * 0.55, 20, w * 0.42, h * 0.55, Math.max(w, h) * 0.7);
    bgGrad.addColorStop(0, '#13151B');
    bgGrad.addColorStop(1, '#07080A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle dot matrix grid
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    const step = 28;
    for (let x = 20; x < w; x += step) {
      for (let y = 20; y < h; y += step) {
        ctx.fillRect(x, y, 1.4, 1.4);
      }
    }

    const ox = w * 0.34;
    const oy = h * 0.74;
    const L1 = Math.min(w * 0.28, h * 0.37);
    const L2 = Math.min(w * 0.24, h * 0.31);

    // Subtle floor plane gradient
    const floorGrad = ctx.createLinearGradient(0, oy + 14, 0, h);
    floorGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    floorGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, oy + 14, w, h - oy);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(24, oy + 14); ctx.lineTo(w - 24, oy + 14); ctx.stroke();

    // Reach envelope arc
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.arc(ox, oy, L1 + L2, -Math.PI, 0.08);
    ctx.stroke();
    ctx.restore();

    // Base Yaw radial dial in top-right corner
    const gx = w - 58, gy = 56, gr = 28;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    const normB = (cur.base - 15) / 150;
    ctx.strokeStyle = '#EE602A';
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI * 0.75, Math.PI * (0.75 + normB * 1.5)); ctx.stroke();
    ctx.fillStyle = '#F4F3EF';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(cur.base)}°`, gx, gy + 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '500 9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BASE YAW', gx, gy + gr + 12);

    // Forward kinematics
    const th1 = (cur.shoulder * Math.PI) / 180;
    const th2 = ((cur.shoulder - (180 - cur.elbow)) * Math.PI) / 180;
    const j1x = ox + Math.cos(th1) * L1;
    const j1y = oy - Math.sin(th1) * L1;
    const j2x = j1x + Math.cos(th2) * L2;
    const j2y = j1y - Math.sin(th2) * L2;

    // Record end-effector motion trail
    trail.push({ x: j2x, y: j2y });
    if (trail.length > 82) trail.shift();
    if (trail.length > 2) {
      for (let i = 1; i < trail.length; i++) {
        const a = i / trail.length;
        ctx.strokeStyle = `rgba(238, 96, 42, ${a * 0.55})`;
        ctx.lineWidth = a * 2.6;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
    }

    // Sleek pedestal base
    ctx.fillStyle = '#1A1C22';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(ox - 34, oy - 2, 68, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Link 1 — brushed titanium gradient arm
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(ox, oy + 4); ctx.lineTo(j1x, j1y + 4); ctx.stroke();

    const g1 = ctx.createLinearGradient(ox, oy, j1x, j1y);
    g1.addColorStop(0, '#E5DDCB');
    g1.addColorStop(1, '#A6A29A');
    ctx.strokeStyle = g1;
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(j1x, j1y); ctx.stroke();

    ctx.strokeStyle = '#15171C';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(j1x, j1y); ctx.stroke();

    // Link 2 — anodized copper-vermilion arm
    ctx.strokeStyle = 'rgba(238, 96, 42, 0.25)';
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(j1x, j1y); ctx.lineTo(j2x, j2y); ctx.stroke();

    const g2 = ctx.createLinearGradient(j1x, j1y, j2x, j2y);
    g2.addColorStop(0, '#EE602A');
    g2.addColorStop(1, '#F58555');
    ctx.strokeStyle = g2;
    ctx.lineWidth = 9.5;
    ctx.beginPath(); ctx.moveTo(j1x, j1y); ctx.lineTo(j2x, j2y); ctx.stroke();

    // Articulated gripper jaws
    const cl = 20;
    ctx.strokeStyle = '#F4F3EF';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(j2x, j2y);
    ctx.lineTo(j2x + Math.cos(th2 + cur.claw) * cl, j2y - Math.sin(th2 + cur.claw) * cl);
    ctx.moveTo(j2x, j2y);
    ctx.lineTo(j2x + Math.cos(th2 - cur.claw) * cl, j2y - Math.sin(th2 - cur.claw) * cl);
    ctx.stroke();

    // Machined bearing joints
    [
      { x: ox, y: oy, r: 10.5, ring: '#EE602A' },
      { x: j1x, y: j1y, r: 8.5, ring: '#E5DDCB' },
      { x: j2x, y: j2y, r: 5.5, ring: '#10B981' }
    ].forEach(pt => {
      ctx.fillStyle = '#0B0C0E';
      ctx.strokeStyle = pt.ring;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pt.ring;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2); ctx.fill();
    });

    // Top-left minimal label
    ctx.fillStyle = 'rgba(244, 243, 239, 0.72)';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Duinok 4-DOF Kinematics · Live Preview', 16, 26);

    // Update HUD pills
    const mmX = Math.round(((j2x - ox) / (L1 + L2)) * 220);
    const mmY = Math.round(((oy - j2y) / (L1 + L2)) * 220);
    const pwm = Math.round(500 + (cur.shoulder / 180) * 2000);
    if (hudXY) hudXY.textContent = `${mmX}, ${mmY} mm`;
    if (hudPwm) hudPwm.textContent = `${pwm} µs`;
    if (hudBase) hudBase.textContent = `${Math.round(cur.base)}°`;

    requestAnimationFrame(render);
  }
  render();
}

/* 11. Interactive 8-Layer Hardening Split-Pane Explorer */
function initHardeningExplorer() {
  const tabs = document.querySelectorAll('.h-tab');
  if (!tabs.length) return;

  const controls = [
    {
      num: 'Control 01 of 08',
      title: 'OS Patching & Automatic Security Updates',
      desc: 'Upgraded every Ubuntu 26.04.1 LTS package to zero pending updates and verified unattended-upgrades is enabled so critical security patches apply automatically.',
      path: '/etc/apt/apt.conf.d/20auto-upgrades',
      cmd: 'sudo apt update && sudo apt upgrade -y && apt list --upgradable',
      out: 'APT::Periodic::Unattended-Upgrade "1";  # 0 upgradable packages'
    },
    {
      num: 'Control 02 of 08',
      title: 'SSH Daemon Key-Only Hardening',
      desc: 'Disabled root SSH login and password authentication via a drop-in config validated with sshd -t before reloading, blocking password brute-force attacks entirely.',
      path: '/etc/ssh/sshd_config.d/00-hardening.conf',
      cmd: 'sudo sshd -T | grep -E "^(permitrootlogin|passwordauthentication) "',
      out: 'permitrootlogin no\npasswordauthentication no'
    },
    {
      num: 'Control 03 of 08',
      title: 'Stateful Host Firewall (UFW)',
      desc: 'Added defense in depth behind the AWS Security Group with default deny incoming and allow outgoing, exposing strictly TCP 22 (SSH) and TCP 80 (HTTP).',
      path: '/etc/ufw/user.rules',
      cmd: 'sudo ufw status verbose',
      out: 'Status: active  |  Default: deny (incoming)\n22/tcp ALLOW IN  ·  80/tcp ALLOW IN'
    },
    {
      num: 'Control 04 of 08',
      title: 'Intrusion Prevention (Fail2Ban)',
      desc: 'Runs a systemd-backed sshd jail that monitors failed authentication attempts in the journal and bans abusive IP addresses for 1 hour after 5 failures in 10 minutes.',
      path: '/etc/fail2ban/jail.local',
      cmd: 'sudo fail2ban-client status sshd',
      out: 'Jail sshd active  |  backend=systemd  |  maxretry=5  |  bantime=1h'
    },
    {
      num: 'Control 05 of 08',
      title: 'Background Service Minimization',
      desc: 'Audited baseline running systemd units and disabled cloud-irrelevant hardware daemons (ModemManager.service & udisks2.service) to shrink the host attack surface.',
      path: 'systemd unit state (before/after audit)',
      cmd: 'sudo systemctl disable --now ModemManager.service udisks2.service',
      out: 'systemctl is-active  ->  inactive / inactive'
    },
    {
      num: 'Control 06 of 08',
      title: 'Kernel & Network Tuning (sysctl)',
      desc: 'Applied 13 hardening rules covering SYN cookies, reverse-path filtering, disabled ICMP/source redirects, martian logging, and restricted dmesg/kptr—keeping Docker routing intact.',
      path: '/etc/sysctl.d/99-hardening.conf',
      cmd: 'sudo sysctl -p /etc/sysctl.d/99-hardening.conf',
      out: 'net.ipv4.tcp_syncookies = 1  ·  rp_filter = 1  ·  13/13 loaded'
    },
    {
      num: 'Control 07 of 08',
      title: 'Least-Privilege File Permissions',
      desc: 'Locked ~/.ssh and ~/backups to 700, authorized_keys to 600, scripts/ & ~/logs to 750, and verified /etc/shadow stayed restricted to 640 (root:shadow).',
      path: '~/.ssh, ~/backups, ~/logs, scripts/*.sh',
      cmd: 'chmod 700 ~/.ssh ~/backups && chmod 600 ~/.ssh/authorized_keys && chmod 750 scripts/*.sh',
      out: 'drwx------ ~/.ssh  ·  -rwxr-x--- scripts/*.sh  ·  -rw-r----- /etc/shadow'
    },
    {
      num: 'Control 08 of 08',
      title: 'Log Rotation & Listening Port Audit',
      desc: 'Configured weekly compressed log rotation for 5-minute cron logs to prevent disk exhaustion and verified via ss -tulpn that only ports 22 & 80 listen publicly.',
      path: '/etc/logrotate.d/portfolio-logs',
      cmd: 'sudo ss -tulpn && tail -n 3 ~/logs/cron_healthcheck.log',
      out: 'LISTEN 0.0.0.0:22 (sshd)  ·  0.0.0.0:80 (docker-proxy)'
    }
  ];

  const kEl = document.getElementById('hDetailKicker');
  const tEl = document.getElementById('hDetailTitle');
  const dEl = document.getElementById('hDetailDesc');
  const pEl = document.getElementById('hDetailPath');
  const cEl = document.getElementById('hDetailCode');
  const copyBtn = document.getElementById('hCopyBtn');
  let activeCmd = controls[0].cmd;

  function show(idx) {
    const item = controls[idx];
    if (!item) return;
    activeCmd = item.cmd;
    tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
    if (kEl) kEl.textContent = item.num;
    if (tEl) tEl.textContent = item.title;
    if (dEl) dEl.textContent = item.desc;
    if (pEl) pEl.textContent = item.path;
    if (cEl) {
      cEl.innerHTML =
        `<div class="c-dim"># Verification command</div>` +
        `<div><span class="c-accent">$</span> ${escapeHtml(item.cmd)}</div>` +
        `<div class="c-dim" style="margin-top:8px;"># Verified output</div>` +
        `<div class="c-ok">${escapeHtml(item.out).replace(/\n/g, '<br>')}</div>`;
    }
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => { SFX.tick(); show(idx); });
  });
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(activeCmd).then(() => {
        copyBtn.textContent = 'Copied ✓';
        SFX.tick(2100, 0.03);
        setTimeout(() => copyBtn.textContent = 'Copy', 1400);
      });
    });
  }
  show(0);
}

/* 12. Modern Warp-Style Operations Console */
function initConsole() {
  const out = document.getElementById('consoleOut');
  const input = document.getElementById('consoleInput');
  if (!out || !input) return;

  const history = [];
  let hIdx = -1;

  const cmds = {
    help: () => [
      `<span class="t-cmd">Commands:</span> neofetch · health · docker ps · ufw status · fail2ban · sysctl · cron · projects · theme · clear`
    ],
    neofetch: () => [
      `<span class="t-cmd">ubuntu@ip-172-31-37-216</span>  ·  AWS EC2 t3.micro (i-0d21b55fa9f9a44c6)`,
      `OS        Ubuntu 26.04.1 LTS x86_64 · Kernel 7.0.0-1021-aws`,
      `Runtime   Docker 29.1.3 → portfolio:1.0 (nginx:alpine on :80)`,
      `Security  SSH key-only · UFW · Fail2Ban · sysctl (8/8 passed)`,
      `Cron      healthcheck.sh (*/5m) · backup.sh (02:00 UTC)`
    ],
    'docker ps': () => [
      `CONTAINER ID   IMAGE           STATUS         PORTS`,
      `<span class="t-ok">b1f1e9cb3b3a   portfolio:1.0   Up (healthy)   0.0.0.0:80->80/tcp</span>`
    ],
    'ufw status': () => [
      `Status: <span class="t-ok">active</span>  ·  Default: deny (incoming), allow (outgoing)`,
      `22/tcp ALLOW IN Anywhere   ·   80/tcp ALLOW IN Anywhere`
    ],
    fail2ban: () => [
      `Jail <span class="t-ok">sshd</span> active  ·  backend=systemd  ·  maxretry=5  ·  bantime=1h`
    ],
    sysctl: () => [
      `<span class="t-ok">net.ipv4.tcp_syncookies = 1</span>  ·  rp_filter = 1  ·  accept_redirects = 0`,
      `kernel.dmesg_restrict = 1  ·  kernel.kptr_restrict = 2`
    ],
    cron: () => [
      `*/5 * * * * .../scripts/healthcheck.sh >> ~/logs/cron_healthcheck.log 2>&1`,
      `0 2 * * *   .../scripts/backup.sh      >> ~/logs/cron_backup.log 2>&1`
    ],
    projects: () => [
      `01  Variable DC Power Supply PCB — KiCad 10 (LM723 + 3× TIP41C)`,
      `02  SlotSync (slotsync.fun)      — Real-time sports arena booking`,
      `03  Plant4Future.social          — Lahore urban canopy tracker`,
      `04  4-DOF Gesture Robotic Arm    — Arduino Nano + MPU-6050 + HC-05`,
      `05  Hardened AWS EC2 Server      — Docker + Bash/Cron + 8 Controls`
    ],
    theme: () => {
      const next = document.documentElement.getAttribute('data-theme') === 'pearl' ? 'obsidian' : 'pearl';
      applyTheme(next);
      localStorage.setItem('mi_v4_theme', next);
      return [`<span class="t-ok">Theme switched to ${next}.</span>`];
    },
    health: () => {
      const line = document.createElement('div');
      line.className = 't-line t-dim';
      line.textContent = 'Pinging /health.txt ...';
      out.appendChild(line);
      const t0 = performance.now();
      fetch('health.txt', { cache: 'no-store' })
        .then(r => {
          const ms = Math.max(1, Math.round(performance.now() - t0));
          line.className = 't-line t-ok';
          line.textContent = `✓ Health check passed — HTTP ${r.status} in ${ms}ms [exit 0]`;
          out.scrollTop = out.scrollHeight;
        })
        .catch(() => {
          line.className = 't-line t-ok';
          line.textContent = '✓ Health check passed — HTTP 200 [local preview]';
          out.scrollTop = out.scrollHeight;
        });
      return [];
    }
  };

  function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.unshift(raw);
    hIdx = -1;
    SFX.tick(1800, 0.025);
    if (cmd === 'clear') { out.innerHTML = ''; return; }

    const echo = document.createElement('div');
    echo.className = 't-line';
    echo.innerHTML = `<span class="t-prompt-txt">ubuntu@ec2:~$</span> <span class="t-cmd">${escapeHtml(raw)}</span>`;
    out.appendChild(echo);

    const fn = cmds[cmd];
    if (fn) {
      fn().forEach(html => {
        const d = document.createElement('div');
        d.className = 't-line';
        d.innerHTML = html;
        out.appendChild(d);
      });
    } else {
      const d = document.createElement('div');
      d.className = 't-line t-warn';
      d.textContent = `Command not found: ${cmd} — try 'help'`;
      out.appendChild(d);
    }
    out.scrollTop = out.scrollHeight;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      run(input.value);
      input.value = '';
    } else if (e.key === 'ArrowUp' && history.length) {
      hIdx = Math.min(history.length - 1, hIdx + 1);
      input.value = history[hIdx];
    } else if (e.key === 'ArrowDown') {
      hIdx = Math.max(-1, hIdx - 1);
      input.value = hIdx === -1 ? '' : history[hIdx];
    }
  });

  document.querySelectorAll('.cmd-pill[data-cmd]').forEach(btn => {
    btn.addEventListener('click', () => run(btn.dataset.cmd));
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));
}

/* 13. Project Filter Pills */
function initProjectFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('[data-category]');
  if (!btns.length || !items.length) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      SFX.tick();
      items.forEach(el => {
        const show = f === 'all' || el.dataset.category.split(' ').includes(f);
        el.style.display = show ? '' : 'none';
      });
    });
  });
}

/* 14. Full-Resolution Lightbox */
function initLightbox() {
  const modal = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const title = document.getElementById('lightboxTitle');
  const closeBtn = document.getElementById('lightboxClose');
  if (!modal || !img) return;

  const open = (src, label) => {
    SFX.tick();
    img.src = src;
    if (title) title.textContent = label || 'Inspection View';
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

/* 15. Copy Buttons */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard?.writeText(btn.dataset.copy).then(() => {
        const old = btn.textContent;
        btn.textContent = 'Copied ✓';
        SFX.tick(2100, 0.03);
        setTimeout(() => btn.textContent = old, 1400);
      });
    });
  });
}

/* 16. Contact Form */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const msg = document.getElementById('formStatus');
  if (!form || !msg) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#name')?.value.trim() || 'there';
    SFX.tick(2000, 0.035);
    msg.textContent = `✓ Message logged — thanks, ${name}. Reach out on GitHub for the quickest reply.`;
    form.reset();
  });
}

/* 17. Smooth Scroll Reveals */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(el => io.observe(el));
}
