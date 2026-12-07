/* Eigene Regeln (Ondo 4.12.): Bausteine in REGELN.md, freie Sprache -> Zeile -> Ondos Ja, Durchsetzung im Code. Gegenproben: Geld nie frei, falsche Uebersetzung, KI-Muell. */
var fs=require('fs');
var RG=require('../core/regeln.js'), AB=require('../core/model/askbrain.js'), RS=require('../core/model/regelschreiber.js'), GD=require('../core/model/gedaechtnis.js'), K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function gut(x){ return Object.assign({ ergebnis:'Ich bin der Ondo Core.', fakten:['Ich bin ein Rechenmodell'], annahmen:[], gegenargumente:['Ich kenne nicht alle Fragen'], risiken:['Veraltetes Wissen'], vertrauen:'MITTEL', vertrauen_gruende:['+ steht im Kontext','- nur eine Quelle'], quellen:['Kontext'] }, x||{}, (x&&((x.aktion&&x.aktion!=='keine')||(x.einsatz!=null&&x.einsatz!==''&&Number(x.einsatz)!==0)))?{ empfehlung:'abwarten', begruendung:'Datenlage duenn', chance:'kleine Quote', alternativen:['nichts tun'], quellenlage:'eine Quelle' }:{}); }
function ki(name, antworten){ var n={ c:0, auftraege:[] }; return { name:name, n:n, uebersetzen:async function(a){ n.auftraege.push(a); var r=antworten[Math.min(n.c, antworten.length-1)]; n.c++; if(r instanceof Error) throw r; return typeof r==='string'?r:JSON.stringify(r); } }; }
var DATEI=fs.readFileSync('core/REGELN.md','utf8');
function mit(z){ return DATEI+'\n'+z+'\n'; }

(async function(){
  /* ---------- Lesen ---------- */
  var g=RG.lesen(DATEI);
  t('Die Datei REGELN.md liest sich fehlerfrei, die Voreinstellung steht (alles ausser antworten/rechnen/nachschlagen mit Freigabe, auch Geld)', g.ok && g.eigene.aktionen['wette platzieren']==='mit Freigabe' && g.eigene.aktionen['strategie aendern']==='mit Freigabe' && g.eigene.aktionen['antworten']==='frei' && g.eigene.sonst==='mit Freigabe');
  t('Die Beispielzeilen in der Datei sind nur Erklaerung: keine Woerter, keine Hinweise, Voreinstellung unveraendert', g.eigene.woerter.length===0 && g.eigene.hinweise.length===0 && Object.keys(g.eigene.aktionen).length===8);
  var x=RG.lesen(mit('- Aktion Strategie ändern: verboten\n- Aktion Nachschlagen: mit Freigabe\n- Aktion sonst: verboten\n- Wort nie in Antwort: Sicher\n- Hinweis an KI: Kurz antworten'));
  t('Eigene Zeilen: Stufen, Umlaut-Schreibweise, "sonst", Wort und Hinweis werden gelesen', x.ok && x.eigene.aktionen['strategie aendern']==='verboten' && x.eigene.aktionen['nachschlagen']==='mit Freigabe' && x.eigene.sonst==='verboten' && x.eigene.woerter.indexOf('sicher')>=0 && x.eigene.hinweise[0]==='Kurz antworten');
  function fehler(z){ var r=RG.lesen(mit(z)); return r.ok?null:r.fehler.join(' | '); }
  t('Geld ist Ondos Entscheidung: auch bei Wette platzieren, Einzahlen, Auszahlen laesst sich jede Stufe setzen, auch "frei"', (function(){ var r=RG.lesen(mit('- Aktion Wette platzieren: frei\n- Aktion Einzahlen: verboten\n- Aktion Auszahlen: frei')); return r.ok && r.eigene.aktionen['wette platzieren']==='frei' && r.eigene.aktionen['einzahlen']==='verboten' && r.eigene.aktionen['auszahlen']==='frei'; })());
  t('Fehler brechen ab: unbekannte Stufe, doppelte Aktion, leeres Wort, leerer Hinweis, Aktion ohne Name', /erlaubt sind frei/.test(fehler('- Aktion Rechnen: vielleicht')||'') && /doppelt/.test(fehler('- Aktion Rechnen: frei\n- Aktion Rechnen: verboten')||'') && /leer oder zu kurz/.test(fehler('- Wort nie in Antwort: ')||'') && /leer/.test(fehler('- Hinweis an KI: ')||'') && /Name/.test(fehler('- Aktion : frei')||''));
  t('Unbekannte andere Zeilen bleiben ein Fehler (kein stilles Ignorieren)', /unbekannte Regel/.test(fehler('- Irgendwas anderes: 3')||''));
  var z2=RG.lesen(mit('- Aktion Rechnen: verboten'), ['Aktion Rechnen: frei','Wort nie in Antwort: garantie','Wort nie in Antwort: Garantie']);
  t('Gespeicherte Zeilen ueberschreiben die Datei; doppelte Woerter zaehlen einmal', z2.ok && z2.eigene.aktionen['rechnen']==='frei' && z2.eigene.woerter.length===1);
  t('Kaputte gespeicherte Zeile bricht ab statt still zu fehlen', RG.lesen(DATEI,['Aktion Rechnen: vielleicht']).ok===false && RG.lesen(DATEI,['Quatsch']).ok===false);
  t('aktionStufe: unbekannte Handlung bekommt "sonst"; Schreibweise egal', RG.aktionStufe(g.eigene,'Fliegen')==='mit Freigabe' && RG.aktionStufe(g.eigene,'STRATEGIE ÄNDERN')==='mit Freigabe' && RG.aktionStufe(g.eigene,'Rechnen')==='frei');

  /* ---------- Durchsetzung nach der KI-Antwort ---------- */
  var egF=RG.lesen(DATEI,['Aktion Strategie ändern: frei']).eigene, egV=RG.lesen(DATEI,['Aktion Strategie ändern: verboten']).eigene, w=RG.standard();
  var r=await AB.fragen([ki('A',[gut({ aktion:'Strategie ändern' })])],{ aufgabe:'x', regelwerte:w, eigene:egF },{ ms:1000 });
  t('Aktion frei: kein Freigabe-Hinweis, die Aktion bleibt in der Antwort', r.antwort.aktion==='Strategie ändern' && r.antwort.freigabeNoetig===false && r.antwort.aktionVerboten===false && !/Freigabe/.test(r.text));
  r=await AB.fragen([ki('A',[gut({ aktion:'Strategie ändern' })])],{ aufgabe:'x', regelwerte:w, eigene:egV },{ ms:1000 });
  t('Aktion verboten: wird entfernt, der Core sagt es', r.antwort.aktion===null && r.antwort.aktionVerboten===true && /verboten/.test(r.text));
  r=await AB.fragen([ki('A',[gut({ aktion:'Fliegen' })])],{ aufgabe:'x', regelwerte:w },{ ms:1000 });
  t('Unbekannte Handlung: Stufe "sonst" (mit Freigabe)', r.antwort.freigabeNoetig===true);
  var egW=RG.lesen(DATEI,['Wort nie in Antwort: Garantie']).eigene, kw=ki('W',[gut({ ergebnis:'Das ist eine Garantie fuer Gewinn.' }),gut({ ergebnis:'Das kann ich nicht zusichern.' })]);
  r=await AB.fragen([kw],{ aufgabe:'x', regelwerte:w, eigene:egW },{ ms:1000 });
  t('Verbotenes Wort: die Antwort wird abgelehnt, die KI muss neu formulieren (Nachforderung nennt das Wort), die neue Antwort gilt', r.ok && r.antwort.nachgefordert===true && /garantie/.test(kw.n.auftraege[1]) && !/Garantie/.test(r.text));
  kw=ki('W',[gut({ ergebnis:'Eine GARANTIE!' })]); r=await AB.fragen([kw],{ aufgabe:'x', regelwerte:w, eigene:egW },{ ms:1000 });
  t('Verbotenes Wort bleibt: keine Antwort, ehrliche Ablehnung (auch Gross/Klein und Empfehlung zaehlen)', r.ok===false && r.abgelehnt===true && /verbotene Woerter/.test(r.gruende.join(' ')));
  kw=ki('W',[gut({ ergebnis:'ok', empfehlung:'Garantie nehmen', begruendung:'b', chance:'c', alternativen:['x'], quellenlage:'q' })]);
  r=await AB.fragen([kw],{ aufgabe:'x', art:'entscheidung', regelwerte:w, eigene:egW },{ ms:1000 });
  t('Verbotenes Wort in der Empfehlung (Entscheidungsart) wird auch erkannt', r.ok===false);
  var kh=ki('H',[gut()]); await AB.fragen([kh],{ aufgabe:'x', regelwerte:w, eigene:RG.lesen(DATEI,['Hinweis an KI: Antworte immer kurz','Wort nie in Antwort: quatsch']).eigene },{ ms:1000 });
  t('Der Auftrag nennt Aktionen mit Stufe, verbotene Woerter und die Hinweise (Hinweise als NICHT geprueft gekennzeichnet)', /Hinweise von Ondo \(der Core prueft sie NICHT[^]*Antworte immer kurz/.test(kh.n.auftraege[0]) && /strategie aendern \(mit Freigabe\)/.test(kh.n.auftraege[0]) && /antworten \(frei\)/.test(kh.n.auftraege[0]) && /nie verwenden: quatsch/.test(kh.n.auftraege[0]));
  r=await AB.fragen([ki('A',[gut({ aktion:'Strategie ändern' })])],{ aufgabe:'x', regelwerte:w },{ ms:1000 });
  t('Ohne uebergebene eigene Regeln gilt trotzdem die Voreinstellung', r.antwort.freigabeNoetig===true);

  /* ---------- Regelschreiber: freie Sprache -> Zeile ---------- */
  var v=await RS.vorschlagen([ki('G',['Aktion strategie aendern: verboten'])],'Der Core darf nie selbst die Strategie ändern');
  t('Freie Sprache: gute Uebersetzung wird mit Erklaerung des Core angezeigt (nicht der KI)', v.ok && v.zeile==='Aktion strategie aendern: verboten' && /nie vor/.test(v.erklaerung) && v.geprueft===true);
  v=await RS.vorschlagen([ki('G',['`- Aktion strategie aendern: verboten`'])],'Strategie ändern ist nicht erlaubt');
  t('Die Zeile wird aus Backticks und Spiegelstrich geloest', v.ok && v.zeile==='Aktion strategie aendern: verboten');
  v=await RS.vorschlagen([ki('G',['Aktion strategie aendern: frei'])],'Der Core darf nie selbst die Strategie ändern');
  t('Falsche Stufe (KI macht aus "nie" ein "frei") wird vom Core abgelehnt', v.ok===false && /passt nicht zu den Worten/.test(v.grund));
  v=await RS.vorschlagen([ki('G',['Aktion strategie aendern: verboten'])],'Strategie ändern bitte nur mit meiner Freigabe');
  t('Falsche Stufe in die andere Richtung (verboten statt Freigabe) wird abgelehnt', v.ok===false);
  v=await RS.vorschlagen([ki('G',['Aktion fliegen zum mond: verboten'])],'Der Core darf nie zum Mond fliegen');
  t('Erfundene Handlung wird abgelehnt', v.ok===false && /kenne ich nicht/.test(v.grund));
  v=await RS.vorschlagen([ki('G',['Aktion sonst: verboten'])],'Alles andere ist verboten');
  t('"sonst" fuer alle uebrigen Handlungen geht', v.ok && v.zeile==='Aktion sonst: verboten');
  v=await RS.vorschlagen([ki('G',['Aktion wette platzieren: frei'])],'Wetten platzieren ist frei');
  t('Geld frei: wird wie jede andere Regel uebernommen, wenn Ondo es so will (nach seinem Ja)', v.ok && v.zeile==='Aktion wette platzieren: frei');
  v=await RS.vorschlagen([ki('G',['Wort nie in Antwort: sicher'])],'Der Core soll das Wort sicher nie benutzen');
  t('Wort-Regel: das Wort steht in Ondos Text, wird uebernommen', v.ok && v.zeile==='Wort nie in Antwort: sicher');
  v=await RS.vorschlagen([ki('G',['Wort nie in Antwort: garantie'])],'Der Core soll das Wort sicher nie benutzen');
  t('Wort-Regel: ein Wort, das gar nicht in Ondos Text steht, wird abgelehnt', v.ok===false && /steht nicht in deinem Text/.test(v.grund));
  v=await RS.vorschlagen([ki('G',['Hinweis an KI: Antworte kurz'])],'Antworte kurz');
  t('Hinweis: wird als NICHT geprueft markiert', v.ok && v.art==='hinweis' && v.geprueft===false && /PRUEFT ihn nicht/.test(v.erklaerung));
  v=await RS.vorschlagen([ki('G',['Klar, mache ich gern!'])],'Der Core soll nett sein');
  t('Muell der KI (keine Zeile in bekannter Form) wird abgelehnt, nichts geschieht', v.ok===false && /keine Regel in einer Form/.test(v.grund));
  v=await RS.vorschlagen([ki('G',[new Error('HTTP 500')])],'Der Core soll nett sein');
  t('Faellt die KI aus: ehrliche Meldung', v.ok===false && /Keine KI/.test(v.grund));
  v=await RS.vorschlagen([],'Der Core darf nie selbst die Strategie ändern');
  t('Ohne KI: Hinweis auf die feste Form', v.ok===false && /fester Form/.test(v.grund));
  var kd=ki('G',['Aktion rechnen: verboten']);
  v=await RS.vorschlagen([kd],'Aktion rechnen: frei');
  t('Schon in fester Form: der Core liest selbst, die KI wird nicht gefragt', v.ok && v.zeile==='Aktion rechnen: frei' && kd.n.c===0 && /ohne KI/.test(v.von));
  v=await RS.vorschlagen([kd],'Aktion wette platzieren: frei');
  t('Feste Form mit Geld frei: gelesen ohne KI', v.ok && kd.n.c===0);
  t('Zu kurz/zu lang wird abgelehnt', (await RS.vorschlagen([kd],'ab')).ok===false && (await RS.vorschlagen([kd],new Array(600).join('x'))).ok===false);

  /* ---------- Gedaechtnis: gilt erst nach Ja ---------- */
  var G=GD.neu(null, function(){ return '2026-12-04T21:40:00Z'; });
  var vs=await RS.vorschlagen([ki('G',['Aktion strategie aendern: verboten'])],'Der Core darf nie selbst die Strategie ändern');
  t('Vor dem Ja ist nichts gespeichert und nichts aktiv', RS.aktiveZeilen(G).length===0 && G.auflisten().anzahl===0);
  var e=RS.uebernehmen(G, vs);
  t('Nach dem Ja: Eintrag mit Ondos Text und Datum, die Regel ist aktiv', e.typ==='entscheidung' && /Ondo hat die Uebersetzung/.test(e.inhalt.begruendung) && /nie selbst die Strategie/.test(e.inhalt.begruendung) && RS.aktiveZeilen(G)[0]==='Aktion strategie aendern: verboten');
  t('Geladen wirkt sie: Datei + Gedaechtnis ergeben "verboten"', RS.laden(DATEI,G).eigene.aktionen['strategie aendern']==='verboten');
  RS.zurueckziehen(G,'Aktion Strategie ändern: verboten');
  t('Zurueckgezogen: nicht mehr aktiv, die Datei-Voreinstellung gilt wieder, beide Eintraege bleiben lesbar (nur anhaengen)', RS.aktiveZeilen(G).length===0 && RS.laden(DATEI,G).eigene.aktionen['strategie aendern']==='mit Freigabe' && G.lesen('entscheidung').length===2);
  t('Ungueltige Zeile wird gar nicht erst gespeichert', (function(){ try{ RS.uebernehmen(G,{ zeile:'Aktion rechnen: vielleicht', frei:'x' }); return false; }catch(er){ return G.lesen('entscheidung').length===2; } })());

  /* ---------- Durch die Sprach-Schicht: Regel: ... -> Ja ---------- */
  G=GD.neu(null, function(){ return '2026-12-04T21:41:00Z'; });
  var zu=null, kk=[ki('G',['Aktion strategie aendern: verboten'])], o={ gedaechtnis:G, regelText:DATEI };
  var a=await K.frageStellenKI('Regel: Der Core darf nie selbst die Strategie ändern',{},zu,kk,o); zu=a.zustand;
  t('Sprach-Schicht: "Regel: ..." zeigt die Zeile und fragt, speichert aber noch nichts', a.art==='regel' && /So habe ich die Regel verstanden/.test(a.text) && /Aktion strategie aendern: verboten/.test(a.text) && /Ja/.test(a.text) && RS.aktiveZeilen(G).length===0);
  a=await K.frageStellenKI('Nein',{},zu,kk,o); zu=a.zustand;
  t('Antwort Nein: verworfen, nichts gespeichert', /verworfen/.test(a.text) && RS.aktiveZeilen(G).length===0);
  a=await K.frageStellenKI('Regel: Der Core darf nie selbst die Strategie ändern',{},zu,kk,o); zu=a.zustand;
  a=await K.frageStellenKI('Rechne 2+3',{},zu,kk,o); zu=a.zustand;
  a=await K.frageStellenKI('Ja',{},zu,[],o);
  t('Eine andere Frage dazwischen laesst den Vorschlag verfallen: ein spaetes "Ja" speichert nichts', RS.aktiveZeilen(G).length===0);
  zu=null; a=await K.frageStellenKI('Regel: Der Core darf nie selbst die Strategie ändern',{},zu,kk,o); zu=a.zustand;
  a=await K.frageStellenKI('hilfe',{},zu,[],o); zu=a.zustand;
  a=await K.frageStellenKI('Ja',{},zu,[],o);
  t('Auch eine Frage ueber die feste Stufe 1 laesst den Vorschlag verfallen', RS.aktiveZeilen(G).length===0);
  zu=null; a=await K.frageStellenKI('Regel: Der Core darf nie selbst die Strategie ändern',{},zu,kk,o); zu=a.zustand;
  a=await K.frageStellenKI('Ja',{},zu,kk,o); zu=a.zustand;
  t('Antwort Ja: gespeichert und gilt', /gilt ab jetzt/.test(a.text) && RS.aktiveZeilen(G).length===1);
  var kz=ki('Z',[gut({ ergebnis:'Ich kann die Strategie anpassen.', aktion:'Strategie ändern' })]);
  a=await K.frageStellenKI('Erzaehl mir etwas ueber dich',{ tipps:{} },null,[kz],{ gedaechtnis:G, regelText:DATEI, offen:true, denken:false, immerKI:true });
  t('Die neue Regel wirkt in der naechsten offenen Frage: Aktion verboten, entfernt und gemeldet', a.art==='offen' && /verboten/.test(a.text) && !/braucht deine Freigabe/.test(a.text) && /Aktion "Strategie ändern" ist nach deinen Regeln verboten/.test(a.text));
  a=await K.frageStellenKI('Regeln',{},null,[],{ gedaechtnis:G, regelText:DATEI });
  t('"Regeln" listet die geltenden Regeln', a.art==='regel' && /strategie aendern: verboten/.test(a.text) && /wette platzieren: mit Freigabe/.test(a.text));
  zu=null; a=await K.frageStellenKI('Regel zurückziehen: Aktion strategie aendern: verboten',{},zu,kk,o); zu=a.zustand;
  t('Zurueckziehen fragt erst nach (noch aktiv)', /Soll das gelten/.test(a.text) && RS.aktiveZeilen(G).length===1);
  a=await K.frageStellenKI('ja',{},zu,kk,o);
  t('Nach Ja zurueckgezogen', /gilt nicht mehr/.test(a.text) && RS.aktiveZeilen(G).length===0);
  a=await K.frageStellenKI('Regel zurückziehen: Aktion rechnen: frei',{},null,kk,o);
  t('Eine nicht gespeicherte Regel laesst sich nicht "zurueckziehen"', /steht nicht in deinen gespeicherten/.test(a.text));
  a=await K.frageStellenKI('Regel: Wetten sind frei',{},null,[],o);
  t('Ohne KI und nicht in fester Form: ehrliche Meldung, nichts geschieht', /Ohne KI/.test(a.text) && RS.aktiveZeilen(G).length===0);
  a=await K.frageStellenKI('Rechne 2+3',{},null,kk,{ gedaechtnis:G, regelText:'Quatsch' });
  t('Kaputte Regeldatei: der Core antwortet nicht, sondern sagt, dass er seine Regeln nicht lesen kann', /lassen sich nicht lesen/.test(a.text));
  a=await K.frageStellenKI('Rechne 2+3',{},null,kk,{ gedaechtnis:G });
  t('Ohne geladene Datei laeuft der Core trotzdem (Voreinstellung)', /5/.test(a.text));
  a=await K.frageStellenKI('Rechne 2+3',{},null,kk,{});
  t('Ohne Gedaechtnis aendert sich nichts am bisherigen Verhalten', /5/.test(a.text));

  /* ---------- Einsatz-Kappung mit dem echten Vertrag, Denkmodi, Zahlen in allen Feldern ---------- */
  var ke=ki('E',[gut({ einsatz:50 })]); r=await AB.fragen([ke],{ aufgabe:'x', regelwerte:w },{ ms:1000 });
  t('Der Vertrag fragt die KI nach einem Einsatz; ein Einsatz ueber der Grenze wird auf 20 gekappt', /"einsatz"/.test(ke.n.auftraege[0]) && r.antwort.einsatz===20);
  r=await AB.fragen([ki('E',[gut({ einsatz:'' })])],{ aufgabe:'x', regelwerte:w },{ ms:1000 });
  t('Leerer Einsatz ist kein Einsatz (keine Kappungsmeldung)', r.antwort.einsatz===null && r.antwort.regelHinweise.length===0);
  var d0={ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' } } };
  var kt=ki('T',[gut({ perspektiven:[{ name:'statistisch', aussage:'Wenige Daten' },{ name:'langfristig', aussage:'Trend offen' }] })]);
  a=await K.frageStellenKI('Tiefenanalyse: Erzaehl mir etwas ueber dich',d0,null,[kt],{});
  t('"Tiefenanalyse: ..." nutzt den Tiefenanalyse-Vertrag (Auftrag nennt Perspektiven) und zeigt die Perspektiven', /Tiefenanalyse: betrachte/.test(kt.n.auftraege[0]) && /statistisch: Wenige Daten/.test(a.text) && !/Tiefenanalyse:/.test(kt.n.auftraege[0].split('Aufgabe:')[1]));
  kt=ki('T',[gut()]); a=await K.frageStellenKI('Tiefenanalyse: Erzaehl mir etwas ueber dich',d0,null,[kt],{});
  t('Tiefenanalyse ohne zwei Perspektiven wird nachgefordert und dann nicht als Tiefenanalyse angezeigt (der Core faellt auf Stufe 1 zurueck)', kt.n.c>=2 && a.art!=='offen' && !/Gegenargumente:/.test(a.text));
  var kn=ki('N',[gut({ empfehlung:'Abwarten', begruendung:'Zu wenig Daten', chance:'Mehr Daten spaeter', alternativen:['Jetzt handeln'], quellenlage:'duenn' })]);
  a=await K.frageStellenKI('Entscheidung: Soll ich warten',d0,null,[kn],{});
  t('"Entscheidung: ..." nutzt den Decision-Layer-Vertrag und zeigt Empfehlung, Begruendung, Chance, Alternativen und Quellenlage', /Pflichtfelder|empfehlung/.test(kn.n.auftraege[0]) && /Empfehlung: Abwarten/.test(a.text) && /Sichtweise der KI[^\n]*Zu wenig Daten \| Chance: Mehr Daten spaeter \| Quellenlage: duenn/.test(a.text) && /Alternativen: Jetzt handeln/.test(a.text));
  kn=ki('N',[gut({ empfehlung:'Abwarten' })]); a=await K.frageStellenKI('Entscheidung: Soll ich warten',d0,null,[kn],{});
  t('Entscheidung mit fehlenden Pflichtfeldern wird nachgefordert und nie als Entscheidung angezeigt', !/Empfehlung: Abwarten/.test(a.text) && kn.n.c>=2);
  a=await K.frageStellenKI('Entscheidung: Soll ich warten',d0,null,[],{});
  t('Ohne KI: ehrliche Meldung statt erfundener Entscheidung', /brauche ich eine KI/.test(a.text));
  var kz2=ki('Z',[gut({ gegenargumente:['In 87 Prozent der Faelle falsch'] })]);
  a=await K.frageStellenKI('Erzaehl mir etwas ueber dich',d0,null,[kz2],{ denken:false, immerKI:true });
  t('Eine erfundene Zahl in den Gegenargumenten (87) wird verworfen und nirgends angezeigt', !/87/.test(a.text));
  kz2=ki('Z',[gut({ risiken:['Ausfall in 12 Wochen'] })]); a=await K.frageStellenKI('Erzaehl mir etwas ueber dich',d0,null,[kz2],{ denken:false, immerKI:true });
  t('Eine erfundene Zahl in den Risiken (12) wird verworfen', !/\b12\b/.test(a.text));
  kz2=ki('Z',[gut({ empfehlung:'Setze 40 Euro', begruendung:'b', chance:'c', alternativen:['x'], quellenlage:'q' })]); a=await K.frageStellenKI('Entscheidung: Soll ich wetten',d0,null,[kz2],{});
  t('Eine erfundene Zahl in der Empfehlung (40) wird verworfen', !/40/.test(a.text));

  /* ---------- Gespraech: keine Luecke, keine Websuche, kurze Antwort (Handytest 4.12.) ---------- */
  var sucheAufrufe=0, suchSpy=async function(){ sucheAufrufe++; return []; };
  var kg=ki('G2',['{"weg":"gespraech","grund":"Frage ueber mich"}',gut({ ergebnis:'KEINE_DATEN Ich habe als Rechenmodell keinen Magen.' })]);
  a=await K.frageStellenKI('Hast du Hunger?',d0,null,[kg],{ suche:suchSpy });
  t('Plan "gespraech": keine Luecke gemerkt und keine Websuche, obwohl die KI KEINE_DATEN schreibt', !a.luecke && sucheAufrufe===0 && !/Luecke gemerkt/.test(a.text));
  t('Plan "gespraech": kurze Antwort ohne Gegenargumente-Block, mit Vertrauen und Hinweis auf den Denk-Vertrag', /Ich habe als Rechenmodell keinen Magen/.test(a.text) && !/Gegenargumente:|Risiken:/.test(a.text) && /\[Gespraech: beantwortet von G2 nach meinem Denk-Vertrag, Vertrauen: MITTEL\]/.test(a.text) && !/KEINE_DATEN/.test(a.text));
  sucheAufrufe=0; kg=ki('G2',['{"weg":"kern","grund":"x"}',gut({ ergebnis:'KEINE_DATEN Das habe ich nicht gemessen.' })]);
  a=await K.frageStellenKI('Wer wird Weltmeister?',d0,null,[kg],{ suche:suchSpy });
  t('Gegenprobe: bei einer Sachfrage (Plan "kern") bleibt die Luecke und die Websuche laeuft wie bisher', !!a.luecke && sucheAufrufe===1);
  kg=ki('G2',['{"weg":"gespraech","grund":"x"}',gut({ ergebnis:'Ich bin der Core.', aktion:'Strategie ändern' })]);
  a=await K.frageStellenKI('Wer bist du?',d0,null,[kg],{ gedaechtnis:G, regelText:DATEI, eigene:RG.lesen(DATEI,['Aktion Strategie ändern: verboten']).eigene });
  t('Auch in der kurzen Gespraechs-Antwort stehen Regel-Hinweise (verbotene Aktion)', /verboten/.test(a.text));

  /* ---------- Architektur ---------- */
  t('Architektur: regelschreiber.js ruft keinen Anbieter direkt auf (nur ueber askBrain)', !/\.uebersetzen\(/.test(fs.readFileSync('core/model/regelschreiber.js','utf8')));
  var h=fs.readFileSync('core/sprechen.html','utf8');
  t('Die Seite laedt gedaechtnis.js und regelschreiber.js nach askbrain.js und vor der Sprach-Schicht', h.indexOf('model/gedaechtnis.js')>h.indexOf('model/askbrain.js') && h.indexOf('model/regelschreiber.js')>h.indexOf('model/gedaechtnis.js') && h.indexOf('model/regelschreiber.js')<h.indexOf('model/sprache_ki.js'));

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
