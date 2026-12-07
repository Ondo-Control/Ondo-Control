/* Weitere Fehlerarten (Ondo 7.12. 13:17): Regel missachtet, Denkschritt fehlt, Nachpruefung widerspricht, Selbsttest schlaegt an, Fehler uebersehen, Geldverlust;
   dazu: Pruefauftrag der Spiel-Lehren erscheint im Kriterienkatalog. Je Fehlerart steht die Logik, nie eine Zahl als Regel. */
var fs=require('fs'), K=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js'), GD=require('../core/model/gedaechtnis.js'), LH=require('../core/model/lehren.js'), KR=require('../core/model/kriterien.js'), FM=require('../core/model/fachmodul.js').aktiv();
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var TAG='2026-12-07T10:00:00Z';
function neu(){ return GD.neu(GD.speicherAdapter(), function(){ return TAG; }); }
var ENT={ empfehlung:'abwarten', begruendung:'Daten duenn', chance:'klein', alternativen:['nichts'], quellenlage:'eine' };
var ant=Object.assign({ ergebnis:'Ich warte ab.', fakten:['x'], annahmen:[], gegenargumente:['a'], risiken:['b'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['Kontext'] }, ENT, { aktion:'abwarten' });
function ki(a, name){ return { name:name||'V', uebersetzen:async function(){ return JSON.stringify(a); } }; }
async function frage(text, a, ged, extra, kette){ return K.frageStellenKI(text, {}, { lexikon:SP.neuesLexikon(), offen:null }, kette||[ki(a)], Object.assign({ gedaechtnis:ged, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG) }, extra||{})); }
function arten(g){ return LH.alle(g).map(function(l){ return l.schluessel; }); }
(async function(){
  // Fehlerarten stehen aus Sicht des Core, ohne Zahlen als Regel
  ['regel-missachtet','denkschritt-fehlt','nachpruefung-widerspruch','selbsttest-schlaegt-an','fehler-uebersehen','geldverlust'].forEach(function(a){
    var g=neu(); var r=LH.automatisch(g, a, 'Beispiel', 'unter'); var l=LH.alle(g)[0];
    t('Fehlerart '+a+': aus Core-Sicht (ich), automatisch, Kandidat, Unterart im Schluessel', /\b(ich|mein|mir|meine|meiner|meinen)\b/i.test(l.fehler+' '+l.lehre) && !/die KI/.test(l.fehler+l.lehre+l.verhalten) && l.status==='kandidat' && l.schluessel==='auto:'+a+':unter');
  });
  var gU=neu(); LH.automatisch(gU,'regel-missachtet','x','einsatz-ueber-grenze'); LH.automatisch(gU,'regel-missachtet','y','aktion-verboten'); LH.automatisch(gU,'regel-missachtet','z','einsatz-ueber-grenze');
  t('Unterarten zaehlen getrennt: 2 Eintraege, Beleg 2 bei gleicher Unterart', LH.alle(gU).length===2 && LH.alle(gU).filter(function(l){ return /einsatz/.test(l.schluessel); })[0].beleg.anzahl===2);
  t('Ohne Unterart bleibt der alte Schluessel', (function(){ var g=neu(); LH.automatisch(g,'zahl-fremd','x'); return LH.alle(g)[0].schluessel==='auto:zahl-fremd'; })());

  // Regel missachtet: Einsatz ueber der Grenze wird gekappt -> Core merkt es
  var g1=neu(); var wett=Object.assign({}, ant, { aktion:'wette', einsatz:'99999' });
  var o1=await frage('Soll ich heute auf Bayern wetten?', wett, g1);
  t('Einsatz ueber Grenze: Core traegt regel-missachtet (einsatz-ueber-grenze) selbst ein', arten(g1).indexOf('auto:regel-missachtet:einsatz-ueber-grenze')>=0 && /gekappt/.test(o1.text));
  var g1b=neu(); await frage('Soll ich heute auf Bayern wetten?', Object.assign({}, ant, { aktion:'wette', einsatz:'1' }), g1b);
  t('Gegenprobe: Einsatz innerhalb der Grenze -> keine Regelmissachtung', arten(g1b).filter(function(s){ return /regel-missachtet/.test(s); }).length===0);

  // Denkschritt fehlt: je fehlendem Pflichtfeld ein Eintrag
  var g2=neu(); var kaputt=Object.assign({}, ant); delete kaputt.gegenargumente; delete kaputt.quellen;
  await frage('Soll ich ein Auto kaufen?', kaputt, g2);
  var s2=arten(g2);
  t('Fehlende Schritte: gegenargumente und quellen je ein eigener Eintrag', s2.indexOf('auto:denkschritt-fehlt:gegenargumente')>=0 && s2.indexOf('auto:denkschritt-fehlt:quellen')>=0 && s2.indexOf('auto:vertrag-nicht-erfuellt')>=0);
  var g2b=neu(); await frage('Soll ich ein Auto kaufen?', ant, g2b);
  t('Gegenprobe: vollstaendige Antwort -> kein Denkschritt-Eintrag', arten(g2b).filter(function(s){ return /denkschritt/.test(s); }).length===0);

  // Nachpruefung widerspricht: zweite KI liefert andere Zahlen
  var d3={ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' },'2':{ p:[0.4,0.3,0.3], namen:'C - D' },'3':{ p:[0.4,0.3,0.3], namen:'E - F' } } }, FR3='Erzaehl mir etwas ueber dich', E3='Ich bin der Ondo Core mit 3 Tipps.', O3={ offen:true, denken:false, immerKI:true };
  var hoch=function(e){ return Object.assign({}, ant, { ergebnis:e, vertrauen:'HOCH', fakten:['Ich bin ein Rechenmodell'], vertrauen_gruende:['+ steht im Kontext','- keine'], aktion:'' }); };
  async function np(ged, e2){ return K.frageStellenKI(FR3, d3, null, [ki(hoch(E3),'N1'), ki(hoch(e2),'N2')], Object.assign({ gedaechtnis:ged, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG) }, O3)); }
  var g3=neu(); var o3=await np(g3, 'Ich bin der Ondo Core mit 2 Tipps.');
  t('Nachpruefung widerspricht: Core traegt nachpruefung-widerspruch selbst ein', /widersprechen sich/.test(o3.text) && arten(g3).indexOf('auto:nachpruefung-widerspruch')>=0);
  var g3b=neu(); var o3b=await np(g3b, E3);
  t('Gegenprobe: zweite KI bestaetigt -> kein Widerspruch eingetragen', o3b.vertrauen==='HOCH' && arten(g3b).indexOf('auto:nachpruefung-widerspruch')<0);

  // Befehle
  var g4=neu(); var b1=await frage('Wette Ergebnis: 20 | verloren | Quote nicht geprueft', null, g4, {}, []);
  t('Wette Ergebnis verloren mit Quote-Grund: Geldverlust (quote-nicht-geprueft), Core handelt nicht', arten(g4).indexOf('auto:geldverlust:quote-nicht-geprueft')>=0 && /Verlust vermerkt/.test(b1.text));
  var b2=await frage('Wette Ergebnis: 50 | verloren', null, g4, {}, []);
  t('Verlust ohne Grund: ursache-offen, Core fragt nach dem Grund statt zu raten', arten(g4).indexOf('auto:geldverlust:ursache-offen')>=0 && /Grund/.test(b2.text));
  await frage('Wette Ergebnis: 20 | verloren | Quote', null, g4, {}, []);
  t('Zweiter Verlust gleicher Ursache: Beleg zaehlt hoch, kein zweiter Eintrag, Betrag steuert nichts', LH.alle(g4).filter(function(l){ return l.schluessel==='auto:geldverlust:quote-nicht-geprueft'; }).length===1 && LH.alle(g4).filter(function(l){ return l.schluessel==='auto:geldverlust:quote-nicht-geprueft'; })[0].beleg.anzahl===2);
  var g5=neu(); var b3=await frage('Wette Ergebnis: 20 | gewonnen', null, g5, {}, []);
  t('Gegenprobe: gewonnen ist kein Fehler, nichts eingetragen', g5.lesen('lehre').length===0 && /kein Fehler/.test(b3.text));
  var b4=await frage('Wette Ergebnis: kaputt', null, g5, {}, []);
  t('Falsche Form: Hinweis, nichts gespeichert', g5.lesen('lehre').length===0 && /Schreib:/.test(b4.text));
  var g6=neu(); var b5=await frage('Fehler uebersehen: Rechenfehler in Torquote | du hast es nicht gemerkt', null, g6, {}, []);
  t('Fehler uebersehen: eigener Eintrag, Kandidat', arten(g6).some(function(s){ return /^auto:fehler-uebersehen:/.test(s); }) && /nicht selbst bemerkt/.test(b5.text));
  LH.statusSetzen(g6, 1, 'gilt');
  await frage('Fehler uebersehen: Rechenfehler in Torquote | nochmal', null, g6, {}, []);
  t('Trat er trotz "gilt" wieder auf: Rueckfall gezaehlt', LH.alle(g6)[0].rueckfaelle>=1);
  t('Pruefsumme der Gedaechtnisse bleibt sauber', g4.pruefen().ok && g6.pruefen().ok);

  // Pruefauftrag im Kriterienkatalog
  var grp=FM.gruppenMitZusatz[0], m0=FM.merkmale[grp][0];
  var pa={ merkmale:[m0,'nichtvorhanden'], kategorien:['Aufstellung'], frage:'Hilft eine eigene Gewichtung?' };
  var lagen=JSON.parse(fs.readFileSync('core/model/generated/lagen.json','utf8'));
  var k0=KR.bauen(lagen);
  var k1=KR.bauen(lagen, [{ nr:1, status:'gilt', ursachenart:'ausgang-zu-niedrig', pruefauftrag:pa }]);
  var e1=k1.kriterien.filter(function(k){ return k.gruppe===grp; })[0];
  t('Lehre mit Status gilt: Gruppe der Merkmale bekommt einen Anlass zur Wiederpruefung', e1.anlaesse && e1.anlaesse.length===1 && e1.anlaesse[0].lehre===1 && !e1.hinweise);
  var k2=KR.bauen(lagen, [{ nr:2, status:'kandidat', pruefauftrag:pa }]), e2=k2.kriterien.filter(function(k){ return k.gruppe===grp; })[0];
  t('Kandidat: nur Hinweis, noch kein Anlass', e2.hinweise && e2.hinweise.length===1 && !e2.anlaesse);
  var k3=KR.bauen(lagen, [{ nr:3, status:'verworfen', pruefauftrag:pa }]), e3=k3.kriterien.filter(function(k){ return k.gruppe===grp; })[0];
  t('Verworfen: weder Anlass noch Hinweis', !e3.anlaesse && !e3.hinweise);
  var k4=KR.bauen(lagen, [{ nr:4, status:'gilt', pruefauftrag:{ merkmale:['nichtvorhanden'], frage:'x' } }]);
  t('Gegenprobe: Merkmal gehoert zu keiner Gruppe -> kein Anlass irgendwo', k4.kriterien.every(function(k){ return !k.anlaesse && !k.hinweise; }));
  t('Ohne Lehren ist der Katalog unveraendert (Status, Anzahl)', JSON.stringify(k0.anzahl)===JSON.stringify(k1.anzahl) && KR.pruefe(k1, lagen).length===0 && KR.pruefe(k0, lagen).length===0);
  t('Kein Anlass startet etwas: Hürde und Versuchszaehler bleiben', k1.huerde===k0.huerde && k1.zaehlerVersuche===k0.zaehlerVersuche);

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})().catch(function(e){ console.error(e); process.exit(1); });
