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
function uebergeben(lv, buch, heute){
  /* In die Tipps gehen nur Erkenntnisse ueber Lagen. Aufgenommene Quellen (Art 'quelle') stehen der Merkmalswahl der Produktion ohnehin zur Wahl. */
  var aktiv=(lv.erkenntnisse||[]).filter(function(e){ return !e.verworfen && (e.art||'lage')!=='quelle'; }), uebernommen=[], huerde=null, versuch=null;
  if(aktiv.length){
    var fp={ n:(lv.gesamt&&lv.gesamt.spiele)||0, letzte:(lv.zyklen&&lv.zyklen.length?lv.zyklen[lv.zyklen.length-1].bis:''), summe:hash(JSON.stringify(aktiv.map(function(e){ return [e.def.id, e.letzterBeleg]; }))) };
    var an=PB.anmelden(buch, 'uebernahme-erkenntnisse', fp, lv.modellversion||'', aktiv.length);
    huerde=an.neu?an.huerde:an.versuch.huerde; versuch=an.neu?an.nr:an.versuch.nr;
    aktiv.forEach(function(e){ var ok=!!(e.letzterBeleg && typeof e.letzterBeleg.z==='number' && e.letzterBeleg.z>=huerde); e.uebernahme={ huerde:huerde, z:e.letzterBeleg?e.letzterBeleg.z:null, uebernommen:ok, pruefbuchVersuch:versuch }; if(ok) uebernommen.push(e); });
    PB.eintragen(buch, an, 'uebernahme-erkenntnisse', fp, lv.modellversion||'', heute, { uebernommen:uebernommen.map(function(e){ return e.def.id; }) });
  }
  return { schema:1, stand:heute, quelle:'lernverlauf.json (Modellversion '+(lv.modellversion||'?')+')', pruefbuchVersuch:versuch, huerde:huerde,
    hinweis:'Selbst gefundene, bestaetigte Erkenntnisse. In die Tipps gehen nur die uebernommenen (echtes Pruefbuch).', aktiv:uebernommen,
    nichtUebernommen:aktiv.filter(function(e){ return uebernommen.indexOf(e)<0; }), verworfen:(lv.erkenntnisse||[]).filter(function(e){ return e.verworfen; }), quellen:(lv.erkenntnisse||[]).filter(function(e){ return e.art==='quelle'; }) };
}
function hash(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
module.exports={ uebergeben:uebergeben };
if(require.main===module){
  var g=path.join(__dirname,'generated'), lv=JSON.parse(fs.readFileSync(path.join(g,'lernverlauf.json'),'utf8')), buch=PB.laden()||PB.leer();
  var out=uebergeben(lv, buch, new Date().toISOString().slice(0,10));
  fs.writeFileSync(path.join(g,'erkenntnisse.json'), JSON.stringify(out,null,1)+'\n'); PB.speichern(buch);
  console.log('Erkenntnisse: '+out.aktiv.length+' uebernommen, '+out.nichtUebernommen.length+' nicht uebernommen, '+out.verworfen.length+' verworfen'+(out.huerde?' (Huerde '+out.huerde+', Pruefbuch-Versuch '+out.pruefbuchVersuch+')':'')+'.');
}
