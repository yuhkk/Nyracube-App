# Privacy / Datenschutz

Nyracube does not require an account. The app stores learning progress, preferences, timer sessions and solves locally in its Android WebView storage. Files are read/written only through user-selected Android system file dialogs. This source contains no analytics or advertising SDK integrated by Nyracube.

The manifest requests `VIBRATE` for optional haptics and `INTERNET` for optional YouTube tutorials. Optional Smart Cube support uses `BLUETOOTH_SCAN` and `BLUETOOTH_CONNECT` on Android 12+, requested only when you start scanning. On Android 8–11, BLE discovery requires the legacy Bluetooth permissions and runtime fine-location permission (all capped at Android 11). The app does not request device location data; BLE results are used only to find and connect to a supported cube. Learning screens and timer work offline; the main training WebView blocks external network requests. Online videos use a separate WebView without a native JavaScript bridge.

Opening a video section connects to YouTube and related delivery services. YouTube may process network/device data, use cookies or show advertising according to its own policies. Nyracube does not download or redistribute the video files.

Video bookmarks are stored separately on the device and are not included in the current timer/learning backup. A backup or CSV that a user exports can contain solve times, scrambles, session/training names, notes and settings; share it deliberately.

**Deutsch:** Fortschritt, Einstellungen und Timerdaten bleiben lokal. Kein App-Konto und kein von Nyracube eingebautes Analyse-SDK. Nur beim Öffnen der optionalen Videoansicht verbindet sich die App mit YouTube. Videolesezeichen sind separat gespeichert und derzeit nicht Teil des Timer-Backups. Exportierte Backups können persönliche Notizen und Trainingsdaten enthalten.

## Browser recovery for blocked videos

YouTube, Google account and Google help links initiated by the user may open in a Custom Tab provided by the device’s browser. It uses the browser’s own cookies and account state; Nyracube cannot read those cookies, passwords or the sign-in page. A browser without Custom Tabs support may open a normal browser page, and an ordinary app-link handler such as YouTube can be used as a final fallback. Browser/Google privacy policies apply there. The embedded WebView and browser have separate sessions: signing in through the browser does not automatically sign the embedded player in.

## Smart Cube

Cube state, received moves, battery and gyro orientation are processed on the device. Repetition records and Smart Cube preferences are stored locally and included in learning backups. The last selected device identifier and display name are remembered in a separate local preference for reconnecting. They, scanned addresses, the active Bluetooth session and protocol key material are not exported in backups. JSON timer backups include recorded turns, their relative timing and derived phase/fluency analysis; CSV retains its existing fields. The optional copied diagnostic summary omits Bluetooth addresses and keys. There is no Smart Cube account or cloud service. Connections close when the app goes into the background to prevent unnoticed moves and invalid timing.

**Deutsch:** Die Bluetooth-Suche startet erst auf deinen Wunsch. Würfelstellung, Züge und Ausrichtung werden lokal verarbeitet. Smartcube-Einstellungen und Trainingszeiten werden im Lernbackup mitgesichert; Geräteadressen und Verbindungsschlüssel nicht. Die zuletzt gewählte Gerätekennung wird separat und nur lokal zum Wiederverbinden gemerkt. JSON-Timerbackups enthalten auch aufgezeichnete Züge, relative Zugzeiten und abgeleitete Phasenwerte. Die kopierbare Diagnose enthält keine Geräteadresse. Unter Android 8–11 kann zusätzlich die systembedingt erforderliche Standortfreigabe nötig sein.
