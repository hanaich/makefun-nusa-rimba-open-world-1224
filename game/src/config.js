// Nusa Rimba II configuration: world size, speeds, colours and all sixteen named landmarks.
export const VIEW = { width: 1280, height: 800 };
export const WORLD = { width: 4800, height: 3600 };
export const STEP = 1 / 60;
export const PLAYER = { radius: 16, walk: 235, sprint: 360, bike: 560, boat: 430, balloon: 640 };
export const FONT = 'system-ui, "Segoe UI", Arial, sans-serif';
export const LANDMARKS = [
  { id: 'port', name: 'PORT LARAS', sub: 'Kota Pelabuhan', x: 980, y: 2620, icon: '⚓', color: '#ffd166' },
  { id: 'lighthouse', name: 'MERCUSUAR OMBAK', sub: 'Menara Mercusuar', x: 780, y: 2020, icon: '🗼', color: '#ff8fa3' },
  { id: 'benteng', name: 'BENTENG KARANG', sub: 'Benteng Pesisir Kuno', x: 760, y: 1380, icon: '🏯', color: '#f4a261' },
  { id: 'kuil', name: 'KUIL SENJA', sub: 'Pagoda Kuil Senja', x: 1320, y: 640, icon: '⛩', color: '#ff7b6b' },
  { id: 'waterfall', name: 'AIR TERJUN PELANGI', sub: 'Tebing & Pelangi Abadi', x: 1500, y: 1080, icon: '🌈', color: '#7fe0f2' },
  { id: 'forest', name: 'HUTAN RIMBUN', sub: 'Hutan Pinus Purba', x: 2050, y: 1720, icon: '🌲', color: '#5fd68a' },
  { id: 'tower', name: 'MENARA ANGIN', sub: 'Menara Pengintai', x: 2480, y: 880, icon: '🏰', color: '#c3a6ff' },
  { id: 'village', name: 'DESA TERAS', sub: 'Desa Sawah Terasering', x: 1760, y: 2960, icon: '🌾', color: '#b7e26b' },
  { id: 'pelabuhan', name: 'PELABUHAN ANGIN', sub: 'Dermaga Layar Selatan', x: 1180, y: 3180, icon: '⛵', color: '#ffd166' },
  { id: 'bambu', name: 'HUTAN BAMBU', sub: 'Rumpun Bambu Raksasa', x: 2380, y: 2640, icon: '🎋', color: '#8fe388' },
  { id: 'pasar', name: 'PASAR TERAPUNG', sub: 'Pasar Perahu & Rempah', x: 2720, y: 2460, icon: '🛶', color: '#ffb35c' },
  { id: 'lake', name: 'DANAU CERMIN', sub: 'Danau & Dermaga Perahu', x: 3080, y: 1960, icon: '⛵', color: '#6fd3e7' },
  { id: 'tambang', name: 'TAMBANG KRISTAL', sub: 'Gua Kristal Ungu', x: 3400, y: 1420, icon: '💎', color: '#d0a2ff' },
  { id: 'summit', name: 'GUNUNG ARUNA', sub: 'Puncak Salju 2.840 m', x: 3980, y: 620, icon: '🏔', color: '#eaf6ff' },
  { id: 'kawah', name: 'KAWAH BARA', sub: 'Kawah Lava Berapi', x: 4320, y: 1820, icon: '🌋', color: '#ff6b4a' },
  { id: 'oasis', name: 'OASIS PASIR', sub: 'Gurun & Mata Air', x: 4080, y: 2920, icon: '🌴', color: '#ffb35c' },
];
export const ROADS = [
  [[980,2620],[780,2020]], [[780,2020],[760,1380]], [[760,1380],[1320,640]],
  [[1320,640],[1500,1080]], [[1500,1080],[2050,1720]], [[2050,1720],[2480,880]],
  [[2480,880],[3400,1420]], [[3400,1420],[3980,620]], [[2480,880],[3980,620]],
  [[980,2620],[1760,2960]], [[980,2620],[1180,3180]], [[1180,3180],[1760,2960]],
  [[1760,2960],[2380,2640]], [[2380,2640],[2720,2460]], [[2720,2460],[3080,1960]],
  [[2050,1720],[3080,1960]], [[2050,1720],[2380,2640]], [[3080,1960],[3400,1420]],
  [[3080,1960],[4320,1820]], [[4320,1820],[4080,2920]], [[2720,2460],[4080,2920]],
  [[1760,2960],[4080,2920]], [[3080,1960],[3980,620]], [[980,2620],[2050,1720]],
];
export const NPC_DEFS = [
  ['Kapten Sari', 1040, 2540, '#ff6b6b'], ['Nelayan Bimo', 860, 2760, '#4ecdc4'],
  ['Penjaga Laras', 820, 2100, '#ffe66d'], ['Petani Dewi', 1820, 2880, '#95e06c'],
  ['Ranger Kiko', 1980, 1800, '#5fd68a'], ['Penjaga Menara', 2540, 960, '#c3a6ff'],
  ['Nahoda Ombak', 2960, 2060, '#6fd3e7'], ['Pendaki Putri', 3900, 760, '#eaf6ff'],
  ['Pengembara Jaka', 4000, 2840, '#ffb35c'], ['Pedagang Nusa', 1160, 2700, '#f7a8d8'],
  ['Komandan Raka', 840, 1460, '#f4a261'], ['Biksu Senja', 1400, 720, '#ff7b6b'],
  ['Penjaga Pelangi', 1580, 1160, '#7fe0f2'], ['Nelayan Angin', 1260, 3100, '#ffd166'],
  ['Pengrajin Bambu', 2460, 2560, '#8fe388'], ['Saudagar Rempah', 2800, 2380, '#ffb35c'],
  ['Penambang Kristal', 3480, 1500, '#d0a2ff'], ['Penjaga Kawah', 4240, 1900, '#ff6b4a'],
  ['Pilot Balon Nadia', 1360, 2580, '#ff8fa3'], ['Kartografer Lila', 2140, 1640, '#a8e6ff'],
];
export const QUESTS = [
  { title: 'Surat untuk Mercusuar', desc: 'Bicara dengan Kapten Sari di Port Laras', target: 'port', reward: 40 },
  { title: 'Antar ke Mercusuar Ombak', desc: 'Ikuti rute emas ke mercusuar di utara', target: 'lighthouse', reward: 60 },
  { title: 'Benteng Karang Kuno', desc: 'Jelajahi benteng pesisir di barat laut', target: 'benteng', reward: 70 },
  { title: 'Doa di Kuil Senja', desc: 'Naik ke pagoda Kuil Senja', target: 'kuil', reward: 80 },
  { title: 'Pelangi Air Terjun', desc: 'Capai Air Terjun Pelangi di tebing', target: 'waterfall', reward: 90 },
  { title: 'Pecahan Bintang Hutan', desc: 'Kumpulkan 5 ★ pecahan bintang', target: 'forest', reward: 100, need: 5 },
  { title: 'Rumpun Hutan Bambu', desc: 'Lewati Hutan Bambu ke selatan', target: 'bambu', reward: 110 },
  { title: 'Pasar Terapung Rempah', desc: 'Kunjungi pasar perahu di tepi danau', target: 'pasar', reward: 120 },
  { title: 'Seberangi Danau Cermin', desc: 'Naik perahu/balon dan capai tengah danau', target: 'lake', reward: 140 },
  { title: 'Kristal Tambang Ungu', desc: 'Masuk Tambang Kristal di timur', target: 'tambang', reward: 160 },
  { title: 'Puncak Gunung Aruna', desc: 'Daki gunung salju di timur laut', target: 'summit', reward: 200 },
  { title: 'Mata Air Oasis Pasir', desc: 'Seberangi gurun ke oasis terakhir', target: 'oasis', reward: 260 },
];
export const SIDE_TASKS = ['Kunjungi 16 landmark (codex [M])', 'Kumpulkan 80 ★ pecahan bintang', 'Jalan 🚶 motor 🏍 perahu ⛵ balon 🎈', 'Fast-travel dari peta [M]', 'Beli 3 upgrade [1-3]', 'Bicara dengan 20 NPC'];
export const WORLD_NAME = 'Nusa Rimba II — 16 landmark, 12 quest, 80 pecahan bintang, 20 NPC';
export const DEPTH_LINE = '16 LANDMARK • 12 QUEST • 80 ★ • 20 NPC • 4 CARA JALAN';
export const UPGRADES = [
  { id: 'boots', name: 'Sepatu Rimba', cost: 60, desc: '+15% kecepatan jalan' },
  { id: 'engine', name: 'Mesin Turbo', cost: 120, desc: '+25% kecepatan kendaraan' },
  { id: 'pack', name: 'Ransel Besar', cost: 90, desc: 'Stamina +50%' },
];
