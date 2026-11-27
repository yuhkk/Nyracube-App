<p align="center"><img src="docs/assets/nyracube-banner.svg" alt="Nyracube — Würfeltraining in deinem Tempo" width="100%"></p>

<p align="center"><strong>Züge verstehen. Sicher drehen. Fortschritt sehen.</strong><br>Dein Android-Begleiter für Beginner CFOP, Zugnotation und Zeitmessung.</p>

<p align="center"><a href="https://github.com/yuhkk/Nyracube-App/releases/latest">Download</a> · <a href="docs/INSTALL.md">Installation</a> · <a href="README.md">English</a> · <a href="docs/BUILD.md">Selbst bauen</a> · <a href="CHANGELOG.md">Neuigkeiten</a></p>

## Smartcube und automatische Auswertung

Der Bluetooth-Button neben den Einstellungen öffnet die kompakte Verbindung. Nach dem Verbinden verwenden passende Bereiche den Würfel automatisch: Notationsfolgen, einzelne Algorithmen und der 3×3-Timer. Der gemischte CFOP-Abruftrainer bleibt manuell. Runden und Zuganzahl liegen in aufklappbaren Einstellungen. Zugpfeile lassen sich ausschalten; empfangene Drehungen werden kurz animiert, ohne die Messung zu verzögern.

Der Timer begleitet den Scramble und startet mit dem ersten Lösungszug. Sobald der Würfel gelöst ist, stoppt die Messung. Zugzahl, TPS, Drehfluss, erkannte CFOP-Phasen, Verlauf und Durchschnitte erscheinen darunter. Optional startest du eine Inspection; der erste Zug startet weiterhin die Lösung, mit +2/DNF an den offiziellen Grenzen. Die Definition der Kennzahlen findest du im Info-Popup. JSON-Backups sichern auch die Auswertung und aufgezeichneten Züge.

„Diesen Fall trainieren“ startet bei Verbindung direkt die fortlaufende Wiederholung. Ohne Verbindung fragt ein kleines Popup nach; diesen Hinweis kannst du ausschalten. Der zuletzt gewählte Würfel wird lokal für die nächste Verbindung gemerkt. Gerätekennung und Verbindungsschlüssel landen nicht im Backup. Die Oberfläche heißt allgemein Smartcube; die vorhandenen Treiber unterstützen derzeit GAN Gen2/3/4. Andere Marken benötigen eigene Treiber.

## Algorithmen lernen und abrufen

Für F2L, OLL und PLL gibt es Lernstatus, eigene geprüfte Varianten, Abschnitte zum Wiederholen und gemischte Abrufrunden mit schrittweisen Hilfen. Passende Mischfolgen werden offline berechnet und geprüft. Wiederholungen richten sich nach deiner Selbsteinschätzung; die optionale Übungszeit bleibt vom Solve-Timer getrennt. Alle neuen Lerndaten sind im App-Backup enthalten. Oben rechts zeigt ein grauer, gelber oder grüner Symbolbutton den Lernstatus. Frühere Haken werden übernommen, sofern kein ausdrücklich gewählter Lernstatus vorliegt.

## Drei Modi, ein Begleiter

| CFOP | Notationstrainer | Stoppuhr |
| --- | --- | --- |
| Animierte Würfel, eine kurze Einführung und aufklappbare Erklärungen. | Züge kennenlernen, wiedererkennen und am eigenen Würfel anwenden. | Lösezeiten messen, Scrambles erzeugen und Fortschritte verfolgen. |
| Cross · F2L · 2-Look OLL · 2-Look PLL | Kennenlernen · Erkennen · Lesen & Drehen | Sessions · Zwischenzeiten · Durchschnitte · Diagramme |

## Jeder Zug in deinem Tempo

Links auf den Würfel tippen: zurück. Rechts: weiter. Die schmale Mitte spielt oder pausiert; gedrückt halten setzt zurück. Geschwindigkeit, Würfelgröße, Notation und Bedienfelder kannst du anpassen.

- **Cross:** sieben animierte Beispiele und Erklärungen.
- **F2L:** 41 Fälle in sechs Kategorien; Unterkategorien lassen sich favorisieren.
- **2-Look OLL und PLL:** zehn OLL- und sechs PLL-Algorithmen.
- **CFOP-Einführung:** vier Slides beim ersten Öffnen, später über das Info-Icon erreichbar. Die Erklärungen, Lernschritte, Würfelbilder und Videos stehen direkt in den Verstehen-Dropdowns.
- **Lernvideos:** deutsche und englische YouTube-Erklärungen direkt in der App, mit benannten Sprungmarken.

## Zugnotation und Timer

Lerne Ebenen, breite Züge, Slices und Würfelrotationen. Übe das Erkennen mit 5–50 Aufgaben oder lies eine Folge, drehe sie selbst und decke anschließend die Kontrolle auf. Bei Lesen & Drehen wählst du 1–20 Züge und 1–50 Runden. Beim Weitergehen zeigt ein Popup den korrekten Rückweg. Sieh ihn am Bildschirm an oder bestätige, dass du deinen Würfel zurückgesetzt hast. „Geschafft“ nutzt den optionalen Bestätigungston aus dem Erkennen-Modus. Ton und Haptik sind optional.

Der Timer unterstützt zwölf Puzzles, Inspection, Strafen, Zwischenzeiten, eigene Trainingsarten, Sessions, Verlauf, Durchschnitte und Diagramme. Trainings-Scrambles, Cross-Suche, Backups und Cubench-CSV ergänzen das Üben.

## Deine Oberfläche, deine Sprache

**Crystal** für milchige, teils transparente Flächen oder **Schwarz** für einen echten schwarzen Hintergrund. Text- und Würfelgröße, Bedienelemente, Ton und Vibration sind einstellbar. Deutsch und Englisch stecken in derselben App; die Sprache folgt auf Wunsch dem Gerät. Fortschritt und Zeiten bleiben beim Sprachwechsel erhalten.

Training, Timer und Scrambler funktionieren offline. Nur die optionalen YouTube-Videos brauchen Internet. Kein Konto erforderlich. Daten bleiben auf deinem Gerät. **Videolesezeichen sind separat gespeichert und derzeit nicht im Timer-Backup enthalten.** [Datenschutz](docs/PRIVACY.md)

## Installieren und aktualisieren

Nyracube 1.0.0 benötigt Android 8.0 oder neuer. Paket `com.nyracube.app` lässt sich parallel zur bisherigen App installieren. Übertrage Zeiten und Lernfortschritt per JSON-Backup. [Installationshinweise](docs/INSTALL.md)

Die Android-Version unterstützt kompatible GAN Gen2/3/4 Smartcubes. [Kompatibilität und Einrichtung](docs/SMART_CUBE.md)

Wenn YouTube eine Einbettung blockiert oder eine Prüfung verlangt, gibt es einen Ausweichweg zum Browser-Player. Die Anmeldung läuft im Browser. [Hinweise zur Videowiedergabe](docs/VIDEO_PLAYBACK.md).

## Mitentwickeln

[Bauen](docs/BUILD.md) · [Updates veröffentlichen](docs/RELEASING.md) · [Übersetzungen](docs/TRANSLATING.md) · [Beitragen](CONTRIBUTING.md)

Änderungen werden über Commits und Pull Requests versioniert. GitHub Actions prüft Modelle, Sprachen und Oberfläche und baut eine unsignierte Prüf-APK. Ein separater Workflow kann mit privaten Secrets eine signierte APK und einen Release-Entwurf erzeugen. Der private Updateschlüssel gehört nicht ins Repository.

## Quellen und Lizenz

**GPL-3.0-or-later**, mit den bisherigen Lizenz- und Autorenhinweisen. Timer-/Cross-Engine: **Cubench** von Nicolas Aubinet und Mitwirkenden. FTO: **cstimer** von Shuang Chen und Mitwirkenden. Vorschau: **cubing.js**, **scramble-display**, **three.js**. Quellen und Lizenztexte sind beigefügt. [Audio-Herkunft](docs/ASSETS.md) · [Lizenz](LICENSE.txt).

Die Lernvideos gehören ihren jeweiligen Urhebern und laufen im offiziellen YouTube-Player. Nyracube ist ein unabhängiges Projekt.

Die CFOP-Einführung erscheint beim ersten Öffnen als vierteilige Slideshow und bleibt über das Info-Icon erreichbar. „Cross verstehen“, „F2L verstehen“ usw. bündeln die Erklärungen, Würfelbilder, Lernschritte, allgemeinen Tipps und Videos direkt in den jeweiligen Dropdowns. Der interaktive Beispielkurs ist vorerst ausgeblendet.
