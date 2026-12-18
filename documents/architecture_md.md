# Chess Defender – Architekturübersicht (`ARCHITECTURE.md`)

**Projektstand:** v2.0 (nach Patch 1, Patch 2 und Patch 3)  
**Dateiformat:** Single-File-Webanwendung (`ChessDefender.html`)  
**Abhängigkeiten:** Keine externen Bibliotheken oder Frameworks (Vanilla HTML5, CSS3, ES6+ JavaScript, Canvas 2D API, Web Audio API, `localStorage`).

---

## 1. Single-File-Architektur

Die gesamte Anwendung liegt in einer einzelnen Datei (`ChessDefender.html`):
1. **`<head>` / `<style>`:** CSS-Design-System mit zwei Themes (`data-theme="dark"` und `data-theme="white"`), responsives Grid-Layout für Spielansicht und Weltkarte, Modals, Toasts sowie Stile für das isolierte Developer-Cheat-Menü (`#dev-cheat-panel`).
2. **`<body>`:** Alle UI-Screens als `<section class="screen">` (Aktivierung über CSS-Klasse `.active`), Modals (`.modal-backdrop`), Toast-Container (`#toast`) und das F2-Cheat-Overlay.
3. **`<script>`:** Gesamte Spiellogik gekapselt in einer **IIFE** (`(() => { 'use strict'; ... })();`).

---

## 2. IIFE & Variablen-Scope

Da die gesamte Logik in einer Immediately Invoked Function Expression (`(() => { ... })()`) läuft, werden keine globalen Variablen im `window`-Objekt erzeugt. Zentrale Zustandsvariablen im IIFE-Scope:

| Variable | Zweck |
| :--- | :--- |
| `save` | Aktueller Spieler-Speicherstand (geladen via `loadSave()` aus `localStorage`) |
| `mapsStore` | Gespeicherte / Standard-Karten der Hauptkampagne (`MAIN`, Level 1–20) |
| `worldMapsStore` | Alle **120 Level** (`main_01` bis `astralis_20`), generiert über `buildAllWorldMaps()` |
| `currentWorldId` | Aktuell gewählte Welt (`'main'`, `'ignis'`, `'nexus'`, `'verdant'`, `'frostheim'`, `'astralis'`) |
| `mode` | Spielmodus: `'story'` oder `'endless'` |
| `currentLevel` | Angezeigte Levelnummer innerhalb der aktuellen Welt (`1`–`20`) |
| `activeMap` | Tiefe Kopie (`JSON.parse(JSON.stringify(...))`) der aktuell gespielten Level-Map |
| `waveIndex`, `totalWaves` | Aktueller Wellenindex (`0`-basiert) und Gesamtzahl der Wellen im Level |
| `gold`, `lives`, `phase` | Laufende Ressourcen und Spielphase (`'prep'`, `'wave'`, `'over'`) |
| `units`, `enemies`, `projectiles`, `effects`, `spawnQueue` | Aktive Entitäten im laufenden Level |
| `selectedShopType`, `selectedUnit`, `movingUnit` | Aktuelle UI-/Platzierungs-Interaktion |
| `devCheats` | Temporäres Cheat-Zustandsobjekt (niemals in `localStorage` gespeichert) |

---

## 3. Schichten- und Systemübersicht

```text
┌──────────────────────────────────────────────────────────┐
│                     UI-Schicht (DOM)                     │
│  #screen-menu | #screen-map | #screen-game | #screen-dev │
│  #screen-settings | #screen-stats | Modals | #dev-cheat  │
└───────────────────────────┬──────────────────────────────┘
                            │ Event-Listener (safeOn / pointerdown / keydown)
┌───────────────────────────▼──────────────────────────────┐
│                   Spielkern & Simulation                 │
│  loop(ts) -> step(dt) [1x..8x] -> draw()                 │
│  startGame() | startWave() | generateWave()              │
│  getKingBuff() | getUnitStats() | showResult()           │
└───────────────────────────┬──────────────────────────────┘
                            │
┌───────────────────────────▼──────────────────────────────┐
│                Daten & Persistenz (Scope)                │
│  UNIT_DEFS | ENEMY_DEFS | KINGDOMS | worldMapsStore      │
│  loadSave() / persist() <-> localStorage (STORAGE_KEY)   │
└──────────────────────────────────────────────────────────┘
```

---

## 4. Persistenz & Save-System

* **`STORAGE_KEY = 'chess_defense_save_v2'`:** Speichert den gesamten Fortschritt inkl. Einstellungen, Audio, Statistiken und dem in Patch 2 eingeführten `worldProgress`-Objekt pro Welt.
* **`DEV_MAPS_KEY = 'chess_defense_dev_maps_v2'`:** Lädt optionale benutzerdefinierte `MAIN`-Maps aus `localStorage`.
* **Rückwärtskompatibilität:** `loadSave()` migriert vorhandene Legacy-Felder (`completedLevels`, `levelStars`, `unlockedLevel`) automatisch in `worldProgress.main`, ohne alte Fortschritte zu überschreiben.
* **Cheat-Schutz:** Bei aktivem Cheat oder Testlauf (`hasActiveDevCheats() || devCheats.isTestRun`) werden weder `worldProgress`, `save.stats` noch `localStorage` verändert.