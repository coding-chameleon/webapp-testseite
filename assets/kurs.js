/*
 * KURS-KONFIGURATION
 * ------------------
 * Hier tragen Sie Themen (= Kacheln auf der Startseite) und ihre Seiten ein.
 * Die Kapitelübersicht links und die Kacheln werden automatisch daraus erzeugt.
 *
 * Neues Thema:   einen Block { id: ..., titel: ..., seiten: [...] } ergänzen.
 * Neue Seite:    HTML-Datei anlegen (z. B. eine bestehende Seite kopieren)
 *                und unter "seiten" eintragen.
 * gesperrt:true  zeigt die Kachel ausgegraut als "Bald verfügbar".
 */
window.KURS = {
  titel: "Informatik",
  untertitel: "Digitale Lernumgebung",

  themen: [
    {
      id: "excel-einstieg",
      titel: "Einstieg in Excel",
      beschreibung: "Die Excel-Oberfläche kennenlernen, mit Zelladressen arbeiten und erste Formeln schreiben.",
      icon: "📊",
      farbe: "#1d6f42",
      seiten: [
        { id: "oberflaeche", titel: "Die Excel-Oberfläche", datei: "themen/excel-einstieg/seite1.html" },
        { id: "formeln",     titel: "Erste Formeln",        datei: "themen/excel-einstieg/seite2.html" }
      ]
    },
    {
      id: "excel-funktionen",
      titel: "Excel-Funktionen",
      beschreibung: "SUMME, MITTELWERT, WENN & Co. im kaufmännischen Einsatz.",
      icon: "🧮",
      farbe: "#2b5797",
      gesperrt: true,
      seiten: []
    },
    {
      id: "datenbanken",
      titel: "Datenbanken",
      beschreibung: "Tabellen, Datensätze und Abfragen.",
      icon: "🗄️",
      farbe: "#8e44ad",
      gesperrt: true,
      seiten: []
    }
  ]
};
