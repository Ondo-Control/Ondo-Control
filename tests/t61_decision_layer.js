/* Decision Layer (Architektur Abschnitt 7): jede Empfehlung hat Pflichtfelder; der Core erkennt Empfehlungen selbst (Frage und Antwort), die KI nicht.
   Gegenproben: Empfehlung ohne Felder darf nie angezeigt werden, auch nicht ueber den freien Rueckfall; normale Fragen bleiben unberuehrt. */
var AB=require('../core/model/askbrain.js'), K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function gut(x){ return Object.assign({ ergebnis:'Berlin hat rund 3,8 Millionen Einwohner.', fakten:['Quelle nennt 3,8 Millionen'], annahmen:[], gegenargumente:['Zahl kann veraltet sein'], risiken:['Veraltetes Wissen'],
  vertrauen:'MITTEL', vertrauen_gruende:['+ steht im Kontext','- nur eine Quelle'], quellen:['Kontext'] }, x||{}); }
var ENT={ empfehlung:'abwarten', begruendung:'Datenlage duenn', chance:'kleine Quote', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
function ki(name, antworten){ var n={ c:0, auftraege:[] }; return { name:name, n:n, uebersetzen:async function(a){ n.auftraege.push(a); var r=antworten[Math.min(n.c, antworten.length-1)]; n.c++; if(r instanceof Error) throw r; return typeof r==='string'?r:JSON.stringify(r); } }; }
var daten={ spiele:[], teams:[] };

(async function(){
  /* ---- Erkennung durch den Core ---- */
  ['Soll ich auf Bayern wetten?','Sollte ich mein Geld anlegen','Was empfiehlst du mir?','Lohnt es sich, jetzt zu kaufen','Should I buy now?','Do you recommend this bet?','Dois-je vendre ?','Was rätst du mir'].forEach(function(f){
    t('Frage erkannt als Bitte um Rat: '+f, AB.empfehlungFrage(f)); });
  ['Wie viele Einwohner hat Berlin?','Was ist 2+3?','Wer wird Weltmeister','Erzaehl mir etwas ueber dich','Der Arzt empfahl den Bericht'].forEach(function(f){
    t('Normale Frage bleibt normal: '+f, !AB.empfehlungFrage(f)); });
  t('Antwort mit Aktion = Empfehlung', AB.empfehlungAntwort({ ergebnis:'x', aktion:'Wette setzen' }));
  t('Antwort mit Einsatz = Empfehlung', AB.empfehlungAntwort({ ergebnis:'x', einsatz:'5' }));
  t('Antwort "Du solltest ..." = Empfehlung, auch ohne Aktion', AB.empfehlungAntwort({ ergebnis:'Du solltest abwarten.' }));
  t('"Aktion: keine" und Einsatz 0 sind keine Empfehlung (kein falscher Alarm)', !AB.empfehlungAntwort(gut({ aktion:'keine', einsatz:0 })) && !AB.empfehlungAntwort(gut({ aktion:'Keine.', einsatz:'0' })) && AB.empfehlungAntwort(gut({ aktion:'Wette setzen' })));
  t('Reine Auskunft ist keine Empfehlung', !AB.empfehlungAntwort(gut()) && !AB.empfehlungAntwort(null));

  /* ---- Pflichtfeld Risiko ---- */
  var pr=AB.pruefenAntwort(gut(Object.assign({}, ENT, { risiken:[] })), { art:'entscheidung' });
  t('Entscheidung ohne Risiko wird nicht angenommen', !pr.ok && pr.fehlt.some(function(f){ return /risiken duerfen/.test(f); }));
  t('Auskunft darf weiter ohne Risiken sein (Liste darf leer sein)', AB.pruefenAntwort(gut({ risiken:[] }), { art:'antwort' }).ok);

  /* ---- Antwort-Seite: KI schlaegt Aktion vor, ohne Pflichtfelder -> Core fordert nach ---- */
  var k1=ki('A',[gut({ ergebnis:'Setz 5 Euro.', aktion:'Wette setzen', einsatz:'5' }), gut(Object.assign({ ergebnis:'Setz 5 Euro.', aktion:'Wette setzen', einsatz:'5' }, ENT))]);
  var r=await AB.fragen([k1],{ aufgabe:'Was tun?' },{ ms:1000, pause:0 });
  t('Aktion ohne Felder: Core erkennt Empfehlung, fordert nach, zweite Antwort gilt', r.ok && r.antwort.decisionLayer===true && r.antwort.empfehlungErkannt===true && r.antwort.nachgefordert===true && k1.n.c===2);
  t('Nachforderung nennt, dass es eine Empfehlung ist und welche Felder fehlen', /das ist eine Empfehlung/.test(k1.n.auftraege[1]) && /empfehlung fehlt/.test(k1.n.auftraege[1]) && /"empfehlung"/.test(k1.n.auftraege[1]));
  t('Angezeigter Text enthaelt Empfehlung, Begruendung, Chance, Risiken, Alternativen, Vertrauen, Quellenlage', /Empfehlung: abwarten/.test(r.text) && /Meine Begruendung/.test(r.text) && /Sichtweise der KI[^\n]*Datenlage duenn \| Chance: kleine Quote \| Quellenlage: eine Quelle/.test(r.text) && /Risiken: /.test(r.text) && /Alternativen: /.test(r.text) && /Vertrauen: /.test(r.text));
  var k2=ki('B',[gut({ ergebnis:'Du solltest abwarten.' })]);
  r=await AB.fragen([k2],{ aufgabe:'x' },{ ms:1000, pause:0 });
  t('"Du solltest ..." ohne Felder und ohne Nachbesserung: NICHT angezeigt (abgelehnt)', r.ok===false && /Vertrag nicht erfuellt/.test(r.gruende[0]) && /empfehlung fehlt/.test(r.gruende[0]));
  var k3=ki('C',[gut()]); r=await AB.fragen([k3],{ aufgabe:'Wie viele Einwohner hat Berlin?' },{ ms:1000, pause:0 });
  t('Reine Auskunft bleibt Auskunft: keine Pflichtfelder verlangt, genau ein Aufruf', r.ok && !r.antwort.decisionLayer && !r.antwort.empfehlungErkannt && k3.n.c===1);

  /* ---- Frage-Seite ueber die Sprach-Schicht ---- */
  var kv=ki('V',[gut(Object.assign({ ergebnis:'Warte ab.' }, ENT))]);
  var o=await K.frageStellenKI('Soll ich auf Bayern wetten?',daten,null,[kv],{ offen:true, immerKI:true, nachpruefen:false });
  t('Soll-ich-Frage: der Vertrag verlangt die Pflichtfelder ohne dass "Entscheidung:" davor steht', /"empfehlung"/.test(kv.n.auftraege[0]) && /Empfehlung: abwarten/.test(o.text) && /Risiken: /.test(o.text));
  t('Soll-ich-Frage: Bericht nennt den Decision Layer', o.bericht.some(function(b){ return b.name==='Decision Layer'; }));
  var kw=ki('W',[gut()]); o=await K.frageStellenKI('Wie viele Einwohner hat Berlin?',daten,null,[kw],{ offen:true, denken:false, immerKI:true, nachpruefen:false });
  t('Normale Frage: kein Decision Layer, keine Pflichtfelder im Auftrag', !/"empfehlung"/.test(kw.n.auftraege[0]) && !o.bericht.some(function(b){ return b.name==='Decision Layer'; }));
  /* Tuersteher: KI liefert nie Felder -> keine Empfehlung, auch nicht ueber den freien Rueckfall */
  var kx=ki('X',[gut({ ergebnis:'Kauf es.' }), gut({ ergebnis:'Kauf es.' }), 'Kauf es unbedingt, das ist sicher.']);
  o=await K.frageStellenKI('Soll ich das kaufen?',daten,null,[kx],{ offen:true, immerKI:true, nachpruefen:false });
  t('Keine Pflichtfelder geliefert: Core zeigt KEINE Empfehlung und sagt warum', /Ich zeige dir keine Empfehlung/.test(o.text) && !/Kauf es/.test(o.text));
  /* Gespraech darf die Felder nicht verschlucken */
  var kg=ki('G',[gut(Object.assign({ ergebnis:'Iss ein Eis.' }, ENT, { aktion:'Eis essen' }))]);
  o=await K.frageStellenKI('Hallo, was ist heute los?',daten,null,[kg],{ offen:true, immerKI:true, nachpruefen:false, denken:false, gespraech:true });
  t('Auch im Gespraech: erkannte Empfehlung zeigt die Pflichtfelder', /Empfehlung: abwarten/.test(o.text));
  /* Luecke bei einer Empfehlung: keine Websuche als Ersatz (eine Suchantwort hat keine Pflichtfelder) */
  var suchAufrufe=0, kl=ki('L',[gut(Object.assign({ ergebnis:'KEINE_DATEN Das habe ich nicht gemessen.' }, ENT))]);
  o=await K.frageStellenKI('Soll ich das kaufen?',daten,null,[kl],{ offen:true, immerKI:true, nachpruefen:false, suche:async function(){ suchAufrufe++; return [{ titel:'x', text:'y', url:'https://a.de' }]; } });
  t('Luecke bei Empfehlung: keine Websuche, die Pflichtfelder bleiben sichtbar', suchAufrufe===0 && /Empfehlung: abwarten/.test(o.text));
  /* Tipps und Rechnungen bleiben unberuehrt */
  o=await K.frageStellenKI('Was ist 2+3?',daten,null,[ki('R',[gut()])],{});
  t('Rechnung bleibt eine Rechnung (eigener Rechner, keine KI)', /5/.test(o.text) && o.art==='rechnen');

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
