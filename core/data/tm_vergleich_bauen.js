/* ONDO CORE - Vergleichsliste Transfermarkt (CC0) fuer den Messlauf: je Core-Mannschaft { Kurzschluessel des Namens: Marktwert }, ohne Klarnamen (29.12.2026).
   Vereins-Zuordnung wie aufstellung_bauen.js (gemeinsame Spiele). Aufruf: node core/data/tm_vergleich_bauen.js <tm_vergleich.json> <kw_core.json> */
var fs=require('fs'), path=require('path'), crypto=require('crypto');
function teile(n){ return String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[øØ]/g,'o').replace(/[łŁ]/g,'l').replace(/[đĐ]/g,'d').replace(/[æÆ]/g,'ae').replace(/ı/g,'i').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); }
function kurz(n){ return crypto.createHash('sha256').update(teile(n).sort().join(' ')).digest('hex').slice(0,12); }
module.exports={ teile:teile, kurz:kurz };
if(require.main===module){
  var lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }, G=path.join(__dirname,'generated'), AB=require('./aufstellung_bauen.js'), b=require('../model/lauf.js').bestandLaden(G, lies(path.join(__dirname,'aliases.json'))), alle=[], tm=lies(process.argv[2]), st={}, o={}, n=0;
  Object.keys(b.jeLand).forEach(function(l){ b.jeLand[l].forEach(function(r){ if(r.datum>='2025-07-01' && r.datum<'2026-08-01') alle.push(r); }); });
  AB.paare(alle, lies(process.argv[3]).filter(function(t){ return t.date>='2025-07-01'; })).forEach(function(q){ if(q.tm.th!==q.spiel.th || q.tm.tg!==q.spiel.tg) return; [[q.tm.homeId,q.spiel.heimKey],[q.tm.awayId,q.spiel.gastKey]].forEach(function(z){ var k=q.spiel.liga.split('.')[0]+'|'+z[1]; (st[z[0]]=st[z[0]]||{})[k]=(st[z[0]][k]||0)+1; }); });
  Object.keys(tm.vereine).sort().forEach(function(c){ var w=st[c]; if(!w) return; var k=Object.keys(w).sort(function(x,y){ return w[y]-w[x]; })[0], s={}, dop={}; tm.vereine[c].forEach(function(p){ var h=kurz(p[0]); if(s[h]) dop[h]=1; s[h]=p[1]; }); Object.keys(dop).forEach(function(h){ delete s[h]; }); o[k]=s; n+=Object.keys(s).length; });
  fs.writeFileSync(path.join(G,'tm_vergleich.json'), JSON.stringify({ schema:1, quelle:'Transfermarkt-Datensatz (dcaribou/transfermarkt-datasets, CC0)', stand:tm.stand, hinweis:'Nur zum Abgleich mit Bzzoiro im Messlauf. Schluessel = Kurzschluessel des Namens, Wert = letzter Marktwert in Euro.', mannschaften:o })+'\n');
  console.log('Vergleichsliste: '+Object.keys(o).length+' Mannschaften, '+n+' Spieler, Stand '+tm.stand);
}
