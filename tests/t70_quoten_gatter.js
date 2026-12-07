/* Quoten-Hinweis (Ondo 7.12.: nichts sperren): ohne geprueftes Quote bleiben Einsatz und Aktion, der Core sagt ehrlich, dass er den Wert nicht pruefen kann.
   Gegenproben: gueltige Quote laesst die Position durch, normale Fragen bleiben unberuehrt. */
var fs=require('fs'), K=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js'), GD=require('../core/model/gedaechtnis.js'), QU=require('../core/model/quoten.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var ENT={ empfehlung:'Wette platzieren', begruendung:'Quote passt', chance:'kleine Chance', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
function gut(x){ return Object.assign({ ergebnis:'Ich schlage eine Wette vor.', fakten:['Quelle nennt Quote'], annahmen:[], gegenargumente:['Stichprobe klein'], risiken:['Verlust'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['Kontext'] }, ENT, x||{}); }
function ki(name, antw){ var n={ c:0 }; return { name:name, uebersetzen:async function(){ var r=antw[Math.min(n.c, antw.length-1)]; n.c++; return typeof r==='string'?r:JSON.stringify(r); } }; }
var Q={ quelle:'test', markt:'h2h', abgerufenUtc:'2026-12-06T09:00:00Z', anstossUtc:'2026-12-06T18:00:00Z', heim:2.1, remis:3.4, gast:3.5 };
var TAG='2026-12-06T10:00:00Z';
async function frage(text, kette, extra){ return K.frageStellenKI(text, {}, { lexikon:SP.neuesLexikon(), offen:null }, kette, Object.assign({ gedaechtnis:GD.neu(null, function(){ return TAG; }), regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG), offen:true, immerKI:true, nachpruefen:false, denken:false }, extra||{})); }
(async function(){
  t('quoteGeprueft: leere/fehlerhafte Quoten fallen durch', !QU.quoteGeprueft(undefined).ok && !QU.quoteGeprueft({}).ok && QU.quoteGeprueft(Object.assign({}, Q, { abgerufenUtc:'2026-12-06T19:00:00Z' })).grund==='Quote nicht vor Anstoss abgerufen');
  var o=await frage('Soll ich heute Abend auf Bayern wetten?', [ki('V',[gut({ aktion:'wette platzieren', einsatz:'15' })])]);
  t('Ohne Quote: Freigabe-Dialog mit Einsatz bleibt, dazu der Hinweis "Quote nicht geprueft"', /Freigabe noetig: "wette platzieren" mit 15 Euro Einsatz/.test(o.text) && /Quote nicht geprueft/.test(o.text));
  var o2=await frage('Soll ich heute Abend auf Bayern wetten?', [ki('V',[gut({ aktion:'wette platzieren', einsatz:'15' })])], { quote:Object.assign({}, Q, { quelle:'' }) });
  t('Quote ohne Quelle: Hinweis nennt den Grund, nichts gesperrt', /Quelle fehlt/.test(o2.text) && /Freigabe noetig/.test(o2.text));
  var o3=await frage('Soll ich heute Abend auf Bayern wetten?', [ki('V',[gut({ aktion:'wette platzieren', einsatz:'15' })])], { quote:Q });
  t('Gegenprobe: gueltige Quote -> Freigabe-Dialog wie bisher, kein Hinweis', /Freigabe noetig: "wette platzieren" mit 15 Euro Einsatz/.test(o3.text) && !/Quote nicht geprueft/.test(o3.text));
  var o4=await frage('Soll ich heute Abend auf Bayern wetten?', [ki('V',[gut({ aktion:'tipp abgeben' })])]);
  t('Auch eine Wett-Aktion ohne Einsatz bekommt ohne Quote den Hinweis', /Quote nicht geprueft/.test(o4.text));
  var o5=await frage('Soll ich ein Auto kaufen?', [ki('V',[gut({ empfehlung:'abwarten', begruendung:'Datenlage duenn', aktion:'abwarten' })])]);
  t('Gegenprobe: Empfehlung ohne Wette (Auto) bekommt keinen Quoten-Hinweis', !/Quote nicht geprueft/.test(o5.text));
  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
