/* ===================================================================================
   ONDO CORE - Uebergabe der selbst gefundenen Erkenntnisse aus dem Lernverlauf an die Produktion (echtes Pruefbuch).
   Der Lernverlauf ist eine Simulation mit eigenem Pruefbuch. Was davon in die echten Tipps geht, ist eine echte Entscheidung auf den freien Daten
   und zaehlt im echten 5-%-Budget: EIN Versuch fuer alle aktiven Erkenntnisse; jede braucht ihren letzten Beleg (Bestaetigung oder Wirkungskontrolle
   an den zuletzt nie gesehenen zwoelf Monaten, einseitig) ueber der Huerde dieses Versuchs. Gleicher Stand = Wiederholung, keine neue Entscheidung.
   Laeuft als eigener Schritt NACH dem Holen des neuesten main, damit kein Eintrag des Tageslaufs im Pruefbuch verloren geht.
   Aufruf: node core/model/erkenntnisse_uebergabe.js   (liest lernverlauf.json, pruefbuch.json; schreibt erkenntnisse.json, pruefbuch.json)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var PB=require('./pruefbuch.js');
function uebergeben(lv, buch, heute, codestandJetzt){
  /* Schutz (18.12.2026): Ein Lernverlauf, der mit anderem Code gerechnet wurde oder unterbrochen ist, wird NICHT uebernommen. */
  if(codestandJetzt && lv.codestand!==codestandJetzt) return { schema:1, stand:heute, quelle:'lernverlauf.json', hinweis:'Nicht uebernommen: lernverlauf.json stammt von Code '+(lv.codestand||'ohne Codestand')+', aktuell '+codestandJetzt+'.', aktiv:[], nichtUebernommen:[], verworfen:[], quellen:[], gesperrt:true };
  if(lv.abgebrochen) return { schema:1, stand:heute, quelle:'lernverlauf.json', hinweis:'Nicht uebernommen: Lernverlauf unvollstaendig ('+lv.abgebrochen.grund+').', aktiv:[], nichtUebernommen:[], verworfen:[], quellen:[], gesperrt:true };
  /* Korrektur 18.12.2026: Beide Arten gehen in die Tipps - Lagen (Merkmal 1/0) UND selbst entdeckte Quellen (die Gruppe kommt in beide Modelle der
     Produktion, unabhaengig von der normalen Merkmalswahl). Quellen, deren Werte vor dem Spiel nicht bekannt sind (quellenarchiv.NICHT_VORAB), nie. */
  var QA=require('./quellenarchiv.js');
  var aktiv=(lv.erkenntnisse||[]).filter(function(e){ return !e.verworfen && !((e.art==='quelle') && QA.NICHT_VORAB[e.gruppe]); }), uebernommen=[], huerde=null, versuch=null;
  if(aktiv.length){
    var fp={ n:(lv.gesamt&&lv.gesamt.spiele)||0, letzte:(lv.zyklen&&lv.zyklen.length?lv.zyklen[lv.zyklen.length-1].bis:''), summe:hash(JSON.stringify(aktiv.map(function(e){ return [e.def.id, e.letzterBeleg]; }))) };
    var an=PB.anmelden(buch, 'uebernahme-erkenntnisse', fp, lv.modellversion||'', aktiv.length);
    huerde=an.neu?an.huerde:an.versuch.huerde; versuch=an.neu?an.nr:an.versuch.nr;
    aktiv.forEach(function(e){ var ok=!!(e.letzterBeleg && typeof e.letzterBeleg.z==='number' && e.letzterBeleg.z>=huerde); e.uebernahme={ huerde:huerde, z:e.letzterBeleg?e.letzterBeleg.z:null, uebernommen:ok, pruefbuchVersuch:versuch }; if(ok) uebernommen.push(e); });
    PB.eintragen(buch, an, 'uebernahme-erkenntnisse', fp, lv.modellversion||'', heute, { uebernommen:uebernommen.map(function(e){ return e.def.id; }) });
  }
  return { schema:1, stand:heute, quelle:'lernverlauf.json (Modellversion '+(lv.modellversion||'?')+')', pruefbuchVersuch:versuch, huerde:huerde,
    hinweis:'Selbst gefundene, bestaetigte Erkenntnisse (Lagen und Quellen). In die Tipps gehen nur die uebernommenen (echtes Pruefbuch): Lagen als Merkmal, Quellen als Gruppe in beiden Modellen der Produktion.', aktiv:uebernommen,
    nichtUebernommen:aktiv.filter(function(e){ return uebernommen.indexOf(e)<0; }), verworfen:(lv.erkenntnisse||[]).filter(function(e){ return e.verworfen; }), quellen:(lv.erkenntnisse||[]).filter(function(e){ return e.art==='quelle'; }) };
}
/* Bestandene Hypothesen des Tageslaufs (echtes Pruefbuch, Huerde in allen Fenstern) -> erkenntnisse.json.ausTageslauf und aktiv */
function ausTageslauf(datei, e, heute){
  var ERK=require('./erkenntnisse.js'), d=datei||{ schema:1, stand:heute, aktiv:[], nichtUebernommen:[], verworfen:[], quellen:[] }, liste=d.ausTageslauf=d.ausTageslauf||[], neu=[];
  (e.ergebnisse||[]).forEach(function(x){
    if(!x.r || !x.r.besteHuerde) return;
    var def=ERK.definition(x.h, e.dims||[]); if(!def || liste.some(function(a){ return a.def.id===def.id; })) return;
    liste.push({ art:'lage', herkunft:'tageslauf', def:def, angenommen:heute, pruefung:{ z:x.r.z, huerde:x.r.huerde, pruefbuchVersuch:e.pruefbuchVersuch, fenster:x.r.fenster }, uebernahme:{ uebernommen:true, huerde:x.r.huerde, z:x.r.z, pruefbuchVersuch:e.pruefbuchVersuch } });
    neu.push(def.id);
  });
  d.aktiv=(d.aktiv||[]).filter(function(a){ return a.herkunft!=='tageslauf'; }).concat(liste);
  return { datei:d, neu:neu, geaendert:neu.length>0 };
}
function hash(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
module.exports={ uebergeben:uebergeben, ausTageslauf:ausTageslauf };
if(require.main===module){
  var g=path.join(__dirname,'generated'), lv=JSON.parse(fs.readFileSync(path.join(g,'lernverlauf.json'),'utf8')), buch=PB.laden()||PB.leer();
  var out=uebergeben(lv, buch, new Date().toISOString().slice(0,10), require('./lernverlauf.js').codestand()), efA=path.join(g,'erkenntnisse.json'), alt=fs.existsSync(efA)?JSON.parse(fs.readFileSync(efA,'utf8')):null;
  if(out.gesperrt){ console.log('Erkenntnisse: '+out.hinweis+' erkenntnisse.json bleibt unveraendert.'); process.exit(0); }
  if(alt && alt.ausTageslauf && alt.ausTageslauf.length){ out.ausTageslauf=alt.ausTageslauf; out.aktiv=out.aktiv.concat(alt.ausTageslauf.filter(function(a){ return !out.aktiv.some(function(b){ return b.def.id===a.def.id; }); })); }   /* bestandene Hypothesen des Tageslaufs bleiben */
  fs.writeFileSync(path.join(g,'erkenntnisse.json'), JSON.stringify(out,null,1)+'\n'); PB.speichern(buch);
  console.log('Erkenntnisse: '+out.aktiv.length+' uebernommen, '+out.nichtUebernommen.length+' nicht uebernommen, '+out.verworfen.length+' verworfen'+(out.huerde?' (Huerde '+out.huerde+', Pruefbuch-Versuch '+out.pruefbuchVersuch+')':'')+'.');
}
