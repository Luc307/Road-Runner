# Web Game Studio

**Road Runner** is a 3D browser game built with TypeScript, Three.js, and Vite. Cross roads and rivers, dodge obstacles, and collect coins.

- **Classic** opens by default. Press the course to start with a forward hop. During the round, tap or swipe with a finger or mouse to hop on release. Use the arrow keys, WASD, or space to charge on press and hop on release.
- **Bot Match** is a last-runner-standing race with 3, 5, or 10 total runners on a random course.
- **Power-Up Rush** is a bot race on an easier course. The layout and lucky block locations change every round. Run over a block, then press Enter or tap the item button to use it.

[Play the test build](https://road-runner-testing.kleinluc09.chatgpt.site/).

## Export to CrazyGames

1. Use Node.js 24 and run `npm ci`, then `npm run package:portal`.
2. Upload the contents of `release/crazygames/`, with `index.html` at the root, in the [CrazyGames Developer Portal](https://developer.crazygames.com/). The same files are in `release/browser-build.zip`.
3. Select **Yes, using the Data Module from the CrazyGames SDK** for progress saving. Signed-in players sync through their CrazyGames account. Guests save locally through the SDK. Standalone builds use browser storage.
4. Preview in the portal on desktop and real mobile devices. Check gameplay, account save sync, and portal mute. Add the game description, controls, and cover media before submitting.
5. To update a live game, rebuild and upload the new files to the same listing, then submit the update.

All opponents are bots. The game runs on static hosting without a match server.

Keep rewarded ads disabled for Basic Launch. Set `VITE_CRAZYGAMES_REWARDED=1` when building for a Full Launch with rewarded ads enabled.

Clear commercial rights for the Road Runner name and character, or replace them before public submission.
