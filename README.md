# Web Game Studio

Originales 2D-Browserspiel. Der Einstieg in `src/main.ts` startet eine leere Phaser-Fläche. Hier kommt nach der Konzeptwahl die erste spielbare Szene hinein.

## Entwickeln

Mit Node.js 24 und npm unter Windows:

```powershell
npm.cmd ci
npm.cmd run dev
```

Der Dev-Server läuft auf http://127.0.0.1:5173. Vite lädt Änderungen direkt im Browser neu.

## Prüfen

```powershell
npm.cmd run typecheck
npm.cmd run package:portal
npm.cmd run preview
```

Die Vorschau auf http://127.0.0.1:4173 lädt den Produktionsbuild. `release/browser-build.zip` enthält `index.html` auf der ersten Ebene. Relative Build-Pfade erlauben das Laden aus Portal-Unterpfaden. Spielassets aus `src/` importieren, damit Vite die Pfade im Build auflöst.

Phaser 4, TypeScript und Vite sind im Lockfile fixiert. Der Spielkern startet lokal ohne Konto oder Portal-SDK.

[Veröffentlichung und Geschäftsmodell](LAUNCH.md)
