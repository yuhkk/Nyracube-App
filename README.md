<p align="center"><img src="docs/assets/nyracube-banner.svg" alt="Nyracube — cube practice, at your pace" width="100%"></p>

<p align="center"><strong>Learn the moves. Understand the cube. Track your progress.</strong><br>An Android companion for beginner CFOP, notation practice and timed solves.</p>

<p align="center"><a href="https://github.com/yuhkk/Nyracube-App/releases/latest">Download</a> · <a href="docs/INSTALL.md">Installation</a> · <a href="README.de.md">Deutsch</a> · <a href="docs/BUILD.md">Build from source</a> · <a href="CHANGELOG.md">What’s new</a></p>

<p align="center"><img alt="Android 8 and newer" src="https://img.shields.io/badge/Android-8.0%2B-b8a5fa?style=flat-square&labelColor=202128"> <img alt="German and English" src="https://img.shields.io/badge/languages-DE%20%2F%20EN-b8a5fa?style=flat-square&labelColor=202128"> <img alt="GPL version 3 or later" src="https://img.shields.io/badge/license-GPL--3.0--or--later-b8a5fa?style=flat-square&labelColor=202128"></p>

## Three ways to practise

| CFOP | Notation trainer | Timer |
| --- | --- | --- |
| Understand the four steps through animated cubes, a short introduction and expandable explanations. | Turn notation into movements you can recognise and perform. | Time solves, generate scrambles and explore your progress. |
| Cross · F2L · 2-look OLL · 2-look PLL | Explore · Recognise · Read & turn | Sessions · splits · averages · charts |

## Understand each turn

Move forward and back at your own pace. Tap the cube’s left or right side to step through a sequence; use the narrow centre to play or pause. Hold the centre to reset. Notation, controls, cube size and playback speed are adjustable.

- **Cross:** seven animated examples with explanations.
- **F2L:** 41 cases in six categories, with category favourites and a single learning-status control per case. Tap to cycle the status; hold for direct selection.
- **Algorithm practice:** chunked learning, own verified variants, progressive recall hints, offline case scrambles and spaced reviews. [Trainer details](docs/CFOP-TRAINER.md).
- **2-look OLL / PLL:** ten orientation algorithms and six permutation algorithms.
- **CFOP introduction:** four tap-through slides on first entry, available again from the overview info icon. Each phase has an Understand dropdown with explanations, cube diagrams, learning steps and videos. The interactive example course is hidden for now.
- **Optional tutorials:** German and English explanations with before/after cube diagrams, followed by YouTube videos inside the app and named bookmarks that jump to saved moments.

## Build fluency in notation

Explore face turns, wide moves, slices and rotations. Identify an animated move in rounds of 5–50 questions, or read a move sequence and perform it on your own cube before revealing the check. Choose 1–20 moves and 1–50 rounds in Read & turn. When continuing, a dialog shows the exact inverse: preview it on screen or confirm that you have returned your own cube to its starting state. Done uses the same optional confirmation sound as a correct recognition answer. Audio and haptic feedback are optional.

## Make your practice measurable

The timer supports twelve puzzle types, inspection, penalties, phase splits, custom training types, sessions, history, averages and charts. Training scrambles and shortest-cross search support focused practice. Import or export backups and Cubench-compatible CSV files.

## Train with your Smartcube

Use the Bluetooth shortcut beside Settings to connect and align your cube. Connected cubes automatically activate live notation practice, continuous single-case algorithm repetitions and the 3×3 timer. Single-case and mixed guided practice support a connected cube. Gyro-capable models can drive the live cube orientation. Round and sequence lengths live in expandable settings; next-turn arrows are optional. Received face turns animate quickly without delaying validation or timing.

The connected timer guides the scramble, starts on the first solve move and stops at the solved state. It shows turns, TPS, defined fluency, detected CFOP phase times, recent attempts and averages. Optional inspection starts with a button; the first turn still starts solving and official +2/DNF boundaries apply. Smart analysis and move reconstruction survive JSON backup and restore. An information popup explains how these metrics are calculated.

Connections use a compact popup with an alignment button. The last selected device is remembered locally for easier reconnecting; device identifiers and protocol keys are excluded from backups. The menu uses the generic Smartcube name; the current Bluetooth drivers support GAN Gen2/3/4 devices, with hardware compatibility dependent on the model and firmware. [Setup and limitations](docs/SMART_CUBE.md).

## Calm by design

**Crystal** uses soft, translucent surfaces. **Black** offers a true-black background. Both support adjustable text and cube size, optional controls, turning sounds and haptics. Choose German, English or the device language in settings. One installation keeps the same progress and timer data across language changes.

The learning tools, timer and scramblers work offline. Only optional YouTube videos need internet. No account is required; training data is stored on your device. Video bookmarks are stored separately and are **not included in timer backups**. See [privacy](docs/PRIVACY.md).

## Install

Nyracube 1.0.0 requires Android 8.0 or later. Download the signed APK from the public release and follow the [installation and migration guide](docs/INSTALL.md). Android installs `com.nyracube.app` alongside the previous development app. Export a JSON backup in the old app and import it in 1.0.0 to transfer timer and learning data.

## Development

[Build from source](docs/BUILD.md) · [Release process](docs/RELEASING.md) · [Contributing](CONTRIBUTING.md) · [Translation guide](docs/TRANSLATING.md)

The signed APK and its matching Android source archive are built from the same revision. The source archive includes the build scripts and third-party notices.

## Credits and licence

The project uses **GPL-3.0-or-later**, retaining the existing upstream notices. The timer’s scramble and cross engine derives from **Cubench** by Nicolas Aubinet and contributors; FTO derives from **cstimer** by Shuang Chen and contributors. Preview components include **cubing.js**, **scramble-display** and **three.js**. GAN BLE packet decoding derives from **gan-web-bluetooth** by Andy Fedotov (MIT), bundled with **aes-js** and **RxJS** and their notices. Sources and licence notices are included under `vendor-source`, `third-party` and `web/vendor`. See [asset provenance](docs/ASSETS.md) for the supplied audio and [LICENSE.txt](LICENSE.txt).

Tutorials remain the work of their original creators and are played through YouTube’s official embedded player. Nyracube is an independent project.
