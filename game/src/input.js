// Nusa Rimba III input: WASD/arrows steer foot/bike/boat/balloon, E interact, M/F map, upgrades, fast travel.
export function createInput(onAction) {
  const keys = { left: false, right: false, up: false, down: false, sprint: false };
  const map = {
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
    ShiftLeft: 'sprint', ShiftRight: 'sprint',
  };
  addEventListener('keydown', e => {
    if (map[e.code]) { keys[map[e.code]] = true; e.preventDefault(); return; }
    if (e.repeat) return; // one press, one action — no key-repeat double mounts
    if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') onAction('interact');
    else if (e.code === 'KeyM' || e.code === 'KeyF' || e.code === 'Tab') { onAction('map'); e.preventDefault(); }
    else if (e.code === 'Escape') onAction('close');
    else if (e.code === 'KeyP') onAction('pause');
    else if (e.code === 'KeyR') onAction('restart');
    else if (e.code.startsWith('Digit')) onAction(`digit${e.code.slice(5)}`);
  });
  addEventListener('keyup', e => { if (map[e.code]) keys[map[e.code]] = false; });
  return keys;
}
