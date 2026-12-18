# Changelog (`CHANGELOG.md`)

Alle wesentlichen Änderungen an **Chess Defender (`ChessDefender.html`)** werden hier chronologisch dokumentiert.

## [v2.0 – Patch 3] – Developer Cheat Menu
### Hinzugefügt
- Separates, per **`F2`** umschaltbares Developer-Cheat-Menü (`#dev-cheat-panel`) mit rotem Warn-Badge (`#dev-cheat-badge`).
- 5 Kategorien: **Gold/Ressourcen**, **Spielsteuerung**, **Levelsteuerung**, **Figurensteuerung**, **Gegnersteuerung**.
- Temporäres `devCheats`-Objekt inkl. `resetDevCheats()`, `syncDevCheatUI()`, `toggleDevCheatPanel()` und `hasActiveDevCheats()`.
- Save-System-Schutz: Bei aktiven Cheats oder Testläufen werden keine normalen Spielstände oder Statistiken verändert.

### Geändert
- `getUnitStats(u)`: Berücksichtigt `unitDmgMul`, `unitRangeAdd`, `freeUpgrade` und `infGold`.
- `pointerdown` auf `#gameCanvas`: Berücksichtigt `freePlace` und `infGold`.
- `step(dt)`: Unterstützt `paused`, `infGold`, `infLives`, `enemyHpMul`, `enemySpdMul` und Save-Schutz.
- `loop(ts)`: Führt `step(dt)` pro Frame `devCheats.speed`-mal aus (`1x`, `2x`, `4x`, `8x`).

## [v2.0 – Patch 2] – 6 Welten & 120 Level + Save-Migration
### Hinzugefügt
- `WORLD_ORDER` und `KINGDOMS` mit sechs Königreichen: `main`, `ignis`, `nexus`, `verdant`, `frostheim`, `astralis`.
- Weltabhängige Brett-Farbpaletten und Gegner-Skins (`glyph`, `color`, `aura`).
- `getLevelId(worldId, lvl)` (`main_01` bis `astralis_20`).
- `buildAllWorldMaps()` zur Generierung von **120 eindeutigen Leveln** unter vollständigem Erhalt der 20 `MAIN`-Level.
- Welt-Tabs (`#world-tabs`) und Gesamtfortschritt (`#map-total-pill`) in `#screen-map`.
- Rückwärtskompatible `worldProgress`-Struktur pro Welt in `defaultSave()` und `loadSave()`.

### Geändert
- `renderWorldMap()`, `generateWave()`, `startGame()`, `updateHUD()`, `step()`, `draw()`, `totalStarsEarned()`.

## [v2.0 – Patch 1] – Spielkern wiederhergestellt
### Hinzugefügt
- Web-Audio-SFX (`ensureAudio()`, `playTone()`).
- Herausforderungen-Anzeige (`renderChallenges()`).
- Figuren-Berechnung & Inspektor (`getKingBuff()`, `getUnitStats()`, `updateInspector()`).
- Canvas-Interaktion (`getGameCanvasTile()`, `pointerdown`-Listener für Platzieren, Auswählen, Bewegen).
- Wellenstart (`startWave()`), vollständige Simulationsschleife (`step(dt)`) mit Spawning, Bewegung, Nah-/Fernkampf, Flächenschaden (Springer), Mehrfachziel (Dame), Projektilen, Effekten, Goldbelohnung und Sieg/Niederlage (`showResult()`).
- Event-Listener für `btn-start-wave`, `btn-insp-upgrade`, `btn-insp-move`, `btn-insp-sell` sowie Result-Modal-Buttons.

### Geändert
- `startGame()`, `renderShop()`, `updateHUD()`, `draw()`, `loop(ts)`.