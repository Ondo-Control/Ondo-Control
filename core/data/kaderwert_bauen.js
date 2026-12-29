/* ===================================================================================
   ONDO CORE - Kaderwerte der Vergangenheit den Core-Spielen zuordnen (28.12.2026).
   Eingabe: Ausgabe von tm_kaderwert.py (Transfermarkt-Datensatz, CC0). Ausgabe: core/data/generated/kaderwert.json = nur eigene berechnete Zahlen
   je Spiel-ID [kw_best, kw_elf], ohne Namen und Rohdaten. Zuordnung wie aufstellung_bauen.js; ein Spiel mit anderem Ergebnis wird nicht zugeordnet.
   Nur Spiele vor dem Stichtag des versiegelten Blocks. Aufruf: node core/data/kaderwert_bauen.js <kw_core.json>
   =================================================================================== */
var fs=require('fs'), path=require('path'), AB=require('./aufstellung_bauen.js');
function r3(x){ return Math.round(x*1000)/1000; }
function bauen(coreSpiele, tm, stichtag){
  var o={}, falsch=0, ohne=0; AB.paare(coreSpiele.filter(function(r){ return r.datum<stichtag; }), tm).forEach(function(q){ var t=q.tm, r=q.spiel; if(t.th!==r.th || t.tg!==r.tg){ falsch++; return; } if(typeof t.best!=='number' || typeof t.letzt!=='number'){ ohne++; return; } o[r.id]=[r3(t.best), r3(t.letzt-t.best)]; });
  return { werte:o, anderesErgebnis:falsch, ohneVorgeschichte:ohne };
}
module.exports={ bauen:bauen };
if(require.main===module){
  var lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }, hier=__dirname, b=require('../model/lauf.js').bestandLaden(path.join(hier,'generated'), lies(path.join(hier,'aliases.json'))), alle=[];
  Object.keys(b.jeLand).forEach(function(l){ alle=alle.concat(b.jeLand[l]); });
  var e=bauen(alle, lies(process.argv[2]), lies(path.join(hier,'..','model','versiegelt.json')).stichtag), n=Object.keys(e.werte).length;
  fs.writeFileSync(path.join(hier,'generated','kaderwert.json'), JSON.stringify({ schema:1, spalten:['kw_best','kw_elf'], quelle:'Transfermarkt-Datensatz (dcaribou/transfermarkt-datasets, CC0), Stand 6.7.2026', hinweis:'Eigene berechnete Zahlen, nur Wissen vor dem Spieltag: Log-Unterschied (Heim minus Gast) der elf teuersten Spieler; Startelf des vorigen Ligaspiels minus dieser Wert. Fehlt ein Spiel, gibt es keinen Wert (nicht 0).', anderesErgebnis:e.anderesErgebnis, ohneVorgeschichte:e.ohneVorgeschichte, spiele:n, werte:e.werte })+'\n');
  console.log('Kaderwerte: '+n+' Core-Spiele, '+e.ohneVorgeschichte+' ohne genug Vorgeschichte, '+e.anderesErgebnis+' mit anderem Ergebnis weggelassen');
}
