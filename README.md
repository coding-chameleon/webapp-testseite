# webapp-testseite – Digitale Lernumgebung Informatik

Statische WebApp für den Unterricht. Sie läuft ohne Server, ohne Datenbank und ohne Anmeldung direkt über **GitHub Pages**.

## Funktionen

- **Startseite mit Kacheln**: ein Thema = eine Kachel, mit Fortschrittsbalken
- **Kapitelübersicht links**: alle Themen und Seiten, mit Bearbeitungsstand (○ / % / ✓)
- **Eingaben** (Textfelder, Auswahllisten, Einfach-/Mehrfachauswahl, Freitext), optional mit **„Antworten prüfen“**
- **Automatische Speicherung** im Browser des Schülers (`localStorage`), Wiederherstellung beim nächsten Öffnen
- **„Ergebnisse als PDF speichern“** am Ende jeder Seite (Druckdialog → „Als PDF speichern“), mit Thema, Seite und Datum im Kopf
- **Sicherung als Datei** (⬇ Sicherung / ⬆ Laden), falls der Browser am Schul-PC beim Abmelden geleert wird
- **Speichertest** auf der Startseite (Anzahl Besuche, letzter Besuch)

## Veröffentlichung: Live-Seite und Vorschau

| Zweig | Adresse | Für wen |
|---|---|---|
| `main` | **https://coding-chameleon.github.io/webapp-testseite/** | Schüler (live) |
| `vorschau` | **https://coding-chameleon.github.io/webapp-testseite/vorschau/** | Lehrkraft zum Prüfen |

- Änderungen landen zuerst auf `vorschau`. Die Vorschau zeigt oben ein rotes Schild „VORSCHAU – nicht für Schüler“ und speichert Eingaben getrennt von der Live-Seite.
- **Freigabe:** Erst danach wird `vorschau` nach `main` übernommen – dann ist die Änderung nach ca. 1 Minute live.
- Einmalige Einstellung: **Settings → Pages → Source: GitHub Actions**. Den Ablauf steuert `.github/workflows/pages.yml`; den Stand sieht man unter dem Reiter **Actions**..

## Aufbau

```
index.html                       Startseite (Kacheln + Speichertest)
assets/kurs.js                   ← HIER Themen und Seiten eintragen
assets/app.js                    gemeinsame Logik (muss normalerweise nicht geändert werden)
assets/style.css                 Design
themen/excel-einstieg/seite1.html
themen/excel-einstieg/seite2.html
themen/excel-einstieg/dateien/     Downloads (z. B. bestellung.xlsx)
```

## Änderungen werden nicht angezeigt?

Browser speichern `style.css`, `kurs.js` und `app.js` zwischen. Damit nach einer Änderung an diesen Dateien sofort die neue Version geladen wird,
steht in jeder HTML-Datei eine Versionsnummer, z. B. `assets/app.js?v=4`. Nach Änderungen an diesen drei Dateien die Nummer in **allen** HTML-Dateien erhöhen.
Zum eigenen Testen hilft auch **Strg + F5** (Seite ohne Zwischenspeicher neu laden).

## Neue Seite / neues Thema anlegen

1. Eine bestehende Seite kopieren, z. B. `themen/excel-einstieg/seite2.html` → `themen/mein-thema/seite1.html`.
2. Im `<body>`-Tag `data-thema` und `data-seite` anpassen.
3. In `assets/kurs.js` das Thema bzw. die Seite mit denselben IDs eintragen.

### Dateien zum Download anbieten (z. B. .xlsx, .sql, .pdf)

1. Datei in einen Ordner `dateien` neben der Seite legen, z. B. `themen/excel-einstieg/dateien/bestellung.xlsx`
   (auf GitHub: Ordner öffnen → **Add file → Upload files**).
2. Download-Kasten in die Seite einfügen (Vorlage: `themen/excel-einstieg/seite2.html`):

```html
<div class="download">
  <span class="download-icon" aria-hidden="true">📥</span>
  <div class="download-text">
    <strong>Übungsdatei: Bestellung.xlsx</strong>
    <small>Kurze Beschreibung, was die Schüler damit tun sollen.</small>
  </div>
  <a class="knopf" href="dateien/bestellung.xlsx" download="Bestellung.xlsx">Herunterladen</a>
</div>
```

`download="…"` legt den Dateinamen fest und sorgt dafür, dass z. B. `.sql`-Dateien gespeichert statt im Browser angezeigt werden.
**Achtung:** Alle Dateien im Repository sind öffentlich abrufbar – keine Lösungen oder Klassenarbeiten hochladen.

### Bausteine für Eingaben

Jedes Eingabefeld braucht ein eindeutiges `name`-Attribut – darüber wird gespeichert.

| Baustein | Beispiel |
|---|---|
| Textfeld mit Lösung | `<input type="text" name="a1" data-loesung="B2">` |
| Mehrere richtige Lösungen | `data-loesung="=B2*C2\|=C2*B2"` |
| Zahl (Komma/Punkt egal) | `data-typ="zahl" data-loesung="22,50"` |
| Excel-Formel (Groß-/Kleinschreibung & Leerzeichen egal) | `data-typ="formel" data-loesung="=SUMME(D2:D4)"` |
| Auswahlliste | `<select name="a2" data-loesung="namenfeld">…</select>` |
| Einfach-/Mehrfachauswahl | in `<div class="auswahl">`, jede Option mit `data-richtig="true"` bzw. `"false"` |
| Freitext (ohne Prüfung) | `<textarea name="a4"></textarea>` |
| Prüfen-Knopf | `<button type="button" class="knopf" data-pruefen>Antworten prüfen</button>` innerhalb von `<section class="aufgabe">` |

> Hinweis: Die Lösungen stehen im Quelltext der Seite. Für Übungen ist das in Ordnung, für bewertete Leistungen nicht geeignet.

## Datenschutz

Es werden **keine personenbezogenen Angaben** wie Name oder Klasse abgefragt oder gespeichert. Alle Eingaben bleiben ausschließlich im Browser des jeweiligen Geräts. Es werden keine Daten an einen Server übertragen; es gibt keine Cookies, kein Tracking und keine externen Schriften oder Bibliotheken.
