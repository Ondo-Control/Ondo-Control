/* ===================================================================================
   ONDO CORE - Pruefbuch: fehlende Testzahlen alter Versuche nachzaehlen (Ondos Entscheidung E3 vom 20.12.2026:
   "Nachzaehlen. Ausschliesslich anhand belegbarer historischer Aufzeichnungen. Nichts schaetzen oder erfinden.").
   Quelle ist allein die Ausgabedatei, die der Lauf des Versuchs selbst geschrieben und committet hat (git-Historie):
     Versuch 2 (merkmalswahl)        lagen.json im Commit f6cec58: je Menge die Liste versuche (je Eintrag ein Gruppentest)
                                     und je Menge ein Test des nichtlinearen Verfahrens (Feld nichtlinear mit z)
     Versuch 4 (aufnahme:bzzoiro)    bsd_merkmale.json im Commit 2163e0f: bericht.versuche (mit pruefbuchVersuch 4)
     Versuch 5 (aufnahme:wikipedia)  wiki_aufmerksamkeit.json im Commit 2163e0f: auswertung.versuche (mit pruefbuchVersuch 5)
     Versuch 6 (fehlerlogik)         fehlerlogik.json im Commit 2163e0f: bewertung.tests + 1 Korrekturtest (Feld korrektur mit z)
                                     + durchgaenge.versuche
   Passt eine Datei nicht eindeutig zum Versuch (Nummer, Spielzahl), wird NICHTS eingetragen. Die Zahl wird nur gesetzt, wenn sie fehlt.
   Aufruf: node core/model/pruefbuch_nachzaehlen.js [--schreiben]   (braucht die volle git-Historie)
   =================================================================================== */
var BELEGE=[
  { nr:2, art:'merkmalswahl', commit:'f6cec58', datei:'core/model/generated/lagen.json' },
  { nr:4, art:'aufnahme:bzzoiro', commit:'2163e0f', datei:'core/model/generated/bsd_merkmale.json' },
  { nr:5, art:'aufnahme:wikipedia', commit:'2163e0f', datei:'core/model/generated/wiki_aufmerksamkeit.json' },
  { nr:6, art:'fehlerlogik', commit:'2163e0f', datei:'core/model/generated/fehlerlogik.json' }
];
/* Zaehlen aus der Ausgabedatei. versuch: Pruefbuch-Eintrag. -> { tests, rechnung } oder { fehler } */
function zaehlen(beleg, d, versuch){
  if(beleg.art!==versuch.art || beleg.nr!==versuch.nr) return { fehler:'Beleg passt nicht zum Versuch' };
  if(beleg.art==='merkmalswahl'){
    if(!d || !Array.isArray(d.mengen) || d.huerde!==versuch.huerde) return { fehler:'lagen.json passt nicht (Huerde)' };
    var teile=[], n=0;
    d.mengen.forEach(function(m){ var a=(m.versuche||[]).filter(function(v){ return typeof v.z==='number' || Array.isArray(v.fenster); }).length; n+=a; teile.push(m.menge+': '+a+' Gruppentests');
      if(m.nichtlinear && typeof m.nichtlinear.z==='number'){ n++; teile.push(m.menge+': 1 Test nichtlinear'); } });
    return { tests:n, rechnung:teile.join(' + ') };
  }
  if(beleg.art==='aufnahme:bzzoiro'){
    var b=d&&d.bericht; if(!b || b.pruefbuchVersuch!==4 || !Array.isArray(b.versuche)) return { fehler:'bsd_merkmale.json passt nicht (pruefbuchVersuch)' };
    return { tests:b.versuche.length, rechnung:'bericht.versuche: '+b.versuche.map(function(v){ return v.name; }).join(', ') };
  }
  if(beleg.art==='aufnahme:wikipedia'){
    var w=d&&d.auswertung; if(!w || w.pruefbuchVersuch!==5 || !Array.isArray(w.versuche)) return { fehler:'wiki_aufmerksamkeit.json passt nicht (pruefbuchVersuch)' };
    return { tests:w.versuche.length, rechnung:'auswertung.versuche: '+w.versuche.map(function(v){ return v.name; }).join(', ') };
  }
  if(beleg.art==='fehlerlogik'){
    if(!d || !d.bewertung || d.bewertung.spiele!==versuch.n || typeof d.bewertung.tests!=='number') return { fehler:'fehlerlogik.json passt nicht (Spielzahl)' };
    var k=d.korrektur && typeof d.korrektur.z==='number' ? 1 : 0, dg=(d.durchgaenge && typeof d.durchgaenge.versuche==='number') ? d.durchgaenge.versuche : null;
    if(dg===null) return { fehler:'fehlerlogik.json ohne durchgaenge.versuche' };
    return { tests:d.bewertung.tests+k+dg, rechnung:'bewertung.tests '+d.bewertung.tests+' + Korrektur '+k+' + Durchgaenge '+dg };
  }
  return { fehler:'unbekannte Art' };
}
/* Traegt in buch die nachgezaehlten Zahlen ein (nur wo sie fehlen). lesen(commit, datei) -> Text oder null. */
function nachtragen(buch, lesen){
  var out=[];
  BELEGE.forEach(function(b){
    var v=buch.versuche.filter(function(x){ return x.nr===b.nr; })[0];
    if(!v){ out.push({ nr:b.nr, fehler:'Versuch fehlt' }); return; }
    if(v.ergebnis && typeof v.ergebnis.testsTatsaechlich==='number'){ out.push({ nr:b.nr, schon:v.ergebnis.testsTatsaechlich }); return; }
    var t=lesen(b.commit, b.datei), d=null; try{ d=t?JSON.parse(t):null; }catch(e){ d=null; }
    if(!d){ out.push({ nr:b.nr, fehler:'Datei im Commit nicht lesbar' }); return; }
    var z=zaehlen(b, d, v);
    if(z.fehler){ out.push({ nr:b.nr, fehler:z.fehler }); return; }
    if(z.tests>v.tests){ out.push({ nr:b.nr, fehler:'gezaehlt '+z.tests+' > angemeldet '+v.tests+' (wird gemeldet, nicht eingetragen)' }); return; }
    v.ergebnis=v.ergebnis||{}; v.ergebnis.testsTatsaechlich=z.tests;
    v.ergebnis.testsBeleg={ commit:b.commit, datei:b.datei, rechnung:z.rechnung, nachgezaehlt:'Ondo E3, 20.12.2026: nur aus der committeten Ausgabe des Laufs' };
    out.push({ nr:b.nr, tests:z.tests, angemeldet:v.tests, rechnung:z.rechnung });
  });
  return out;
}
module.exports={ BELEGE:BELEGE, zaehlen:zaehlen, nachtragen:nachtragen };

if(require.main===module){
  var cp=require('child_process'), PB=require('./pruefbuch.js'), buch=PB.laden();
  var lesen=function(c, f){ try{ return cp.execFileSync('git', ['show', c+':'+f], { encoding:'utf8', maxBuffer:256*1024*1024 }); }catch(e){ return null; } };
  var r=nachtragen(buch, lesen);
  r.forEach(function(x){ console.log('Versuch '+x.nr+': '+(x.fehler?'NICHT eingetragen ('+x.fehler+')':x.schon!==undefined?'hat schon '+x.schon:x.tests+' von '+x.angemeldet+' angemeldet ('+x.rechnung+')')); });
  if(process.argv.indexOf('--schreiben')>=0){ PB.speichern(buch); console.log('pruefbuch.json geschrieben'); }
}
