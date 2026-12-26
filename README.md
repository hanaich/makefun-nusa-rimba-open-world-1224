# Nusa Rimba III — 16 Landmarks, 12 Quests, 4 Ways to Travel

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/hanaich/makefun-nusa-rimba-open-world-1224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/hanaich/makefun-nusa-rimba-open-world-1224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world adventure built for the [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000) bounty **best-open-world-game-20261224-0000**.

Explore **Nusa Rimba III**, a 4800×3600 seeded island rendered as a **2.5D horizon vista**: gradient sky with sun, moon and drifting clouds, layered mountain ridges, and the silhouettes of far landmarks standing on the horizon to pull you forward. The ground plane is squashed and depth-scaled, so houses, trees and landmark structures have walls, roofs and elliptical shadows, and everything grows as it nears the foreground. Sail from **Port Laras** past the striped **Mercusuar Ombak** to **Benteng Karang**, climb to the **Kuil Senja** pagoda and the rainbow **Air Terjun Pelangi**, cross the ancient **Hutan Rimbun** and giant **Hutan Bambu**, trade at the floating **Pasar Terapung**, sail **Danau Cermin**, mine the purple **Tambang Kristal**, summit snow-capped **Gunung Aruna**, skirt lava **Kawah Bara** and finish at desert **Oasis Pasir** — **16 named landmarks, a 12-quest chain, 80 ★ star shards, 20 named NPCs and 4 ways to travel**: on foot, by **Motor Rimba**, by **Perahu Layar** sailboat and by **Balon Udara** hot-air balloon. Twenty-four dirt roads join the landmarks, with a **gold quest route** climbing across the world to the horizon marker and mirrored on the **minimap**. A slim HUD — one-line top bar, small quest card, compact minimap, thin bottom strip — keeps the vista in charge.

## How to play

- **WASD / arrow keys** — walk or steer. **Shift** — sprint / vehicle turbo (drains stamina).
- **E** — talk to NPCs, mount the **Motor Rimba**, board a **Perahu Layar** or lift off in the **Balon Udara** (east of Port Laras, beside Pilot Balon Nadia); E again to dismount/land. Bikes stay on land, boats stay on water, the balloon flies over both — crossing the island means choosing the right vehicle.
- **12-quest chain** (deliver the letter, hold the fort, pray at the temple, chase the rainbow, gather 5 star shards, cross the bamboo forest and floating market, sail the lake, mine crystals, summit the peak, reach the oasis) plus side tasks, with an always-visible quest card, distance-to-target and gold route line.
- **M** — world map + **16-landmark codex** gallery; discovered landmarks unlock **fast travel** (click a codex row).
- **1 / 2 / 3** — buy upgrades with coins: Sepatu Rimba (faster walking), Mesin Turbo (faster vehicles), Ransel Besar (more stamina).
- Collect **80 ★ star shards**, level up, meet **20 named NPCs**, and watch the **day/night cycle and weather** (clear, overcast, light rain) repaint the sky over the biomes. **P** pause, **R** restart.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged deterministically with `?shot=cover` (balloon vista over Port Laras), `?shot=boat` (dusk balloon over the floating market), `?shot=map` (world map + codex) and `?shot=summit` (12/12 finale), seed 7.

## Structure

- `game/src/config.js` — world size, speeds, sixteen landmarks, 24 roads, 20 NPCs, 12-quest chain, upgrades.
- `game/src/random.js` — deterministic seeded RNG and geometry helpers.
- `game/src/world.js` — DOM-free simulation: multi-biome island generation, movement, foot/bike/boat/balloon terrain rules, quests, NPCs, collectibles, fast travel.
- `game/src/render.js` — 2.5D horizon renderer: sky/sun/clouds, layered ridges, distant-landmark silhouettes, squashed depth-scaled ground, volumetric houses/trees/16 landmark structures, characters, vehicles, gold route to the horizon.
- `game/src/hud.js` — slim top bar with depth strip, quest card, compact minimap with gold route, bottom strip, world-map overlay and 16-landmark codex.
- `game/src/input.js` — keyboard input (WASD, E, M/F, P, R, upgrades, fast travel).
- `game/src/shots.js` — deterministic screenshot scenes played through the real rules.
- `game/src/main.js` — canvas loop and fixed-step simulation.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` and writes `dossier.json`.
- `serve.ts` — tiny local static server for `game/`; `shots.json` — the four deterministic screenshot scenes.
