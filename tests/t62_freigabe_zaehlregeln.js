/* Freigabe-Dialog und Zaehlregeln (Architektur Abschnitt 5). Gegenproben: Ja ohne offene Frage vermerkt nichts, Zaehlregeln gelten im Code, nichts wird ausgefuehrt. */
var FG=require('../core/model/freigabe.js'), GD=require('../core/model/gedaechtnis.js'), K=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js'), RG=require('../core/regeln.js'), fs=require('fs');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var ENT={ empfehlung:'Wette platzieren', begruendung:'Quote passt', chance:'kleine Chance', alternativen:['nichts tun'], quellenlage:'eine Quelle' };
function gut(x){ return Object.assign({ ergebnis:'Ich schlage eine Wette vor.', fakten:['Quelle nennt Quote'], annahmen:[], gegenargumente:['Stichprobe klein'], risiken:['Verlust'], vertrauen:'MITTEL', vertrauen_gruende:['+ im Kontext','- eine Quelle'], quellen:['Kontext'] }, ENT, x||{}); }
function ki(name, antw){ var n={ c:0, auftraege:[] }; return { name:name, n:n, uebersetzen:async function(a){ n.auftraege.push(a); var r=antw[Math.min(n.c, antw.length-1)]; n.c++; return typeof r==='string'?r:JSON.stringify(r); } }; }
var WERTE=RG.lesen(fs.readFileSync('core/REGELN.md','utf8')).werte;
var QUOTE_OK={ quelle:'test', markt:'h2h', abgerufenUtc:'2026-12-06T09:00:00Z', anstossUtc:'2026-12-06T18:00:00Z', heim:2.1, remis:3.4, gast:3.5 };
var TAG='2026-12-06T10:00:00Z', uhr=function(){ return TAG; };
function st(){ return { lexikon:SP.neuesLexikon(), offen:null }; }
async function frage(text, zustand, g, kette, extra){ return K.frageStellenKI(text, {}, zustand, kette||[], Object.assign({ quote:QUOTE_OK, gedaechtnis:g, regelText:fs.readFileSync('core/REGELN.md','utf8'), jetzt:new Date(TAG), offen:true, immerKI:true, nachpruefen:false, denken:false }, extra||{})); }

(async function(){
  /* ---- Zaehlregeln pur ---- */
  var g0=GD.neu(null, uhr), w=Object.assign({}, WERTE, { maxFreigabenTag:2, maxEinsatzTag:30 });
  t('Voreinstellung: beide Zaehlregeln aus (0), Ondo entscheidet', WERTE.maxFreigabenTag===0 && WERTE.maxEinsatzTag===0);
  var z=FG.zaehlregeln(WERTE, FG.tagesStand(g0, TAG), 500);
  t('Ohne Grenze: Einsatz bleibt unveraendert (die Einzelgrenze maxEinsatz kappt woanders)', z.einsatz===500 && !z.hinweise.length && !z.gesperrt);
  t('Tagesstand leer', JSON.stringify(FG.tagesStand(g0, TAG))==='{"tag":"2026-12-06","anzahl":0,"summe":0}');
  g0.schreiben('entscheidung',{ text:'Freigabe erteilt: wette platzieren', begruendung:'x', freigabe:true, erteilt:true, aktion:'wette platzieren', einsatz:20 });
  g0.schreiben('entscheidung',{ text:'Freigabe abgelehnt: wette platzieren', begruendung:'x', freigabe:true, erteilt:false, aktion:'wette platzieren', einsatz:0 });
  g0.schreiben('entscheidung',{ text:'Kein Echtgeld', begruendung:'x' });
  g0.schreiben('entscheidung',{ text:'Freigabe abgelehnt: x', begruendung:'x', freigabe:true, erteilt:false, aktion:'x', einsatz:10 });
  var s=FG.tagesStand(g0, TAG);
  t('Zaehlen: nur ERTEILTE Freigaben mit Einsatz des heutigen Tages (abgelehnte und normale Entscheidungen zaehlen nicht)', s.anzahl===1 && s.summe===20);
  t('Anderer Tag: gestern Erteiltes zaehlt heute nicht', FG.tagesStand(g0, '2026-12-07T01:00:00Z').anzahl===0);
  z=FG.zaehlregeln(w, s, 25);
  t('Gesamteinsatz je Tag: 25 Euro bei schon 20 von 30 werden auf 10 gekappt und gemeldet', z.einsatz===10 && !z.gesperrt && /auf 10 gekappt/.test(z.hinweise[0]));
  z=FG.zaehlregeln(w, { anzahl:1, summe:30 }, 5);
  t('Tagesgrenze Euro erreicht: gesperrt, Einsatz 0', z.gesperrt && z.einsatz===0 && /Zaehlregel/.test(z.hinweise[0]));
  z=FG.zaehlregeln(w, { anzahl:2, summe:4 }, 5);
  t('Zahl der Freigaben erreicht: gesperrt', z.gesperrt && /hoechstens 2 je Tag/.test(z.hinweise[0]));
  t('Ohne Einsatz greift keine Zaehlregel', !FG.zaehlregeln(w, { anzahl:9, summe:999 }, 0).gesperrt && !FG.zaehlregeln(w, { anzahl:9, summe:999 }, null).gesperrt);

  /* ---- Dialog ueber die Sprach-Schicht ---- */
  var g=GD.neu(null, uhr), zus=st();
  var kv=ki('V',[gut({ aktion:'wette platzieren', einsatz:'15' })]);
  var o=await frage('Soll ich auf Bayern wetten?', zus, g, [kv]);
  t('Vorschlag mit Aktion "mit Freigabe": der Core fragt nach Freigabe und fuehrt nichts aus', /Freigabe noetig: "wette platzieren" mit 15 Euro Einsatz/.test(o.text) && /Ich fuehre nichts selbst aus/.test(o.text) && o.zustand.freigabeOffen && o.zustand.freigabeOffen.einsatz===15);
  t('Noch nichts vermerkt, solange Ondo nicht geantwortet hat', g.lesen('entscheidung').length===0);
  var o2=await frage('Ja', o.zustand, g);
  t('"Ja": Freigabe wird mit Datum im Gedaechtnis vermerkt, der Core fuehrt nichts selbst aus', o2.art==='freigabe' && /Vermerkt: Freigabe erteilt/.test(o2.text) && /nicht selbst aus/.test(o2.text) && g.lesen('entscheidung').length===1 && g.lesen('entscheidung')[0].inhalt.erteilt===true && g.lesen('entscheidung')[0].inhalt.einsatz===15 && /^2026-12-06/.test(g.lesen('entscheidung')[0].zeit));
  t('Danach ist der Dialog erledigt (kein zweites Ja vermerkt etwas)', !o2.zustand.freigabeOffen);
  var o3=await frage('Ja', o2.zustand, g);
  t('Gegenprobe: "Ja" ohne offene Frage vermerkt NICHTS', g.lesen('entscheidung').length===1 && o3.art!=='freigabe');

  var gN=GD.neu(null, uhr), kn=ki('N',[gut({ aktion:'wette platzieren', einsatz:'15' })]);
  var p=await frage('Soll ich auf Bayern wetten?', st(), gN, [kn]);
  var p2=await frage('Freigabe Nein', p.zustand, gN);
  t('"Freigabe Nein": Ablehnung wird vermerkt, erteilt=false, es zaehlt nicht fuer die Tagesgrenze', /keine Freigabe/.test(p2.text) && gN.lesen('entscheidung')[0].inhalt.erteilt===false && FG.tagesStand(gN, TAG).anzahl===0);
  var gV=GD.neu(null, uhr), kw=ki('W',[gut({ aktion:'wette platzieren', einsatz:'15' })]);
  var q=await frage('Soll ich auf Bayern wetten?', st(), gV, [kw]);
  var q2=await frage('Wie ist das Wetter?', q.zustand, gV, []);
  t('Andere Frage statt Ja/Nein: der Dialog verfaellt, nichts wird vermerkt', gV.lesen('entscheidung').length===0 && !(q2.zustand&&q2.zustand.freigabeOffen));
  var q3=await frage('Ja', q2.zustand, gV);
  t('Der offene Dialog ist im Zustand selbst geloescht, nicht nur nicht weitergereicht', !q.zustand.freigabeOffen);
  t('Gegenprobe: nach verfallenem Dialog vermerkt ein spaeteres "Ja" nichts', gV.lesen('entscheidung').length===0);

  /* freie Aktion: kein Dialog; verbotene: kein Dialog */
  var kf=ki('F',[gut({ aktion:'antworten' })]); var f=await frage('Soll ich antworten?', st(), GD.neu(null, uhr), [kf]);
  t('Freie Aktion: kein Freigabe-Dialog', !f.zustand.freigabeOffen && !/Freigabe noetig/.test(f.text));
  var gW=GD.neu(null, uhr), kz=ki('Z',[gut({ aktion:'wette platzieren', einsatz:'15' })]);
  t('Ohne Gedaechtnis kein Dialog (nichts zum Vermerken), der Hinweis "braucht Freigabe" bleibt', (await K.frageStellenKI('Soll ich auf Bayern wetten?',{},st(),[ki('K',[gut({ aktion:'wette platzieren', einsatz:'15' })])],{ offen:true, immerKI:true, nachpruefen:false, denken:false, regelwerte:WERTE })).zustand.freigabeOffen==null);

  /* ---- Zaehlregeln im Dialog: Tagesgrenze ---- */
  var gT=GD.neu(null, uhr), zusT=st(), kt=ki('T',[gut({ aktion:'wette platzieren', einsatz:'15' })]);
  var regelT=fs.readFileSync('core/REGELN.md','utf8').replace('keine Grenze): 0\n- Höchster Gesamteinsatz','keine Grenze): 1\n- Höchster Gesamteinsatz');
  var a1=await frage('Soll ich auf Bayern wetten?', zusT, gT, [kt], { regelText:regelT });
  await frage('Ja', a1.zustand, gT, [], { regelText:regelT });
  var a2=await frage('Soll ich auf Dortmund wetten?', st(), gT, [kt], { regelText:regelT });
  t('Tagesgrenze 1 Freigabe: die zweite Wette wird nicht mehr zur Freigabe angeboten, sondern gesperrt und erklaert', !a2.zustand.freigabeOffen && /Zaehlregel: heute sind schon 1 Freigaben/.test(a2.text) && !/Freigabe noetig/.test(a2.text));
  var gE=GD.neu(null, uhr), regelE=fs.readFileSync('core/REGELN.md','utf8').replace('Euro (0 = keine Grenze): 0','Euro (0 = keine Grenze): 20');
  var ke=ki('E',[gut({ aktion:'wette platzieren', einsatz:'15' })]);
  var b1=await frage('Soll ich auf Bayern wetten?', st(), gE, [ke], { regelText:regelE }); await frage('Ja', b1.zustand, gE, [], { regelText:regelE });
  var b2=await frage('Soll ich auf Dortmund wetten?', st(), gE, [ke], { regelText:regelE });
  t('Tageseuro 20: nach 15 Euro wird der naechste Einsatz auf 5 gekappt, gemeldet und so zur Freigabe angeboten', /auf 5 gekappt/.test(b2.text) && b2.zustand.freigabeOffen && b2.zustand.freigabeOffen.einsatz===5);
  /* Stand ist beim Ja noch einmal zu pruefen: zwischenzeitlich anderswo freigegeben */
  var gS=GD.neu(null, uhr), offen={ aktion:'wette platzieren', einsatz:15, frage:'x' };
  gS.schreiben('entscheidung',{ text:'Freigabe erteilt: a', begruendung:'x', freigabe:true, erteilt:true, aktion:'a', einsatz:30 });
  var fe=FG.entscheiden(gS, offen, true, w, TAG);
  t('Ja kommt zu spaet: der Tagesstand wird beim Vermerken noch einmal geprueft, es wird nichts vermerkt', fe.gesperrt===true && gS.lesen('entscheidung').length===1);
  var fe2=FG.entscheiden(GD.neu(null, uhr), offen, true, Object.assign({}, WERTE, { maxEinsatzTag:10 }), TAG);
  t('Ja bei Restgrenze: vermerkt wird der gekappte Einsatz, nicht der angefragte', fe2.erteilt===true && fe2.eintrag.inhalt.einsatz===10);
  t('Ohne Gedaechtnis: ehrlich "nichts vermerkt"', /nichts vermerkt/.test(FG.entscheiden(null, offen, true, WERTE, TAG).text));
  /* Gedaechtnis-Lesen wird nicht mit Freigabe-Eintraegen geflutet */
  var kk=ki('K',[gut({ ergebnis:'Antwort ohne Aktion', aktion:'' , einsatz:''})]);
  await frage('Was gilt fuer meine Einsaetze?', st(), gE, [kk]);
  t('Freigabe-Eintraege gehen nicht als "Vorgaben von Ondo" an die KI', !/Freigabe erteilt/.test(kk.n.auftraege.join('\n')));
  /* Seite laedt das Modul vor der Sprach-Schicht */
  var h=fs.readFileSync('core/sprechen.html','utf8');
  t('Die Seite laedt freigabe.js vor sprache_ki.js', h.indexOf('model/freigabe.js')>0 && h.indexOf('model/freigabe.js')<h.indexOf('model/sprache_ki.js'));
  t('Das Modul fuehrt nichts aus: kein fetch, kein Netz, keine KI', !/fetch\(|XMLHttpRequest|uebersetzen\(/.test(fs.readFileSync('core/model/freigabe.js','utf8')));
  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
