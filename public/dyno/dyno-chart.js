(function (global) {
  'use strict';

  function buildCurves(opts) {
    const fuel = String(opts.fuel || '').toLowerCase();
    const isDiesel = fuel.indexOf('diesel') !== -1;
    const isEV = fuel === 'ev' || fuel.indexOf('electric') !== -1;
    const unitFactor = opts.unit === 'kw' ? 0.73549875 : 1;

    const pStdPeak = Math.max(10, (opts.bhpStd || 150) * unitFactor);
    const pTunPeak = Math.max(pStdPeak, (opts.bhpTun || opts.bhpStd || 185) * unitFactor);
    const tStdPeak = Math.max(20, opts.tqStd || 300);
    const tTunPeak = Math.max(tStdPeak, opts.tqTun || opts.tqStd || 380);

    const minRpm = isEV ? 500 : (isDiesel ? 1000 : 1200);
    const maxRpm = isEV ? 11000 : (isDiesel ? 4800 : 6800);
    const steps = 48;

    function torqueShape(norm, tunedBoost) {
      if (isEV) {
        if (norm < 0.42) return 0.96 + 0.04 * Math.sin((norm / 0.42) * Math.PI);
        const drop = (norm - 0.42) / 0.58;
        return Math.max(0.32, 1.0 - 0.62 * Math.pow(drop, 1.45));
      }
      if (isDiesel) {
        if (norm < 0.22) {
          const r = norm / 0.22;
          return 0.42 + 0.58 * (1 - Math.pow(1 - r, 2.2));
        }
        if (norm < 0.48) {
          const r = (norm - 0.22) / 0.26;
          return 0.985 + 0.015 * Math.sin(r * Math.PI);
        }
        const r = (norm - 0.48) / 0.52;
        const hold = tunedBoost ? 0.46 : 0.52;
        return Math.max(0.38, 0.99 - hold * Math.pow(r, 1.45));
      }
      if (norm < 0.25) {
        const r = norm / 0.25;
        return 0.52 + 0.48 * (1 - Math.pow(1 - r, 2.0));
      }
      if (norm < 0.62) {
        const r = (norm - 0.25) / 0.37;
        return 0.97 + 0.03 * Math.sin(r * Math.PI);
      }
      const r = (norm - 0.62) / 0.38;
      const hold = tunedBoost ? 0.26 : 0.33;
      return Math.max(0.55, 0.99 - hold * Math.pow(r, 1.5));
    }

    const raw = [];
    let maxRawPStd = 0, maxRawPTun = 0, maxRawTStd = 0, maxRawTTun = 0;

    for (let i = 0; i <= steps; i++) {
      const norm = i / steps;
      const rpm = Math.round(minRpm + norm * (maxRpm - minRpm));
      const ts = torqueShape(norm, false);
      const tt = torqueShape(norm, true);
      const ps = ts * rpm;
      const pt = tt * rpm;
      if (ps > maxRawPStd) maxRawPStd = ps;
      if (pt > maxRawPTun) maxRawPTun = pt;
      if (ts > maxRawTStd) maxRawTStd = ts;
      if (tt > maxRawTTun) maxRawTTun = tt;
      raw.push({ rpm: rpm, ts: ts, tt: tt, ps: ps, pt: pt });
    }

    return raw.map(function (pt) {
      return {
        rpm: pt.rpm,
        tStd: Math.round((pt.ts / maxRawTStd) * tStdPeak),
        tTun: Math.round((pt.tt / maxRawTTun) * tTunPeak),
        pStd: Math.round((pt.ps / maxRawPStd) * pStdPeak),
        pTun: Math.round((pt.pt / maxRawPTun) * pTunPeak)
      };
    });
  }

  function drawSmoothLine(ctx, pts, xFn, yFn, key) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(xFn(0), yFn(pts[0][key]));
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (xFn(i) + xFn(i + 1)) / 2;
      const yc = (yFn(pts[i][key]) + yFn(pts[i + 1][key])) / 2;
      ctx.quadraticCurveTo(xFn(i), yFn(pts[i][key]), xc, yc);
    }
    const last = pts.length - 1;
    ctx.lineTo(xFn(last), yFn(pts[last][key]));
  }

  function createDynoChart(canvas, options) {
    const ctx = canvas.getContext('2d');
    let state = Object.assign({
      bhpStd: 200,
      bhpTun: 250,
      tqStd: 400,
      tqTun: 500,
      fuel: 'Diesel',
      unit: 'hp',
      theme: 'dark',
      accent: '#b31b27',
      lang: 'de'
    }, options || {});

    let curves = buildCurves(state);
    let hoverIdx = -1;
    let animProgress = 0;
    let rafId = null;

    function getPalette() {
      const isDark = state.theme !== 'light';
      return {
        isDark: isDark,
        bg: isDark ? '#0b0b0f' : '#ffffff',
        grid: isDark ? 'rgba(255,255,255,0.065)' : 'rgba(10,10,14,0.08)',
        axisText: isDark ? '#787886' : '#646472',
        stdPower: isDark ? 'rgba(255,255,255,0.34)' : 'rgba(10,10,14,0.35)',
        stdTorque: isDark ? 'rgba(160,160,174,0.32)' : 'rgba(90,90,104,0.32)',
        tunPower: state.accent || '#b31b27',
        tunTorque: isDark ? '#f4f4f6' : '#18181f',
        crosshair: isDark ? 'rgba(179,27,39,0.5)' : 'rgba(179,27,39,0.4)',
        hudBg: isDark ? 'rgba(10, 10, 14, 0.95)' : 'rgba(255, 255, 255, 0.97)',
        hudBorder: isDark ? 'rgba(179,27,39,0.45)' : 'rgba(179,27,39,0.35)',
        hudText: isDark ? '#ffffff' : '#0a0a0e',
        hudSub: isDark ? '#a1a1aa' : '#646472'
      };
    }

    function getPad(width) {
      const compact = width < 440;
      return {
        top: 24,
        right: compact ? 42 : 56,
        bottom: 36,
        left: compact ? 40 : 54
      };
    }

    function render() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(260, Math.round(rect.width || 620));
      const height = Math.max(220, Math.round(rect.height || 300));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const pal = getPalette();
      const pad = getPad(width);
      const plotW = width - pad.left - pad.right;
      const plotH = height - pad.top - pad.bottom;

      ctx.clearRect(0, 0, width, height);

      const maxP = Math.ceil((Math.max.apply(null, curves.map(function (c) { return c.pTun; })) * 1.14) / 20) * 20;
      const maxT = Math.ceil((Math.max.apply(null, curves.map(function (c) { return c.tTun; })) * 1.14) / 50) * 50;

      const xFn = function (idx) { return pad.left + (idx / (curves.length - 1)) * plotW; };
      const yPower = function (val) { return pad.top + plotH - (val / maxP) * plotH; };
      const yTorque = function (val) { return pad.top + plotH - (val / maxT) * plotH; };

      const compact = width < 440;
      const yTicks = compact ? 4 : 5;
      ctx.font = '600 ' + (compact ? '10px' : '11px') + ' "JetBrains Mono", monospace';
      ctx.lineWidth = 1;

      for (let i = 0; i <= yTicks; i++) {
        const y = pad.top + (plotH / yTicks) * i;
        ctx.strokeStyle = pal.grid;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + plotW, y);
        ctx.stroke();

        const pVal = Math.round(maxP * (1 - i / yTicks));
        ctx.fillStyle = pal.axisText;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(pVal), pad.left - 8, y);

        const tVal = Math.round(maxT * (1 - i / yTicks));
        ctx.textAlign = 'left';
        ctx.fillText(String(tVal), pad.left + plotW + 8, y);
      }

      const pUnit = state.unit === 'kw' ? 'kW' : (state.lang === 'de' ? 'PS' : 'HP');
      ctx.font = '700 10px "Inter", sans-serif';
      ctx.fillStyle = pal.tunPower;
      ctx.textAlign = 'right';
      ctx.fillText(pUnit, pad.left - 8, pad.top - 12);

      ctx.fillStyle = pal.tunTorque;
      ctx.textAlign = 'left';
      ctx.fillText('Nm', pad.left + plotW + 8, pad.top - 12);

      const xTickCount = compact ? 4 : 6;
      ctx.font = '600 ' + (compact ? '10px' : '11px') + ' "JetBrains Mono", monospace';
      ctx.fillStyle = pal.axisText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      for (let i = 0; i <= xTickCount; i++) {
        const idx = Math.round((curves.length - 1) * (i / xTickCount));
        const x = xFn(idx);
        ctx.strokeStyle = pal.grid;
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();
        ctx.fillText(curves[idx].rpm.toString(), x, pad.top + plotH + 8);
      }
      ctx.font = '600 9.5px "Inter", sans-serif';
      ctx.fillText('U/MIN (RPM)', pad.left + plotW / 2, pad.top + plotH + 22);

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.left - 2, pad.top - 4, (plotW + 4) * animProgress, plotH + 8);
      ctx.clip();

      // Red glow fill under Tuned Power
      drawSmoothLine(ctx, curves, xFn, yPower, 'pTun');
      ctx.lineTo(xFn(curves.length - 1), pad.top + plotH);
      ctx.lineTo(xFn(0), pad.top + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
      grad.addColorStop(0, hexToRgba(pal.tunPower, pal.isDark ? 0.28 : 0.16));
      grad.addColorStop(1, hexToRgba(pal.tunPower, 0.0));
      ctx.fillStyle = grad;
      ctx.fill();

      // 1) Original Torque (dashed)
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = pal.stdTorque;
      ctx.lineWidth = 1.6;
      drawSmoothLine(ctx, curves, xFn, yTorque, 'tStd');
      ctx.stroke();
      ctx.restore();

      // 2) Original Power (dashed)
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = pal.stdPower;
      ctx.lineWidth = 1.8;
      drawSmoothLine(ctx, curves, xFn, yPower, 'pStd');
      ctx.stroke();
      ctx.restore();

      // 3) Tuned Torque (crisp platinum white / jet black in light mode)
      ctx.save();
      ctx.strokeStyle = pal.tunTorque;
      ctx.lineWidth = 2.4;
      drawSmoothLine(ctx, curves, xFn, yTorque, 'tTun');
      ctx.stroke();
      ctx.restore();

      // 4) Tuned Power (glowing racing red)
      ctx.save();
      ctx.strokeStyle = pal.tunPower;
      ctx.lineWidth = 3.2;
      ctx.shadowColor = hexToRgba(pal.tunPower, 0.55);
      ctx.shadowBlur = 12;
      drawSmoothLine(ctx, curves, xFn, yPower, 'pTun');
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      if (hoverIdx >= 0 && hoverIdx < curves.length) {
        const pt = curves[hoverIdx];
        const cx = xFn(hoverIdx);

        ctx.save();
        ctx.strokeStyle = pal.crosshair;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, pad.top);
        ctx.lineTo(cx, pad.top + plotH);
        ctx.stroke();
        ctx.restore();

        drawDot(ctx, cx, yPower(pt.pStd), pal.stdPower, 3.8);
        drawDot(ctx, cx, yTorque(pt.tStd), pal.stdTorque, 3.8);
        drawDot(ctx, cx, yTorque(pt.tTun), pal.tunTorque, 5.2, pal.bg);
        drawDot(ctx, cx, yPower(pt.pTun), pal.tunPower, 6, pal.bg);

        const boxW = compact ? 168 : 196;
        const boxH = 84;
        let bx = cx + 12;
        if (bx + boxW > width - pad.right + 8) bx = cx - boxW - 12;
        if (bx < pad.left) bx = pad.left + 4;
        const by = pad.top + 6;

        ctx.save();
        roundRect(ctx, bx, by, boxW, boxH, 8);
        ctx.fillStyle = pal.hudBg;
        ctx.fill();
        ctx.strokeStyle = pal.hudBorder;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.hudText;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(pt.rpm + ' RPM', bx + 10, by + 9);

        const dP = pt.pTun - pt.pStd;
        const dT = pt.tTun - pt.tStd;

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.tunPower;
        ctx.fillText('● ' + pt.pTun + ' ' + pUnit + (dP > 0 ? ' (+' + dP + ')' : ''), bx + 10, by + 28);

        ctx.fillStyle = pal.tunTorque;
        ctx.fillText('● ' + pt.tTun + ' Nm' + (dT > 0 ? ' (+' + dT + ')' : ''), bx + 10, by + 46);

        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.hudSub;
        ctx.fillText('Serie: ' + pt.pStd + ' ' + pUnit + ' / ' + pt.tStd + ' Nm', bx + 10, by + 64);
        ctx.restore();
      }

      ctx.restore();
    }

    function drawDot(c, x, y, color, radius, stroke) {
      c.save();
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = 2;
        c.stroke();
      }
      c.restore();
    }

    function roundRect(c, x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r);
      c.quadraticCurveTo(x, y, x + r, y);
      c.closePath();
    }

    function hexToRgba(hex, alpha) {
      const h = (hex || '#e11d2e').replace('#', '');
      const full = h.length === 3 ? h.split('').map(function (ch) { return ch + ch; }).join('') : h;
      const num = parseInt(full, 16);
      return 'rgba(' + ((num >> 16) & 255) + ',' + ((num >> 8) & 255) + ',' + (num & 255) + ',' + alpha + ')';
    }

    function animate() {
      if (rafId) cancelAnimationFrame(rafId);
      animProgress = 0;
      const start = performance.now();
      const duration = 640;
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        animProgress = 1 - Math.pow(1 - t, 3);
        render();
        if (t < 1) rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }

    function onPointer(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const x = clientX - rect.left;
      const pad = getPad(rect.width);
      const plotW = Math.max(80, rect.width - pad.left - pad.right);
      const norm = (x - pad.left) / plotW;
      if (norm < -0.02 || norm > 1.02) {
        hoverIdx = -1;
      } else {
        hoverIdx = Math.max(0, Math.min(curves.length - 1, Math.round(norm * (curves.length - 1))));
      }
      render();
    }

    function onLeave() {
      hoverIdx = -1;
      render();
    }

    canvas.addEventListener('mousemove', onPointer);
    canvas.addEventListener('touchstart', onPointer, { passive: true });
    canvas.addEventListener('touchmove', onPointer, { passive: true });
    canvas.addEventListener('mouseleave', onLeave);

    const onResize = function () { render(); };
    window.addEventListener('resize', onResize);

    animate();

    return {
      update: function (nextOpts) {
        state = Object.assign(state, nextOpts || {});
        curves = buildCurves(state);
        animate();
      },
      destroy: function () {
        if (rafId) cancelAnimationFrame(rafId);
        canvas.removeEventListener('mousemove', onPointer);
        canvas.removeEventListener('touchstart', onPointer);
        canvas.removeEventListener('touchmove', onPointer);
        canvas.removeEventListener('mouseleave', onLeave);
        window.removeEventListener('resize', onResize);
      }
    };
  }

  global.DCFGChart = { create: createDynoChart };
})(window);
