# Pay-Check – Funktionsüberblick

Stand: Version 3.12.0 · Live: <https://paul-rafael.github.io/pay-check/>

Einsätze erfassen, Lohn nachrechnen, Lohnzettel prüfen – nach österreichischem Recht, vollständig im Browser, ohne Konto und ohne Server.

---

## Aufbau

| Bereich | Inhalt |
| --- | --- |
| **Erfassen** | Monat wählen, Arbeitskalender (volle Breite) mit Zeitkonten darunter, Bezahlung, Hinweise |
| **Ergebnis** | Lohnzettel (berechnet), Brutto-Netto-Rechnung, Soll-Ist-Vergleich, Lohnzettel einlesen, Stundenübersicht |
| **Gespeicherte Monate** | Jahresübersicht, alle Monate mit Status, Monatsvergleich |
| **Einstellungen** | Standardwerte, Arbeitsmodelle, Zeitkonten, Steuerjahr, Zulagensätze, Daten, Darstellung, Sprache |
| **Hilfe** (Fragezeichen oben) | Anleitung, Status-Erklärung, Feiertage & Taggeld-Sätze, was nicht berücksichtigt wird |

Jede Funktion hat rechts oben ein kleines **„i“**, das per Klick erklärt, wofür sie da ist; einzelne Felder haben ein eigenes „i“. Am Handy gibt es eine Navigationsleiste unten. Alte Adressen (`#rechner`, `#jahr`, `#abrechnungen`) leiten weiter.

---

## Arbeitsmonat und Lohnzettel

Alle Monate im Rechner sind **Arbeitsmonate** (wann gearbeitet wurde). Zuschläge, Überstunden und Taggeld daraus stehen meist am **Lohnzettel des Folgemonats**. Deshalb zeigt der Kopf in Erfassen und Ergebnis immer das Paar „Arbeitsmonat Oktober 2026 → Lohnzettel November 2026“, und die Jahresübersicht nennt unter jedem Arbeitsmonat den passenden Lohnzettel-Monat.

## Ergebnisleiste (Erfassen und Ergebnis)

- **Netto geschätzt** als größte Zahl, daneben Arbeitsstunden, Brutto und Abzüge (SV und Lohnsteuer)
- **davon steuerfrei**, aufgeschlüsselt nach Taggeld, §68-Zuschlägen, Pauschalen und Prämien
- Kurzinfos: Stunden, ZA-Saldo, Ruhezeit, Montage-Tage, Steuerjahr, Anzahl der Warnungen
- Ist ein Lohnzettel verglichen, steht das echte Netto samt Differenz darunter
- Am Handy bleibt das Netto beim Scrollen in einer schmalen Leiste sichtbar

---

## Erfassen

### Monat und Status
- Monat und Jahr wählen, mit Pfeilen blättern
- Eingaben werden **automatisch gespeichert** und nach einem Browser-Neustart wiederhergestellt
- Leere, nur angesehene Monate werden nicht gespeichert
- Menü „…“: als abgerechnet markieren, PDF/CSV/JSON-Export
- Menü „Kalender“ im Kalender: Einsatzland auf alle Montage-Tage anwenden, Arbeitsmodell fortführen, früheren Monat als Vorlage, alle Kalendereinträge löschen

### Arbeitskalender
- **Tagesarten** mit Farbe und Kürzel: Büro (B), Homeoffice (HO), Montage (M), Montage + Reise (M+R), Zeitausgleich (ZA), Ruhezeit (RZ), frei
- Tag anklicken: Tagesart, Stunden, Reisezeit, Einsatzland/Bundesland, 10/4-Wochenendtausch
- **Tagesdetails**: Normalarbeitszeit, ZA- und Ruhezeit-Auswirkung, Zuschläge, Grundvergütung, On-Site, Lenkzeit, Taggeld
- Tage kopieren und auf beliebige Tage einfügen
- Heutiger Tag, ausgewählter Tag, Wochenenden und Feiertage sind hervorgehoben; Sa/So/Feiertag mit Zuschlag tragen einen roten Punkt

### Zeiten importieren
- Im Arbeitskalender „Zeiten importieren“ (auch im Menü „Kalender“): Zeitnachweis aus der Zeiterfassung als PDF oder Foto wählen
- Gelesen werden je Tag Datum, Tagesprogramm (TP), Abwesenheit (ABW), Kommt/Geht, Gesamt und Soll; Stunden im Format Stunden,Minuten („8,15“ = 8 h 15 min)
- Jeder Code wird einmal einer Tagesart zugeordnet (Vorschlag: M… = Montage, F… = frei), die Zuordnung wird gemerkt
- Stunden aus „Gesamt“ bzw. Kommt/Geht, sonst Standardzeit der Tagesart; vor dem Einfügen änderbar; bestehende Einträge nur nach Rückfrage überschrieben
- Tage anderer Monate lassen sich mit einem Klick im passenden Monat einfügen; alles läuft lokal, die Datei wird nicht gespeichert

### Arbeitsmodelle
- 5/2, 10/4, 6/1/4/3, „Eigenes x/y“ und frei definierte eigene Modelle (z. B. `12/2`, `6/1/4/3`)
- Einmal setzen (ein Durchgang) oder **fortlaufend** bis Monatsende – der Rhythmus wird in Folgemonaten fortgeführt
- Optionen: Stunden pro Tag, erster/letzter Tag als Reisetag, freie Werktage als ZA
- Vorhandene Einträge werden nur nach Rückfrage überschrieben
- **Früheren Monat als Vorlage**: Wochenmuster, Grunddaten und Prämien übernehmen

### Einsatzland und Feiertage
- Alle 45 Länder Europas, Deutschland je Bundesland; orthodoxe Feiertage (z. B. Rumänien, Bulgarien, Griechenland, Serbien) nach dem orthodoxen Ostertermin
- Hinweise bei Ländern mit regionalen oder jährlich wechselnden (islamischen) Feiertagen und bei Ländern ohne hinterlegten Auslandsreisesatz
- Österreichische Feiertage; an **Montage-Tagen im Ausland nur die Feiertage des Einsatzlandes**
- Land auf alle Montage-Tage des Monats anwenden (mit Rückfrage)

### Bezahlung
- Grundgehalt, Stundensatz (Grundgehalt ÷ Stundenteiler), Taggeld, „Lohnzettel für“ (Folgemonat)
- Lehrlings-Schalter (reduzierter SV-Satz)
- Einklappbar: Urlaubsgeld und Prämien/Zulagen (steuerpflichtig, steuerfrei oder §67 begünstigt)
- Fragezeichen-Erklärungen direkt an den Feldern

### Montageprämie
- 500 € je 30 Tage aliquot je Montage-Tag (auch Montage + Reise), Lohnart 1050, laufender steuer- und SV-pflichtiger Bezug; Betrag unter Einstellungen → Erweiterte Optionen

### Zeitkonten
- **ZA-Topf**: Start, Zugänge, Entnahmen, Ende; Maximum mit Auszahlung des Überlaufs
- **Ruhezeit-Topf**: Sonntagsstunden 1:1; ZA- und Ruhezeit-Tage leeren zuerst diesen Topf
- Endstände werden **automatisch in den Folgemonat übertragen**; bei Abweichung wird die Übernahme angeboten

### Hinweise & Annahmen
- **Warnungen**: über 12 h am Tag, über 60 h pro Woche, ZA-Maximum erreicht, negativer ZA-Saldo, Montage ohne Taggeld, ZA/Ruhezeit an Wochenend- oder Feiertagen, fehlende Steuerwerte für das Jahr
- **Hinweise**: ZA-Topf fast voll, Ruhezeit reichte nicht, Taggeld über dem steuerfreien Satz, Deutschland ohne Bundesland, nur landesweite Feiertage (CH, ES)
- „Hinweise & Annahmen“ stehen unter Erfassen und Ergebnis; alte Karfreitage meldet die App beim Start, jeder Tag lässt sich einzeln beantworten. Ein „Frei“ am Karfreitag bei Montage in einem Land, in dem er Feiertag ist, wird nicht als Zeitausgleich angeboten; maßgeblich sind der nächste Montage-Tag davor und danach (höchstens 7 Tage). Widersprechen sie sich oder ist es die Schweiz (je Kanton verschieden), gibt es nur einen Hinweis
- **Hinweise zu Sonderzahlungen**: fehlende Monate seit Jänner, Freigrenze über- oder unterschritten, mögliche Rückzahlung durch die Einschleifung, Kontrollsechstel im Dezember (beide Richtungen, mit Anzahl der geschätzten Monate), Eintritt im Widerspruch zu erfassten Monaten; Warnung über 25.000 € im Jahr
- **Annahmen**: Taggeld-Voraussetzungen, Jahressechstel nach Arbeitsmonaten, Feiertagsarbeit, Lohnsteuer ohne Absetzbeträge, Stundenteiler

---

## Ergebnis

### Lohnzettel (berechnet)
- Lohnarten mit Einheiten, Satz und Betrag: 1000 Grundgehalt, 1500 Samstag, 1520 Sonntag §68/1, 1530 Feiertag/über 10 h §68/2, 1590 Grundvergütung, 1591/1592 ZA-Überlauf, 1641 On-Site-Zulage, 5040 Taggeld, 5550 Lenkzeit, 9010 Homeoffice, 8000 Urlaubsgeld, Prämien
- **Brutto → Netto**: steuerfreie Bestandteile, steuerpflichtiges Brutto, SV, Lohnsteuer, Sonderzahlungen nach §67

### Soll-Ist-Vergleich
- Ist-Beträge des echten Lohnzettels je Lohnart sowie SV, Lohnsteuer und Netto eintragen
- Weitere Positionen, die nur am Lohnzettel stehen
- Auswertung nach Bereichen (Grundgehalt, Zuschläge, Zulagen, Taggeld, Sonderzahlungen, SV, Lohnsteuer, Netto) mit Status und **möglichen Ursachen**
- Abweichungen als „geklärt“ markieren und Notizen hinterlegen
- Abweichungen sind Hinweise, kein Beleg für einen Fehler des Arbeitgebers

### Lohnzettel einlesen (Vorschau)
- **PDF, Scan oder Fotos** (ein PDF bis 5 Seiten oder bis zu 5 Fotos, zusammen bis 15 MB)
- Digitale PDFs über die Textebene, Scans und Fotos per Texterkennung (Tesseract.js, PDF.js)
- Bildaufbereitung: Begradigung, Graustufen und Kontrast, Entfernen von Tabellenlinien
- **Kontrollfenster**: jeder Wert bearbeitbar, Status erkannt / unsicher / mehrdeutig / nicht gefunden – es wird nichts geraten
- **Vergleich** Soll, Ist und Differenz je Position und für das Netto; Hinweis bei abweichendem Abrechnungsmonat
- Übernahme in den Soll-Ist-Vergleich nur auf ausdrücklichen Klick
- **Layout „Abrechnungsbeleg“** (Lohnart · Einheiten · Satz/BMG · Abzüge · Bezüge): Aufrollung aus Vormonaten (`02*` = Februar), Taggeld 5040 + 5041, Homeoffice 1060 → 9010, Summen über alle Seiten, Jahres- und Dienstgeberwerte ausgeschlossen; Summen mit Aufrollung „eingeschränkt vergleichbar“
- Andere Lohnzettel: allgemeine Zuordnung, noch nicht an echten Belegen geprüft
- Funktioniert online und über einen lokalen Webserver, nicht in der heruntergeladenen Einzeldatei

### Stundenübersicht
- Alle Tage mit Wochensummen: Gesamt, Normalarbeitszeit, ZA, Ruhezeit, Samstagszuschlag, §68/1, §68/2, Lenkzeit

---

## Gespeicherte Monate

### Jahresübersicht
- Jahresnetto, Jahresbrutto, Taggeld, Zeitkonten; SV, Lohnsteuer, steuerfrei, Zuschläge, Prämien, Stunden
- Diagramm **Netto je Monat** (gespeichert, offen als Schätzung, Netto laut Lohnzettel, nicht erfasst)
- Diagramm **Zeitkonten am Monatsende** (ZA und Ruhezeit)
- Monatstabelle; **fehlende Monate zählen nicht als 0 €**
- Export als CSV und PDF

### Alle Monate
- Status: **offen**, **gespeichert**, **abgerechnet**, **geändert** (Eingaben weichen ab), **veraltet** (Neuberechnung ergibt andere Werte; die Ursache steht dabei)
- Gespeicherte Fassungen ändern sich nie von selbst; **Neu berechnen** nur bewusst, die alte Fassung bleibt im Verlauf
- Öffnen, abgerechnet markieren, CSV, löschen
- **Monatsvergleich**: mehrere Monate nebeneinander mit Differenz

---

## Einstellungen

- Grunddaten: Grundgehalt, Stundenteiler, Taggeld, Lehrling
- Standardstunden je Tagesart (Büro, Homeoffice, Montage, Reisetag)
- Arbeitsmodell: Standardmodell und Starttag, Optionen, eigene Modelle
- ZA-Maximum, Standard-Einsatzland
- Berechnungsannahmen: hinterlegte Werte je Steuerjahr, Toleranz für den Soll-Ist-Vergleich
- Erweitert: On-Site-Zulage, Homeoffice-Pauschale, Samstags-, Lenkzeit- und Überlauf-Zuschlag
- **Daten**: alles sichern, Sicherung oder Monat importieren, alles löschen (doppelte Bestätigung)
- Darstellung (automatisch, hell, dunkel; Standard: hell); Einstellungen optional fest in die HTML-Datei schreiben
- **Sprache:** Deutsch (Standard) oder Englisch – wirkt sofort auf alle Texte, Zahlen- und Datumsformat (1,234.56) sowie CSV-Exporte (Komma als Trenner, Punkt als Dezimalzeichen). Berechnung und gespeicherte Daten sind in beiden Sprachen gleich
- Gespeicherte Monate bleiben bei Änderungen unverändert

---

## Berechnungsregeln

| Thema | Regel |
| --- | --- |
| Normalarbeitszeit | Mo–Do 8,25 h, Fr 5,5 h, Sa/So/Feiertag 0 h |
| Mehrstunden | bis 10 h pro Tag in den ZA-Topf, darüber Überstunde 100 % (§68/2) + Grundvergütung |
| 50-h-Woche | ZA-Stunden über 50 h Mo–Fr werden zu Überstunden |
| Samstag | alle Stunden Grundvergütung + 50 % |
| Sonntag | alle Stunden Grundvergütung + 100 % (§68/1), dazu 1:1 Ruhezeit |
| Feiertag | alle Stunden Grundvergütung + 100 % |
| 10/4-Tausch | Sa/So im Arbeitsblock wie ein normaler Arbeitstag, freie Tage ohne ZA-Abzug |
| Reisetag | Reisezeit zählt als Arbeitszeit ohne On-Site-Zulage; keine Minusstunden |
| Lenkzeit | Reisezeit außerhalb der Normalarbeitszeit: 50 % Zuschlag |
| ZA-Überlauf | über dem Maximum: Grundvergütung + 50 % |
| Taggeld | steuer- und SV-frei bis zum Satz des Einsatzlandes (AT 30 €, 2024: 26,40 €; DE 35,30 €, CH 36,80 € …) |
| Homeoffice | 1 € pro Tag, steuerfrei bis 3 €; ab 2027 nicht mehr steuer- und SV-frei |
| §68 EStG | Sonn-/Feiertag bis 400 € steuerfrei; Überstundenzuschläge 2027: 10 h, bis 120 € (2026: 15 h, 170 €; 2024 und 2025: 18 h, 200 €) |
| SV | 18,07 % (Sonderzahlungen 17,07 %), reduzierte AV bei geringem Einkommen, Höchstbeitragsgrundlage (Sonderzahlungen: eine Grenze für das ganze Jahr) |
| Lohnsteuer | Tarif des Jahres inkl. Verkehrsabsetzbetrag und Werbungskostenpauschale |
| Sonderzahlungen | 6 % bis zum Jahressechstel (laufende Bezüge seit Jänner ÷ Monate × 2), darüber Tarif; 620 € frei, einmal im Jahr; steuerfrei bis zu einem Jahressechstel von 2.675 € (2026: 2.615 €, 2025: 2.570 €, 2024: 2.447 €) |
| Steuerjahre | Werte für 2024 bis 2027 hinterlegt, siehe unten; andere Jahre mit Ersatz und Warnung |

### Werte je Steuerjahr

| Wert | 2027 | 2026 | 2025 | 2024 |
| --- | --- | --- | --- | --- |
| Höchstbeitragsgrundlage im Monat | 7.410 € | 6.930 € | 6.450 € | 6.060 € |
| Höchstbeitragsgrundlage Sonderzahlungen im Jahr | 14.820 € | 13.860 € | 12.900 € | 12.120 € |
| Grenzen der reduzierten Arbeitslosenversicherung | 2.327 / 2.539 / 2.751 € | 2.225 / 2.427 / 2.630 € | 2.074 / 2.262 / 2.451 € | 1.951 / 2.128 / 2.306 € |
| Sätze dazu | 0,5 / 1,5 / 2,5 % (Beginn nach dem 31.12.2026: 1 / 2 / 2,95 %) | 0 / 1 / 2 % | 0 / 1 / 2 % | 0 / 1 / 2 % |
| Steuerfrei bis (Jahr) | 13.846 € | 13.539 € | 13.308 € | 12.816 € |
| Verkehrsabsetzbetrag | 508 € | 496 € | 487 € | 463 € |
| Überstundenzuschläge §68/2 | 10 h, 120 € | 15 h, 170 € | 18 h, 200 € | 18 h, 200 € |
| Freigrenze Sonderzahlungen (Jahressechstel) | 2.675 € | 2.615 € | 2.570 € | 2.447 € |
| Einschleifung ab (nur Hinweis) | 2.547 € | 2.490 € | 2.447 € | 2.330 € |
| Homeoffice-Pauschale steuerfrei | entfällt | 3 € / Tag | 3 € / Tag | 3 € / Tag |
| Taggeld Inland steuerfrei | 30 € | 30 € | 30 € | 26,40 € |

### Quellen der Werte

Gelesen im Rechtsinformationssystem des Bundes (RIS) am 24.12.2026.

| Wert | Quelle |
| --- | --- |
| Krankenversicherung 3,87 %, Lehrlinge 1,67 %, Pensionsversicherung 10,25 % – 2027 | [§ 51 Abs 3 ASVG](https://ris.bka.gv.at/eli/bgbl/1955/189/P51/NOR40280816), Fassung ab 1.1.2027 |
| Arbeitslosenversicherung 2,95 % (Hälfte von 5,9 %), Lehrlinge 1,15 % (Hälfte von 2,3 %) | [§ 2 AMPFG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008903&Paragraf=2&FassungVom=2027-01-01) |
| Arbeitslosenversicherung 2027 bei niedrigem Entgelt | [§ 11 Abs 6 AMPFG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008903&Paragraf=11&FassungVom=2027-01-01) |
| Wohnbauförderungsbeitrag 0,5 % – 2027 | Landesgesetze laut [§ 2 Abs 2 WBFBG 2018](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20010012&Paragraf=2&FassungVom=2027-01-01): [Burgenland](https://www.ris.bka.gv.at/eli/lgbl/BU/2017/80/P1/LBG40019740), [Kärnten](https://ris.bka.gv.at/eli/lgbl/KA/2014/12/P3/LKT40020911), [Niederösterreich](https://www.ris.bka.gv.at/eli/lgbl/NI/2017/98/P1/LNO40026145), [Oberösterreich](https://www.ris.bka.gv.at/eli/lgbl/OB/2018/56/P1/LOO40019013), [Salzburg](https://www.ris.bka.gv.at/eli/lgbl/SA/2017/125/P1/LSB40020354), [Steiermark](https://ris.bka.gv.at/eli/lgbl/ST/2018/37/P1/LST40022557), [Tirol](https://www.ris.bka.gv.at/eli/lgbl/TI/2018/153/P1/LTI40042083), [Vorarlberg](https://ris.bka.gv.at/eli/lgbl/VO/2018/13/P24/LVB40033348). Lehrlinge sind ausgenommen (§ 1 Abs 2 Z 1 WBFBG 2018) |
| Wohnbauförderungsbeitrag Wien | [0,75 % seit 1.1.2026](https://ris.bka.gv.at/eli/lgbl/WI/2018/36/P1/LWI40017920) – ab 2026 für den Arbeitsort Wien, nur laufend, nicht für Lehrlinge und geringfügig Beschäftigte ([§ 1 Abs 2 Z 5 WBFBG 2018](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20010012&Paragraf=1&FassungVom=2027-01-01)); wer trotz niedrigem Entgelt voll versichert ist ([§ 5 Abs 3 ASVG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008147&Paragraf=5)), zahlt ihn. Arbeitsort: [§ 30 Abs 2 ASVG, Fassung bis 2019](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008147&Paragraf=30&FassungVom=2019-12-31), bei Arbeitskräfteüberlassung [§ 5 Abs 2 AÜG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008655&Paragraf=5) |
| Geringfügigkeitsgrenze 518,44 € (2024), 551,10 € (2025 bis 2027) | [§ 5 Abs 2 ASVG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008147&Paragraf=5); für 2027 nicht erhöht laut [§ 824 Abs 2a ASVG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008147&Paragraf=824). Angestellte bis einschließlich der Grenze: kein SV-Abzug, auch nicht von Sonderzahlungen; Lehrlinge ausgenommen. Sinkt der Lohn erst mitten im Monat auf höchstens die Grenze, bleibt bis Monatsende voll versichert ([§ 11 Abs 4 ASVG](https://ris.bka.gv.at/eli/bgbl/1955/189/P11/NOR40275033)) |
| AK-Umlage 0,5 % | [§ 61 Abs 2 AKG](https://ris.bka.gv.at/eli/bgbl/1991/626/P61/NOR40114698) nennt 0,5 % als Obergrenze; die Höhe beschließt die Bundesarbeitskammer. Der Beschluss für 2027 ist **nicht bestätigt**, die App zeigt das unter der Wertetabelle |
| Höchstbeitragsgrundlage | [BGBl. II 386/2026](https://www.ris.bka.gv.at/eli/bgbl/II/2026/386/20261223) (2027: 247 € am Tag), [BGBl. II 407/2023](https://www.ris.bka.gv.at/eli/bgbl/II/2023/407/20231221) (2024: 202 € am Tag); Sonderzahlungen: 60-facher Betrag, [§ 54 Abs 1 ASVG](https://ris.bka.gv.at/eli/bgbl/1955/189/P54/NOR40174282) |
| Freigrenze 2024: 2.447 €, Einschleifung 2.330 € | [§ 124b Z 449 EStG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570&Paragraf=124b&FassungVom=2024-12-31): „statt dem Betrag 2 100 Euro der Betrag 2 447 Euro“. Der Text von [§ 67 Abs 1](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570&Paragraf=67&FassungVom=2024-06-30) nennt noch 2.100 € mit Verweis darauf |
| Tarif 2024, Verkehrsabsetzbetrag 463 € | [§ 33 Abs 1 und 5 EStG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570&Paragraf=33&FassungVom=2024-06-30), Fassung 2024 |
| Überstundenzuschläge 2024: 18 h, 200 € | § 124b Z 440 lit b EStG |
| Taggeld Inland 2024: 26,40 € | [§ 26 Z 4 EStG](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004570&Paragraf=26&FassungVom=2024-06-30), § 124b Z 468 (30 € erst für Zeiträume ab 2025) |
| Grenzen der Arbeitslosenversicherung 2024 | gerechnet: Grenzen 2025 ÷ Aufwertungszahl 1,063 ([BGBl. II 417/2024](https://www.ris.bka.gv.at/eli/bgbl/II/2024/417/20241230)), je Grenze nur ein ganzer Eurobetrag möglich |

Nicht berücksichtigt: Pendlerpauschale, Familienbonus Plus, AVAB/AEAB, Aufrollungen, Freibetragsbescheide, Sachbezüge, Krankenstand, Gewerkschaftsbeitrag, Vorschüsse, Pfändungen, abweichende KV-Regeln.

---

## Datenschutz

- Alle Daten liegen nur im Speicher des eigenen Browsers – kein Konto, kein Server, kein Tracking
- Lohnzettel werden ausschließlich lokal gelesen; Bibliotheken, Worker und Sprachdaten kommen von der eigenen Seite (`vendor/`), es gibt keine Anfragen an Dritte
- Hochgeladene Dateien und erkannte Werte werden nicht gespeichert und nach dem Schließen verworfen
- Eine automatische Prüfung stellt sicher, dass die Lohnzettel-Module keine externen Adressen enthalten

---

## Technik und Qualität

- Eine HTML-Datei mit getrenntem Rechenkern und Oberfläche; Lohnzettel-Module in `lohnzettel/` werden nur bei Bedarf geladen
- Kein Build-Schritt; GitHub Pages liefert `main` direkt aus
- Automatische Tests (`npm test`): Referenzwerte der Berechnung, Zeitkonten, Status, Monatsübertrag, Schaltjahr, Steuerjahre, Export, Parser (Zahlenformate, negative Werte, Rundung, fehlerhafte Texterkennung, Belegstruktur)
- Statische Prüfungen: Syntax, keine persönlichen Einstellungen in der Datei, keine Emojis, keine externen Adressen, Prüfsummen der Bibliotheken
- Releases mit Download `pay-check.html` über den Release-Workflow
- Browser: getestet in Chromium; für Safari wird eine fehlende Stream-Funktion für PDF.js ergänzt (in Chromium nachgestellt geprüft)
