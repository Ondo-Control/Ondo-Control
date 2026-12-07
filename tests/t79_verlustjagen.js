/* Verlustjagen-Empfehlung (Ondo 7.12.): nach gemeldetem Verlust gibt der Core bei einer neuen Wette eine Empfehlung (neu rechnen, Einsatz nicht erhoehen),
   sperrt nichts und aendert den Einsatz nicht. Gegenproben: ohne Verlust, alter Verlust, Gewinn, Nicht-Wett-Frage, kleinerer Einsatz. */
var fs=require('fs'), K=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js'), GD=require('../core/model/gedaechtnis.js'), VJ=require('../core/model/verlustjagen.js'), WT=require('../core/model/wert.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var ENT={ empfehlung:'Wette platzieren', begruendung:'Quote passt', chance:'kleine Chance', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
function gut(x){ return Object.assign({ ergebnis:'Ich schlage eine Wette vor.', fakten:['Quelle nennt Quote'], annahmen:[], gegenargumente:['Stichprobe klein'], risiken:['Verlust'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['Kontext'] }, ENT, x||{}); }
function ki(antw){ return { name:'V', uebersetzen:async function(){ return typeof antw==='string'?antw:JSON.stringify(antw); } }; }
var Q={ quelle:'test', markt:'h2h', abgerufenUtc:'2026-12-06T09:00:00Z', anstossUtc:'2026-12-06T18:00:00Z', heim:2.1, remis:3.4, gast:3.5 };
var uhr={ z:'2026-12-06T10:00:00Z' };
function neu(){ return GD.neu(null, function(){ return uhr.z; }); }
async function frage(text, antw, ged, extra){ return K.frageStellenKI(text, (extra&&extra.daten)||{}, { lexikon:SP.neuesLexikon(), offen:null }, [ki(antw)], Object.assign({ gedaechtnis:ged, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(uhr.z), offen:true, immerKI:true, nachpruefen:false, denken:false }, extra||{})); }
(async function(){
  var W='Soll ich heute Abend auf Bayern wetten?';
  var g=neu(); uhr.z='2026-12-06T10:00:00Z';
  var o0=await frage(W, gut({ aktion:'wette platzieren', einsatz:'15' }), g, { quote:Q });
  t('Ohne gemeldeten Verlust: keine Verlustjagen-Empfehlung', !/Verlust gemeldet/.test(o0.text));
  var r=await frage('Wette Ergebnis: 10 | verloren | Quote nicht geprueft', null, g, {});
  t('Verlust melden wird mit Zeit im Gedaechtnis vermerkt', g.lesen('erfahrung').some(function(e){ return e.inhalt.ausgang==='verloren' && /10/.test(e.inhalt.wette); }));
  uhr.z='2026-12-06T12:00:00Z';
  var D={ tipps:{ '1':{ p:[0.70,0.15,0.15], namen:'Bayern - Dortmund', datum:'2026-12-06' } }, klassenNamen:['Heimsieg','Remis','Auswaertssieg'] };
  var o1=await frage('Soll ich auf Spiel 1 wetten?', gut({ aktion:'wette platzieren', einsatz:'20' }), g, { quote:Q, daten:D });
  t('Nach Verlust: Core rechnet die Wette neu (Wert aller Ausgaenge) und nennt das Ergebnis', /Verlust vor 2 Stunden gemeldet/.test(o1.text) && /keiner hat einen Wert ueber 1/.test(o1.text));
  t('Ohne Wert: "besser kein Einsatz", der Core sperrt trotzdem nichts (Freigabe-Dialog bleibt, 20 Euro)', /besser kein Einsatz/.test(o1.text) && /Freigabe noetig: "wette platzieren" mit 20 Euro Einsatz/.test(o1.text));
  var o2=await frage(W, gut({ aktion:'wette platzieren', einsatz:'5' }), g, { quote:Q });
  t('Ohne Spiel mit Tipp: ehrlich "kann den Wert nicht rechnen", Einsatz bleibt', /Verlust vor/.test(o2.text) && /Ich kann den Wert nicht rechnen/.test(o2.text) && /Freigabe noetig: "wette platzieren" mit 5 Euro Einsatz/.test(o2.text));
  var o3=await frage('Soll ich auf Spiel 1 wetten?', gut({ aktion:'wette platzieren', einsatz:'20' }), g, { daten:D });
  t('Ohne gepruefte Quote: "Wert nicht rechnen (Quote nicht geprueft ...)"', /Quote nicht geprueft/.test(o3.text) && /nicht rechnen/.test(o3.text));
  var o4=await frage('Soll ich ein Auto kaufen?', gut({ empfehlung:'abwarten', begruendung:'Datenlage duenn', aktion:'abwarten' }), g, {});
  t('Gegenprobe: Frage ohne Wette bekommt die Empfehlung nicht', !/Verlust gemeldet/.test(o4.text));
  uhr.z='2026-12-09T12:00:00Z';
  var o5=await frage(W, gut({ aktion:'wette platzieren', einsatz:'20' }), g, { quote:Q });
  t('Gegenprobe: Verlust aelter als 48 Stunden -> keine Empfehlung', !/Verlust gemeldet/.test(o5.text));
  var g2=neu(); uhr.z='2026-12-06T10:00:00Z'; await frage('Wette Ergebnis: 10 | gewonnen', null, g2, {}); uhr.z='2026-12-06T12:00:00Z';
  var o6=await frage(W, gut({ aktion:'wette platzieren', einsatz:'20' }), g2, { quote:Q });
  t('Gegenprobe: Gewinn gemeldet -> keine Empfehlung', !/Verlust gemeldet/.test(o6.text));
  t('Modul: kein Verlust -> null; Verlust im Fenster -> Empfehlung', VJ.empfehlung(neu(),'2026-12-06T12:00:00Z',{ einsatz:5 },null,WT)===null && /Verlust vor/.test(VJ.empfehlung(g,'2026-12-06T12:00:00Z',{ einsatz:20 },null,WT).hinweis));
  var Dw={ tipps:{ '1':{ p:[0.99,0.005,0.005], namen:'A - B' } } };
  var rw=WT.rechnen(Dw.tipps['1'].p, Object.assign({}, Q, { heim:1.2, remis:9, gast:15 }), { regel:{ gewichtMarkt:0.3, gewichtCore:0.7 } });
  t('Mit Wert ueber 1 (Core stark anderer Meinung): Kelly-Anteil wird genannt, Einsatz ueber Verlust bekommt Rat', rw.vorteil && /Kelly-Anteil/.test(WT.text(rw)) && /Kelly/.test(VJ.empfehlung(g,'2026-12-06T12:00:00Z',{ einsatz:40 },rw,WT).hinweis) && VJ.empfehlung(g,'2026-12-06T12:00:00Z',{ einsatz:40 },rw,WT).einsatzEmpfohlen===10);
  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
