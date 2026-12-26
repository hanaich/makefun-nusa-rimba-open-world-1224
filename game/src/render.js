// Nusa Rimba III renderer: 2.5D horizon view — sky gradient, layered mountain silhouettes,
// distant-landmark silhouettes on the horizon, squashed ground plane (y x0.66), depth-scaled
// volumetric houses/trees/landmarks with elliptical shadows, gold quest route to the horizon.
import { FONT, LANDMARKS, ROADS, VIEW, WORLD } from './config.js';
import { biomeAt, groundShade, questTarget } from './world.js';
import { clamp, dist, hash2 } from './random.js';

export const HORIZON = 186;
const SQUASH = 0.66;
const VIS_H = (VIEW.height - HORIZON) / SQUASH; // ~930 world units of ground on screen
const BIOME = {
  ocean: ['#1a6fb2', '#1d7fc4'], lake: ['#2a9dc4', '#35aed2'], beach: ['#ecd9a0', '#e7d194'],
  grass: ['#69b85c', '#63b057'], forest: ['#3f9152', '#3a8a4d'], snow: ['#eef6fb', '#e4eff7'],
  desert: ['#eec27a', '#e9ba6e'],
};
export function cameraFor(state) {
  return {
    x: clamp(state.player.x - VIEW.width / 2, 0, WORLD.width - VIEW.width),
    y: clamp(state.player.y - 500, 0, WORLD.height - VIS_H),
  };
}
const px = (cam, wx) => wx - cam.x;
const py = (cam, wy) => HORIZON + (wy - cam.y) * SQUASH;
// Objects grow toward the foreground: 0.70 at the horizon, 1.28 at the bottom edge.
const depth = sy => 0.7 + 0.58 * clamp((sy - HORIZON) / (VIEW.height - HORIZON), 0, 1);
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
export function pill(ctx, x, y, text, size = 17, fg = '#fff', bg = 'rgba(12,26,38,0.85)') {
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = bg; rr(ctx, x - w / 2, y - size - 8, w, size + 16, 11); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
function skyMode(clock) {
  if (clock >= 7.5 && clock < 16.5) return 'day';
  if (clock >= 16.5 && clock < 18.6) return 'dusk';
  if (clock >= 5.8 && clock < 7.5) return 'dawn';
  return 'night';
}
function drawSky(ctx, state, cam) {
  const mode = skyMode(state.clock);
  const stops = {
    day: ['#2b78c8', '#79bde9', '#dff3ff'], dusk: ['#33448c', '#c85a7a', '#ffb36b'],
    dawn: ['#4a6aa8', '#e8a37a', '#ffe3b3'], night: ['#08122e', '#1c2f55', '#33507a'],
  }[mode];
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  g.addColorStop(0, stops[0]); g.addColorStop(0.62, stops[1]); g.addColorStop(1, stops[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, HORIZON + 30);
  if (mode === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) ctx.fillRect(hash2(i, 3, state.seed) * VIEW.width, hash2(i, 7, state.seed) * (HORIZON - 26), 2, 2);
  }
  // Sun arcs across the sky by the clock; the moon takes the night shift.
  const dayT = clamp((state.clock - 6) / 12.6, 0, 1);
  if (mode !== 'night') {
    const sx = 90 + dayT * (VIEW.width - 180), sy = HORIZON - 16 - Math.sin(dayT * Math.PI) * 72;
    const warm = mode === 'day' ? '#fff3b0' : '#ff9a3c';
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, mode === 'day' ? 74 : 120);
    glow.addColorStop(0, warm); glow.addColorStop(0.32, mode === 'day' ? 'rgba(255,243,176,0.55)' : 'rgba(255,154,60,0.55)');
    glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, mode === 'day' ? 74 : 120, 0, 7); ctx.fill();
    ctx.fillStyle = warm; ctx.beginPath(); ctx.arc(sx, sy, mode === 'day' ? 25 : 34, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#f4f1de'; ctx.beginPath(); ctx.arc(1060, 56, 21, 0, 7); ctx.fill();
    ctx.fillStyle = stops[0]; ctx.beginPath(); ctx.arc(1072, 48, 18, 0, 7); ctx.fill();
  }
  // Drifting clouds, parallaxed against the camera.
  ctx.fillStyle = mode === 'night' ? 'rgba(40,60,95,0.8)' : mode === 'day' ? 'rgba(255,255,255,0.88)' : 'rgba(255,205,170,0.85)';
  for (let i = 0; i < 7; i++) {
    const cx = ((hash2(i, 11, state.seed) * 1700 + state.time * (5 + i) - cam.x * 0.14) % 1560 + 1560) % 1560 - 140;
    const cy = 30 + hash2(i, 13, state.seed) * 82, s = 0.7 + hash2(i, 17, state.seed) * 0.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62 * s, 17 * s, 0, 0, 7);
    ctx.ellipse(cx - 38 * s, cy + 6 * s, 40 * s, 13 * s, 0, 0, 7);
    ctx.ellipse(cx + 42 * s, cy + 5 * s, 44 * s, 14 * s, 0, 0, 7);
    ctx.fill();
  }
  // Two layered mountain ridges on the horizon (far pale, near darker), world-anchored parallax.
  const ridge = (par, amp, color, snow) => {
    const step = 128, off = cam.x * par, i0 = Math.floor(off / step) - 1, caps = [];
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-40, HORIZON + 2);
    for (let i = i0; i < i0 + 13; i++) {
      const x = i * step - off, h = amp * (0.45 + hash2(i, par * 100, state.seed) * 0.85);
      ctx.lineTo(x + step / 2, HORIZON + 2 - h); ctx.lineTo(x + step, HORIZON + 2 - amp * 0.22);
      if (snow && h > amp * 0.95) caps.push([x + step / 2, HORIZON + 2 - h]);
    }
    ctx.lineTo(VIEW.width + 40, HORIZON + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const [cx, cy] of caps) {
      ctx.beginPath(); ctx.moveTo(cx - 14, cy + 18); ctx.lineTo(cx, cy); ctx.lineTo(cx + 14, cy + 18);
      ctx.lineTo(cx + 4, cy + 12); ctx.lineTo(cx - 5, cy + 15); ctx.closePath(); ctx.fill();
    }
  };
  const far = { day: 'rgba(140,180,215,0.85)', dusk: 'rgba(110,90,150,0.85)', dawn: 'rgba(150,140,180,0.85)', night: 'rgba(38,58,92,0.9)' }[mode];
  const near = { day: 'rgba(84,138,110,0.92)', dusk: 'rgba(74,64,110,0.94)', dawn: 'rgba(90,110,110,0.92)', night: 'rgba(24,42,66,0.95)' }[mode];
  ridge(0.22, 112, far, true);
  ridge(0.42, 72, near, false);
  drawHorizonLandmarks(ctx, state, cam, mode);
}
// Landmarks north of the visible ground stand as silhouettes on the horizon, pulling the eye forward.
function drawHorizonLandmarks(ctx, state, cam, mode) {
  ctx.fillStyle = mode === 'day' ? 'rgba(52,96,84,0.95)' : mode === 'night' ? 'rgba(16,30,50,0.95)' : 'rgba(56,48,92,0.95)';
  for (const l of LANDMARKS) {
    if (l.y > cam.y - 40) continue;
    const sx = 640 + (l.x - (cam.x + 640)) * 0.5;
    if (sx < 30 || sx > VIEW.width - 30) continue;
    const h = clamp(92000 / (cam.y - l.y + 620), 30, 118), base = HORIZON + 3;
    ctx.beginPath();
    if (l.id === 'summit' || l.id === 'kawah' || l.id === 'tambang' || l.id === 'waterfall') {
      ctx.moveTo(sx - h * 0.95, base); ctx.lineTo(sx, base - h); ctx.lineTo(sx + h * 0.95, base);
    } else if (l.id === 'lighthouse' || l.id === 'tower') {
      ctx.moveTo(sx - h * 0.16, base); ctx.lineTo(sx - h * 0.1, base - h); ctx.lineTo(sx + h * 0.1, base - h); ctx.lineTo(sx + h * 0.16, base);
    } else if (l.id === 'kuil') {
      for (let i = 0; i < 4; i++) { const w = h * (0.85 - i * 0.17), yy = base - i * h * 0.24; ctx.moveTo(sx - w / 2, yy); ctx.lineTo(sx, yy - h * 0.3); ctx.lineTo(sx + w / 2, yy); }
    } else if (l.id === 'benteng') {
      ctx.moveTo(sx - h * 0.8, base); ctx.lineTo(sx - h * 0.8, base - h * 0.72); ctx.lineTo(sx - h * 0.52, base - h * 0.72);
      ctx.lineTo(sx - h * 0.52, base - h * 0.45); ctx.lineTo(sx + h * 0.52, base - h * 0.45); ctx.lineTo(sx + h * 0.52, base - h * 0.72);
      ctx.lineTo(sx + h * 0.8, base - h * 0.72); ctx.lineTo(sx + h * 0.8, base);
    } else {
      ctx.moveTo(sx - h * 0.7, base); ctx.quadraticCurveTo(sx, base - h * 0.8, sx + h * 0.7, base);
    }
    ctx.closePath(); ctx.fill();
    if (l.id === 'lighthouse') {
      ctx.fillStyle = 'rgba(255,214,10,0.9)'; ctx.beginPath(); ctx.arc(sx, base - h - 4, 5, 0, 7); ctx.fill();
      ctx.fillStyle = mode === 'day' ? 'rgba(52,96,84,0.95)' : 'rgba(56,48,92,0.95)';
    }
    if (l.id === 'summit') {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath(); ctx.moveTo(sx - h * 0.24, base - h * 0.75); ctx.lineTo(sx, base - h); ctx.lineTo(sx + h * 0.24, base - h * 0.75);
      ctx.lineTo(sx + h * 0.08, base - h * 0.66); ctx.lineTo(sx - h * 0.1, base - h * 0.68); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mode === 'day' ? 'rgba(52,96,84,0.95)' : 'rgba(56,48,92,0.95)';
    }
  }
}
// Two passes so roads can be sandwiched between land and water (no causeways across the lake).
function drawTerrain(ctx, state, cam, pass) {
  const T = 120, TH = T * SQUASH;
  const x0 = Math.floor(cam.x / T) * T, y0 = Math.floor(cam.y / T) * T;
  for (let y = y0; y < cam.y + VIS_H + T; y += T) {
    for (let x = x0; x < cam.x + VIEW.width + T; x += T) {
      const b = biomeAt(x + T / 2, y + T / 2), sx = px(cam, x), sy = py(cam, y);
      if ((b === 'ocean' || b === 'lake') !== (pass === 'water')) continue;
      ctx.fillStyle = BIOME[b][groundShade(x, y, state.seed) > 0.5 ? 0 : 1];
      ctx.fillRect(sx, sy, T + 1, TH + 1);
      if (b === 'grass' || b === 'forest') {
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        for (let i = 0; i < 3; i++) ctx.fillRect(sx + ((x * 7 + i * 41) % 100), sy + ((y * 5 + i * 37) % 62), 17, 4);
        ctx.fillStyle = 'rgba(20,70,30,0.16)';
        for (let i = 0; i < 2; i++) ctx.fillRect(sx + ((x * 11 + i * 53) % 104), sy + ((y * 13 + i * 29) % 66), 13, 4);
      }
      if (b === 'ocean' || b === 'lake') {
        ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 2.5;
        for (let i = 0; i < 2; i++) {
          const wy = sy + 20 + i * 36 + Math.sin(state.time * 1.6 + x / 90 + i) * 3;
          ctx.beginPath(); ctx.ellipse(sx + 34 + i * 46, wy, 18, 6, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        }
      }
      if (b === 'beach') {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.ellipse(sx + 30 + (x % 50), sy + 24 + (y % 34), 16, 4, 0, 0, 7); ctx.fill();
      }
      if (b === 'desert') {
        ctx.strokeStyle = 'rgba(160,105,40,0.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(sx + 60, sy + 62, 46, 17, 0, Math.PI, 2 * Math.PI); ctx.stroke();
      }
      if (b === 'snow') {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath(); ctx.arc(sx + 30 + (x % 60), sy + 22 + (y % 36), 4, 0, 7); ctx.fill();
      }
    }
  }
  if (pass !== 'water') return;
  // Terraced rice fields by the village, squashed into the ground plane.
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2 ? '#8fd45e' : '#c9e88a'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.ellipse(px(cam, 1760), py(cam, 3120), 130 + i * 46, (130 + i * 46) * SQUASH, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  // Wooden docks with a shaded front edge so they sit on the water.
  const dock = (x, y, w) => {
    const sx = px(cam, x), sy = py(cam, y), h = 34 * SQUASH;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(sx + 5, sy + h, w, 9);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(sx, sy, w, h);
    ctx.fillStyle = '#a8743f'; ctx.fillRect(sx, sy, w, 6);
    ctx.fillStyle = '#6e4525';
    for (let i = 0; i < w / 28; i++) ctx.fillRect(sx + 6 + i * 28, sy, 5, h);
  };
  dock(600, 2780, 230); dock(2520, 2018, 190); dock(1020, 3240, 320); dock(2560, 2520, 330);
  // Distance haze where the ground meets the horizon, warm at dusk.
  const mode = skyMode(state.clock);
  const haze = ctx.createLinearGradient(0, HORIZON, 0, HORIZON + 190);
  haze.addColorStop(0, mode === 'dusk' ? 'rgba(255,179,107,0.42)' : mode === 'night' ? 'rgba(30,50,90,0.4)' : 'rgba(223,243,255,0.45)');
  haze.addColorStop(1, 'rgba(223,243,255,0)');
  ctx.fillStyle = haze; ctx.fillRect(0, HORIZON, VIEW.width, 190);
}
function drawRoads(ctx, cam) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[27, '#c9a86a'], [19, '#e0c084']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => i ? ctx.lineTo(px(cam, x), py(cam, y)) : ctx.moveTo(px(cam, x), py(cam, y)));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([15, 17]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(px(cam, x), py(cam, y)) : ctx.moveTo(px(cam, x), py(cam, y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
}
// Screen position of the quest target: on the ground when visible, on the horizon when beyond it.
function targetScreen(state, cam) {
  const t = questTarget(state);
  if (!t) return null;
  const p = state.player;
  const onGround = t.y > cam.y - 30 && t.x > cam.x - 60 && t.x < cam.x + VIEW.width + 60 && t.y < cam.y + VIS_H + 60;
  if (onGround) return { t, x: clamp(px(cam, t.x), 150, 845), y: py(cam, t.y), horizon: false };
  const sx = clamp(640 + (t.x - (cam.x + 640)) * 0.5, 545, 905);
  return { t, x: sx, y: HORIZON + 6, horizon: true, distM: Math.round(dist(p.x, p.y, t.x, t.y) / 10) };
}
export function drawRoute(ctx, state, cam) {
  const ts = targetScreen(state, cam);
  if (!ts) return;
  const p = state.player, sx = px(cam, p.x), sy = py(cam, p.y) - 26;
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 6.5; ctx.setLineDash([18, 13]);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo((sx + ts.x) / 2, Math.min(sy, ts.y) - 120, ts.x, ts.y - (ts.horizon ? 34 : 52));
  ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
}
export function drawQuestMarker(ctx, state, cam) {
  const ts = targetScreen(state, cam);
  if (!ts) return;
  const p = state.player, bob = Math.sin(state.time * 4) * 7;
  const ty = ts.horizon ? HORIZON - 32 : clamp(ts.y - 118, 196, VIEW.height - 110);
  const tx = ts.horizon ? ts.x : clamp(ts.x, 120, VIEW.width - 120);
  ctx.fillStyle = '#ffd60a'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(tx, ty + 34 + bob); ctx.lineTo(tx - 20, ty - 8 + bob); ctx.lineTo(tx + 20, ty - 8 + bob); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5c3d00'; ctx.font = `900 25px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', tx, ty + 9 + bob);
  // On the horizon the pill sits beside the triangle so the target silhouette stays visible.
  const pillX = ts.horizon ? clamp(tx + 168, 470, 845) : tx;
  pill(ctx, pillX, ty - 36 + bob, `${ts.t.icon} ${ts.t.name} • ${Math.round(dist(p.x, p.y, ts.t.x, ts.t.y) / 10)} m`, 18, '#ffe97a');
}
const ROOFS = ['#d94f3d', '#e8873a', '#3d7bd9', '#39a06b', '#8b5cc7', '#d94f8b'];
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.round(clamp(v * f, 0, 255));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};
function drawHouse(ctx, h, cam) {
  const x = px(cam, h.x), y = py(cam, h.y), s = depth(y) * 0.88;
  if (x < -170 || y < HORIZON - 60 || x > VIEW.width + 170 || y > VIEW.height + 80) return;
  const w = h.w * s, wall = h.h * 0.78 * s, dx = 17 * s, dy = -13 * s;
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 6 * s, w * 0.62, 11 * s, 0, 0, 7); ctx.fill();
  // Side wall (darker) then front wall: the house has volume, not just a roof icon.
  ctx.fillStyle = '#d9c49c';
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + dx, y + dy);
  ctx.lineTo(x + w / 2 + dx, y + dy - wall); ctx.lineTo(x + w / 2, y - wall); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7ecd2'; ctx.fillRect(x - w / 2, y - wall, w, wall);
  ctx.fillStyle = 'rgba(120,85,45,0.35)'; ctx.fillRect(x - w / 2, y - 7 * s, w, 7 * s);
  // Roof: front slope + top plane receding to the side.
  const roof = ROOFS[h.hue], peak = y - wall - 30 * s;
  ctx.fillStyle = shade(roof, 0.72);
  ctx.beginPath(); ctx.moveTo(x + w / 2 + 6 * s, y - wall + 3 * s); ctx.lineTo(x + dx, peak + dy);
  ctx.lineTo(x + w / 2 + dx + 6 * s, y - wall + dy + 3 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 8 * s, y - wall + 4 * s); ctx.lineTo(x, peak);
  ctx.lineTo(x + w / 2 + 8 * s, y - wall + 4 * s); ctx.lineTo(x + w / 2 - 4 * s, y - wall + 13 * s);
  ctx.lineTo(x - w / 2 + 4 * s, y - wall + 13 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b3a22'; ctx.fillRect(x - 9 * s, y - 30 * s, 18 * s, 30 * s);
  ctx.fillStyle = '#ffe9a3';
  ctx.fillRect(x - w / 2 + 11 * s, y - wall + 16 * s, 14 * s, 14 * s);
  ctx.fillRect(x + w / 2 - 25 * s, y - wall + 16 * s, 14 * s, 14 * s);
  ctx.strokeStyle = 'rgba(91,58,34,0.6)'; ctx.lineWidth = 1.6 * s;
  ctx.strokeRect(x - w / 2 + 11 * s, y - wall + 16 * s, 14 * s, 14 * s);
  ctx.strokeRect(x + w / 2 - 25 * s, y - wall + 16 * s, 14 * s, 14 * s);
}
function drawProp(ctx, p, cam) {
  const x = px(cam, p.x), y = py(cam, p.y), s = p.s * depth(y) * 0.66;
  if (x < -90 || y < HORIZON - 40 || x > VIEW.width + 90 || y > VIEW.height + 60) return;
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath(); ctx.ellipse(x + 7 * s, y + 5 * s, 24 * s, 7.5 * s, 0, 0, 7); ctx.fill();
  if (p.kind === 'pine' || p.kind === 'pine-snow') {
    ctx.fillStyle = '#5d3d20'; ctx.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s);
    const greens = ['#1c6338', '#25784a', '#2f8f57'];
    greens.forEach((g, i) => {
      const w = (40 - i * 10) * s, top = y - (34 + i * 30) * s, bot = y - (6 + i * 26) * s;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - w, bot); ctx.lineTo(x, top); ctx.lineTo(x + w, bot); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + w, bot); ctx.lineTo(x, bot); ctx.closePath(); ctx.fill();
    });
    if (p.kind === 'pine-snow') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 86 * s); ctx.lineTo(x, y - 104 * s); ctx.lineTo(x + 11 * s, y - 86 * s); ctx.lineTo(x, y - 80 * s); ctx.closePath(); ctx.fill(); }
  } else if (p.kind === 'tree') {
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3 * s, y - 22 * s, x - 2 * s, y - 40 * s); ctx.stroke();
    const blobs = [[0, -58, 34], [-24, -44, 25], [24, -46, 26], [-6, -76, 24]];
    blobs.forEach(([bx, by, r], i) => {
      ctx.fillStyle = ['#2e7d43', '#35934e', '#3fa055', '#57b96a'][i];
      ctx.beginPath(); ctx.arc(x + bx * s, y + by * s, r * s, 0, 7); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(x - 12 * s, y - 70 * s, 15 * s, 0, 7); ctx.fill();
    if (p.v > 0.6) { ctx.fillStyle = '#ff8fa3'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x - 24 * s + i * 10 * s, y - (44 + (i % 3) * 14) * s, 4.2 * s, 0, 7); ctx.fill(); } }
  } else if (p.kind === 'cactus') {
    ctx.fillStyle = '#2f9e5f'; rr(ctx, x - 8 * s, y - 48 * s, 16 * s, 50 * s, 8 * s); ctx.fill();
    rr(ctx, x - 26 * s, y - 34 * s, 12 * s, 24 * s, 6 * s); ctx.fill();
    rr(ctx, x + 14 * s, y - 40 * s, 12 * s, 28 * s, 6 * s); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; rr(ctx, x + 2 * s, y - 48 * s, 6 * s, 50 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.arc(x, y - 52 * s, 6 * s, 0, 7); ctx.fill();
  } else if (p.kind === 'flower') {
    ctx.strokeStyle = '#2e7d43'; ctx.lineWidth = 2.4 * s;
    for (let i = 0; i < 6; i++) {
      const fx = x - 20 * s + (i * 14 % 42) * s, fy = y - (8 + (i * 7) % 18) * s;
      ctx.beginPath(); ctx.moveTo(fx, y); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = ['#ff8fa3', '#ffd166', '#c3a6ff'][i % 3];
      ctx.beginPath(); ctx.arc(fx, fy, 5.4 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.arc(fx, fy, 2 * s, 0, 7); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#7e8b99';
    ctx.beginPath(); ctx.moveTo(x - 24 * s, y + 4 * s); ctx.lineTo(x - 9 * s, y - 27 * s); ctx.lineTo(x + 15 * s, y - 18 * s); ctx.lineTo(x + 26 * s, y + 4 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aeb9c4';
    ctx.beginPath(); ctx.moveTo(x - 9 * s, y - 27 * s); ctx.lineTo(x + 15 * s, y - 18 * s); ctx.lineTo(x + 2 * s, y + 2 * s); ctx.closePath(); ctx.fill();
  }
}
function drawLandmark(ctx, state, l, cam) {
  const x = px(cam, l.x), y = py(cam, l.y), s = depth(y) * 1.14;
  if (x < -300 || y < HORIZON - 90 || x > VIEW.width + 300 || y > VIEW.height + 120) return;
  ctx.fillStyle = 'rgba(0,0,0,0.27)';
  ctx.beginPath(); ctx.ellipse(x + 12 * s, y + 10 * s, 82 * s, 17 * s, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (l.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e63946' : '#fff'; ctx.fillRect(-26 + i * 2, -i * 34 - 34, 52 - i * 4, 34);
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(8 - i, -i * 34 - 34, 18 - i, 34);
    }
    ctx.fillStyle = 'rgba(255,214,10,0.3)';
    ctx.beginPath(); ctx.moveTo(0, -182); ctx.lineTo(280, -248); ctx.lineTo(280, -108); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, -182, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#22303c'; ctx.beginPath(); ctx.moveTo(-30, -196); ctx.lineTo(0, -230); ctx.lineTo(30, -196); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b3a22'; ctx.fillRect(-10, -34, 20, 34);
  } else if (l.id === 'summit') {
    ctx.fillStyle = '#7d8fa3';
    ctx.beginPath(); ctx.moveTo(-200, 40); ctx.lineTo(0, -260); ctx.lineTo(200, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d7186';
    ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(200, 40); ctx.lineTo(46, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(-200, 40); ctx.lineTo(0, -260); ctx.lineTo(-58, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-66, -160); ctx.lineTo(0, -260); ctx.lineTo(66, -160); ctx.lineTo(26, -134); ctx.lineTo(0, -160); ctx.lineTo(-30, -132); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, -304); ctx.stroke();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(0, -304); ctx.lineTo(42, -292); ctx.lineTo(0, -280); ctx.closePath(); ctx.fill();
  } else if (l.id === 'tower') {
    ctx.fillStyle = '#8d7fb0'; ctx.fillRect(20, -170, 26, 180);
    ctx.fillStyle = '#9a8fb5'; ctx.fillRect(-34, -170, 68, 180);
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(12, -170, 22, 180);
    ctx.fillStyle = '#7c6fa3'; for (let i = 0; i < 4; i++) ctx.fillRect(-40 + i * 22, -192, 16, 26);
    ctx.fillStyle = '#5b4a8a'; ctx.beginPath(); ctx.moveTo(-48, -188); ctx.lineTo(0, -258); ctx.lineTo(48, -188); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a3'; ctx.fillRect(-11, -140, 22, 30); ctx.fillRect(-11, -76, 22, 30);
    ctx.fillStyle = '#4a3826'; rr(ctx, -14, -44, 28, 54, 12); ctx.fill();
  } else if (l.id === 'oasis') {
    ctx.fillStyle = '#37b6d9'; ctx.beginPath(); ctx.ellipse(0, 18, 126, 38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7fe0f2'; ctx.beginPath(); ctx.ellipse(-26, 9, 64, 17, 0, 0, 7); ctx.fill();
    for (const dx of [-112, 98, 42]) {
      ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(dx, 16); ctx.quadraticCurveTo(dx + 12, -54, dx + 30, -98); ctx.stroke();
      ctx.strokeStyle = '#2f9e5f'; ctx.lineWidth = 7;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(dx + 30, -98); ctx.lineTo(dx + 30 + Math.cos(a) * 54, -98 + Math.sin(a) * 27 + 13); ctx.stroke(); }
    }
  } else if (l.id === 'forest') {
    ctx.restore();
    for (const [dx, dy, ps] of [[-84, 26, 1.7], [0, -36, 2.1], [88, 20, 1.7], [-38, 52, 1.35], [46, 56, 1.4]]) {
      drawProp(ctx, { kind: 'pine', x: l.x + dx, y: l.y + dy, s: ps, v: 0.2 }, cam);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  } else if (l.id === 'benteng') {
    ctx.fillStyle = '#8a7a63'; ctx.fillRect(96, -70, 30, 132);
    ctx.fillStyle = '#a89880'; ctx.fillRect(-124, -70, 248, 132);
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(60, -70, 64, 132);
    ctx.fillStyle = '#8a7a63'; for (let i = 0; i < 8; i++) ctx.fillRect(-124 + i * 32, -94, 20, 28);
    for (const dx of [-124, 88]) {
      ctx.fillStyle = '#97876d'; ctx.fillRect(dx, -136, 50, 198);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(dx + 32, -136, 18, 198);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(dx - 7, -134); ctx.lineTo(dx + 25, -182); ctx.lineTo(dx + 57, -134); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a3'; ctx.fillRect(dx + 17, -104, 16, 22);
    }
    ctx.fillStyle = '#4a3826'; rr(ctx, -31, -8, 62, 70, 28); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -46, 15, 0, 7); ctx.fill();
  } else if (l.id === 'kuil') {
    for (let i = 0; i < 4; i++) {
      const w = 196 - i * 37, yy = 34 - i * 54;
      ctx.fillStyle = i % 2 ? '#f3e5c8' : '#e8d5b0'; ctx.fillRect(-w / 2 + 20, yy - 36, w - 40, 38);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(w / 2 - 44, yy - 36, 24, 38);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-w / 2 - 17, yy - 32); ctx.quadraticCurveTo(0, yy - 80, w / 2 + 17, yy - 32); ctx.lineTo(w / 2 - 13, yy - 19); ctx.lineTo(-w / 2 + 13, yy - 19); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-7, yy - 30, 14, 26);
    }
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -206); ctx.lineTo(0, -250); ctx.stroke();
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, -258, 10, 0, 7); ctx.fill();
  } else if (l.id === 'waterfall') {
    ctx.fillStyle = '#7d8fa3'; ctx.beginPath(); ctx.moveTo(-156, 44); ctx.lineTo(-94, -186); ctx.lineTo(94, -186); ctx.lineTo(156, 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d7186'; ctx.beginPath(); ctx.moveTo(20, -186); ctx.lineTo(94, -186); ctx.lineTo(156, 44); ctx.lineTo(52, 44); ctx.closePath(); ctx.fill();
    const grad = ctx.createLinearGradient(0, -186, 0, 36); grad.addColorStop(0, '#bfefff'); grad.addColorStop(1, '#2a9dc4');
    ctx.fillStyle = grad; ctx.fillRect(-39, -184, 78, 224);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5;
    for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(i * 16, -176); ctx.lineTo(i * 20, 28); ctx.stroke(); }
    ctx.fillStyle = '#37b6d9'; ctx.beginPath(); ctx.ellipse(0, 48, 124, 29, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(0, 38, 56, 13, 0, 0, 7); ctx.fill();
    ['#ff6b6b', '#ffd60a', '#5fd68a', '#6fd3e7'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, -70, 154 - i * 13, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); });
  } else if (l.id === 'bambu') {
    for (let i = 0; i < 14; i++) {
      const bx = -134 + (i * 41) % 268, bh = 160 + (i * 53) % 118, by = 36 - (i % 3) * 16;
      ctx.strokeStyle = i % 2 ? '#3fa055' : '#57b96a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 8, by - bh / 2, bx + (i % 5 - 2) * 9, by - bh); ctx.stroke();
      ctx.strokeStyle = '#2e7d43'; ctx.lineWidth = 4;
      for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(bx - 8, by - bh * j / 4); ctx.lineTo(bx + 10, by - bh * j / 4); ctx.stroke(); }
      ctx.fillStyle = '#8fe388'; ctx.beginPath(); ctx.ellipse(bx + 17, by - bh + 8, 19, 6.5, -0.5, 0, 7); ctx.fill();
    }
  } else if (l.id === 'pasar') {
    for (let i = 0; i < 5; i++) {
      const sx = -156 + i * 78, sy = -34 + (i % 2) * 54;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx + 5, sy + 52, 46, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a85f2e'; ctx.beginPath(); ctx.moveTo(sx - 44, sy + 24); ctx.lineTo(sx + 44, sy + 24); ctx.lineTo(sx + 29, sy + 46); ctx.lineTo(sx - 29, sy + 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ROOFS[i % ROOFS.length]; ctx.beginPath(); ctx.moveTo(sx - 48, sy + 22); ctx.lineTo(sx, sy - 30); ctx.lineTo(sx + 48, sy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(sx, sy - 30); ctx.lineTo(sx + 48, sy + 22); ctx.lineTo(sx, sy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(sx - 25 + j * 17, sy + 16, 6.5, 0, 7); ctx.fill(); }
    }
  } else if (l.id === 'tambang') {
    ctx.fillStyle = '#5d4a72'; ctx.beginPath(); ctx.moveTo(-156, 44); ctx.lineTo(-72, -154); ctx.lineTo(82, -132); ctx.lineTo(156, 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#46365c'; ctx.beginPath(); ctx.moveTo(10, -146); ctx.lineTo(82, -132); ctx.lineTo(156, 44); ctx.lineTo(48, 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a33'; rr(ctx, -53, -46, 106, 90, 48); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 8; ctx.strokeRect(-53, -46, 106, 90);
    for (const [dx, dy, cs, c] of [[-108, 8, 64, '#d0a2ff'], [108, 2, 76, '#b388ff'], [-72, -84, 46, '#e6ccff'], [78, -98, 52, '#d0a2ff'], [0, -142, 42, '#f0e0ff']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(dx, dy - cs); ctx.lineTo(dx + cs * 0.42, dy); ctx.lineTo(dx, dy + cs * 0.4); ctx.lineTo(dx - cs * 0.42, dy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(dx, dy - cs); ctx.lineTo(dx + cs * 0.42, dy); ctx.lineTo(dx, dy); ctx.closePath(); ctx.fill();
    }
  } else if (l.id === 'kawah') {
    ctx.fillStyle = '#6b4a3a'; ctx.beginPath(); ctx.moveTo(-186, 44); ctx.lineTo(-54, -164); ctx.lineTo(54, -164); ctx.lineTo(186, 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#54382c'; ctx.beginPath(); ctx.moveTo(0, -164); ctx.lineTo(54, -164); ctx.lineTo(186, 44); ctx.lineTo(56, 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a2a'; ctx.beginPath(); ctx.ellipse(0, -162, 57, 19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.ellipse(0, -164, 33, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff7b3a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -154); ctx.quadraticCurveTo(-72, -52, -48, 42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, -154); ctx.quadraticCurveTo(90, -42, 68, 42); ctx.stroke();
    ctx.fillStyle = 'rgba(240,240,240,0.75)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-30 + i * 24, -212 - i * 30, 24 + i * 7, 0, 7); ctx.fill(); }
  } else if (l.id === 'pelabuhan') {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-176, 30, 352, 24);
    ctx.fillStyle = '#6e4525'; ctx.fillRect(-176, 48, 352, 8);
    for (const dx of [-132, -20, 102]) {
      ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dx, 30); ctx.lineTo(dx, -104); ctx.stroke();
      ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.moveTo(dx + 4, -100); ctx.lineTo(dx + 4, -12); ctx.lineTo(dx + 60, -16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.moveTo(dx + 4, -100); ctx.lineTo(dx + 60, -16); ctx.lineTo(dx + 4, -16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a85f2e'; ctx.beginPath(); ctx.moveTo(dx - 54, 28); ctx.lineTo(dx + 68, 28); ctx.lineTo(dx + 45, 50); ctx.lineTo(dx - 35, 50); ctx.closePath(); ctx.fill();
    }
  } else if (l.id === 'lake') {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-310, 26, 190, 22);
    ctx.fillStyle = '#6e4525'; ctx.fillRect(-310, 42, 190, 7);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-286, 26); ctx.lineTo(-286, -34); ctx.moveTo(-150, 26); ctx.lineTo(-150, -34); ctx.stroke();
  } else if (l.id === 'port') {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-78, -104, 11, 104); ctx.fillRect(86, -104, 11, 104);
    ctx.fillStyle = '#22303c'; rr(ctx, -90, -154, 200, 46, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚓ PORT LARAS', 10, -130);
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.moveTo(-78, -104); ctx.lineTo(-32, -92); ctx.lineTo(-78, -80); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(92, -104); ctx.lineTo(138, -92); ctx.lineTo(92, -80); ctx.closePath(); ctx.fill();
  } else if (l.id === 'village' && x > 120 && x < VIEW.width - 120) {
    ctx.fillStyle = '#6e4525'; ctx.fillRect(-5, -84, 10, 90);
    ctx.fillStyle = '#b7e26b'; rr(ctx, -84, -128, 168, 42, 10); ctx.fill();
    ctx.strokeStyle = '#4a7a2a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#24401a'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🌾 DESA TERAS', 0, -106);
  }
  ctx.restore();
  // One big readable label for the landmark you are actually at; the rest stay clean.
  const t = questTarget(state);
  if (l.id !== 'port' && l.id !== 'village' && (!t || t.id !== l.id) && !state.banner && y < VIEW.height - 175
      && dist(state.player.x, state.player.y, l.x, l.y) < 640) {
    pill(ctx, x, y + 66 * s, `${l.icon} ${l.name}`, 20, l.color);
  }
}
export function drawCharacter(ctx, x, y, dir, color, phase, scale = 1, label = null, hero = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(3, 20, 17, 6, 0, 0, 7); ctx.fill();
  const swing = Math.sin(phase) * 8;
  if (hero) { // red cape so the hero pops at contact-sheet size
    ctx.fillStyle = '#c62f3b';
    ctx.beginPath(); ctx.moveTo(-10, -16); ctx.quadraticCurveTo(-30, 6, -24 + swing * 0.4, 24);
    ctx.lineTo(-4, 14); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#2b3a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(swing, 19); ctx.moveTo(0, 4); ctx.lineTo(-swing, 19); ctx.stroke();
  ctx.fillStyle = color; rr(ctx, -13, -18, 26, 27, 9); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; rr(ctx, 4, -18, 9, 27, 5); ctx.fill();
  ctx.fillStyle = '#f2c14e'; rr(ctx, -9, -14, 18, 18, 5); ctx.fill(); // backpack
  ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-18, 4 + swing * 0.5); ctx.moveTo(12, -10); ctx.lineTo(18, 4 - swing * 0.5); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -27, 11, 0, 7); ctx.fill();
  ctx.fillStyle = hero ? '#e63946' : '#e8873a'; ctx.beginPath(); ctx.arc(0, -30, 12, Math.PI, 2 * Math.PI); ctx.fill();
  ctx.fillRect(-15, -32, 30, 5);
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(Math.cos(dir) * 5 - 4, -26 + Math.sin(dir) * 3, 1.8, 0, 7); ctx.arc(Math.cos(dir) * 5 + 4, -26 + Math.sin(dir) * 3, 1.8, 0, 7); ctx.fill();
  ctx.restore();
  if (label) pill(ctx, x, y - 58 * scale, label, 15);
}
export function drawVehicle(ctx, v, cam, time, occupied) {
  const x = px(cam, v.x), y = py(cam, v.y), s = depth(y);
  if (x < -220 || y < HORIZON - 160 || x > VIEW.width + 220 || y > VIEW.height + 120) return;
  if (v.air) {
    const bob = Math.sin(time * 2.2) * 7, bs = s * 1.28;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(x + 30 * s, y + 74 * s, 66 * s, 16 * s, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(bs, bs);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-40, -52); ctx.lineTo(-23, 24); ctx.moveTo(40, -52); ctx.lineTo(23, 24);
    ctx.moveTo(-14, -64); ctx.lineTo(-10, 24); ctx.moveTo(14, -64); ctx.lineTo(10, 24); ctx.stroke();
    // Envelope: vertical colour bands clipped to the balloon silhouette, shaded on the right.
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -112, 78, 86, 0, 0, 7); ctx.clip();
    const stripes = ['#e63946', '#ffd60a', '#2a9dc4', '#5fd68a', '#ff8fa3', '#e63946'];
    stripes.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-78 + i * 26, -200, 26, 176); });
    const shadeG = ctx.createLinearGradient(-78, 0, 78, 0);
    shadeG.addColorStop(0, 'rgba(255,255,255,0.34)'); shadeG.addColorStop(0.45, 'rgba(255,255,255,0)');
    shadeG.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = shadeG; ctx.fillRect(-78, -200, 156, 176);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-34, -148, 17, 32, -0.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(90,40,40,0.45)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -112, 78, 86, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.moveTo(-26, -38); ctx.lineTo(26, -38); ctx.lineTo(16, -20); ctx.lineTo(-16, -20); ctx.closePath(); ctx.fill();
    const flame = 8 + Math.sin(time * 17) * 3;
    ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(0, -18 + flame); ctx.lineTo(7, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a85f2e'; rr(ctx, -34, 22, 68, 44, 8); ctx.fill();
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c97e42'; ctx.fillRect(-34, 37, 68, 8);
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(-34, 52, 68, 6);
    ctx.restore();
    pill(ctx, x, y + bob - 232 * bs, `🎈 ${v.name}${occupied ? ' • KAMU' : ' [E]'}`, 18, occupied ? '#ffe97a' : '#fff');
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.12, s * 1.12);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(4, 12, v.water ? 56 : 42, 12, 0, 0, 7); ctx.fill();
  if (v.water) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-56, 6, 24 + Math.sin(time * 5) * 4, 8, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#8a4a22';
    ctx.beginPath(); ctx.moveTo(-54, -14); ctx.lineTo(36, -14); ctx.lineTo(60, 2); ctx.lineTo(36, 18); ctx.lineTo(-54, 18); ctx.lineTo(-42, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c97e42'; ctx.fillRect(-46, -12, 80, 22);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-46, 4, 80, 6);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(2, -64); ctx.stroke();
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.moveTo(5, -62); ctx.lineTo(5, -6); ctx.lineTo(46, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath(); ctx.moveTo(5, -62); ctx.lineTo(46, -8); ctx.lineTo(5, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.moveTo(-1, -58); ctx.lineTo(-1, -10); ctx.lineTo(-33, -12); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#22303c';
    ctx.beginPath(); ctx.arc(-27, 10, 14, 0, 7); ctx.arc(29, 10, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfd8e3';
    ctx.beginPath(); ctx.arc(-27, 10, 6.5, 0, 7); ctx.arc(29, 10, 6.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 9.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-27, 9); ctx.lineTo(-4, -11); ctx.lineTo(25, -7); ctx.lineTo(29, 9); ctx.stroke();
    ctx.fillStyle = '#22303c'; rr(ctx, -23, -19, 31, 9, 4); ctx.fill();
    ctx.strokeStyle = '#22303c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(25, -9); ctx.lineTo(35, -24); ctx.moveTo(25, -24); ctx.lineTo(43, -24); ctx.stroke();
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(37, -13, 6.5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,10,0.3)'; ctx.beginPath(); ctx.ellipse(52, -10, 17, 7, 0.3, 0, 7); ctx.fill();
  }
  ctx.restore();
  pill(ctx, x, y - (v.water ? 96 : 58) * s, `${v.icon} ${v.name}${occupied ? ' • KAMU' : ' [E]'}`, 16, occupied ? '#ffe97a' : '#fff');
}
export function drawWorld(ctx, state, cam) {
  drawSky(ctx, state, cam);
  ctx.save(); ctx.beginPath(); ctx.rect(0, HORIZON, VIEW.width, VIEW.height - HORIZON); ctx.clip();
  drawTerrain(ctx, state, cam, 'land');
  drawRoads(ctx, cam);
  drawTerrain(ctx, state, cam, 'water');
  ctx.restore();
  // One painter's-order pass sorted by world y: foreground overlaps background.
  const items = [];
  for (const h of state.houses) items.push({ y: h.y, fn: () => drawHouse(ctx, h, cam) });
  for (const p of state.props) items.push({ y: p.y, fn: () => drawProp(ctx, p, cam) });
  for (const l of LANDMARKS) items.push({ y: l.y, fn: () => drawLandmark(ctx, state, l, cam) });
  for (const sh of state.shards) {
    if (sh.taken) continue;
    items.push({ y: sh.y, fn: () => {
      const x = px(cam, sh.x), y = py(cam, sh.y) + Math.sin(state.time * 3 + sh.phase) * 5, s = depth(y);
      if (x < -40 || y < HORIZON - 20 || x > VIEW.width + 40 || y > VIEW.height + 40) return;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 16 * s, 13 * s, 4.5 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,10,0.35)'; ctx.beginPath(); ctx.arc(x, y, 21 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd60a'; ctx.font = `900 ${Math.round(31 * s)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', x, y);
    } });
  }
  // Only the nearest NPC gets a name label — the frame stays clean at contact-sheet size.
  let nearest = null, nearestD = state.player.vehicle && state.player.vehicle.air ? 0 : 340;
  for (const n of state.npcs) {
    const d = dist(state.player.x, state.player.y, n.x, n.y);
    if (d < nearestD) { nearestD = d; nearest = n; }
  }
  for (const n of state.npcs) {
    items.push({ y: n.y + 150, fn: () => {
      const x = px(cam, n.x), y = py(cam, n.y);
      if (x < -70 || y < HORIZON - 60 || x > VIEW.width + 70 || y > VIEW.height + 60) return;
      drawCharacter(ctx, x, y, Math.PI / 2, n.color, state.time * 5 + n.phase, 1.02 * depth(y), n === nearest ? n.name : null);
    } });
  }
  for (const v of state.vehicles) {
    if (state.player.vehicle === v) continue;
    // Parked vehicles (and their labels) stay readable over houses; the balloon flies over all.
    items.push({ y: v.air ? 9998 : v.y + 500, fn: () => drawVehicle(ctx, v, cam, state.time, false) });
  }
  const p = state.player;
  items.push({ y: p.vehicle && p.vehicle.air ? 9999 : p.y + 600, fn: () => {
    const x = px(cam, p.x), y = py(cam, p.y), s = depth(y);
    if (p.vehicle) {
      drawVehicle(ctx, p.vehicle, cam, state.time, true);
      if (p.vehicle.air) drawCharacter(ctx, x, y + 16 * s, p.dir, '#ff7847', 0, 1.42 * s, null, true);
      else drawCharacter(ctx, x, y - (p.vehicle.water ? 8 : 18) * s, p.dir, '#ff7847', 0, 1.3 * s, '▼ KAMU', true);
    } else {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(x, y + 22 * s, 29 * s, 10 * s, 0, 0, 7); ctx.stroke();
      drawCharacter(ctx, x, y, p.dir, '#ff7847', p.walkPhase, 1.38 * s, '▼ KAMU', true);
    }
  } });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.fn();
  drawRoute(ctx, state, cam); // gold route over the world, under the marker
  drawQuestMarker(ctx, state, cam);
  // Foreground vignette + day/weather grading (sky already carries the hour).
  const vig = ctx.createLinearGradient(0, VIEW.height - 190, 0, VIEW.height);
  vig.addColorStop(0, 'rgba(8,24,18,0)'); vig.addColorStop(1, 'rgba(8,24,18,0.2)');
  ctx.fillStyle = vig; ctx.fillRect(0, VIEW.height - 190, VIEW.width, 190);
  const mode = skyMode(state.clock);
  if (mode === 'night') { ctx.fillStyle = 'rgba(10,18,54,0.3)'; ctx.fillRect(0, HORIZON, VIEW.width, VIEW.height - HORIZON); }
  else if (mode === 'dusk' || mode === 'dawn') { ctx.fillStyle = 'rgba(255,130,60,0.12)'; ctx.fillRect(0, HORIZON, VIEW.width, VIEW.height - HORIZON); }
  if (state.weather === 'Berawan') {
    ctx.fillStyle = 'rgba(70,90,110,0.13)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 331 + state.time * 26) % (VIEW.width + 360)) - 180;
      ctx.beginPath(); ctx.ellipse(cx, 130 + i * 140, 190, 46, 0, 0, 7); ctx.fill();
    }
  }
  if (state.weather === 'Hujan ringan') {
    ctx.strokeStyle = 'rgba(190,225,255,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 149 + state.time * 420) % VIEW.width, y = (i * 97 + state.time * 640) % VIEW.height;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20); ctx.stroke();
    }
  }
}
