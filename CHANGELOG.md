# Changelog
 
## 1.0.0

- First public Android version of Nyracube. The app uses package `com.nyracube.app` and starts at Android version code 1.
- The first public version installs alongside the development app. Move your timer and learning data with JSON export and import.
- Includes the CFOP and notation trainers, timer, Smartcube and gyro support, and the existing German and English interface.

## 5.2.2 (development)

- Aligned the live Smartcube camera to show white up and green straight ahead when held in the reference position.
- Added connection help, long-press renaming and a Bluetooth shortcut beside the live cube. Simplified training controls and highlighted partial turns across Smartcube sequences.
- Kept a single, larger startup animation and added fast dropdown opening and closing motion.

## 5.2.1

- Restored classic CFOP render colours and simplified the case picker.
- Added local smartcube names, gyro reset help and reversible notation practice.
- Added mixed guided Smartcube practice, clearer streak dots and centred personal-best feedback.
- Polished dropdowns and added a brief startup logo animation.

## 5.2.0

- Train a physical case from its actual position, switch between guided practice and recall, and navigate with four identical turns. Show only the inverse moves during recovery.
- Save case sets with a target streak, case order, top colour and optional fading. Track clean personal records per case, including earlier results where the case can be identified, recent median, turns per second and attempts.
- Use green in front for both white-up and yellow-up notation, including physical setup and CFOP reference diagrams.
- Rename the main entry to CFOP Trainer. Give each case a direct training button and place Learning & variants beside playback options.

## 5.1.1

- Match the selected cross colour in the physical timer frame (U is white, F is green) when measuring new solves.

- Recognize the OLL training case from the recorded cube state at F2L completion. Offer a direct practice link after the solve and in its history entry.
- Show the four F2L pair intervals in the phase bar and compare current and best rolling averages. Saved 5.1.0 reconstructions support the same analysis.
- Use generic Smartcube connection errors, update the battery indicator in the open connection dialog and cache the scramble target during live timing.

## 5.1.0

- Automatically use a connected Smartcube in supported notation, single-case practice and 3×3 timer views. Keep the general multi-case CFOP trainer manual; fix the invalid queue case-title access.
- Simplify connection and reconnect to a compact blurred dialog with alignment, remembering the chosen device locally outside backups. Use generic Smartcube copy and a cube/wireless menu glyph.
- Animate received face turns with a short presentation-only queue. Make arrows optional and put rounds/moves in expandable settings. Preserve fixed notation cameras and rear-arrow occlusion.
- Rebuild the connected timer with guided scramble progress, automatic first/last move timing, live cube, optional inspection, penalties, TPS, quarter-turn counts, openly defined fluency, CFOP phase analysis, history, averages and recorded moves. Save analysis in JSON backups and remove stale analysis when raw time/scramble is edited.
- Order the hub as Notation, CFOP, Timer; show version 5.1.0 under the name and add the Bluetooth shortcut. Consolidate the case action with a remembered optional connection prompt.
- Preserve approved artwork, existing data and Android update signer. Validate with an encrypted test peripheral and no repeated gyroscope test.

## 5.0.1

- Give next-turn arrows a more visible, continuous orbit in the indicated direction (about six seconds per orbit).
- Render rear arrow segments before the cube and front segments afterwards. Rear faces now hide the arrow stroke, arrowhead and glow, retaining the portions that peek out around the cube.
- Keep inner-layer and whole-cube guide rings clear of the cube corners; calculate depth from the same static or quaternion-oriented camera. Preserve the fixed notation view, Bluetooth logic, training state and approved artwork.

## 5.0.0

- Add native Android BLE scanning, permissions and connection for the first GAN i4 implementation, with GAN Gen2/3/4 service detection, bundled AES packet decoding and real-state synchronization. Physical GAN i4 validation remains outstanding.
- Add first-start smart-cube onboarding, connection diagnostics, live state, gyro alignment and confirmed solved-state calibration. Preserve the existing three main modes and approved artwork.
- Add fixed-camera Smart Cube notation rounds (1–20 moves, 1–50 rounds), next-turn arrows, exact checking, inverse mistake recovery and gyro whole-rotation checking. Manual rotation fallback excludes personal bests.
- Add continuous smart algorithm repetitions, first/last move timing, a compact history chart and a personal-best toast with the existing optional quiz confirmation sound.
- Add per-mode switches and automatic 3×3 timer scramble/start/solved-state detection; interruption, stale packets and recovered moves cannot produce a clean record.
- Include smart preferences and local repetition times in learning backups. Add protocol fixtures, 59 algorithm checks and encrypted-peripheral UI tests. Retain the Android signing identity and existing local data.

## 4.2.5

- Apply selected CFOP symbol set 05: opaque fill slightly darker than the outline, with fine dark separators across adjacent marked stickers. Use the shared style for marked CFOP symbols.
- Fill the missing top-middle sticker on both visible side faces of Cross, including its category aliases. Retain all other marked-cell selections and cube geometry.
- Preserve the approved launcher icon, training behaviour, progress data and Android update identity.

## 4.2.4

- Apply approved app-icon variant 05 from the darker-interior selection: soften the added glow across the broad cube centre while retaining the outer light, original cube/N size, contours and top-face gradient.
- Keep the native vector, monochrome icon, app behaviour and update identity unchanged. Regenerate the transparent lighting layer, launcher preview and matching banner.

## 4.2.3

- Apply approved app-icon refinement 06: white halo plus a slightly stronger lilac glow fading further outward.
- Preserve the original cube/N vector geometry, size, background and themed monochrome icon. Add the lighting as a transparent adaptive foreground layer.
- Export the matching visible launcher preview and repository banner. Retain the selected underside camera from 4.2.2 and all app behaviour, data and Android update identity.

## 4.2.2

- Apply the selected camera from preview 08 to all underside views: azimuth 49 degrees within the existing face quadrant, elevation -22 degrees. The white underside tilts away and the shared edge moves slightly right compared with 4.2.1.
- Use the same approved perspective for explanation diagrams, animated Cross examples, thumbnails and help snapshots. Preserve smooth transitions, fixed notation views, existing data and the Android update identity.

## 4.2.1

- Apply the collected introduction wording and layout changes: Algorithms, revised OLL/PLL explanations, an Example label below the help text and notation advice above its button. Remove the closing-tap note.
- Remove visible text under all before/after lesson illustrations, retaining accessible figure descriptions.
- Adjust underside cameras consistently: move right-offset shared edges the same distance left and add eight degrees of downward viewing tilt. Prepare player cameras once to preserve smooth interpolation and correct moves.
- Regenerate the vector diagrams from the same camera helper. German and English updated together; existing progress, icon, audio and Android signing identity retained.

## 4.2.0

- Show a four-slide introduction on first CFOP entry; reopen it with the overview header info button. Keep only algorithm training below the phase cards.
- Consolidate diagrams, explanations, step lists, general tips and video entries in each phase/subcategory Understand accordion. Hide the former standalone explanation page and interactive course entry.
- Open selected tutorial videos in the existing isolated in-app player, retaining bookmarks and omitting duplicate lesson copy. Add the validated native video-to-section route.
- Add the requested read-and-turn setup hint. Show plain notation without positional background highlighting.
- Open the inverse-path dialog when advancing or rating a forward sequence. Preview the exact inverse or explicitly confirm the physical reset before continuing. Done uses the existing correct-answer sound toggle and recording.
- Build quiz choices from the same move family and matching turn size where possible, eliminating unique half-turn/wide/slice/rotation answer cues.
- Preserve DE/EN, theme and layout settings, practice data and backup compatibility, including the saved introduction flag.

## 4.1.1

- Rename the overview entry, title and menu destination to Understand beginner CFOP.
- Move the ordered Cross/F2L/OLL/PLL introduction directly onto the page and remove the information popup.
- Use the requested German introduction and learning advice, with the expanded CFOP name in bold and equivalent English copy.
- Simplify the notation entry to its title alone.
- Preserve existing training behaviour, videos, progress, icon and Android update identity.

## 4.1.0

- Replace fixed read-and-turn modes with 1–20 moves, 1–50 rounds and a collapsed movement selector. Preserve legacy choices and backup compatibility.
- Generate an exact inverse for every sequence, including wide/slice/whole-cube moves; keep both paths on the same fixed-view player and advance only after the return path. Rounds now end at the configured count.
- Add compact single-case setup without group/source selection; keep the chosen variant, show the solution and chunks directly, and leave mixed recall rounds available.
- Expand Beginner CFOP with a notation-first entry, a clearly distinguished learning order and a non-mandatory pacing guide.
- Add eight app-native before/after illustrations and original bilingual explanations above the existing videos; add concise general advice. Both the main interface and Android embedded video screen use the same content.
- Record finger/hand-position demonstrations as a future idea; no hand-animation feature is included.
- Keep existing learning data, icon and Android update signature.

## 4.0.3

- Keep the same camera and canonical starting cube in all notation modes, for face/wide/slice/whole-cube moves and between tasks. Whole-cube x/y/z moves still animate correctly.
- Short taps cycle New → Learning → Known directly. A one-time introduction explains the control; holding opens direct selection with one short haptic pulse, respecting haptic settings. Cancelling/scrolling never activates the hold or cycles a state.
- Use one right-pointing chevron for all navigation buttons. Text buttons keep the chevron fixed at the right; icon-only movement controls stay centred.
- Convert physical recall and course scrambles to white-up / green-front / red-right notation, verify the resulting cube state, then explain the x2 hold change into the unchanged teaching view.
- Simplify cancelling adjacent setup turns without changing the target state. Remove the two requested practice notes.
- Retain the saved status introduction in backup/restore and preserve the Android update-signing identity.


## 4.0.2

- Use one filled grey/yellow/green status button at the top right of each case and player: open circle, learning progress ring and known check. Remove the separate practised tick and lower status chips; preserve explicit states and migrate older unclassified ticks once.
- Move the sole collection-level algorithm-training entry below the Beginner CFOP explanation on the CFOP overview.
- Replace native trainer and language selectors with matching in-app dialogs and a blurred backdrop.
- Allow combined F2L/OLL/PLL selection, including partial group states and an empty selection; synchronise category checkboxes.
- Move practice timing into the main selection card. Put physical practice (on by default), progressive hints and case source into a collapsed Other settings section; remove the requested explanatory copy.
- Patch setup controls, status marks, favourites, quiz setup and timer settings in place. Preserve cube position, DOM, focus, scroll and expanded sections.
- Preserve local learning and backup compatibility. Selecting a different language preference with the same resolved language no longer reloads the app.


## 4.0.1

- Apply the selected launcher icon variation 06: a restrained violet radial halo on black, with the original lavender cube contour and small N.
- Keep the left third of the upper diamond fully lavender before fading toward the right corner. SVG and Android adaptive gradients share the same stops.
- Update the icon export and documentation artwork; retain existing themed-icon silhouette, navigation glyphs and update-signing identity.


## 4.0.0

- CFOP learning and recall rounds for all 57 F2L/OLL/PLL cases: learning status, group/individual selection, mixed pools and due reviews.
- Concealed algorithms with progressive move/chunk hints; reveal a solution without replacing the canvas. Hint navigation never turns the cube or skips tasks.
- Curated chunks and intermediate-state repeat, recognition cues, selected similar-case comparisons and concise learning tips.
- Editable additional algorithm variants, strict notation parsing, stage/protected-region verification and per-formula progress; originals retained.
- Verified offline physical-case scrambles via the existing native solver, with varied setups and explicit starting orientation.
- Self-rated recall, delayed-success review intervals, optional separate practice timing and difficulty notes. No automatic physical-cube verification.
- Learning data, custom formulas and review history included in existing backup/restore; older practised marks retained separately.
- Smaller practised ticks fixed at the same position across cards and player titles; responsive Crystal/Black UI in German and English.
- Existing package and update-signing identity retained. Android only.

## 3.9.1

- User-initiated YouTube, Google sign-in and Google help links can open in a browser-controlled Custom Tab instead of being silently blocked.
- Blocked/failed embeds show a recovery link for the same video, retaining a known playback timestamp. No extra recovery link is shown during normal playback.
- Error messages no longer assume that every blocked player is an uploader restriction; YouTube verification and sign-in may also be involved.
- Sign-in stays outside the app-controlled WebView. No account cookies or credentials are copied into Nyracube; YouTube verification is not bypassed or disabled.
- German and English recovery UI; Android browser and URL-policy regression tests.

## 3.9.0

- German and English in one Android app, with system-language detection and a persistent language selector.
- English learning screens, 37 course lessons, notation instructions, timer options, video controls and bookmarks.
- Existing moves, cube states, learning progress, timer storage and update-signing identity preserved.
- Android-only GitHub source layout, bilingual project documentation and build/release workflows.
- Signing keys excluded; CI builds unsigned without generating a new release identity.

## 3.8.0

- Course setup popup with an equivalent 19-move preparation scramble.
- CFOP introduction in an info dialog.
- Named, editable per-video YouTube bookmarks.

Earlier development notes: [German history](docs/DEVELOPMENT_HISTORY.de.md).
