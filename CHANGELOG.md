# Changelog

Alle wichtigen Änderungen an diesem Projekt. Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionierung nach [Semantic Versioning](https://semver.org/lang/de/).

## [3.14.1] – 2027-01-01

### Behoben
- „Alte Karfreitage prüfen“ bietet einen als „Frei“ eingetragenen Karfreitag nicht mehr als Zeitausgleich an, wenn du auf Montage in einem Land warst, in dem er Feiertag ist (z. B. Deutschland). Maßgeblich sind der nächste Montage-Tag davor und danach. Ist das Einsatzland nicht eindeutig (verschiedene Länder, Schweiz), steht dort nur ein Hinweis. Schon bestätigte und gespeicherte Monate ändern sich nicht.
- Ein Monat, in dem nur Bundesland oder Häkchen gewählt ist, übernimmt Grundgehalt, Taggeld und Startsalden aus dem heutigen Stand. Die Auswahl und von Hand Eingetragenes bleiben.
- Der Import fragt bei einem solchen Monat nicht mehr „schon vorhanden“, außer es steht etwas von Hand Eingetragenes darin.

### Bitte prüfen
- Grundgehalt, Taggeld und „Lehrling“, die in 3.14.0 in einem Monat gesetzt wurden, in dem nur das Bundesland oder „voll versichert“ gewählt und sonst nichts erfasst war: 3.14.1 kann sie nicht von Vorbelegtem unterscheiden und übernimmt den heutigen Stand.

## [3.14.0] – 2026-12-29

### Neu
- Feld „Trotzdem voll versichert“ je Monat, etwa bei Ein- oder Austritt, Unterbrechung oder Kurzarbeit. Es erscheint nur bei Monaten bis zur Geringfügigkeitsgrenze.
- Hinweise, wo sich die Versicherung nicht sicher beurteilen lässt: nur Sonderzahlung, Wechsel im Jahr, Urlaubsersatzleistung (erkannt am Namen des Postens), als begünstigt erfasste Prämie.

### Behoben
- Angestellte bis zur Geringfügigkeitsgrenze (2024: 518,44 €, 2025 bis 2027: 551,10 € im Monat) bekommen keine Sozialversicherung mehr abgezogen, auch nicht von Urlaubs- und Weihnachtsgeld. Gespeicherte Monate zeigen „veraltet“ und ändern sich erst nach „Neu berechnen“.
- Nach dem Speichern steht nicht mehr, dass sich die Abrechnung erst beim erneuten Speichern ändert.
- Die Auswahl des Bundeslands bleibt auch in einem sonst leeren Monat beim Blättern erhalten.
- Die Jahres-CSV nennt bei Lehrlingen kein Bundesland mehr, wie die Monats-CSV.
- Schmale Handys: Das Auswahlfeld für das Bundesland ist breit genug für „Niederösterreich“.

## [3.13.0] – 2026-12-27

### Neu
- Auswahl „Bundesland des Arbeitsorts“ je Monat (Bezahlung, ab 2026). Für Wien zieht der Rechner 0,75 % statt 0,5 % Wohnbauförderungsbeitrag ab: nur vom laufenden Bezug bis zur Höchstbeitragsgrundlage, nicht bei Sonderzahlungen, nicht bei Lehrlingen und nicht bis zur Geringfügigkeitsgrenze. Ohne Auswahl bleibt es bei 0,5 %. Ein neuer Monat startet ohne Auswahl.
- Unter Gespeicherte Monate steht an betroffenen Monaten ein Hinweis. Gespeicherte Fassungen ändern sich erst beim erneuten Speichern.
- Das Bundesland steht in der CSV von Monat und Jahr und ist in Sicherungen enthalten; ältere Sicherungen lassen sich weiter laden.

## [3.12.0] – 2026-12-25

### Neu
- Hinweis beim Start, wenn alte Karfreitage noch nicht geprüft sind. „Ansehen“ führt zur Liste, „Später“ blendet ihn bis zum nächsten Start aus.
- „Alte Karfreitage prüfen“: Jeder Tag lässt sich einzeln beantworten, dazu alle auf einmal.
- „Hinweise & Annahmen“ stehen jetzt auch unter Ergebnis (nicht im Ausdruck).

### Behoben
- „veraltet“ erscheint jetzt auch, wenn sich der Durchschnitt der Vormonate ändert, aus dem Urlaubs- und Feiertagsentgelt eines gespeicherten Monats gerechnet sind. „Neu berechnen“ übernimmt den neuen Durchschnitt. Ein selbst eingetragener Satz bleibt. Der Durchschnitt allein macht einen Monat nicht mehr „geändert“. Feiertagsmonate, die vor 3.9.0 oder ohne erfasste Vormonate gespeichert wurden, können dadurch neu „veraltet“ zeigen.
- Import kurz nach einer Eingabe: Die verzögerte automatische Sicherung überschreibt die importierten Daten nicht mehr. Die Eingabe wird vor dem Import gesichert.
- „Alte Karfreitage prüfen“ listet jetzt auch Karfreitage, die ein Dienstplan (5/2 oder eigener) vor 3.10.0 als „Frei“ eingetragen hat. Nach Bestätigung wird daraus Zeitausgleich mit 5,5 h; ohne Bestätigung ändert sich nichts. Von Hand auf „Frei“ gestellte Tage in einem Dienstplan-Monat sehen gleich aus und können ebenfalls erscheinen – „So lassen“ behält sie.
- 2024 rechnet mit eigenen Werten statt mit denen von 2025: Tarif, Verkehrsabsetzbetrag 463 €, Höchstbeitragsgrundlage 6.060 / 12.120 €, Grenzen der Arbeitslosenversicherung, Freigrenze für Sonderzahlungen 2.447 € (§ 124b Z 449 EStG) und Inlands-Taggeld 26,40 €. Die Ersatz-Warnung für 2024 entfällt; Jahre davor nehmen jetzt 2024 als nächstgelegenes Jahr. Betroffene gespeicherte Monate behalten ihre Fassung und zeigen „veraltet“.

### Geändert
- „veraltet“ nennt die Ursache (Durchschnitt der Vormonate, früherer Monat des Jahres, Einstellungen, Rechenregeln) – unter Gespeicherte Monate als Zeile, sonst beim Überfahren der Markierung.
- Wertetabelle in den Einstellungen: neuestes Jahr zuerst, damit 2027 am Handy ohne Wischen sichtbar ist. Darunter steht, dass die AK-Umlage 2027 nicht bestätigt ist.
- Hinweis zur Einschleifung: Die Arbeitnehmerveranlagung steht nur mehr dabei, wenn die Sonderzahlungen des Jahres selbst über der Freigrenze liegen (§ 41 Abs 4 EStG). Bei Eintritt im Lauf des Jahres steht der Arbeitgeber nicht dabei (§ 77 Abs 4 EStG); greift keiner der beiden Wege, entfällt der Hinweis.
- Anzahl der geschätzten Monate steht jetzt auch in der Zeile zum Jahressechstel unter Ergebnis und beim Kontrollsechstel im Dezember.
- Neuer Hinweis, wenn der Eintritt in den Einstellungen erfassten Monaten widerspricht. Er sagt auch, dass die Einstellungen nach einem Arbeitgeberwechsel im Jahr für alle Monate gelten; dasselbe steht bei „Dienstverhältnis begann nach dem 31.12.2026“. Die Rechnung ändert sich nicht.
- Englische Ansicht: bisher deutsche Texte übersetzt (Rechnung unter Ergebnis, Kalender-Beschriftungen mit Feiertag oder Land, einzelne Hinweise); zehn Einträge ohne Verwendung entfernt.
- Englische Ansicht: „ASSUMPTION“ überdeckt den Text der Annahmen am Handy nicht mehr.
- Quellen der Beitragssätze 2027 und der Werte 2024 stehen in `ueberblick.md`.

## [3.11.0] – 2026-12-24

### Neu
- Einstellung „Eintritt (Monat)“ (Einstellungen → Grunddaten, freiwillig): Bei Eintritt im laufenden Jahr zählen die Monate davor beim Jahressechstel mit 0.
- Hinweise zu Sonderzahlungen, jeweils nur, wenn sie den Monat betreffen: fehlende Monate seit Jänner, Freigrenze über- oder unterschritten, mögliche Rückzahlung durch die Einschleifung (§ 77 Abs 4, § 41 Abs 4 EStG), Kontrollsechstel im Dezember in beide Richtungen (§ 77 Abs 4a EStG): zu viel begünstigt besteuert, oder ein Teil nach Tarif besteuert, obwohl im Jahressechstel noch Platz ist. Einschleifung, Gutschrift und Kontrollsechstel sind nicht eingerechnet.

### Behoben
- Lohnsteuer auf Sonderzahlungen über das ganze Jahr (§ 67 Abs 1 und 2 EStG): Das Jahressechstel ergibt sich aus den laufenden Bezügen seit Jänner samt steuerpflichtigen Zulagen und Überstunden statt aus 2 × Grundgehalt. Der Freibetrag von 620 € gilt nur einmal im Jahr, und was frühere Sonderzahlungen vom Sechstel verbraucht haben, fehlt den späteren; der Teil darüber wird nach Tarif besteuert. Steigt das Sechstel später über die Freigrenze, wird die Steuer auf frühere Sonderzahlungen nachgeholt.
- Sozialversicherung auf Sonderzahlungen: Die Höchstbeitragsgrundlage (2027: 14.820 €) gilt für alle Sonderzahlungen eines Kalenderjahres zusammen statt für jede einzeln (§ 54 Abs 1 ASVG).

### Geändert
- Frühere Monate wirken auf spätere: Vormonate zählen mit den Eingaben der gespeicherten Fassung, sonst mit dem Entwurf, immer nach den aktuellen Regeln. Gespeicherte Monate behalten ihre Fassung und zeigen „veraltet“, wenn sich ihr Ergebnis ändert – auch wenn ein früherer Monat neu gespeichert wird.

### Bekannte Einschränkung
- Das Jahressechstel rechnet nach Arbeitsmonaten, nicht nach dem Tag der Auszahlung. Fehlende Monate zählen mit dem Grundgehalt des nächstgelegenen erfassten Monats. Über 25.000 € begünstigte Sonderzahlungen im Jahr gelten 27 % und 35,75 %; gerechnet wird weiter mit 6 %, die App warnt.

## [3.10.1] – 2026-12-24

### Neu
- Einstellung „Dienstverhältnis begann nach dem 31.12.2026“ (Einstellungen → Grunddaten): Ab 2027 gelten dann bei niedrigem Entgelt die höheren Sätze der Arbeitslosenversicherung (1 / 2 / 2,95 %, Lehrlinge 1 / 1,15 %). Standard ist aus. Die Einstellung gilt für alle Monate; gespeicherte Monate behalten ihre Fassung und zeigen „veraltet“, wenn sich das Ergebnis ändert.
- Karte „Alte Karfreitage prüfen“ unter Gespeicherte Monate: listet Karfreitage, die vor 3.10.0 mit 0 h als Zeitausgleich, Ruhezeit oder Urlaub eingetragen wurden, und setzt sie auf Wunsch auf 5,5 h. „So lassen“ blendet sie dauerhaft aus. Gespeicherte Abrechnungen bleiben unverändert; der Monat zeigt „geändert“, bis er neu gespeichert wird.

### Behoben
- Arbeitslosenversicherung 2027 bei niedrigem Entgelt: Für Dienstverhältnisse, die am 31.12.2026 bestanden haben, gelten 0,5 / 1,5 / 2,5 % (statt 0 / 1 / 2 %), für Lehrlinge 0,5 % und darüber 1,15 % (AMPFG § 11 Abs 6 idF BGBl. I 62/2026). Das gilt getrennt für laufenden Bezug und Sonderzahlung. Begann das Dienstverhältnis später, sind die Sätze höher (neue Einstellung); der Lohnrechner zeigt als Annahme, womit er rechnet. Gespeicherte Monate 2027 mit niedrigem Entgelt oder niedriger Sonderzahlung behalten ihre Fassung und zeigen „veraltet“.
- Freigrenze für Sonderzahlungen (§ 67 Abs 1 EStG): 2.570 € für 2025 und 2.615 € für 2026 statt 2.100 €. Verglichen wird jetzt in allen Jahren das Jahressechstel (genähert 2 × Grundgehalt) statt der einzelnen Sonderzahlung nach SV. Damit bleiben Sonderzahlungen nur bei niedrigem Grundgehalt ganz steuerfrei; kleinere Sonderzahlungen bei höherem Gehalt werden über dem Freibetrag von 620 € mit 6 % besteuert. Betroffene gespeicherte Monate behalten ihre Fassung und zeigen „veraltet“.
- Zeitausgleich, Ruhezeit oder Urlaub mit 0 h an einem Arbeitstag: Der Lohnrechner warnt jetzt und nennt die Normalarbeitszeit. Bisher stand dort fälschlich „Tag ohne Normalarbeitszeit“, bei Urlaub gar nichts. Betroffen sind vor allem Karfreitage, die vor 3.10.0 eingetragen wurden.
- „veraltet“ erkennt auch eine geänderte Zahl der Urlaubstage.

### Geändert
- Ergänzung zu 3.10.0 (Karfreitag kein Feiertag): Auch an einem freien Karfreitag entfällt das Feiertagsentgelt. Zeitausgleich und Ruhezeit buchen an diesem Tag 5,5 h, Urlaub zählt als Urlaubstag. Vor 3.10.0 eingetragene Tage stehen noch mit 0 h und bleiben unverändert, bis sie über die neue Karte oder im Kalender geändert werden. Danach bietet der Folgemonat den neuen Endstand der Zeitkonten zum Übernehmen an.
- Höchstbeitragsgrundlage 7.410 € und Grenzen der Arbeitslosenversicherung 2.327 / 2.539 / 2.751 € für 2027 sind amtlich belegt (Aufwertungszahl 1,046, BGBl. II 386/2026 vom 23.12.2026). Der Hinweis „vorläufig“ und der Stern in der Wertetabelle entfallen.

### Bekannte Einschränkung
- Bei Dienstplan 5/2 oder einem eigenen Dienstplan hat 3.9.0 planfreie Karfreitage als „Frei“ eingetragen. Die Karte „Alte Karfreitage prüfen“ listet diese Tage nicht; der Zeitausgleich kann dann 5,5 h zu hoch stehen. Bitte den Tag im Kalender prüfen.

## [3.10.0] – 2026-12-23

### Neu
- Steuer- und SV-Werte 2027: Tarifstufen, Verkehrsabsetzbetrag 508 € und Freigrenze für Sonderzahlungen 2.675 € laut Inflationsanpassungsverordnung 2027 (BGBl. II 260/2026); Überstundenzuschläge nach §68 Abs 2 wieder bis 10 h / 120 € (die Anhebung auf 15 h / 170 € galt nur 2026); Homeoffice-Pauschale ab 2027 nicht mehr steuer- und SV-frei. Ab Jänner 2027 rechnet Pay-Check damit statt mit den Werten 2026.
- **Vorläufig:** Höchstbeitragsgrundlage 7.410 € (Sonderzahlungen 14.820 €) und die Grenzen der Arbeitslosenversicherung 2.327 / 2.539 / 2.751 € stammen aus ÖGK-Angaben vor der amtlichen Kundmachung. Der Lohnrechner zeigt das als Annahme, die Wertetabelle in den Einstellungen mit Stern. Die ab 2027 vom Beginn des Dienstverhältnisses abhängige AV-Staffel ist nicht abgebildet (sichtbare Annahme).

### Behoben
- Englisch: Die Zahl der Hinweise und Annahmen wird übersetzt; „1 Annahme“ statt „1 Annahmen“.

### Geändert
- Karfreitag ist in Österreich kein Feiertag mehr (seit 2019; stattdessen der „persönliche Feiertag“ als Urlaubstag). Arbeit am Karfreitag zählt als normaler Freitag mit 5,5 h Normalarbeitszeit, ohne Feiertagszuschlag und ohne Feiertagsentgelt. Für andere Länder (z. B. Deutschland bei Montage im Ausland) bleibt der Karfreitag Feiertag. Gespeicherte Monate mit Arbeit am Karfreitag behalten ihre Fassung und zeigen „veraltet“; ein bewusstes Neuberechnen übernimmt die neue Regel.

## [3.9.0] – 2026-11-27

### Neu
- Feiertagsentgelt (Lohnart 1664, § 9 Arbeitsruhegesetz): Jeder Feiertag Mo–Fr bringt automatisch die ausfallende Normalarbeitszeit (8,25 h bzw. 5,5 h) × denselben Durchschnitt wie das Urlaubsentgelt. Wird am Feiertag gearbeitet, kommt es zusätzlich zum Feiertagsarbeitsentgelt. Feiertage am Wochenende bringen nichts; bei Montage im Ausland zählen die Feiertage des Einsatzlandes.
- Der Satz unter Bezahlung heißt jetzt „Urlaubs- und Feiertagsentgelt“ und erscheint auch in Monaten mit Feiertag ohne Urlaub; der Hinweis zeigt beide Rechnungen.

## [3.8.0] – 2026-11-26

### Geändert
- Urlaubskonto läuft jetzt je Monat wie das ZA-Konto: Unter Zeitkonten trägst du einmal ein, wie viele Urlaubstage du am Monatsanfang hast (z. B. vom Lohnzettel). Urlaubstage im Kalender gehen ab, der nächste Monat beginnt mit dem Rest, und am 1. Jänner kommt der Jahresanspruch dazu – nicht genommener Urlaub bleibt erhalten. Beispiel: Anfang Dezember 29, im Dezember 4 Tage Urlaub → Ende Dezember 25 → 1. Jänner 50.
- Ein eigener Stand in einem späteren Monat hat Vorrang; leer heißt automatisch aus dem Vormonat. Der Stand gehört nicht zu den Lohndaten, gespeicherte Monate werden dadurch nicht „geändert“.
- Ein in 3.7.0 eingetragener Übertrag wird zum Stand am 1. Jänner (Übertrag + Anspruch). „Stand heute“ und „geplant“ entfallen.

## [3.7.0] – 2026-11-26

### Neu
- Urlaubskonto mit **Stand heute**: Übertrag + Anspruch − bis heute genommene Tage. Urlaubstage, die später im Kalender eingetragen sind, zählen als geplant; der Verlauf zeigt, was danach übrig bleibt.
- Übertrag (Resturlaub aus dem Vorjahr) direkt unter dem Urlaubskonto eintragen, zum Beispiel vom Lohnzettel. Ab einem eingetragenen Übertrag wandert der Rest automatisch ins nächste Jahr; ein eigener Wert hat immer Vorrang.

## [3.6.0] – 2026-11-26

### Neu
- Urlaub als Tagesart **U** im Kalender: Jeder Tag zählt mit seiner Normalarbeitszeit (Mo–Do 8,25 h, Fr 5,5 h), ein halber Tag mit der Hälfte. Wochenenden und Feiertage verbrauchen keinen Urlaub, der ZA-Topf bleibt unberührt.
- Urlaubsentgelt (Lohnart 1663) nach dem Ausfallprinzip: Das Grundgehalt läuft weiter, dazu kommt je Urlaubsstunde der Durchschnitt der Überstunden, Zuschläge, On-Site- und Lenkzeit-Zulage aus den letzten erfassten Monaten (Standard 3 Monate ≈ 13 Wochen), geteilt durch deren Sollstunden. Taggeld, Homeoffice-Pauschale und Prämien zählen nicht dazu, die Montageprämie auf Wunsch. Der Rechenweg steht unter Bezahlung; steht der Satz am Lohnzettel, lässt er sich dort eintragen.
- Urlaubskonto unter Zeitkonten: Anspruch je Kalenderjahr (Einstellungen, Standard 25 Tage), genommen und Rest. Die Jahresübersicht zeigt Urlaubstage und Urlaubsentgelt.
- Einstellungen: Urlaubsanspruch, Zeitraum für den Durchschnitt, Montageprämie im Urlaubsentgelt.

## [3.5.1] – 2026-11-25

### Behoben
- Sichtschutz im Kalender: Die Stunden bei Büro und Homeoffice (z. B. „8,25“) wurden in Privacy wie Geldbeträge verwischt. Kalender-Stunden aller Tagesarten bleiben in Privacy jetzt lesbar und werden in Streng verwischt – auch ganze Zahlen wie „M 9“ und Werte wie „RZ 5,5“, die bisher in keiner Stufe verdeckt wurden.
- Hinweise wie „ZA-Topf fast voll: 150,00 von 160,00 h“ und der Dialog „Zeiten importieren“ zählen als Zeit, nicht als Geld.

## [3.5.0] – 2026-11-25

### Geändert
- Sichtschutz in zwei klaren Stufen: **Privacy** verwischt nur noch Geldbeträge (Netto, Brutto, Abzüge, Sätze, Beträge, Eingabefelder für Gehalt und Taggeld). Stunden, Zeitkonten, Tage und Prozentwerte bleiben lesbar. **Streng** verwischt zusätzlich alle Stunden, Zeitkonten, Prozentwerte, Diagrammbeschriftungen und die Monatsnamen in der Tabelle.

### Behoben
- Sichtschutz: Datumsangaben wie „Di 06.10.“ werden nicht mehr verwischt.

## [3.4.1] – 2026-11-25

### Behoben
- ZA-Maximum gilt jetzt für alle Monate: Bisher übernahm nur der gerade geöffnete Monat einen neuen Wert aus den Einstellungen; Monate, die schon angelegt waren, rechneten weiter ohne Maximum. Monate ohne gespeicherte Fassung folgen jetzt immer dem Wert aus den Einstellungen. Für gespeicherte Monate fragt Pay-Check beim Speichern der Einstellungen, ob der Wert übernommen werden soll; die gespeicherte Fassung bleibt dabei erhalten und der Monat wird als „geändert“ markiert.

## [3.4.0] – 2026-11-23

### Neu
- Sichtschutz: Das Auge oben rechts (neben Hell/Dunkel) verwischt Beträge, Stunden und Prozentwerte auf dem Bildschirm, z. B. wenn jemand mitschaut. Über den kleinen Pfeil daneben gibt es drei Stufen: Aus, Privacy und Streng (zusätzlich Diagrammbeschriftungen und Monatsnamen in der Tabelle). Eingabefelder werden beim Anklicken lesbar, Datumsangaben und Hilfetexte bleiben sichtbar, Druck und PDF sind nicht betroffen. Die Stufe bleibt gespeichert. Es ist ein Sichtschutz, keine Zugriffssicherung: die Daten bleiben unverändert.

## [3.3.0] – 2026-11-10

### Geändert
- Neutrales Design: Der dunkelrote Akzent entfällt. Hauptbuttons, Auswahl, Links und aktive Reiter sind jetzt dunkel (im Dunkelmodus hell) mit hellgrauen Flächen. Rot bleibt als gedämpftes Signal nur für Warnungen, Abweichungen, negative Werte und Feiertage.

## [3.2.0] – 2026-11-04

### Neu
- Einsatzland: alle Länder Europas, z. B. Tschechien, Slowakei, Ungarn, Polen, Slowenien, Kroatien, Skandinavien, Baltikum, Balkan, Großbritannien, Türkei – mit ihren landesweiten Feiertagen. Orthodoxe Feiertage werden nach dem orthodoxen Ostertermin berechnet.
- Steuerfreies Taggeld je Land nach den österreichischen Auslandsreisesätzen (Länder-Grundsatz). Wo noch kein Satz hinterlegt ist (Serbien, Montenegro, Nordmazedonien, Weißrussland, Kosovo, Andorra, San Marino), gilt vorsichtig der Inlandssatz und die App warnt.
- Hinweise bei Ländern mit regionalen oder jährlich wechselnden islamischen Feiertagen; englische Namen für alle Länder und Feiertage.

## [3.1.1] – 2026-10-27

### Neu
- Zeiten importieren: Zeitnachweis aus der Zeiterfassung (PDF oder Foto) lokal einlesen und die Tage in den Kalender einfügen. Gelesen werden Datum, Tagesprogramm, Abwesenheit, Kommt/Geht und Stunden (Format Stunden,Minuten). Codes werden einmal einer Tagesart zugeordnet und gemerkt; Stunden lassen sich vor dem Einfügen ändern, bestehende Einträge werden nur nach Rückfrage überschrieben.
- Montageprämie: 500 € je 30 Tage aliquot je Montage-Tag als laufender Bezug (Lohnart 1050), einstellbar unter Einstellungen → Erweiterte Optionen. Gespeicherte Monate mit Montage-Tagen zeigen dadurch „veraltet“ und lassen sich bewusst neu berechnen.

## [3.1.0] – 2026-10-22

### Geändert
- Arbeitsmonat und Lohnzettel klar getrennt: Oben in Erfassen und Ergebnis steht jetzt „Arbeitsmonat Oktober 2026 → Lohnzettel November 2026“ (mit Erklärung über das „i“). Das Feld „Lohnzettel für“ in der Bezahlung entfällt.
- Gespeicherte Monate: kurze Erklärung, dass jede Zeile ein Arbeitsmonat ist und der Lohnzettel meist im Folgemonat kommt. Diagramm „Netto je Arbeitsmonat“ zeigt unter jedem Monat den Lohnzettel-Monat, die Tabelle und die Monatsliste ebenfalls; „Netto laut LZ“ heißt jetzt „Netto laut Lohnzettel“.
- Ergebnis: Lohnzettel-Karte nennt „Lohnzettel November 2026“ statt „für November 2026“.

## [3.0.0] – 2026-10-21

### Geändert
- Neuer Name: **Pay-Check** (vorher Einsatzrechner). Neue Adresse: https://paul-rafael.github.io/pay-check/ – gespeicherte Daten bleiben erhalten, weil sie im Browser unter derselben Domain liegen.
- Lizenz: [PolyForm Noncommercial 1.0.0](LICENSE) statt MIT. Private und gemeinnützige Nutzung bleibt frei, kommerzielle Nutzung nur mit Zustimmung. Bereits unter MIT veröffentlichte Versionen (bis 2.3.3) bleiben MIT-lizenziert.
- Release-Datei heißt jetzt `pay-check.html`, Exporte beginnen mit `Pay-Check_`.

### Neu
- Sprache in den Einstellungen: Deutsch (Standard) oder Englisch. Englisch übersetzt alle Texte, Hilfen, Meldungen und Rückfragen, zeigt Zahlen und Datum im englischen Format und schreibt CSV-Dateien mit Komma als Trenner und Punkt als Dezimalzeichen.

## [2.3.3] – 2026-10-21

### Geändert
- Dunkle Darstellung: Hintergrund fast schwarz (#0A0A0B), Flächen und Linien entsprechend dunkler
- Schrift in der hellen Darstellung wieder wie in 2.3.1
- README: Screenshot der dunklen Darstellung ergänzt

## [2.3.2] – 2026-10-21

### Geändert
- Schrift fast schwarz (#111214), Nebentexte deutlich dunkler – besser lesbar, auch im Freien
- Screenshots in der README aktualisiert

## [2.3.1] – 2026-10-21

### Geändert
- Wieder das bisherige Rot (#8A0B18) als Akzentfarbe, in hell und dunkel
- Etwas dunkleres Grau für Hintergrund, Linien und Nebentexte – mehr Kontrast
- Einsatzland und Bundesland stehen nebeneinander; am Handy nehmen die Kalender-Auswahlfelder die volle Breite ein
- README mit neuen Screenshots (Erfassen, Ergebnis, Jahresübersicht, Info-Symbol, Handy) und neuem Vorschaubild

## [2.3.0] – 2026-10-21

### Geändert
- Ruhigeres Layout: Kalender über die volle Breite, Zeitkonten kompakt darunter (am Handy untereinander)
- Hellere Farben: heller Hintergrund, weiße Flächen mit feiner Kontur statt Schatten, Bordeaux nur noch für aktive Navigation, ausgewählte Tage und wichtige Aktionen; ruhigere Farben für Montage, Zeitausgleich und Büro/Homeoffice
- Ergebnisleiste kompakt: Netto und Arbeitsstunden oben, daneben Brutto, Abzüge und steuerfreie Anteile
- Kalender-Aktionen gebündelt: Arbeitsmodell und Einsatzland als Auswahl, seltene Aktionen im Menü „Kalender“
- Bezahlung: Grundgehalt, Stundensatz, Taggeld und Lohnzettel-Monat in einer Reihe, Sonderzahlungen eingeklappt
- Einheitliche Schriftgrößen, Abstände und Feldhöhen; Darstellung startet hell (Einstellung „automatisch“ bleibt wählbar)

### Neu
- Info-Symbol „i“ in der Ecke jeder Funktion, das per Klick erklärt, was sie macht

Berechnung, gespeicherte Daten und Navigation sind unverändert.

## [2.2.1] – 2026-10-21

### Behoben
- Lohnzettel einlesen in Safari: PDFs brachen mit „undefined is not a function“ ab, weil Safari Datenströme nicht mit `for await` durchlaufen kann, was PDF.js beim Lesen der Textebene und beim Entpacken nutzt. Die fehlende Methode wird jetzt im Hauptfenster und im PDF.js-Worker ergänzt, nur wenn sie fehlt.

## [2.2.0] – 2026-10-21

### Neu
- Lohnzettel einlesen (Vorschau): PDF, Scan oder Foto lokal im Browser auslesen und mit der Berechnung vergleichen
  - digitale PDFs über die Textebene, Scans und Fotos per Texterkennung (Tesseract.js, PDF.js) – ohne Server, ohne Upload, ohne externe Dienste
  - bearbeitbares Kontrollfenster: unsichere, mehrdeutige und fehlende Werte sind gekennzeichnet, nichts wird geraten
  - Vergleich von Soll, Ist und Differenz je Position und für das Netto, Hinweis bei abweichendem Abrechnungsmonat
  - Datei und erkannte Werte werden nicht gespeichert; übernommen wird nur auf ausdrücklichen Klick
  - Layout „Abrechnungsbeleg“ (Lohnart · Einheiten · Satz/BMG · Abzüge · Bezüge) mit Aufrollung von Vormonaten, an einem echten Beleg geprüft (PDF, Scan, Fotos)
  - mehrseitige Belege als PDF oder mehrere Fotos; Bilder werden begradigt und von Tabellenlinien befreit
  - andere Lohnzettel: allgemeine Zuordnung, noch nicht an echten Belegen geprüft
- Statische Prüfung: Lohnzettel-Module ohne externe Adressen, Bibliotheken in `vendor/` mit Prüfsummen

### Geändert
- Soll-Ist-Vergleich auf der Ergebnisseite immer aufgeklappt

## [2.1.0] – 2026-10-20

Neuer Name: **Einsatzrechner** (vorher Gehaltsprüfer). Gespeicherte Daten bleiben erhalten.

### Geändert
- Navigation nach dem Arbeitsablauf: Erfassen, Ergebnis, Gespeicherte Monate, Einstellungen; Hilfe über das Fragezeichen
- Ergebnisleiste: Netto als größte Zahl, Brutto und Abzüge daneben, steuerfreie Anteile separat ausgewiesen
- Am Handy bleibt das Netto beim Scrollen in einer schmalen Leiste sichtbar
- Bessere Lesbarkeit: dunklere Grautöne für Beschriftungen, Hinweise und Tabellenköpfe (mindestens 4,5:1 Kontrast)
- Kalender: deutlichere Farben je Tagesart, klar markierter ausgewählter Tag, heutiger Tag, Wochenenden und Feiertage subtil abgesetzt, Legende am Handy in Spalten
- Gespeicherte Monate: Jahresübersicht und Monatsliste auf einer Seite, Jahresnetto zuerst
- Datenverwaltung (Sichern, Importieren, Löschen) in den Einstellungen
- Hinweise & Annahmen standardmäßig eingeklappt, Warnungen rot gezählt

### Neu
- Kurze Einführung beim ersten Besuch
- Erklärungen direkt an den Eingaben (Fragezeichen neben Stundensatz, Taggeld, Arbeitsmodell, Einsatzland, Zeitkonten)

## [2.0.0] – 2026-10-20

Vom Lohnrechner zur privaten Lohnanalyse.

### Neu
- Navigation mit eigenen Seiten: Lohnrechner, Jahresübersicht, Abrechnungen, Einstellungen (Zahnrad) und Hilfe; am Handy als Leiste unten
- Ergebnisübersicht oben: Brutto, Netto (geschätzt), Abzüge und steuerfreie Bestandteile
- Jahresübersicht mit Jahreskennzahlen, Netto je Monat, Zeitkonten-Verlauf und Monatstabelle; fehlende Monate zählen nicht als 0 €, Schätzungen sind gekennzeichnet
- Soll-Ist-Vergleich des Lohnzettels je Lohnart, Auswertung nach Bereichen mit möglichen Ursachen und Markierung „geklärt“
- Abrechnungen mit Status (offen, gespeichert, abgerechnet, geändert, veraltet), Monatsvergleich und bewusster Neuberechnung mit Verlauf
- Automatisches Speichern und Wiederherstellen nach Browser-Neustart; Zeitkonten werden in den Folgemonat übertragen
- Tagesdetails im Kalender: Normalarbeitszeit, Zuschläge und Auswirkung auf die Zeitkonten
- Arbeitsmodelle fortlaufend über Monatsgrenzen, eigene Modelle speichern, Standardmodell, früheren Monat als Vorlage
- Hinweise und Annahmen: Warnungen bei über 12 h am Tag, über 60 h pro Woche, vollem ZA-Topf, fehlendem Taggeld und nicht unterstützten Sonderfällen
- Export als CSV und PDF für Monat und Jahr, Gesamtsicherung als Datei, vollständiges Löschen mit doppelter Bestätigung
- Steuer- und SV-Werte je Gültigkeitsjahr (2025 und 2026)
- Zulagen- und Zuschlagssätze in den erweiterten Einstellungen

### Geändert
- Montage im Ausland: Es zählen nur noch die Feiertage des Einsatzlandes, nicht mehr zusätzlich die österreichischen
- Kalender: Tagesarten mit gedämpften Farben und Kürzeln, Zuschlagstage mit Markierung
- Einstellungen als eigene Seite; selten benötigte Optionen eingeklappt
- Rechenkern von der Oberfläche getrennt; Berechnungen 2026 per Referenztest gegen v1.1 abgesichert
- Datensätze der Vorversion werden automatisch übernommen

## [1.1.0] – 2026-10-16

### Geändert
- Gestaltung nach dem PRH Design Kit: Kopfzeile mit Signatur, Hero, Panels, Anleitung und Fußzeile
- Heller Modus als Standard, dunkler Modus automatisch nach Systemeinstellung
- Farben ausschließlich Schwarz/Weiß mit Dunkelrot als einzigem Akzent
- Bessere Darstellung auf dem Handy

## [1.0.0] – 2026-10-16

Erste Version.

### Funktionen
- Kalender mit Büro, Homeoffice, Einsatz, Einsatz mit Reise, Zeitausgleich und Ruhezeit
- Arbeitsmodelle 5/2, 10/4, 6/1/4/3 und eigenes Modell
- ZA-Topf mit Maximum und Überlauf, Ruhezeit-Topf aus Sonntagsarbeit
- Feiertage für Österreich und bei Auslandseinsätzen für DE (je Bundesland), CH, FR, IT, NL, BE, LU, ES
- Netto-Schätzung nach den Werten 2026: Sozialversicherung mit Höchstbeitragsgrundlage, Lohnsteuer-Tarif 2026, §68-Grenzen, Taggeld je Land, Sonderzahlungen nach §67
- Lehrlings-Modus mit reduziertem SV-Satz
- Stundensatz automatisch als Grundgehalt ÷ 143
- Datensätze speichern, laden, exportieren und importieren
- Einstellungen mit Standard-Stunden je Tagesart, optional fest in der Datei gespeichert

### Qualität
- Rechen-Tests und statische Prüfungen über GitHub Actions

[1.1.0]: https://github.com/paul-rafael/einsatzrechner/releases/tag/v1.1.0
[1.0.0]: https://github.com/paul-rafael/einsatzrechner/releases/tag/v1.0.0
