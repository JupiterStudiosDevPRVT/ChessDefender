# Chess Defender – Developer-Handbuch

**Zielgruppe:** Entwickler, die `ChessDefender.html` erweitern, warten oder Fehler beheben.

---

## Inhaltsverzeichnis

1. [Technischer Aufbau & Einstieg](#1-technischer-aufbau--einstieg)
2. [Funktions- und Verantwortungsübersicht](#2-funktions--und-verantwortungsübersicht)
3. [Neue Figuren hinzufügen](#3-neue-figuren-hinzufügen)
4. [Neue Gegner hinzufügen](#4-neue-gegner-hinzufügen)
5. [Neue Level & Welten ergänzen](#5-neue-level--welten-ergänzen)
6. [Wellen anpassen](#6-wellen-anpassen)
7. [Arbeiten mit dem Save-System](#7-arbeiten-mit-dem-save-system)
8. [Sichere Patch-Regeln & Testing](#8-sichere-patch-regeln--testing)

---

<div style="page-break-after: always;"></div>

## 1. Technischer Aufbau & Einstieg

Öffne `ChessDefender.html` direkt in einem modernen Browser oder über einen lokalen Entwicklungsserver (z. B. VS Code *Live Server*). Es ist **kein Build-Schritt** erforderlich.

Aufbau der Datei:
1. `<style>` – Alle CSS-Variablen, Layouts, Themes, Modals, Cheat-Overlay.
2. `<body>` – Alle Screens (`<section class="screen">`), Modals und Overlay-Elemente.
3. `<script>` – Gekapselte IIFE (`(() => { 'use strict'; ... })();`).

---

## 2. Funktions- und Verantwortungsübersicht

| Bereich | Zentrale Funktionen |
| :--- | :--- |
| **Navigation & Theme** | `showScreen(name)`, `applyTheme()`, `updateMenuButtons()`, `safeOn()` |
| **Weltkarte & Level** | `buildDefaultStoryMaps()`, `buildAllWorldMaps()`, `renderWorldTabs()`, `renderWorldMap()`, `getLevelId()` |
| **Spielstart & Wellen** | `startGame(newMode, lvl, worldId)`, `generateWave(lvl, wIdx)`, `startWave()` |
| **Simulation & Kampf** | `loop(ts)`, `step(dt)`, `draw()`, `getKingBuff(u)`, `getUnitStats(u)` |
| **Shop & Inspektor** | `renderShop()`, `updateHUD()`, `updateInspector()`, `renderChallenges()` |
| **Persistenz** | `defaultSave()`, `loadSave()`, `persist()`, `getWorldProgress(worldId)` |
| **Audio & Feedback** | `ensureAudio()`, `playTone()`, `showToast()`, `showResult(win, stars)` |
| **Dev-Cheats (`F2`)** | `toggleDevCheatPanel()`, `syncDevCheatUI()`, `resetDevCheats()`, `hasActiveDevCheats()` |

---

## 3. Neue Figuren hinzufügen

1. **Symbol ergänzen** in `SYMBOLS.white` und `SYMBOLS.black`.
2. **Definition ergänzen** in `UNIT_DEFS`:
   ```javascript
   // Beispiel-Eintrag
   wizard: { name:'Magier', cost:120, dmg:40, range:3.2, rate:0.9, color:'#c084fc', unlock:10 }
   ```
3. **Optional:** Freischaltlevel in `UNLOCK_LEVELS` hinterlegen.
4. **Optional:** Spezialverhalten in `step(dt)` (analog zu `u.type === 'knight'` für Flächenschaden oder `u.type === 'queen'` für Mehrfachziel) hinzufügen.

---

## 4. Neue Gegner hinzufügen

1. **Definition ergänzen** in `ENEMY_DEFS`:
   ```javascript
   // Beispiel-Eintrag
   giant: { name:'Riese', hp:420, speed:0.55, reward:35, dmg:3 }
   ```
2. **Optional:** Weltabhängiges Aussehen in `KINGDOMS[worldId].skins` eintragen.
3. **In `generateWave()`** einbinden, damit der Gegner ab dem gewünschten Level erscheint.

---

<div style="page-break-after: always;"></div>

## 5. Neue Level & Welten ergänzen

- **MAIN-Level (1–20):** Direkt in `buildDefaultStoryMaps()` definiert. Verändere diese nur, wenn bestehende Level bewusst überarbeitet werden sollen.
- **Neue Welt ergänzen:**
  1. ID an `WORLD_ORDER` anhängen.
  2. Objekt mit `id`, `name`, `subtitle`, `badgeBg`, `badgeColor`, `hpScale`, `spdScale`, `goldBonus`, `board` und `skins` in `KINGDOMS` anlegen.
  3. `buildAllWorldMaps()`, `defaultSave()`, `loadSave()` und das `F2`-Cheat-Dropdown (`initDevCheatWorlds()`) lesen automatisch aus `WORLD_ORDER` und `KINGDOMS`.

---

## 6. Wellen anpassen

Wellen werden aktuell zentral in `generateWave(lvl, wIdx)` erzeugt.
- Achte darauf, dass **Welle 1** (`wIdx === 0`) für neue Spieler einfach bleibt (aktuell nur `pawn`).
- Multipliziere `hpMul` und `spdMul` weiterhin mit `activeMap?.hpScale` bzw. `activeMap?.spdScale`, damit weltabhängige Skalierungen erhalten bleiben.

---

## 7. Arbeiten mit dem Save-System

- Ändere niemals den `STORAGE_KEY` ohne Migrationslogik, sonst gehen bestehende Spielerfortschritte verloren.
- Neue Felder immer in `defaultSave()` anlegen und in `loadSave()` defensiv zusammenführen (`...def`, Fallback-Prüfungen).
- **Test-Regel:** Prüfe neue Features mit dem **`F2`-Dev-Cheat-Menü**, damit dein regulärer `localStorage`-Spielstand geschützt bleibt (`hasActiveDevCheats()`).

---

## 8. Sichere Patch-Regeln & Testing

1. **Vor jeder Änderung:** Aktuelle `ChessDefender.html` im GitHub-Repository (`Chess-Defender`) sichern.
2. **Kleine Patches:** Immer nur ein abgeschlossenes Thema pro Patch umsetzen.
3. **Prüfung nach dem Patch:**
   - Syntax- und Klammerprüfung.
   - Browser-Preview öffnen und Entwickler-Konsole (`F12`) auf rote Fehler prüfen.
   - Kurztest: Hauptmenü → Weltkarte → Level starten → Figur platzieren → Welle starten → Abschluss.
4. **Dokumentation aktualisieren:** Nach jedem Patch `CHANGELOG.md`, `PATCH_HISTORY.md` und bei Bedarf `ARCHITECTURE.md`, `ChessDefender_Documentation.md` sowie `Developer_Handbook.md` nachziehen.