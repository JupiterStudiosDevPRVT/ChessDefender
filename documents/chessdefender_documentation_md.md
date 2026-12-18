# Chess Defender – Technische Dokumentation

**Version:** v2.0 (Single-File: `ChessDefender.html`)  
**Stand:** Nach Patch 1, Patch 2 und Patch 3

---

## Inhaltsverzeichnis

1. [Spielkonzept & Architektur](#1-spielkonzept--architektur)
2. [Die sechs Welten & 120 Level](#2-die-sechs-welten--120-level)
3. [Spielschleife & Simulation (`loop`, `step`, `draw`)](#3-spielschleife--simulation-loop-step-draw)
4. [Figurensystem, Platzierung & Inspektor](#4-figurensystem-platzierung--inspektor)
5. [Gegnersystem & Kampfberechnung](#5-gegnersystem--kampfberechnung)
6. [Wellensteuerung (`generateWave`, `startWave`)](#6-wellensteuerung-generatewave-startwave)
7. [Save-System & Datenmigration](#7-save-system--datenmigration)
8. [Benutzeroberfläche & Themes](#8-benutzeroberfläche--themes)
9. [Entwicklerfunktionen (`F2`-Cheat-Menü)](#9-entwicklerfunktionen-f2-cheat-menü)

---

<div style="page-break-after: always;"></div>

## 1. Spielkonzept & Architektur

**Chess Defender** ist ein 2D-Tower-Defense-Spiel auf einem Schachbrett-Raster (Standard `10 × 7` Felder). Die komplette Anwendung befindet sich in einer einzigen HTML-Datei (`ChessDefender.html`) ohne externe Frameworks oder Build-Tools.

- **Logik-Kapselung:** Eine IIFE (`(() => { 'use strict'; ... })();`) schützt den gesamten Code vor globalen Namenskollisionen.
- **Rendering:** HTML5 Canvas 2D (`<canvas id="gameCanvas" width="700" height="490">`).
- **Audio:** Synthetische Soundeffekte via Web Audio API (`ensureAudio()`, `playTone()`).
- **Persistenz:** Browser-`localStorage` unter `STORAGE_KEY = 'chess_defense_save_v2'`.

---

## 2. Die sechs Welten & 120 Level

Über `WORLD_ORDER` und `KINGDOMS` werden sechs eigenständige Welten mit jeweils 20 Leveln verwaltet (`6 × 20 = 120` eindeutige interne IDs via `getLevelId(worldId, lvl)`):

| Welt-ID | Name | ID-Bereich | HP-Faktor | Speed-Faktor | Gold-Bonus |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `main` | **MAIN** | `main_01` – `main_20` | `1.00` | `1.00` | `+0` |
| `ignis` | **IGNIS** | `ignis_01` – `ignis_20` | `1.18` | `1.06` | `+20` |
| `nexus` | **NEXUS** | `nexus_01` – `nexus_20` | `1.32` | `1.12` | `+35` |
| `verdant` | **VERDANT** | `verdant_01` – `verdant_20` | `1.45` | `1.15` | `+45` |
| `frostheim` | **FROSTHEIM** | `frostheim_01` – `frostheim_20` | `1.60` | `1.18` | `+60` |
| `astralis` | **ASTRALIS** | `astralis_01` – `astralis_20` | `1.78` | `1.22` | `+80` |

- Die **20 `MAIN`-Level** stammen unverändert aus `buildDefaultStoryMaps()` (`lvl-1` bis `lvl-20`, Typ A–H).
- Die **100 zusätzlichen Level** werden in `buildAllWorldMaps()` über rotierte/gespiegelte Layouts und weltabhängige Skalierungswerte (`hpScale`, `spdScale`) erzeugt.
- Checkpoints sind Level `5`, `10`, `15` und `20` (`CHECKPOINTS`).

---

<div style="page-break-after: always;"></div>

## 3. Spielschleife & Simulation (`loop`, `step`, `draw`)

```javascript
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
```

- `dt` ist auf maximal `0.05s` gedeckelt, damit Tab-Wechsel keine Sprünge verursachen.
- `step(dt)` aktualisiert: Spawning aus `spawnQueue`, Gegnerbewegung per Vektor-Interpolation entlang `en.route`, Figurenangriffe, Projektilflug, Effektabbau, Goldbelohnung sowie Wellenabschluss und Sieg/Niederlage (`showResult()`).
- `draw()` rendert das Schachbrett in der Farbpalette des aktuellen Königreichs (`kTheme.board`), Hindernisse, Pfadlinien (`path` & `path2`), den Reichweitenkreis der gewählten Figur, alle Verteidiger inkl. Upgrade-Sternen, Gegner inkl. Lebensbalken, Projektile und Treffereffekte.

---

## 4. Figurensystem, Platzierung & Inspektor

Definitionen in `UNIT_DEFS`:

| Typ | Name | Kosten | Schaden | Reichweite | Tempo | Freischaltung | Besonderheit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `pawn` | Bauer | 25 | 13 | 1.8 | 1.55 | Level 1 | Basis-Verteidiger |
| `rook` | Turm | 65 | 45 | 2.95 | 0.68 | Level 3 | Hoher Einzelschaden |
| `knight` | Springer | 85 | 30 | 2.35 | 0.95 | Level 6 | **Flächenschaden** (alle Gegner in Reichweite) |
| `bishop` | Läufer | 100 | 82 | 4.9 | 0.48 | Level 9 | Sehr hohe Reichweite |
| `queen` | Dame | 180 | 56 | 3.5 | 1.2 | Level 13 | **Mehrfachziel** (bis zu 3 Gegner) |
| `king` | König | 150 | 0 | 2.2 | 0 | Level 17 | **Buff-Aura** (`+35%` Schaden, `+15%` Tempo) |

- **Platzierung & Bewegung:** Über `pointerdown` auf `#gameCanvas`. Gesperrt sind Pfadfelder (`getPathTileSet`), Hindernisse (`getObstacleSet`) und bereits belegte Felder.
- **Inspektor (`updateInspector()`):** Zeigt Stufe (`1–3`), effektiven Schaden, Reichweite, Tempo sowie Buttons für **Upgrade**, **Bewegen** und **Verkaufen** (70 % Rückerstattung je Stufe).

---

<div style="page-break-after: always;"></div>

## 5. Gegnersystem & Kampfberechnung

Definitionen in `ENEMY_DEFS`:

| Typ | Name | Basis-HP | Basis-Speed | Gold-Belohnung | Schaden an Leben |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pawn` | Bauer | 42 | 1.0 | 9 | 1 |
| `rook` | Turm | 175 | 0.65 | 20 | 2 |
| `knight` | Springer | 100 | 1.5 | 18 | 1 |
| `bishop` | Läufer | 125 | 1.15 | 22 | 2 |
| `queen` | Dame | 350 | 1.2 | 45 | 3 |
| `king` | Boss-König | 2300 | 0.48 | 300 | 10 |

- In den 5 zusätzlichen Königreichen erhalten Gegner optionale visuelle Skins (`glyph`, `color`, `aura`) aus `KINGDOMS[worldId].skins`.
- Zielpriorität: Figuren greifen bevorzugt Gegner mit dem höchsten `pathIdx` an (am weitesten fortgeschritten).

---

## 6. Wellensteuerung (`generateWave`, `startWave`)

- In **Welle 1** (`wNum === 1`) jedes Levels erscheinen ausschließlich **Bauern**.
- Ab Welle 2 werden Gegner abhängig von der Levelnummer kombiniert (`rook` ab Lvl 3, `knight` ab Lvl 6, `bishop` ab Lvl 9, `queen` ab Lvl 13).
- `hpScale` und `spdScale` der aktiven Welt werden direkt auf `hpMul` und `spdMul` multipliziert.
- `startWave()` verhindert Doppelstarts durch Prüfung auf `phase !== 'prep'`.

---

## 7. Save-System & Datenmigration

- **Hauptschlüssel:** `localStorage['chess_defense_save_v2']`.
- **Struktur:** `worldProgress[worldId]` speichert `{ completedLevels, levelStars, unlockedLevel }` getrennt für jede der 6 Welten.
- **Migration:** `loadSave()` liest alte Top-Level-Felder (`completedLevels`, `levelStars`, `unlockedLevel`) aus und überträgt sie in `worldProgress.main`, sofern dort noch kein Fortschritt liegt.
- **Rückspiegelung:** Abschlüsse in `main` werden sowohl in `worldProgress.main` als auch in den Top-Level-Feldern gesichert.

---

## 8. Benutzeroberfläche & Themes

- **Themes:** `Blue Dark Mode` (`data-theme="dark"`) und `White Mode` (`data-theme="white"`).
- **Screens:** `#screen-menu`, `#screen-map`, `#screen-game`, `#screen-dev`, `#screen-settings`, `#screen-stats`.
- **Modals:** `#modal-dev-auth`, `#modal-dialog`, `#modal-pause`, `#modal-result`.

---

## 9. Entwicklerfunktionen (`F2`-Cheat-Menü)

- **Öffnen/Schließen:** Taste **`F2`** (`toggleDevCheatPanel()`).
- **Kategorien:** Gold/Ressourcen, Spielsteuerung (`1x`–`8x`, Pause, Welle starten/skippen, Gegner leeren), Levelsteuerung (alle 6 Welten × 20 Level als isolierter Testlauf), Figurensteuerung (kostenlos platzieren/upgraden, Schadens-Faktor, Reichweiten-Bonus, alle entfernen), Gegnersteuerung (Typ spawnen, HP-/Speed-Faktor).
- **Sicherheit:** Alle Werte in `devCheats` sind rein flüchtig und werden nach einem Seiten-Neuladen automatisch zurückgesetzt.