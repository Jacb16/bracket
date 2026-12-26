# Anleitung: Gruppenphase mit anschließender KO-Phase

Diese Anleitung beschreibt ein Turnier mit zwei gleich großen Gruppen:

- in der Gruppenphase spielt jedes Team gegen jedes andere Team;
- jedes Gruppenspiel besteht aus **zwei Sätzen à 5 Minuten**;
- anschließend folgen KO-Spiele nach Platzierung: **1A gegen 1B**, **2A gegen 2B**, **3A gegen 3B** usw.;
- Spielplan, Ergebnisse und Tabellen werden über das öffentliche Dashboard angezeigt.

Die Beispiele verwenden acht Teams mit vier Teams pro Gruppe.

## Überblick

Das Turnier wird in Bracket in zwei Phasen aufgebaut:

```text
Phase 1: Gruppenphase
  ├── Gruppe A: Jeder gegen jeden
  └── Gruppe B: Jeder gegen jeden

Phase 2: Platzierungs-KO-Spiele
  ├── 1. Gruppe A gegen 1. Gruppe B
  ├── 2. Gruppe A gegen 2. Gruppe B
  ├── 3. Gruppe A gegen 3. Gruppe B
  └── 4. Gruppe A gegen 4. Gruppe B
```

## 1. Turnier erstellen

1. Öffne auf der Startseite **Tournaments**.
2. Klicke auf **Create Tournament**.
3. Trage die Turnierdaten ein:
   - **Tournament Name:** z. B. `Sommerturnier 2027`
   - **Club:** den gewünschten Verein auswählen
   - **Dashboard Link:** einen kurzen, eindeutigen Linknamen, z. B. `sommerturnier-2027`
   - **Start Time:** Beginn des ersten Gruppenspiels
   - **Match Duration:** `10` Minuten
   - **Time Between Matches:** gewünschte Wechselzeit, z. B. `2` bis `5` Minuten
4. Aktiviere:
   - **Use two-set scoring for Round Robin and Swiss**
   - **Allow anyone to see the dashboard of rounds and matches**
   - **Automatically assign courts to matches**, falls Bracket die Spielfelder automatisch zuweisen soll
5. Speichere das Turnier.

Die Zwei-Satz-Option sorgt dafür, dass Round-Robin-Spiele automatisch als zwei 5-Minuten-Sätze angelegt und mit **10 Minuten Spieldauer** geplant werden. KO-Spiele bleiben normale, punktbasierte Spiele. Das angegebene Wechselintervall liegt zwischen den Spielen.

## 2. Teams eintragen

1. Öffne im Turniermenü **Teams**.
2. Klicke auf **Add Team**.
3. Lege die Teams einzeln an oder wähle **Multiple Teams**.
4. Für mehrere Teams schreibst du pro Zeile einen Teamnamen, z. B.:

   ```text
   Team 1
   Team 2
   Team 3
   Team 4
   Team 5
   Team 6
   Team 7
   Team 8
   ```

5. Speichere die Teams.

Spieler müssen nur angelegt werden, wenn ihre Namen zusätzlich innerhalb der Teams angezeigt werden sollen.

## 3. Gruppenphase anlegen

1. Öffne **Stages**.
2. Klicke, falls noch keine Phase vorhanden ist, auf **Add Stage**.
3. Benenne die Phase über das Drei-Punkte-Menü z. B. `Gruppenphase`.
4. Klicke innerhalb dieser Phase auf **Add Stage Item**.
5. Wähle den Typ **Round Robin** bzw. **Jeder gegen Jeden**.
6. Stelle die Teamanzahl auf `4`.
7. Erstelle das Phasenelement.
8. Öffne sein Drei-Punkte-Menü und benenne es `Gruppe A`.
9. Erstelle auf dieselbe Weise `Gruppe B`.

Die Phase enthält nun zwei Gruppenelemente:

| Gruppe | Team-Slots | Anzahl Spiele |
| --- | ---: | ---: |
| Gruppe A | 4 | 6 |
| Gruppe B | 4 | 6 |

Bei einer anderen Gruppengröße gilt für eine Gruppe mit `n` Teams:

```text
Spiele pro Gruppe = n × (n - 1) / 2
```

## 4. Teams den Gruppen zuweisen

Klicke bei jedem Gruppen-Element auf die leeren Team-Slots und wähle die Teams aus.

Beispiel:

| Gruppe A | Gruppe B |
| --- | --- |
| Team 1 | Team 5 |
| Team 2 | Team 6 |
| Team 3 | Team 7 |
| Team 4 | Team 8 |

Prüfe vor dem Start:

- jedes Team ist genau einer Gruppe zugeordnet;
- beide Gruppen sind gleich groß;
- alle Slots sind belegt;
- die Gruppennamen sind eindeutig.

## 5. KO- bzw. Platzierungsspiele anlegen

Für die verlangten Paarungen **1A gegen 1B**, **2A gegen 2B** usw. wird für jede Paarung ein eigenes Single-Elimination-Element mit zwei Teams angelegt.

1. Klicke auf **Add Stage**.
2. Benenne die neue Phase `KO-Phase` oder `Platzierungsspiele`.
3. Klicke in dieser Phase auf **Add Stage Item**.
4. Wähle **Single Elimination**.
5. Stelle die Teamanzahl auf `2`.
6. Erstelle vier Elemente und benenne sie anschließend jeweils über ihr Drei-Punkte-Menü:
   - `Spiel um Platz 1-2`
   - `Spiel um Platz 3-4`
   - `Spiel um Platz 5-6`
   - `Spiel um Platz 7-8`
7. Weise jedem Element die beiden vorherigen Gruppenplätze zu:

| Phasenelement | Slot 1 | Slot 2 |
| --- | --- | --- |
| Spiel um Platz 1-2 | `1st of Gruppe A` | `1st of Gruppe B` |
| Spiel um Platz 3-4 | `2nd of Gruppe A` | `2nd of Gruppe B` |
| Spiel um Platz 5-6 | `3rd of Gruppe A` | `3rd of Gruppe B` |
| Spiel um Platz 7-8 | `4th of Gruppe A` | `4th of Gruppe B` |

Die Plätze werden erst nach Abschluss der Gruppenphase auf die echten Teams aufgelöst.

### Alternative: echtes 8-Team-KO-System

Falls **1A gegen 1B**, **2A gegen 2B** usw. nur die Spiele der ersten KO-Runde sein sollen und danach weitere KO-Runden folgen sollen, erstelle statt vier 2-Team-Elementen:

- **ein** Single-Elimination-Element mit `8` Teams;
- Slot 1: `1st of Gruppe A`;
- Slot 2: `1st of Gruppe B`;
- Slot 3: `2nd of Gruppe A`;
- Slot 4: `2nd of Gruppe B`;
- Slot 5: `3rd of Gruppe A`;
- Slot 6: `3rd of Gruppe B`;
- Slot 7: `4th of Gruppe A`;
- Slot 8: `4th of Gruppe B`.

Direkt benachbarte Slots bilden jeweils ein Spiel. Danach treffen die Gewinner gemäß KO-Baum aufeinander.

## 6. Wertung und Gleichstände festlegen

1. Öffne **Rankings**.
2. Prüfe die für die Zwei-Satz-Spiele verwendete Rangliste.
3. Eine übliche Einstellung ist:
   - Sieg in einem Satz: `1`
   - Unentschieden in einem Satz: `0,5`
   - Niederlage in einem Satz: `0`
   - **Punkte aus dem Spielstand nicht zusätzlich hinzurechnen**
4. Speichere die Rangliste.

Bei zwei Sätzen werden die Punkte beider Sätze addiert. Das Gesamtergebnis des Spiels wird für Sieg, Remis oder Niederlage aus beiden Sätzen ermittelt.

> **Wichtig:** Bracket sortiert eine Gruppentabelle in erster Linie nach Punkten. Lege vorab fest, wie ein Punktegleichstand geregelt wird, und prüfe die Tabelle vor dem Wechsel zur KO-Phase.

## 7. Spielfelder anlegen

1. Öffne **Planning**.
2. Lege über **Create Court** alle Spielfelder an, z. B.:
   - `Feld 1`
   - `Feld 2`
3. Speichere die Felder.

## 8. Spielplan erstellen und prüfen

1. Klicke in **Planning** auf **Schedule All Unscheduled Matches**.
2. Prüfe im Plan:
   - alle Gruppenspiele sind zeitlich und räumlich eingeplant;
   - kein Team spielt gleichzeitig auf zwei Feldern;
   - zwischen den Spielen liegt ausreichend Wechselzeit;
   - die KO-Spiele liegen nach der letzten Gruppenrunde.
3. Ziehe Spiele per Drag-and-Drop auf ein anderes Feld oder an eine andere Position.
4. Öffne bei Bedarf ein Spiel, um:
   - ein Schiedsgericht zuzuweisen;
   - eine individuelle Spieldauer festzulegen;
   - eine individuelle Pause festzulegen.

## 9. Dashboard veröffentlichen

1. Öffne **Settings**.
2. Prüfe, dass ein **Dashboard Link** gesetzt ist.
3. Aktiviere die öffentliche Dashboard-Option.
4. Speichere die Einstellungen.
5. Klicke auf **Copy URL** und teile den Link mit Teams und Zuschauern.

Das Dashboard besteht insbesondere aus:

- `/dashboard`: Spielplan und Spiele;
- `/dashboard/live`: laufende und nächste Spiele sowie die letzten Ergebnisse;
- `/dashboard/standings`: Tabellen.

Die Live-Ansicht aktualisiert sich automatisch alle zehn Sekunden.

## 10. Gruppenphase durchführen

1. Öffne **Results**.
2. Klicke auf das abgeschlossene Spiel.
3. Trage bei Gruppenspielen beide Sätze ein:
   - **Satz 1:** Ergebnis für beide Teams
   - **Satz 2:** Ergebnis für beide Teams
4. Speichere das Ergebnis.
5. Kontrolliere Tabelle und Dashboard.
6. Wiederhole dies für jedes Gruppenspiel.

Starte die nächste Phase erst, wenn:

- alle Gruppenspiele bewertet sind;
- die Tabellen vollständig sind;
- offene Punktegleichstände geklärt sind;
- alle vier geplanten Platzierungen eindeutig feststehen.

## 11. KO-Phase starten

1. Öffne **Stages**.
2. Klicke auf **Next Stage**.
3. Kontrolliere die Vorschau der automatischen Zuweisungen:
   - `1st of Gruppe A` führt zum richtigen Team;
   - `1st of Gruppe B` führt zum richtigen Team;
   - dasselbe gilt für die Plätze 2, 3 und 4.
4. Klicke auf **Start the next stage**.
5. Kontrolliere danach erneut den Spielplan der KO-Spiele.

Falls ein KO-Spiel in einem noch nicht final geplanten Zeitslot liegt, plane oder verschiebe es in **Planning**.

## 12. KO-Spiele durchführen

1. Öffne in **Results** das jeweilige KO-Spiel.
2. Trage den normalen Punktestand ein. Satzfelder werden für KO-Spiele nicht verwendet.
3. Speichere das Ergebnis.
4. Prüfe die Ansicht live mit den Mannschaften und Zuschauerinnen bzw. Zuschauern.

Bei KO-Spielen verlangt Bracket einen Sieger mit mindestens zwei Punkten Vorsprung. Bei Gleichstand muss weitergespielt werden, bis dieser Abstand erreicht ist.

## 13. Turnier abschließen

1. Prüfe, ob alle Gruppenspiele und KO-Spiele ein Ergebnis haben.
2. Öffne das Dashboard und kontrolliere Tabellen sowie letzte Ergebnisse.
3. Verkünde die Sieger nach den jeweiligen Platzierungsspielen.
4. Wenn das Turnier nicht mehr bearbeitet werden soll, kannst du es unter **Settings** archivieren. Archivierte Turniere sind schreibgeschützt.

## Kurzcheck vor Turnierbeginn

- [ ] Turnier erstellt
- [ ] Zwei-Satz-Wertung aktiviert
- [ ] Dashboard öffentlich und Link geteilt
- [ ] Alle Teams eingetragen
- [ ] Gruppe A und Gruppe B erstellt
- [ ] Alle Teams einer Gruppe zugeordnet
- [ ] Alle KO-Paarungen über die richtigen Gruppenplätze verbunden
- [ ] Spielfelder angelegt
- [ ] Spielplan erstellt und auf Konflikte geprüft
- [ ] Ranglistenpunkte geprüft
- [ ] Vorgehen bei Punktegleichstand festgelegt
- [ ] Ergebnisse werden während des Turniers sofort in **Results** gepflegt
