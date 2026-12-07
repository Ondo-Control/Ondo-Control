/* askBrain (Architektur Abschnitt 0,1,2,3,5,7): die EINE Tuer zur KI, Denk-Vertrag mit maschineller Pruefung, Nachforderung, Vertrauensdeckel,
   Regeln nach der Antwort, Einhaengen in die offene Frage. Gegenproben: kaputte Antworten, erfundene Zahlen, KI-Selbstlob, direkte Aufrufe am Quelltext. */
var fs=require('fs'), path=require('path');
var AB=require('../core/model/askbrain.js'), RG=require('../core/regeln.js'), K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function gut(x){ return Object.assign({ ergebnis:'Ich bin der Ondo Core.', fakten:['Ich bin ein Rechenmodell'], annahmen:[], gegenargumente:['Ich kenne nicht alle Fragen'], risiken:['Veraltetes Wissen'],
  vertrauen:'MITTEL', vertrauen_gruende:['+ steht im Kontext','- nur eine Quelle'], quellen:['Kontext'] }, x||{}, (x&&((x.aktion&&x.aktion!=='keine')||(x.einsatz!=null&&x.einsatz!==''&&Number(x.einsatz)!==0)))?{ empfehlung:'abwarten', begruendung:'Datenlage duenn', chance:'kleine Quote', alternativen:['nichts tun'], quellenlage:'eine Quelle' }:{}); }
function ki(name, antworten){ var n={ c:0, auftraege:[] }; var o={ name:name, n:n, uebersetzen:async function(a){ n.auftraege.push(a); var r=antworten[Math.min(n.c, antworten.length-1)]; n.c++; if(r instanceof Error) throw r; return typeof r==='string'?r:JSON.stringify(r); } }; return o; }
var P=0;   /* keine Wartezeit bei 503 in Tests */

(async function(){
  /* ---------- Architektur: nur askbrain.js ruft einen Anbieter auf ---------- */
  function quellen(dir){ return fs.readdirSync(dir).filter(function(f){ return /\.js$/.test(f); }).map(function(f){ return path.join(dir,f); }); }
  var dateien=quellen('core/model').concat(quellen('core')).concat(['core/sprechen.html']), direkt=[];
  dateien.forEach(function(f){ var s=fs.readFileSync(f,'utf8'); if(/\.uebersetzen\(/.test(s) && !/askbrain\.js$/.test(f)) direkt.push(f); });
  t('Architektur: kein Modul ruft einen Anbieter direkt auf (".uebersetzen(" steht nur in askbrain.js): '+(direkt.join(', ')||'ok'), direkt.length===0);
  t('Architektur: die Seite laedt askbrain.js und regeln.js vor der Sprach-Schicht', (function(){ var h=fs.readFileSync('core/sprechen.html','utf8'); return h.indexOf('model/askbrain.js')>0 && h.indexOf('model/askbrain.js')<h.indexOf('model/sprache_ki.js') && h.indexOf('regeln.js')>0 && h.indexOf('regeln.js')<h.indexOf('model/askbrain.js'); })());

  /* ---------- roh(): Tuer mit Rueckfall ---------- */
  var a1=ki('A',[new Error('HTTP 500')]), b1=ki('B',['hallo']), bericht=[];
  var r=await AB.roh([a1,b1],'x',{ ms:1000, bericht:bericht, pause:P });
  t('roh: Anbieter A faellt aus, B antwortet; der Ausfall steht im Bericht', r&&r.name==='B'&&r.roh==='hallo'&&bericht.length===1&&/ausgefallen: HTTP 500/.test(bericht[0].ergebnis));
  var c1=ki('C',[new Error('HTTP 503'),'spaet ok']); r=await AB.roh([c1],'x',{ ms:1000, pause:P });
  t('roh: bei 503 einmal wiederholen', r&&r.roh==='spaet ok'&&c1.n.c===2);
  var d1={ name:'D', uebersetzen:function(){ return new Promise(function(){}); } }; r=await AB.roh([d1,b1],'x',{ ms:30, bericht:[], pause:P });
  t('roh: Zeitgrenze, danach naechster Anbieter', r&&r.name==='B');
  r=await AB.roh([ki('X',['1']),ki('Y',['2'])],'x',{ ms:1000, ausser:'X' });
  t('roh: "ausser" kommt nur zuletzt dran (zweiter, unabhaengiger Weg)', r.name==='Y' && (await AB.roh([ki('X',['1'])],'x',{ ms:1000, ausser:'X' })).name==='X');
  t('roh: leere Kette -> null', (await AB.roh([],'x',{}))===null);

  /* ---------- Denk-Vertrag ---------- */
  var ver=ki('K1',[gut()]); r=await AB.fragen([ver],{ aufgabe:'Wer bist du?', kontext:'Ich bin ein Rechenmodell' },{ ms:1000, pause:P });
  t('Vertrag: vollstaendige Antwort wird angenommen', r.ok && r.antwort.ergebnis==='Ich bin der Ondo Core.' && r.antwort.nachgefordert===false);
  var prompt=ver.n.auftraege[0];
  t('Vertrag: Auftrag enthaelt Pflichtprozess, interner Kritiker, Risiko, Schema und Kontext', /Interner Kritiker/.test(prompt)&&/Risiko/.test(prompt)&&/gegenargumente/.test(prompt)&&/vertrauen_gruende/.test(prompt)&&/Ich bin ein Rechenmodell/.test(prompt));
  t('Vertrag: Anzeige mit Vertrauensstufe und Begruendungszeilen +/-', /Vertrauen: MITTEL\n\+ Pflichtfelder vollstaendig/.test(r.text) && /\+ \(Angabe der KI\) steht im Kontext/.test(r.text) && /- \(Angabe der KI\) nur eine Quelle/.test(r.text) && /Gegenargumente: Ich kenne nicht alle Fragen/.test(r.text));
  r=await AB.fragen([ki('K',['Hier die Antwort: '+JSON.stringify(gut())+' Ende.'])],{ aufgabe:'x' },{ ms:1000, pause:P });
  t('Vertrag: JSON mit Text drumherum wird gelesen', r.ok);

  /* Vertrauensdeckel (Artikel 14): die KI darf sich nicht selbst auf HOCH setzen */
  r=await AB.fragen([ki('K',[gut({ vertrauen:'HOCH' })])],{ aufgabe:'x' },{ ms:1000 });
  t('Deckel: KI sagt HOCH, ohne Nachpruefung begrenzt der Core auf MITTEL und sagt warum', r.antwort.vertrauen==='MITTEL' && /nur eine KI.*hoechstens MITTEL/.test(r.antwort.vertrauenGruende.join('|')));
  r=await AB.fragen([ki('K',[gut({ vertrauen:'HOCH' })])],{ aufgabe:'x', nachgeprueft:true },{ ms:1000 });
  t('Deckel: nur wenn der Core nachgeprueft hat, bleibt HOCH', r.antwort.vertrauen==='HOCH');
  r=await AB.fragen([ki('K',[gut({ vertrauen:'MITTEL', fakten:[], quellen:[] })])],{ aufgabe:'x' },{ ms:1000 });
  t('Deckel: ohne Fakten und ohne Quellen faellt MITTEL auf NIEDRIG', r.antwort.vertrauen==='NIEDRIG');
  r=await AB.fragen([ki('K',[gut({ vertrauen:'NIEDRIG' })])],{ aufgabe:'x' },{ ms:1000 });
  t('Deckel: ein niedriges Selbsturteil bleibt niedrig (nie nach oben korrigiert)', r.antwort.vertrauen==='NIEDRIG');

  /* maschinelle Pruefung: jeder Mangel einzeln, immer abgelehnt */
  var maengel={
    'Gegenargumente leer':gut({ gegenargumente:[] }),'Gegenargument nur Leerzeichen':gut({ gegenargumente:['  '] }),'Vertrauen fehlt':(function(){ var g=gut(); delete g.vertrauen; return g; })(),
    'Vertrauen ungueltig (82 %)':gut({ vertrauen:'82 %' }),'Gruende ohne +/-':gut({ vertrauen_gruende:['gut'] }),'Gruende leer':gut({ vertrauen_gruende:[] }),
    'ergebnis leer':gut({ ergebnis:'' }),'ergebnis zu lang':gut({ ergebnis:new Array(700).join('a') }),'fakten fehlen':(function(){ var g=gut(); delete g.fakten; return g; })(),
    'risiken keine Liste':gut({ risiken:'viele' }),'kein JSON':'Das ist die Antwort ohne Schema'
  };
  for(var name in maengel){ var pr=AB.pruefenAntwort(AB.antwortLesen(typeof maengel[name]==='string'?maengel[name]:JSON.stringify(maengel[name])),{}); t('Pruefung lehnt ab: '+name, pr.ok===false && pr.fehlt.length>0); }
  t('Pruefung: eine vollstaendige Antwort besteht', AB.pruefenAntwort(gut(),{}).ok===true);

  /* Nachforderung */
  var nf=ki('NF',[gut({ gegenargumente:[] }), gut()]); r=await AB.fragen([nf],{ aufgabe:'x' },{ ms:1000, pause:P });
  t('Nachforderung: erste Antwort ohne Gegenargumente -> der Core fordert nach, zweite Antwort gilt (nachgefordert)', r.ok && r.antwort.nachgefordert===true && nf.n.c===2);
  t('Nachforderung: der zweite Auftrag nennt den gepruefte Mangel', /gegenargumente duerfen nicht leer sein/.test(nf.n.auftraege[1]) && /DEINE LETZTE ANTWORT ERFUELLTE DEN VERTRAG NICHT/.test(nf.n.auftraege[1]));
  var s1=ki('S1',[gut({ gegenargumente:[] })]), s2=ki('S2',[gut()]); r=await AB.fragen([s1,s2],{ aufgabe:'x' },{ ms:1000, pause:P, bericht:bericht=[] });
  t('Rueckfall: S1 bleibt auch nach Nachforderung mangelhaft -> S2 antwortet; S1 hat genau 2 Aufrufe', r.ok&&r.name==='S2'&&s1.n.c===2&&bericht.some(function(b){ return b.name==='S1'&&/Vertrag nicht erfuellt/.test(b.ergebnis); }));
  r=await AB.fragen([ki('S1',['Quatsch']),ki('S2',[gut({ vertrauen:'bald' })])],{ aufgabe:'x' },{ ms:1000, pause:P });
  t('Ablehnung: kein Anbieter erfuellt den Vertrag -> abgelehnt mit Gruenden je Anbieter, keine erfundene Antwort', r.ok===false && r.abgelehnt===true && r.gruende.length===2 && !r.antwort);
  r=await AB.fragen([ki('E',[new Error('HTTP 500')])],{ aufgabe:'x' },{ ms:1000, pause:P });
  t('Ablehnung: Ausfall wird als Grund genannt', r.ok===false && /ausgefallen/.test(r.gruende[0]));
  r=await AB.fragen([],{ aufgabe:'x' },{});
  t('Ablehnung: ohne Anbieter "keine KI in der Kette"', r.ok===false && /keine KI/.test(r.gruende[0]));

  /* Denkmodi und Decision Layer */
  r=await AB.fragen([ki('T',[gut()])],{ aufgabe:'x', modus:'tiefenanalyse' },{ ms:1000, pause:P });
  t('Tiefenanalyse: ohne Perspektiven abgelehnt', r.ok===false && /perspektiven/.test(r.gruende[0]));
  var pers=[{ name:'statistisch', aussage:'kleine Stichprobe' },{ name:'langfristig', aussage:'Trend offen' }];
  var tk=ki('T',[gut({ perspektiven:pers })]); r=await AB.fragen([tk],{ aufgabe:'x', modus:'tiefenanalyse' },{ ms:1000 });
  t('Tiefenanalyse: zwei Perspektiven angenommen, im Auftrag verlangt, in der Anzeige genannt', r.ok && /Perspektiven/.test(tk.n.auftraege[0]) && /statistisch: kleine Stichprobe/.test(r.text));
  t('Tiefenanalyse: eine einzige Perspektive reicht nicht', AB.pruefenAntwort(gut({ perspektiven:[pers[0]] }),{ modus:'tiefenanalyse' }).ok===false);
  var ent={ empfehlung:'abwarten', begruendung:'Datenlage duenn', chance:'kleine Quote', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
  r=await AB.fragen([ki('D',[gut()])],{ aufgabe:'x', art:'entscheidung' },{ ms:1000, pause:P });
  t('Decision Layer: Entscheidung ohne Empfehlung, Begruendung, Chance, Alternativen, Quellenlage wird nicht angezeigt', r.ok===false && /empfehlung fehlt/.test(r.gruende[0]) && /alternativen fehlen/.test(r.gruende[0]));
  r=await AB.fragen([ki('D',[gut(ent)])],{ aufgabe:'x', art:'entscheidung' },{ ms:1000 });
  t('Decision Layer: vollstaendige Entscheidung wird mit allen Feldern angezeigt', r.ok && /Empfehlung: abwarten/.test(r.text) && /Meine Begruendung \(nur aus dem, was ich selbst geprueft habe\): Vertrauen/.test(r.text) && /Sichtweise der KI \(ich habe nur ihre Zahlen geprueft\): Datenlage duenn \| Chance: kleine Quote \| Quellenlage: eine Quelle/.test(r.text) && /Alternativen: nichts tun/.test(r.text));

  /* Regeln: vor der Anfrage im Auftrag, nach der Antwort im Code */
  var werte=RG.standard(), kr=ki('R',[gut({ einsatz:50 })]);
  r=await AB.fragen([kr],{ aufgabe:'x', regelwerte:werte, regeln:RG.uebersicht(werte).liste },{ ms:1000 });
  t('Regeln vorher: der Auftrag nennt "Hoechster Einsatz je Wette in Euro: 20"', /Höchster Einsatz je Wette in Euro: 20/.test(kr.n.auftraege[0]));
  t('Regeln nachher: Einsatz 50 wird auf 20 gekappt (Code, nicht Prompt) und gemeldet', r.antwort.einsatz===20 && /gekappt/.test(r.antwort.regelHinweise[0]) && /! Einsatz von 50 auf 20 gekappt/.test(r.text));
  r=await AB.fragen([ki('R',[gut({ einsatz:10 })])],{ aufgabe:'x', regelwerte:werte },{ ms:1000 });
  t('Regeln nachher: Einsatz unter der Grenze bleibt unveraendert', r.antwort.einsatz===10 && r.antwort.regelHinweise.length===0);
  var w2=Object.assign({},werte,{ maxEinsatz:5 }); r=await AB.fragen([ki('R',[gut({ einsatz:10 })])],{ aufgabe:'x', regelwerte:w2 },{ ms:1000 });
  t('Regeln nachher: Ondos geaenderte Regel (5 Euro) gilt sofort', r.antwort.einsatz===5);
  r=await AB.fragen([ki('R',[gut({ aktion:'Strategie ändern' })])],{ aufgabe:'x', regelwerte:werte },{ ms:1000 });
  t('Regeln nachher: "strategie aendern" braucht nach der Voreinstellung deine Freigabe', r.antwort.freigabeNoetig===true && /braucht deine Freigabe/.test(r.text));
  r=await AB.fragen([ki('R',[gut({ aktion:'wette platzieren' })])],{ aufgabe:'x', regelwerte:werte },{ ms:1000 });
  t('Regeln nachher: Geld-Handlung ist nicht besonders behandelt, sie faellt unter die Voreinstellung "mit Freigabe" (Ondo stellt sie selbst um)', r.antwort.aktion==='wette platzieren' && r.antwort.aktionVerboten===false && r.antwort.freigabeNoetig===true);

  /* ---------- Einhaengen in die offene Frage ---------- */
  var daten={ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' } } };
  var kv=ki('V',[gut({ ergebnis:'Ich bin der Ondo Core, ein eigenes Rechenmodell.' })]);
  var o=await K.frageStellenKI('Erzaehl mir etwas ueber dich',daten,null,[kv],{ offen:true, denken:false, immerKI:true });
  t('Offene Frage: Antwort kommt mit Vertrauensstufe, Begruendungszeilen und Gegenargumenten aus dem Denk-Vertrag', o.art==='offen' && o.vertrauen==='MITTEL' && /Vertrauen: MITTEL/.test(o.text) && /Gegenargumente:/.test(o.text) && /nach meinem Denk-Vertrag/.test(o.text));
  kv=ki('V',[gut({ ergebnis:'KEINE_DATEN Das habe ich nicht gemessen.' })]);
  o=await K.frageStellenKI('Wer wird Weltmeister',daten,null,[kv],{ offen:true, denken:false, immerKI:true });
  t('Offene Frage: KEINE_DATEN im Vertrag bleibt eine gemerkte Luecke', !!o.luecke && /Luecke gemerkt/.test(o.text));
  kv=ki('V',[gut({ ergebnis:'Spiel 1 steht bei 73 Prozent.' })]);
  o=await K.frageStellenKI('Erzaehl mir etwas ueber dich',daten,null,[kv],{ offen:true, denken:false, immerKI:true });
  t('Offene Frage: eine erfundene Zahl (73) im Vertragsergebnis wird verworfen und nirgends angezeigt (der Core faellt auf Stufe 1 zurueck)', !/73/.test(o.text) && o.art!=='offen' && !/nach meinem Denk-Vertrag/.test(o.text));
  kv=ki('V',[gut({ ergebnis:'Ich bin der Ondo Core mit 3 Tipps.' })]);
  o=await K.frageStellenKI('Erzaehl mir etwas ueber dich',{ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' },'2':{ p:[0.4,0.3,0.3], namen:'C - D' },'3':{ p:[0.4,0.3,0.3], namen:'E - F' } } },null,[kv],{ offen:true, denken:false, immerKI:true });
  t('Offene Frage: eine Zahl, die im Wissen des Core steht (Spiel 3), wird angenommen', o.art==='offen' && /nach meinem Denk-Vertrag/.test(o.text));
  var kp=ki('P',['Ich bin der Core, ein Rechenmodell.']);
  o=await K.frageStellenKI('Erzaehl mir etwas ueber dich',daten,null,[kp],{ offen:true, denken:false, immerKI:true });
  t('Offene Frage: liefert die KI keinen Vertrag, steht die Antwort nur mit "OHNE erfuellten Denk-Vertrag, Vertrauen: NIEDRIG" da', o.vertrauen==='NIEDRIG' && /OHNE erfuellten Denk-Vertrag/.test(o.text) && kp.n.c===3);
  kp=ki('P',['Ich bin der Core, ein Rechenmodell.']);
  o=await K.frageStellenKI('Erzaehl mir etwas ueber dich',daten,null,[kp],{ offen:true, denken:false, immerKI:true, vertrag:false });
  t('Offene Frage: Schalter vertrag:false nimmt den alten Weg (1 Aufruf, kein Vertrag)', kp.n.c===1 && !/Denk-Vertrag/.test(o.text));

  /* ---------- Aufgaben-Vertrag (Punkt 1, Architektur Abschnitt 2): feste Aufgaben mit maschineller Pruefung, Nachforderung, Rueckfall, Ablehnung ---------- */
  var DK=require('../core/model/denken.js'), ZT=require('../core/model/zeit.js');
  var nurZahl=function(x){ return /^\d+$/.test(x.trim())?{ ok:true, wert:Number(x) }:{ ok:false, fehlt:['nur eine Zahl, keine Worte'] }; };
  var av=ki('AV',['Die Antwort ist wohl 42','42']), ar=await AB.aufgabe([av],'Gib eine Zahl',nurZahl,{ ms:1000, pause:P });
  t('Aufgabe: erste Antwort mangelhaft -> EINE Nachforderung mit dem gefundenen Mangel, zweite Antwort gilt', ar.ok&&ar.wert===42&&ar.nachgefordert===true&&av.n.c===2&&/nur eine Zahl, keine Worte/.test(av.n.auftraege[1])&&/Die Antwort ist wohl 42/.test(av.n.auftraege[1]));
  av=ki('AV',['gut: 7']); ar=await AB.aufgabe([av],'x',nurZahl,{ ms:1000, pause:P });
  t('Aufgabe: bleibt auch die Nachforderung mangelhaft, ist es genau EIN zweiter Versuch, dann Ablehnung mit Grund', !ar.ok&&ar.abgelehnt===true&&av.n.c===2&&ar.gruende.length===1&&/nur eine Zahl/.test(ar.gruende[0])&&ar.ausgefallen===false);
  var au1=ki('A1',['nein','nein']), au2=ki('A2',['5']); ar=await AB.aufgabe([au1,au2],'x',nurZahl,{ ms:1000, pause:P });
  t('Aufgabe: Anbieter 1 erfuellt den Vertrag nie -> Rueckfall auf Anbieter 2', ar.ok&&ar.name==='A2'&&ar.wert===5&&au1.n.c===2&&au2.n.c===1);
  au1=ki('A1',[new Error('HTTP 500')]); ar=await AB.aufgabe([au1],'x',nurZahl,{ ms:1000, bericht:bericht=[], pause:P });
  t('Aufgabe: Ausfall (kein Mangel der Antwort) wird als Ausfall gemeldet, nicht nachgefordert', !ar.ok&&ar.ausgefallen===true&&au1.n.c===1&&/ausgefallen: HTTP 500/.test(bericht[0].ergebnis));
  t('Aufgabe: ein Pruefer, der wirft, ist ein Ausfall und stuerzt nichts ab', await (async function(){ var r2=await AB.aufgabe([ki('Z',['1'])],'x',function(){ throw new Error('kaputt'); },{ ms:1000, pause:P }); return !r2.ok; })());
  /* Gegenprobe am Quelltext: kein Modul fragt die Kette ohne Pruefer ("AB.roh(" / "AB.einzeln(" nur in askbrain.js), jede ctx.ki-Stelle uebergibt einen Pruefer */
  var ohne=[]; ['core/model/sprache_ki.js','core/model/denken.js','core/model/zeit.js','core/model/regelschreiber.js'].forEach(function(f){
    var src=fs.readFileSync(f,'utf8'); if(/\bAB\.(roh|einzeln)\(/.test(src)) ohne.push(f+': AB.roh/einzeln');
    var re=/ctx\.ki\(([^;]*?)\);/g, m; while((m=re.exec(src))){ if(!/function\(/.test(m[1])) ohne.push(f+': ctx.ki ohne Pruefer'); }
  });
  t('Architektur: Plan, Programm, Zeit-Uebersetzung, Suche, Formulierung und Regelzeile laufen alle ueber den Aufgaben-Vertrag ('+(ohne.join(', ')||'ok')+')', ohne.length===0);
  /* Wirkung: ein Programm-Weg, dessen KI erst Prosa und erst nach der Nachforderung ein Programm liefert, gelingt jetzt (vorher: "kein Programm erhalten") */
  var prog=ki('G',['Hier waere die Loesung, aber ich schreibe sie nicht als Programm.','```js\nreturn {antwort: 1+1};\n```']), kette2=[prog], ber2=[];
  var pw=await DK.programmWeg('Was ist eins plus eins?',{ ki:function(a,ausser,pr){ return AB.aufgabe(kette2,a,pr,{ ms:1000, bericht:ber2, ausser:ausser, pause:P }).then(function(x){ return x.ok?{ roh:x.roh, name:x.name }:null; }); }, bericht:ber2, laufMs:3000 });
  t('Programm-Weg: Prosa statt Programm -> Nachforderung nennt den Mangel, danach laeuft das Programm', !!pw && prog.n.c>=2 && /kein return/.test(prog.n.auftraege[1]));
  /* Programm mit verbotenem Wort wird vom Vertrag schon vor dem Lauf abgewiesen und nachgefordert */
  var prog2=ki('G',['```js\nreturn {antwort: fetch("http://x")};\n```','```js\nreturn {antwort: 2};\n```']), ber3=[];
  pw=await DK.programmWeg('Was ist eins plus eins?',{ ki:function(a,ausser,pr){ return AB.aufgabe([prog2],a,pr,{ ms:1000, bericht:ber3, ausser:ausser, pause:P }).then(function(x){ return x.ok?{ roh:x.roh, name:x.name }:null; }); }, bericht:ber3, laufMs:3000 });
  t('Programm-Weg: verbotenes Wort -> der Vertrag weist es mit Begruendung ab, die Nachforderung liefert ein sauberes Programm', !!pw && /abgeschotteten Bereich/.test(prog2.n.auftraege[1]));

  /* ---------- Nachpruefung durch den Core auf einem zweiten Weg (Punkt 2, Architektur Abschnitt 3) ---------- */
  var d3={ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' },'2':{ p:[0.4,0.3,0.3], namen:'C - D' },'3':{ p:[0.4,0.3,0.3], namen:'E - F' } } };
  var FR3='Erzaehl mir etwas ueber dich', E3='Ich bin der Ondo Core mit 3 Tipps.', O3={ offen:true, denken:false, immerKI:true };
  var hoch=function(e,x){ return gut(Object.assign({ ergebnis:e, vertrauen:'HOCH', vertrauen_gruende:['+ steht im Kontext','- keine'] }, x||{})); };
  var n1=ki('N1',[hoch(E3)]), n2=ki('N2',[hoch(E3)]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],O3);
  t('Nachpruefung: KI sagt HOCH, eine andere KI nennt dieselben Zahlen -> der Core erlaubt HOCH mit Begruendung', o.vertrauen==='HOCH' && /Vertrauen: HOCH/.test(o.text) && /zweite KI \(N2\)/.test(o.text) && !/nur eine KI, vom Core nicht/.test(o.text) && n2.n.c===1);
  n1=ki('N1',[hoch(E3)]); n2=ki('N2',[hoch('Ich bin der Ondo Core mit 2 Tipps.')]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],O3);
  t('Nachpruefung: die andere KI nennt andere Zahlen -> NIEDRIG, "meine zwei Wege widersprechen sich"', o.vertrauen==='NIEDRIG' && /zwei Wege widersprechen sich/.test(o.text) && !/unabhaengig nach demselben Vertrag/.test(o.text));
  n1=ki('N1',[hoch(E3)]); n2=ki('N2',[hoch(E3,{ aktion:'wette platzieren' })]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],O3);
  t('Nachpruefung: gleiche Zahlen, aber die andere KI schlaegt eine Aktion vor -> NIEDRIG (anderes Ergebnis)', o.vertrauen==='NIEDRIG' && /andere Aktion/.test(o.text));
  n1=ki('N1',[hoch('Ich bin der Ondo Core.')]); n2=ki('N2',[hoch('Ich bin der Ondo Core.')]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],O3);
  t('Nachpruefung: ohne Zahlen kann der Core nicht vergleichen -> bleibt MITTEL, die zweite KI wird gar nicht gefragt', o.vertrauen==='MITTEL' && n2.n.c===0 && /nur eine KI, vom Core nicht/.test(o.text));
  n1=ki('N1',[hoch(E3)]);
  o=await K.frageStellenKI(FR3,d3,null,[n1],O3);
  t('Nachpruefung: nur eine KI in der Kette -> MITTEL', o.vertrauen==='MITTEL' && n1.n.c===1);
  n1=ki('N1',[gut({ ergebnis:E3 })]); n2=ki('N2',[hoch(E3)]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],O3);
  t('Nachpruefung: sagt die KI selbst nur MITTEL, gibt es keinen zweiten Aufruf (Kosten sparen)', o.vertrauen==='MITTEL' && n2.n.c===0);
  n1=ki('N1',[hoch(E3)]); n2=ki('N2',[hoch(E3)]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],Object.assign({ nachpruefen:false },O3));
  t('Nachpruefung: Schalter nachpruefen:false -> kein zweiter Aufruf, MITTEL', o.vertrauen==='MITTEL' && n2.n.c===0);
  n1=ki('N1',[hoch(E3)]); n2=ki('N2',['kein JSON','weiter kein JSON']);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],O3);
  t('Nachpruefung: die zweite KI erfuellt den Vertrag nicht -> MITTEL (nie HOCH ohne Bestaetigung)', o.vertrauen==='MITTEL' && !/unabhaengig nach demselben Vertrag/.test(o.text));
  n1=ki('N1',[hoch(E3)]); n2=ki('N2',[hoch(E3)]);
  o=await K.frageStellenKI(FR3,d3,null,[n1,n2],Object.assign({ gespraech:true },O3));
  t('Nachpruefung: Gespraechsantworten werden nicht nachgeprueft (kurz, kein zweiter Aufruf)', n2.n.c===0);
  /* Tausenderpunkt: "3.878.100" ist eine Zahl, in allen vier Zahlenpruefungen gleich */
  var DN=require('../core/model/denken.js');
  t('Tausenderpunkt: Zahlenmenge liest 3.878.100 als eine Zahl, 0,5 und 2.5 bleiben Dezimalzahlen', JSON.stringify(AB.zahlenMenge({ ergebnis:'3.878.100 und 0,5 und 2.5 und 1.000' }))===JSON.stringify(['0.5','1000','2.5','3878100']));
  var tr=[{ titel:'A', url:'https://a.de/x', text:'Berlin hat 3.878.100 Einwohner.' },{ titel:'B', url:'https://b.de/y', text:'Es sind 3.878.100 Menschen.' }];
  var qp=DN.quellenPruefen('Berlin hat 3.878.100 Einwohner.', [1,2], tr);
  t('Tausenderpunkt: eine Zahl, die in zwei Treffern steht, gilt als bestaetigt (nicht als 3.878 und 100 zerlegt)', !/stehen nicht in zwei/.test(qp.zeilen.join(' ')) && qp.stufe!=='NIEDRIG');
  var qp2=DN.quellenPruefen('Berlin hat 3.878.101 Einwohner.', [1,2], tr);
  t('Tausenderpunkt: eine andere Zahl (…101) bleibt unbestaetigt', /3878101/.test(qp2.zeilen.join(' ')) && /stehen nicht in zwei/.test(qp2.zeilen.join(' ')));
  t('Tausenderpunkt: Formulierung mit 3.878.100 aus Fakten mit 3.878.100 ist erlaubt, mit erfundener Zahl nicht', K.formulierungPruefen('Es sind 3.878.100.', 'Einwohner: 3.878.100', true)!==null && K.formulierungPruefen('Es sind 3.878.200.', 'Einwohner: 3.878.100', true)===null);
  t('Tausenderpunkt: ein Bruchstueck der Zahl (3.878 aus 3.878.100) gilt in der Formulierung NICHT als belegt', K.formulierungPruefen('Rund 3.878 Einwohner', 'Einwohner: 3.878.100', true)===null && K.formulierungPruefen('Rund 100 Einwohner', 'Einwohner: 3.878.100', true)===null);
  t('Tausenderpunkt: Datum 30.06.2023 und Dezimalzahl 0.250 werden nicht als Tausender gelesen (Verhalten wie vorher)', JSON.stringify(AB.zahlenMenge({ ergebnis:'30.06.2023 und 0.250' }))===JSON.stringify(['0.250','2023','30.06']));
  var gleichQ=['core/model/sprache_ki.js','core/model/denken.js','core/model/askbrain.js'].map(function(f){ return (fs.readFileSync(f,'utf8').match(/replace\(\/\\d\+\(\?:\\\.\\d\{3\}\)\+\(\?!\\d\)\/g, function\(m\)\{ return \/\^\[1-9\]\\d\{0,2\}\(\?:\\\.\\d\{3\}\)\+\$\/\.test\(m\)\?m\.replace\(\/\\\.\/g,''\):m; \}\)/g)||[]).length; });
  t('Tausenderpunkt: die gleiche Regel steht in sprache_ki.js, denken.js und askbrain.js', gleichQ.join()==='1,1,1');
  t('Nachpruefung: Zahlenmenge ist unabhaengig von Komma/Punkt und Reihenfolge', JSON.stringify(AB.zahlenMenge({ ergebnis:'0,5 und 3, dann 0.5' }))===JSON.stringify(['0.5','3']));
  var ua={ ergebnis:'3 Tipps', vertrauen:'MITTEL', vertrauenKI:'HOCH', nachgeprueft:false, vertrauenGruende:['+ x'], aktion:null };
  var un=await AB.nachpruefen([ki('N1',['x']),ki('N2',['kein JSON','kein JSON'])], { aufgabe:'x', kontext:'k' }, ua, 'N1', { ms:1000, pause:P });
  t('Nachpruefung (direkt): zweite KI ohne Vertrag -> gemacht:false mit Grund, die Antwort bleibt unveraendert', un.gemacht===false && /Vertrag/.test(un.grund) && ua.vertrauen==='MITTEL' && ua.vertrauenGruende.length===1);

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
