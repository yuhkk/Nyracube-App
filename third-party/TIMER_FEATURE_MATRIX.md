# Timer-Funktionsabgleich · 3.0.0

Referenz: Cubench 2.1.1, Git-Commit `c8616e4b77572e4004c8a331b82498f086a50b0c`, veröffentlicht mit ausgeschaltetem SmartCubeGate. Abgleich am 11.11.2026 anhand des offiziellen Quellcodes. Das Layout ist für den bestehenden CFOP Trainer neu umgesetzt.

| Funktion der Referenz | Umsetzung im CFOP Trainer |
| --- | --- |
| Tippen/Loslassen zum Start, Tippen zum Stoppen | Timerfläche mit Pointer- und Leertastenbedienung |
| Inspection halten/loslassen, automatisch, offiziell | Drei Modi; offizielle Freigabe nach 500 ms; +2 ab Ablauf, DNF zwei Sekunden später |
| Einstellbare Inspection-Dauer | 0–600 Sekunden; 0 überspringt Inspection |
| Klassische oder offizielle Inspection-Töne | Drei Schluss-Signale oder originale Ansagen bei 8 und 12 Sekunden, getrennt abschaltbar |
| Zeit während des Lösens ausblenden | Option „Zeit während des Lösens anzeigen“; restliche Oberfläche blendet sich während des Versuchs aus |
| Wachhalten | Timeroption; nur sichtbare Timeransicht, nicht Menüs oder Hintergrund |
| Timer-Schrift und -Größe | Modern, Digital, Monospace, Leicht, Schmal; drei Größen; gebündelte Originalfonts mit Lizenzhinweisen |
| Hohe Präzision | Anzeige mit zwei oder drei Dezimalstellen; Speicherung immer in ganzzahligen Millisekunden |
| Vergleichsfarben und Stichprobengröße | Farben vergleichen die letzten 10–10.000 Versuche; Größe einstellbar |
| Scramble-Vorschau Würfel/Netz/aus | 3D oder 2D aus dem tatsächlichen Zustand, pro App auswählbar; Clock/Square-1 als Netz |
| Letzte Sessionzeiten als Balken/Liste | Letzte zwölf Versuche, DNF mit ursprünglicher Zeit als Balken |
| Rekordmeldungen alle/PB/keine | Dezenter Text unter dem Timer; Verdachtsprüfung bei Zeit unter der Hälfte der bisherigen PB |
| Trainingsarten-Schnellzugriff | Auf der Timerseite abschaltbar |
| Eigene Trainingsarten und Reihenfolge | Puzzle, Name, Scramble-Art, Blind-Statistiken, Inspection, bis zu acht Phasen; umbenennen, ausblenden, ordnen, löschen |
| 12 Puzzles | 2×2–7×7, Megaminx, Pyraminx, Skewb, Square-1, Clock, FTO |
| Random-State-Scrambles | Echte native Cubench-Generatoren für 2×2, 3×3, Pyraminx, Square-1, FTO und Skewb; übrige Puzzles verwenden die Referenzgeneratoren |
| Spezielle 3×3-Scrambles | F2L, Last Layer, PLL, nur Ecken/Kanten, Roux zweiter Block/letzte zehn Teile/letzte sechs Kanten, ungerade Permutation |
| Große-Würfel-Notation | r/u/f oder Rw/Uw/Fw |
| Drei Clock-Notationen | WCA und beide Pin-Schreibweisen; Pin-Notation als Text, entsprechend der Referenz |
| Farbe der letzten Ebene | Alle sechs Farben; korrekte Umbenennung der Züge und Hinweis zur anschließenden Würfelhaltung |
| Cross-Solver | Alle kürzesten Lösungen für eine Farbe, Gegenfarben oder alle sechs; passend umbenannte Züge mit Drehung zum Cross nach unten; manuell und automatisch abspielbar |
| Sessions | Pro Trainingsart; anlegen, umbenennen, auswählen, zusammenführen oder mit Bestätigung löschen |
| Manuelle Zeiten und Bearbeitung | Millisekunden, Datum, Strafe, Scramble, Notiz und Phasendauern |
| +2/DNF und ursprüngliche Zeit | Ursprüngliche Messung bleibt erhalten; Strafen und DNF lassen sich zurücknehmen |
| Notizen, Verlauf, Kopieren | Durchsuchbar, neu/alt/beste Zeit oder beste Ao5/12/50/100; Detailnavigation zum vorigen/nächsten Versuch |
| Ao5/Ao12/Ao50/Ao100 und Bestwerte | Entsprechend Cubench: je 1/1/2/5 Best-/Schlechtwerte gestrichen; Durchschnittsdetails zeigen die beteiligten und gestrichenen Versuche |
| Mo3, Mittel, Bestzeit, Erfolgsquote | Aktuell und beste Mo3; Mittel erfolgreicher Versuche; Blind-Erfolgsquoten über 12/50/100 und insgesamt |
| Veränderbare Statistikfelder | Drei frei wählbare Kennzahlen, getrennt für normale und Blind-Trainingsarten |
| Diagramme | Verlauf, Verteilung, Trainingstage und mittlere Phasendauern; letzte 12/50/100 oder alle Versuche |
| CSV-Import/Export | Cubench-kompatible Spalten einschließlich DNF-Ursprungszeit, +2, Zwischenzeiten, Scrambles und Notizen; Duplikatprüfung beim Zusammenführen |
| Vollständiges Backup/Wiederherstellung | Eigene JSON-Sicherung aller Timerdaten und Einstellungen sowie optional des vorhandenen CFOP-Lernfortschritts; Importvorschau und Bestätigung vor Ersetzen |
| Daten lokal/offline | IndexedDB für Timerdaten; zusätzlicher Wiederherstellungsmarker für aktive/gerade gestoppte Versuche; System-Dateidialog ohne Speicherberechtigung |

Das Cubench-eigene binäre Datenbank-Backup wird nicht als Austauschformat gelesen. Für die Übernahme bestehender Cubench-Zeiten dient dessen CSV-Export; vollständige CFOP-Trainer-Sicherungen verwenden das neue JSON-Format.

Bluetooth, Smartcube-Analyse und der nicht veröffentlichte Coach-Dienst gehören nicht zum Timerumfang der hier verwendeten freigegebenen Referenz. Der bereits besprochene spätere Smartcube-Ausbau bleibt davon getrennt.

## Technische Prüfgrenzen

Die nativen Generatoren und der Cross-Solver wurden tatsächlich auf einer JVM mit Android-Context-/Resources-Testdoubles ausgeführt. Square-1 liest dabei die echten mitgelieferten Tabellen. Die erzeugten Zugfolgen wurden mit einem unabhängigen cubing.js-Modell eingelesen; alle zurückgegebenen Cross-Folgen des Testbeispiels lösen das Kreuz in den sechs Farben. Browsertests simulieren die native Dateiauswahl und Audio-/Haptik-Brücke. Ein physisches Android-Gerät einschließlich System-Dateidialog, Lautsprecher und Vibrationsmotor wurde hier nicht getestet.
