(() => {
  'use strict';

  const DEV_CONFIG = { password: 'chessdev' };
  const STORAGE_KEY = 'chess_defense_save_v2';
  const DEV_MAPS_KEY = 'chess_defense_dev_maps_v2';

  const SYMBOLS = {
    white: { pawn:'♙', rook:'♖', knight:'♘', bishop:'♗', queen:'♕', king:'♔' },
    black: { pawn:'♟', rook:'♜', knight:'♞', bishop:'♝', queen:'♛', king:'♚' }
  };

  const UNIT_DEFS = {
    pawn:   { name:'Bauer',    cost:25,  dmg:13, range:1.8,  rate:1.55, color:'#60a5fa', unlock:1 },
    rook:   { name:'Turm',     cost:65,  dmg:45, range:2.95, rate:0.68, color:'#38bdf8', unlock:3 },
    knight: { name:'Springer', cost:85,  dmg:30, range:2.35, rate:0.95, color:'#a78bfa', unlock:6 },
    bishop: { name:'Läufer',   cost:100, dmg:82, range:4.9,  rate:0.48, color:'#34d399', unlock:9 },
    queen:  { name:'Dame',     cost:180, dmg:56, range:3.5,  rate:1.2,  color:'#fbbf24', unlock:13 },
    king:   { name:'König',    cost:150, dmg:0,  range:2.2,  rate:0,    color:'#f472b6', unlock:17 }
  };

  const ENEMY_DEFS = {
    pawn:   { name:'Bauer',      hp:42,   speed:1.0,  reward:9,   dmg:1 },
    rook:   { name:'Turm',       hp:175,  speed:0.65, reward:20,  dmg:2 },
    knight: { name:'Springer',   hp:100,  speed:1.5,  reward:18,  dmg:1 },
    bishop: { name:'Läufer',     hp:125,  speed:1.15, reward:22,  dmg:2 },
    queen:  { name:'Dame',       hp:350,  speed:1.2,  reward:45,  dmg:3 },
    king:   { name:'Boss-König', hp:2300, speed:0.48, reward:300, dmg:10 }
  };

  const UNLOCK_LEVELS = { 1:'pawn', 3:'rook', 6:'knight', 9:'bishop', 13:'queen', 17:'king' };
  const CHECKPOINTS = new Set([5, 10, 15, 20]);

  // Sechs Königreiche (jeweils 20 Level = 120 Level gesamt)
  const WORLD_ORDER = ['main', 'ignis', 'nexus', 'verdant', 'frostheim', 'astralis'];
  const KINGDOMS = {
    main: {
      id: 'main', name: 'MAIN', subtitle: 'Das Königreich der Mitte (Hauptkampagne)',
      badgeBg: 'rgba(59, 130, 246, 0.22)', badgeColor: '#93c5fd',
      hpScale: 1.0, spdScale: 1.0, goldBonus: 0,
      board: { light: '#eeeed2', dark: '#769656', pathLight: '#d7c79c', pathDark: '#b7a474', obsLight: '#64748b', obsDark: '#475569', accent: null },
      skins: null
    },
    ignis: {
      id: 'ignis', name: 'IGNIS', subtitle: 'Das Lavareich – Vulkanische Felder & feurige Gegner',
      badgeBg: 'rgba(239, 68, 68, 0.22)', badgeColor: '#fca5a5',
      hpScale: 1.18, spdScale: 1.06, goldBonus: 20,
      board: { light: '#6b2c1f', dark: '#231111', pathLight: '#b45309', pathDark: '#7c2d12', obsLight: '#44403c', obsDark: '#1c1917', accent: 'rgba(249, 115, 22, 0.08)' },
      skins: {
        pawn:   { glyph: '♟', color: '#fdba74', aura: 'rgba(239,68,68,0.22)' },
        knight: { glyph: '♞', color: '#fb923c', aura: 'rgba(249,115,22,0.28)' },
        bishop: { glyph: '♝', color: '#f87171', aura: 'rgba(220,38,38,0.28)' },
        rook:   { glyph: '♜', color: '#e7e5e4', aura: 'rgba(185,28,28,0.32)' },
        queen:  { glyph: '♛', color: '#fde047', aura: 'rgba(239,68,68,0.38)' },
        king:   { glyph: '♚', color: '#ffedd5', aura: 'rgba(249,115,22,0.45)' }
      }
    },
    nexus: {
      id: 'nexus', name: 'NEXUS', subtitle: 'Das Cyberreich – Digitale Landschaften & Neon-Gegner',
      badgeBg: 'rgba(6, 182, 212, 0.22)', badgeColor: '#67e8f9',
      hpScale: 1.32, spdScale: 1.12, goldBonus: 35,
      board: { light: '#cbd5e1', dark: '#0f172a', pathLight: '#0891b2', pathDark: '#1e1b4b', obsLight: '#475569', obsDark: '#020617', accent: 'rgba(56, 189, 248, 0.1)' },
      skins: {
        pawn:   { glyph: '♟', color: '#22d3ee', aura: 'rgba(6,182,212,0.25)' },
        knight: { glyph: '♞', color: '#a78bfa', aura: 'rgba(139,92,246,0.28)' },
        bishop: { glyph: '♝', color: '#67e8f9', aura: 'rgba(34,211,238,0.28)' },
        rook:   { glyph: '♜', color: '#e2e8f0', aura: 'rgba(14,165,233,0.3)' },
        queen:  { glyph: '♛', color: '#f0abfc', aura: 'rgba(192,38,211,0.35)' },
        king:   { glyph: '♚', color: '#cffafe', aura: 'rgba(6,182,212,0.45)' }
      }
    },
    verdant: {
      id: 'verdant', name: 'VERDANT', subtitle: 'Das Dschungelreich – Überwucherte Wege & Naturkrieger',
      badgeBg: 'rgba(34, 197, 94, 0.22)', badgeColor: '#86efac',
      hpScale: 1.45, spdScale: 1.15, goldBonus: 45,
      board: { light: '#d6c79c', dark: '#1b4332', pathLight: '#9c7a4c', pathDark: '#5c4028', obsLight: '#4d7c0f', obsDark: '#14532d', accent: 'rgba(74, 222, 128, 0.08)' },
      skins: {
        pawn:   { glyph: '♟', color: '#86efac', aura: 'rgba(34,197,94,0.22)' },
        knight: { glyph: '♞', color: '#bef264', aura: 'rgba(132,204,22,0.25)' },
        bishop: { glyph: '♝', color: '#34d399', aura: 'rgba(16,185,129,0.28)' },
        rook:   { glyph: '♜', color: '#d6d3d1', aura: 'rgba(21,128,61,0.3)' },
        queen:  { glyph: '♛', color: '#a3e635', aura: 'rgba(34,197,94,0.35)' },
        king:   { glyph: '♚', color: '#dcfce7', aura: 'rgba(16,185,129,0.45)' }
      }
    },
    frostheim: {
      id: 'frostheim', name: 'FROSTHEIM', subtitle: 'Das Eisreich – Schneelandschaften & frostige Gegner',
      badgeBg: 'rgba(147, 197, 253, 0.25)', badgeColor: '#dbeafe',
      hpScale: 1.6, spdScale: 1.18, goldBonus: 60,
      board: { light: '#e0f2fe', dark: '#1e3a8a', pathLight: '#bae6fd', pathDark: '#3b82f6', obsLight: '#cbd5e1', obsDark: '#334155', accent: 'rgba(255, 255, 255, 0.12)' },
      skins: {
        pawn:   { glyph: '♟', color: '#e0f2fe', aura: 'rgba(147,197,253,0.28)' },
        knight: { glyph: '♞', color: '#bae6fd', aura: 'rgba(56,189,248,0.3)' },
        bishop: { glyph: '♝', color: '#7dd3fc', aura: 'rgba(14,165,233,0.3)' },
        rook:   { glyph: '♜', color: '#f1f5f9', aura: 'rgba(96,165,250,0.32)' },
        queen:  { glyph: '♛', color: '#c4b5fd', aura: 'rgba(56,189,248,0.38)' },
        king:   { glyph: '♚', color: '#ffffff', aura: 'rgba(186,230,253,0.5)' }
      }
    },
    astralis: {
      id: 'astralis', name: 'ASTRALIS', subtitle: 'Das Sternenreich – Kosmische Arena & finale Gegner',
      badgeBg: 'rgba(168, 85, 247, 0.25)', badgeColor: '#fde68a',
      hpScale: 1.78, spdScale: 1.22, goldBonus: 80,
      board: { light: '#fef08a', dark: '#2e1065', pathLight: '#d8b4fe', pathDark: '#4c1d95', obsLight: '#6366f1', obsDark: '#1e1b4b', accent: 'rgba(250, 204, 21, 0.1)' },
      skins: {
        pawn:   { glyph: '♟', color: '#fde68a', aura: 'rgba(168,85,247,0.28)' },
        knight: { glyph: '♞', color: '#f0abfc', aura: 'rgba(192,132,252,0.3)' },
        bishop: { glyph: '♝', color: '#c4b5fd', aura: 'rgba(139,92,246,0.32)' },
        rook:   { glyph: '♜', color: '#fef9c3', aura: 'rgba(124,58,237,0.35)' },
        queen:  { glyph: '♛', color: '#fde047', aura: 'rgba(250,204,21,0.35)' },
        king:   { glyph: '♚', color: '#ffffff', aura: 'rgba(250,204,21,0.48)' }
      }
    }
  };

  function getLevelId(worldId, lvl) {
    return `${worldId}_${String(lvl).padStart(2, '0')}`;
  }

  function buildDefaultStoryMaps() {
    const maps = {};
    const make = (id, name, type, cols, rows, path, path2 = [], obstacles = []) => ({
      id, name, type, cols, rows, path, path2, obstacles
    });
    maps[1]  = make('lvl-1',  'Erste Linie',         'A', 10, 7, [[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3]]);
    maps[2]  = make('lvl-2',  'Königsweg',           'A', 10, 7, [[0,2],[1,2],[2,2],[3,2],[3,3],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4]]);
    maps[3]  = make('lvl-3',  'Turm-Korridor',       'A', 10, 7, [[0,1],[1,1],[2,1],[3,1],[4,1],[4,2],[4,3],[4,4],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5]], [], [[2,3],[6,2]]);
    maps[4]  = make('lvl-4',  'Schlangenpfad',       'B', 10, 7, [[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[8,2],[8,3],[7,3],[6,3],[5,3],[4,3],[3,3],[2,3],[1,3],[1,4],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5]]);
    maps[5]  = make('lvl-5',  'Zickzack-Wall',       'B', 10, 7, [[0,5],[1,5],[2,5],[2,4],[2,3],[2,2],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4],[5,5],[6,5],[7,5],[7,4],[7,3],[7,2],[7,1],[8,1],[9,1]]);
    maps[6]  = make('lvl-6',  'Springer-Kessel',     'B', 10, 7, [[0,3],[1,3],[2,3],[2,2],[2,1],[3,1],[4,1],[5,1],[6,1],[6,2],[6,3],[6,4],[6,5],[5,5],[4,5],[3,5],[7,5],[8,5],[9,5]], [], [[4,3]]);
    maps[7]  = make('lvl-7',  'Gabelung Nord-Süd',   'E', 10, 7, [[0,3],[1,3],[2,2],[3,1],[4,1],[5,1],[6,1],[7,2],[8,3],[9,3]], [[0,3],[1,3],[2,4],[3,5],[4,5],[5,5],[6,5],[7,4],[8,3],[9,3]]);
    maps[8]  = make('lvl-8',  'Nadelöhr (Spezial)',  'C', 10, 7, [[0,1],[1,1],[2,1],[3,1],[3,2],[3,3],[4,3],[5,3],[6,3],[6,4],[6,5],[7,5],[8,5],[9,5]], [], [[2,3],[5,1],[5,5],[8,3]]);
    maps[9]  = make('lvl-9',  'Große Sichtlinie',    'D', 10, 7, [[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],[9,2],[9,3],[8,3],[7,3],[6,3],[5,3],[4,3],[3,3],[2,3],[1,3],[0,3],[0,4],[0,5],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5]]);
    maps[10] = make('lvl-10', 'Checkpoint-Festung',  'G', 10, 7, [[0,2],[1,2],[2,2],[2,1],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4],[5,5],[4,5],[3,5],[2,5],[6,5],[7,5],[8,5],[8,4],[8,3],[9,3]], [], [[3,3],[7,2]]);
    maps[11] = make('lvl-11', 'Läufer-Allee',        'D', 10, 7, [[0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,6],[7,6],[8,6],[9,6],[9,5],[8,5],[7,5],[6,5],[5,5],[4,5],[3,5],[2,5],[1,5],[0,5],[0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4]]);
    maps[12] = make('lvl-12', 'Ring der Wachsamkeit','F', 10, 7, [[0,3],[1,3],[2,3],[2,2],[3,1],[4,1],[5,1],[6,2],[6,3],[6,4],[5,5],[4,5],[3,5],[2,4],[2,3],[7,3],[8,3],[9,3]], [], [[4,3]]);
    maps[13] = make('lvl-13', 'Zwei-Fronten-Krieg',  'E', 10, 7, [[0,2],[1,2],[2,2],[3,1],[4,1],[5,1],[6,1],[7,2],[8,2],[9,2]], [[0,4],[1,4],[2,4],[3,5],[4,5],[5,5],[6,5],[7,4],[8,4],[9,4]]);
    maps[14] = make('lvl-14', 'Doppel-Engpass',      'C', 10, 7, [[0,1],[1,1],[1,2],[1,3],[1,4],[1,5],[2,5],[3,5],[4,5],[4,4],[4,3],[4,2],[4,1],[5,1],[6,1],[7,1],[7,2],[7,3],[7,4],[7,5],[8,5],[9,5]], [], [[3,2],[3,3],[6,3],[6,4]]);
    maps[15] = make('lvl-15', 'Wirbelsturm-Schleife','F', 10, 7, [[0,5],[1,5],[2,5],[3,5],[3,4],[3,3],[4,2],[5,2],[6,3],[6,4],[5,5],[4,5],[3,5],[7,5],[8,5],[8,4],[8,3],[8,2],[8,1],[9,1]], [], [[5,3],[1,2]]);
    maps[16] = make('lvl-16', 'Zitadelle der Bauern','G', 10, 7, [[0,1],[1,1],[2,1],[2,2],[2,3],[2,4],[2,5],[3,5],[4,5],[5,5],[6,5],[6,4],[6,3],[6,2],[6,1],[7,1],[8,1],[8,2],[8,3],[8,4],[8,5],[9,5]], [], [[4,2],[4,3],[1,3]]);
    maps[17] = make('lvl-17', 'Königs-Residenz',     'G', 10, 7, [[0,3],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[8,2],[8,3],[8,4],[8,5],[7,5],[6,5],[5,5],[4,5],[3,5],[2,5],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[7,3],[6,3],[5,3],[4,3],[3,3],[9,3]], [], [[4,2],[6,2]]);
    maps[18] = make('lvl-18', 'Schatten-Serpentine', 'B', 10, 7, [[0,1],[1,1],[1,2],[1,3],[1,4],[1,5],[2,5],[3,5],[3,4],[3,3],[3,2],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4],[5,5],[6,5],[7,5],[7,4],[7,3],[7,2],[7,1],[8,1],[9,1],[9,2],[9,3],[9,4],[9,5]]);
    maps[19] = make('lvl-19', 'Letzter Wall',        'C', 10, 7, [[0,4],[1,4],[2,4],[2,3],[2,2],[3,2],[4,2],[5,2],[5,3],[5,4],[5,5],[6,5],[7,5],[7,4],[7,3],[7,2],[7,1],[8,1],[9,1]], [], [[4,4],[3,4],[6,2],[8,3]]);
    maps[20] = make('lvl-20', 'Thronsaal-Arena',     'H', 10, 7, [[0,3],[1,3],[2,3],[2,2],[3,1],[4,1],[5,1],[6,1],[7,2],[7,3],[7,4],[6,5],[5,5],[4,5],[3,5],[2,4],[2,3],[8,3],[9,3]], [], [[4,3],[5,3]]);
    return maps;
  }

  // Erstellt 120 eindeutige Level (6 Welten x 20 Level) unter vollständigem Erhalt der 20 MAIN-Level
  function buildAllWorldMaps() {
    const base = buildDefaultStoryMaps();
    const all = {};
    WORLD_ORDER.forEach((worldId, wIdx) => {
      const k = KINGDOMS[worldId];
      for (let lvl = 1; lvl <= 20; lvl++) {
        const lid = getLevelId(worldId, lvl);
        if (worldId === 'main') {
          all[lid] = {
            ...JSON.parse(JSON.stringify(base[lvl])),
            id: lid, worldId, levelNum: lvl, hpScale: 1.0, spdScale: 1.0
          };
        } else {
          // Versetzte Kartenauswahl & leichte Spiegelung für eigenständige Layouts je Welt
          const tplIdx = ((lvl - 1 + wIdx * 3) % 20) + 1;
          const tpl = base[tplIdx];
          const mirrorY = wIdx % 2 === 1;
          const mapPt = ([c, r]) => [c, mirrorY ? (tpl.rows - 1 - r) : r];
          const path = (tpl.path || []).map(mapPt);
          const path2 = (tpl.path2 || []).map(mapPt);
          const obstacles = (tpl.obstacles || []).map(mapPt);
          all[lid] = {
            id: lid,
            worldId,
            levelNum: lvl,
            name: `${k.name} ${lvl} (${tpl.name})`,
            type: tpl.type,
            cols: tpl.cols,
            rows: tpl.rows,
            path,
            path2,
            obstacles,
            hpScale: +(k.hpScale + (lvl - 1) * 0.035).toFixed(2),
            spdScale: +(k.spdScale + (lvl - 1) * 0.008).toFixed(2)
          };
        }
      }
    });
    return all;
  }

  function defaultWorldProgress() {
    return { completedLevels: [], levelStars: {}, unlockedLevel: 1 };
  }

  function defaultSave() {
    const wp = {};
    WORLD_ORDER.forEach(w => { wp[w] = defaultWorldProgress(); });
    return {
      completedLevels: [],
      levelStars: {},
      unlockedLevel: 1,
      worldProgress: wp,
      unlockedUnits: ['pawn'],
      seenDialogs: [],
      endlessUnlocked: false,
      lastWorld: 'main',
      lastLevel: null,
      theme: 'dark',
      defenderColor: 'white',
      audio: { musicOn: true, sfxOn: true, musicVol: 0.25, sfxVol: 0.5 },
      stats: { completedStory: 0, highestLevel: 1, enemiesDefeated: 0, wavesPlayed: 0, playSeconds: 0, endlessBest: 0, unitsPlaced: 0 }
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const def = defaultSave();
      const merged = {
        ...def,
        ...parsed,
        levelStars: { ...(parsed.levelStars || {}) },
        audio: { ...def.audio, ...(parsed.audio || {}) },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        worldProgress: {}
      };
      // Abwärtskompatible Migration: alte MAIN-Daten bleiben vollständig erhalten
      const rawWp = parsed.worldProgress || {};
      WORLD_ORDER.forEach(w => {
        const entry = rawWp[w] || {};
        merged.worldProgress[w] = {
          completedLevels: Array.isArray(entry.completedLevels) ? [...entry.completedLevels] : [],
          levelStars: { ...(entry.levelStars || {}) },
          unlockedLevel: Math.max(1, Number(entry.unlockedLevel) || 1)
        };
      });
      if (merged.worldProgress.main.completedLevels.length === 0 && Array.isArray(parsed.completedLevels) && parsed.completedLevels.length > 0) {
        merged.worldProgress.main.completedLevels = [...parsed.completedLevels];
      }
      if (Object.keys(merged.worldProgress.main.levelStars).length === 0 && parsed.levelStars) {
        merged.worldProgress.main.levelStars = { ...parsed.levelStars };
      }
      if (parsed.unlockedLevel && parsed.unlockedLevel > merged.worldProgress.main.unlockedLevel) {
        merged.worldProgress.main.unlockedLevel = parsed.unlockedLevel;
      }
      return merged;
    } catch { return defaultSave(); }
  }

  function loadDevMaps() {
    const defaults = buildDefaultStoryMaps();
    try {
      const raw = localStorage.getItem(DEV_MAPS_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...(JSON.parse(raw) || {}) };
    } catch { return defaults; }
  }

  let save = loadSave();
  let mapsStore = loadDevMaps();
  let worldMapsStore = buildAllWorldMaps();
  let currentWorldId = (save.lastWorld && KINGDOMS[save.lastWorld]) ? save.lastWorld : 'main';

  function getWorldProgress(worldId) {
    if (!save.worldProgress) save.worldProgress = {};
    if (!save.worldProgress[worldId]) save.worldProgress[worldId] = defaultWorldProgress();
    return save.worldProgress[worldId];
  }
  function getTotalCompletedAllWorlds() {
    return WORLD_ORDER.reduce((sum, w) => sum + getWorldProgress(w).completedLevels.length, 0);
  }
  function getTotalStarsAllWorlds() {
    return WORLD_ORDER.reduce((sum, w) => sum + Object.values(getWorldProgress(w).levelStars || {}).reduce((a, b) => a + (b || 0), 0), 0);
  }

  function persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch {} }
  function safeOn(id, ev, fn) { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); return el; }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', save.theme);
    document.getElementById('btn-theme-dark')?.classList.toggle('btn-primary', save.theme === 'dark');
    document.getElementById('btn-theme-white')?.classList.toggle('btn-primary', save.theme === 'white');
    document.getElementById('btn-faction-white')?.classList.toggle('btn-primary', save.defenderColor === 'white');
    document.getElementById('btn-faction-black')?.classList.toggle('btn-primary', save.defenderColor === 'black');
    const mBtn = document.getElementById('btn-toggle-music');
    const sBtn = document.getElementById('btn-toggle-sfx');
    if (mBtn) mBtn.textContent = save.audio.musicOn ? 'An' : 'Aus';
    if (sBtn) sBtn.textContent = save.audio.sfxOn ? 'An' : 'Aus';
  }

  let prevScreen = 'menu';
  let activeScreen = 'menu';
  function showScreen(name) {
    if (activeScreen !== name) prevScreen = activeScreen;
    activeScreen = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(`screen-${name}`)?.classList.add('active');
    if (name === 'menu') updateMenuButtons();
    if (name === 'map') renderWorldMap();
    if (name === 'stats') renderStats();
  }

  function updateMenuButtons() {
    const btnEndless = document.getElementById('btn-menu-endless');
    if (btnEndless) {
      btnEndless.disabled = !save.endlessUnlocked;
      btnEndless.textContent = save.endlessUnlocked ? 'Endlos-Modus' : 'Endlos-Modus (Level 20 abschließen)';
    }
    const btnCont = document.getElementById('btn-menu-continue');
    if (btnCont) btnCont.disabled = !save.lastLevel;
  }

  function totalStarsEarned() {
    return getTotalStarsAllWorlds();
  }

  function renderWorldTabs() {
    const box = document.getElementById('world-tabs');
    if (!box) return;
    box.innerHTML = '';
    WORLD_ORDER.forEach(wId => {
      const k = KINGDOMS[wId];
      const wp = getWorldProgress(wId);
      const btn = document.createElement('button');
      btn.className = 'world-tab' + (currentWorldId === wId ? ' active' : '');
      btn.innerHTML = `
        <span class="kingdom-pill" style="background:${k.badgeBg};color:${k.badgeColor};">${k.name}</span>
        <span class="world-tab-progress">${wp.completedLevels.length}/20</span>
      `;
      btn.addEventListener('click', () => {
        currentWorldId = wId;
        playTone(460, 0.05);
        renderWorldMap();
      });
      box.appendChild(btn);
    });
  }

  function renderWorldMap() {
    renderWorldTabs();
    const grid = document.getElementById('level-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const k = KINGDOMS[currentWorldId] || KINGDOMS.main;
    const wp = getWorldProgress(currentWorldId);
    const wStars = Object.values(wp.levelStars || {}).reduce((a, b) => a + (b || 0), 0);

    document.getElementById('map-world-title').textContent = `${k.name}: ${k.subtitle}`;
    document.getElementById('map-world-subtitle').textContent = k.subtitle;
    document.getElementById('map-progress-pill').textContent = `${wp.completedLevels.length} / 20`;
    document.getElementById('map-stars-pill').textContent = `★ ${wStars} / 60`;
    const totPill = document.getElementById('map-total-pill');
    if (totPill) totPill.textContent = `Gesamt: ${getTotalCompletedAllWorlds()} / 120`;

    for (let lvl = 1; lvl <= 20; lvl++) {
      const lid = getLevelId(currentWorldId, lvl);
      const done = wp.completedLevels.includes(lvl);
      const unlocked = lvl <= wp.unlockedLevel;
      const cp = CHECKPOINTS.has(lvl);
      const stars = wp.levelStars[lvl] || 0;
      const mapObj = currentWorldId === 'main'
        ? (mapsStore[lvl] || worldMapsStore[lid])
        : (worldMapsStore[lid] || buildDefaultStoryMaps()[lvl]);
      const btn = document.createElement('button');
      btn.className = 'level-node' + (done ? ' completed' : '') + (!unlocked ? ' locked' : '') + (cp ? ' checkpoint' : '');
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span class="level-badge">${!unlocked ? 'Gesperrt' : done ? 'Abgeschlossen' : 'Freigeschaltet'}</span>
        <span class="kingdom-pill" style="background:${k.badgeBg};color:${k.badgeColor};">${k.name} • ${lid}</span>
        <strong style="font-size:16px;">Level ${lvl}</strong>
        <span style="font-size:12px;color:var(--text-muted);">Typ ${mapObj.type} • ${mapObj.name}</span>
        <span class="stars-row">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
      `;
      btn.addEventListener('click', () => startGame('story', lvl, currentWorldId));
      grid.appendChild(btn);
    }
  }

  function renderStats() {
    const s = save.stats;
    const mins = Math.floor(s.playSeconds / 60);
    const secs = Math.floor(s.playSeconds % 60);
    const items = [
      ['Abgeschlossene Level', `${save.completedLevels.length} / 20`],
      ['Gesammelte Sterne', `${totalStarsEarned()} / 60`],
      ['Höchstes Level', s.highestLevel],
      ['Besiegte Gegner', s.enemiesDefeated],
      ['Gespielte Wellen', s.wavesPlayed],
      ['Gesamtspielzeit', `${mins}m ${secs}s`],
      ['Endless-Bestleistung', `Welle ${s.endlessBest}`],
      ['Eingesetzte Figuren', s.unitsPlaced]
    ];
    document.getElementById('stats-grid').innerHTML = items.map(([lbl, val]) => `
      <div class="stat-box"><div class="stat-lbl">${lbl}</div><div class="stat-val">${val}</div></div>
    `).join('');
  }

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  let mode = 'story', currentLevel = 1, activeMap = buildDefaultStoryMaps()[1];
  let waveIndex = 0, totalWaves = 4, gold = 120, lives = 20, phase = 'prep';
  let units = [], enemies = [], projectiles = [], effects = [], spawnQueue = [], spawnTimer = 0;
  let selectedShopType = null, selectedUnit = null, movingUnit = null, lastTs = 0;
  let usedUpgradesInRun = false;

  // PATCH 3: Temporäre Developer-Cheat-Zustände (werden niemals gespeichert)
  const devCheats = {
    open: false,
    infGold: false,
    infLives: false,
    speed: 1,
    paused: false,
    freePlace: false,
    freeUpgrade: false,
    unitDmgMul: 1,
    unitRangeAdd: 0,
    enemyHpMul: 1,
    enemySpdMul: 1,
    isTestRun: false
  };
  function hasActiveDevCheats() {
    return devCheats.open || devCheats.infGold || devCheats.infLives || devCheats.speed !== 1 ||
      devCheats.paused || devCheats.freePlace || devCheats.freeUpgrade ||
      devCheats.unitDmgMul !== 1 || devCheats.unitRangeAdd !== 0 ||
      devCheats.enemyHpMul !== 1 || devCheats.enemySpdMul !== 1 || devCheats.isTestRun;
  }
  function updateDevCheatBadge() {
    document.getElementById('dev-cheat-badge')?.classList.toggle('active', hasActiveDevCheats());
  }

  // Audio (SFX)
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }
  function playTone(freq, dur = 0.08, type = 'sine', volMul = 1) {
    if (!save.audio || !save.audio.sfxOn) return;
    ensureAudio();
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime((save.audio.sfxVol ?? 0.5) * 0.14 * volMul, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  function getPathTileSet(m) {
    const set = new Set();
    (m.path || []).forEach(([c, r]) => set.add(`${c},${r}`));
    (m.path2 || []).forEach(([c, r]) => set.add(`${c},${r}`));
    return set;
  }
  function getObstacleSet(m) { return new Set((m.obstacles || []).map(([c, r]) => `${c},${r}`)); }
  function getTileSizeForCanvas(m, targetCanvas) { return Math.min(targetCanvas.width / (m.cols || 10), targetCanvas.height / (m.rows || 7)); }

  function generateWave(lvl, wIdx) {
    const wNum = wIdx + 1, list = [];
    const kHp = activeMap?.hpScale || 1;
    const kSpd = activeMap?.spdScale || 1;
    if (wNum === 1) {
      const count = lvl <= 3 ? 4 + lvl : Math.min(9, 5 + Math.floor(lvl / 4));
      for (let i = 0; i < count; i++) list.push({ type:'pawn', hpMul: kHp, spdMul: 0.9 * kSpd, delay:1.1, lane:1 });
      return list;
    }
    const count = 5 + Math.floor(lvl * 0.6) + wIdx * 2;
    for (let i = 0; i < count; i++) {
      let type = 'pawn';
      if (lvl >= 3 && i % 4 === 2) type = 'rook';
      if (lvl >= 6 && i % 5 === 3) type = 'knight';
      if (lvl >= 9 && i % 6 === 4) type = 'bishop';
      if (lvl >= 13 && i % 8 === 7) type = 'queen';
      list.push({ type, hpMul: (1 + wIdx * 0.12) * kHp, spdMul: (1 + wIdx * 0.03) * kSpd, delay: 0.85, lane: 1 });
    }
    return list;
  }

  function startGame(newMode, lvl, worldId = currentWorldId) {
    mode = newMode;
    currentWorldId = KINGDOMS[worldId] ? worldId : 'main';
    currentLevel = lvl;
    const lid = getLevelId(currentWorldId, lvl);
    const chosenMap = currentWorldId === 'main'
      ? (mapsStore[lvl] || worldMapsStore[lid] || buildDefaultStoryMaps()[1])
      : (worldMapsStore[lid] || buildDefaultStoryMaps()[1]);
    activeMap = JSON.parse(JSON.stringify(chosenMap));
    const k = KINGDOMS[currentWorldId] || KINGDOMS.main;
    waveIndex = 0;
    totalWaves = mode === 'endless' ? 999 : (lvl <= 3 ? 3 : Math.min(7, 3 + Math.floor(lvl / 4)));
    gold = mode === 'endless' ? 220 : (lvl <= 4 ? 120 + lvl * 12 : 185 + lvl * 14) + (k.goldBonus || 0);
    lives = 20; phase = 'prep';
    units = []; enemies = []; projectiles = []; effects = []; spawnQueue = [];
    selectedShopType = null; selectedUnit = null; movingUnit = null;
    usedUpgradesInRun = false;
    if (mode === 'story') {
      save.lastWorld = currentWorldId;
      save.lastLevel = lvl;
      if (lvl > save.stats.highestLevel) save.stats.highestLevel = lvl;
      if (UNLOCK_LEVELS[lvl] && !save.unlockedUnits.includes(UNLOCK_LEVELS[lvl])) {
        save.unlockedUnits.push(UNLOCK_LEVELS[lvl]);
      }
      persist();
    }
    showScreen('game');
    renderChallenges();
    renderShop();
    updateHUD();
    updateInspector();
  }

  function renderChallenges() {
    const bar = document.getElementById('challenge-bar');
    if (!bar) return;
    const c1 = lives === 20;
    const c2 = !usedUpgradesInRun;
    const c3 = units.length <= 3;
    bar.innerHTML = `
      <strong style="font-size:12px;color:var(--text-muted);">Herausforderungen:</strong>
      <span class="challenge-chip ${c1 ? 'met' : ''}">Kein Leben verloren</span>
      <span class="challenge-chip ${c2 ? 'met' : ''}">Ohne Upgrades</span>
      <span class="challenge-chip ${c3 ? 'met' : ''}">Max. 3 Figuren</span>
    `;
  }

  function renderShop() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const sym = SYMBOLS[save.defenderColor];
    Object.entries(UNIT_DEFS).forEach(([key, def]) => {
      if (mode === 'story' && !save.unlockedUnits.includes(key)) return;
      const btn = document.createElement('button');
      btn.className = 'shop-item' + (selectedShopType === key ? ' selected' : '');
      btn.disabled = phase !== 'prep';
      btn.innerHTML = `<span class="shop-icon">${sym[key]}</span><span class="shop-name">${def.name}</span><span class="shop-cost">${def.cost} Gold</span>`;
      btn.addEventListener('click', () => {
        if (phase !== 'prep') return;
        playTone(520, 0.05);
        movingUnit = null;
        selectedUnit = null;
        selectedShopType = selectedShopType === key ? null : key;
        renderShop();
        updateInspector();
      });
      grid.appendChild(btn);
    });
  }

  function updateHUD() {
    const k = KINGDOMS[currentWorldId] || KINGDOMS.main;
    document.getElementById('hud-level').textContent = mode === 'endless' ? 'Endlos' : (currentWorldId === 'main' ? `Level ${currentLevel}` : `${k.name} • Level ${currentLevel}`);
    document.getElementById('hud-wave').textContent = mode === 'endless' ? `Welle ${waveIndex + 1}` : `Welle ${waveIndex + 1} / ${totalWaves}`;
    document.getElementById('hud-gold').textContent = Math.floor(gold);
    document.getElementById('hud-lives').textContent = Math.max(0, lives);
    document.getElementById('hud-phase').textContent = phase === 'prep' ? 'Vorbereitung' : 'Welle läuft';
    document.getElementById('btn-start-wave').disabled = phase !== 'prep';
  }

  function getKingBuff(u) {
    let mult = 1;
    for (const other of units) {
      if (other.type === 'king' && other !== u) {
        const d = Math.hypot(other.c - u.c, other.r - u.r);
        if (d <= UNIT_DEFS.king.range + (other.level - 1) * 0.25) {
          mult = Math.max(mult, 1.35 + (other.level - 1) * 0.15);
        }
      }
    }
    return mult;
  }

  function getUnitStats(u) {
    const def = UNIT_DEFS[u.type];
    const buff = getKingBuff(u);
    const dmg = Math.round(def.dmg * (1 + (u.level - 1) * 0.55) * buff * (devCheats.unitDmgMul || 1));
    const range = +(def.range + (u.level - 1) * 0.28 + (devCheats.unitRangeAdd || 0)).toFixed(2);
    const rate = +(def.rate * (1 + (u.level - 1) * 0.15) * (buff > 1 ? 1.15 : 1)).toFixed(2);
    const upgradeCost = (devCheats.freeUpgrade || devCheats.infGold) ? 0 : Math.round(def.cost * (0.85 * u.level));
    const sellValue = Math.round(def.cost * 0.7 * u.level);
    return { dmg, range, rate, upgradeCost, sellValue };
  }

  function updateInspector() {
    const panel = document.getElementById('inspector-panel');
    if (!panel) return;
    if (!selectedUnit) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    const def = UNIT_DEFS[selectedUnit.type];
    const st = getUnitStats(selectedUnit);
    document.getElementById('insp-title').textContent = `${def.name} (Stufe ${selectedUnit.level})`;
    document.getElementById('insp-level').textContent = `${selectedUnit.level} / 3`;
    document.getElementById('insp-dmg').textContent = selectedUnit.type === 'king' ? 'Buff-Aura' : st.dmg;
    document.getElementById('insp-range').textContent = st.range;
    document.getElementById('insp-rate').textContent = selectedUnit.type === 'king' ? '-' : st.rate + '/s';

    const btnUp = document.getElementById('btn-insp-upgrade');
    btnUp.textContent = selectedUnit.level >= 3 ? 'Max' : `Upgrade (${st.upgradeCost})`;
    btnUp.disabled = phase !== 'prep' || selectedUnit.level >= 3 || gold < st.upgradeCost;
    document.getElementById('btn-insp-move').disabled = phase !== 'prep';
    document.getElementById('btn-insp-sell').disabled = phase !== 'prep';
    document.getElementById('btn-insp-sell').textContent = `Verkaufen (+${st.sellValue})`;
  }

  function getGameCanvasTile(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    const tile = getTileSizeForCanvas(activeMap, canvas);
    const c = Math.floor(x / tile);
    const r = Math.floor(y / tile);
    if (c < 0 || c >= (activeMap.cols || 10) || r < 0 || r >= (activeMap.rows || 7)) return null;
    return { c, r };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const pos = getGameCanvasTile(e);
    if (!pos) return;
    const blocked = getPathTileSet(activeMap);
    const obs = getObstacleSet(activeMap);
    const key = `${pos.c},${pos.r}`;
    const existing = units.find(u => u.c === pos.c && u.r === pos.r);

    if (movingUnit && phase === 'prep') {
      if (!blocked.has(key) && !obs.has(key) && !existing) {
        movingUnit.c = pos.c;
        movingUnit.r = pos.r;
        playTone(420, 0.07);
        movingUnit = null;
        showToast('Figur versetzt.');
      } else {
        showToast('Ungültiges Feld.');
      }
      return;
    }

    if (selectedShopType && phase === 'prep') {
      if (blocked.has(key) || obs.has(key) || existing) {
        showToast('Hier kann keine Figur platziert werden.');
        return;
      }
      const def = UNIT_DEFS[selectedShopType];
      const cost = (devCheats.freePlace || devCheats.infGold) ? 0 : def.cost;
      if (gold < cost) {
        showToast('Nicht genug Gold!');
        return;
      }
      gold -= cost;
      const u = { type: selectedShopType, c: pos.c, r: pos.r, level: 1, cd: 0 };
      units.push(u);
      if (!devCheats.isTestRun && !hasActiveDevCheats()) {
        save.stats.unitsPlaced++;
        persist();
      }
      playTone(580, 0.08, 'triangle');
      selectedUnit = u;
      renderChallenges();
      updateHUD();
      updateInspector();
      return;
    }

    selectedUnit = existing || null;
    if (selectedUnit) playTone(440, 0.04);
    updateInspector();
  });

  function startWave() {
    if (phase !== 'prep') return;
    phase = 'wave';
    selectedShopType = null;
    movingUnit = null;
    spawnQueue = generateWave(currentLevel, waveIndex);
    spawnTimer = 0.2;
    save.stats.wavesPlayed++;
    persist();
    playTone(300, 0.12, 'square');
    renderShop();
    updateHUD();
    updateInspector();
  }

  function showResult(win, stars = 0) {
    const title = document.getElementById('res-title');
    const desc = document.getElementById('res-desc');
    const starsEl = document.getElementById('res-stars');
    const btnNext = document.getElementById('btn-res-next');

    if (win) {
      title.textContent = currentLevel === 20 ? 'Kampagne abgeschlossen!' : `Level ${currentLevel} geschafft!`;
      desc.textContent = currentLevel === 20
        ? 'Du hast den gegnerischen König besiegt und den Endlos-Modus freigeschaltet!'
        : 'Stark gespielt. Das nächste Level ist jetzt freigeschaltet.';
      starsEl.textContent = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`;
      btnNext.style.display = currentLevel < 20 && mode === 'story' ? 'block' : 'none';
    } else {
      title.textContent = 'Niederlage';
      desc.textContent = 'Die gegnerischen Figuren haben deine Verteidigung durchbrochen.';
      starsEl.textContent = '';
      btnNext.style.display = 'none';
    }
    document.getElementById('modal-result').classList.add('active');
  }

  function step(dt) {
    if (devCheats.paused) return;
    if (devCheats.infGold && gold < 99999) gold = 99999;
    if (devCheats.infLives && lives < 99) lives = 99;
    const protectSave = devCheats.isTestRun || hasActiveDevCheats();
    if (activeScreen === 'game' && phase === 'wave' && !protectSave) {
      save.stats.playSeconds += dt;
    }
    const tile = getTileSizeForCanvas(activeMap, canvas);

    if (phase === 'wave') {
      // Spawning
      if (spawnQueue.length > 0) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const item = spawnQueue.shift();
          const def = ENEMY_DEFS[item.type] || ENEMY_DEFS.pawn;
          const route = (item.lane === 2 && activeMap.path2 && activeMap.path2.length > 1) ? activeMap.path2 : activeMap.path;
          enemies.push({
            type: item.type,
            hp: def.hp * (item.hpMul || 1) * (devCheats.enemyHpMul || 1),
            maxHp: def.hp * (item.hpMul || 1) * (devCheats.enemyHpMul || 1),
            speed: def.speed * (item.spdMul || 1) * (devCheats.enemySpdMul || 1),
            reward: def.reward,
            dmg: def.dmg,
            route,
            pathIdx: 0,
            x: route[0][0] * tile + tile / 2,
            y: route[0][1] * tile + tile / 2
          });
          spawnTimer = item.delay || 0.85;
        }
      }

      // Gegnerbewegung
      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        const next = en.route[en.pathIdx + 1];
        if (!next) {
          if (!devCheats.infLives) lives -= en.dmg;
          enemies.splice(i, 1);
          playTone(150, 0.15, 'sawtooth');
          renderChallenges();
          updateHUD();
          if (lives <= 0) {
            phase = 'over';
            showResult(false);
            return;
          }
          continue;
        }
        const tx = next[0] * tile + tile / 2;
        const ty = next[1] * tile + tile / 2;
        const dx = tx - en.x, dy = ty - en.y;
        const dist = Math.hypot(dx, dy);
        const move = en.speed * tile * dt;
        if (dist <= move) {
          en.x = tx; en.y = ty; en.pathIdx++;
        } else {
          en.x += (dx / dist) * move;
          en.y += (dy / dist) * move;
        }
      }

      // Figurenangriffe
      for (const u of units) {
        if (u.type === 'king') continue;
        u.cd -= dt;
        if (u.cd > 0) continue;
        const st = getUnitStats(u);
        const ux = u.c * tile + tile / 2;
        const uy = u.r * tile + tile / 2;
        const inRange = enemies.filter(en => Math.hypot(en.x - ux, en.y - uy) <= st.range * tile);
        if (inRange.length === 0) continue;

        inRange.sort((a, b) => b.pathIdx - a.pathIdx);
        u.cd = 1 / st.rate;

        if (u.type === 'knight') {
          for (const target of inRange) {
            target.hp -= st.dmg;
            effects.push({ x: target.x, y: target.y, r: 8, maxR: tile * 0.55, color: '#a78bfa', life: 0.25 });
          }
          playTone(360, 0.06, 'triangle');
        } else {
          const targets = u.type === 'queen' ? inRange.slice(0, 3) : [inRange[0]];
          for (const t of targets) {
            projectiles.push({ x: ux, y: uy, target: t, dmg: st.dmg, color: UNIT_DEFS[u.type].color, speed: tile * 6.5 });
          }
          playTone(620, 0.04, 'sine', 0.5);
        }
      }

      // Projektile
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        if (!enemies.includes(p.target)) { projectiles.splice(i, 1); continue; }
        const dx = p.target.x - p.x, dy = p.target.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= p.speed * dt + 6) {
          p.target.hp -= p.dmg;
          effects.push({ x: p.target.x, y: p.target.y, r: 4, maxR: tile * 0.24, color: p.color, life: 0.16 });
          projectiles.splice(i, 1);
        } else {
          p.x += (dx / d) * p.speed * dt;
          p.y += (dy / d) * p.speed * dt;
        }
      }

      // Besiegte Gegner & Gold
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].hp <= 0) {
          gold += enemies[i].reward;
          if (!protectSave) save.stats.enemiesDefeated++;
          enemies.splice(i, 1);
          updateHUD();
        }
      }

      // Wellenabschluss & Siegbedingung
      if (spawnQueue.length === 0 && enemies.length === 0) {
        if (mode === 'endless') {
          if (!protectSave && waveIndex + 1 > save.stats.endlessBest) save.stats.endlessBest = waveIndex + 1;
          waveIndex++;
          gold += 40 + waveIndex * 5;
          phase = 'prep';
          if (!protectSave) persist();
          showToast(`Welle ${waveIndex} abgeschlossen!`);
          renderShop(); updateHUD(); updateInspector();
        } else {
          if (waveIndex + 1 >= totalWaves) {
            phase = 'over';
            let earnedStars = 1;
            if (lives >= 20) earnedStars++;
            if (!usedUpgradesInRun) earnedStars++;
            if (!protectSave) {
              const wp = getWorldProgress(currentWorldId);
              const prevStars = wp.levelStars[currentLevel] || 0;
              if (earnedStars > prevStars) wp.levelStars[currentLevel] = earnedStars;
              if (!wp.completedLevels.includes(currentLevel)) {
                wp.completedLevels.push(currentLevel);
              }
              if (currentLevel >= wp.unlockedLevel && currentLevel < 20) wp.unlockedLevel = currentLevel + 1;
              if (currentWorldId === 'main') {
                save.completedLevels = [...wp.completedLevels];
                save.levelStars = { ...wp.levelStars };
                save.unlockedLevel = wp.unlockedLevel;
                if (currentLevel === 20) save.endlessUnlocked = true;
              }
              save.stats.completedStory = getTotalCompletedAllWorlds();
              persist();
            } else {
              showToast('Dev-Testlauf: Spielstand nicht verändert');
            }
            showResult(true, earnedStars);
          } else {
            waveIndex++;
            gold += 30 + currentLevel * 3;
            phase = 'prep';
            if (!protectSave) persist();
            showToast(`Welle ${waveIndex} abgeschlossen!`);
            renderShop(); updateHUD(); updateInspector();
          }
        }
      }
    }

    // Treffer- & Flächeneffekte
    for (let i = effects.length - 1; i >= 0; i--) {
      effects[i].life -= dt;
      effects[i].r += (effects[i].maxR - effects[i].r) * 0.25;
      if (effects[i].life <= 0) effects.splice(i, 1);
    }
  }

  function draw() {
    const cols = activeMap.cols || 10, rows = activeMap.rows || 7;
    const tile = getTileSizeForCanvas(activeMap, canvas);
    const pathSet = getPathTileSet(activeMap), obsSet = getObstacleSet(activeMap);
    const kTheme = KINGDOMS[currentWorldId] || KINGDOMS.main;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const key = `${c},${r}`, light = (r + c) % 2 === 0;
        if (pathSet.has(key)) ctx.fillStyle = light ? kTheme.board.pathLight : kTheme.board.pathDark;
        else if (obsSet.has(key)) ctx.fillStyle = light ? kTheme.board.obsLight : kTheme.board.obsDark;
        else ctx.fillStyle = light ? kTheme.board.light : kTheme.board.dark;
        ctx.fillRect(c * tile, r * tile, tile, tile);
        if (kTheme.board.accent && (r + c) % 3 === 0) {
          ctx.fillStyle = kTheme.board.accent;
          ctx.fillRect(c * tile, r * tile, tile, tile);
        }
        if (obsSet.has(key)) {
          ctx.fillStyle = 'rgba(15,23,42,0.55)';
          ctx.fillRect(c * tile + tile * 0.2, r * tile + tile * 0.2, tile * 0.6, tile * 0.6);
        }
      }
    }

    // Pfadlinien
    const drawRoute = (pts, dash) => {
      if (!pts || pts.length < 2) return;
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 3;
      ctx.setLineDash(dash ? [5, 7] : [8, 8]);
      ctx.beginPath();
      pts.forEach(([c, r], i) => {
        const x = c * tile + tile / 2, y = r * tile + tile / 2;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    };
    drawRoute(activeMap.path, false);
    drawRoute(activeMap.path2, true);

    // Reichweiten-Kreis der ausgewählten Figur
    if (selectedUnit) {
      const st = getUnitStats(selectedUnit);
      ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(selectedUnit.c * tile + tile / 2, selectedUnit.r * tile + tile / 2, st.range * tile, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Verteidiger
    const defSym = SYMBOLS[save.defenderColor];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const u of units) {
      const x = u.c * tile + tile / 2, y = u.r * tile + tile / 2;
      ctx.fillStyle = save.defenderColor === 'white' ? '#1e293b' : '#f8fafc';
      ctx.beginPath(); ctx.arc(x, y, tile * 0.31, 0, Math.PI * 2); ctx.fill();
      ctx.font = `${Math.round(tile * 0.45)}px serif`;
      ctx.fillStyle = save.defenderColor === 'white' ? '#ffffff' : '#0f172a';
      ctx.fillText(defSym[u.type], x, y + 2);
      if (u.level > 1) {
        ctx.font = 'bold 11px sans-serif';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('★'.repeat(u.level - 1), x, y + tile * 0.38);
      }
    }

    // Gegner inkl. Lebensbalken
    const atkColor = save.defenderColor === 'white' ? 'black' : 'white';
    const atkSym = SYMBOLS[atkColor];
    for (const en of enemies) {
      const skin = kTheme.skins ? kTheme.skins[en.type] : null;
      if (skin && skin.aura) {
        ctx.fillStyle = skin.aura;
        ctx.beginPath(); ctx.arc(en.x, en.y, tile * (en.type === 'king' ? 0.38 : 0.28), 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = `${Math.round(tile * (en.type === 'king' ? 0.6 : 0.43))}px serif`;
      ctx.fillStyle = (skin && skin.color) ? skin.color : (atkColor === 'black' ? '#0f172a' : '#f8fafc');
      ctx.fillText((skin && skin.glyph) ? skin.glyph : (atkSym[en.type] || '♟'), en.x, en.y + 2);

      const bw = tile * 0.54, bh = 5;
      const pct = Math.max(0, en.hp / en.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(en.x - bw / 2, en.y - tile * 0.37, bw, bh);
      ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(en.x - bw / 2, en.y - tile * 0.37, bw * pct, bh);
    }

    // Projektile
    for (const p of projectiles) {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Effekte
    for (const ef of effects) {
      ctx.strokeStyle = ef.color;
      ctx.globalAlpha = Math.max(0, ef.life * 4);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (activeScreen === 'game') {
      const steps = Math.max(1, devCheats.speed || 1);
      for (let i = 0; i < steps; i++) step(dt);
      draw();
    }
    requestAnimationFrame(loop);
  }

  safeOn('btn-start-wave', 'click', startWave);
  safeOn('btn-insp-upgrade', 'click', () => {
    if (!selectedUnit || phase !== 'prep' || selectedUnit.level >= 3) return;
    const st = getUnitStats(selectedUnit);
    if (gold < st.upgradeCost) return;
    gold -= st.upgradeCost;
    selectedUnit.level++;
    usedUpgradesInRun = true;
    playTone(720, 0.1, 'triangle');
    renderChallenges();
    updateHUD(); updateInspector();
  });
  safeOn('btn-insp-move', 'click', () => {
    if (!selectedUnit || phase !== 'prep') return;
    movingUnit = selectedUnit;
    selectedShopType = null;
    showToast('Tippe auf ein freies Zielfeld.');
  });
  safeOn('btn-insp-sell', 'click', () => {
    if (!selectedUnit || phase !== 'prep') return;
    const st = getUnitStats(selectedUnit);
    gold += st.sellValue;
    units = units.filter(u => u !== selectedUnit);
    selectedUnit = null;
    playTone(260, 0.08);
    renderChallenges();
    updateHUD(); updateInspector();
  });

  safeOn('btn-res-next', 'click', () => {
    document.getElementById('modal-result').classList.remove('active');
    startGame('story', currentLevel + 1, currentWorldId);
  });
  safeOn('btn-res-retry', 'click', () => {
    document.getElementById('modal-result').classList.remove('active');
    startGame(mode, currentLevel, currentWorldId);
  });
  safeOn('btn-res-map', 'click', () => {
    document.getElementById('modal-result').classList.remove('active');
    showScreen('map');
  });

  safeOn('btn-menu-story', 'click', () => showScreen('map'));
  safeOn('btn-menu-endless', 'click', () => startGame('endless', 1, 'main'));
  safeOn('btn-menu-continue', 'click', () => { if (save.lastLevel) startGame('story', save.lastLevel, save.lastWorld || 'main'); });
  safeOn('btn-menu-stats', 'click', () => showScreen('stats'));
  safeOn('btn-menu-settings', 'click', () => showScreen('settings'));
  safeOn('btn-map-back', 'click', () => showScreen('menu'));
  safeOn('btn-stats-back', 'click', () => showScreen(prevScreen === 'game' ? 'game' : 'menu'));
  safeOn('btn-settings-back', 'click', () => showScreen(prevScreen === 'game' ? 'game' : 'menu'));
  safeOn('btn-open-dev', 'click', () => { document.getElementById('modal-dev-auth').classList.add('active'); });
  safeOn('btn-dev-cancel', 'click', () => { document.getElementById('modal-dev-auth').classList.remove('active'); });
  safeOn('btn-dev-login', 'click', () => {
    if (document.getElementById('input-dev-pass').value === DEV_CONFIG.password) {
      document.getElementById('modal-dev-auth').classList.remove('active');
      showScreen('dev');
    } else showToast('Falsches Passwort');
  });
  safeOn('btn-dev-exit', 'click', () => showScreen('menu'));
  safeOn('btn-theme-dark', 'click', () => { save.theme = 'dark'; persist(); applyTheme(); });
  safeOn('btn-theme-white', 'click', () => { save.theme = 'white'; persist(); applyTheme(); });
  safeOn('btn-faction-white', 'click', () => { save.defenderColor = 'white'; persist(); applyTheme(); renderShop(); });
  safeOn('btn-faction-black', 'click', () => { save.defenderColor = 'black'; persist(); applyTheme(); renderShop(); });
  safeOn('btn-toggle-music', 'click', () => { save.audio.musicOn = !save.audio.musicOn; persist(); applyTheme(); });
  safeOn('btn-toggle-sfx', 'click', () => { save.audio.sfxOn = !save.audio.sfxOn; persist(); applyTheme(); });
  safeOn('btn-game-pause', 'click', () => document.getElementById('modal-pause').classList.add('active'));
  safeOn('btn-pause-resume', 'click', () => document.getElementById('modal-pause').classList.remove('active'));
  safeOn('btn-pause-settings', 'click', () => { document.getElementById('modal-pause').classList.remove('active'); showScreen('settings'); });
  safeOn('btn-pause-map', 'click', () => { document.getElementById('modal-pause').classList.remove('active'); showScreen('map'); });
  safeOn('btn-pause-menu', 'click', () => { document.getElementById('modal-pause').classList.remove('active'); showScreen('menu'); });

  // =========================================================
  // PATCH 3: Developer Cheat Menu Steuerung & Listener
  // =========================================================
  function syncDevCheatUI() {
    const tog = (id, on, lbl) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('on', !!on);
      el.textContent = `${lbl}: ${on ? 'AN' : 'AUS'}`;
    };
    tog('devc-inf-gold', devCheats.infGold, 'Unendlich Gold');
    tog('devc-inf-lives', devCheats.infLives, 'Unendlich Leben');
    tog('devc-free-place', devCheats.freePlace, 'Kostenlos platzieren');
    tog('devc-free-upgrade', devCheats.freeUpgrade, 'Kostenlose Upgrades');
    const pBtn = document.getElementById('devc-pause-toggle');
    if (pBtn) {
      pBtn.classList.toggle('on', devCheats.paused);
      pBtn.textContent = `Simulation: ${devCheats.paused ? 'Pausiert' : 'Läuft'}`;
    }
    document.querySelectorAll('.devc-speed').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.spd) === devCheats.speed);
    });
    updateDevCheatBadge();
  }

  function resetDevCheats() {
    devCheats.infGold = false;
    devCheats.infLives = false;
    devCheats.speed = 1;
    devCheats.paused = false;
    devCheats.freePlace = false;
    devCheats.freeUpgrade = false;
    devCheats.unitDmgMul = 1;
    devCheats.unitRangeAdd = 0;
    devCheats.enemyHpMul = 1;
    devCheats.enemySpdMul = 1;
    devCheats.isTestRun = false;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setV('devc-dmg-mul', 1);
    setV('devc-range-add', 0);
    setV('devc-enemy-hp', 1);
    setV('devc-enemy-spd', 1);
    syncDevCheatUI();
    updateInspector();
  }

  function toggleDevCheatPanel(force) {
    devCheats.open = typeof force === 'boolean' ? force : !devCheats.open;
    document.getElementById('dev-cheat-panel')?.classList.toggle('open', devCheats.open);
    syncDevCheatUI();
  }

  (function initDevCheatWorlds() {
    const sel = document.getElementById('devc-world-sel');
    if (!sel) return;
    sel.innerHTML = WORLD_ORDER.map(w => `<option value="${w}">${KINGDOMS[w].name}</option>`).join('');
  })();

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      toggleDevCheatPanel();
    }
  });

  document.querySelectorAll('.devc-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.devctab;
      document.querySelectorAll('.devc-tab').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.devc-sec').forEach(s => s.classList.toggle('active', s.id === `devc-sec-${t}`));
    });
  });

  safeOn('devc-btn-close', 'click', () => toggleDevCheatPanel(false));
  safeOn('devc-btn-reset', 'click', () => { resetDevCheats(); showToast('Alle Dev-Cheats zurückgesetzt'); });

  // A. Ressourcen
  safeOn('devc-inf-gold', 'click', () => { devCheats.infGold = !devCheats.infGold; if (devCheats.infGold) gold = 99999; syncDevCheatUI(); updateHUD(); updateInspector(); });
  safeOn('devc-inf-lives', 'click', () => { devCheats.infLives = !devCheats.infLives; if (devCheats.infLives) lives = 99; syncDevCheatUI(); updateHUD(); });
  safeOn('devc-gold-add', 'click', () => { gold += 500; updateHUD(); updateInspector(); });
  safeOn('devc-gold-add-big', 'click', () => { gold += 5000; updateHUD(); updateInspector(); });
  safeOn('devc-lives-add', 'click', () => { lives += 10; updateHUD(); renderChallenges(); });
  safeOn('devc-lives-sub', 'click', () => { lives = Math.max(0, lives - 5); updateHUD(); renderChallenges(); });

  // B. Spielsteuerung
  document.querySelectorAll('.devc-speed').forEach(btn => {
    btn.addEventListener('click', () => { devCheats.speed = Number(btn.dataset.spd) || 1; syncDevCheatUI(); });
  });
  safeOn('devc-pause-toggle', 'click', () => { devCheats.paused = !devCheats.paused; syncDevCheatUI(); });
  safeOn('devc-wave-start', 'click', () => { if (activeScreen === 'game' && phase === 'prep') startWave(); else showToast('Nur in Vorbereitung möglich'); });
  safeOn('devc-wave-skip', 'click', () => {
    if (activeScreen !== 'game') return;
    spawnQueue = []; enemies = [];
    if (phase === 'prep') phase = 'wave';
    step(0.016);
    updateHUD();
  });
  safeOn('devc-clear-enemies', 'click', () => { enemies = []; projectiles = []; updateHUD(); showToast('Alle Gegner entfernt'); });

  // C. Levelsteuerung (Testlauf schützt normalen Save)
  safeOn('devc-lvl-start', 'click', () => {
    const wId = document.getElementById('devc-world-sel')?.value || 'main';
    const lvl = Math.max(1, Math.min(20, Number(document.getElementById('devc-level-num')?.value) || 1));
    devCheats.isTestRun = true;
    startGame('story', lvl, wId);
    updateDevCheatBadge();
    showToast(`Testlauf: ${KINGDOMS[wId].name} Level ${lvl}`);
  });
  safeOn('devc-lvl-restart', 'click', () => {
    devCheats.isTestRun = true;
    startGame(mode, currentLevel, currentWorldId);
    updateDevCheatBadge();
  });

  // D. Figurensteuerung
  safeOn('devc-free-place', 'click', () => { devCheats.freePlace = !devCheats.freePlace; syncDevCheatUI(); });
  safeOn('devc-free-upgrade', 'click', () => { devCheats.freeUpgrade = !devCheats.freeUpgrade; syncDevCheatUI(); updateInspector(); });
  safeOn('devc-dmg-mul', 'input', (e) => { devCheats.unitDmgMul = Math.max(0.1, Number(e.target.value) || 1); updateDevCheatBadge(); updateInspector(); });
  safeOn('devc-range-add', 'input', (e) => { devCheats.unitRangeAdd = Math.max(0, Number(e.target.value) || 0); updateDevCheatBadge(); updateInspector(); });
  safeOn('devc-clear-units', 'click', () => { units = []; selectedUnit = null; movingUnit = null; updateInspector(); renderChallenges(); showToast('Alle Figuren entfernt'); });

  // E. Gegnersteuerung
  safeOn('devc-enemy-hp', 'input', (e) => { devCheats.enemyHpMul = Math.max(0.1, Number(e.target.value) || 1); updateDevCheatBadge(); });
  safeOn('devc-enemy-spd', 'input', (e) => { devCheats.enemySpdMul = Math.max(0.1, Number(e.target.value) || 1); updateDevCheatBadge(); });
  safeOn('devc-spawn-enemy', 'click', () => {
    if (activeScreen !== 'game' || !activeMap?.path?.length) { showToast('Bitte zuerst ein Level starten'); return; }
    const type = document.getElementById('devc-enemy-type')?.value || 'pawn';
    const def = ENEMY_DEFS[type] || ENEMY_DEFS.pawn;
    const tile = getTileSizeForCanvas(activeMap, canvas);
    const route = activeMap.path;
    phase = 'wave';
    enemies.push({
      type,
      hp: def.hp * (devCheats.enemyHpMul || 1),
      maxHp: def.hp * (devCheats.enemyHpMul || 1),
      speed: def.speed * (devCheats.enemySpdMul || 1),
      reward: def.reward,
      dmg: def.dmg,
      route,
      pathIdx: 0,
      x: route[0][0] * tile + tile / 2,
      y: route[0][1] * tile + tile / 2
    });
    updateHUD();
  });

  applyTheme();
  updateMenuButtons();
  requestAnimationFrame(loop);
})();