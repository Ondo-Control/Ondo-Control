/* ===================================================================================
   ONDO CORE - Pruefbuch: EIN Fehlerbudget von 5 % fuer alle Lernentscheidungen (18.12.2026, ersetzt budget.js).
   Beanstandung ChatGPT/Ondo 18.12.: budget.js liess das Gesamtbudget auf 7,5 % steigen, verlangte rund 18.000 neue Spiele fuer einen neuen
   Blick, Hypothesen wurden mit einer 10-%-Regel ausgeschlossen, und Bonferroni mit wachsender Zaehlung summierte sich ueber die Zeit unbegrenzt.

   Regel (fest vorab, nicht ergebnisabhaengig):
     1. Ein VERSUCH ist ein Lauf eines Entscheidungsverfahrens (Merkmalswahl, Hypothesen, Datenaufnahme, Uebernahme von Erkenntnissen) auf
        einem Stand, der noch nicht entschieden wurde. Der Stand ist eindeutig durch Art, Fingerabdruck der Daten (Spiel-IDs, Ergebnisse UND
        die benutzten Merkmalswerte) und Modellversion. Jede Aenderung - neue Spiele, korrigierte Daten, neue Werte zu alten Spielen, neues
        Verfahren - ist ein neuer Versuch. Es gibt keine Mindestzahl neuer Spiele und keine Wartezeit.
     2. Derselbe Stand noch einmal = Wiederholung: es wird nichts neu entschieden und kein Budget verbraucht; die alte Entscheidung gilt.
     3. Versuch Nr. j bekommt Alpha 0,05/(j*(j+1)). Die Summe ueber alle Versuche, die es je geben wird, ist hoechstens 0,05 (Teleskopsumme).
        Innerhalb eines Versuchs wird sein Anteil gleichmaessig auf seine Einzeltests verteilt (Bonferroni), die Zahl der Tests steht vor dem
        Rechnen fest. Huerde = z mit einseitigem Alpha je Test.
     4. Huerden werden nie gesenkt. Das Buch wird nur ergaenzt.
   Preis der Regel, offen gesagt: jeder neue Versuch auf denselben freien Daten braucht etwas mehr Beleg als der vorige (die Huerde waechst
   langsam, etwa um eine halbe z-Einheit von Versuch 2 bis 10). Ein echter Effekt waechst mit mehr Daten schneller als die Huerde.
   Reine Funktionen bis auf laden/speichern.
   =================================================================================== */
var fs=require('fs'), path=require('path');
var ALPHA=0.05;
/* GESAMTKONZEPT (18.12.2026). Was ist eine Entscheidung, die das Budget braucht, und was nicht?
   Entscheidung = alles, was einen Tipp veraendern kann. Jede davon ist ein Versuch in DIESEM Buch, mit vorab feststehender Testzahl,
   und der Code fuehrt nie mehr Tests aus als angemeldet (sonst gaelte Bonferroni nicht). Nur Versuche, die vor dem Rechnen geplant waren,
   gelten; nachgetragene Versuche (1 und 3) verbrauchen Budget, stuetzen aber keine geltende Entscheidung. */
var KONZEPT={
  entscheidungen:[
    { art:'merkmalswahl', wo:'lagen_lauf.js', tests:'angemeldet = Zahl der Ideen (ideen.json); gezaehlt werden alle Schritte der Wahl beider Mengen, die Champion-Vergleiche und das nichtlineare Netz; ist die Zahl erreicht, laeuft kein weiterer Test (testFrei)' },
    { art:'hypothesen', wo:'hypothesen_lauf.js', tests:'Zahl der pruefbaren Hypothesen, je eine Pruefung; bestandene werden Kandidaten (erkenntnisse.json, kandidatenTageslauf), gehen ohne unabhaengige Bestaetigung nicht in die Tipps' },
    { art:'aufnahme:*', wo:'aufnahme.js (Datenaufnahme, Bzzoiro, Wikipedia)', tests:'Zahl der neuen Merkmale der Quelle, je eine Pruefung' },
    { art:'fehlerlogik', wo:'spielfehler_lauf.js', tests:'Bewertungen der Fehler-Logik + Korrektur + Hoechstzahl der Durchgaenge (testsHoechstens)' },
    { art:'bestaetigung', wo:'bestaetigung.js', tests:'Zahl der Kandidaten (Tages-Hypothesen, selbst gefundene Quellen), deren zwoelf Monate unbekannter freier Spiele vollstaendig vorliegen; je Kandidat ein Vergleich, genau einmal je Fenster' },
    { art:'verfahren', wo:'forschung/vv_bestaetigung.js', tests:'vorab festgelegter Vergleich eines Lernverfahrens (Modellarchitektur) gegen den heutigen Core an Zyklen, die noch nie zur Bewertung von Verfahren benutzt wurden; Zahl der Hauptvergleiche steht im Plan vor dem Rechnen (20.12.2026: einer). Ein bestandener Versuch ist ein Beleg, keine Uebernahme: ein Wechsel des Verfahrens braucht Ondos Freigabe' },
    { art:'herausforderer', wo:'herausforderer.js', tests:'Zahl der alternativen Verfahren, die im laufenden Betrieb mitgetippt werden; je Verfahren ein gruppensequenzieller Vergleich gegen den Tipp des Cores an freigegebenen, vorab archivierten Spielen (Blicke wie bestaetigung.js); ein Versuch je Vergleichsgruppe (Basis); ein bestaetigtes Verfahren wird uebernommen (Ondo F2, 20.12.2026)' },
    { art:'uebernahme-erkenntnisse', wo:'erkenntnisse_uebergabe.js', tests:'Zahl der aktiven Erkenntnisse aus dem Lernverlauf (Lagen und Quellen), je ein letzter Beleg an nie gesehenen Monaten' }
  ],
  auswahlen:[
    { art:'grundmodell', wo:'lauf.js', regel:'Wahl der Grundeinstellung (Lernrate, Saisonbehalt, dc) unter den vorab in kandidaten.json festgelegten Kandidaten nach kleinstem Log-Loss 1X2 auf den Pruefspielen vor dem Stichtag. Das ist eine Schaetzung, keine Aussage "besser als" mit Fehlerkontrolle: sie verbraucht kein Alpha und belegt keine Versuchsnummer. Bedingungen (selbstpruefung.js): Kandidatenliste fest, keine versiegelten Spiele, jede Wahl mit Fingerabdruck in der Liste auswahlen. Wirkung auf das Budget: eine andere Grundeinstellung veraendert die Grundmerkmale aller Spiele; jeder spaetere Test (Merkmalswahl, Hypothesen, Bestaetigung) hat damit einen neuen Fingerabdruck und ist ein neuer Versuch gegen genau dieses Grundmodell.' }
  ],
  keineEntscheidungen:[
    'Fehleranalyse, Uneinigkeit, Fehlerkarte: Suche nach Auffaelligkeiten (Bonferroni nur zur Sortierung); sie aendern keinen Tipp, sie liefern Hypothesen, die erst als Versuch geprueft werden',
    'Messungen an versiegelten Spielen (Vorab-Archiv, fremde Vorhersager, Markt-Lehrer, Wert-Archiv): nur Bericht',
    'Lernverlauf: Simulation mit eigenem Pruefbuch; in die Tipps geht davon nur, was der Versuch uebernahme-erkenntnisse in DIESEM Buch besteht',
    'Hinweise der Spielfehler-Lehren: aendern die Zahl nie',
    'e-Werte: zweiter Bericht, nicht freigegeben'
  ],
  gueltig:'Nur Versuche ohne Vermerk "nachgetragen" stuetzen geltende Entscheidungen; selbstpruefung.js prueft das fuer Champion, Erkenntnisse, Aufnahme und Fehler-Logik.'
};
function fnv(h, s){ for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }
function hex(h){ return ('0000000'+(h>>>0).toString(16)).slice(-8); }
/* Fingerabdruck einer Spielmenge mit den Werten der genannten Merkmale (namen). Ohne namen: alle Zahlen in x. */
function fingerabdruck(zeilen, namen){
  var h=2166136261, n=0, letzte='';
  zeilen.forEach(function(z){
    n++; if(z.r.datum>letzte) letzte=z.r.datum;
    var nm=namen||Object.keys(z.x||{}).sort(), s=String(z.r.id)+':'+z.y+':';
    for(var i=0;i<nm.length;i++){ var v=z.x?z.x[nm[i]]:undefined; s+=(typeof v==='number'?v.toFixed(6):'-')+','; }
    h=fnv(h, s);
  });
  return { n:n, letzte:letzte, summe:hex(h) };
}
function alphaVersuch(j){ return ALPHA/(j*(j+1)); }
function zFuer(a){ return require('./lagen_lauf.js').zFuer(a); }
function leer(){ return { schema:2, alpha:ALPHA, regel:'Versuch j: Alpha 0,05/(j(j+1)), gleich verteilt auf seine Tests; Summe aller Versuche hoechstens 0,05; gleicher Stand = Wiederholung ohne Kosten', versuche:[] }; }
function kennung(art, fp, mv){ return [art, fp.n+'-'+fp.summe, mv||''].join('|'); }
/* Vor dem Rechnen: ist der Stand neu? buch: Pruefbuch, art: Verfahren, fp: Fingerabdruck, mv: Modellversion, tests: Zahl der Einzeltests.
   Rueckgabe { wiederholung:true, versuch } oder { neu:true, nr, alpha, alphaJeTest, huerde }. */
function anmelden(buch, art, fp, mv, tests){
  buch=buch||leer(); var k=kennung(art, fp, mv);
  var alt=buch.versuche.filter(function(v){ return v.kennung===k; })[0];
  if(alt) return { wiederholung:true, versuch:alt };
  var nr=buch.versuche.length+1, a=alphaVersuch(nr), t=Math.max(1, tests||1), aj=a/t;
  return { neu:true, nr:nr, kennung:k, alpha:a, alphaJeTest:aj, huerde:Math.round(zFuer(aj)*100)/100, tests:t };
}
/* Nach dem Rechnen eintragen (ergebnis: kurze Zusammenfassung, z. B. angenommene Namen) */
function eintragen(buch, anm, art, fp, mv, am, ergebnis){
  buch=buch||leer();
  if(anm.wiederholung){ anm.versuch.wiederholt=(anm.versuch.wiederholt||0)+1; anm.versuch.zuletzt=am; return buch; }
  /* Pruefbefund 19.12.2026: ohne gezaehlte Testzahl ist nicht belegt, dass nicht mehr Tests liefen als angemeldet -> kein Eintrag ohne Zahl */
  if(!ergebnis || typeof ergebnis.testsTatsaechlich!=='number' || !isFinite(ergebnis.testsTatsaechlich)) throw new Error('Pruefbuch: Versuch '+anm.nr+' ('+art+') ohne gezaehlte Testzahl (ergebnis.testsTatsaechlich)');
  buch.versuche.push({ nr:anm.nr, kennung:anm.kennung, art:art, am:am, n:fp.n, letzte:fp.letzte, summe:fp.summe, modellversion:mv||null,
                       tests:anm.tests, alpha:anm.alpha, alphaJeTest:anm.alphaJeTest, huerde:anm.huerde, ergebnis:ergebnis||null, wiederholt:0 });
  return buch;
}
/* Auswahlen (kein Alpha, keine Versuchsnummer): Fingerabdruck und Eintrag */
function auswahlKennung(a, werte){ return a.art+'|'+hex(fnv(2166136261, JSON.stringify([a.kandidaten, a.gewaehlt, a.spiele, a.letzte, werte||[]]))); }
function auswahlEintragen(buch, a, am){
  buch.auswahlen=buch.auswahlen||[];
  var alt=buch.auswahlen.filter(function(x){ return x.fingerabdruck===a.fingerabdruck; })[0];
  if(alt){ alt.zuletzt=am; return buch; }
  buch.auswahlen.push(Object.assign({ am:am }, a)); return buch;
}
function artErlaubt(art){ return KONZEPT.entscheidungen.some(function(e){ return e.art===art || (/\*$/.test(e.art) && art.indexOf(e.art.slice(0,-1))===0); }); }
function gueltig(buch, nr){ var v=(buch&&buch.versuche||[]).filter(function(x){ return x.nr===nr; })[0]; return !!(v && !/^nachgetragen/.test(v.gueltigkeit||'')); }
function verbraucht(buch){ return (buch&&buch.versuche||[]).reduce(function(s,v){ return s+v.alpha; },0); }
function datei(){ return path.join(__dirname,'generated','pruefbuch.json'); }
function laden(f){ f=f||datei(); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }
function speichern(buch, f){ buch.verbraucht=Math.round(verbraucht(buch)*1e7)/1e7; buch.konzept=KONZEPT; fs.writeFileSync(f||datei(), JSON.stringify(buch,null,1)+'\n'); }
module.exports={ auswahlKennung:auswahlKennung, auswahlEintragen:auswahlEintragen, KONZEPT:KONZEPT, artErlaubt:artErlaubt, gueltig:gueltig, ALPHA:ALPHA, fingerabdruck:fingerabdruck, alphaVersuch:alphaVersuch, leer:leer, anmelden:anmelden, eintragen:eintragen, verbraucht:verbraucht, laden:laden, speichern:speichern, datei:datei };
