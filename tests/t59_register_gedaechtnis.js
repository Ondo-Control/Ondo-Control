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
  t('Browser-Adapter: localStorage-artiger Speicher, Schluessel mit Vorsatz, Wiederlesen', GD.neu(GD.webAdapter(ls), uhr).lesen('erfahrung').length===1 && GD.webAdapter(ls).schluessel().length===1);
  var kaputt=GD.speicherAdapter(); kaputt.schreiben('eintraege','{nix'); t('Beschaedigter Speicher: sichtbarer Fehler statt stillem Leeren', /beschaedigt/.test(wirft(function(){ GD.neu(kaputt, uhr).lesen(); })));

  console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
