/* Denkschleife (denken.js + laeufer.js): Plan -> Programm im abgeschotteten Bereich -> Nachpruefung auf zweitem Weg -> Vertrauensstufe.
   Echter Laeufer (vm), Attrappen fuer die KIs. Gegenproben: widersprechende Wege, ein Weg fehlt, beide fehlen, verbotener/endloser/ausbrechender Code,
   Suche mit einer Quelle / gleicher Webseite / unbestaetigter Zahl, Plan unbrauchbar, Stufe 1 versteht sicher (kein Plan), Rechner zuerst. */
var D=require('../core/model/denken.js'),L=require('../core/model/laeufer.js'),K=require('../core/model/sprache_ki.js'),S=require('../core/model/sprache.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var daten={ tipps:{ '1':{} } }; try{ daten=require('../core/model/sprechen_daten.js').bauen({}); }catch(e){}

/* erwartetes Datum unabhaengig berechnet: lokales Heute, Tag-Ueberlauf von Date.UTC */
function erwartet(tage){ var n=new Date(), e=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()+tage)); return { iso:e.toISOString().slice(0,10), text:e.toLocaleDateString('de-DE',{ weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC' }) }; }
var PLAN=function(weg){ return '{"weg":"'+weg+'","grund":"Test"}'; };
var CODE_A='var n=new Date(); var d=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()); var e=new Date(d+478*86400000);\nreturn { antwort:e.toISOString().slice(0,10), anzeige:"In 478 Tagen ist "+e.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})+"." };';
var CODE_B='var n=new Date(); var e=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()));\nfor(var i=0;i<478;i++){ e.setUTCDate(e.getUTCDate()+1); }\nreturn { antwort:e.toISOString().slice(0,10), anzeige:"In 478 Tagen ist "+e.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})+"." };';
var CODE_FALSCH=CODE_B.replace('i<478','i<477');
function block(c){ return '```js\n'+c+'\n```'; }
/* KI-Attrappe: antwortet je nach Auftrag */
function ki(name, o){
  var n={ plan:0, A:0, B:0, form:0, suche:0, offen:0, alle:[] };
  return { name:name, n:n, uebersetzen:async function(a){
    n.alle.push(a);
    if(/Planung des Core/.test(a)){ n.plan++; return o.plan==null?PLAN('programm'):(typeof o.plan==='function'?o.plan():o.plan); }
    if(/Variante B/.test(a)){ n.B++; return typeof o.B==='function'?o.B():o.B; }
    if(/Variante A/.test(a)){ n.A++; return typeof o.A==='function'?o.A():o.A; }
    if(/Treffer einer Websuche/.test(a)){ n.suche++; return typeof o.suche==='function'?o.suche():o.suche; }
    if(/Du hast die Frage des Nutzers verstanden/.test(a)){ n.form++; return o.form==null?'':(typeof o.form==='function'?o.form(a):o.form); }
    n.offen++; return o.offen==null?'KEINE_DATEN Das habe ich nicht gemessen.':o.offen;
  } };
}
var X=erwartet(478);
(async function(){
  /* ---------- Laeufer (Abschottung) ---------- */
  var r=await L.laufen('var d=new Date(Date.UTC(2026,11,4)); d.setUTCDate(d.getUTCDate()+478); return {antwort:d.toISOString().slice(0,10)};');
  t('Laeufer: rechnet Datum (4.12.2026 + 478 Tage = 2028-03-26)', r.ok && r.wert.antwort==='2028-03-26');
  r=await L.laufen('while(true){}; return 1;',{ ms:300 });
  t('Laeufer: Endlosschleife wird nach der Zeitgrenze abgebrochen', !r.ok && /Zeitgrenze/.test(r.fehler));
  r=await L.laufen('return fetch("http://example.org");');
  t('Laeufer: Vorpruefung lehnt fetch ab (Programm wird gar nicht gestartet)', !r.ok && /verbotenes Wort/.test(r.fehler));
  r=await L.laufen('return typeof process+"|"+typeof require+"|"+typeof fetch+"|"+typeof globalThis.process;',{ vorpruefung:false });
  t('Laeufer: im Bereich gibt es kein process, require, fetch', r.ok && r.wert==='undefined|undefined|undefined|undefined');
  r=await L.laufen('return typeof [].constructor.constructor("return this.constructor.constructor(\'return process\')()")();',{ vorpruefung:false });
  t('Laeufer: Ausbruch ueber den globalen Kontext (Function-Konstruktor, this.constructor) liefert kein process des Hosts', !r.ok || r.wert!=='object');
  r=await L.laufen('return ({}).constructor.constructor("return typeof process+typeof require")();',{ vorpruefung:false });
  t('Laeufer: Ausbruch ueber Function-Konstruktor liefert kein process/require', r.ok && r.wert==='undefinedundefined');
  r=await L.laufen('var x=1;');
  t('Laeufer: Programm ohne return wird abgelehnt', !r.ok);
  r=await L.laufen('return foo.bar;');
  t('Laeufer: Fehler im Programm wird als Fehler gemeldet, kein Absturz', !r.ok && /foo/.test(r.fehler));
  r=await L.laufen('return {antwort:2n**70n};');
  t('Laeufer: grosse Zahl (BigInt) als Text, exakt', r.ok && r.wert.antwort==='1180591620717411303424');

  /* ---------- gleich() ---------- */
  t('gleich: 3 und "3,0" sind gleich, 3 und 3,01 nicht', D.gleich(3,'3,0') && !D.gleich(3,3.01));
  t('gleich: Texte ohne Gross/Klein und Leerraum, verschiedene Daten nicht', D.gleich(' Sonntag ','sonntag') && !D.gleich('2028-03-26','2028-03-25'));

  /* ---------- Weg Programm: Heute + 478 Tage ---------- */
  var a=ki('KI-1',{ A:block(CODE_A), form:X.text }), b=ki('KI-2',{ B:block(CODE_B), form:X.text, plan:PLAN('programm') });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a,b],{ zeit:false, offen:true });
  t('Datum: Plan wurde gefragt (Stufe 1 versteht die Frage nicht sicher)', a.n.plan===1);
  t('Datum: richtiges Ergebnis (unabhaengig berechnet), Vertrauen HOCH', r.art==='denken' && r.text.indexOf(X.text)>=0 && r.vertrauen==='HOCH' && /Vertrauen: HOCH/.test(r.text));
  t('Datum: Weg A und Weg B kommen von verschiedenen KIs, beide laufen', a.n.A===1 && b.n.B===1 && r.bericht.some(function(x){ return x.name==='Weg A'&&/ok/.test(x.ergebnis); }) && r.bericht.some(function(x){ return x.name==='Weg B'&&/ok/.test(x.ergebnis); }));
  t('Datum: ehrlicher Hinweis auf die Geraeteuhr und dass es berechnet, nicht geschaetzt ist', /Uhr deines Geraets/.test(r.text) && /berechnet von mir mit einem Programm/.test(r.text));
  t('Datum: keine Websuche, keine Luecke', !r.luecke && !r.bericht.some(function(x){ return x.name==='Websuche'; }));

  /* Gegenprobe: ein Weg rechnet falsch -> NIEDRIG, beide Ergebnisse sichtbar, keines als Antwort genannt */
  a=ki('KI-1',{ A:block(CODE_A), form:X.text }); b=ki('KI-2',{ B:block(CODE_FALSCH), form:X.text });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a,b],{ zeit:false, offen:true });
  var falsch=new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()+477));
  t('Widerspruch: Vertrauen NIEDRIG und "nicht sicher"', r.vertrauen==='NIEDRIG' && /Ich bin nicht sicher/.test(r.text) && /Vertrauen: NIEDRIG/.test(r.text));
  t('Widerspruch: beide Ergebnisse stehen im Text, die KI formuliert nichts als sichere Antwort', r.text.indexOf('Weg A')>=0 && r.text.indexOf('Weg B')>=0 && /Ich nenne deshalb keines/.test(r.text) && b.n.form===0 && a.n.form===0);
  t('Widerspruch: wird als Luecke gemerkt', r.luecke && /478/.test(r.luecke.frage));

  /* ein Weg fehlt -> MITTEL */
  a=ki('KI-1',{ A:block(CODE_A), form:X.text }); b=ki('KI-2',{ B:'Ich kann das nicht.', form:X.text });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a,b],{ zeit:false, offen:true });
  t('Zweiter Weg misslingt: Ergebnis kommt, aber nur MITTEL mit Begruendung', r.vertrauen==='MITTEL' && r.text.indexOf(X.text)>=0 && /zweite Weg zur Nachpruefung ist nicht gelungen/.test(r.text));

  /* Programm mit verbotenem Wort wird nicht gestartet, anderer Weg zaehlt */
  a=ki('KI-1',{ A:block('return {antwort: fetch("http://x")};'), form:X.text }); b=ki('KI-2',{ B:block(CODE_B), form:X.text });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a,b],{ zeit:false, offen:true });
  t('Verbotenes Programm (fetch): nicht ausgefuehrt, Weg A abgelehnt, Antwort hoechstens MITTEL', r.vertrauen==='MITTEL' && r.bericht.some(function(x){ return x.name==='Weg A'&&/abgelehnt/.test(x.ergebnis); }));

  /* Endlosschleife in Weg A: Zeitgrenze, Weg B traegt */
  a=ki('KI-1',{ A:block('while(true){} return 1;'), form:X.text }); b=ki('KI-2',{ B:block(CODE_B), form:X.text });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a,b],{ zeit:false, offen:true, laufMs:300 });
  t('Endlosschleife: nach Zeitgrenze abgebrochen, Core haengt nicht, Antwort MITTEL', r.vertrauen==='MITTEL' && r.bericht.some(function(x){ return x.name==='Weg A'&&/Zeitgrenze/.test(x.ergebnis); }));

  /* beide Wege scheitern -> Core antwortet aus eigenem Wissen (ehrlich) */
  a=ki('KI-1',{ A:'kein Code', B:'kein Code', offen:'KEINE_DATEN Das habe ich nicht gemessen.' });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a],{ zeit:false, offen:true });
  t('Beide Wege scheitern: keine erfundene Antwort, ehrliche Luecke', r.art==='offen' && r.luecke && !/Vertrauen: HOCH/.test(r.text));

  /* gleiche KI fuer beide Wege (nur eine im Chain) funktioniert, Weg B nutzt Variante B */
  a=ki('KI-1',{ A:block(CODE_A), B:block(CODE_B), form:X.text });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a],{ zeit:false, offen:true });
  t('Eine KI allein: beide Wege trotzdem getrennt (A und B), HOCH nur bei Uebereinstimmung', a.n.A===1 && a.n.B===1 && r.vertrauen==='HOCH');

  /* Formulierung der KI mit erfundener Zahl wird verworfen -> Core-eigener Text */
  a=ki('KI-1',{ A:block(CODE_A), B:block(CODE_B), form:'Das ist am 1. Januar 1999.' });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a],{ zeit:false, offen:true });
  t('Erfundene Zahl in der Formulierung: verworfen, Antwort kommt aus dem Programm', r.text.indexOf('1999')<0 && r.text.indexOf(X.text)>=0);

  /* ---------- Plan ---------- */
  a=ki('KI-1',{ plan:PLAN('gespraech'), offen:'Mir geht es gut.' });
  r=await K.frageStellenKI('Wie geht es dir heute abend ganz allgemein?',daten,null,[a],{ offen:true });
  t('Plan "gespraech": kein Programm, Antwort aus eigenem Wissen', r.art==='offen' && a.n.A===0 && a.n.B===0);
  a=ki('KI-1',{ plan:'Ich weiss nicht', offen:'Mir geht es gut.' });
  r=await K.frageStellenKI('Wie geht es dir heute abend ganz allgemein?',daten,null,[a],{ offen:true });
  t('Plan unbrauchbar: Core antwortet aus eigenem Wissen, stuerzt nicht ab', r.art==='offen');
  a=ki('KI-1',{ plan:PLAN('suche'), offen:'KEINE_DATEN Nicht gemessen.' });
  r=await K.frageStellenKI('Wer wurde Weltmeister 1954?',daten,null,[a],{ offen:true });
  t('Plan "suche" ohne Suchschluessel: ehrliche Luecke statt Erfindung', r.art==='offen' && r.luecke);
  a=ki('KI-1',{ offen:'x' });
  r=await K.frageStellenKI('Tipp fuer Spiel 1',daten,null,[a],{ offen:true });
  t('Stufe 1 versteht sicher ("Tipp fuer Spiel 1"): kein Plan, keine Denkschleife', a.n.plan===0);
  a=ki('KI-1',{});
  r=await K.frageStellenKI('Was macht 17+25?',daten,null,[a],{ offen:true });
  t('Eigener Rechner bleibt zuerst: keine KI-Anfrage, exakt', r.art==='rechnen' && a.n.alle.length===0 && /42/.test(r.text));
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[],{});
  t('Ohne Schluessel: keine Denkschleife, ehrliche Stufe-1-Antwort, nichts erfunden', r.art!=='denken');
  a=ki('KI-1',{ A:block(CODE_A), B:block(CODE_B), form:X.text });
  r=await K.frageStellenKI('heute + 478 Tage',daten,null,[a],{ zeit:false, offen:true, denken:false });
  t('opt.denken:false schaltet die Schleife ab', r.art!=='denken' && a.n.plan===0);

  /* ---------- Weg Suche: zwei unabhaengige Quellen ---------- */
  var TR2=[{ titel:'Wetter A', url:'https://www.wetter-a.de/berlin', text:'Morgen 5 Grad und Regen in Berlin.' },{ titel:'Wetter B', url:'https://wetter-b.com/x', text:'Berlin: 5 Grad, Regen.' },{ titel:'Wetter C', url:'https://wetter-a.de/andere', text:'Berlin morgen 7 Grad.' }];
  var S1=async function(){ return TR2; };
  function sk(antwort){ return ki('KI-1',{ plan:PLAN('suche'), suche:antwort, offen:'KEINE_DATEN Nicht gemessen.' }); }
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('Morgen sind es 5 Grad und es regnet.\nQUELLEN: 1,2')],{ offen:true, suche:S1 });
  t('Suche: zwei verschiedene Webseiten, Zahl in beiden Treffern -> MITTEL, nie HOCH', r.vertrauen==='MITTEL' && /Vertrauen: MITTEL/.test(r.text) && !/HOCH/.test(r.text) && /nicht vom Core gemessen/.test(r.text) && r.luecke);
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('Morgen sind es 5 Grad und es regnet.\nQUELLEN: 1')],{ offen:true, suche:S1 });
  t('Suche: nur eine Quelle genannt -> NIEDRIG, ehrlich', r.vertrauen==='NIEDRIG' && /keine zweite unabhaengige Quelle/.test(r.text));
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('Morgen sind es 5 Grad und es regnet.\nQUELLEN: 1,3')],{ offen:true, suche:S1 });
  t('Suche: zwei Treffer, aber dieselbe Webseite (wetter-a.de, mit und ohne www) -> NIEDRIG', r.vertrauen==='NIEDRIG');
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('Morgen sind es 7 Grad.\nQUELLEN: 2,3')],{ offen:true, suche:S1 });
  t('Suche: Zahl steht nur in einem der zitierten Treffer -> NIEDRIG', r.vertrauen==='NIEDRIG' && /stehen nicht in zwei verschiedenen Treffern/.test(r.text));
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('Morgen sind es 5 Grad und es regnet.')],{ offen:true, suche:S1 });
  t('Suche: keine QUELLEN-Zeile -> NIEDRIG, Treffer-Adressen trotzdem genannt', r.vertrauen==='NIEDRIG' && /https:\/\/www\.wetter-a\.de/.test(r.text));
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('Morgen sind es 9 Grad.\nQUELLEN: 1,2')],{ offen:true, suche:S1 });
  t('Suche: erfundene Zahl (nicht in Treffern) -> verworfen, keine Antwort daraus', r.text.indexOf('9 Grad')<0);
  r=await K.frageStellenKI('Wie wird das Wetter in Berlin morgen?',daten,null,[sk('KEINE_DATEN')],{ offen:true, suche:S1 });
  t('Suche: Treffer ohne Antwort -> Core sagt ehrlich Luecke', r.art==='offen' && r.luecke);

  /* alte Luecken-Websuche (aus eigenem Wissen KEINE_DATEN) nutzt dieselbe Pruefung */
  var zw=ki('KI-1',{ plan:PLAN('kern'), offen:'KEINE_DATEN Nicht gemessen.', suche:'Morgen sind es 5 Grad und es regnet.\nQUELLEN: 1,2' });
  r=await K.frageStellenKI('Gibt es morgen Regen in Berlin?',daten,null,[zw],{ offen:true, suche:S1 });
  t('Websuche nach eigener Luecke: ebenfalls mit Quellenpruefung und Vertrauensstufe', r.vertrauen==='MITTEL' && /Vertrauen: MITTEL/.test(r.text));

  console.log('  '+ok+' Pruefungen bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
