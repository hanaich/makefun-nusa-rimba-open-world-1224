// Nusa Rimba III HUD: slim one-line top bar (title + depth strip + stats), small quest card,
// compact minimap with gold route, thin bottom strip — under 30% of the frame, vista stays visible.
import { DEPTH_LINE, FONT, LANDMARKS, QUESTS, ROADS, UPGRADES, VIEW, WORLD } from './config.js';
import { biomeAt, nearestInteract, questTarget, shardCount } from './world.js';
import { clamp, dist } from './random.js';
import { pill } from './render.js';

function panel(ctx, x, y, w, h, alpha = 0.86) {
  ctx.fillStyle = `rgba(10,24,36,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 1.8; ctx.stroke();
}
const clockText = c => `${String(Math.floor(c)).padStart(2, '0')}:${String(Math.floor((c % 1) * 60)).padStart(2, '0')}`;
const BIOME_NAME = { ocean: 'Laut Ombak', lake: 'Danau Cermin', beach: 'Pantai Laras', grass: 'Padang Rumput', forest: 'Hutan Rimbun', snow: 'Pegunungan Aruna', desert: 'Gurun Pasir' };

export function drawMinimap(ctx, state, x, y, w, h, big = false) {
  panel(ctx, x - 8, y - (big ? 40 : 30), w + 16, h + (big ? 50 : 38), 0.9);
  ctx.fillStyle = '#fff'; ctx.font = `900 ${big ? 24 : 16}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(big ? '🗺 PETA DUNIA — NUSA RIMBA III • 16 LANDMARK' : '🗺 MINIMAP 16★  [M] peta', x, y - (big ? 20 : 15));
  const sx = v => x + (v / WORLD.width) * w, sy = v => y + (v / WORLD.height) * h;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = '#69b85c'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1668a8'; ctx.fillRect(x, y, w * 0.135, h); ctx.fillRect(x, y + h * 0.9, w, h * 0.1);
  ctx.fillStyle = '#3f9152'; ctx.fillRect(sx(1500), sy(1150), sx(2750) - sx(1500), sy(2350) - sy(1150));
  ctx.fillStyle = '#eef6fb'; ctx.fillRect(sx(3300), y, w - (sx(3300) - x), sy(1150) - y);
  ctx.fillStyle = '#eec27a'; ctx.fillRect(sx(3450), sy(2350), w - (sx(3450) - x), h - (sy(2350) - y));
  ctx.fillStyle = '#2a9dc4';
  ctx.beginPath(); ctx.ellipse(sx(3080), sy(1960), w * 0.13, h * 0.12, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(220,189,130,0.95)'; ctx.lineWidth = big ? 4 : 2.2;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry)));
    ctx.stroke();
  }
  const t = questTarget(state), p = state.player;
  if (t) {
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = big ? 7 : 4.5; ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.moveTo(sx(p.x), sy(p.y)); ctx.lineTo(sx(t.x), sy(t.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    const found = state.discovered.has(l.id);
    ctx.fillStyle = found ? l.color : 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), big ? 10 : 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#10202e'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  if (big) {
    // Staggered labels: alternate above/below and nudge crowded neighbours apart.
    const placed = [];
    for (const l of LANDMARKS) {
      const found = state.discovered.has(l.id);
      let lx = clamp(sx(l.x), x + 74, x + w - 74);
      let ly = sy(l.y) - 22;
      for (const q of placed) {
        if (Math.abs(q.x - lx) < 150 && Math.abs(q.y - ly) < 30) ly = sy(l.y) + 26;
      }
      for (const q of placed) {
        if (Math.abs(q.x - lx) < 150 && Math.abs(q.y - ly) < 30) lx = clamp(lx + (lx < x + w / 2 ? -86 : 86), x + 74, x + w - 74);
      }
      placed.push({ x: lx, y: ly });
      pill(ctx, lx, ly, `${l.icon} ${l.name}`, 12.5, found ? l.color : '#cfe6f5');
    }
  }
  for (const v of state.vehicles) {
    ctx.font = `${big ? 21 : 15}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(v.air ? '🎈' : v.water ? '⛵' : '🏍', sx(v.x), sy(v.y));
  }
  ctx.fillStyle = '#ff7847'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), big ? 12 : 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${big ? 16 : 12}px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('KAMU', sx(p.x), sy(p.y) - (big ? 23 : 17));
  if (t) { ctx.font = `900 ${big ? 29 : 23}px ${FONT}`; ctx.fillStyle = '#ffd60a'; ctx.fillText('!', sx(t.x), sy(t.y) - 15); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke();
  pill(ctx, x + w - 26, y + 18, 'U ↑', 13);
}
export function drawHud(ctx, state) {
  const p = state.player, q = QUESTS[state.quest], t = questTarget(state);
  // Slim top bar: title | depth strip | level/coins/shards/HP/clock, all one line.
  panel(ctx, 10, 8, VIEW.width - 20, 44, 0.88);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166'; ctx.font = `900 25px ${FONT}`;
  ctx.fillText('🌏 NUSA RIMBA III', 26, 31);
  ctx.fillStyle = '#ffe97a'; ctx.font = `900 17px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(DEPTH_LINE, 640, 31);
  ctx.fillStyle = '#fff'; ctx.font = `800 17px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(`Lv ${p.level}  •  🪙 ${p.coins}  •  ★ ${shardCount(state)}/80  •  ❤ ${Math.round(p.hp)}  •  🕘 ${clockText(state.clock)}`, VIEW.width - 26, 31);
  // Small quest card, top-left under the bar (~27% of frame width).
  panel(ctx, 14, 60, 348, q ? 122 : 96, 0.88);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd60a'; ctx.font = `900 18px ${FONT}`;
  ctx.fillText(`📜 QUEST ${Math.min(state.quest + 1, QUESTS.length)}/${QUESTS.length}${state.done.length ? `  ✓${state.done.length} selesai` : ''}`, 30, 82);
  if (q && t) {
    ctx.fillStyle = '#fff'; ctx.font = `900 22px ${FONT}`;
    ctx.fillText(q.title, 30, 110);
    ctx.fillStyle = '#cfe6f5'; ctx.font = `700 15px ${FONT}`;
    ctx.fillText(q.desc, 30, 134);
    ctx.fillStyle = '#ffe97a'; ctx.font = `800 16px ${FONT}`;
    const prog = q.need ? `  •  ★ ${state.questShards}/${q.need}` : '';
    ctx.fillText(`➜ ${t.icon} ${t.name} • ${Math.round(dist(p.x, p.y, t.x, t.y) / 10)} m${prog} • ${q.reward}🪙`, 30, 158);
    // Slim stamina bar tucked under the quest target line.
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.roundRect(30, 169, 316, 7, 4); ctx.fill();
    ctx.fillStyle = '#2fbf71';
    ctx.beginPath(); ctx.roundRect(30, 169, Math.max(8, 316 * clamp(p.stamina / 100, 0, 1)), 7, 4); ctx.fill();
  } else {
    ctx.fillStyle = '#9fd8a8'; ctx.font = `900 21px ${FONT}`;
    ctx.fillText('🏆 SEMUA 12 QUEST SELESAI!', 30, 114);
    ctx.fillStyle = '#cfe6f5'; ctx.font = `700 15px ${FONT}`;
    ctx.fillText('Jelajahi bebas: 16 codex, 80 ★, fast-travel.', 30, 140);
  }
  // Compact minimap, top-right: gold route + landmark dots stay readable.
  drawMinimap(ctx, state, VIEW.width - 266, 88, 252, 189);
  // Thin bottom strip: location/vehicle | controls | upgrades/landmarks, one line.
  panel(ctx, 10, VIEW.height - 42, VIEW.width - 20, 34, 0.88);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `800 15px ${FONT}`;
  ctx.fillText(`📍 ${BIOME_NAME[biomeAt(p.x, p.y)]}${p.vehicle ? `  •  ${p.vehicle.icon} ${p.vehicle.name}` : '  •  🚶 Jalan kaki'}`, 26, VIEW.height - 24);
  ctx.textAlign = 'center'; ctx.fillStyle = '#cfe6f5';
  ctx.fillText('WASD • Shift sprint • E naik/bicara • M peta • P jeda • R ulang', 655, VIEW.height - 24);
  ctx.textAlign = 'right'; ctx.fillStyle = '#9fd8a8';
  const inv = UPGRADES.map(u => `${state.inventory[u.id] ? '✓' : '·'}${u.name.split(' ')[0]}`).join(' ');
  ctx.fillText(`${state.discovered.size}/16 landmark • ${inv}`, VIEW.width - 26, VIEW.height - 24);
  const hit = nearestInteract(state);
  if (hit && !state.overlay) pill(ctx, VIEW.width / 2, VIEW.height - 76, hit.label, 20, '#10202e', 'rgba(255,214,10,0.95)');
  if (state.banner) {
    panel(ctx, VIEW.width / 2 - 290, 62, 580, 88, 0.92);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd60a'; ctx.font = `900 32px ${FONT}`;
    ctx.fillText(state.banner.title, VIEW.width / 2, 94);
    ctx.fillStyle = '#fff'; ctx.font = `800 19px ${FONT}`;
    ctx.fillText(state.banner.text, VIEW.width / 2, 126);
  } else if (state.toast) {
    pill(ctx, VIEW.width / 2, VIEW.height - 122, state.toast.text, 18, '#fff', 'rgba(16,60,44,0.94)');
  }
  if (state.dialog) {
    panel(ctx, VIEW.width / 2 - 370, VIEW.height - 158, 740, 96, 0.94);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166'; ctx.font = `900 22px ${FONT}`;
    ctx.fillText(`💬 ${state.dialog.name}`, VIEW.width / 2 - 342, VIEW.height - 130);
    ctx.fillStyle = '#fff'; ctx.font = `700 19px ${FONT}`;
    wrap(ctx, state.dialog.text, VIEW.width / 2 - 342, VIEW.height - 100, 684, 25);
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(6,14,22,0.62)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, VIEW.width / 2 - 300, 250, 600, 280, 0.95);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166'; ctx.font = `900 44px ${FONT}`;
    ctx.fillText('⏸ JEDA', VIEW.width / 2, 312);
    ctx.fillStyle = '#fff'; ctx.font = `700 21px ${FONT}`;
    wrap(ctx, 'WASD / panah — jalan & kemudi    Shift — sprint / turbo    E — naik kendaraan / bicara NPC    M — peta dunia, codex & fast-travel    1/2/3 — beli upgrade    P — lanjut    R — mulai ulang', VIEW.width / 2 - 260, 362, 520, 32);
  }
}
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(`${line} ${w}`).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) ctx.fillText(line, x, yy);
}
export function drawMapOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(6,16,26,0.78)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawMinimap(ctx, state, 36, 84, 760, 570, true);
  panel(ctx, 828, 50, 416, 604, 0.94);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = `900 27px ${FONT}`;
  ctx.fillText('📖 CODEX 16 LANDMARK', 852, 82);
  ctx.fillStyle = '#ffe97a'; ctx.font = `900 14px ${FONT}`;
  ctx.fillText(DEPTH_LINE, 852, 108);
  ctx.fillStyle = '#cfe6f5'; ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`Ditemukan ${state.discovered.size}/16 • klik baris = fast-travel`, 852, 132);
  LANDMARKS.forEach((l, i) => {
    const y = 158 + i * 29, found = state.discovered.has(l.id);
    ctx.fillStyle = found ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.roundRect(848, y - 13, 376, 26, 8); ctx.fill();
    ctx.fillStyle = found ? l.color : '#7d8fa3'; ctx.font = `900 15px ${FONT}`;
    ctx.fillText(found ? `${i + 1}. ${l.icon} ${l.name}` : `${i + 1}. ❔ ??? belum ditemukan`, 858, y);
    ctx.fillStyle = '#cfe6f5'; ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'right';
    ctx.fillText(found ? 'fast-travel ▸' : 'jelajahi ▸', 1214, y);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#9fd8a8'; ctx.font = `800 17px ${FONT}`;
  ctx.fillText(`Quest ${state.done.length}/${QUESTS.length} • ★ ${shardCount(state)}/80 • 🪙 ${state.player.coins} • NPC 20`, 852, 640);
  pill(ctx, VIEW.width / 2, VIEW.height - 36, 'M / Esc tutup • rute emas = quest • 🚶 kaki 🏍 darat ⛵ air 🎈 udara', 18);
}
