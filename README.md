# Web Game Studio

**Road Runner** is a 3D browser game built with TypeScript, Three.js, and Vite. Cross roads and rivers, dodge obstacles, and collect coins.

- **Classic** opens by default. Press the course to start with a forward hop. During the round, tap or swipe with a finger or mouse to hop on release. Use the arrow keys, WASD, or space to charge on press and hop on release.
- **Daily Compete** has a leaderboard and a course that changes at 00:00 UTC.
- **Multiplayer** is a last-runner-standing match for 3, 5, or 10 players. Bots fill empty slots.

[Play the test build](https://road-runner-testing.kleinluc09.chatgpt.site/).

## Export to CrazyGames

1. Use Node.js 24 and run `npm ci`, then `npm run package:portal`.
2. Upload the contents of `release/crazygames/`, with `index.html` at the root, in the [CrazyGames Developer Portal](https://developer.crazygames.com/). The same files are in `release/browser-build.zip`.
3. Select **Yes, using the Data Module from the CrazyGames SDK** for progress saving. Signed-in players sync through their CrazyGames account. Guests save locally through the SDK. Standalone builds use browser storage.
4. Preview in the portal on desktop and real mobile devices. Check gameplay, account save sync, and portal mute. Add the game description, controls, and cover media before submitting.
5. To update a live game, rebuild and upload the new files to the same listing, then submit the update.

The default CrazyGames export provides Classic and Bot Match. For human opponents and the global Daily Compete leaderboard, run `npm run build` and `npm start` on a Node host with a persistent SQLite path (`RANK_DB`). Set `VITE_RACE_URL` to that server's public `wss://` endpoint ending in `/race` before rebuilding the portal package. Preview real matches before listing the game as online multiplayer.

Keep rewarded ads disabled for Basic Launch. Set `VITE_CRAZYGAMES_REWARDED=1` when building for a Full Launch with rewarded ads enabled.

Clear commercial rights for the Road Runner name and character, or replace them before public submission.
