# Web Game Studio

**Road Runner** is a 3D browser game built with TypeScript, Three.js, and Vite. Cross roads and rivers, dodge obstacles, and collect coins.

- **Classic** opens by default. Press the course to start with a forward hop. During the round, tap or swipe with a finger or mouse to hop on release. Use the arrow keys, WASD, or space to charge on press and hop on release.
- **Daily Compete** has a leaderboard and a course that changes at 00:00 UTC.
- **Multiplayer** and **Vault Rush** offer races for 3, 5, or 10 players. Bots fill empty slots. Vault Rush is a 60-row race. Hop diagonally with Left or Right, hop in place with Down, and ride reusable lightning pads over traffic. Crashes cost time. At 35 seconds the farthest runner wins. Equal finishes share a place.

## Run locally

Requires Node.js 24 and npm. In PowerShell on Windows, run these commands.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The Vite server also runs the WebSocket server for online modes.

## Test and host

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

`npm.cmd test` checks the game rules. The build checks TypeScript types and writes browser files to `dist/`. The local preview runs at [http://127.0.0.1:4173](http://127.0.0.1:4173).

After building, run `npm.cmd start` and open [http://127.0.0.1:8080](http://127.0.0.1:8080). The Node server serves the browser files and supports online modes through the `/race` WebSocket endpoint. Set `HOST` and `PORT` to change the listening address and port. The leaderboard database defaults to `ranks.sqlite`. Set `RANK_DB` to use a different path.

## Export

| Command | Output |
| --- | --- |
| `npm.cmd run offline` | `release/Road Runner.html`. Open the file directly in a browser to play Classic. |
| `npm.cmd run package:portal` | `release/browser-build.zip` for static hosting, with `index.html` at the archive root. |

## Open Tasks
| Before public release | Required step |
|---|---|
| Global play | Deploy the Node server with persistent SQLite storage. |
| Rewarded ads | Enable and test the [CrazyGames integration](https://docs.crazygames.com/sdk/video-ads/). |
| Commercial use | Clear rights for Road Runner, or replace it. |
