# Plan: Schiedsgericht pro Begegnung

## Ziel und fachliche Regeln

Für jedes Match zwischen zwei Teams wird ein drittes Team als Schiedsgericht
zugewiesen. Die Zuordnung gilt für alle Stage-Typen (`ROUND_ROBIN`, `SWISS` und
`SINGLE_ELIMINATION`), wird zunächst automatisch und möglichst ausgeglichen
vorgenommen und kann vom Turnier-Admin geändert werden.

Für aufeinanderfolgende Runden einer K.-o.-Phase gilt eine speziellere Regel:
Verlierer der Matches, aus denen ein Folgematch gebildet wird, sind die bevorzugten
Kandidaten für dessen Schiedsgericht. Beim Finale wird also unter den Verlierern
der beiden Halbfinals ausgewählt. Die automatische Auswahl berücksichtigt auch
hier die bisherige Zahl an Schiedsgerichts-Einsätzen; der Admin kann die Wahl
ändern.

Verbindliche Regeln:

- Das Schiedsgericht ist ein Team desselben Turniers und darf nicht eines der
  beiden Teams sein, die in diesem Match antreten.
- Manuelle Admin-Änderungen bleiben bei späteren Planungs- und Aktualisierungsschritten
  erhalten, sofern die Zuordnung weiterhin gültig ist.
- Gibt es weniger als drei geeignete Teams oder stehen die Teilnehmer eines
  K.-o.-Matches noch nicht fest, bleibt die Zuordnung vorerst leer. Die Anwendung
  zeigt diesen Zustand deutlich an und darf nicht ersatzweise eines der spielenden
  Teams zuweisen.
- Sobald die Teilnehmer eines Matches feststehen, wird für ein noch nicht
  zugewiesenes Match automatisch ein Schiedsgericht gesucht. Eine bereits
  gespeicherte Zuordnung, die durch eine spätere Teilnehmerauflösung ungültig
  geworden ist, wird als Konflikt markiert und muss neu zugewiesen werden; eine
  manuelle Zuordnung wird nicht stillschweigend überschrieben.
- In einer späteren K.-o.-Runde werden zuerst die Verlierer der Matches geprüft,
  die laut K.-o.-Baum in dieses Match führen. Gibt es noch kein entschiedenes
  Vorgängermatch oder keinen geeigneten Verlierer, bleibt die normale Auswahl
  unter allen geeigneten Nicht-Teilnehmern als Fallback bestehen.

Als faire Erstzuweisung wird unter den Kandidaten das Team mit den bisher
wenigsten Schiedsgerichts-Einsätzen im Turnier gewählt. Bei Gleichstand wird eine
stabile Reihenfolge verwendet. Für K.-o.-Folgerunden sind die Kandidaten zunächst
die Verlierer der zugehörigen Vorgängermatches; andernfalls sind es alle geeigneten
Teams außer den tatsächlichen Teilnehmern. Die Teilnehmer werden pro Match aus den
tatsächlichen Team-IDs der beiden Match-Inputs ermittelt. Die StageType beeinflusst
diese gemeinsame Match-Logik nicht.

## Bestehende Architektur

- Matches werden gemeinsam in `backend/bracket/models/db/match.py` modelliert und
  in `backend/bracket/schema.py` als Tabelle `matches` definiert.
- Die Turnieransicht mit vollständigen Phasen, Runden und Matches entsteht in
  `backend/bracket/sql/stages.py`. Dort werden Match-Inputs samt Teams geladen.
- Anlegen und Ändern laufen über `backend/bracket/routes/matches.py` und
  `backend/bracket/sql/matches.py`. Die Foreign-Key-Prüfung für Turnierdaten ist
  in `backend/bracket/sql/validation.py` zentralisiert.
- Die Planungsseite ist `frontend/src/pages/tournaments/[id]/schedule.tsx`;
  Match-Karten öffnen `frontend/src/components/modals/match_modal.tsx`. Matches
  der verschiedenen Stage-Typen werden außerdem in gemeinsamen Komponenten wie
  `frontend/src/components/brackets/match.tsx` dargestellt.
- Das Frontend bezieht Match-Typen aus dem generierten OpenAPI-Client unter
  `frontend/src/openapi/`.

## Umsetzungsschritte

### 1. Datenbank und Backend-Modell

1. Eine Alembic-Migration ergänzt `matches.referee_team_id` als nullable
   Foreign Key auf `teams.id`. Nullable ist für Bestandsdaten, noch unbekannte
   K.-o.-Teilnehmer und Turniere mit weniger als drei geeigneten Teams erforderlich.
2. `Match` erhält `referee_team_id`; Match-Antworten mit Details enthalten zusätzlich
   das aufgelöste `referee_team` (oder laden es über einen gleichwertigen, zentralen
   Join). `backend/bracket/schema.py` wird synchron gehalten.
   Eine zusätzliche Verlierer-Relation ist nicht nötig: Folgematches verweisen
   bereits auf ihre Vorgängermatches; deren Verlierer lassen sich aus Teilnehmern
   und Ergebnis bestimmen.
3. Die Match-Abfrage in `backend/bracket/sql/stages.py` lädt den Namen des
   Schiedsgerichts mit. Die zusätzlichen Daten sollen über bestehende Match-
   Antworten verfügbar sein, ohne die Read-only-/Dashboard-Ansichten zu brechen.
4. Beim Löschen eines Teams wird der neue Foreign-Key-Fehler im vorhandenen
   Fehlerhandling von `backend/bracket/routes/teams.py` berücksichtigt. Eine
   referenzierte Schiedsgerichts-Zuordnung darf nicht zu einem unerklärlichen
   Serverfehler führen.

### 2. Validierung und Zuweisungslogik

1. `MatchBody` und, wo erforderlich, `MatchCreateBodyFrontend` erhalten ein
   optionales `referee_team_id`. Die zentrale Turnier-Foreign-Key-Prüfung stellt
   sicher, dass ein übergebenes Team zum Turnier gehört.
2. Eine Match-spezifische Prüfung verbietet die Zuweisung eines Teams, das bereits
   als tatsächlicher Teilnehmer des Matches feststeht. Leere oder noch nicht
   aufgelöste Slots werden nicht als konkrete Teams behandelt.
3. Zuweisung und Validierung werden in einer gemeinsamen Backend-Logik
   implementiert, statt sie in den StageType-spezifischen Schedulern zu duplizieren.
   Sie wird nach Match-Erstellung bzw. nachdem Teilnehmer-Inputs durch die
   Spielplan-/K.-o.-Logik aufgelöst wurden ausgeführt. Eine bestehende gültige
   Zuordnung wird dabei beibehalten; automatische Zuweisung erfolgt nur bei leerem
   Feld.
4. Bei einem K.-o.-Folgematch werden die Verlierer seiner Vorgängermatches aus den
   dortigen Match-Teilnehmern und Ergebnissen abgeleitet. Ist ein Vorgängermatch
   noch nicht entschieden (oder hat es keinen eindeutigen Verlierer), kann es
   zunächst keinen Kandidaten liefern. Sobald alle relevanten Ergebnisse vorliegen,
   wird unter den geeigneten Verlierern mit den wenigsten bisherigen
   Schiedsgerichts-Einsätzen gewählt. Bei Gleichstand gilt die stabile Reihenfolge.
   Falls kein geeigneter Verlierer verfügbar ist, wird auf geeignete Teams des
   Turniers außerhalb des aktuellen Matches zurückgegriffen.
5. Für die erste K.-o.-Runde sowie Round-Robin- und Swiss-Matches gibt es keine
   Vorgängermatch-Verlierer als Kandidaten; hier greift direkt die faire Auswahl
   unter allen geeigneten Teams, die nicht im Match spielen.
6. Wenn eine spätere Auflösung der K.-o.-Teilnehmer das zugewiesene Team zu einem
   Match-Teilnehmer macht, wird dieser Konflikt sichtbar gemacht und die Zuordnung
   muss korrigiert werden. Das Ergebnis- und Match-Scheduling darf dadurch keine
   falsche Teamidentität als Schiedsgericht ausgeben.

### 3. Admin-UI und Anzeige

1. Die Match-Bearbeitungsmaske in
   `frontend/src/components/modals/match_modal.tsx` bekommt ein Team-Auswahlfeld
   „Schiedsgericht“. Die Auswahl enthält keine der feststehenden spielenden Teams;
   nicht aufgelöste Teilnehmer werden im UI als noch nicht prüfbar behandelt.
   Speichern sendet `referee_team_id` über den bestehenden Match-Update-Aufruf.
2. Die Spielplan-Karten in
   `frontend/src/pages/tournaments/[id]/schedule.tsx` zeigen das zugewiesene
   Schiedsgericht. Eine fehlende oder ungültig gewordene Zuordnung ist optisch
   eindeutig erkennbar, damit der Admin offene Fälle schnell findet.
3. Falls dieselben Matches in der öffentlichen Anzeige oder in Bracket-Ansichten
   angezeigt werden, kann der Teamname aus der Match-Antwort ergänzt werden. Die
   Änderung bleibt dort rein lesend; Bearbeitungsrechte bleiben beim Admin.
4. Neue UI-Texte werden in den Übersetzungsdateien unter
   `frontend/public/locales/` ergänzt. Nach Backend-Schemaänderungen wird der
   OpenAPI-Client gemäß dem vorhandenen `openapi-ts`-Skript neu generiert.

### 4. Tests

- Backend-Integrationstests für Match-Erstellung und -Änderung: gültige Zuweisung,
  Ablehnung eines Teams aus einem anderen Turnier sowie Ablehnung eines der beiden
  Match-Teilnehmer als Schiedsgericht.
- Tests für automatische Zuweisung: nur ein geeignetes Team, ausgewogene Verteilung
  bei mehreren Matches und kein Überschreiben einer gültigen manuellen Auswahl.
- K.-o.-Integrationstest: nach abgeschlossenen Halbfinals wird der Verlierer eines
  der beiden Halbfinals als Schiedsgericht fürs Finale ausgewählt; Auswahl und
  Tie-Break berücksichtigen vorhandene Schiedsgerichts-Einsätze und schließen die
  beiden Finalisten aus.
- Tests für noch nicht aufgelöste Inputs und für den Fall, dass eine spätere
  Auflösung die bisherige Zuweisung ungültig macht.
- Tests, dass die Match-Antwort den zugehörigen Teamdatensatz enthält und dass
  `ROUND_ROBIN`, `SWISS` und `SINGLE_ELIMINATION` denselben Pfad nutzen.
- Frontend-Checks für Anzeige, Auswahl und Speichern der Zuweisung sowie den
  sichtbaren Zustand „nicht zugewiesen“.

## Abnahmekriterien

- Bei jedem Match mit zwei feststehenden Teilnehmern und mindestens einem
  geeigneten dritten Team ist ein Schiedsgericht-Team gespeichert und sichtbar.
- Für ein K.-o.-Folgematch wird, sofern mindestens ein geeignetes Vorgängermatch
  einen Verlierer hervorgebracht hat, bevorzugt einer dieser Verlierer als
  Schiedsgericht gewählt.
- Das Schiedsgericht ist ein Team desselben Turniers und verschieden von beiden
  Match-Teilnehmern.
- Alle drei Stage-Typen funktionieren ohne separate fachliche Implementierungen.
- Der Admin kann die automatische Wahl ändern; eine gültige manuelle Wahl bleibt
  bei Änderungen des Spielplans erhalten.
- Bei nicht lösbaren Fällen (zu wenige geeignete Teams oder noch offene
  K.-o.-Teilnehmer) wird kein spielendes Team eingetragen und der offene Zustand
  ist für den Admin klar erkennbar.

## Zu bestätigende Produktannahmen

- „Geeignet“ bedeutet zunächst: aktives Team desselben Turniers. Falls inaktive
  Teams ebenfalls Schiedsgericht stellen dürfen, ist die Filterung bei Auswahl
  und automatischer Zuweisung anzupassen.
- Die Rotation wird über das ganze Turnier ausgeglichen, nicht separat je Phase.
- Für Matches mit noch unbekannten K.-o.-Teilnehmern erfolgt die automatische
  Zuweisung erst, wenn beide Team-IDs feststehen. Bis dahin zeigt die UI die
  Zuordnung als offen an.
