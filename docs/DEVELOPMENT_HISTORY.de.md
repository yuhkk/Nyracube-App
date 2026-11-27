> Historische Entwicklungsnotizen der privaten Android-Ausgaben. Der erwähnte Ordner `signing/` ist ausdrücklich **nicht** Bestandteil dieses GitHub-Quellpakets. Aktuelle Anleitungen stehen in BUILD.md und RELEASING.md.

# Nyracube · Android 3.8.0

Persönlicher Würfeltrainer in Crystal oder Schwarz: Beginner CFOP, Notationstrainer und Stoppuhr funktionieren offline; die optionalen YouTube-Lernvideos benötigen Internet. Android 8.0+, Paket `legacy-package`, Versionscode 23.

## Installation als Update

Die separat bereitgestellte `Nyracube_3.8.0.apk` direkt über die bestehende App installieren. Das kompakte Projektarchiv enthält den vollständigen Quellcode ohne eine zusätzliche APK-Kopie. Nicht vorher deinstallieren. Paketname, Signaturschlüssel, WebView-Ursprung, Timer-Datenbank und Speicherschlüssel bleiben unverändert. Bisherige Einstellungen, Fortschritte, Favoriten und Zeiten werden übernommen.

## Neu in 3.8.0: vorbereiteter Würfelkurs und Video-Lesezeichen

- Der Kurseintrag heißt genau **Erkläre es mir interaktiv am Würfel**. Der bisher ständig sichtbare Text zur Videoauswahl steht jetzt im neuen Infobutton neben der Lernüberschrift. Dessen Popup erklärt die Reihenfolge **Cross → F2L → OLL → PLL**, das Ziel jedes Schritts und die deutsche/englische Videoauswahl.
- **Von vorn beginnen** (ebenso das Cross-Kapitel ab Schritt 0) öffnet zuerst ein Vorbereitungs-Popup. Der deutlich hervorgehobene Hinweis erklärt, dass zum Mitmachen exakt diese Mischfolge an einem zunächst gelösten Würfel ausgeführt werden muss. Haltung: Gelb oben, Blau vorn, Rot rechts. Die Folge lässt sich kopieren. **Bereit – Kurs starten** öffnet den Kurs, **Nur in der App ansehen** erlaubt bewusstes Zuschauen ohne physischen Aufbau. Zurück/Escape schließt das Popup. Der frühere Mischfolgeblock unter der Kapitelübersicht entfällt.
- Die vorbereitende Mischfolge hat jetzt **19 statt 64 Züge**, ohne Drehungen des ganzen Würfels. Eine vertiefte min2phase-Suche auf derselben Ausgangsstellung ergab diese Folge; sie ist nicht als mathematisch kürzestmögliche Lösung ausgewiesen. Ausgangsstellung, vollständige 37 Lernschritte, Maskierungen und alle Zwischenstände bleiben unverändert. Eine unabhängige cubing.js-Referenz und der Vergleich mit der ausgelieferten 3.7.1-Version prüfen die Gleichheit; alle 64 Lernzüge bleiben erhalten.
- Unter jedem YouTube-Player gibt es **Stelle merken**. Die aktuelle Position wird erfasst und das Video pausiert, während Name und optional Zeit (z. B. `1:23`) eingetragen werden. Ein Tipp auf ein gespeichertes Lesezeichen springt zur Position und startet genau dieses Video; der andere Player pausiert. Über den Stift lassen sich Name/Zeit ändern oder das Lesezeichen entfernen. Einträge sind nach Zeit sortiert, bis zu 100 pro Video.
- Video-Lesezeichen werden lokal pro Video im bereits bestehenden separaten Video-WebView-Ursprung gespeichert (`nyracube.video.bookmarks.v1.VIDEO_ID`). Sie bleiben bei Kategorienwechsel, Schließen und App-Updates mit gleicher Installation erhalten. **Der bestehende Timer-/Lern-Backup-Export enthält diese separaten Videolesezeichen derzeit nicht.** Namen werden beim Anzeigen maskiert; ungültige Zeiten, beschädigte Daten und fehlgeschlagene Speicherung werden behandelt. Die Videoseite bekommt weiterhin keine native Datenbrücke, keine zusätzlichen Berechtigungen und keinen Zugriff auf die Trainingsdaten.
- Der Satz **Internet erforderlich. Die Player verbinden sich mit YouTube.** entfällt aus den Videoübersichten; ebenso der entsprechende Text der Browser-Vorschau. Die Hinweise im Über-Bereich bleiben bestehen. Originalplayer, eigene YouTube-Verknüpfung, Vollbild und Pausieren im Hintergrund bleiben erhalten.

Prüfungen: `node tests/course-onboarding.test.cjs` prüft die neuen Popups, 19-Zug-Folge, Kopieren, beide Startmöglichkeiten, Fokus, Zurück und kleine/große Anzeigen. `node tests/video-bookmarks.test.cjs` prüft die tatsächliche neue Lesezeichen-Implementierung: Zeit erfassen, Speichern, Umbenennen, Entfernen, gezieltes Seek/Play, Speicherung über Neustart/Kategorien hinweg, Fehlzeiten, Quota-Fehler und Escaping. YouTube-API/Medien werden dabei simuliert. Ein ergänzender Live-Test mit der echten YouTube-API im Desktop-Chromium erfasste die Position, speicherte ein benanntes Lesezeichen und las nach dem Anspringen exakt 83 Sekunden zurück. Eine tatsächliche Medienwiedergabe wurde dadurch nicht bestätigt. Die vorhandenen Kursmodell-, 37-Schritte-, Übergangs- und Playerprüfungen ergänzen dies. Das APK wird mit dem bestehenden Schlüssel und Paketnamen als Versionscode 23 gebaut. Physische Android-Medienwiedergabe wurde hier nicht getestet.

## Neu in 3.7.1: Player direkt in der Videoübersicht und Ladefehler behoben

- Ein Tipp auf Cross, F2L, OLL, PLL oder Allgemeine Tipps in der Lernübersicht öffnet unmittelbar die zwei offiziellen YouTube-Player dieser Kategorie. Beide Iframes sind bereits beim Aufbau vorhanden; YouTube lädt seine Vorschaubilder und Original-Bedienung direkt darin. Kein zusätzlicher Klick auf eine Videokarte, keine separate Einzelvideo-Seite und kein zusätzlicher „In YouTube öffnen“-Button. Vollbild und YouTube-Verknüpfungen gehören zum Originalplayer.
- Ursache des gemeldeten Fehlers `net::ERR_HTTP_RESPONSE_CODE_FAILURE`: Der alte native Ressourcenfilter blockierte `data:`-Requests, obwohl Android beim Laden des lokalen HTML über `loadDataWithBaseURL` intern solche Requests erzeugen kann. Der neue Weg verwendet **kein loadData**: `loadUrl(https://legacy-package/tutorials/SECTION)` und `TutorialPageClient` liefern das gebündelte Dokument direkt mit HTTP 200 aus. Diese lokale Adresse wird nicht aus dem Internet abgerufen. Der Paket-Ursprung und `strict-origin-when-cross-origin` erhalten den erforderlichen HTTP-Referer.
- Der dedizierte Online-WebView enthält weiterhin **keine JavascriptInterface**. Datei- und Content-Zugriff sowie gemischte HTTP-Inhalte bleiben abgeschaltet; private/ungültige lokale Pfade werden gesperrt. HTTPS-, `data:`, `about:` und `blob:`-Ressourcen der Webansicht werden korrekt behandelt. Die eigentliche lokale Trainingsoberfläche und ihre Datenbrücke bleiben unverändert vom Internet getrennt.
- Kein Video startet von allein. Beim Start eines Videos pausiert der andere Player. Hintergrundwechsel pausiert beide; falls die API noch nicht bereit ist, werden die Frames bis zur Rückkehr entladen, damit kein Ton weiterläuft. Beim Zurückkehren bleibt Autoplay aus. Zurück verlässt zuerst Vollbild, dann die Kategorie und kehrt direkt zur Lernübersicht zurück. Crystal/Schwarz und die gewählte Schriftgröße werden übernommen.
- Die offizielle native YouTube Android Player API wurde eingestellt. Wie von YouTube für Android vorgesehen, wird der aktuelle offizielle IFrame-Player in einem OS-WebView eingebettet; die sichtbaren Videobedienelemente stammen vollständig von YouTube.

Prüfungen: `python tests/tutorial-native.test.py` führt den tatsächlichen `TutorialPageClient` gegen Android-Request/Response-Doubles aus, prüft HTTP 200 für das lokale HTML, die zuvor fälschlich gesperrten `data:`-Ressourcen, Videoressourcen, Origin-/Referrer-Header und den Schutz privater Pfade. `node tests/tutorial-player.test.cjs` verwendet das tatsächliche Zwei-Player-HTML mit dessen CSP und prüft alle zehn Iframes, Referer, Playerparameter, Mindestgröße, Hintergrundwechsel, alleinige Wiedergabe, API-Ausfall und Wiederholung (YouTube-API/Medien simuliert). `node tests/tutorial-ui.test.cjs` prüft die direkte Kategorieöffnung ohne Einzelvideo-Klick und den bisherigen interaktiven Kurs. APK und Update-Signatur werden gegen die bestehende 3.7.0-Version geprüft. Zusätzlich wurden alle zehn echten YouTube-Iframes im Desktop-Chromium mit der tatsächlichen HTML-Seite und CSP live geprüft: alle Player melden Bereitschaft, laden ihre originalen Vorschaubilder und zeigen die Original-Play-Taste. Ein kurzer Wiedergabeversuch blieb in der Testumgebung im Pufferzustand; eine tatsächlich laufende Medienwiedergabe ist dadurch nicht bestätigt. **Ein physisches Android-Gerät wurde hier nicht getestet.**

Primärdokumentation (12.11.2026): https://developer.android.com/reference/android/webkit/WebViewClient, https://developers.google.com/youtube/terms/required-minimum-functionality, https://developers.google.com/youtube/terms/revision-history.

## Neu in 3.7.0: CFOP-Lernvideos

- **Erkläre mir Beginner CFOP** öffnet die Lernübersicht mit Cross, F2L, OLL, PLL und Allgemeinen Tipps. Pro CFOP-Schritt stehen die vom Nutzer ausgewählten deutschen und englischen Videos bereit. Beide zusätzlichen Tipps-Videos sind Englisch und entsprechend beschriftet.
- Ein Tipp auf die Videokarte öffnet den offiziellen YouTube-Player innerhalb derselben App. Wiedergabe startet über dessen Play-Taste. Vollbild und die YouTube-Verknüpfung bleiben Teil der unveränderten Playeroberfläche; die App ergänzt keinen separaten „In YouTube öffnen“-Button. Zurück verlässt zuerst Vollbild, dann die Videoansicht. Hintergrundwechsel pausiert das Video; Zurückkehren startet es nicht automatisch.
- **Erkläre es mir interaktiv im Würfel** steht unten in der Lernübersicht. Der bisherige Kurs mit allen vier Kapiteln und 37 Lernschritten bleibt erhalten. Beim ersten Öffnen erscheint einmalig: „Es wird empfohlen, zuerst die Videos zu schauen.“ `courseVideoTipSeen` speichert die Bestätigung lokal und im vollständigen Lern-Backup.
- Internet wird erst beim Öffnen einer Videokarte verwendet. Dort informiert die Übersicht über die Verbindung zu YouTube. Hauptoberfläche, Trainingsdaten und native Datenbrücke bleiben im bisherigen lokalen WebView mit gesperrten Netzwerkanfragen. Die separate interne `TutorialVideoActivity` verwendet einen WebView **ohne JavascriptInterface**, ohne Datei-/Content-Zugriff und ausschließlich mit HTTPS-Ressourcen. Das lokale Player-HTML wird gemäß YouTube-Vorgabe mit dem Paket-Ursprung `https://legacy-package/` als Base-URL/Referer geladen; derselbe Ursprung steht im Playerparameter `origin`. Keine Downloads oder eigene Zwischenspeicherung von Streams.
- Die Manifest-Berechtigungen sind jetzt ausschließlich `VIBRATE` und die normale Berechtigung `INTERNET`. Keine Konten-, Bluetooth- oder Speicherberechtigungen. Videoverfügbarkeit, Werbung und Einbettungsfreigaben bestimmt YouTube; verständliche Ladefehler und „Erneut laden“ bleiben unter dem Player sichtbar. Der Player selbst wird dabei nicht überlagert.

`content/tutorial-videos.json` ist die Quelle für Titel, Autor, Sprache und IDs. Die öffentlichen YouTube-oEmbed-Metadaten wurden am 12.11.2026 geprüft. `python scripts/make_video_catalog.py` erzeugt daraus `web/videos.js` und die native ID-Freigabeliste `TutorialCatalog.java`. Die Videoaufnahmen werden nicht mitgeliefert; Titel und Kanal werden zur Zuordnung angezeigt.

| Bereich | Deutsch | Englisch |
|---|---|---|
| Cross | https://youtu.be/Hs-J-fnXLj4 | https://youtu.be/M-vKaV2NbEo |
| F2L | https://youtu.be/Vdu271jtEzQ | https://youtu.be/ReOZZHscIGk |
| OLL | https://youtu.be/-5rvGrB6gR0 | https://youtu.be/6PSBaxlBqRg |
| PLL | https://youtu.be/E_eXxDOAGnQ | https://youtu.be/ZC9nwou59ow |
| Allgemeine Tipps | – | https://youtu.be/__q-5MwlOiU und https://youtu.be/KWe4SNIMtrg |

Prüfungen: `tests/tutorial-ui.test.cjs` prüft alle zehn Zuordnungen, fünf Bereiche, App-Aufrufe, Verlauf, einmalige Hinweise, vorhandenen Fortschritt, große Schrift und Querformat. `tests/tutorial-player.test.cjs` prüft Konfiguration, Mindestgröße, Pausieren, Freigabe, Ladefehler und Wiederholung mit einer simulierten offiziellen API. `tests/TutorialVideoPolicyTest.java` prüft die echte Freigabeliste und URL-Regeln auf der JVM. Die bisherigen Kurs-, Übergangs-, Lesen- und Timerprüfungen ergänzen dies. Android-Code wird gegen API 35 kompiliert und das APK mit demselben Update-Schlüssel signiert. **Die reale YouTube-Medienwiedergabe und Vollbild auf einem physischen Android-Gerät wurden hier nicht getestet.**

Primärdokumentation: https://developers.google.com/youtube/terms/required-minimum-functionality, https://developers.google.com/youtube/iframe_api_reference, https://developers.google.com/youtube/player_parameters (12.11.2026).

## Neu in 3.6.0: Lesen & Drehen und fortlaufende Notationen

- Zwischen Kopfzeile und **Beginner CFOP** stehen jetzt 18 px Abstand.
- Die verdeckte Lesen-Aufgabe hat eine transparente Tippfläche über dem gesamten Übungsbereich unterhalb der Navigation. Ein Tipp auf Text, Würfel oder freien Platz deckt auf. Verdeckte Würfel reagieren nicht auf Drehgesten oder Tastaturbewegungen; die Kopfzeile bleibt bedienbar.
- **Einzelzug:** Aufdecken spielt die Bewegung zwingend einmal automatisch ab, unabhängig vom Autoplay-Standard. Der Block mit Ausgangsstellung/Zugleiste entfällt hier.
- **Kurze Folge / F2L-Trigger:** Aufdecken zeigt unmittelbar die Endstellung der ganzen Folge. Links/rechts, Pfeiltasten und die sichtbaren Würfelbuttons gehen anschließend schrittweise durch die Drehungen. Nur ein weiterer Rechtstipp an der vollständig erreichten Endstellung öffnet die nächste Aufgabe. Links an der Ausgangsstellung führt zur vorherigen Aufgabe; bereits aufgedeckte Aufgaben behalten ihre Position. Mitte spielt/pausiert die aktuelle Folge, gedrückt halten setzt sie zurück.
- Das Aufdecken ändert ausschließlich die Sichtbarkeit vorhandener Elemente und den bestehenden Player. Header, Hauptbereich, Canvas und Player bleiben erhalten. Lesen-Aufgaben verwenden keine Snapshot-Überblendung mehr. Auch die Auswahl von Modus und Bewegungsgruppe im Rundenmenü aktualisiert die bestehenden Elemente.
- **Eine Bewegung verstehen:** Rechts führt zunächst den aktuellen Zug aus. Wenn er vollständig gezeigt wurde, wechselt der nächste Rechtstipp zur folgenden Notation in Ausgangsstellung. Die Reihenfolge durchläuft alle 54 Kombinationen aus Ebene/Richtung: Ebenen, breite Züge, Slices und Würfelrotationen; am Ende beginnt sie erneut. Links navigiert entsprechend rückwärts. Schnelle weitere Tipps überspringen keine laufende Drehung. Neue Bezugsseiten werden vor Ausführen einer Bewegung korrekt ausgerichtet.

`node tests/read-navigation.test.cjs` prüft Vollflächen-Aufdecken, blockierte verdeckte Bewegung, erzwungenes Autoplay, direkte Endstellungen, Grenzen zwischen Drehung und Aufgabe, gespeicherte Positionen, stabile DOM-Knoten, alle 54 Notationen samt Bezugsseiten, schnelle Tipps, vorwärts/rückwärts, Tastatur und Querformat. Die bestehenden Übergangs-, Notations-, allgemeinen UI- und Einführungsprüfungen ergänzen dies. Die mathematischen Würfelmodelle, Algorithmen, Audiodateien und nativen Klassen bleiben unverändert; ein physisches Android-Gerät wurde nicht getestet.

## Neu in 3.5.2: farbige Würfelbilder in den Übersichten

- Die CFOP-Hauptübersicht und alle Unterkategorien zeigen wieder die farbigen 3D-Würfelbilder. Cross liegt auf der Übersicht wie zuvor mit Weiß oben; F2L zeigt beide gelösten unteren Ebenen und eine neutral gehaltene obere Ebene. Unterkategorien zeigen ihre ursprünglichen Beispielstellungen und Kamerawinkel.
- Die neuen lila Würfelsymbole im Dropdown-Menü bleiben unverändert. Das zuletzt verstärkte App-Icon bleibt ebenfalls erhalten.
- Prüfungen: farbige Vorschaubilder, korrekte F2L-Zielstellung, Dropdown-Symbole, flüssige Übergänge und signierter Android-Build. Keine Änderungen an Algorithmen, Audio oder Speicherdaten.

## Neu in 3.5.1: deutlichere App-Icon-Verläufe

- Der Hintergrund läuft sichtbar von reinem Schwarz nach hellerem Grau (`#747780`).
- Auf der oberen Würfelfläche beginnt der lila Verlauf mit 90 % Deckkraft an der linken Ecke. Er läuft waagerecht bis knapp hinter die Mitte aus (im 24er-Raster von x=4 bis x=14,5). Dahinter wird der Hintergrund vollständig sichtbar.
- Die Änderung betrifft das farbige Launcher-Icon und seine exportierten SVG-/PNG-Vorlagen. Das Logo in der Oberfläche und das monochrome Launcher-Icon bleiben unverändert.
- Branding-Ansichtsprüfung, visuelle Kontrolle und signierter Android-Build; keine Änderungen an Abläufen, Algorithmen, Ton oder Speicherdaten.

## Neu in 3.5.0: Einführungen, Korrekturhilfe und Würfelsymbole

- Designnamen **Crystal** und **Schwarz**, Drehklänge **Plop** und **Würfel**. Bestehende Einstellungswerte und Audiodateien bleiben erhalten.
- Beim ersten Start öffnet sich die App-Information mit einem fest erreichbaren Button **Weiter zum Startmenü**. `aboutSeen` wird erst durch Fortsetzen gesetzt. Auch eine bisherige Installation zeigt diese neu eingeführte Information einmalig; Fortschritt und Einstellungen bleiben erhalten.
- Der Timer zeigt beim ersten Öffnen seine Bedienung, Inspection, Zwischenzeiten, Scrambles, Sessions, Verlauf und Backups. Der Hinweis bleibt während der asynchronen Scramble-Vorbereitung bestehen und kann später in den Timer-Einstellungen erneut geöffnet werden. Eine wiederhergestellte laufende Messung und ausstehende Zeitprüfung haben Vorrang. `timerHelpSeen` wird beim Schließen gesetzt.
- Eine falsche Quizantwort öffnet eine kompakte Korrektur direkt im Würfelbereich. Die richtige Bezeichnung und Blickrichtung werden erklärt. **Zeig mir den Zug nochmal** spielt denselben Zug ohne neue Wertung; **Nächster Zug** setzt die Runde fort. Die Antwortauswahl bleibt scharf und zeigt richtig/falsch, während die übrige Ansicht unscharf und nicht bedienbar ist. Der Platz richtet sich nach Text und Schriftgröße; die Antwortbuttons stehen immer darunter. Zurück/Escape schließt die Korrektur. Richtige Antworten behalten Bestätigungston und automatischen Wechsel.
- Einheitliche 3×3-Würfelsymbole in Lila für CFOP und alle Sammlungs-Kategorien. Cross markiert das Kreuz, F2L die unteren zwei Ebenen, OLL zusätzlich die Oberseite und PLL den fertigen Würfel. F2L-Untergruppen leiten ihre Hervorhebungen aus dem bisherigen Beispielbild ab. Die Lernfälle und Animationen zeigen weiterhin ihre fachlich nötigen Farben.
- Das adaptive App-Icon hat einen dezenten Verlauf von Schwarz nach Dunkelgrau und einen lila Verlauf in der oberen Würfelfläche. Der monochrome Launcher-Modus bleibt unterstützt.
- Der Eintrag **Startansicht** entfällt aus dem Bereichsmenü. Die Zurück-Navigation bleibt erhalten.

### Gestaltung und Prüfung

`design/icons.json` beschreibt die allgemeine Symbolfamilie. `scripts/cube_symbols.py` erzeugt das gemeinsame CFOP-Raster mit phasenabhängigen Füllungen; `design/cube-symbols.json` enthält die aus den F2L-Beispielbildern abgeleiteten Sticker-Masken. `python scripts/make_icons.py` erzeugt daraus SVGs, Web-Register und Android-Launcher-Ressourcen einschließlich der Verläufe.

`node tests/release350.test.cjs` prüft einen echten Erststart, persistente Bestätigung, die neue Timerhilfe während der Scramble-Vorbereitung, Bezeichnungen, Korrektur-Popup mit unverwischten Antworten, Replay ohne doppelte Wertung, Weiter/Zurück, große Schrift bei 320 px und Querformat. Die bestehenden Start-, Branding-, Trainer-, Timer-, allgemeinen UI- und Übergangsprüfungen ergänzen dies. Android-Build und Signatur werden geprüft; kein physisches Gerät wurde getestet.

## Neu in 3.4.1: Icon und Startbeschreibungen

- Das N-Würfel-Markenzeichen zeigt jetzt eine vollständig geschlossene obere Würfelfläche. Ein kleineres N steht darunter. Launcher, monochromes Android-Icon und alle Markenzeichen in der App werden aus derselben SVG-Quelle erzeugt.
- Die drei Startbuttons erklären ihren Bereich jeweils mit einem kurzen Satz: CFOP, Notationstrainer und Stoppuhr. Schriftgröße, Milky Glass und OLED bleiben anwendbar.
- Navigation, Lerndaten, Timer, Algorithmen und Audio bleiben erhalten.

Prüfungen: aktualisierte Startbildschirm- und Branding-Prüfungen, responsive Ansichten inklusive großer Schrift und Querformat sowie signierter Android-Build. Ein physisches Android-Gerät wurde nicht getestet.

## Neu in 3.4.0: Nyracube

- Neuer App-Name **Nyracube**: Android-Launcher, Kopfzeilen, Startansicht, App-Informationen, Clipboard-Label und neue Backup-Dateinamen. Bestehende Backups bleiben kompatibel.
- Die Startansicht zeigt den Namen und das neue N-Würfel-Markenzeichen oben links, die Einstellungen oben rechts und darunter die drei großen Bereichsbuttons. Zurück aus Einstellungen führt zur Startauswahl.
- Eine neue, einheitliche Familie aus 29 minimalistischen Linien-Icons ersetzt die bisherigen Logos und Bedienelement-Symbole. Das neue App-Icon ist adaptiv und unterstützt ab Android 13 monochrome Launcher-Themes. Die fachlichen 3D-Würfelstellungen bleiben unverändert.
- Richtige Antworten im Erkennen-Modus verwenden die bereitgestellte **Bing_Bestaetigung.wav**: 0,54 Sekunden, 48 kHz, 16 Bit mono. Das WAV wird bytegenau übernommen. Der vorhandene Ton-Schalter wirkt weiter unabhängig von Würfelgeräuschen und Haptik.
- Algorithmen, flüssige Würfelübergänge, Touch-Zonen, Timer und Speicherdaten bleiben erhalten.

### Reproduzierbare Gestaltung und Audio

`design/icons.json` ist die Quelle für alle 24×24-Glyphen mit runden Linien (1,65 Einheiten). `python scripts/make_icons.py` erzeugt das Web-Register, einzelne SVG-Dateien unter `design/svg/`, das App-Icon-SVG und Android-Vektoren. Das N-Monogramm im Würfelumriss wird in App, Kopfzeile und Launcher wiederverwendet; dekorative Symbole und lehrende Würfelansichten sind getrennt.

Das Original des neuen Bestätigungstons liegt unter `audio-source/Bing_Bestaetigung.wav`. `python scripts/make_confirmation.py` prüft das Format und kopiert es unverändert nach `android/res/raw/timer_correct.wav`. Keine zusätzliche Synthese, Tonhöhenänderung oder Lautheitsbearbeitung. Die bisherigen Drehgeräusche und Inspection-Töne bleiben unverändert.

Prüfungen: `node tests/hub.test.cjs` deckt Startauswahl, neue Kopfzeile, Einstellungen, Zurück-Navigation, responsive Ansichten und die Timer-Wiederherstellung ab. `node tests/branding.test.cjs` prüft Markenauftritt und Icon-Familie. `python tests/answer-feedback.test.py` prüft die echten nativen Feedback-Klassen und die Übereinstimmung des WAV mit der bereitgestellten Aufnahme. Die bestehenden UI-, Timer-, Audio- und Übergangsprüfungen ergänzen diese Abdeckung. Ein physisches Android-Gerät wurde nicht getestet.

## Seit 3.3.0: Startauswahl

Die drei Hauptbereiche **CFOP**, **Notationstrainer** und **Stoppuhr** werden bewusst ausgewählt. Aktive Zeitmessungen und ausstehende Zeitprüfungen werden im Hintergrund wiederhergestellt und umgehen die Startauswahl nicht.

## Seit 3.2.1: flüssige Schrittwechsel

- Die F2L-Karte auf der Startseite zeigt das fertige Ziel: beide unteren Ebenen sind gelöst, die noch offene obere Ebene bleibt grau. Fallbilder und Algorithmen bleiben unverändert.
- Lernschritte, Quizaufgaben, Lesen-Aufgaben, Notationsauswahl und Algorithmusvarianten aktualisieren die bestehende Oberfläche. Header, Hauptbereich, Würfel-Canvas, ResizeObserver und Player bleiben erhalten; die Einblendung einer ganzen neuen Seite entfällt.
- Im CFOP-Lernbereich wird die tatsächliche globale Würfelstellung weitergeführt. Bei einem Wechsel mitten in einer Drehung läuft der Übergang von exakt dieser Stellung aus entlang der ursprünglichen Lösung vor oder zurück. Schnelle weitere Eingaben lösen den vorherigen Übergang ab. Kamera und farbliche Hervorhebungen gleiten in die nächste Ansicht.
- Beim Wechsel unabhängiger Quiz-/Lesen-Aufgaben gibt es nur eine kurze Überblendung des Würfels. Die Oberfläche bleibt stehen; die Erkennen-Animation beginnt nach dieser kurzen Übergabe.
- Menü, Hintergrund und Einstellungen pausieren auch laufende Übergänge. Beim Zurückkehren aus Einstellungen bleiben die fraktionale Stellung, Kamera und Hervorhebungen erhalten. Mitte/Replay startet wie zuvor den aktuellen Lernschritt neu.

`node tests/smooth-transitions.test.cjs` prüft, dass DOM-Knoten und Player identisch und verbunden bleiben, die erste Übergabe mitten in einer Drehung pixelgleich ist, rasche Richtungswechsel korrekt abbrechen, die Kamera interpoliert und eine pausierte Übergangsstelle samt Farben aus den Einstellungen wiederhergestellt wird. Die vorhandenen Modell-, Lernkurs-, CFOP-, Notations-, Layout-, Feedback- und Timer-Prüfungen bleiben zusätzlich erhalten. Ein physisches Android-Gerät wurde nicht getestet.

## Seit 3.2.0: geführter Beginner-CFOP-Lernbereich

- Favoriten sind auf Unterkategorien beschränkt. Alte Cross-/F2L-/OLL-/PLL-Pins werden beim Öffnen entfernt; gültige Unterkategorien und sämtliche übrigen Einstellungen/Fortschritte bleiben erhalten.
- Erklärungen stehen in allen vier Phasen unter der Auswahl. F2L hat drei neue kurze Grundideen; die frühere Easy-Inserts-Hervorhebung entfällt.
- Auf dem Startbildschirm öffnet **Erkläre mir Beginner CFOP** vier direkt wählbare Kapitel. 37 Lernschritte bilden einen zusammenhängenden Beispiel-Solve mit 64 Drehungen. Von einer tatsächlich gemischten Ausgangslage werden Cross, vier F2L-Paare, 2-Look OLL und 2-Look PLL bis zum vollständig gelösten Würfel fortgeführt.
- Links/rechts auf Würfel oder Erklärungstext wechselt den Lernschritt. Die schmale Mitte startet nur die Bewegung des aktuellen Schrittes erneut. Die Pfeiltasten und der Replay-Button sind auch bei ausgeblendeten normalen Bedientasten verfügbar; Notation bleibt optional.
- Beim ersten F2L-Paar werden das Suchen, Verbinden, Ausrichten und Einsetzen getrennt erklärt. Hervorgehobene Teile, eine ergänzende OLL-/PLL-Draufsicht und Hinweise auf geänderte Kamerablicke unterstützen das Erkennen.
- Der komplette Beispiel-Scramble kann ausgeklappt und kopiert werden. Andere Ausgangslagen werden über die bisherigen Fallsammlungen geübt. Dies ist ein geführter Beispiel-Solve mit allgemeinen Grundideen; ein echter Würfel wird nicht automatisch erkannt.
- Der Lernbereich nutzt die bestehenden Tempo-, Größen-, Sound-, Haptik- und Wachhalten-Einstellungen. Menü, Einstellungen und Hintergrund pausieren die laufende Bewegung. Das Zurückkehren aus Einstellungen erhält Lernschritt und Animationsstellung.

Prüfungen: `node tests/course-model.test.cjs` überprüft den kontinuierlichen Ablauf, jedes Lernziel, das gebildete F2L-Paar und die Maskierung. 65 unabhängige Referenzzustände aus cubing.js prüfen 1.300 Kanten-/Eckenplatzierungen; die Phasenziele prüfen zusätzlich Ausrichtung und gelöste Teile. `node tests/course-ui.test.cjs` prüft alle 37 Lernschritte, Kapitelwahl, Tippzonen, Replay, Einstellungen, Erstbedienhilfe, Favoritenmigration und kleine/große Bildschirme. Die bestehenden CFOP-, Trainer-, Layout-, Feedback- und Timer-Regressionen werden weiter ausgeführt.

Die deutschen Erklärtexte und das konkrete Lernbeispiel sind eigene Inhalte. Methodischer Abgleich: [J Perm – CFOP](https://jperm.net/3x3/cfop), [Beginner OLL](https://jperm.net/algs/2look/oll), [Beginner PLL](https://jperm.net/algs/2look/pll), geprüft am 11.11.2026. Die zuvor überprüften Algorithmen werden unverändert wiederverwendet. Die unabhängige Referenzdatei kann mit `scripts/export_course_reference.mjs` und `CFOP_VALIDATOR_MODULE` wie bei den übrigen Modellprüfungen neu erzeugt werden.

## Seit 3.1.0: kompakter Notationstrainer

- Aufgeräumte CFOP- und Notationsübersichten. Cross zeigt im Startmenü Weiß oben; in den Lernbeispielen bleibt die ursprüngliche Haltung unverändert.
- Erkennen: 5–50 Aufgaben in Fünferschritten, automatische nächste Aufgabe nach kurzer Bestätigung bei richtiger Antwort. Falsche Antworten bleiben zur Erklärung stehen. Wiederholen liegt unter den Antworten.
- Bestätigungston und Antwort-Haptik sind einzeln schaltbar. Richtig: ein kurzer Impuls; falsch: zwei Impulse. Die allgemeine Vibrationsstärke gilt auch hier, unabhängig vom Schalter für Dreh-Haptik.
- Lesen und Drehen: Vorbereitung mit Modus und Bewegungsgruppe. In der Aufgabe steuern links/rechts die Aufgaben, die Mitte deckt die Kontrolle auf und steuert anschließend Play/Pause. Frühere Aufgaben samt Kontrollstellung bleiben während der Runde erhalten. Gedrückthalten setzt die aktuelle Animation zurück.
- Neue Installationen: Milky Glass, normale Schrift, Würfel 115 %, Notation sichtbar, Bedientasten verborgen, Wachhalten aktiv, sanfte Haptik, Drehsound aus, Autostart aus, Wiederholen an, 2,00 Sekunden pro Zug. Die Bedienhilfe erscheint weiterhin beim ersten Würfeltipp. Bestehende Einstellungen bleiben erhalten.
- Hinweise zur lokalen Fortschrittsspeicherung und zur Wiederholungsgewichtung stehen in den Einstellungen. Backups enthalten die neuen Traineroptionen.

Prüfungen: `node tests/notation-update.test.cjs` und `python tests/answer-feedback.test.py` ergänzen die bestehenden Modell-, Bedienungs-, Timer- und Audio-Prüfungen. Native Motor-/Lautsprecherausgabe wurde nicht auf einem physischen Android-Gerät getestet.

## Seit 3.0.0: Timer als dritter Hauptbereich

Über das Würfel-Logo gibt es jetzt **CFOP**, **Notation** und **Timer**. Der Timer übernimmt den veröffentlichten Funktionsumfang von Cubench 2.1.1 in die vorhandene Milky-Glass-/OLED-Oberfläche. Der vollständige Abgleich steht in `third-party/TIMER_FEATURE_MATRIX.md`.

- Vollbild-Zeitmessung mit drei Inspection-Modi, einstellbarer Dauer, 8-/12-Sekunden-Ansagen oder Schluss-Signalen, Startfreigabe nach 0,5 Sekunden und +2/DNF-Regeln.
- Eigene Trainingsarten und Sessions: Einzelzeit, einhändig, Blind oder CFOP-Zwischenzeiten; beliebige bis zu acht Phasen. Sessions lassen sich anlegen, umbenennen, zusammenführen und löschen.
- Zwölf Puzzles, native Offline-Scrambler und spezielle F2L-/Last-Layer-/PLL-/Roux-Trainingsscrambles; 3D-/Netzvorschau und Cross-Suche über eine, zwei oder sechs Farben mit allen optimalen Folgen und abspielbarer Lösung.
- Verlauf mit Suche, Notizen, manuellen Zeiten, Bearbeitung und rückgängig machbaren +2/DNF-Strafen. Mo3, Ao5/12/50/100, Bestwerte, Erfolgsquoten und vier Diagrammarten. Drei frei wählbare Kennzahlen, getrennt für normale und Blind-Trainingsarten.
- 19 Timeroptionen einschließlich Schrift, Größe, Präzision, Wachhalten, Vorschau, Anzeige der laufenden Zeit, Sessionbalken/-liste, Rekordhinweisen und Scramble-Notation.
- Vollständige JSON-Sicherung samt CFOP-Lernfortschritt; Cubench-CSV-Import/-Export mit Zwischenzeiten, Notizen, Strafen und Scrambles. Importvorschau, Duplikatprüfung und Bestätigung vor Ersetzen. Das Cubench-eigene binäre Datenbank-Backup ist kein Austauschformat; Cubench-Zeiten werden per CSV übernommen.

Timerdaten liegen in einer eigenen IndexedDB `cfop.timer.v1`; bestehende Lernwerte unter `cfop.trainer.v1` bleiben erhalten. Die native Zeitbasis ist `SystemClock.elapsedRealtime()`, verbunden mit der Boot-ID: Ein App-Wechsel pausiert die Messung nicht. Ein Wiederherstellungsmarker sichert aktive bzw. gerade gestoppte Versuche gegen Unterbrechung; Datenbank und Marker verhindern doppelte Einträge. Nach einem Geräte-Neustart dient die gespeicherte Uhrzeit als Wiederherstellungsbasis.

Dateien werden über Androids System-Dateidialog gelesen und geschrieben. Seit 3.7.0 benötigt die App `VIBRATE` und für die optionalen Lernvideos `INTERNET`, keine Speicher-, Bluetooth- oder Wake-Lock-Berechtigung. Die angebotene Anbindung von Smartcubes bleibt eine spätere Erweiterung; die Referenzversion ist mit abgeschaltetem SmartCubeGate veröffentlicht.

## Timer-Quellen und Lizenzen

Die native Scramble- und Cross-Engine stammt aus Cubench (Nicolas Aubinet und Mitwirkende), Release 2.1.1, Commit `c8616e4b77572e4004c8a331b82498f086a50b0c`. Die paketierten Java-Quellen sind enthalten, mit kleinen Host-Adaptern für Ressourcen und Hilfsfunktionen. Die FTO-Engine stammt ursprünglich aus cstimer (Shuang Chen und Mitwirkende). Die Vorschau verwendet das gepinnte cubing.js-/scramble-display-Bundle der Referenz und die ruhige Farbpalette. Zugehörige Quellen, Build-Anweisungen und Hinweise liegen unter `vendor-source/`, `third-party/` und `web/vendor/`.

Der erweiterte Projektstand ist **GPL-3.0-or-later**, mit vollständigem Lizenztext in `LICENSE.txt`. Die zusätzlichen Schrift- und MIT/OFL/Apache-Hinweise sind enthalten und in der App unter Timer-Einstellungen → Open-Source-Lizenzen lesbar. Die entsprechenden Quellen werden zusammen mit der APK im Projektarchiv ausgeliefert. Normales Bauen benötigt kein Node und lädt keine App-Inhalte zur Laufzeit.

## Zusätzliche Timer-Prüfungen

```sh
node tests/timer-core.test.cjs
CFOP_TEST_BROWSER=/pfad/zu/chrome-headless-shell node tests/timer-ui.test.cjs
python tests/timer-native.test.py
```

Der native Test kompiliert die tatsächlich ausgelieferte `TimerProvider`-Klasse samt Scramblern und führt sie mit Context-/Resources-Testdoubles auf der JVM aus. Alle zwölf Puzzles, neun Trainingsmodi, drei Clock-Notationen und die Cross-Suche werden aufgerufen; Square-1 liest die echten Tabellen. Der Test lädt bei Bedarf eine prüfsummenverifizierte org.json-Testabhängigkeit. Diese wird nicht in die APK eingebaut.

Optional prüft `scripts/validate_timer_fixtures.mjs` die erzeugten Scrambles mit einem unabhängigen cubing.js-Modell und alle Test-Cross-Folgen mit dem Stickermodell. `CFOP_VALIDATOR_MODULE` zeigt dabei wie bei den CFOP-Referenzprüfungen auf das vorübergehend installierte `cubing@0.58.2`-Modul `puzzles/index.js`.

Die Browserprüfung deckt Zeitmessung, offizielle Inspection-Grenzen, Phasen, Neuöffnen eines laufenden Versuchs, Einstellungen, alle Puzzle-Vorschauen, Sessions, Notizen, Strafen, Diagramme, Backup und CSV ab. Native Dateidialoge, tatsächliche Audio-Latenz und Haptik müssen weiterhin auf einem echten Android-Gerät geprüft werden. Es wurde hier kein physisches Gerät getestet.

## Bestehender CFOP-Inhalt

| Bereich | Inhalt |
| --- | --- |
| Cross | Grundlagen und Planung mit sieben animierten Beispielen; Weiß bleibt unten, Kamera zeigt das Kreuz von unten |
| F2L | Bestehende 41 Fälle in sechs Kategorien und 43 unveränderte Zugfolgen |
| OLL | 2-Look: drei Kantenfälle und sieben Eckenfälle, insgesamt zehn Algorithmen |
| PLL | 2-Look: zwei Eckenfälle und vier Kantenfälle, insgesamt sechs Algorithmen |
| Notation | Lernen, Bewegungen erkennen und erst lesen/dann aufdecken; 18 Grundbewegungen mit Gegenrichtung und halber Drehung |

Insgesamt 64 Fälle/Beispiele und 66 Zugfolgen. Es handelt sich um Beginner-CFOP mit 2-Look OLL/PLL, nicht um die spätere vollständige 57-OLL-/21-PLL-Sammlung. Cross ist keine starre Algorithmenliste: Die Beispiele vermitteln Kantenplanung für konkrete Ausgangslagen und erheben keinen Anspruch auf optimale Zugzahl.

Die Navigation erfolgt über das Würfel-Logo im Kopf: CFOP mit Cross/F2L/OLL/PLL und Notationstrainer. Keine untere Navigationsleiste. Bereiche und Unterkategorien lassen sich mit einem Stern favorisieren. Die Favoriten stehen oben in der CFOP-Übersicht.

OLL und PLL zeigen in den Fallkarten sowie im Informationsdialog eine exakte Draufsicht mit den angrenzenden Seitenstreifen. „Vorne“ kennzeichnet die Vorderseite. Das Informationssymbol beim geöffneten Fall erklärt Haltung, Erkennung, Ziel und nächsten Schritt. Im Player bleibt der Würfel dreidimensional animiert. Graue Sticker markieren für den jeweiligen Lernschritt unwichtige Farben; sie werden vor dem Zurückrechnen der Ausgangslage maskiert und bleiben an ihren echten Steinen.

Die Beispielorientierung ist Gelb oben, Blau vorn und Rot rechts. OLL wird anhand aller gelben Sticker erkannt. Bei PLL zählen die relativen Farbgruppen und Austauschpositionen; je nach Fall wird die Vorderseite durch Drehen des ganzen Würfels gewählt und die obere Ebene mit U/U′/U2 ausgerichtet. Bereits gelöste Schritte können übersprungen werden. AUF vor/nach einem Algorithmus gehört zur Fallausrichtung; die Animation zeigt jeweils die genau zu ihrer Ausgangslage passende Zugfolge.

## Bedienung und Einstellungen

- Unsichtbare Tippzonen in Lernanimationen: breite linke Zone einen Zug zurück, schmale Mitte Play/Pause, breite rechte Zone einen Zug weiter. Ein manueller Schritt pausiert Autoplay. Bei Lesen & Drehen wechseln die äußeren Zonen die Aufgabe; die Mitte deckt zunächst die Kontrolle auf.
- Mitte oder Play etwa 0,55 Sekunden halten: Ausgangslage und Pause; Loslassen startet kein Autoplay.
- Antippen einer Zugnotation spielt genau diesen Zug und hält ihn danach markiert. Wiederholtes Tippen spielt ihn erneut. Autoplay wird dabei pausiert.
- Wiedergabeoptionen sind eingeklappt: Autoplay, Wiederholen, Zeit pro Zug 0,25–3,00 s, Standard bei Neuinstallationen 2,00 s. Die Zeit umfasst Animation und kurze stumme Zwischenpause.
- Notation und Tasten getrennt ausblendbar. Verbleibende Elemente liegen unten; der Würfel nutzt den verfügbaren Platz. Größenregler 70–130 %, Schriftgrößen und reduzierte Transparenz.
- Bildschirm beim Üben wach halten, abschaltbar; nicht auf der Startseite, in Menüs/Overlays oder im Hintergrund.
- Kurze Haptik bei tatsächlicher Drehung, längere beim Reset. Ein/Aus und drei Stärken. Geräte ohne Amplitudensteuerung verwenden unterschiedliche Dauern.
- Ton unabhängig schaltbar: echter Würfel als Standard oder kurzer höherer Klick. Die Nutzeraufnahme ist lautheitsangepasst; vorbereitete Varianten und Abspielraten passen den echten Klang an die tatsächliche Drehdauer an. Stop bei Pause, Reset, Wechsel oder Hintergrund. Medienlautstärke gilt.
- Bedienhilfe beim ersten echten Tippen auf eine Würfelansicht, mit schemenhafter aktueller Würfelstellung. Dauerhaft ausblendbar und über Einstellungen erneut aufrufbar.
- Fortschritt, Favoriten, Tonwahl und Einstellungen bleiben lokal gespeichert.

Notation: R/L/U/D/F/B, breite r/l/u/d/f/b (gleich Rw/Lw/…), M/E/S sowie x/y/z. M folgt L, E folgt D, S folgt F; x/y/z drehen den ganzen Würfel wie R/U/F. Die Kameraperspektive zeigt die jeweilige Bezugsseite. Erkennen und Lesen verwenden dieselbe zuletzt gewählte Bewegungsgruppe.

## Projekt und Erweiterbarkeit

- `web/cases.js`: unveränderte F2L-Ausgangslagen und Algorithmen.
- `web/cfop.js`: Phasen, neue Kategorien, Erkennungstexte, Cross-Beispiele, OLL/PLL und Maskierung. Zusätzliche Phasen/Fälle lassen sich hier ergänzen.
- `web/cube.js`: exaktes Stickermodell, 3D- und Draufsicht, Bewegung und Abspielsteuerung.
- `web/course.js`, `web/course.css`: durchgehender Lern-Solve mit Kapiteln, Texten, Maskierung und Darstellung.
- `web/live-view.js`: Aktualisierung bestehender Übungsansichten bei erhaltenen DOM-Knoten.
- `web/app.js`, `web/style.css`: Navigation, lokale Einstellungen, Lernmodi und Darstellung.
- `android/`: nativer Offline-WebView-Host, Haptik und SoundPool.
- `audio-source/` und `scripts/`: Originalaufnahme und reproduzierbare Tonaufbereitung.
- `tests/`, `validation/`: Prüfungen und aktuelle Ergebnisberichte.
- `signing/`: derselbe persönliche Update-Schlüssel wie zuvor.

Smartcube/Bluetooth ist eine mögliche spätere Erweiterung. In dieser Version sind weder Bluetooth-Berechtigungen noch Kopplung oder automatische Erfassung echter Drehungen implementiert. Eine spätere Integration benötigt modellspezifische Protokollunterstützung und Tests mit dem jeweiligen Würfel. Der reine Würfelzustand und die Abspielsteuerung sind bereits vom Lerninhalt getrennt.

## Bauen

Python 3 und Java 17+ einschließlich `keytool`:

```sh
python setup_android_tools.py
python build.py
```

Das Setup lädt offizielle Android Build Tools 35.0.0, Android-Plattform 35 und Eclipse ECJ 3.38.0. Der Build kompiliert die nativen Klassen, bündelt alle Web- und Audio-Dateien, richtet die APK aus, signiert sie mit dem vorhandenen Schlüssel und prüft die Signatur. Bei weiteren Updates Paket und `signing/` beibehalten und Versionscode erhöhen.

Berechtigungen: `android.permission.VIBRATE` und `android.permission.INTERNET` (nur für die optionalen Videos genutzt). Keine Speicher-, Bluetooth- oder Wake-Lock-Berechtigung. Wachhalten nutzt `FLAG_KEEP_SCREEN_ON`. Keine Laufzeitbibliotheken oder Netzverbindung für die Würfeldarstellung.

## Validierung

```sh
node tests/model.test.cjs
node tests/cfop-model.test.cjs
CFOP_TEST_BROWSER=/pfad/zu/chrome-headless-shell node tests/ui.test.cjs
CFOP_TEST_BROWSER=/pfad/zu/chrome-headless-shell node tests/cfop-ui.test.cjs
```

Browserprüfungen benötigen Playwright. Die übrigen aktuellen Regressionstests sind `layout.test.cjs`, `notation-tap.test.cjs`, `feedback.test.cjs`, `cube-help.test.cjs`, `sound-choice.test.cjs` und `motion-timing.test.cjs`. `python tests/native-audio.test.py` führt die echte native Audioklasse gegen Android-Testdoubles aus. `ui-v1.0.test.cjs` ist ein historischer Test der damaligen Oberfläche.

- F2L: 43 Algorithmen gegen 395 unabhängig exportierte Referenzstellungen.
- OLL/PLL: 16 Folgen mit Primärreferenz abgeglichen; unabhängig mit cubing.js 0.58.2 geprüft. Alle 216 möglichen letzten-Ebenen-Ausrichtungen lassen sich mit dem 2-Look-OLL-Satz orientieren; alle 288 bei bereits orientierter Oberseite möglichen Permutationen mit dem 2-Look-PLL-Satz lösen, jeweils einschließlich nötiger U-Ausrichtungen. F2L bleibt dabei erhalten.
- Alle 54 Notationstokens mit unabhängigen Mittelpunktsdaten sowie Richtungs-/Schichtenbeziehungen, Inversen und Halbzugregeln geprüft.
- Neue Navigation, Favoritenpersistenz, alle 64 Fälle, Infodialoge, zusätzliche Notationsgruppen, alte Daten und vorhandene Steuerung geprüft.
- Kompakte und große Schrift, OLED und Milky Glass, 320/360/412/800 Pixel und Querformat; bestehende Layoutprüfung einschließlich 50 Drehposen bei maximaler Größe.
- Native Brückenaufrufe, Klangstart und -ende, Restdauern, Ausblendoptionen, Pause/Reset, Langdruck und Hintergrundverhalten geprüft.

`validation/` enthält die tatsächlichen Ergebnisse, einschließlich Signatur- und Updateprüfung. Screenshots dienten nur der internen Sichtprüfung und sind nicht im Archiv. Es wurde hier kein physisches Android-Gerät getestet; Lautsprecher, Haptik und gerätespezifische WebView-Darstellung bleiben auf dem Gerät zu prüfen.

Referenzfixtures können unabhängig neu erzeugt werden: `cubing@0.58.2` temporär installieren und `CFOP_VALIDATOR_MODULE` auf dessen `puzzles/index.js` setzen, dann `node scripts/export_cfop_reference.mjs` ausführen. Für normale Tests sind keine dieser Abhängigkeiten nötig; die exportierten Fixtures sind enthalten.

## Quellen

OLL-/PLL-Algorithmen: J Perms 2-Look-Sammlungen, https://jperm.net/algs/2lookoll und https://jperm.net/algs/2look/pll (abgerufen 10.11.2026). Enthalten sind die sachlichen Zugfolgen, eigene deutsche Erklärungen und vom Modell berechnete Darstellungen. Cross-Beispiele und alle neuen Lerntexte sind eigens für diese App erstellt. Audio: vom Nutzer bereitgestellte Aufnahme, unverändert in `audio-source/audiomass-output.mp3` aufbewahrt.
