# Web Game Studio

Separates Projekt für ein originales Browserspiel. Die technische Vorschau zeigt nur, dass Phaser im Browser startet. Die Spielidee steht noch offen.

## Lokal starten

Node.js 24 und npm sind die Projektbasis. Unter Windows verwenden wir `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run typecheck
npm.cmd run package:portal
```

Der Dev-Server ist auf `http://127.0.0.1:5173` erreichbar. Der letzte Befehl erzeugt `dist/` und das geprüfte Archiv `release/browser-build.zip`. Das Archiv enthält `index.html` auf der ersten Ebene. Mit `npm.cmd run preview` lässt sich der Produktionsbuild lokal öffnen.

Phaser 4, TypeScript und Vite sind fest versioniert. `src/main.ts` ist der Spielstartpunkt. Lokale Spielassets kommen nach `public/` oder als Imports nach `src/`. Die Build-Pfade sind relativ, damit das Spiel unter einem Portalpfad eingebettet laufen kann.

[Veröffentlichung und Geschäftsmodell](LAUNCH.md)