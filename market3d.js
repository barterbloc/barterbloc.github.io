// Barterbloc 3D market square: members stand as their avatars around four stalls (goods, services,
// knowledge, gifts). Recent trades play out as two avatars meeting and handing parcels across.
window.BBMarket = (function () {
  'use strict';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const STALLS = [['goods', 'Goods'], ['service', 'Services'], ['knowledge', 'Knowledge'], ['gift', 'Gifts']];
  const R = 210, STALL_R = 172;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

  function create(canvas, opt) {
    opt = opt || {};
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    host.appendChild(probe);
    const tip = document.createElement('div');
    tip.className = 'tip'; tip.hidden = true; host.appendChild(tip);

    let people = [], byId = new Map(), trades = [], height = 0, sig = '';
    let yaw = 0.5, pitch = 0.56, zoom = 1, drag = null, hover = null, hoverStall = null, sel = null;
    let auto = !reduce(), alive = true, raf = 0, last = 0, W = 0, H = 0, dpr = 1, vis = true, clock = 0;
    let colors = null, colorsAt = 0, meets = [], nextTrade = 0, hits = [], stallHits = [];

    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    });
    ro.observe(canvas);
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); }) : null;
    if (io) io.observe(canvas);

    function css(v) { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; }
    const rgb = s => { const m = String(s).match(/[\d.]+/g) || [128, 128, 128]; return [+m[0], +m[1], +m[2]]; };
    function readColors() {
      const c = { ink: css('--ink'), bg: css('--bg'), card: css('--card'), soft: css('--soft'), line: css('--line'), mut: css('--mut'),
        sea: css('--sea'), hot: css('--hot'), goods: css('--p-goods'), service: css('--p-service'), knowledge: css('--p-knowledge'), gift: css('--p-gift') };
      c.rgb = {}; for (const k in c) if (typeof c[k] === 'string') c.rgb[k] = rgb(c[k]);
      const b = c.rgb.card; c.dark = (0.299 * b[0] + 0.587 * b[1] + 0.114 * b[2]) < 128;
      colors = c; colorsAt = performance.now();
    }
    const shade = (a, k, al) => `rgba(${Math.round(Math.min(255, a[0] * k))},${Math.round(Math.min(255, a[1] * k))},${Math.round(Math.min(255, a[2] * k))},${al == null ? 1 : al})`;
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

    function stallAngle(i) { return -Math.PI / 2 + i * TAU / 4 + Math.PI / 4; }
    function homeOf(p, i, n) {
      const si = STALLS.findIndex(s => s[0] === p.pillar);
      const h = hash(p.id), h2 = hash(p.id + '~');
      if (si < 0) { const a = stallAngle(Math.floor(h * 4)) + Math.PI / 4 + (h2 - 0.5) * 0.7; const r = 88 + hash(p.id + '#') * 50; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; }
      const a = stallAngle(si) + (h - 0.5) * 0.9, r = 84 + h2 * 50;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r };
    }

    function setData(d) {
      const s = JSON.stringify([d.people.map(p => [p.id, p.code, p.pillar, p.me, p.label]), d.trades.map(t => t.id), d.height]);
      if (s === sig) return; sig = s;
      const old = byId; byId = new Map();
      people = d.people.map((p, i) => {
        const o = old.get(p.id), home = homeOf(p, i, d.people.length);
        const q = Object.assign({}, p, { home, x: o ? o.x : home.x, z: o ? o.z : home.z, face: o ? o.face : 1, busy: o ? o.busy : false, phase: hash(p.id) * TAU });
        byId.set(p.id, q); return q;
      });
      trades = d.trades.filter(t => byId.has(t.a) && byId.has(t.b) && t.a !== t.b);
      height = d.height || 0;
      meets = meets.filter(m => byId.has(m.a) && byId.has(m.b));
      for (const p of people) p.busy = meets.some(m => m.a === p.id || m.b === p.id);
      if (sel && !byId.has(sel)) sel = null;
    }

    // ---------- projection: world x,z on the ground, y up ----------
    function P(x, y, z) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const rx = x * cy - z * sy, rz = x * sy + z * cy;
      const vy = y * cp + rz * sp, vz = rz * cp - y * sp;
      const f = 900 / (900 + vz) * zoom * Math.min(W / 440, H / 270);
      return { x: W / 2 + rx * f, y: H * 0.56 - vy * f, s: f, z: vz };
    }

    function poly(pts, fill, stroke) {
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
    }
    const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q.x * r.y - r.x * q.y; } return a / 2; };
    // A box from its centre on the ground, size and turn; light comes from above and the camera's left.
    function box(cx, cz, y0, w, h, d, ang, base, out) {
      const c = Math.cos(ang), s = Math.sin(ang);
      const v = (dx, dy, dz) => P(cx + dx * c - dz * s, y0 + dy, cz + dx * s + dz * c);
      const hw = w / 2, hd = d / 2;
      const b = [v(-hw, 0, -hd), v(hw, 0, -hd), v(hw, 0, hd), v(-hw, 0, hd)], t = [v(-hw, h, -hd), v(hw, h, -hd), v(hw, h, hd), v(-hw, h, hd)];
      const faces = [[t, 1.12], [[b[0], b[1], t[1], t[0]], 0.78], [[b[1], b[2], t[2], t[1]], 0.92], [[b[2], b[3], t[3], t[2]], 0.84], [[b[3], b[0], t[0], t[3]], 0.7]];
      for (const [f, k] of faces) if (area(f) < 0) out.push(() => poly(f, shade(base, k), shade(base, k * 0.8)));
    }

    function drawGround(C) {
      const N = 72, ring = r => Array.from({ length: N }, (_, i) => P(Math.cos(i / N * TAU) * r, 0, Math.sin(i / N * TAU) * r));
      const g = C.rgb.soft, edge = C.rgb.line;
      poly(ring(R + 10), shade(edge, C.dark ? 1.15 : 0.97));
      poly(ring(R), shade(g, C.dark ? 1.05 : 1));
      ctx.lineWidth = 1;
      ctx.strokeStyle = shade(edge, 1, C.dark ? 0.55 : 0.8);
      for (const r of [60, 120]) { const p = ring(r); ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke(); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, p = P(Math.cos(a) * 60, 0, Math.sin(a) * 60), q = P(Math.cos(a) * R, 0, Math.sin(a) * R); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }

    function stallDrawables(C, out) {
      stallHits = [];
      STALLS.forEach(([k, label], i) => {
        const a = stallAngle(i), cx = Math.cos(a) * STALL_R, cz = Math.sin(a) * STALL_R, ang = a + Math.PI / 2, col = C.rgb[k] || C.rgb.mut;
        const wood = C.dark ? [150, 118, 88] : [196, 160, 120], lit = hoverStall === k;
        const c = Math.cos(ang), s = Math.sin(ang), back = -15, at = (dx, dz) => [cx + dx * c - dz * s, cz + dx * s + dz * c];
        const counter = []; box(cx, cz, 0, 64, 20, 22, ang, wood, counter);
        out.push({ z: P(cx, 10, cz).z, draw: () => { for (const f of counter) f(); } });
        for (const dx of [-29, 29]) { const [px, pz] = at(dx, back), post = []; box(px, pz, 0, 3, 52, 3, ang, wood, post); out.push({ z: P(px, 26, pz).z, draw: () => { for (const f of post) f(); } }); }
        const parts = [];
        // awning: a sloped striped roof
        const v = (dx, y, dz) => P(cx + dx * c - dz * s, y, cz + dx * s + dz * c);
        const roofK = lit ? 1.18 : 1;
        for (let j = 0; j < 6; j++) {
          const x0 = -36 + j * 12, x1 = x0 + 12, q = [v(x0, 56, -18), v(x1, 56, -18), v(x1, 42, 14), v(x0, 42, 14)];
          parts.push(() => poly(q, j % 2 ? shade(mix(col, [255, 255, 255], 0.55), roofK) : shade(col, roofK)));
        }
        const front = [v(-36, 42, 14), v(36, 42, 14), v(36, 35, 16), v(-36, 35, 16)];
        parts.push(() => poly(front, shade(col, 0.82 * roofK)));
        const sign = P(cx, 68, cz), depth = P(cx, 48, cz).z;
        out.push({ z: depth, draw: () => {
          for (const f of parts) f();
          ctx.font = `700 ${Math.round(Math.max(10, 13 * sign.s))}px ` + getComputedStyle(canvas).fontFamily;
          ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = C.card; ctx.strokeText(label, sign.x, sign.y); ctx.fillStyle = C.ink; ctx.fillText(label, sign.x, sign.y);
          const p0 = P(cx, 0, cz), p1 = P(cx, 56, cz);
          stallHits.push({ k, x: p0.x, y: (p0.y + p1.y) / 2, r: 44 * p0.s, z: depth });
        } });
      });
    }

    function wellDrawables(C, t, out) {
      // the ledger: a little stack of blocks in the middle of the square
      const spin = reduce() ? 0.3 : t * 0.00035, parts = [];
      const base = C.rgb.sea;
      box(0, 0, 0, 34, 8, 34, 0.785, mix(C.rgb.line, base, 0.2), parts);
      for (let i = 0; i < 3; i++) box(0, 0, 8 + i * 15, 22 - i * 3, 13, 22 - i * 3, spin + i * 0.5, mix(base, [255, 255, 255], i * 0.12), parts);
      const top = P(0, 62, 0);
      out.push({ z: P(0, 20, 0).z, draw: () => {
        for (const f of parts) f();
        if (height) {
          const txt = 'Block #' + height;
          ctx.font = `600 ${Math.round(Math.max(10, 12 * top.s))}px ` + getComputedStyle(canvas).fontFamily; ctx.textAlign = 'center';
          ctx.lineWidth = 4; ctx.strokeStyle = C.card; ctx.strokeText(txt, top.x, top.y); ctx.fillStyle = C.mut; ctx.fillText(txt, top.x, top.y);
        }
      } });
    }

    // ---------- meetings: a trade played out by its two avatars ----------
    const MEET = 7000;
    function startMeets(t) {
      if (!trades.length) return;
      const want = Math.min(3, Math.max(1, Math.floor(people.length / 4)));
      let tries = 0;
      while (meets.length < want && tries < trades.length) {
        const T = trades[nextTrade % trades.length]; nextTrade++; tries++;
        const A = byId.get(T.a), B = byId.get(T.b);
        if (!A || !B || A.busy || B.busy) continue;
        const dx = B.home.x - A.home.x, dz = B.home.z - A.home.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
        const mx = (A.home.x + B.home.x) / 2, mz = (A.home.z + B.home.z) / 2, gap = Math.min(13, d / 2);
        meets.push({ id: T.id, a: T.a, b: T.b, pillar: T.pillar, swap: T.swapPillar, t0: t + meets.length * 900,
          pa: { x: mx - ux * gap, z: mz - uz * gap }, pb: { x: mx + ux * gap, z: mz + uz * gap } });
        A.busy = B.busy = true;
      }
    }
    function stepMeets(t) {
      for (const p of people) if (!p.busy) { p.x = p.home.x; p.z = p.home.z; p.walk = 0; }
      const done = [];
      for (const m of meets) {
        const A = byId.get(m.a), B = byId.get(m.b);
        const k = Math.max(0, (t - m.t0) / MEET);
        if (k >= 1) { done.push(m); continue; }
        const go = k < 0.3 ? ease(k / 0.3) : k < 0.62 ? 1 : k < 0.92 ? 1 - ease((k - 0.62) / 0.3) : 0;
        const moving = (k < 0.3 && k > 0) || (k > 0.62 && k < 0.92);
        A.x = A.home.x + (m.pa.x - A.home.x) * go; A.z = A.home.z + (m.pa.z - A.home.z) * go;
        B.x = B.home.x + (m.pb.x - B.home.x) * go; B.z = B.home.z + (m.pb.z - B.home.z) * go;
        A.walk = B.walk = moving ? 1 : 0;
        m.k = k;
      }
      for (const m of done) { meets.splice(meets.indexOf(m), 1); const A = byId.get(m.a), B = byId.get(m.b); if (A) A.busy = false; if (B) B.busy = false; }
      startMeets(t);
    }

    function parcelDrawables(C, t, out) {
      for (const m of meets) {
        const k = reduce() ? 0.47 : m.k; if (k == null) continue;
        const A = byId.get(m.a), B = byId.get(m.b); if (!A || !B) continue;
        const legs = [[A, B, m.pillar, 0.32]]; if (m.swap) legs.push([B, A, m.swap, 0.45]);
        for (const [F, T2, pl, s0] of legs) {
          const u = (k - s0) / 0.16; if (u < 0 || u > 1) continue;
          const x = F.x + (T2.x - F.x) * u, z = F.z + (T2.z - F.z) * u, y = 22 + Math.sin(u * Math.PI) * 16;
          const col = C.rgb[pl] || C.rgb.mut, parts = [];
          box(x, z, y, 8, 7, 8, t * 0.004, col, parts);
          out.push({ z: P(x, y, z).z - 2, draw: () => { for (const f of parts) f(); } });
        }
        if (reduce()) {
          const a = P(A.x, 22, A.z), b = P(B.x, 22, B.z);
          out.push({ z: (a.z + b.z) / 2, draw: () => { ctx.strokeStyle = C[m.pillar] || C.mut; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 18, b.x, b.y); ctx.stroke(); ctx.setLineDash([]); } });
        }
      }
    }

    function tradeLines(C) {
      // faint lines on the paving between members who traded
      ctx.lineWidth = 1.5;
      for (const T of trades) {
        const A = byId.get(T.a), B = byId.get(T.b); if (!A || !B) continue;
        const on = !(sel || hover) || [T.a, T.b].includes(sel || hover);
        const a = P(A.home.x, 0.5, A.home.z), b = P(B.home.x, 0.5, B.home.z);
        ctx.globalAlpha = on ? (sel || hover ? 0.75 : 0.22) : 0.05; ctx.strokeStyle = C[T.pillar] || C.mut;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function avatarDrawables(C, t, out) {
      hits = [];
      const font = getComputedStyle(canvas).fontFamily, still = reduce();
      for (const p of people) {
        const g = P(p.x, 0, p.z), hh = 58, top = P(p.x, hh, p.z), hpx = g.y - top.y, wpx = hpx / 2;
        const bob = still ? 0 : (p.walk ? Math.abs(Math.sin(t * 0.012 + p.phase)) * 2.2 : Math.sin(t * 0.002 + p.phase) * 0.7) * g.s;
        const sway = still || !p.walk ? 0 : Math.sin(t * 0.012 + p.phase) * 0.07;
        const focus = sel || hover, dim = focus && focus !== p.id && !trades.some(T => (T.a === focus && T.b === p.id) || (T.b === focus && T.a === p.id));
        out.push({ z: g.z, draw: () => {
          ctx.globalAlpha = dim ? 0.3 : 1;
          ctx.fillStyle = 'rgba(0,0,0,' + (C.dark ? 0.35 : 0.16) + ')';
          ctx.beginPath(); ctx.ellipse(g.x, g.y, wpx * 0.62, wpx * 0.2, 0, 0, TAU); ctx.fill();
          if (p.me || p.id === sel) {
            ctx.strokeStyle = p.me ? C.hot : C.ink; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.ellipse(g.x, g.y, wpx * 0.9, wpx * 0.3, 0, 0, TAU); ctx.stroke();
          }
          const img = opt.sprite && opt.sprite(p.code);
          ctx.save(); ctx.translate(g.x, g.y - bob); ctx.rotate(sway);
          if (img && img.complete && img.naturalWidth) ctx.drawImage(img, -wpx / 2, -hpx, wpx, hpx);
          else { ctx.fillStyle = C.sea; ctx.beginPath(); ctx.arc(0, -hpx * 0.75, wpx * 0.32, 0, TAU); ctx.fill(); ctx.fillRect(-wpx * 0.25, -hpx * 0.55, wpx * 0.5, hpx * 0.55); }
          ctx.restore();
          const showName = p.me || p.id === sel || p.id === hover || people.length <= 8;
          if (showName && !dim) {
            const txt = p.me ? p.label + ' (you)' : p.label;
            ctx.font = `600 ${Math.round(Math.max(10, 12 * g.s))}px ` + font; ctx.textAlign = 'center';
            ctx.lineWidth = 4; ctx.strokeStyle = C.card; ctx.strokeText(txt, g.x, g.y + 14 * g.s + 4); ctx.fillStyle = C.ink; ctx.fillText(txt, g.x, g.y + 14 * g.s + 4);
          }
          ctx.globalAlpha = 1;
          hits.push({ id: p.id, x0: g.x - wpx / 2, x1: g.x + wpx / 2, y0: g.y - hpx - bob, y1: g.y + 4, z: g.z });
        } });
      }
    }

    function frame(t) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!W || !H || !canvas.isConnected || !vis || document.hidden) { last = t; return; }
      const dt = Math.min(50, t - (last || t)); last = t; clock += dt;
      if (auto && !drag && !reduce()) yaw += dt * 0.00007;
      if (!colors || t - colorsAt > 800) readColors();
      const C = colors;
      if (!reduce()) stepMeets(clock); else if (!meets.length) { startMeets(clock); for (const p of people) { p.x = p.home.x; p.z = p.home.z; } }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      drawGround(C);
      tradeLines(C);
      const out = [];
      stallDrawables(C, out); wellDrawables(C, clock, out); avatarDrawables(C, clock, out); parcelDrawables(C, clock, out);
      hits = []; stallHits = [];
      out.sort((a, b) => b.z - a.z);
      for (const d of out) d.draw();
      if (!people.length && opt.empty) {
        const txt = opt.empty, q = { y: 4 };
        ctx.font = '600 14px ' + getComputedStyle(canvas).fontFamily; ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = C.card; ctx.strokeText(txt, W / 2, q.y + 42); ctx.fillStyle = C.ink; ctx.fillText(txt, W / 2, q.y + 42);
      }
    }

    function pick(x, y) {
      let best = null;
      for (const h of hits) if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1 && (!best || h.z < best.z)) best = h;
      return best ? best.id : null;
    }
    function pickStall(x, y) { for (const s of stallHits) if (Math.hypot(x - s.x, y - s.y) < s.r) return s.k; return null; }
    function local(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function showTip(text, x, y) { if (!text) { tip.hidden = true; return; } tip.textContent = text; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false; }
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); drag = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false }; });
    canvas.addEventListener('pointermove', e => {
      const [x, y] = local(e);
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        yaw = drag.yaw + dx * 0.006; pitch = Math.max(0.25, Math.min(1.25, drag.pitch + dy * 0.004));
        return;
      }
      const id = pick(x, y), st = id ? null : pickStall(x, y);
      hover = id; hoverStall = st; canvas.style.cursor = id || st ? 'pointer' : '';
      const p = id && byId.get(id), S = st && STALLS.find(s => s[0] === st);
      showTip(p ? (p.tip || p.label) : S ? `${S[1]} stall · show ${S[1].toLowerCase()} listings` : '', x, y);
    });
    const end = e => {
      canvas.classList.remove('drag');
      if (drag && !drag.moved) {
        const [x, y] = local(e), id = pick(x, y);
        if (id) { sel = id; opt.onPick && opt.onPick(id); }
        else { const st = pickStall(x, y); sel = null; if (st && opt.onStall) opt.onStall(st); }
      }
      drag = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('drag'); });
    canvas.addEventListener('pointerleave', () => { hover = null; hoverStall = null; tip.hidden = true; });
    canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.shiftKey && !canvas.matches(':focus')) return; e.preventDefault(); zoom = Math.max(0.6, Math.min(2.4, zoom * Math.exp(-e.deltaY * 0.0012))); }, { passive: false });
    canvas.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowLeft') yaw -= 0.15; else if (k === 'ArrowRight') yaw += 0.15;
      else if (k === 'ArrowUp') pitch = Math.min(1.25, pitch + 0.08); else if (k === 'ArrowDown') pitch = Math.max(0.25, pitch - 0.08);
      else if (k === '+' || k === '=') zoom = Math.min(2.4, zoom * 1.15); else if (k === '-') zoom = Math.max(0.6, zoom / 1.15);
      else return;
      e.preventDefault();
    });
    raf = requestAnimationFrame(frame);

    return {
      setData,
      select(id) { sel = id && byId.has(id) ? id : null; },
      zoomBy(f) { zoom = Math.max(0.6, Math.min(2.4, zoom * f)); },
      reset() { yaw = 0.5; pitch = 0.56; zoom = 1; sel = null; },
      setAuto(b) { auto = !!b; }, get auto() { return auto; },
      refreshColors() { colors = null; },
      destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); if (io) io.disconnect(); probe.remove(); tip.remove(); }
    };
  }
  return { create };
})();
