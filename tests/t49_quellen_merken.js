/* Quellen merken und Sparmodus (Stufe 5c), 2.12.2026. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), W=require('../core/model/wissen_holen.js');
var auftrag={ schnitt:'bereich', wert:'B', klasse:0, richtung:'zu wenig', abweichung:0.08, spiele:400 };
var kiText=JSON.stringify([{ name:'KI-Spalte', quelle:'https://example.org/ki', lizenz:'CC0', kostenlos:true, historisch:true, felder:['u3'] }]);
var aufrufe={};
function frei(name,liste){ return { name:name, art:'treffer', holen:async function(){ aufrufe[name]=(aufrufe[name]||0)+1; return liste; } }; }
function ki(name){ return { name:name, art:'ki', holen:async function(){ aufrufe[name]=(aufrufe[name]||0)+1; return kiText; } }; }
var gut=[{ title:'Datensatz A', link:'https://zenodo.org/records/1', lizenz:'cc-zero', snippet:'' }];
var nurLit=[{ title:'Aufsatz', link:'https://openalex.org/W1', lizenz:'', nurLiteratur:true }];
(async function(){
u.block('Quellen-Gedaechtnis');
var h={ genanntVon:['zenodo','ki-a'] }, g1=W.merkeQuellen({}, h, true), g2=W.merkeQuellen(g1, { genanntVon:['zenodo'] }, false);
u.pruef('Treffer zaehlt fuer alle Nenner: zenodo 1/1, ki-a 1/1', g1.zenodo.versuche===1 && g1.zenodo.erfolge===1 && g1['ki-a'].erfolge===1);
u.pruef('Gegenprobe: Fehlschlag erhoeht nur die Versuche (zenodo 2 Versuche, 1 Erfolg), Eingabe unveraendert', g2.zenodo.versuche===2 && g2.zenodo.erfolge===1 && g1.zenodo.versuche===1);
var bs=[frei('a',[]),frei('b',[]),frei('c',[])], gm={ a:{ versuche:30, erfolge:0 }, b:{ versuche:30, erfolge:30 }, c:{ versuche:30, erfolge:3 } };
var zuerst={ a:0,b:0,c:0 }; for(var s=1;s<=40;s++) zuerst[W.ordneBeschaffer(bs,gm,s,false)[0].name]++;
u.pruef('Quelle mit 30/30 steht fast immer vorn (gemessen '+zuerst.b+' von 40)', zuerst.b>=36);
u.pruef('Gegenprobe: Quelle mit 0/30 steht nie vorn (gemessen '+zuerst.a+')', zuerst.a===0);
u.pruef('Gegenprobe: ohne Erfahrung bleibt es ein faires Los (jede Quelle mindestens 5 von 40 vorn)', (function(){ var z={ a:0,b:0,c:0 }; for(var s=1;s<=40;s++) z[W.ordneBeschaffer(bs,{},s,false)[0].name]++; return z.a>=5&&z.b>=5&&z.c>=5; })());
u.pruef('Gleicher Startwert: gleiche Reihenfolge', JSON.stringify(W.ordneBeschaffer(bs,gm,7,false).map(function(x){ return x.name; }))===JSON.stringify(W.ordneBeschaffer(bs,gm,7,false).map(function(x){ return x.name; })));

u.block('Sparmodus: KI nur als letzte Option');
aufrufe={};
var r1=await W.beschaffen([auftrag],[ki('ki-a'),frei('zenodo',gut)],{},{ sparmodus:true });
u.pruef('Freie Quelle liefert Brauchbares: KI wird NICHT gefragt (0 Aufrufe), Auslassung gemeldet', !aufrufe['ki-a'] && aufrufe.zenodo===1 && r1.uebersprungen.length===1 && r1.hinweise.length===1);
aufrufe={};
var r2=await W.beschaffen([auftrag],[ki('ki-a'),frei('openalex',nurLit)],{},{ sparmodus:true });
u.pruef('Gegenprobe: freie Quelle liefert nur Literatur: KI wird gefragt', aufrufe['ki-a']===1 && r2.uebersprungen.length===0 && r2.hinweise.some(function(x){ return x.genanntVon.indexOf('ki-a')>=0; }));
aufrufe={};
var r3=await W.beschaffen([auftrag],[ki('ki-a'),frei('zenodo',[])],{},{ sparmodus:true });
u.pruef('Gegenprobe: freie Quelle liefert nichts: KI wird gefragt', aufrufe['ki-a']===1);
aufrufe={};
var r4=await W.beschaffen([auftrag],[ki('ki-a'),frei('zenodo',gut)],{},{});
u.pruef('Gegenprobe: ohne Sparmodus bleibt alles wie vorher (beide gefragt)', aufrufe['ki-a']===1 && aufrufe.zenodo===1 && r4.uebersprungen.length===0);
aufrufe={};
var r5=await W.beschaffen([auftrag,auftrag],[ki('ki-a'),{ name:'zenodo', art:'treffer', holen:async function(t,a){ aufrufe.zenodo=(aufrufe.zenodo||0)+1; return aufrufe.zenodo===1?gut:[]; } }],{},{ sparmodus:true });
u.pruef('Zwei Auftraege: Auftrag 1 von freier Quelle gedeckt (KI uebersprungen), Auftrag 2 nicht (KI gefragt)', aufrufe['ki-a']===1 && r5.uebersprungen.length===1 && r5.uebersprungen[0].auftrag===0);
aufrufe={};
var kaputt={ name:'zenodo', art:'treffer', holen:async function(){ throw new Error('HTTP 503'); } };
var r6=await W.beschaffen([auftrag],[ki('ki-a'),kaputt],{},{ sparmodus:true });
u.pruef('Gegenprobe: freie Quelle faellt aus: KI wird gefragt, Ausfall gemeldet', aufrufe['ki-a']===1 && r6.fehler.length===1);
u.pruef('Im Protokoll steht nur, was wirklich gefragt wurde (r1: 1 Anfrage)', r1.protokoll.eintraege.filter(function(e){ return e.art==='registriert'; }).length===1);
process.exit(u.bilanz()?1:0);
})();
