// Deterministic screenshot scenes for Nusa Rimba II: balloon cover, balloon over lake market, 16-codex map, summit.
import { LANDMARKS, QUESTS } from './config.js';
import { completeQuest, interact, stepWorld } from './world.js';

const idle = { left: false, right: false, up: false, down: false, sprint: false };
function run(state, input, seconds) {
  for (let i = 0; i < seconds * 60; i++) stepWorld(state, input, 1 / 60);
}
function place(state, x, y, dir = -Math.PI / 2) {
  state.player.x = x; state.player.y = y; state.player.dir = dir;
  if (state.player.vehicle) { state.player.vehicle.x = x; state.player.vehicle.y = y; state.player.vehicle.dir = dir; }
}
const doneTitles = n => QUESTS.slice(0, n).map(q => q.title);
export function stageShot(name, state) {
  state.clock = 10.2; state.weather = 'Cerah';
  state.player.coins = 342; state.player.level = 5; state.player.xp = 64;
  state.player.hp = 92; state.player.stamina = 78;
  state.discovered = new Set(['port', 'lighthouse', 'benteng', 'kuil', 'waterfall', 'forest', 'village', 'pelabuhan', 'bambu']);
  for (let i = 0; i < 23; i++) state.shards[i].taken = true;
  state.inventory.boots = true;
  if (name === 'boat') {
    // Balloon over Pasar Terapung toward Danau Cermin, lake boat visible below.
    state.quest = 8; state.done = doneTitles(8);
    state.discovered.add('pasar'); state.discovered.add('lake');
    state.clock = 16.8; state.weather = 'Cerah';
    const balloon = state.vehicles[3];
    place(state, balloon.x, balloon.y, 0);
    interact(state);
    place(state, 2720, 2210, -0.35);
    run(state, { ...idle, right: true, up: true }, 0.25);
    place(state, 2780, 2180, -0.35);
    state.time = 10; state.clock = 16.8; state.weather = 'Cerah'; state.player.stamina = 72;
    state.toast = { text: '🎈 Balon Udara di atas Pasar Terapung → Danau Cermin — terbang di atas darat & air!', t: 9 };
    state.banner = null;
  } else if (name === 'map') {
    state.quest = 8; state.done = doneTitles(8);
    state.discovered = new Set(['port', 'lighthouse', 'benteng', 'kuil', 'waterfall', 'forest', 'tower', 'village', 'pelabuhan', 'bambu', 'pasar', 'lake']);
    place(state, 2720, 2300, -Math.PI / 2);
    state.overlay = 'map';
  } else if (name === 'summit') {
    state.quest = 10; state.done = doneTitles(10);
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    state.clock = 8.4; state.player.level = 7; state.player.coins = 618;
    for (let i = 23; i < 41; i++) state.shards[i].taken = true;
    place(state, 3980, 700, -Math.PI / 2);
    run(state, { ...idle, up: true }, 0.4);
    if (state.quest === 10) completeQuest(state);
    place(state, 3980, 716, -Math.PI / 2);
    state.dialog = { name: 'Pendaki Putri', text: 'Puncak Gunung Aruna tercapai! Quest terakhir: Oasis Pasir. 16 landmark, 12 quest — hampir tuntas!', t: 9 };
    if (state.banner) state.banner.t = 9;
  } else {
    // Cover: mid-game hero in the balloon over Port Laras, bike + boat + NPCs below, gold route to Benteng.
    state.quest = 2; state.done = doneTitles(2);
    const balloon = state.vehicles[3];
    place(state, balloon.x, balloon.y, -2.2);
    interact(state);
    place(state, 1240, 2500, -2.2);
    state.vehicles[0].x = 1075; state.vehicles[0].y = 2695; state.vehicles[0].dir = -0.7;
    run(state, { ...idle, left: true, up: true }, 0.18);
    place(state, 1215, 2485, -2.2);
    state.time = 42; state.clock = 10.2; state.weather = 'Cerah';
    state.toast = { text: '🎈 Balon • 🏍 Motor • ⛵ Perahu • 🚶 Kaki — 4 cara menjelajah 16 landmark, 12 quest!', t: 9 };
    state.banner = null;
  }
  return state;
}
