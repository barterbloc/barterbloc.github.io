// Barterbloc 3D trade network: accounts are nodes, trades are edges, pulses show which way value flowed.
window.BBNet = (function () {
  'use strict';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function create(canvas, opt) {
    opt = opt || {};
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    host.appendChild(probe);
    const tip = document.createElement('div');
    tip.className = 'tip'; tip.hidden = true; host.appendChild(tip);

    let nodes = [], edges = [], byId = new Map(), proj = new Map();
    let yaw = 0.7, pitch = -0.28, zoom = 1, drag = null, hover = null, sel = null;
    let auto = !reduce(), labels = true, alive = true, raf = 0, last = 0, W = 0, H = 0, dpr = 1;
    let filter = () => true, colors = null, colorsAt = 0, sig = '';

    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    });
    ro.observe(canvas);

    function css(v) { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; }
    function readColors() {
      colors = { ink: css('--ink'), bg: css('--bg'), card: css('--card'), mut: css('--mut'), sea: css('--sea'),
        sun: css('--sun'), hot: css('--hot'), dispute: css('--dispute'),
        goods: css('--p-goods'), service: css('--p-service'), knowledge: css('--p-knowledge'), gift: css('--p-gift') };
      colorsAt = performance.now();
    }

    function rnd() {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 120 + Math.random() * 80, s = Math.sqrt(1 - u * u);
      return { x: r * s * Math.cos(th), y: r * u, z: r * s * Math.sin(th) };
    }

    function setData(ns, es) {
      const s = JSON.stringify([ns.map(n => [n.id, n.size, n.me, n.verified, n.group, !!n.cause]), es.map(e => [e.id, e.status])]);
      if (s === sig) return; sig = s;
      const old = byId; byId = new Map();
      nodes = ns.map(n => { const o = old.get(n.id); const p = o ? { x: o.x, y: o.y, z: o.z } : rnd(); const nn = Object.assign({}, n, p); byId.set(n.id, nn); return nn; });
      edges = es.filter(e => byId.has(e.a) && byId.has(e.b) && e.a !== e.b).map((e, i) => Object.assign({}, e, { A: byId.get(e.a), B: byId.get(e.b), off: (i * 0.377) % 1 }));
      layout(old.size ? 90 : (nodes.length > 200 ? 90 : 260));
      if (sel && !byId.has(sel)) sel = null;
    }

    function layout(it) {
      const n = nodes.length; if (!n) return;
      const K = 120;
      for (let k = 0; k < it; k++) {
        const cool = 1 - k / it;
        for (const a of nodes) { a.fx = -a.x * 0.01; a.fy = -a.y * 0.01; a.fz = -a.z * 0.01; }
        for (let i = 0; i < n; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < n; j++) {
            const b = nodes[j];
            let dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
            const d2 = dx * dx + dy * dy + dz * dz + 0.01;
            if (d2 > 360000) continue;
            const d = Math.sqrt(d2), f = 6000 / d2;
            dx /= d; dy /= d; dz /= d;
            a.fx += dx * f; a.fy += dy * f; a.fz += dz * f; b.fx -= dx * f; b.fy -= dy * f; b.fz -= dz * f;
          }
        }
        for (const e of edges) {
          const a = e.A, b = e.B;
          let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.01, f = (d - K) * 0.03;
          dx /= d; dy /= d; dz /= d;
          a.fx += dx * f; a.fy += dy * f; a.fz += dz * f; b.fx -= dx * f; b.fy -= dy * f; b.fz -= dz * f;
        }
        const groups = new Map();
        for (const a of nodes) { if (!a.group) continue; const g = groups.get(a.group) || { x: 0, y: 0, z: 0, n: 0 }; g.x += a.x; g.y += a.y; g.z += a.z; g.n++; groups.set(a.group, g); }
        for (const a of nodes) {
          const g = a.group && groups.get(a.group);
          if (g && g.n > 1) { a.fx += (g.x / g.n - a.x) * 0.04; a.fy += (g.y / g.n - a.y) * 0.04; a.fz += (g.z / g.n - a.z) * 0.04; }
          const m = Math.hypot(a.fx, a.fy, a.fz), lim = 12 * cool + 0.5, s = m > lim ? lim / m : 1;
          a.x += a.fx * s; a.y += a.fy * s; a.z += a.fz * s;
        }
      }
      let mx = 1; for (const a of nodes) mx = Math.max(mx, Math.hypot(a.x, a.y, a.z));
      const sc = n > 1 ? 230 / mx : 1; for (const a of nodes) { a.x *= sc; a.y *= sc; a.z *= sc; }
    }

    function P(p) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x = p.x * cy - p.z * sy; let z = p.x * sy + p.z * cy;
      const y = p.y * cp - z * sp; z = p.y * sp + z * cp;
      const f = 760 / (760 + z) * zoom * Math.min(W, H) / 600;
      return { x: W / 2 + x * f, y: H / 2 + y * f, s: f, z };
    }
    const radius = (n, p) => (4 + Math.sqrt(n.size) * 3.2) * p.s;
    const pillarColor = k => (colors && colors[k]) || '#888';

    function frame(t) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!W || !H || !canvas.isConnected) return;
      const dt = Math.min(50, t - (last || t)); last = t;
      if (auto && !drag && !reduce()) yaw += dt * 0.00011;
      if (!colors || t - colorsAt > 800) readColors();
      const C = colors;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      proj = new Map();
      for (const n of nodes) proj.set(n.id, P(n));
      const focus = sel || hover;
      // edges
      for (const e of edges) {
        const a = proj.get(e.a), b = proj.get(e.b);
        const on = filter(e) && (!focus || e.a === focus || e.b === focus);
        const depth = (a.z + b.z) / 2;
        ctx.globalAlpha = (on ? 1 : 0.12) * Math.max(0.25, Math.min(0.95, 0.7 - depth / 700));
        ctx.strokeStyle = e.status === 'disputed' ? C.dispute : pillarColor(e.pillar);
        ctx.lineWidth = Math.max(1, Math.min(6, 0.8 + e.w)) * ((a.s + b.s) / 2);
        ctx.setLineDash(e.status === 'active' ? [7, 5] : e.status === 'disputed' ? [2, 5] : []);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);
      // pulses: value moving from giver to receiver
      for (const e of edges) {
        if (e.status !== 'done' || !filter(e)) continue;
        if (focus && e.a !== focus && e.b !== focus) continue;
        const flows = [[e.from, e.to, e.pillar, e.off]];
        if (e.swap) flows.push([e.to, e.from, e.swapPillar || e.pillar, (e.off + 0.5) % 1]);
        for (const [f, to, pl, off] of flows) {
          const a = proj.get(f), b = proj.get(to); if (!a || !b) continue;
          const k = reduce() ? 0.5 : ((t / 2600) + off) % 1;
          ctx.globalAlpha = 0.95; ctx.fillStyle = pillarColor(pl);
          ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 3.2 * ((a.s + b.s) / 2), 0, Math.PI * 2); ctx.fill();
        }
      }
      // nodes, far to near
      const order = nodes.slice().sort((p, q) => proj.get(q.id).z - proj.get(p.id).z);
      ctx.font = '600 12px ' + getComputedStyle(canvas).fontFamily;
      ctx.textAlign = 'center';
      for (const n of order) {
        const p = proj.get(n.id), r = radius(n, p);
        const lit = !focus || n.id === focus || edges.some(e => (e.a === focus && e.b === n.id) || (e.b === focus && e.a === n.id));
        ctx.globalAlpha = lit ? Math.max(0.45, Math.min(1, 0.85 - p.z / 900)) : 0.18;
        ctx.fillStyle = n.cause ? C.gift : n.me ? C.hot : C.sea;
        ctx.beginPath();
        if (n.cause) { const q = r * 1.25; ctx.moveTo(p.x, p.y - q); ctx.lineTo(p.x + q, p.y); ctx.lineTo(p.x, p.y + q); ctx.lineTo(p.x - q, p.y); ctx.closePath(); }
        else ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = n.id === sel ? 4 : 2;
        ctx.strokeStyle = n.id === sel || n.id === hover ? C.ink : (n.verified ? C.sun : C.card);
        ctx.stroke();
        if (labels && lit && (n.id === focus || p.s > 0.95 || nodes.length <= 40)) {
          ctx.globalAlpha = lit ? 1 : 0.3;
          ctx.lineWidth = 4; ctx.strokeStyle = C.bg; ctx.strokeText(n.label, p.x, p.y + r + 14);
          ctx.fillStyle = C.ink; ctx.fillText(n.label, p.x, p.y + r + 14);
        }
      }
      ctx.globalAlpha = 1;
    }

    function pick(mx, my) {
      let best = null, bd = 1e9;
      for (const n of nodes) {
        const p = proj.get(n.id); if (!p) continue;
        const d = Math.hypot(p.x - mx, p.y - my), r = radius(n, p) + 6;
        if (d < r && p.z < bd) { best = n; bd = p.z; }
      }
      return best;
    }
    function local(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function showTip(n, x, y) {
      if (!n) { tip.hidden = true; return; }
      tip.textContent = n.tip || n.label; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
    }
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag');
      drag = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false };
    });
    canvas.addEventListener('pointermove', e => {
      const [x, y] = local(e);
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        yaw = drag.yaw + dx * 0.006; pitch = Math.max(-1.35, Math.min(1.35, drag.pitch + dy * 0.006));
        return;
      }
      const n = pick(x, y); hover = n ? n.id : null; canvas.style.cursor = n ? 'pointer' : '';
      showTip(n, x, y);
    });
    const end = e => {
      canvas.classList.remove('drag');
      if (drag && !drag.moved) { const [x, y] = local(e); const n = pick(x, y); sel = n ? n.id : null; opt.onPick && opt.onPick(sel); }
      drag = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('drag'); });
    canvas.addEventListener('pointerleave', () => { hover = null; tip.hidden = true; });
    canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.4, Math.min(3.2, zoom * Math.exp(-e.deltaY * 0.0012))); }, { passive: false });
    canvas.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowLeft') yaw -= 0.12; else if (k === 'ArrowRight') yaw += 0.12;
      else if (k === 'ArrowUp') pitch = Math.max(-1.35, pitch - 0.12); else if (k === 'ArrowDown') pitch = Math.min(1.35, pitch + 0.12);
      else if (k === '+' || k === '=') zoom = Math.min(3.2, zoom * 1.15); else if (k === '-') zoom = Math.max(0.4, zoom / 1.15);
      else return;
      e.preventDefault();
    });
    raf = requestAnimationFrame(frame);

    return {
      setData,
      setFilter(fn) { filter = fn || (() => true); },
      select(id) { sel = id && byId.has(id) ? id : null; },
      zoomBy(f) { zoom = Math.max(0.4, Math.min(3.2, zoom * f)); },
      reset() { yaw = 0.7; pitch = -0.28; zoom = 1; sel = null; opt.onPick && opt.onPick(null); },
      setAuto(b) { auto = !!b; }, get auto() { return auto; },
      setLabels(b) { labels = !!b; }, get labels() { return labels; },
      refreshColors() { colors = null; },
      destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); probe.remove(); tip.remove(); }
    };
  }
  return { create };
})();
