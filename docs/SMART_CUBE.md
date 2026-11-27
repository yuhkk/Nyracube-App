# Smartcube · Android 5.2.0

## Verbindung und Ausrichtung

1. Andere Würfel-Apps schließen, Bluetooth einschalten und den Würfel durch einen Zug aufwecken.
2. Im Hauptmenü den Bluetooth-Button neben den Einstellungen öffnen. Alternativ die Frage beim ersten Appstart mit **Ja, Smartcube verbinden** beantworten.
3. **Würfel suchen** wählen und die Android-Freigabe erteilen. Android 12+ verwendet **Geräte in der Nähe**; Android 8–11 kann Standortfreigabe und aktive Standortdienste für BLE benötigen.
4. Ein Gerät auswählen. Erst nach einer gültigen übertragenen Stellung ist die Verbindung bereit. Bei erneutem Suchen wird das zuletzt gewählte Gerät bevorzugt verbunden.
5. Weiß oben und Grün vorn halten, dann **Ausrichtung setzen** tippen. Das setzt die Ausrichtungsreferenz, ohne die Stickerstellung zu überschreiben. Das kompakte Popup enthält keinen Trennen- oder Stellung-zurücksetzen-Button.

Die Verbindung benötigt kein Android-PIN-Pairing. Gerätekennung und letzter Anzeigename werden getrennt vom Lernbackup lokal gespeichert. Die App trennt beim Wechsel in den Hintergrund; nach Unterbrechung erneut verbinden. Eine unterbrochene Zeitmessung wird nicht als gültiger Rekord gespeichert.

## Training

- **Notation → Erst lesen, dann drehen:** Ein verbundener Würfel aktiviert die Eingabe automatisch. 1–20 Züge und 1–50 Runden liegen im aufklappbaren Bereich. Die Bewegungswahl bleibt separat aufklappbar; Pfeile sind abschaltbar. Die Kamera bleibt fest. Bestehende Erkennung ganzer Rotationen nutzt gesendete Gyro-Daten; ohne diese ist nur eine manuelle Bestätigung ohne Bestzeit möglich.
- **Algorithmus → Diesen Fall trainieren:** Verbunden öffnet sich direkt die fortlaufende Smartcube-Wiederholung. Ohne Verbindung erscheint ein kleines Verbindungsangebot mit dauerhaft abschaltbarem Hinweis und manueller Alternative. In der Trainingshaltung ist Grün vorn. Oben kannst du Gelb oder Weiß wählen.
- **Allgemeiner CFOP-Algorithmustrainer:** Bleibt absichtlich manuell. Die Auswahl mehrerer Fälle zeigt keinen Smartcube-Schalter. Ein einzelner ausgewählter Fall überspringt die überflüssige Erkennungsfrage.
- **Wiederholung:** Der erste empfangene Zug startet, der letzte korrekte beendet die Zeit. Ein Algorithmus wiederholt sich ohne Seitenwechsel. Die App zeigt die Züge von der aktuellen Stellung zum nächsten Fall. Beim Verdrehen siehst du die nötigen Rückzüge in Rot. Deine persönliche Fallbestzeit verbessert sich mit einer schnelleren fehlerfreien Wiederholung. Der Median berücksichtigt saubere Zeiten aus den letzten 100 Versuchen.
- **Bewegung:** Empfangene Vierteldrehungen werden in einer kurzen Warteschlange animiert. Prüfung und Messung verarbeiten die Originalereignisse sofort. Hintere Pfeilabschnitte werden vom Würfel verdeckt. Der neue Menü-Glyph verbindet einen Würfel mit Funkbögen; das Launcher-Icon bleibt unverändert.

Unter **CFOP Trainer → Algorithmen trainieren → Trainingssets** kannst du beispielsweise Sune und Anti-Sune gemeinsam speichern. Über **Training anpassen → Trainingsset & Ablauf** öffnest du dein Set auch während des Smartcube-Trainings. Nach der gewählten Anzahl fehlerfreier Wiederholungen aus dem Kopf geht es je nach Einstellung automatisch, mit der nächsten Drehung oder per Bestätigung weiter.

Vier gleiche Vierteldrehungen dienen als Kurzbefehle. R4 blendet die Anleitung ein oder aus, L4 überspringt den Fall und D4 beginnt ihn erneut. Mit U4 überspringst du das Aufstellen oder bestätigst eine abgeschlossene Serie.

## Verbundener Timer

Für 3×3-Typen ohne Blind-Einstellung erscheint automatisch die verbundene Oberfläche. Andere Puzzles und Blind-Typen bleiben manuell.

Den Scramble ab gelöster Stellung mit Weiß oben und Grün vorn ausführen. Die App markiert erledigte Züge und den nächsten Zug; Fehler zeigen den Rückweg. Bei erkannter Zielstellung erscheint **Bereit**. Der erste Lösungszug startet die Uhr; der vollständig gelöste Würfel stoppt sie. Danach direkt den nächsten Scramble ausführen. Ein Button bricht ausdrücklich als DNF ab.

Optional **Inspection starten** wählen. Der erste Zug startet weiterhin die Lösung: +2 ab Ablauf der eingestellten Dauer, DNF zwei Sekunden später. Ohne diesen Button beginnt die Messung direkt mit dem ersten Zug. Ein Solve mit +2 wird einschließlich der Strafe mit bisherigen Bestzeiten verglichen.

Nach dem Versuch zeigt die App:

- Zeit, empfangene Vierteldrehungen und TPS (Vierteldrehungen pro Sekunde).
- **Drehfluss:** Anteil der gemessenen Zeit in Zugabständen von höchstens 0,5 Sekunden. Eigene, offen definierte Kennzahl; keine Behauptung einer identischen Berechnung wie in Fremd-Apps.
- Cross, F2L, OLL und PLL als erkannte Phasenzeiten und farbigen Balken. Die gewählte Cross-Farbe und Farbeneutralität bestimmen die Erkennung. Bereits gelöste Phasen zählen mit 0; nicht erreichte Phasen bleiben leer.
- Letzte Versuche, Ao5/Ao12/Ao50/Ao100 und aufgezeichnete Züge. Die längste erkannte Phase führt zum passenden Übungsbereich, ohne eine erfundene Zeitersparnis anzugeben.

Die Phasenerkennung verwendet die erste erreichte vollständige Stellung der jeweiligen Phase. Die Zeit zwischen erster und letzter Drehung enthält keine Reaktionszeit vor dem ersten Zug. Einzelne Vierteldrehungen erhalten keine erfundene Zeitwertung: Für ein Intervall sind mindestens zwei Ereignisse nötig. Gültige Cube-Zeitstempel werden bevorzugt, andernfalls die monotone Empfangszeit. Datenlücken, wiederhergestellte Züge und widersprüchliche Stellungen unterbrechen eine laufende Messung.

JSON-Backups speichern Kennzahlen, Phasen und Rekonstruktion zusammen mit den üblichen Timerdaten. Der bisherige Cubench-CSV-Export enthält die klassischen Felder, nicht die neue Smartcube-Zusatzanalyse. Ändern der Rohzeit oder des Scrambles entfernt eine dann nicht mehr passende Analyse; Notizen und Strafen erhalten sie.

## Treiber und Prüfung

Die Oberfläche heißt allgemein **Smartcube**. Der derzeitige Transport erkennt GAN Gen2/3/4 an den GATT-Diensten und verarbeitet Stellung, Züge, Batterie sowie gesendete Gyro-Pakete. Das ist keine Zusage für andere Marken oder jedes Modell. Es werden keine unbekannten Firmwarebefehle zum Erzwingen von Sensordaten gesendet.

Version 5.1.0 wurde mit verschlüsseltem simuliertem Gerät für automatische Moduswahl, kompakte Verbindung, kurze Zuganimation, Pfeilschalter, einzelne Algorithmen, wiederholte Solves, Inspection, Strafzeiten, Backup und Sprachwechsel geprüft. **Es wurde kein Gyrosensor-Test erneut ausgeführt.** Android-Funk, Firmware, Ton und Haptik müssen am echten Gerät validiert werden.

Bei Problemen: andere Würfel-Apps schließen, Würfel aufwecken, Android-Freigaben prüfen, erneut suchen. **Verbindungsdetails → Diagnose kopieren** enthält Protokollgeneration und Fehlerstatus ohne MAC-Adresse oder Schlüssel. Fehlende gültige Stellung wird nicht als erfolgreiche Verbindung ausgegeben.

## Architecture and provenance

`SmartCubeBle.java` handles native BLE scanning, permission requests, GATT notifications and acknowledged queued writes. Only the local WebView receives the bridge. Background/teardown closes the link.

`smartcube-connection.js` serializes packet decoding, checks generations and counters and requests authoritative state after gaps. `smartcube-core.js` maps facelets and validates exact physical move paths. `smartcube-motion.js` is presentation-only. `smartcube-metrics.js` derives per-solve analysis; `smart-timer-ui.js` presents it on top of existing SolveClock, sessions and storage. No animation delay enters solve timing.

Protocol drivers derive from **gan-web-bluetooth 3.0.2**, Andy Fedotov, MIT, pinned to commit `65173e2cdd0fa38ef384f237f6da8d76c177ed1e`. Bundled aes-js/RxJS and all sources, locks and notices remain in `vendor-source/smartcube` and `third-party/smartcube`. No runtime protocol download or cloud relay is used. Approved CFOP artwork, launcher icon and Android update signing identity are retained.
