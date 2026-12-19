/* Pruefbefund 19.12.2026 (lauf.js): Die Wahl des Grundmodells ist Teil des Gesamtkonzepts des Pruefbuchs.
   Echte Daten: lauf() waehlt unter den Kandidaten aus kandidaten.json; die Wahl traegt Fingerabdruck, Spielmenge und den Nachweis, dass kein
   versiegeltes Spiel benutzt wurde; im Pruefbuch steht sie unter auswahlen (kein Alpha, keine Versuchsnummer). Gegenproben in der Selbstpruefung. */
var fs=require('fs'), path=require('path'), u=require('./umgebung.js');
var R=path.join(__dirname,'..'), L=require('../core/model/lauf.js'), PB=require('../core/model/pruefbuch.js'), SP=require('../core/model/selbstpruefung.js'), RG=require('../core/regeln.js');
var lies=function(f){ return JSON.parse(fs.readFileSync(path.join(R,f),'utf8')); };
var kand=lies('core/model/kandidaten.json'); kand.ideen=lies('core/model/ideen.json').ideen;
var e=L.lauf(L.bestandLaden(path.join(R,'core/data/generated'), lies('core/data/aliases.json')), kand, RG.lesen(fs.readFileSync(path.join(R,'core/REGELN.md'),'utf8')).werte);
var wp=e.bericht.wahl.pruefbuch, vers=lies('core/model/versiegelt.json');

u.block('Wahl auf echten Daten');
u.pruef('Wahl verzeichnet: '+wp.gewaehlt+' aus '+wp.kandidaten.length+' Kandidaten, '+wp.spiele+' Pruefspiele bis '+wp.letzte, wp && wp.art==='grundmodell' && wp.spiele>1000 && /^grundmodell\|[0-9a-f]{8}$/.test(wp.fingerabdruck));
u.pruef('keine versiegelten Spiele in der Wahl (letztes Spiel vor dem Stichtag '+vers.stichtag+')', wp.versiegeltBenutzt===false && wp.letzte<vers.stichtag && wp.stichtag===vers.stichtag);
u.pruef('modell.json rechnet mit der Wahl', e.modell.kandidat===wp.gewaehlt);
u.pruef('Gesamtkonzept nennt die Auswahl grundmodell (kein Alpha, keine Versuchsnummer)', PB.KONZEPT.auswahlen.some(function(a){ return a.art==='grundmodell' && /kein Alpha/.test(a.regel); }));

u.block('Pruefbuch und Selbstpruefung');
var buch=PB.leer(); PB.auswahlEintragen(buch, wp, '2026-12-19'); PB.auswahlEintragen(buch, wp, '2026-12-20');
u.pruef('Eintrag unter auswahlen, gleiche Wahl nur einmal, Budget unberuehrt', buch.auswahlen.length===1 && buch.auswahlen[0].zuletzt==='2026-12-20' && buch.versuche.length===0 && PB.verbraucht(buch)===0);
function grund(d){ return SP.pruefen(d).filter(function(x){ return /^Grundmodell/.test(x.frage); }); }
var d0={ bericht:e.bericht, modell:e.modell, kandidaten:kand, pruefbuch:buch }, r0=grund(d0);
u.pruef('Selbstpruefung: alle vier Pruefungen zum Grundmodell ok', r0.length===4 && r0.every(function(x){ return x.ok; }));
var bS=JSON.parse(JSON.stringify(e.bericht)); bS.wahl.pruefbuch.versiegeltBenutzt=true;
u.pruef('Gegenprobe: versiegelte Spiele benutzt -> FEHL', grund(Object.assign({}, d0, { bericht:bS })).some(function(x){ return !x.ok && /versiegelte/.test(x.frage); }));
u.pruef('Gegenprobe: Wahl fehlt im Pruefbuch -> FEHL', grund(Object.assign({}, d0, { pruefbuch:PB.leer() })).some(function(x){ return !x.ok && /im Pruefbuch/.test(x.frage); }));
var kX=JSON.parse(JSON.stringify(kand)); kX.kandidaten=kX.kandidaten.slice(1);
u.pruef('Gegenprobe: Kandidatenliste nachtraeglich geaendert -> FEHL', grund(Object.assign({}, d0, { kandidaten:kX })).some(function(x){ return !x.ok && /vorab festgelegten/.test(x.frage); }));
var bO=JSON.parse(JSON.stringify(e.bericht)); delete bO.wahl.pruefbuch;
u.pruef('Gegenprobe: Bericht ohne Angaben zur Wahl -> FEHL', grund(Object.assign({}, d0, { bericht:bO })).some(function(x){ return !x.ok; }));
process.exit(u.bilanz()?1:0);
