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
  buch.versuche.push({ nr:anm.nr, kennung:anm.kennung, art:art, am:am, n:fp.n, letzte:fp.letzte, summe:fp.summe, modellversion:mv||null,
                       tests:anm.tests, alpha:anm.alpha, alphaJeTest:anm.alphaJeTest, huerde:anm.huerde, ergebnis:ergebnis||null, wiederholt:0 });
  return buch;
}
function verbraucht(buch){ return (buch&&buch.versuche||[]).reduce(function(s,v){ return s+v.alpha; },0); }
function datei(){ return path.join(__dirname,'generated','pruefbuch.json'); }
function laden(f){ f=f||datei(); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }
function speichern(buch, f){ buch.verbraucht=Math.round(verbraucht(buch)*1e7)/1e7; fs.writeFileSync(f||datei(), JSON.stringify(buch,null,1)+'\n'); }
module.exports={ ALPHA:ALPHA, fingerabdruck:fingerabdruck, alphaVersuch:alphaVersuch, leer:leer, anmelden:anmelden, eintragen:eintragen, verbraucht:verbraucht, laden:laden, speichern:speichern, datei:datei };
