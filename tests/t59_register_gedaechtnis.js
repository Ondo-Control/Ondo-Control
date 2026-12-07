/* Quellen-Register (Architektur Abschnitt 6) und Memory-Schnittstelle (Abschnitt 4). Gegenproben: ueberschreiben, fehlende Pflichtfelder, kaputte Importe. */
var fs=require('fs'), os=require('os'), path=require('path');
var QR=require('../core/model/quellenregister.js'), GD=require('../core/model/gedaechtnis.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function wirft(f){ try{ f(); return null; }catch(e){ return String(e.message); } }

(async function(){
  /* ---------- Quellen-Register ---------- */
  var aufrufe=[], mk=function(name,v,k,antw){ return { name:name, typ:'json', vertrauen:v, kosten:k, rolle:name, holen:async function(f){ aufrufe.push(name); if(antw instanceof Error) throw antw; return antw; } }; };
  var R=QR.neu();
  R.eintragen(mk('websuche','mittel',3,[{t:'w'}])).eintragen(mk('openfootball','mittel',0,[{t:'o'}])).eintragen(mk('brain','hoch',2,[{t:'b'}])).eintragen(mk('forum','niedrig',0,[{t:'f'}]));
  t('Reihenfolge: Vertrauen zuerst, dann Kosten, dann Name', R.reihenfolge().map(function(q){ return q.name; }).join(',')==='brain,openfootball,websuche,forum');
  var r=await R.holen('frage');
  t('Holen: die erste Quelle antwortet, Herkunft und Vertrauen stehen im Ergebnis, die anderen werden nicht gefragt', r.ok && r.herkunft==='brain' && r.vertrauen==='hoch' && aufrufe.join()==='brain' && r.daten[0].t==='b');
  R=QR.neu(); aufrufe=[];
  R.eintragen(mk('a','hoch',0,new Error('HTTP 500'))).eintragen(mk('b','hoch',1,[])).eintragen(mk('c','mittel',0,[{x:1}]));
  r=await R.holen('f');
  t('Rueckfall: a faellt aus, b ist leer, c liefert; jeder Versuch steht im Ergebnis', r.ok && r.herkunft==='c' && r.versucht.length===3 && /ausgefallen: HTTP 500/.test(r.versucht[0].ergebnis) && r.versucht[1].ergebnis==='leer' && r.versucht[2].ergebnis==='ok');
  r=await R.holen('f',null,{ nurBis:'hoch' });
  t('Grenze: mit nurBis "hoch" wird die mittlere Quelle uebersprungen, Ergebnis "nicht gefunden" statt Raten', r.ok===false && r.daten===null && /uebersprungen/.test(r.versucht[2].ergebnis));
  R=QR.neu(); r=await R.holen('f');
  t('Leeres Register: ok false, keine Daten', r.ok===false && r.versucht.length===0);
  t('Eintragen: doppelter Name, fehlende Funktion, ungueltiges Vertrauen, fehlender Name werden abgelehnt',
    /gibt es schon/.test(wirft(function(){ R.eintragen(mk('x','hoch',0,[1])); R.eintragen(mk('x','hoch',0,[1])); })) && /holen/.test(wirft(function(){ R.eintragen({ name:'y', vertrauen:'hoch' }); })) &&
    /vertrauen/.test(wirft(function(){ R.eintragen({ name:'z', vertrauen:'super', holen:function(){} }); })) && /Namen/.test(wirft(function(){ R.eintragen({ vertrauen:'hoch', holen:function(){} }); })));
  R.entfernen('x'); t('Entfernen: Quelle ist danach weg', R.liste().length===0);
  var echt=require('../core/model/quellen.js').alle(async function(){ return {}; });
  R=QR.neu(); echt.forEach(function(q){ R.eintragen({ name:q.name, typ:'treffer', vertrauen:'mittel', kosten:0, holen:q.holen }); });
  t('Die vier vorhandenen Beschaffer (zenodo, github, wikidata, openalex) passen ins Register', R.liste().length===4);

  /* ---------- Memory-Schnittstelle ---------- */
  var tick=0, uhr=function(){ return '2026-12-04T20:'+(10+(tick++))+':00Z'; };
  var G=GD.neu(null, uhr);
  var e1=G.schreiben('entscheidung',{ text:'Kein Echtgeld', begruendung:'kein Vorteil belegt' });
  t('Schreiben: Entscheidung mit Datum und Begruendung, Zeit vom Core gesetzt', e1.id===1 && e1.typ==='entscheidung' && /^2026-12-04/.test(e1.zeit));
  G.schreiben('erfahrung',{ wette:'Spiel 12 Heimsieg', ausgang:'verloren', lehre:'Stichprobe zu klein' });
  var s1=G.schreiben('strategie',{ name:'einsatz', text:'1 Euro je Wette' }), s2=G.schreiben('strategie',{ name:'einsatz', text:'0,50 Euro je Wette' });
  t('Strategie: jede Aenderung ist ein NEUER Eintrag mit hoeherer Version, nichts wird ueberschrieben', s1.version===1 && s2.version===2 && G.lesen('strategie','einsatz').length===2 && G.lesen('strategie','einsatz')[0].inhalt.text==='1 Euro je Wette');
  t('Aktuell: die neueste Strategie-Version, die alte bleibt lesbar', G.aktuell('strategie','einsatz').inhalt.text==='0,50 Euro je Wette' && G.aktuell('strategie','gibtesnicht')===null);
  G.schreiben('praeferenz',{ name:'sprache', wert:'de' });
  var a=G.auflisten(); t('Auflisten: Anzahl gesamt und je Typ', a.anzahl===5 && a.nachTyp.entscheidung===1 && a.nachTyp.strategie===2 && a.nachTyp.praeferenz===1 && a.nachTyp.erfahrung===1);
  t('Pflichtfelder: Eintrag ohne Begruendung/Lehre/Text wird abgelehnt und NICHTS gespeichert', /begruendung/.test(wirft(function(){ G.schreiben('entscheidung',{ text:'x' }); })) && /lehre/.test(wirft(function(){ G.schreiben('erfahrung',{ wette:'a', ausgang:'b' }); })) && /text/.test(wirft(function(){ G.schreiben('strategie',{ name:'n', text:' ' }); })) && G.auflisten().anzahl===5);
  t('Typ: unbekannter Typ wird abgelehnt', /unbekannter Typ/.test(wirft(function(){ G.schreiben('geheimnis',{}); })));
  var kopie=e1.inhalt; kopie.text='geaendert'; t('Unveraenderlich: nachtraegliches Aendern des zurueckgegebenen Objekts aendert den Speicher nicht', G.lesen('entscheidung')[0].inhalt.text==='Kein Echtgeld');

  /* Export / Import (Stufe 2) */
  var datei=G.exportieren(), G2=GD.neu(null, uhr), imp=G2.importieren(datei);
  t('Export/Import: alle 5 Eintraege kommen auf dem neuen Geraet an, Versionen stimmen', imp.neu===5 && G2.aktuell('strategie','einsatz').version===2 && G2.auflisten().anzahl===5);
  imp=G2.importieren(datei); t('Import zweimal: es entstehen keine Doppelten', imp.neu===0 && G2.auflisten().anzahl===5);
  t('Import: kaputte oder fremde Dateien werden abgelehnt', /keine gueltige Datei/.test(wirft(function(){ G2.importieren('{kaputt'); })) && /falsches Format/.test(wirft(function(){ G2.importieren('{"format":"anderes","eintraege":[]}'); })));
  var G3=GD.neu(null, uhr); G3.schreiben('praeferenz',{ name:'sprache', wert:'fr' }); G3.importieren(datei);
  t('Import haengt nur an: ein vorhandener Eintrag bleibt, der importierte kommt als neue Version dazu', G3.lesen('praeferenz','sprache').length===2 && G3.aktuell('praeferenz','sprache').inhalt.wert==='de' && G3.aktuell('praeferenz','sprache').version===2);

  /* Adapter: Datei (Node) und Browser-Speicher */
  var tmp=path.join(os.tmpdir(),'gd_'+process.pid+'.json'); try{ fs.unlinkSync(tmp); }catch(e){}
  var GF=GD.neu(GD.dateiAdapter(fs,tmp), uhr); GF.schreiben('entscheidung',{ text:'a', begruendung:'b' });
  var GF2=GD.neu(GD.dateiAdapter(fs,tmp), uhr);
  t('Datei-Adapter: ein neuer Start liest, was geschrieben wurde', GF2.lesen('entscheidung').length===1 && GF2.lesen('entscheidung')[0].inhalt.text==='a'); try{ fs.unlinkSync(tmp); }catch(e){}
  var ls=(function(){ var m={}; return { getItem:function(k){ return k in m?m[k]:null; }, setItem:function(k,v){ m[k]=v; }, key:function(i){ return Object.keys(m)[i]; }, get length(){ return Object.keys(m).length; } }; })();
  var GW=GD.neu(GD.webAdapter(ls), uhr); GW.schreiben('erfahrung',{ wette:'w', ausgang:'g', lehre:'l' });
  t('Browser-Adapter: localStorage-artiger Speicher, Schluessel mit Vorsatz, Wiederlesen', GD.neu(GD.webAdapter(ls), uhr).lesen('erfahrung').length===1 && GD.webAdapter(ls).schluessel().slice().sort().join(',')==='eintraege,stand');
  var kaputt=GD.speicherAdapter(); kaputt.schreiben('eintraege','{nix'); t('Beschaedigter Speicher: sichtbarer Fehler statt stillem Leeren', /beschaedigt/.test(wirft(function(){ GD.neu(kaputt, uhr).lesen(); })));

  /* ---------- Websuche ueber das Quellen-Register (Punkt 3) ---------- */
  var K=require('../core/model/sprache_ki.js'), AN=require('../core/model/anbieter.js');
  var daten={ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' } } };
  var tr=[{ titel:'Wetter Berlin', url:'https://example.org/w', text:'Morgen 5 Grad und Regen in Berlin.' },{ titel:'Wetter', url:'https://example.net/b', text:'Berlin: 5 Grad, Regen.' }];
  var kiW={ name:'x', uebersetzen:async function(a){ return /Treffer einer Websuche/.test(a)?'Morgen sind es 5 Grad und es regnet.\nQUELLEN: 1,2':'KEINE_DATEN Nicht gemessen.'; } };
  var frageW=function(opt){ return K.frageStellenKI('Wie wird das Wetter morgen?',daten,null,[kiW],Object.assign({ offen:true },opt)); };
  var q1=QR.neu().eintragen({ name:'Tavily', typ:'websuche', vertrauen:'mittel', kosten:1, holen:async function(){ throw new Error('HTTP 432 Kontingent leer'); } })
    .eintragen({ name:'Zweite', typ:'websuche', vertrauen:'niedrig', kosten:0, holen:async function(){ return tr; } });
  var w=await frageW({ quellen:q1 });
  t('Websuche: faellt die erste Quelle aus, antwortet die naechste; Herkunft und Ausfall stehen im Bericht', /5 Grad/.test(w.text) && w.bericht.some(function(b){ return b.name==='Quellen-Register' && /Herkunft Zweite/.test(b.ergebnis) && /Tavily: ausgefallen: HTTP 432/.test(b.ergebnis); }));
  var q2=QR.neu().eintragen({ name:'Teuer', vertrauen:'niedrig', kosten:5, holen:async function(){ return tr; } }).eintragen({ name:'Gut', vertrauen:'mittel', kosten:1, holen:async function(){ return tr; } });
  w=await frageW({ quellen:q2 });
  t('Websuche: das Register fragt die Quelle mit dem hoeheren Vertrauen zuerst', w.bericht.some(function(b){ return b.name==='Quellen-Register' && /Herkunft Gut/.test(b.ergebnis) && !/Teuer/.test(b.ergebnis); }));
  w=await frageW({ suche:async function(){ return tr; } });
  t('Websuche: ein alter opt.suche wird als einzige Quelle ins Register eingetragen (immer ueber das Register)', /5 Grad/.test(w.text) && w.bericht.some(function(b){ return b.name==='Quellen-Register' && /Herkunft Websuche/.test(b.ergebnis); }));
  var q3=QR.neu().eintragen({ name:'Leer', vertrauen:'mittel', kosten:0, holen:async function(){ return []; } });
  w=await frageW({ quellen:q3 });
  t('Websuche: liefert keine Quelle etwas, steht jeder Versuch im Bericht und der Core antwortet ehrlich ohne Treffer-Antwort', !/5 Grad/.test(w.text) && w.bericht.some(function(b){ return b.name==='Quellen-Register' && /keine Quelle lieferte etwas \(Leer: leer\)/.test(b.ergebnis); }));
  var q4=QR.neu().eintragen({ name:'Aus', vertrauen:'mittel', kosten:0, holen:async function(){ throw new Error('HTTP 401'); } });
  w=await frageW({ quellen:q4 });
  t('Websuche: fallen ALLE Quellen aus, meldet der Core einen Ausfall (mit Grund), nicht "keine Treffer"', w.bericht.some(function(b){ return b.name==='Websuche' && /ausgefallen: Aus ausgefallen: HTTP 401/.test(b.ergebnis); }));
  w=await frageW({ quellen:QR.neu() });
  t('Websuche: ein leeres Register startet keine Suche (wie ohne Schluessel)', !w.bericht.some(function(b){ return b.name==='Quellen-Register' || b.name==='Websuche'; }));
  /* Anbieter getrennt von der Sprach-Schicht */
  var src=fs.readFileSync('core/model/sprache_ki.js','utf8'), html=fs.readFileSync('core/sprechen.html','utf8');
  t('Anbieter: die Dienst-Adressen stehen nur in anbieter.js, nicht mehr in der Sprach-Schicht', !/generativelanguage|api\.groq|openrouter\.ai\/api|api\.tavily/.test(src) && /generativelanguage/.test(fs.readFileSync('core/model/anbieter.js','utf8')) && K.DIENSTE===AN.DIENSTE);
  t('Anbieter: die Seite laedt anbieter.js und quellenregister.js vor der Sprach-Schicht', html.indexOf('model/anbieter.js')>0 && html.indexOf('model/quellenregister.js')>0 && html.indexOf('model/anbieter.js')<html.indexOf('model/sprache_ki.js') && html.indexOf('model/quellenregister.js')<html.indexOf('model/sprache_ki.js') && /tavilyQuelle/.test(html));
  var gesendet=[], tq=AN.tavilyQuelle(async function(u,k,b){ gesendet.push([u,k,b]); return { results:[{ title:'T', url:'https://a.de', content:'Inhalt' }] }; },'KEY');
  var tg=await tq.holen('Frage');
  t('Tavily-Quelle: Vertrauen mittel, Kosten 1, Treffer im Register-Format, Schluessel nur im Kopf', tq.vertrauen==='mittel' && tq.kosten===1 && tg[0].titel==='T' && tg[0].text==='Inhalt' && gesendet[0][1].authorization==='Bearer KEY' && JSON.stringify(gesendet[0][2]).indexOf('KEY')<0);

  /* Wikipedia-Quelle */
  var wu=[], wq=AN.wikipediaQuelle(async function(u){ wu.push(u); return { query:{ pages:{ '22':{ title:'Berlin Mitte', index:2, extract:'Mitte ist ein Bezirk.' }, '11':{ title:'Berlin', index:1, extract:'Berlin hat 3,7 Millionen Einwohner.' }, '33':{ title:'Leer', index:3, extract:'' } } } }; });
  var wt=await wq.holen('Wie viele Einwohner hat Berlin? & mehr');
  t('Wikipedia-Quelle: Vertrauen niedrig, kostenlos, Treffer in Suchreihenfolge, leere Auszuege fallen weg', wq.vertrauen==='niedrig' && wq.kosten===0 && wt.length===2 && wt[0].titel==='Berlin' && wt[1].titel==='Berlin Mitte' && wt[0].url==='https://de.wikipedia.org/wiki/Berlin' && /Einwohner/.test(wt[0].text));
  t('Wikipedia-Quelle: Frage wird im Netzpfad kodiert (kein & aus der Frage im Abruf), nur GET-Adresse, kein Schluessel noetig', wu[0].indexOf('gsrsearch=Wie%20viele')>0 && wu[0].indexOf('%26%20mehr')>0 && wu[0].indexOf('origin=*')>0 && /^https:\/\/de\.wikipedia\.org\/w\/api\.php\?/.test(wu[0]));
  var wl=await AN.wikipediaQuelle(async function(){ return { batchcomplete:'' }; }).holen('xyz');
  t('Wikipedia-Quelle: keine Treffer -> leere Liste (Register geht weiter)', Array.isArray(wl) && wl.length===0);
  t('Wikipedia-Quelle: Sprache nur als Kuerzel, sonst Deutsch (kein Host aus der Frage)', /\/\/fr\.wikipedia/.test((await (async function(){ var g=[]; await AN.wikipediaQuelle(async function(u){ g.push(u); return {}; },'fr').holen('x'); return g[0]; })())) && /\/\/de\.wikipedia/.test((await (async function(){ var g=[]; await AN.wikipediaQuelle(async function(u){ g.push(u); return {}; },'evil.com/').holen('x'); return g[0]; })())));
  var qTW=QR.neu().eintragen(wq).eintragen({ name:'Tavily', typ:'websuche', vertrauen:'mittel', kosten:1, holen:async function(){ return [{ titel:'T', url:'https://a.de', text:'x' }]; } });
  var rTW=await qTW.holen('Frage',{});
  t('Register: Tavily (mittel) kommt vor Wikipedia (niedrig); faellt Tavily aus, antwortet Wikipedia', rTW.herkunft==='Tavily' && (await QR.neu().eintragen(wq).eintragen({ name:'Tavily', typ:'websuche', vertrauen:'mittel', kosten:1, holen:async function(){ throw new Error('HTTP 432'); } }).holen('Frage',{})).herkunft==='Wikipedia');
  t('Seite: Wikipedia steht immer im Register, Tavily nur mit Schluessel', /QRg\.eintragen\(K\.wikipediaQuelle/.test(html) && /if\(tv\) QRg\.eintragen\(K\.tavilyQuelle/.test(html));

  /* ---------- Punkt 4: Gedaechtnis ehrlich und durchgaengig ---------- */
  var KI=require('../core/model/sprache_ki.js'), SP=require('../core/model/sprache.js');
  function fakeLS(modus){ var m={}; return { length:0, key:function(){ return null; }, getItem:function(k){ return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null; },
    setItem:function(k,v){ if(modus==='wirft') throw new Error('QuotaExceededError'); if(modus==='verschluckt') return; m[k]=String(v); }, removeItem:function(k){ delete m[k]; } }; }
  t('Speicherart: Arbeitsspeicher meldet fluechtig, Datei und Browser-Speicher dauerhaft', GD.neu().art()==='fluechtig' && GD.neu(GD.dateiAdapter({ readFileSync:function(){ return '{}'; }, writeFileSync:function(){} },'x')).art()==='dauerhaft' && GD.neu(GD.bestes(fakeLS('ok'))).art()==='dauerhaft');
  t('Speicherart: gesperrter Browser-Speicher (setItem wirft) -> Arbeitsspeicher, ehrlich fluechtig', GD.neu(GD.bestes(fakeLS('wirft'))).art()==='fluechtig');
  t('Speicherart: Speicher, der stillschweigend nichts behaelt, wird erkannt -> fluechtig', GD.neu(GD.bestes(fakeLS('verschluckt'))).art()==='fluechtig');
  var verl={ lesen:function(){ return null; }, schreiben:function(){}, schluessel:function(){ return []; } };
  t('Schreiben: behaelt der Speicher den Eintrag nicht, ist es ein Fehler, nie "gespeichert"', /nicht uebernommen/.test(wirft(function(){ GD.neu(verl).schreiben('entscheidung',{ text:'a', begruendung:'b' }); })||''));
  var gx=GD.neu(GD.bestes(fakeLS('ok'))), zx={ lexikon:SP.neuesLexikon(), offen:null };
  async function sag(g, txt){ return (await KI.frageStellenKI(txt, {}, zx, [], { gedaechtnis:g })).text; }
  var r1=await sag(gx,'Merke Entscheidung: Kein Einsatz ueber 10 Euro weil das Budget klein ist');
  var e1=gx.lesen('entscheidung');
  t('Merken: Entscheidung mit Begruendung wird in Ondos Worten gespeichert (ohne KI, ohne Warnung bei dauerhaftem Speicher)', e1.length===1 && e1[0].inhalt.text==='Kein Einsatz ueber 10 Euro' && e1[0].inhalt.begruendung==='das Budget klein ist' && /Gemerkt/.test(r1) && !/ACHTUNG/.test(r1));
  var r2=await sag(gx,'Merke Entscheidung: nur so');
  t('Merken: Entscheidung ohne Begruendung wird NICHT gespeichert', gx.lesen('entscheidung').length===1 && /Begruendung/.test(r2) && /nichts gespeichert/.test(r2));
  await sag(gx,'Merke Erfahrung: Tipp 1 | verloren | zu frueh gewettet');
  var ex=gx.lesen('erfahrung');
  t('Merken: Erfahrung mit Wette, Ausgang und Lehre', ex.length===1 && ex[0].inhalt.wette==='Tipp 1' && ex[0].inhalt.ausgang==='verloren' && ex[0].inhalt.lehre==='zu frueh gewettet');
  var r3=await sag(gx,'Merke Erfahrung: nur zwei | Teile');
  t('Merken: Erfahrung mit nur zwei Teilen wird NICHT gespeichert', gx.lesen('erfahrung').length===1 && /drei Teile/.test(r3));
  await sag(gx,'Merke Strategie Fokus: nur Ligen mit Daten'); var r4=await sag(gx,'Merke Strategie Fokus: Daten und Quoten');
  t('Merken: Strategie wird versioniert, die alte bleibt lesbar', gx.lesen('strategie','Fokus').length===2 && gx.aktuell('strategie','Fokus').version===2 && gx.lesen('strategie','Fokus')[0].inhalt.text==='nur Ligen mit Daten' && /Version 2/.test(r4));
  var r5=await sag(gx,'Gedaechtnis'), r6=await sag(gx,'Gedächtnis zeigen strategie');
  t('Gedaechtnis zeigen: Anzahl je Art, Speicherart, bei "zeigen strategie" die Eintraege', /dauerhaft auf diesem Geraet/.test(r5) && /strategie: 2/.test(r5) && /V2/.test(r6) && /Daten und Quoten/.test(r6));
  var gf=GD.neu(), r7=await sag(gf,'Merke Strategie Test: x');
  t('Fluechtiger Speicher: jede Merk-Antwort warnt, dass es beim Schliessen verloren geht', /ACHTUNG/.test(r7) && /Gedaechtnis sichern/.test(r7) && /NUR Arbeitsspeicher/.test(await sag(gf,'Gedaechtnis')));
  var gv=GD.neu(verl), r8=await sag(gv,'Merke Strategie Test: x');
  t('Speicher behaelt nichts: Antwort sagt ehrlich "nicht gespeichert", nicht "Gemerkt"', /nicht gespeichert werden/.test(r8) && !/Gemerkt/.test(r8));
  var ge=GD.neu(); await sag(ge,'Merke Entscheidung: A weil B'); var exp=ge.exportieren(), gi=GD.neu();
  var im1=gi.importieren(exp), im2=gi.importieren(exp);
  t('Export/Import: ein Geraet nimmt die Eintraege auf, nochmal Einlesen nimmt nichts doppelt auf', im1.neu===1 && im2.neu===0 && gi.auflisten().anzahl===1);
  t('Export/Import: Datei im falschen Format wird abgelehnt, nichts aendert sich', /falsches Format|keine gueltige/.test(wirft(function(){ gi.importieren('{"format":"x"}'); })||'') && gi.auflisten().anzahl===1);
  var seite=fs.readFileSync('core/sprechen.html','utf8');
  t('Seite: Knoepfe sichern/einlesen, Speicher mit Schreibprobe (bestes), Speicherart in der Statuszeile', /id="gsave"/.test(seite) && /id="gload"/.test(seite) && /OndoGedaechtnis\.bestes\(localStorage\)/.test(seite) && !/webAdapter\(localStorage\)/.test(seite) && /Gedaechtnis: '\+gedArt\(\)/.test(seite));
  var kst=[{ name:'T', uebersetzen:async function(){ return 'Aktion strategie aendern: verboten'; } }];
  async function regelJa(g){ var zz=null, aa=await KI.frageStellenKI('Regel: Der Core darf nie selbst die Strategie aendern',{},zz,kst,{ gedaechtnis:g }); aa=await KI.frageStellenKI('Ja',{},aa.zustand,kst,{ gedaechtnis:g }); return aa.text; }
  var rjF=await regelJa(GD.neu()), rjD=await regelJa(GD.neu(GD.bestes(fakeLS('ok'))));
  t('Regeln: die Bestaetigung einer Regel warnt bei fluechtigem Speicher, bei dauerhaftem nicht', /gilt ab jetzt/.test(rjF) && /ACHTUNG/.test(rjF) && /gilt ab jetzt/.test(rjD) && !/ACHTUNG/.test(rjD) && /Gespeichert mit Datum/.test(rjD));

  /* ---------- Punkt 4b: Gedaechtnis wird fuer offene Fragen GELESEN ---------- */
  function gutV(x){ return Object.assign({ ergebnis:'Ich beachte deine Strategie Fokus.', fakten:['Ich bin ein Rechenmodell'], annahmen:[], gegenargumente:['Ich kenne nicht alle Fragen'], risiken:['Veraltetes Wissen'], vertrauen:'MITTEL', vertrauen_gruende:['+ steht im Kontext','- nur eine Quelle'], quellen:['Kontext'], aktion:'keine', einsatz:0 }, x||{}); }
  function kiV(name, antw){ var o={ auftraege:[] }; o.name=name; o.uebersetzen=async function(a){ o.auftraege.push(a); return JSON.stringify(antw); }; return o; }
  var gl=GD.neu(); await KI.frageStellenKI('Merke Strategie Fokus: nur Ligen mit Daten', {}, { lexikon:SP.neuesLexikon(), offen:null }, [], { gedaechtnis:gl });
  await KI.frageStellenKI('Merke Strategie Fokus: nur Ligen mit Daten und Quoten', {}, { lexikon:SP.neuesLexikon(), offen:null }, [], { gedaechtnis:gl });
  await KI.frageStellenKI('Merke Entscheidung: Einsatz hoechstens 7 Euro weil das Budget klein ist', {}, { lexikon:SP.neuesLexikon(), offen:null }, [], { gedaechtnis:gl });
  await KI.frageStellenKI('Merke Erfahrung: Tipp 1 | verloren | zu frueh gewettet', {}, { lexikon:SP.neuesLexikon(), offen:null }, [], { gedaechtnis:gl });
  var kv=kiV('K', gutV({ ergebnis:'Nach deiner Strategie Fokus nehme ich nur Ligen mit Daten, und dein Einsatz bleibt bei 7 Euro.' }));
  var rv=await KI.frageStellenKI('Worauf muss ich achten?', { tipps:{} }, { lexikon:SP.neuesLexikon(), offen:null }, [kv], { gedaechtnis:gl, offen:true, denken:false, immerKI:true, nachpruefen:false });
  var auftr=kv.auftraege.join('\n');
  t('Gedaechtnis lesen: die KI bekommt die neueste Strategie-Version, Entscheidung und Erfahrung als Vorgabe von Ondo (nicht die alte Version)', /Vorgaben von Ondo/.test(auftr) && /Fokus" \(Version 2\): nur Ligen mit Daten und Quoten/.test(auftr) && !/\(Version 1\)/.test(auftr) && /Einsatz hoechstens 7 Euro/.test(auftr) && /zu frueh gewettet/.test(auftr));
  t('Gedaechtnis lesen: die Antwort nennt, was benutzt wurde, und die Zahl 7 aus Ondos Entscheidung darf vorkommen', /Gedaechtnis benutzt: Strategie Fokus V2, 1 Entscheidung, 1 Erfahrung/.test(rv.text) && /7 Euro/.test(rv.text) && rv.bericht.some(function(b){ return b.name==='Gedaechtnis' && /gelesen/.test(b.ergebnis); }));
  var kv2=kiV('K2', gutV({ ergebnis:'Dein Einsatz soll 9 Euro sein.' }));
  var rv2=await KI.frageStellenKI('Worauf muss ich achten?', { tipps:{} }, { lexikon:SP.neuesLexikon(), offen:null }, [kv2], { gedaechtnis:gl, offen:true, denken:false, immerKI:true, nachpruefen:false });
  t('Gedaechtnis lesen: eine erfundene Zahl (9) bleibt verboten, auch mit Gedaechtnis', !/9 Euro/.test(rv2.text));
  var kv3=kiV('K3', gutV()); await KI.frageStellenKI('Worauf muss ich achten?', { tipps:{} }, { lexikon:SP.neuesLexikon(), offen:null }, [kv3], { gedaechtnis:gl, gedaechtnisLesen:false, offen:true, denken:false, immerKI:true, nachpruefen:false });
  t('Gedaechtnis lesen: abschaltbar (gedaechtnisLesen:false)', !/Vorgaben von Ondo/.test(kv3.auftraege.join('')));
  var kv4=kiV('K4', gutV()), g0=GD.neu(); await KI.frageStellenKI('Worauf muss ich achten?', { tipps:{} }, { lexikon:SP.neuesLexikon(), offen:null }, [kv4], { gedaechtnis:g0, offen:true, denken:false, immerKI:true, nachpruefen:false });
  t('Gedaechtnis lesen: ohne Eintraege kommt kein Vorgaben-Block und keine Notiz', !/Vorgaben von Ondo/.test(kv4.auftraege.join('')));
  var gr=GD.neu(); gr.schreiben('entscheidung',{ text:'Regel uebernommen: Aktion strategie aendern: verboten', begruendung:'x', regelzeile:'Aktion strategie aendern: verboten', status:'aktiv' });
  var kv5=kiV('K5', gutV()); await KI.frageStellenKI('Worauf muss ich achten?', { tipps:{} }, { lexikon:SP.neuesLexikon(), offen:null }, [kv5], { gedaechtnis:gr, offen:true, denken:false, immerKI:true, nachpruefen:false });
  t('Gedaechtnis lesen: Regel-Eintraege gehen nicht doppelt als Vorgabe an die KI (sie wirken ueber die Regeln)', !/Vorgaben von Ondo/.test(kv5.auftraege.join('')));
  var kv6=kiV('K6', gutV({ ergebnis:'Hallo, mir geht es gut.' })), rv6=await KI.frageStellenKI('Hast du Hunger?', { tipps:{} }, { lexikon:SP.neuesLexikon(), offen:null }, [kv6], { gedaechtnis:gl, offen:true, denken:false, immerKI:true, nachpruefen:false, gespraech:true });
  t('Gedaechtnis lesen: im Gespraech (Smalltalk) wird nichts mitgegeben', !/Vorgaben von Ondo/.test(kv6.auftraege.join('')));

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
