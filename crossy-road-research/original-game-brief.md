# Signal Runner · Original web arcade game brief

[Back to the dossier](README.md) · [Crossy Road design analysis](crossy-road-analysis.md)

**Working concept.** Guide a battery-powered maintenance drone across a damaged solar facility. The drone moves one grid cell per command. Service gates open and close on visible cycles. Charge falls when the player moves through exposed cells. Routing through charge pads and servicing optional equipment extends the attempt and improves the score.

**Player promise.** Read the facility, choose a route and keep the drone online. Each new decision combines arrival timing with energy cost.

## Game loop and differentiation

| Design dimension | Signal Runner direction |
|---|---|
| Avatar | A round maintenance drone with two clip-on tools and an illuminated core. The outline stays readable at small scale. |
| Camera | Flat overhead view with the player centered horizontally and room visible ahead. The utility panel sits beside or below the field depending on available width. |
| Map | Facility tiles with fixed posts, shutters, charging alcoves, timed pulse zones and optional repair equipment. The course extends through authored sectors in a seeded order. |
| Time pressure | Exposed cells consume charge when entered. Safe cells let the player wait through a full gate cycle. The route and its resource cost drive pressure. |
| Scoring | Award points for cleared sectors and completed repairs. Show distance as a secondary stat. Each repair can score once per attempt. |
| Failure | The drone loses power or contacts an active pulse zone. Its light dims and the result panel highlights the failing cell and reason. |
| Progression | Fixed repair milestones unlock chassis shells. The milestone list exposes each next goal. All shells share movement and collision rules. |
| Tone | Quiet industrial night shift. Small blinking instruments, warm service lamps and dry diagnostic copy carry the personality. |

## Play contract

1. Move with keyboard arrows or WASD, or with a four-direction on-screen control. A valid direction command advances the drone one cell. A blocked destination keeps its position and charge.
2. In charge-consuming cells, pay the movement cost after a valid step resolves. Charging pads restore charge on first entry per sector. An exhausted drone stops unless that movement resolved onto a charging pad.
3. Pulse zones give a visual warning on the affected tiles before becoming dangerous. Shutters occupy blocked cells when closed. Their current state and upcoming beats remain visible through shape or motion when audio is muted.
4. Reach a repair terminal and activate it with an explicit input while adjacent, or continue through the sector without the optional score. An attempted repair highlights the relevant tile. Show the terminal’s available or spent state on the field.
5. Advance through the service gate to score the sector and add the next sector to the board. A gate grants a repeatable sense of closure without ending the attempt.

**Prototype tuning.** Start with a 160 ms step, 6 charge units, a 1-unit cost for exposed moves and a 3-unit recharge, capped at 6. Introduce a 500 ms visual warning before a pulse. Treat these as trial values for this concept. Record when players identify the cue and whether their input can complete within the remaining time. Tune around observed success and failure.

**Fairness.** Give every sector an occupiable entry cell and a reference route reachable with the minimum expected charge. Add a visible waiting cell before the first timed hazard. Test transitions with low charge and each reachable arrival phase. A repair detour can consume time or charge while the baseline route remains viable. Procedural ordering must preserve valid connections between adjacent sectors.

## Screen flow

```mermaid
stateDiagram-v2
    [*] --> Dock
    Dock --> Field: Deploy
    Dock --> Workshop: View shells
    Workshop --> Dock: Back
    Field --> Paused: Pause or lose focus
    Paused --> Field: Resume
    Paused --> Dock: End attempt
    Field --> Report: Run ends
    Report --> Field: Deploy again
    Report --> Workshop: Inspect unlock
    Report --> Dock: Back
```

| Screen | Layout and controls | Important states |
|---|---|---|
| Dock | Illustrated workbench, primary Deploy button, best repair score, compact controls hint and Workshop entry. The drone powers on in place when deployment starts. | First launch and returning player. A first launch starts with a short instruction beside the primary action. |
| Field | Board dominates. Charge pips, repair tally and pause sit in a narrow instrument panel. Touch controls remain reachable below the playfield. | Safe, warning, powered hazard, blocked movement, recharge, terminal ready, terminal spent and gate clear. |
| Pause | Dim field, current sector and explicit Resume and End Attempt controls. | Focus loss pauses the run. Returning to the page keeps the pause screen until the player resumes. |
| Report | Score, best, repairs, sector and failure reason. Highlight the causal tile in a compact frozen field preview. Deploy Again is the first action. | New best, low score, milestone unlocked, storage unavailable. |
| Workshop | Selectable chassis cards with badge, preview and visible milestone progress. | Equipped, earned, in progress. Back returns to the screen that opened it. |

## Art, motion and sound

- **Visual language.** Flat illustrated shapes, softly rounded geometry, deep navy floor, pale green safe signals, amber chevrons for warnings, red striped pulse areas and cream text. Give warning and danger distinct patterns at the smallest supported view.
- **Information order.** Drone, imminent hazards, route choices, charge and score. Reduce decoration around an active warning. Draw charging cells with a socket-shaped ring. Use a horizon-free composition with diagonal or circular detail inside the overhead grid.
- **Intro and transitions.** The opening image shows the dormant drone on a bench. On Deploy, its core lights, tools lock into place and the field takes focus. Keep first-run motion short. A repeated attempt goes directly into a ready state on the field.
- **Motion.** Lean the drone toward travel and brake into the destination cell. Warn, expand and retract the pulse hazard. Use a single lock indicator for a blocked move. For reduced motion, keep positional changes legible with immediate state changes and steady warning graphics.
- **Audio.** Build original short sounds for commands, charge contact, warning, repair complete and power-down. Use one low-threshold background layer with separate music and sound controls. Cue priority favors warnings over celebratory effects.
- **Initial asset list.** One drone body, three shells, one facility tileset, gate and pulse animations, charging pad, repair terminal, failure marker, five action sounds, two UI states per control, dock illustration and one wordmark. Each asset should have an owner and source record.

## Web implementation and proof

The workspace already contains a TypeScript, Vite and Phaser project. Keep the prototype modular enough to test movement and sector scheduling independently from rendering. Use the existing build and typecheck entry points. Build the first field with original placeholder shapes so the art can change independently of the interaction.

| Slice | Deliverable | Acceptance |
|---|---|---|
| 1. Graybox | Three hand-authored sectors, keyboard, touch controls, charge, one pulse hazard and a direct retry. | New players complete the first sector and can explain why a failed attempt ended. A blocked move never drains charge. Background and resume preserve board state. |
| 2. Skill loop | Seeded sector ordering, repair objectives, best score and deterministic replay for a given input sequence. | First repair scores once. Best updates once per valid result. The seed can reproduce reported sector order. |
| 3. Presentation | Original art, audio, dock, report and milestone workshop. | At phone and desktop sizes, players identify the avatar, next hazard, charge and retry. Reduced motion and muted audio preserve gameplay information. |
| 4. Launch candidate | Device tests, local save handling, input and rendering checks, optional analytics for measured gates. | Typecheck and production build pass. Touch and keyboard complete runs. Lost focus, storage failure, corrupted saves and repeated retry behave predictably. |

**Playtest questions.** Can a new player move within five seconds of reaching the dock? Can they explain why a pulse ended the run? Can they predict which tiles cost charge? Do optional repair detours add a genuine choice? Measure first deploy, first repaired terminal, death-cause recall and voluntary retries. Compare successes and failures for each test sector. Keep counts with the sample size so small tests stay interpretable.

**Commercial gate.** Treat €10,000 net as a target to validate after the game proves repeat play. Define the period and deductions before estimating. Estimate receipts using measured traffic, conversion or ad yield, then deduct applicable fees, production, acquisition and running costs. The baseline prototype has no ads, paid power, daily obligations or randomized payment mechanic. Test any later commercial addition against the pace of deploying again.
