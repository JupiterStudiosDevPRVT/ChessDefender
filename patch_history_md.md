# Patch-Historie (`PATCH_HISTORY.md`)

Diese Datei dokumentiert den genauen Status jedes Patches und trennt ausdrücklich zwischen **statischer Codeprüfung** und **tatsächlichen Browser-Tests**.

---

## Übersicht

| Patch | Titel | Status | Statische Prüfung | Browser-Test |
| :--- | :--- | :--- | :--- | :--- |
| **Patch 1** | Spielkern wiederherstellen | **Implementiert** | Bestanden | **Im Browser getestet & bestätigt** |
| **Patch 2** | 6 Welten & 120 Level + Save-System | **Implementiert** | Bestanden | Ausstehend (vom Nutzer zu prüfen) |
| **Patch 3** | Developer Cheat Menu (`F2`) | **Implementiert** | Bestanden | Ausstehend (vom Nutzer zu prüfen) |
| **Patch 4** | Weltabhängige Wellen & Bosswellen | *Geplant* | – | – |
| **Patch 5** | Dev-Editor für alle 120 Level & Multi-Pfad | *Geplant* | – | – |

*(Hinweis zur Reihenfolge: Patch 3 wurde bewusst vorgezogen, damit die Entwicklerwerkzeuge für die Tests von Patch 4 und Patch 5 zur Verfügung stehen.)*

---

## Patch 1 – Spielkern wiederherstellen
- **Geänderte Funktionen:** `startGame()`, `renderShop()`, `updateHUD()`, `draw()`, `loop(ts)`.
- **Neue Funktionen:** `ensureAudio()`, `playTone()`, `renderChallenges()`, `getKingBuff()`, `getUnitStats()`, `updateInspector()`, `getGameCanvasTile()`, `startWave()`, `showResult()`, `step(dt)`.
- **Verifikation:** Statisch geprüft und vollständig in der Browser-Preview getestet.

## Patch 2 – 6 Welten & 120 Level inklusive Save-System
- **Geänderte Funktionen:** `defaultSave()`, `loadSave()`, `renderWorldMap()`, `totalStarsEarned()`, `generateWave()`, `startGame()`, `updateHUD()`, `step()`, `draw()`, Menü-/Result-Handler.
- **Neue Funktionen:** `WORLD_ORDER`, `KINGDOMS`, `getLevelId()`, `buildAllWorldMaps()`, `defaultWorldProgress()`, `getWorldProgress()`, `getTotalCompletedAllWorlds()`, `getTotalStarsAllWorlds()`, `renderWorldTabs()`.
- **Levelanzahl:** 6 Welten × 20 Level = **120 eindeutige IDs** (`main_01`–`astralis_20`). Die 20 ursprünglichen `MAIN`-Level aus `buildDefaultStoryMaps()` bleiben unverändert erhalten.
- **Verifikation:** Statisch geprüft.

## Patch 3 – Developer Cheat Menu (`F2`)
- **Geänderte Funktionen:** `getUnitStats()`, `pointerdown`-Handler auf `#gameCanvas`, `step()`, `loop()`.
- **Neue Funktionen/Elemente:** `#dev-cheat-badge`, `#dev-cheat-panel`, `devCheats`, `hasActiveDevCheats()`, `updateDevCheatBadge()`, `syncDevCheatUI()`, `resetDevCheats()`, `toggleDevCheatPanel()`, `F2`-Tastatur-Listener.
- **Verifikation:** Statisch geprüft.

## Geplante Patches (noch NICHT implementiert)
- **Patch 4 – Weltabhängiges Wellensystem:** Eigenständige Wellenkompositionen, Rhythmen, Spezial- und Bosswellen pro Königreich.
- **Patch 5 – Dev-Editor für alle 120 Level:** Vollständiger Map-, Wellen- und Multi-Pfad-Editor (inkl. diagonaler Pfade).