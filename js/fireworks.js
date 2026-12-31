/**
 * Next-Level Sky Shot Fireworks Engine
 * Features:
 * - Multiple cracker types: chrysanthemum, willow, ring, heart, star, crackle
 * - Sky Text fireworks (2027 / recipient name)
 * - Procedural city skyline silhouette with warm glowing windows
 * - Floating bokeh / sparkles
 * - Midnight Grand Finale + Confetti burst
 * - Theme-aware firework palettes
 */
(function () {
  const canvas = document.getElementById('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let cw = window.innerWidth;
  let ch = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let fireworks = [];
  let particles = [];
  let textParticles = [];
  let confetti = [];
  let stars = [];
  let bokeh = [];
  let buildings = [];

  const THEME_PALETTES = {
    'royal-gold': {
      hues: [38, 44, 48, 28, 18, 52],
      accent: '#f5c36b',
      horizonGlow: 'rgba(211, 136, 23, 0.12)',
      windowColor: 'rgba(255, 221, 145, 0.85)',
      bokehColor: '255, 215, 130',
      confetti: ['#ffe6a8', '#f5c36b', '#d38817', '#ffffff', '#ff9f43'],
    },
    'midnight-neon': {
      hues: [320, 190, 275, 165, 340, 210],
      accent: '#ff5ec4',
      horizonGlow: 'rgba(138, 70, 255, 0.16)',
      windowColor: 'rgba(140, 240, 255, 0.78)',
      bokehColor: '190, 140, 255',
      confetti: ['#ff5ec4', '#38f9ff', '#b37dff', '#ffe66d', '#ffffff'],
    },
    'rose-gold': {
      hues: [12, 345, 355, 28, 330, 18],
      accent: '#f4a5a5',
      horizonGlow: 'rgba(232, 128, 138, 0.14)',
      windowColor: 'rgba(255, 210, 200, 0.82)',
      bokehColor: '255, 195, 190',
      confetti: ['#ffd5cc', '#f4a5a5', '#e5989b', '#fff1e6', '#f7b267'],
    },
    'emerald-night': {
      hues: [152, 168, 140, 44, 182, 158],
      accent: '#4fe3a5',
      horizonGlow: 'rgba(46, 204, 136, 0.13)',
      windowColor: 'rgba(255, 232, 165, 0.82)',
      bokehColor: '120, 245, 190',
      confetti: ['#4fe3a5', '#ffe082', '#10b981', '#a7f3d0', '#ffffff'],
    },
  };

  let currentTheme = 'royal-gold';
  const config = window.WISH_CONFIG || {};
  const timerTotal = Number(config.autoLaunchInterval) > 0 ? Number(config.autoLaunchInterval) : 62;
  let timerTick = Math.floor(timerTotal * 0.65);

  const limiterTotal = 7;
  let limiterTick = 0;
  let mousedown = false;
  let mx = cw / 2;
  let my = ch * 0.35;
  let finaleActive = false;
  let finaleTimer = 0;

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function palette() {
    return THEME_PALETTES[currentTheme] || THEME_PALETTES['royal-gold'];
  }

  function calculateDistance(p1x, p1y, p2x, p2y) {
    const dx = p1x - p2x;
    const dy = p1y - p2y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function resize() {
    cw = window.innerWidth;
    ch = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
    createBokeh();
    createSkyline();
  }

  function createStars() {
    const count = Math.min(130, Math.floor((cw * ch) / 9500));
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: random(0, cw),
        y: random(0, ch * 0.8),
        r: random(0.45, 1.45),
        phase: random(0, Math.PI * 2),
        speed: random(0.01, 0.03),
        baseAlpha: random(0.22, 0.68),
      });
    }
  }

  function createBokeh() {
    const count = Math.min(24, Math.max(12, Math.floor(cw / 65)));
    bokeh = [];
    for (let i = 0; i < count; i++) {
      bokeh.push({
        x: random(0, cw),
        y: random(0, ch),
        r: random(2.5, 9.5),
        vy: random(-0.35, -0.1),
        vx: random(-0.15, 0.15),
        phase: random(0, Math.PI * 2),
        alpha: random(0.05, 0.18),
      });
    }
  }

  function createSkyline() {
    buildings = [];
    const maxHeight = Math.min(130, Math.max(72, ch * 0.17));
    let x = -10;
    while (x < cw + 40) {
      const w = random(34, 86);
      const h = random(maxHeight * 0.28, maxHeight);
      const windows = [];
      const cols = Math.max(2, Math.floor((w - 12) / 11));
      const rows = Math.max(2, Math.floor((h - 14) / 13));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < 0.32) {
            windows.push({
              x: x + 7 + c * ((w - 14) / cols),
              y: ch - h + 9 + r * ((h - 18) / rows),
              w: 4.5,
              h: 6,
              alpha: random(0.35, 0.95),
              twinkle: Math.random() < 0.12,
              phase: random(0, Math.PI * 2),
            });
          }
        }
      }
      buildings.push({ x: x, w: w, h: h, hasSpire: Math.random() < 0.18, windows: windows });
      x += w - random(2, 10);
    }
  }

  function pickBurstType() {
    const roll = Math.random();
    if (roll < 0.3) return 'chrysanthemum';
    if (roll < 0.5) return 'willow';
    if (roll < 0.66) return 'ring';
    if (roll < 0.78) return 'heart';
    if (roll < 0.89) return 'star';
    return 'crackle';
  }

  function Firework(sx, sy, tx, ty, hueValue, burstType) {
    this.x = sx;
    this.y = sy;
    this.sx = sx;
    this.sy = sy;
    this.tx = tx;
    this.ty = ty;
    this.distanceToTarget = calculateDistance(sx, sy, tx, ty);
    this.distanceTraveled = 0;
    this.coordinates = [];
    let count = 4;
    while (count--) this.coordinates.push([this.x, this.y]);
    this.angle = Math.atan2(ty - sy, tx - sx);
    this.speed = random(2.8, 4.0);
    this.acceleration = 1.042;
    this.brightness = random(58, 78);
    this.hue = typeof hueValue === 'number' ? hueValue : pick(palette().hues);
    this.burstType = burstType || pickBurstType();
    this.targetRadius = 1;
  }

  Firework.prototype.update = function (index) {
    this.coordinates.pop();
    this.coordinates.unshift([this.x, this.y]);

    if (this.targetRadius < 7) {
      this.targetRadius += 0.28;
    } else {
      this.targetRadius = 1;
    }

    this.speed *= this.acceleration;
    const vx = Math.cos(this.angle) * this.speed;
    const vy = Math.sin(this.angle) * this.speed;
    this.distanceTraveled = calculateDistance(this.sx, this.sy, this.x + vx, this.y + vy);

    if (this.distanceTraveled >= this.distanceToTarget) {
      createBurst(this.tx, this.ty, this.hue, this.burstType);
      if (window.NewYearAudio) window.NewYearAudio.playBurst(this.burstType);
      fireworks.splice(index, 1);
    } else {
      this.x += vx;
      this.y += vy;
    }
  };

  Firework.prototype.draw = function () {
    const last = this.coordinates[this.coordinates.length - 1];
    ctx.beginPath();
    ctx.lineWidth = 2.2;
    ctx.moveTo(last[0], last[1]);
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle = 'hsl(' + this.hue + ', 100%, ' + this.brightness + '%)';
    ctx.stroke();

    ctx.beginPath();
    ctx.lineWidth = 1;
    ctx.arc(this.tx, this.ty, this.targetRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'hsla(' + this.hue + ', 100%, 78%, 0.35)';
    ctx.stroke();
  };

  function Particle(x, y, baseHue, opts) {
    const o = opts || {};
    this.x = x;
    this.y = y;
    this.coordinates = [];
    let trailLen = o.trailLen || 6;
    while (trailLen--) this.coordinates.push([this.x, this.y]);
    this.angle = typeof o.angle === 'number' ? o.angle : random(0, Math.PI * 2);
    this.speed = typeof o.speed === 'number' ? o.speed : random(1.4, 10.5);
    this.friction = typeof o.friction === 'number' ? o.friction : 0.955;
    this.gravity = typeof o.gravity === 'number' ? o.gravity : 0.88;
    this.hue = typeof o.exactHue === 'number' ? o.exactHue : random(baseHue - 24, baseHue + 24);
    this.brightness = random(58, 86);
    this.alpha = 1;
    this.decay = typeof o.decay === 'number' ? o.decay : random(0.011, 0.022);
    this.width = o.width || 2;
    this.flicker = Boolean(o.flicker);
    this.crackle = Boolean(o.crackle);
  }

  Particle.prototype.update = function (index) {
    this.coordinates.pop();
    this.coordinates.unshift([this.x, this.y]);
    this.speed *= this.friction;
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed + this.gravity;
    this.alpha -= this.decay;

    if (this.alpha <= this.decay) {
      if (this.crackle && Math.random() < 0.45 && particles.length < 700) {
        for (let k = 0; k < 3; k++) {
          particles.push(
            new Particle(this.x, this.y, this.hue, {
              speed: random(0.8, 2.8),
              friction: 0.92,
              gravity: 0.55,
              decay: random(0.035, 0.055),
              trailLen: 3,
              width: 1.5,
              flicker: true,
              exactHue: 45,
            })
          );
        }
      }
      particles.splice(index, 1);
    }
  };

  Particle.prototype.draw = function () {
    if (this.flicker && Math.random() < 0.25) return;
    const last = this.coordinates[this.coordinates.length - 1];
    ctx.beginPath();
    ctx.lineWidth = this.width;
    ctx.moveTo(last[0], last[1]);
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle =
      'hsla(' + this.hue + ', 100%, ' + this.brightness + '%, ' + Math.max(0, this.alpha) + ')';
    ctx.stroke();
  };

  function createBurst(x, y, baseHue, type) {
    if (type === 'willow') {
      const count = 48;
      for (let i = 0; i < count; i++) {
        particles.push(
          new Particle(x, y, 42, {
            speed: random(2.2, 7.6),
            friction: 0.968,
            gravity: 1.18,
            decay: random(0.0065, 0.0115),
            trailLen: 11,
            width: 1.7,
            exactHue: random(36, 50),
          })
        );
      }
      return;
    }

    if (type === 'ring') {
      const count = 42;
      const ringSpeed = random(5.4, 7.6);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        particles.push(
          new Particle(x, y, baseHue, {
            angle: angle,
            speed: ringSpeed + random(-0.25, 0.25),
            friction: 0.952,
            gravity: 0.55,
            decay: random(0.012, 0.019),
            trailLen: 6,
          })
        );
      }
      return;
    }

    if (type === 'heart') {
      const count = 56;
      const scale = random(0.32, 0.44);
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const angle = Math.atan2(hy, hx);
        const speed = Math.sqrt(hx * hx + hy * hy) * scale;
        particles.push(
          new Particle(x, y, 342, {
            angle: angle,
            speed: speed,
            friction: 0.958,
            gravity: 0.28,
            decay: random(0.01, 0.016),
            trailLen: 6,
            exactHue: random(332, 356),
          })
        );
      }
      return;
    }

    if (type === 'star') {
      const points = 5;
      const count = 60;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const mod = (t % ((Math.PI * 2) / points)) / ((Math.PI * 2) / points);
        const radius = mod < 0.5 ? 1 - mod * 1.1 : (mod - 0.5) * 1.1 + 0.45;
        particles.push(
          new Particle(x, y, baseHue, {
            angle: t - Math.PI / 2,
            speed: radius * random(7.5, 9.0),
            friction: 0.954,
            gravity: 0.38,
            decay: random(0.011, 0.017),
            trailLen: 5,
            exactHue: random(42, 54),
          })
        );
      }
      return;
    }

    if (type === 'crackle') {
      const count = 34;
      for (let i = 0; i < count; i++) {
        particles.push(
          new Particle(x, y, baseHue, {
            speed: random(2.4, 9.2),
            friction: 0.945,
            gravity: 0.72,
            decay: random(0.018, 0.028),
            trailLen: 5,
            crackle: true,
            flicker: true,
          })
        );
      }
      return;
    }

    // Classic chrysanthemum
    const count = 48;
    for (let i = 0; i < count; i++) {
      particles.push(new Particle(x, y, baseHue));
    }
  }

  /**
   * Launch fireworks that form actual glowing text (e.g. "2027" or recipient name) in the sky!
   */
  function launchSkyText(text, customY) {
    const clean = String(text || '').trim().slice(0, 14);
    if (!clean) return;

    const off = document.createElement('canvas');
    const octx = off.getContext('2d');
    const fontSize = cw < 560 ? Math.max(42, Math.floor(cw * 0.14)) : Math.min(108, Math.floor(cw * 0.095));
    off.width = Math.min(cw, Math.max(320, Math.floor(clean.length * fontSize * 0.9 + 60)));
    off.height = Math.floor(fontSize * 1.5);

    octx.fillStyle = '#fff';
    octx.font = '700 ' + fontSize + 'px Cinzel, Montserrat, sans-serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(clean, off.width / 2, off.height / 2);

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const step = cw < 560 ? 5 : 6;
    const originX = cw / 2;
    const originY = typeof customY === 'number' ? customY : ch * 0.23;
    const hue = pick(palette().hues);

    let spawned = 0;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const idx = (y * off.width + x) * 4;
        if (img[idx + 3] > 150) {
          const tx = originX + (x - off.width / 2);
          const ty = originY + (y - off.height / 2);
          textParticles.push({
            x: originX + random(-18, 18),
            y: originY + random(-18, 18),
            tx: tx,
            ty: ty,
            vx: 0,
            vy: 0,
            hue: random(hue - 18, hue + 18),
            alpha: 1,
            life: 0,
            maxLife: random(115, 165),
            size: random(1.8, 2.8),
          });
          spawned++;
        }
      }
    }

    if (spawned > 0 && window.NewYearAudio) {
      window.NewYearAudio.playBurst('text');
    }
  }

  function launchConfetti(amount) {
    const count = amount || 110;
    const colors = palette().confetti;
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: random(cw * 0.1, cw * 0.9),
        y: random(-40, -10),
        w: random(5, 11),
        h: random(3, 6),
        vx: random(-2.2, 2.2),
        vy: random(2.4, 5.6),
        rot: random(0, Math.PI * 2),
        vrot: random(-0.14, 0.14),
        color: pick(colors),
        alpha: 1,
      });
    }
  }

  function launchSkyShot(tx, ty, typeOverride) {
    const startX = cw * 0.5 + random(-cw * 0.24, cw * 0.24);
    const startY = ch - Math.min(48, ch * 0.06);
    const targetX = typeof tx === 'number' ? tx : random(cw * 0.1, cw * 0.9);
    const targetY = typeof ty === 'number' ? ty : random(ch * 0.09, ch * 0.48);
    const hue = pick(palette().hues);
    fireworks.push(new Firework(startX, startY, targetX, targetY, hue, typeOverride));
  }

  function launchVolley(count) {
    const total = count || 5;
    for (let i = 0; i < total; i++) {
      window.setTimeout(function () {
        launchSkyShot(random(cw * 0.1, cw * 0.9), random(ch * 0.1, ch * 0.44));
      }, i * 165);
    }
  }

  function triggerGrandFinale(yearText, recipientName) {
    finaleActive = true;
    finaleTimer = 420; // ~7 seconds of rich barrage
    launchConfetti(140);
    if (window.NewYearAudio) {
      window.NewYearAudio.playCelebrateFanfare();
    }
    launchVolley(7);
    if (yearText) {
      window.setTimeout(function () {
        launchSkyText(yearText, ch * 0.21);
      }, 650);
    }
    if (recipientName) {
      window.setTimeout(function () {
        launchSkyText(recipientName, ch * 0.21);
      }, 2800);
    }
  }

  function drawStars() {
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(s.phase));
      ctx.fillStyle = 'rgba(255, 252, 240, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBokeh() {
    const rgb = palette().bokehColor;
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      b.y += b.vy;
      b.x += b.vx + Math.sin(b.phase) * 0.12;
      b.phase += 0.012;
      if (b.y < -20) {
        b.y = ch + 20;
        b.x = random(0, cw);
      }
      const a = b.alpha * (0.65 + 0.35 * Math.sin(b.phase));
      ctx.fillStyle = 'rgba(' + rgb + ', ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSkyline() {
    const p = palette();
    ctx.globalCompositeOperation = 'source-over';

    // Subtle horizon glow behind skyline
    const glow = ctx.createLinearGradient(0, ch - 180, 0, ch);
    glow.addColorStop(0, 'rgba(0,0,0,0)');
    glow.addColorStop(1, p.horizonGlow);
    ctx.fillStyle = glow;
    ctx.fillRect(0, ch - 180, cw, 180);

    // Building silhouettes
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      ctx.fillStyle = '#050711';
      ctx.fillRect(b.x, ch - b.h, b.w, b.h);

      if (b.hasSpire) {
        ctx.fillRect(b.x + b.w * 0.5 - 1, ch - b.h - 20, 2, 20);
      }

      // Glowing windows
      for (let j = 0; j < b.windows.length; j++) {
        const win = b.windows[j];
        let a = win.alpha;
        if (win.twinkle) {
          win.phase += 0.02;
          a *= 0.65 + 0.35 * Math.sin(win.phase);
        }
        ctx.fillStyle = p.windowColor;
        ctx.globalAlpha = a * 0.72;
        ctx.fillRect(win.x, win.y, win.w, win.h);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawTextParticles() {
    ctx.globalCompositeOperation = 'lighter';
    let i = textParticles.length;
    while (i--) {
      const p = textParticles[i];
      p.life++;
      if (p.life < 42) {
        p.x += (p.tx - p.x) * 0.12;
        p.y += (p.ty - p.y) * 0.12;
      } else {
        p.vy += 0.028;
        p.x += p.vx + random(-0.12, 0.12);
        p.y += p.vy;
        p.alpha = Math.max(0, 1 - (p.life - 42) / (p.maxLife - 42));
      }

      if (p.life >= p.maxLife || p.alpha <= 0.02) {
        textParticles.splice(i, 1);
        continue;
      }

      ctx.fillStyle = 'hsla(' + p.hue + ', 100%, 76%, ' + p.alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawConfetti() {
    ctx.globalCompositeOperation = 'source-over';
    let i = confetti.length;
    while (i--) {
      const c = confetti[i];
      c.x += c.vx + Math.sin(c.rot) * 0.6;
      c.y += c.vy;
      c.rot += c.vrot;
      if (c.y > ch + 20) {
        confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  function loop() {
    window.requestAnimationFrame(loop);

    // Clear with soft trail fade so CSS night-sky gradient shines through
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(0, 0, cw, ch);

    drawStars();
    drawBokeh();

    ctx.globalCompositeOperation = 'lighter';

    let i = fireworks.length;
    while (i--) {
      fireworks[i].draw();
      fireworks[i].update(i);
    }

    let j = particles.length;
    while (j--) {
      particles[j].draw();
      particles[j].update(j);
    }

    drawTextParticles();
    drawConfetti();
    drawSkyline();

    // Auto-launch sky shots
    if (finaleActive) {
      finaleTimer--;
      if (finaleTimer % 18 === 0) {
        launchSkyShot(random(cw * 0.08, cw * 0.92), random(ch * 0.08, ch * 0.45));
      }
      if (finaleTimer <= 0) {
        finaleActive = false;
      }
    } else if (timerTick >= timerTotal) {
      if (!mousedown) {
        launchSkyShot();
        if (Math.random() < 0.35) launchSkyShot();
        timerTick = 0;
      }
    } else {
      timerTick++;
    }

    if (limiterTick >= limiterTotal) {
      if (mousedown) {
        launchSkyShot(mx, my);
        limiterTick = 0;
      }
    } else {
      limiterTick++;
    }
  }

  function hideHint() {
    const hint = document.getElementById('sky-hint');
    if (hint) hint.classList.add('is-hidden');
  }

  canvas.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
  });

  canvas.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    mx = e.clientX;
    my = e.clientY;
    mousedown = true;
    launchSkyShot(mx, my);
    hideHint();
  });

  window.addEventListener('mouseup', function () {
    mousedown = false;
  });

  canvas.addEventListener(
    'touchstart',
    function (e) {
      const touch = e.touches[0];
      if (!touch) return;
      mx = touch.clientX;
      my = touch.clientY;
      mousedown = true;
      launchSkyShot(mx, my);
      hideHint();
    },
    { passive: true }
  );

  canvas.addEventListener(
    'touchmove',
    function (e) {
      const touch = e.touches[0];
      if (!touch) return;
      mx = touch.clientX;
      my = touch.clientY;
    },
    { passive: true }
  );

  window.addEventListener('touchend', function () {
    mousedown = false;
  });

  window.addEventListener('resize', resize);

  window.FireworksApp = {
    launchSkyShot: launchSkyShot,
    launchVolley: launchVolley,
    launchSkyText: launchSkyText,
    launchConfetti: launchConfetti,
    triggerGrandFinale: triggerGrandFinale,
    setTheme: function (themeName) {
      if (THEME_PALETTES[themeName]) {
        currentTheme = themeName;
      }
    },
  };

  resize();
  loop();
})();
