# Hinweise für Claude

Testumgebung für die digitalen Unterrichtsseiten (Informatik, kaufmännische Berufsschule, Baden-Württemberg).
Hier werden neue Inhalte, Aufgabentypen und Funktionen ausprobiert, bevor sie in die echten Unterrichtsseiten übernommen werden.
Veröffentlicht über GitHub Pages per GitHub Actions (`.github/workflows/pages.yml`):
- `main` → live: https://coding-chameleon.github.io/webapp-testseite/
- `vorschau` → Vorschau: https://coding-chameleon.github.io/webapp-testseite/vorschau/

## Arbeitsablauf (Vorschau → Freigabe)

1. Änderungen **immer auf den Zweig `vorschau`** pushen, nie direkt auf `main`. Vorher `vorschau` auf den Stand von `main` bringen, falls `main` neuer ist.
2. Nach dem Push etwa 1–2 Minuten warten, Erfolg über
   `https://api.github.com/repos/coding-chameleon/webapp-testseite/actions/runs?per_page=3` prüfen
   und der Lehrkraft den Vorschau-Link nennen.
3. Erst wenn die Lehrkraft ausdrücklich freigibt („freigeben“), `vorschau` per Fast-Forward nach `main` übernehmen
   (`git checkout main && git merge --ff-only vorschau && git push origin main`). Keine Pull Requests, außer die Lehrkraft wünscht es.
4. Die Vorschau speichert Eingaben unter eigenem Präfix (`infoapp-vorschau:v1:`) und zeigt oben ein rotes „VORSCHAU“-Schild.

## Feste Regeln

1. **Versionsnummer erhöhen:** Jede Änderung an `assets/style.css`, `assets/kurs.js` oder `assets/app.js` →
   die Versionsnummer `?v=N` in **allen** HTML-Dateien um 1 erhöhen (alle Links müssen dieselbe Nummer haben).
   Neue Seiten bekommen immer die aktuelle Nummer.
2. **Schülerfortschritt nicht zerstören:** Gespeichert wird im localStorage unter `PREFIX + "seite:" + thema/seite` mit den `name`-Attributen der Felder.
   Bei Seiten, die bereits im Einsatz sind: `data-thema`, `data-seite` und `name`-Attribute nicht ändern,
   und `PREFIX` in `app.js` nicht ändern. Neue Felder bekommen neue, eindeutige Namen.
3. **Keine personenbezogenen Daten:** Niemals Name, Klasse oder andere Angaben zur Person abfragen oder speichern.
   Keine Daten an Server senden (kein fetch/Tracking), keine externen Schriften, Bibliotheken oder CDNs.
4. **Urheberrecht – die Seiten sind öffentlich:** Nur eigenes oder frei lizenziertes Material.
   Texte aus Vorlagen (z. B. Lehrbuch) in eigenen Worten neu formulieren, Grafiken selbst nachbauen (HTML/CSS/SVG),
   Beispielfirmen und Zahlen erfinden. Bei nicht umformulierbarem Fremdmaterial (Artikel, Statistiken) die Lehrkraft fragen;
   höchstens auf die Originalquelle verlinken. Keine Lösungsdateien oder Klassenarbeiten ins Repository.
5. **Sprache:** Oberfläche und Inhalte auf Deutsch, Schüler werden geduzt.

## Aufbau

- `assets/kurs.js` – Themen (Kacheln) und Seiten; daraus entstehen Kacheln und Kapitelübersicht.
- `assets/app.js` – Speicherung, Prüfen, PDF (Druckdialog), Sicherung; Aufgabentypen siehe README.
- `themen/<thema>/seiteN.html` – Inhaltsseiten; Downloads in `themen/<thema>/dateien/`.
- Nach Änderungen im Browser testen (Playwright), inkl. Speicherung und Druckansicht.

## Hinweis für weitere Repositories

Alle Repositories unter `coding-chameleon.github.io` teilen sich denselben localStorage-Bereich.
Ein neues Repository (z. B. die echten Unterrichtsseiten) braucht deshalb in `app.js` einen **eigenen PREFIX**
(z. B. `informatik:v1:`) und einen eigenen sessionStorage-Schlüssel, damit sich Test- und Unterrichtsdaten nicht vermischen.
