/**
 * 1-click 9:16 Greeting Card (PNG) exporter for WhatsApp Status / Instagram Story.
 */
(function () {
  const CARD_THEMES = {
    'royal-gold': {
      bgTop: '#030510',
      bgBottom: '#131830',
      accent: '#f5c36b',
      accentBright: '#ffe6a8',
      accentDeep: '#d38817',
      window: 'rgba(255, 221, 145, 0.85)',
      spark: '#ffd88a',
    },
    'midnight-neon': {
      bgTop: '#050412',
      bgBottom: '#1b0d2f',
      accent: '#ff5ec4',
      accentBright: '#a2f6ff',
      accentDeep: '#8c46ff',
      window: 'rgba(140, 240, 255, 0.82)',
      spark: '#ff7ad1',
    },
    'rose-gold': {
      bgTop: '#0d060b',
      bgBottom: '#2b121c',
      accent: '#f4a5a5',
      accentBright: '#ffe0db',
      accentDeep: '#c8707c',
      window: 'rgba(255, 210, 200, 0.84)',
      spark: '#f7b8b8',
    },
    'emerald-night': {
      bgTop: '#020b09',
      bgBottom: '#0a261f',
      accent: '#4fe3a5',
      accentBright: '#d6ffea',
      accentDeep: '#0f9d6b',
      window: 'rgba(255, 232, 165, 0.84)',
      spark: '#70f2ba',
    },
  };

  function wrapText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawStarburst(ctx, cx, cy, radius, color, count) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const r = radius * (0.65 + (i % 2) * 0.35);
      const grad = ctx.createLinearGradient(
        cx,
        cy,
        cx + Math.cos(angle) * r,
        cy + Math.sin(angle) * r
      );
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, '#ffffff');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * (r * 0.12), cy + Math.sin(angle) * (r * 0.12));
      ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  function downloadGreetingCard(wish) {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const theme = CARD_THEMES[wish.theme] || CARD_THEMES['royal-gold'];

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(0.75, theme.bgBottom);
    bg.addColorStop(1, '#03040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle stars
    for (let i = 0; i < 160; i++) {
      const sx = Math.random() * W;
      const sy = Math.random() * H * 0.82;
      const sr = 1 + Math.random() * 2.5;
      ctx.fillStyle = 'rgba(255, 252, 240, ' + (0.2 + Math.random() * 0.6) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Festive starbursts
    drawStarburst(ctx, 210, 320, 170, theme.spark, 28);
    drawStarburst(ctx, 860, 410, 210, theme.accent, 34);
    drawStarburst(ctx, 540, 250, 120, theme.accentBright, 22);
    drawStarburst(ctx, 190, 1340, 130, theme.accent, 24);
    drawStarburst(ctx, 890, 1280, 150, theme.spark, 26);

    // Thin gold inner frame
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 3;
    ctx.strokeRect(54, 54, W - 108, H - 108);
    ctx.globalAlpha = 1;

    // Text layout
    ctx.textAlign = 'center';
    let y = 700;

    if (wish.to) {
      ctx.font = 'italic 68px Georgia, serif';
      ctx.fillStyle = theme.accentBright;
      ctx.fillText('Dear ' + wish.to + ',', W / 2, y);
      y += 110;
    }

    ctx.font = '700 72px Cinzel, Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(wish.greeting.toUpperCase(), W / 2, y);
    y += 225;

    // Big metallic year
    const yearGrad = ctx.createLinearGradient(0, y - 160, 0, y + 20);
    yearGrad.addColorStop(0, theme.accentBright);
    yearGrad.addColorStop(0.55, theme.accent);
    yearGrad.addColorStop(1, theme.accentDeep);
    ctx.font = '700 220px Cinzel, Georgia, serif';
    ctx.fillStyle = yearGrad;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 36;
    ctx.fillText(wish.year, W / 2, y);
    ctx.shadowBlur = 0;
    y += 110;

    // Wrapped message
    ctx.font = '400 40px Montserrat, Arial, sans-serif';
    ctx.fillStyle = 'rgba(248, 249, 252, 0.86)';
    const lines = wrapText(ctx, wish.message, 800);
    lines.slice(0, 6).forEach(function (line) {
      ctx.fillText(line, W / 2, y);
      y += 58;
    });

    if (wish.from) {
      y += 55;
      ctx.font = '600 42px Montserrat, Arial, sans-serif';
      ctx.fillStyle = theme.accent;
      ctx.fillText('— ' + wish.from, W / 2, y);
    }

    // Bottom city skyline silhouette
    let bx = -10;
    while (bx < W + 40) {
      const bw = 60 + Math.random() * 110;
      const bh = 90 + Math.random() * 190;
      ctx.fillStyle = '#04060f';
      ctx.fillRect(bx, H - bh, bw, bh);
      const cols = Math.max(2, Math.floor((bw - 18) / 20));
      const rows = Math.max(2, Math.floor((bh - 20) / 22));
      ctx.fillStyle = theme.window;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < 0.32) {
            ctx.fillRect(bx + 12 + c * 18, H - bh + 16 + r * 20, 7, 10);
          }
        }
      }
      bx += bw - 6;
    }

    const link = document.createElement('a');
    const safeYear = String(wish.year || '2027').replace(/[^a-zA-Z0-9_-]/g, '');
    link.download = 'happy-new-year-' + safeYear + '.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  window.CardExporter = {
    downloadGreetingCard: downloadGreetingCard,
  };
})();
