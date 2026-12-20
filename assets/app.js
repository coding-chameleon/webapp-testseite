/*
 * Gemeinsame Logik aller Seiten:
 *  - Kapitelübersicht (links) und Kopfzeile erzeugen
 *  - Eingaben automatisch im Browser speichern (localStorage) und wiederherstellen
 *  - Fortschritt berechnen
 *  - Antworten prüfen (data-loesung / data-richtig)
 *  - PDF-Ausgabe über den Druckdialog
 *  - Sicherung exportieren / importieren
 *
 * Für neue Inhalte muss hier normalerweise nichts geändert werden.
 */
(function () {
  'use strict';

  var KURS = window.KURS || { titel: 'Kurs', themen: [] };
  var PREFIX = 'infoapp:v1:';

  // ---------------------------------------------------------------- Speicher
  var speicher = {
    ok: (function () {
      try {
        localStorage.setItem('__test__', '1');
        localStorage.removeItem('__test__');
        return true;
      } catch (e) { return false; }
    })(),
    get: function (k, standard) {
      if (!this.ok) return standard;
      try {
        var v = localStorage.getItem(PREFIX + k);
        return v === null ? standard : JSON.parse(v);
      } catch (e) { return standard; }
    },
    set: function (k, v) {
      if (!this.ok) return false;
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); return true; }
      catch (e) { return false; }
    },
    del: function (k) { if (this.ok) localStorage.removeItem(PREFIX + k); },
    alle: function () {
      var o = {};
      if (!this.ok) return o;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) {
          try { o[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)); } catch (e) { /* ignorieren */ }
        }
      }
      return o;
    }
  };

  // ---------------------------------------------------------------- Hilfen
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function datumZeit(iso) {
    if (!iso) return '–';
    var d = new Date(iso);
    return d.toLocaleDateString('de-DE') + ', ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr';
  }
  function seitenKey(themaId, seiteId) { return 'seite:' + themaId + '/' + seiteId; }
  function fortschrittSeite(themaId, seiteId) {
    var d = speicher.get(seitenKey(themaId, seiteId), null);
    return d && typeof d.fortschritt === 'number' ? d.fortschritt : 0;
  }
  function fortschrittThema(thema) {
    if (!thema.seiten || !thema.seiten.length) return 0;
    var s = 0;
    thema.seiten.forEach(function (p) { s += fortschrittSeite(thema.id, p.id); });
    return s / thema.seiten.length;
  }
  function statusSymbol(f) {
    if (f >= 1) return '<span class="status fertig" title="Vollständig bearbeitet">✓</span>';
    if (f > 0) return '<span class="status teil" title="' + Math.round(f * 100) + ' % bearbeitet">' + Math.round(f * 100) + '%</span>';
    return '<span class="status offen" title="Noch nicht begonnen"></span>';
  }

  var body = document.body;
  var ROOT = body.getAttribute('data-root') || './';
  var THEMA_ID = body.getAttribute('data-thema');
  var SEITE_ID = body.getAttribute('data-seite');
  var thema = KURS.themen.filter(function (t) { return t.id === THEMA_ID; })[0];
  var seite = thema ? thema.seiten.filter(function (p) { return p.id === SEITE_ID; })[0] : null;

  // Besuche zählen (für den Speichertest) – vorherigen Stand merken
  var besucheVorher = speicher.get('besuche', null);
  if (!sessionStorage.getItem('infoapp-sitzung')) {
    try { sessionStorage.setItem('infoapp-sitzung', '1'); } catch (e) { /* egal */ }
    var jetzt = new Date().toISOString();
    speicher.set('besuche', {
      erster: besucheVorher ? besucheVorher.erster : jetzt,
      letzter: jetzt,
      vorletzter: besucheVorher ? besucheVorher.letzter : null,
      anzahl: (besucheVorher ? besucheVorher.anzahl : 0) + 1
    });
  }

  // ---------------------------------------------------------------- Layout
  function sidebarHTML() {
    var profil = speicher.get('profil', { name: '', klasse: '' });
    var h = '';
    h += '<a class="marke" href="' + ROOT + 'index.html"><span class="marke-icon">💻</span><span><strong>' + esc(KURS.titel) + '</strong><small>' + esc(KURS.untertitel || '') + '</small></span></a>';
    h += '<nav class="kapitel" aria-label="Kapitelübersicht"><h2>Kapitelübersicht</h2>';
    h += '<a class="kapitel-start' + (!THEMA_ID ? ' aktiv' : '') + '" href="' + ROOT + 'index.html">🏠 Alle Themen</a>';
    KURS.themen.forEach(function (t) {
      var offen = t.id === THEMA_ID;
      h += '<details class="kapitel-thema' + (t.gesperrt ? ' gesperrt' : '') + '"' + (offen || !THEMA_ID ? ' open' : '') + '>';
      h += '<summary><span class="kap-icon">' + esc(t.icon || '📘') + '</span>' + esc(t.titel) + (t.gesperrt ? ' <em>(bald)</em>' : '') + '</summary>';
      if (t.seiten && t.seiten.length) {
        h += '<ol>';
        t.seiten.forEach(function (p, i) {
          var aktiv = offen && p.id === SEITE_ID;
          h += '<li><a href="' + ROOT + esc(p.datei) + '"' + (aktiv ? ' class="aktiv" aria-current="page"' : '') + ' data-key="' + esc(t.id + '/' + p.id) + '">' +
            '<span class="nr">' + (i + 1) + '</span><span class="titel">' + esc(p.titel) + '</span>' + statusSymbol(fortschrittSeite(t.id, p.id)) + '</a></li>';
        });
        h += '</ol>';
      }
      h += '</details>';
    });
    h += '</nav>';

    h += '<section class="seitenbox profil"><h2>Deine Angaben</h2>' +
      '<label>Name<input type="text" id="profil-name" autocomplete="name" value="' + esc(profil.name) + '" placeholder="Vor- und Nachname"></label>' +
      '<label>Klasse<input type="text" id="profil-klasse" value="' + esc(profil.klasse) + '" placeholder="z. B. WK1a"></label></section>';

    h += '<section class="seitenbox sicherung"><h2>Speicherung</h2>' +
      (speicher.ok
        ? '<p class="hinweis ok">✓ Deine Eingaben werden automatisch in diesem Browser gespeichert.</p>'
        : '<p class="hinweis warn">⚠ Dieser Browser erlaubt keine Speicherung. Eingaben gehen beim Schließen verloren.</p>') +
      '<div class="knopfreihe"><button type="button" class="knopf klein" id="export">⬇ Sicherung</button>' +
      '<label class="knopf klein">⬆ Laden<input type="file" id="import" accept=".json,application/json" hidden></label></div></section>';
    return h;
  }

  function baueLayout() {
    var main = $('main');
    var shell = document.createElement('div');
    shell.className = 'shell';
    shell.innerHTML =
      '<header class="kopf"><button type="button" class="menu-knopf" aria-label="Kapitelübersicht öffnen">☰</button>' +
      '<div class="kopf-titel">' + (thema ? esc(thema.titel) : esc(KURS.titel)) + '</div>' +
      '<div class="speicherstatus" id="speicherstatus" aria-live="polite"></div></header>' +
      '<aside class="seitenleiste" id="seitenleiste">' + sidebarHTML() + '</aside>' +
      '<div class="abdunkeln"></div>';
    body.insertBefore(shell, body.firstChild);
    shell.appendChild(main);

    $('.menu-knopf').addEventListener('click', function () { body.classList.toggle('nav-offen'); });
    $('.abdunkeln').addEventListener('click', function () { body.classList.remove('nav-offen'); });

    // Profil speichern
    ['name', 'klasse'].forEach(function (f) {
      $('#profil-' + f).addEventListener('input', function () {
        var p = speicher.get('profil', { name: '', klasse: '' });
        p[f] = this.value;
        speicher.set('profil', p);
        aktualisiereDruckkopf();
        zeigeStatus();
      });
    });

    $('#export').addEventListener('click', exportiere);
    $('#import').addEventListener('change', importiere);
  }

  // ---------------------------------------------------------------- Sicherung
  function exportiere() {
    var daten = { app: 'infoapp', version: 1, erstellt: new Date().toISOString(), daten: speicher.alle() };
    var blob = new Blob([JSON.stringify(daten, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    var profil = speicher.get('profil', {});
    var name = (profil.name || 'sicherung').replace(/[^\wäöüÄÖÜß-]+/g, '_');
    a.href = URL.createObjectURL(blob);
    a.download = 'informatik_' + name + '_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importiere(ev) {
    var datei = ev.target.files[0];
    if (!datei) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (d.app !== 'infoapp' || !d.daten) throw new Error('falsches Format');
        if (!confirm('Sicherung vom ' + datumZeit(d.erstellt) + ' laden?\nAktuelle Eingaben werden dabei überschrieben.')) return;
        Object.keys(d.daten).forEach(function (k) { speicher.set(k, d.daten[k]); });
        location.reload();
      } catch (e) {
        alert('Diese Datei ist keine gültige Sicherung.');
      }
    };
    r.readAsText(datei);
    ev.target.value = '';
  }

  // ---------------------------------------------------------------- Status
  var letzteSpeicherung = null;
  function zeigeStatus(fehler) {
    var el = $('#speicherstatus');
    if (!el) return;
    if (!speicher.ok || fehler) {
      el.className = 'speicherstatus warn';
      el.textContent = '⚠ Speichern nicht möglich';
      return;
    }
    letzteSpeicherung = new Date();
    el.className = 'speicherstatus ok';
    el.textContent = '✓ Gespeichert ' + letzteSpeicherung.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  }

  // ---------------------------------------------------------------- Inhaltsseite
  function feldNamen(main) {
    var namen = [];
    $$('input[name], select[name], textarea[name]', main).forEach(function (el) {
      if (el.hasAttribute('data-nicht-speichern')) return;
      if (namen.indexOf(el.name) === -1) namen.push(el.name);
    });
    return namen;
  }
  function felderVon(main, name) {
    return $$('[name]', main).filter(function (e) { return e.name === name; });
  }
  function sammle(main, namen) {
    var f = {};
    namen.forEach(function (n) {
      var els = felderVon(main, n);
      var typ = els[0].type;
      if (typ === 'radio') {
        var c = els.filter(function (e) { return e.checked; })[0];
        f[n] = c ? c.value : '';
      } else if (typ === 'checkbox') {
        f[n] = els.filter(function (e) { return e.checked; }).map(function (e) { return e.value; });
      } else {
        f[n] = els[0].value;
      }
    });
    return f;
  }
  function stelleWiederHer(main, felder) {
    Object.keys(felder || {}).forEach(function (n) {
      var els = felderVon(main, n);
      if (!els.length) return;
      var v = felder[n];
      var typ = els[0].type;
      if (typ === 'radio') els.forEach(function (e) { e.checked = e.value === v; });
      else if (typ === 'checkbox') els.forEach(function (e) { e.checked = Array.isArray(v) && v.indexOf(e.value) !== -1; });
      else els[0].value = v;
    });
  }
  function ausgefuellt(v) {
    return Array.isArray(v) ? v.length > 0 : String(v || '').trim() !== '';
  }

  function initInhaltsseite() {
    var main = $('main');
    var namen = feldNamen(main);
    var key = seitenKey(THEMA_ID, SEITE_ID);
    var gespeichert = speicher.get(key, null);
    if (gespeichert) stelleWiederHer(main, gespeichert.felder);

    // Druckkopf (nur im PDF sichtbar)
    var kopf = document.createElement('div');
    kopf.className = 'druckkopf';
    main.insertBefore(kopf, main.firstChild);

    // Fortschrittsbalken + Hinweis auf letzte Bearbeitung
    var info = document.createElement('div');
    info.className = 'seiteninfo';
    info.innerHTML = '<div class="fortschritt" title="Bearbeitungsstand"><div class="balken"><span></span></div><small></small></div>' +
      (gespeichert && gespeichert.aktualisiert
        ? '<p class="wiederhergestellt">↺ Deine Eingaben vom ' + datumZeit(gespeichert.aktualisiert) + ' wurden wiederhergestellt.</p>'
        : '');
    var h1 = $('h1', main);
    (h1 && h1.nextSibling) ? main.insertBefore(info, h1.nextSibling) : main.appendChild(info);

    function speichere() {
      var felder = sammle(main, namen);
      var voll = namen.filter(function (n) { return ausgefuellt(felder[n]); }).length;
      var fortschritt = namen.length ? voll / namen.length : 1;
      var ok = speicher.set(key, { felder: felder, fortschritt: fortschritt, aktualisiert: new Date().toISOString() });
      zeigeFortschritt(fortschritt, voll, namen.length);
      var link = $('.seitenleiste a[data-key="' + THEMA_ID + '/' + SEITE_ID + '"] .status');
      if (link) link.outerHTML = statusSymbol(fortschritt);
      zeigeStatus(!ok);
    }
    function zeigeFortschritt(f, voll, gesamt) {
      $('.fortschritt .balken span', info).style.width = Math.round(f * 100) + '%';
      $('.fortschritt small', info).textContent = voll + ' von ' + gesamt + ' Antworten ausgefüllt';
    }
    var start = sammle(main, namen);
    var vollStart = namen.filter(function (n) { return ausgefuellt(start[n]); }).length;
    zeigeFortschritt(namen.length ? vollStart / namen.length : 1, vollStart, namen.length);
    if (gespeichert) zeigeStatus();

    var timer;
    main.addEventListener('input', function (e) {
      if (e.target.name) entferneMarkierung(e.target);
      clearTimeout(timer);
      timer = setTimeout(speichere, 250);
    });
    main.addEventListener('change', function (e) {
      if (e.target.name) entferneMarkierung(e.target);
      speichere();
    });

    // Textfelder mitwachsen lassen
    $$('textarea', main).forEach(function (t) {
      var anpassen = function () { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };
      t.addEventListener('input', anpassen);
      setTimeout(anpassen, 0);
    });

    // Prüfen-Knöpfe
    $$('[data-pruefen]', main).forEach(function (k) {
      k.addEventListener('click', function () { pruefeAufgabe(k.closest('.aufgabe')); });
    });

    // Fuß: Navigation, PDF, Zurücksetzen
    var idx = thema.seiten.indexOf(seite);
    var vor = thema.seiten[idx - 1], nach = thema.seiten[idx + 1];
    var fuss = document.createElement('footer');
    fuss.className = 'seitenfuss';
    fuss.innerHTML =
      '<div class="pdf-box"><div><strong>Fertig?</strong> Speichere deine Ergebnisse als PDF-Datei, z. B. für deine Unterlagen oder zur Abgabe.</div>' +
      '<button type="button" class="knopf primaer" id="pdf">📄 Ergebnisse als PDF speichern</button></div>' +
      '<nav class="blaettern">' +
      (vor ? '<a class="knopf" href="' + ROOT + esc(vor.datei) + '">← ' + esc(vor.titel) + '</a>' : '<a class="knopf" href="' + ROOT + 'index.html">← Alle Themen</a>') +
      '<button type="button" class="knopf leise" id="zuruecksetzen">Eingaben dieser Seite löschen</button>' +
      (nach ? '<a class="knopf" href="' + ROOT + esc(nach.datei) + '">' + esc(nach.titel) + ' →</a>' : '<a class="knopf" href="' + ROOT + 'index.html">Zur Übersicht →</a>') +
      '</nav>';
    main.appendChild(fuss);

    $('#pdf').addEventListener('click', drucke);
    $('#zuruecksetzen').addEventListener('click', function () {
      if (!confirm('Alle Eingaben auf dieser Seite wirklich löschen?')) return;
      speicher.del(key);
      location.reload();
    });

    document.title = seite.titel + ' – ' + thema.titel;
    aktualisiereDruckkopf();
  }

  // ---------------------------------------------------------------- Prüfen
  function normalisiere(s, typ) {
    s = String(s == null ? '' : s).trim();
    if (typ === 'zahl') {
      s = s.replace(/[\s€%]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
      return s === '' ? NaN : Number(s);
    }
    if (typ === 'formel') return s.toUpperCase().replace(/\s+/g, '').replace(/;/g, ',');
    return s.toLowerCase().replace(/\s+/g, ' ');
  }
  function feldRichtig(el) {
    var typ = el.getAttribute('data-typ') || 'text';
    var loesungen = el.getAttribute('data-loesung').split('|');
    var wert = normalisiere(el.value, typ);
    return loesungen.some(function (l) {
      var n = normalisiere(l, typ);
      return typ === 'zahl' ? (!isNaN(wert) && Math.abs(wert - n) < 0.005) : wert === n;
    });
  }
  function entferneMarkierung(el) {
    var ziel = (el.type === 'radio' || el.type === 'checkbox') ? el.closest('.auswahl') : el;
    if (ziel) ziel.classList.remove('richtig', 'falsch');
    if (el.type === 'radio' || el.type === 'checkbox') {
      $$('label', ziel || el.parentNode).forEach(function (l) { l.classList.remove('richtig', 'falsch'); });
    }
  }
  function pruefeAufgabe(aufgabe) {
    var richtig = 0, gesamt = 0;
    $$('[data-loesung]', aufgabe).forEach(function (el) {
      gesamt++;
      var ok = feldRichtig(el);
      if (ok) richtig++;
      el.classList.toggle('richtig', ok);
      el.classList.toggle('falsch', !ok);
    });
    // Auswahlgruppen (Radio/Checkbox): jede .auswahl ist eine Teilaufgabe
    $$('.auswahl', aufgabe).forEach(function (gruppe) {
      var opts = $$('input[type=radio], input[type=checkbox]', gruppe);
      if (!opts.length) return;
      gesamt++;
      var ok = opts.every(function (o) { return o.checked === (o.getAttribute('data-richtig') === 'true'); });
      opts.forEach(function (o) {
        var l = o.closest('label');
        if (!l) return;
        l.classList.remove('richtig', 'falsch');
        if (o.checked) l.classList.add(o.getAttribute('data-richtig') === 'true' ? 'richtig' : 'falsch');
      });
      gruppe.classList.toggle('richtig', ok);
      gruppe.classList.toggle('falsch', !ok);
      if (ok) richtig++;
    });
    var rm = $('.rueckmeldung', aufgabe);
    if (!rm) {
      rm = document.createElement('p');
      rm.className = 'rueckmeldung';
      rm.setAttribute('aria-live', 'polite');
      $('[data-pruefen]', aufgabe).insertAdjacentElement('afterend', rm);
    }
    rm.className = 'rueckmeldung ' + (richtig === gesamt ? 'gut' : 'nochmal');
    rm.textContent = richtig === gesamt
      ? '✓ Super – alles richtig!'
      : richtig + ' von ' + gesamt + ' richtig. Schau dir die rot markierten Antworten noch einmal an.';
  }

  // ---------------------------------------------------------------- PDF / Druck
  function aktualisiereDruckkopf() {
    var kopf = $('.druckkopf');
    if (!kopf || !thema) return;
    var p = speicher.get('profil', { name: '', klasse: '' });
    kopf.innerHTML =
      '<div><strong>' + esc(KURS.titel) + ' · ' + esc(thema.titel) + '</strong><br>' + esc(seite.titel) + '</div>' +
      '<div class="rechts">Name: <strong>' + (esc(p.name) || '________________') + '</strong><br>' +
      'Klasse: ' + (esc(p.klasse) || '______') + ' · Datum: ' + new Date().toLocaleDateString('de-DE') + '</div>';
  }
  function bereiteDruckVor() {
    aktualisiereDruckkopf();
    // Textfelder werden im Druck oft abgeschnitten → Kopie als normaler Text
    $$('main textarea').forEach(function (t) {
      var kopie = t.nextElementSibling;
      if (!kopie || !kopie.classList.contains('druck-text')) {
        kopie = document.createElement('div');
        kopie.className = 'druck-text';
        t.insertAdjacentElement('afterend', kopie);
      }
      kopie.textContent = t.value || '—';
    });
    // Auswahllisten: gewählten Text anzeigen
    $$('main select').forEach(function (s) {
      var kopie = s.nextElementSibling;
      if (!kopie || !kopie.classList.contains('druck-select')) {
        kopie = document.createElement('span');
        kopie.className = 'druck-select';
        s.insertAdjacentElement('afterend', kopie);
      }
      kopie.textContent = s.value ? s.options[s.selectedIndex].text : '—';
    });
  }
  function drucke() {
    var p = speicher.get('profil', { name: '' });
    if (!String(p.name || '').trim()) {
      alert('Bitte trage zuerst links unter „Deine Angaben“ deinen Namen ein – er erscheint dann auf dem PDF.');
      body.classList.add('nav-offen');
      $('#profil-name').focus();
      return;
    }
    bereiteDruckVor();
    window.print();
  }
  window.addEventListener('beforeprint', bereiteDruckVor);

  // ---------------------------------------------------------------- Startseite
  function initStartseite() {
    var kacheln = $('#kacheln');
    if (kacheln) {
      kacheln.innerHTML = KURS.themen.map(function (t) {
        var f = fortschrittThema(t);
        var anzahl = (t.seiten || []).length;
        var weiter = (t.seiten || []).filter(function (p) { return fortschrittSeite(t.id, p.id) < 1; })[0] || (t.seiten || [])[0];
        var inhalt =
          '<div class="kachel-kopf" style="background:' + esc(t.farbe || '#335') + '"><span class="kachel-icon">' + esc(t.icon || '📘') + '</span></div>' +
          '<div class="kachel-text"><h3>' + esc(t.titel) + '</h3><p>' + esc(t.beschreibung || '') + '</p>' +
          (t.gesperrt
            ? '<span class="kachel-meta">🔒 Bald verfügbar</span>'
            : '<div class="kachel-fortschritt"><div class="balken"><span style="width:' + Math.round(f * 100) + '%;background:' + esc(t.farbe || '') + '"></span></div>' +
              '<span class="kachel-meta">' + anzahl + ' Seiten · ' + Math.round(f * 100) + ' % bearbeitet</span></div>' +
              '<span class="kachel-knopf">' + (f === 0 ? 'Starten' : f >= 1 ? 'Ansehen' : 'Fortsetzen') + ' →</span>') +
          '</div>';
        return t.gesperrt || !weiter
          ? '<div class="kachel gesperrt">' + inhalt + '</div>'
          : '<a class="kachel" href="' + ROOT + esc(weiter.datei) + '">' + inhalt + '</a>';
      }).join('');
    }

    var test = $('#speichertest');
    if (test) {
      var b = speicher.get('besuche', null);
      var p = speicher.get('profil', {});
      var anzahlSeiten = Object.keys(speicher.alle()).filter(function (k) { return k.indexOf('seite:') === 0; }).length;
      test.innerHTML = speicher.ok
        ? '<table class="testtabelle">' +
            '<tr><th>Speicher im Browser</th><td><span class="badge ok">verfügbar</span></td></tr>' +
            '<tr><th>Erster Besuch</th><td>' + datumZeit(b && b.erster) + '</td></tr>' +
            '<tr><th>Vorheriger Besuch</th><td>' + (b && b.vorletzter ? datumZeit(b.vorletzter) : '– (heute zum ersten Mal hier)') + '</td></tr>' +
            '<tr><th>Anzahl Besuche</th><td><strong>' + (b ? b.anzahl : 1) + '</strong></td></tr>' +
            '<tr><th>Gespeicherter Name</th><td>' + (esc(p.name) || '–') + '</td></tr>' +
            '<tr><th>Seiten mit Eingaben</th><td>' + anzahlSeiten + '</td></tr>' +
          '</table>'
        : '<p class="hinweis warn">⚠ In diesem Browser kann nichts gespeichert werden (z. B. privates Fenster oder gesperrt durch Richtlinie). Nutze dann „⬇ Sicherung“, um deine Daten als Datei zu sichern.</p>';
    }
  }

  // ---------------------------------------------------------------- Start
  baueLayout();
  if (thema && seite) initInhaltsseite();
  else initStartseite();
})();
