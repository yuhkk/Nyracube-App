# CFOP learning and recall training

Nyracube 4.0 adds a local learning layer to the existing cube player. It covers the 41 F2L, 10 beginner OLL and 6 beginner PLL cases. Cross remains a set of planning examples.

## Using it

Open the Beginner CFOP overview and choose **Train algorithms** below the explanation entry. Choose groups, learning cases, hand-picked cases, a mix, or due reviews. A mixed pool adds up to three new cases alongside current learning and known cases. Round length is 5–50 tasks. Physical-cube practice defaults on. Practice-time measurement is optional and defaults off. Timing is in the main selection card; physical practice, hint mode and case source are in the collapsed Other settings section.

- During recall, the case name and algorithm are concealed. Right reveals a move or chunk; left hides the last hint. The cube stays still. Using a hint remains recorded even if it is hidden again.
- Open the solution to use the normal cube controls. Left/right step through moves; centre toggles play/pause and holding centre resets. This does not navigate tasks.
- Rate the attempt **Not yet**, **With help** or **Confident**, based on recall *before* revealing. A hint disables Confident for that attempt. Ratings are self-reported; the app has no physical-cube verification.
- Repeat a chunk from its actual intermediate state. Tap a side, play, reset or leave the view to stop repeating it.
- Difficult cases return later in the round where space permits. Rounds keep their chosen length; a retry replaces a later task.

## Learning one selected case

Choose **Train this case** in a case player's Learning & variants section. The compact setup retains that exact algorithm variant and omits phase, group, case-source and hint selectors. Round length and timing remain available, with physical practice in Other settings. Global mixed-training selections are preserved.

Training a pool containing just one case goes directly to the solution after any physical setup. The formula is visible, the chunk list starts expanded, and repetitions use the same initial alignment. There is no concealed recognition question when the case is already known in advance. Self-ratings refer to the user's own repetition; viewing the app does not verify execution or memory. Mixed pools continue to use concealed recall and progressive hints.

## Status and algorithm identity

**New / Learning / Known** belongs to a case and its algorithm fingerprint. A filled grey circle, yellow progress ring or green check occupies the top right of its card and player. A short tap cycles through New → Learning → Known; the first short tap instead shows a brief introduction without changing the state. Holding the button opens the direct selection and produces one short vibration when enabled. Scrolling cancels the hold; releasing after a hold does not also cycle the status. The introduction flag is backed up. There is one status control; the old separate practised indicator and lower text chip have been removed. On the 4.0.2 migration, an old practised tick becomes Known only if there is no explicit per-formula status. Explicit New/Learning/Known records and attempt history take precedence. Legacy fields are retained for backup compatibility. Cross examples share these marks but stay outside recall rounds.

The single algorithm-training entry is on the Beginner CFOP overview, below the explanation entry. F2L/OLL/PLL filters can be combined; their group checkboxes stay synchronised. No selected groups means no cases.

Original formulas stay available. Add a custom variant in **Learning & variants → Custom algorithm & default**. Parentheses define chunks; without parentheses the formula is one chunk. The parser accepts face, wide, slice and whole-cube moves, including typographic primes, and rejects unknown input or more than 100 moves. Validation checks the representative case against the stage's goal and protects completed regions. It accepts a final U alignment for PLL. It does not optimise the sequence or prescribe fingertricks.

A genuinely changed formula gets independent learning history. The same normalised formula can share history when only its label or chunk boundaries change. Removing a custom variant keeps its historical records; adding it again restores that formula's history. Resetting learning progress clears attempts/statuses while preserving custom algorithms, preferred variants and trainer preferences.

## Offline scrambles

Every physical task starts from a solved cube held **white up, green front, red right**, matching the timer. Apply the displayed scramble. For yellow-up training, roll the cube half a turn around the front face (z2), leaving green in front and orange on the right. For white-up training, keep the setup holding. The same physical-setup convention applies to the interactive course. The native existing 3×3 two-phase solver constructs an exact scramble, with a varied prefix and random U alignment. The notation is conjugated into the white/green holding, cancelling adjacent turns are simplified, and a second sticker-model check verifies the complete result after the x2 hold change before the UI displays it. An invalid response is rejected, with retry or on-screen practice available.

These are training case setups, not WCA random-state competition scrambles. Different sequences may lead to the same case; a setup is not guaranteed to conceal all clues from an expert. Each next setup requires a solved physical cube in the stated white/green holding. A valid custom algorithm may finish just the requested stage, so always check that the next setup starts solved.

## Review schedule

The local, deliberately simple schedule uses the user's rating:

| Rating | Next suggested review |
| --- | --- |
| Not yet | 10 minutes |
| With help | 4 hours |
| Confident | 1, 3, 7, 14, then up to 30 days |

Repeated confident ratings in the same sitting do not raise the spacing level. A confident recall after at least eight hours counts as delayed success. Two such successes offer, but never force, **Known**. The next session's setup offers a short check of up to three due cases. Manually marked Known cases are eligible for a first review. The schedule is a product heuristic, not a scientifically calibrated learning or skill score.

Learning tips emphasise case recognition, chunking, explanation, retrieval, spacing, mixing small groups, accurate then fluent movements, consistent finger movements and transfer to full solves. They do not claim that slow practice prevents motor learning.

## Storage and compatibility

Trainer data is stored under `cfop.trainer.v1.cfopPractice` (schema 2 since 4.0.2). The physical-practice default is applied once during that migration; subsequent user opt-outs are preserved. It is included in the existing JSON backup and validated on restore, alongside existing settings and learning progress. Restoring a pre-4.0 backup keeps the new local trainer data if the backup has no trainer field. Timed attempts stay separate from the full-solve timer database. The clock pauses when the app is backgrounded, a dialog/menu opens, or settings are visited. It does not automatically resume cube playback.

New code is isolated in `web/cfop-practice.js`, `web/cfop-practice-ui.js`, `web/practice.css` and `PracticeScrambler.java`. The existing exact sticker model and player handle all animations; the same canvas is retained between recall, solution and tasks. German source strings generate English assets through the existing locale build.

## Verification

- Model checks cover all 57 cases, original variants, four U alignments, protected goals, parsing, independent native cubie numbering, custom revisions, records and review intervals.
- Native tests execute the real TimerProvider/ThreeSolver and verify all 57 generated scrambles against complete sticker states; invalid parity and orientation are rejected.
- UI checks cover status/variants, hints without motion, retained canvas, ratings, selected pool activation, chunk repeat/hold reset, English/Black/large text, stable status-button geometry, settings/background state and actual JSON backup restore.
- JVM tests use Android Context/resource doubles. Browser tests exercise the web UI and native request bridge; they are not physical Android-device tests.

Notation training keeps a fixed camera (phi 35°, elevation 34°) and a fresh canonical starting cube. This changes the viewpoint only; the actual moves, including x/y/z whole-cube rotations, retain their mathematical meaning.

Since 4.2, the first-entry CFOP slideshow is replayable from the overview header info icon. The saved `cfopIntroSeen` flag is included in app backup/restore. Explanations and video entries are consolidated in each phase/subcategory Understand dropdown; the former standalone course entry is not shown.
