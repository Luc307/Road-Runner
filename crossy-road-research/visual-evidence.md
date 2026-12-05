# Visual evidence and coverage

[Back to the dossier](README.md) · [Main analysis](crossy-road-analysis.md)

## Reference images and footage

| Reference | What to inspect | Edition |
|---|---|---|
| [Official 2014 launch trailer](https://www.youtube.com/watch?v=a3pTw0jmxlg) | Mascot scale against vehicles, pace between hops, variations in the environment and how the joke is sold. Use transitions as editorial evidence unless visible as an in-game action. | Launch marketing |
| [GDC founders’ talk](https://gdcvault.com/play/1021898/Crossy-Road-A-Whale-of) and [slide deck](https://media.gdcvault.com/gdc2015/presentations/Hall_Matthew_Crossy_Road_Whale.pdf) | Search the deck for **V1.1.0**, **End screen banners**, and **Android Launch**. The imagery shows historical trial buttons, large replay affordance, score counter, wallet and pause affordance. Compare those with the contemporary listings before assuming continuity. | 2014–15 product and retrospective |
| [Classic iOS screenshots and editorial](https://apps.apple.com/us/app/crossy-road/id924373886) and [Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.yodo1.crossyroad) | Use the storefront image carousels to inspect the presentation marketed to each device. Read the version history where feature names or modes differ. | Current classic mobile marketing |
| [Classic press kit](https://www.crossyroad.com/crossy-road-classic-press-kit#screenshots) | The screenshot section currently points to image filenames carrying a Crossy Road+ prefix. Use the store or historical GDC imagery for edition-specific classic comparison. | Mixed franchise reference |
| [Arcade press screenshot 01](https://images.squarespace-cdn.com/content/v1/5cedd5e7c6e7df0001bbb67c/1633684008439-KUTS5Y59LE91M22QOAOA/CRPlus_iOS_iPad-Pro_12.9-inch_2732x2048_02.png) and [Arcade press screenshot 02](https://images.squarespace-cdn.com/content/v1/5cedd5e7c6e7df0001bbb67c/1633684002146-9PV6I3GUJT6IOKAEMXP5/CRPlus_iOS_iPad-Pro_12.9-inch_2732x2048_27.png) | Two original-size iPad captures linked directly from the press kit. Compare the scale of scenery and UI on a wide viewport with portrait store imagery. | Crossy Road+ |
| [Platform sync screenshots](https://www.hipsterwhale.com/crossy-road-support) | In the Save Data section, identify the relationship between the game, external account connection and support. Support imagery may predate the current application shell. | Classic Android TV and mobile support |
| [Ocean World update](https://www.crossyroad.com/updates/crossy-clean-up) | Inspect how richer lighting and scenery coexist with navigation cues. Read the developer’s explanation of shark warnings and platform edges. | Classic mobile, 2025 |
| [Dinosaur World makeover](https://www.crossyroad.com/updates/dino-world-makeover) | Developer screenshots and rationale for clearer lane boundaries, warnings and herd footprints. | Classic mobile, 2026 |
| [Game Show World](https://www.crossyroad.com/updates/gameshowworld) | Stage identity, obstacle types, event presentation and contestant concepts. Treat imagery as update publicity. | Classic mobile, 2026 |
| [Crashy Cart](https://www.crossyroad.com/updates/crashy-cart) and [Hopside Down](https://www.crossyroad.com/updates/crossy-road-goes-hopside-down) | One event changes the control contract. The other changes spatial orientation. Both show how the product creates novelty outside the baseline run. | Classic mobile event references |
| [Poki playable title](https://poki.com/en/g/crossy-road) | The title layout, platform chrome and compact world chooser are visible in the browser edition. | Browser |

## Browser title observation

Observed in a desktop browser at roughly 1265 × 712 pixels on 4 December 2026. After dismissing the host privacy prompt, the central canvas showed an angled toy-scale world, a large stacked wordmark, a small avatar below it, a stylized keyboard near the bottom, a coin readout at the top right and three stacked world tiles at the right. One observation showed the Original tile expanded with its name. For that session, a pause symbol appeared over the wordmark. Mouse targeting failed on the embedded game and keyboard input produced no visible transition. The diagram shows information hierarchy, with spatial detail omitted.

```text
                  PLATFORM PAGE
+----------------------------------------------------+
|                 GAME CANVAS            Coin count |
|                                                    |
|         Large game title               World tile |
|         Game scenery                   World tile |
|                                        World tile |
|               Avatar                               |
|         Keyboard movement cue                      |
+----------------------------------------------------+
| Game attribution               Reactions / expand |
+----------------------------------------------------+
```

In the observed title, the host’s reactions, attribution and fullscreen affordance sit outside gameplay. The separation matters when analyzing screen density or proposing a standalone interface. [Poki edition](https://poki.com/en/g/crossy-road)

## Coverage ledger

| Surface | Evidence here | What a device capture would add |
|---|---|---|
| Cold launch and first run | Browser title and historically documented interaction | Mobile cold boot, studio splash, consent states, first help prompt and first successful input |
| Active play and camera | Historical visuals plus host documentation | Success and failure footage, exact run HUD positions, backtrack scoring, camera shift, input latency |
| Pause and results | Historical visuals and support path | Current pause contents, failure-to-score and retry delay, resume focus and offer ordering |
| Collection and purchase | Support and mobile feature listings | Current owned, named locked and secret cards, onboarding gates, preview, reveal, duplicate, reroll and cancel flows |
| Quests, leaderboard and cards | Listings and version history | Entry route, empty and populated states, exact labels, reward thresholds and rollover behavior |
| World variants and modes | Selected official updates and browser catalog size | In-game entry, linked characters, current default and role changes for each world, active and expired events, local multiplayer |
| Audio, accessibility and system behavior | Rail cue and documented modern settings | Audio samples in context, effect timing, unreadable states at small sizes, orientation, focus loss and offline recovery |
| Asset and tuning inventory | Reference imagery and public feature descriptions | Full accessible roster, actual frame timing, challenge distribution and per-platform differences |

### Device capture protocol

1. Record platform, app version, region, account status, display size, connection state and observation date. Use a new profile for first-run behavior and an existing profile for collection gates.
2. Record a cold launch, the first move, a road crossing, a track warning, river boarding, deliberate failure and retry. Repeat for a warm launch and a return from background.
3. Visit collection, results, quests, ranking, event, settings and local multiplayer surfaces that are available. Record entry action, visible elements, actionable elements, disabled states and exit destination for each.
4. Sample road, water and warning interactions across repeated attempts. Mark the first visible motion, cue onset, landing, failure and results frames. Compare repeated observations before calling a timing stable.
5. Label capture files by edition, app version and screen. Keep reference captures for analysis. Track original production asset provenance independently in the implementation.

## Road Runner adaptation

The five supplied captures informed the bottom navigation, collection counts, classic start screen, score display and daily rankings. The character meshes, obstacles and lane rules are original approximations.

| Reference | Adaptation |
|---|---|
| [WB Kids, Road Runner Hunting](https://www.youtube.com/watch?v=pYdSP-LGNWA) | Blue crest, long tail, orange feet, desert highway and cacti |
| [Cornell Lab, Mallard](https://www.allaboutbirds.org/guide/Mallard/maps-sightings) | Green head, yellow bill, stream crossings and floating lily pads |
| [San Diego Zoo, Zebra](https://zoo.sandiegozoo.org/animals/zebra) | Stripes, mane, acacias and charging herds |
| [Innersloth, Among Us](https://www.innersloth.com/games/among-us/) | Red crewmate, blue visor, consoles and ship corridors |
| [NASA, Moonwalkers](https://science.nasa.gov/moon/moon-walkers/) | White suit, reflective visor, lunar rocks, solar arrays and higher jumps |

