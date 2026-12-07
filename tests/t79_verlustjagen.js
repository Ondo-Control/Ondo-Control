/* Verlustjagen-Empfehlung (Ondo 7.12.): nach gemeldetem Verlust gibt der Core bei einer neuen Wette eine Empfehlung (neu rechnen, Einsatz nicht erhoehen),
   sperrt nichts und aendert den Einsatz nicht. Gegenproben: ohne Verlust, alter Verlust, Gewinn, Nicht-Wett-Frage, kleinerer Einsatz. */
var fs=require('fs'), K=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js'), GD=require('../core/model/gedaechtnis.js'), VJ=require('../core/model/verlustjagen.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var ENT={ empfehlung:'Wette platzieren', begruendung:'Quote passt', chance:'kleine Chance', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
function gut(x){ return Object.assign({ ergebnis:'Ich schlage eine Wette vor.', fakten:['Quelle nennt Quote'], annahmen:[], gegenargumente:['Stichprobe klein'], risiken:['Verlust'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['Kontext'] }, ENT, x||{}); }
function ki(antw){ return { name:'V', uebersetzen:async function(){ return typeof antw==='string'?antw:JSON.stringify(antw); } }; }
var Q={ quelle:'test', markt:'h2h', abgerufenUtc:'2026-12-06T09:00:00Z', anstossUtc:'2026-12-06T18:00:00Z', heim:2.1, remis:3.4, gast:3.5 };
var uhr={ z:'2026-12-06T10:00:00Z' };
function neu(){ return GD.neu(null, function(){ return uhr.z; }); }
async function frage(text, antw, ged, extra){ return K.frageStellenKI(text, {}, { lexikon:SP.neuesLexikon(), offen:null }, [ki(antw)], Object.assign({ gedaechtnis:ged, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(uhr.z), offen:true, immerKI:true, nachpruefen:false, denken:false }, extra||{})); }
(async function(){
  var W='Soll ich heute Abend auf Bayern wetten?';
  var g=neu(); uhr.z='2026-12-06T10:00:00Z';
  var o0=await frage(W, gut({ aktion:'wette platzieren', einsatz:'15' }), g, { quote:Q });
  t('Ohne gemeldeten Verlust: keine Verlustjagen-Empfehlung', !/Verlust gemeldet/.test(o0.text));
  var r=await frage('Wette Ergebnis: 10 | verloren | Quote nicht geprueft', null, g, {});
  t('Verlust melden wird mit Zeit im Gedaechtnis vermerkt', g.lesen('erfahrung').some(function(e){ return e.inhalt.ausgang==='verloren' && /10/.test(e.inhalt.wette); }));
  uhr.z='2026-12-06T12:00:00Z';
  var o1=await frage(W, gut({ aktion:'wette platzieren', einsatz:'20' }), g, { quote:Q });
  t('Nach Verlust und hoeherem Einsatz: Rat, nicht zu erhoehen, hoechstens 10', /Verlust gemeldet/.test(o1.text) && /nicht auf 20 erhoehen/.test(o1.text) && /hoechstens 10/.test(o1.text));
  t('Der Core sperrt nichts: Freigabe-Dialog mit 20 Euro bleibt', /Freigabe noetig: "wette platzieren" mit 20 Euro Einsatz/.test(o1.text));
  var o2=await frage(W, gut({ aktion:'wette platzieren', einsatz:'5' }), g, { quote:Q });
  t('Kleinerer Einsatz: Rat, Einsatz nicht wegen Verlust zu erhoehen, ohne "hoechstens"', /Verlust gemeldet/.test(o2.text) && !/hoechstens/.test(o2.text));
  var o3=await frage(W, gut({ aktion:'wette platzieren', einsatz:'20' }), g, {});
  t('Ohne gepruefte Quote sagt die Empfehlung "Vorteil offen"', /Vorteil offen/.test(o3.text));
  var o4=await frage('Soll ich ein Auto kaufen?', gut({ empfehlung:'abwarten', begruendung:'Datenlage duenn', aktion:'abwarten' }), g, {});
  t('Gegenprobe: Frage ohne Wette bekommt die Empfehlung nicht', !/Verlust gemeldet/.test(o4.text));
  uhr.z='2026-12-09T12:00:00Z';
  var o5=await frage(W, gut({ aktion:'wette platzieren', einsatz:'20' }), g, { quote:Q });
  t('Gegenprobe: Verlust aelter als 48 Stunden -> keine Empfehlung', !/Verlust gemeldet/.test(o5.text));
  var g2=neu(); uhr.z='2026-12-06T10:00:00Z'; await frage('Wette Ergebnis: 10 | gewonnen', null, g2, {}); uhr.z='2026-12-06T12:00:00Z';
  var o6=await frage(W, gut({ aktion:'wette platzieren', einsatz:'20' }), g2, { quote:Q });
  t('Gegenprobe: Gewinn gemeldet -> keine Empfehlung', !/Verlust gemeldet/.test(o6.text));
  t('Modul: kein Verlust -> null; Verlust im Fenster -> Empfehlung ohne Einsatzaenderung', VJ.empfehlung(neu(),'2026-12-06T12:00:00Z',{ einsatz:5 })===null && VJ.empfehlung(g,'2026-12-06T12:00:00Z',{ einsatz:20 }).einsatzEmpfohlen===10);
  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
