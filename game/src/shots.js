// Deterministic screenshot scenes for Nusa Rimba III: balloon vista cover over Port Laras with the
// lighthouse/fort silhouettes on the horizon, dusk balloon over the floating market, 16-codex map,
// summit finale with all 12 quests done. Every scene is played through the real rules.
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
    // Dusk balloon over Pasar Terapung toward Danau Cermin, market boats in the foreground.
    state.quest = 8; state.done = doneTitles(8);
    state.discovered.add('pasar'); state.discovered.add('lake');
    const balloon = state.vehicles[3];
    place(state, balloon.x, balloon.y, 0);
    interact(state);
    place(state, 2820, 2310, -0.35);
    run(state, { ...idle, right: true, up: true }, 0.25);
    place(state, 2880, 2280, -0.35);
    state.time = 10; state.clock = 16.8; state.weather = 'Cerah'; state.player.stamina = 72;
    state.toast = { text: '🎈 Balon Udara di atas Pasar Terapung → Danau Cermin — terbang di atas darat & air!', t: 9 };
    state.banner = null;
  } else if (name === 'map') {
    state.quest = 8; state.done = doneTitles(8);
    state.discovered = new Set(['port', 'lighthouse', 'benteng', 'kuil', 'waterfall', 'forest', 'tower', 'village', 'pelabuhan', 'bambu', 'pasar', 'lake']);
    place(state, 2720, 2300, -Math.PI / 2);
    state.overlay = 'map';
  } else if (name === 'summit') {
    // Finale: summit quest completes the chain — banner over the snow peak, codex 16/16.
    state.quest = 10; state.done = doneTitles(10);
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    state.clock = 8.4; state.player.level = 7; state.player.coins = 618;
    for (let i = 23; i < 41; i++) state.shards[i].taken = true;
    place(state, 3980, 760, -Math.PI / 2);
    run(state, { ...idle, up: true }, 0.4);
    if (state.quest === 10) completeQuest(state);
    state.quest = 12; state.done = doneTitles(12);
    place(state, 3980, 700, -Math.PI / 2);
    state.time = 6; state.clock = 8.4; state.weather = 'Cerah';
    state.dialog = { name: 'Pendaki Putri', text: 'Puncak Gunung Aruna tercapai — 16 landmark, 12 quest tuntas! Nusa Rimba III milikmu, penjelajah!', t: 9 };
    if (state.banner) state.banner.t = 9;
    state.toast = null;
  } else {
    // Cover vista: hero balloon big in the foreground, Port Laras + sea below, lighthouse and
    // Benteng Karang silhouettes on the horizon, gold route climbing to the quest marker.
    state.quest = 2; state.done = doneTitles(2);
    const balloon = state.vehicles[3];
    place(state, balloon.x, balloon.y, -2.2);
    interact(state);
    place(state, 1180, 2980, -2.2);
    state.vehicles[0].x = 940; state.vehicles[0].y = 2760; state.vehicles[0].dir = -0.7;
    state.vehicles[1].x = 660; state.vehicles[1].y = 2900; state.vehicles[1].dir = 0.4;
    run(state, { ...idle, left: true, up: true }, 0.18);
    place(state, 1160, 2960, -1.95); // hero faces north-west, up the gold route to Benteng
    state.time = 8.92; state.clock = 9.4; state.weather = 'Cerah';
    state.toast = { text: '🎈 Balon • 🏍 Motor • ⛵ Perahu • 🚶 Kaki — 4 cara menjelajah 16 landmark, 12 quest!', t: 9 };
    state.banner = null;
  }
  return state;
}
