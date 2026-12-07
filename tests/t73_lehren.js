/* Lehren (Ondo 7.12.): Eintragstyp "lehre", Kalibrierung in Baendern, Pruefung an neuen Spielen, Core wendet gueltige Lehren selbst an, Rueckfaelle werden gemeldet. */
var fs=require('fs'), K=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js'), GD=require('../core/model/gedaechtnis.js'), LH=require('../core/model/lehren.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function wirft(f){ try{ f(); return null; }catch(e){ return e.message; } }
var TAG='2026-12-07T10:00:00Z';
var F={ fehler:'Quoten-Sperre gebaut', ursache:'aus dem Dokument statt aus Ondos Vorgabe gearbeitet', lehre:'Core weist hin, sperrt nicht', verhalten:'Bei Wettempfehlung nur Hinweis, nichts sperren', wenn:'wette; wetten; tipp', schluessel:'eigene sperre' };
// Typ und Pflichtfelder
var g=GD.neu(GD.speicherAdapter(), function(){ return TAG; });
t('Typ lehre erlaubt', GD.TYPEN.indexOf('lehre')>=0);
t('Pflichtfeld fehlt -> nichts gespeichert', /Feld fehlt/.test(wirft(function(){ LH.eintragen(g, Object.assign({}, F, { ursache:'' })); })||'') && g.lesen('lehre').length===0);
var e=LH.eintragen(g, F);
t('Neue Lehre ist Kandidat, Beleg 1', LH.alle(g)[0].status==='kandidat' && LH.alle(g)[0].beleg.anzahl===1 && e.id===1);
t('Kandidat wird nicht angewendet', LH.passende(g,'Soll ich auf Bayern wetten?').length===0);
LH.statusSetzen(g, e.id, 'gilt');
t('Status gilt -> passende Lehre per Stichwort', LH.passende(g,'Soll ich auf Bayern WETTEN?').length===1 && LH.passende(g,'Wie wird das Wetter?').length===0);
t('Pruefsumme bleibt sauber', g.pruefen().ok);
// Rueckfall und Beleg
var r1=LH.fehlerMelden(g, F);
t('Gleicher Fehler trotz "gilt" = Rueckfall, Beleg 2', r1.rueckfall===true && /Rueckfall/.test(r1.hinweis) && LH.alle(g)[0].beleg.anzahl===2 && LH.alle(g)[0].rueckfaelle===1 && LH.alle(g)[0].status==='gilt');
var r2=LH.fehlerMelden(g, Object.assign({}, F, { schluessel:'anderer fehler' }));
t('Anderer Fehler -> neuer Kandidat', r2.neu===true && LH.alle(g).length===2);
LH.statusSetzen(g, 2, 'verworfen');
var r3=LH.fehlerMelden(g, Object.assign({}, F, { schluessel:'anderer fehler' }));
t('Rueckfall nur bei Status gilt (verworfen: kein Rueckfall)', r3.rueckfall===false);
// Spiele-Quelle: nur sichere Spiele, nur nach Pruefung
t('Keine sicher bewertete Grundlage -> keine Lehre', /Keine sicher/.test(wirft(function(){ LH.ausSpielen(g, F, [{ geparkt:true },{ refEinigkeit:'2 von 3' }]); })||''));
var s=LH.ausSpielen(g, Object.assign({}, F, { schluessel:'laenderspielpause', wenn:'laenderspielpause' }), [{},{},{ geparkt:true }]);
t('Lehre aus Spielen zaehlt nur die sicheren (2 von 3)', LH.alle(g).filter(function(x){ return x.nr===s.id; })[0].beleg.anzahl===2 && LH.alle(g).filter(function(x){ return x.nr===s.id; })[0].quelle==='spiele');
t('Lehre aus Spielen kann ohne Pruefung nicht auf "gilt"', /erst nach bestandener Pruefung|wirkt erst/.test(wirft(function(){ LH.statusSetzen(g, s.id, 'gilt'); })||''));
function ev(n, mit, ohne, extra){ var a=[]; for(var i=0;i<n;i++) a.push(Object.assign({ lage:true, sicher:true, fehlerMit:mit+(i%3)*0.01, fehlerOhne:ohne+(i%3)*0.01 }, extra||{})); return a; }
var zu=LH.pruefenAnNeuen(g, s.id, ev(10, 0.20, 0.25));
t('Zu wenige Spiele -> offen, bleibt Kandidat', zu.urteil==='offen' && LH.alle(g).filter(function(x){ return x.nr===s.id; })[0].status==='kandidat' && /erst 10 von 20/.test(zu.hinweis));
var unsicher=LH.pruefenAnNeuen(g, s.id, ev(40, 0.20, 0.25, { sicher:false }));
t('Unsicher bewertete Spiele zaehlen nicht', unsicher.n===0 && unsicher.urteil==='offen');
var ohneLage=LH.pruefenAnNeuen(g, s.id, ev(40, 0.20, 0.25, { lage:false }));
t('Spiele ohne die Lage zaehlen nicht', ohneLage.n===0);
var gut=LH.pruefenAnNeuen(g, s.id, ev(40, 0.20, 0.25));
t('Genug Spiele, klar besser -> gilt', gut.urteil==='gilt' && LH.alle(g).filter(function(x){ return x.nr===s.id; })[0].status==='gilt' && LH.alle(g).filter(function(x){ return x.nr===s.id; })[0].beleg.geprueft===40);
var schlecht=LH.pruefenAnNeuen(g, s.id, ev(40, 0.26, 0.25));
t('Messlatte nicht gehalten (schlechter) -> verworfen', schlecht.urteil==='verworfen' && LH.alle(g).filter(function(x){ return x.nr===s.id; })[0].status==='verworfen');
var gleich=LH.bewerten(ev(40, 0.25, 0.25));
t('Kein Unterschied -> nicht "gilt"', gleich.urteil!=='gilt');
var zufall=[]; for(var i=0;i<30;i++) zufall.push({ lage:true, sicher:true, fehlerMit:0.25+(i%2?0.2:-0.19), fehlerOhne:0.25 });
t('Zufallsschwankung reicht nicht (z unter Schwelle)', LH.bewerten(zufall).urteil!=='gilt');
t('Core-Lehren werden nicht an Spielen geprueft', /Nur Lehren aus Spielen/.test(wirft(function(){ LH.pruefenAnNeuen(g, 1, ev(40,0.2,0.25)); })||''));
// Kalibrierung
var ag=[]; for(var j=0;j<10;j++) ag.push({ p:75, eingetroffen:j<6 }); ag.push({ p:75, eingetroffen:true, geparkt:true });
var kal=LH.kalibrierung(ag);
t('Kalibrierung: Band 70-79, behauptet 75, echt 60, Abweichung 15, geparkte ausgeschlossen', kal.n===10 && kal.ausgeschlossen===1 && Math.abs(kal.baender[3].behauptet-75)<1e-9 && Math.abs(kal.baender[3].echt-60)<1e-9 && Math.abs(kal.abweichung-15)<1e-9);
t('Brier: 6x(0.25)^2 + 4x(0.75)^2 / 10', Math.abs(kal.brier-(6*0.0625+4*0.5625)/10)<1e-9);
// Core wendet gueltige Lehren an
var ENT={ empfehlung:'abwarten', begruendung:'Daten duenn', chance:'klein', alternativen:['nichts'], quellenlage:'eine' };
var ant=Object.assign({ ergebnis:'Ich warte ab.', fakten:['x'], annahmen:[], gegenargumente:['a'], risiken:['b'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['Kontext'] }, ENT, { aktion:'abwarten' });
function ki(){ var c=0; return { name:'V', uebersetzen:async function(){ c++; return JSON.stringify(ant); } }; }
async function frage(text, ged){ return K.frageStellenKI(text, {}, { lexikon:SP.neuesLexikon(), offen:null }, [ki()], { gedaechtnis:ged, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG) }); }
(async function(){
  var o=await frage('Soll ich heute auf Bayern wetten?', g);
  t('Core nennt die angewendete Lehre in der Antwort', /Lehre Nr\. 1 angewendet/.test(o.text));
  var o2=await frage('Soll ich ein Auto kaufen?', g);
  t('Gegenprobe: ohne passendes Stichwort keine Lehre', !/Lehre Nr\. 1 angewendet/.test(o2.text));
  LH.statusSetzen(g, 1, 'kandidat');
  var o3=await frage('Soll ich heute auf Bayern wetten?', g);
  t('Gegenprobe: Kandidat wird nicht angewendet', !/angewendet/.test(o3.text));
  // Befehl
  var g2=GD.neu(GD.speicherAdapter(), function(){ return TAG; });
  var b=await K.frageStellenKI('Merke Lehre: Fehler A | Ursache B | Lehre C | Verhalten D | wette', {}, { lexikon:SP.neuesLexikon(), offen:null }, [], { gedaechtnis:g2, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG) });
  t('Befehl "Merke Lehre" legt Kandidat an', g2.lesen('lehre').length===1 && /Kandidat/.test(b.text));
  var b2=await K.frageStellenKI('Merke Lehre: nur ein Teil', {}, { lexikon:SP.neuesLexikon(), offen:null }, [], { gedaechtnis:g2, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG) });
  t('Unvollstaendiger Befehl speichert nichts', g2.lesen('lehre').length===1 && /vier Teile/.test(b2.text));
  // Automatisches Merken (Ondo 7.12.: der Core merkt eigene Fehler selbst)
  var g3=GD.neu(GD.speicherAdapter(), function(){ return TAG; });
  var bad1=Object.assign({}, ant, { risiken:['Verlust von 77777 Euro'] });
  function ki2(a){ return { name:'V', uebersetzen:async function(){ return JSON.stringify(a); } }; }
  async function frage3(text, a, ged, extra){ return K.frageStellenKI(text, {}, { lexikon:SP.neuesLexikon(), offen:null }, [ki2(a)], Object.assign({ gedaechtnis:ged, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG) }, extra||{})); }
  await frage3('Soll ich ein Auto kaufen?', bad1, g3);
  var l1=LH.alle(g3);
  t('Fremde Zahl: der Core traegt den Fehler selbst ein (Kandidat, automatisch)', l1.length>=1 && l1.some(function(x){ return x.schluessel==='auto:zahl-fremd' && x.status==='kandidat'; }) && g3.lesen('lehre')[0].inhalt.automatisch===true);
  var n1=l1.filter(function(x){ return x.schluessel==='auto:zahl-fremd'; })[0].beleg.anzahl;
  await frage3('Soll ich ein Auto kaufen?', bad1, g3);
  var l2=LH.alle(g3).filter(function(x){ return x.schluessel==='auto:zahl-fremd'; });
  t('Gleicher Fehler nochmal: kein zweiter Eintrag, Beleg zaehlt hoch', l2.length===1 && l2[0].beleg.anzahl>n1);
  t('Pruefsumme des Gedaechtnisses bleibt sauber', g3.pruefen().ok);
  LH.statusSetzen(g3, l2[0].nr, 'gilt');
  var o4=await frage3('Soll ich ein Auto kaufen?', bad1, g3);
  t('Trat der Fehler trotz "gilt" wieder auf: Rueckfall wird gemeldet', LH.alle(g3).filter(function(x){ return x.schluessel==='auto:zahl-fremd'; })[0].rueckfaelle>=1);
  var g4=GD.neu(GD.speicherAdapter(), function(){ return TAG; });
  await frage3('Soll ich ein Auto kaufen?', ant, g4);
  t('Gegenprobe: fehlerfreie Antwort -> nichts eingetragen', g4.lesen('lehre').length===0);
  var g5=GD.neu(GD.speicherAdapter(), function(){ return TAG; });
  await frage3('Soll ich ein Auto kaufen?', bad1, g5, { fehlerMerken:false });
  t('Abschaltbar: ohne fehlerMerken nichts eingetragen', g5.lesen('lehre').length===0);
  var g6=GD.neu(GD.speicherAdapter(), function(){ return TAG; });
  var o6=await frage3('Soll ich heute auf Bayern wetten?', Object.assign({}, ant, { aktion:'wette platzieren', einsatz:'15' }), g6);
  t('Wett-Empfehlung ohne Quote: Fehlerart quote-fehlt wird vermerkt', g6.lesen('lehre').some(function(e){ return e.inhalt.schluessel==='auto:quote-fehlt'; }));
  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
