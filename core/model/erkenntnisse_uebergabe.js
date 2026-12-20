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
    PB.eintragen(buch, an, 'uebernahme-erkenntnisse', fp, lv.modellversion||'', heute, { uebernommen:uebernommen.map(function(e){ return e.def.id; }), testsTatsaechlich:aktiv.length });   /* je Erkenntnis ein Vergleich */
  }
  return { schema:1, stand:heute, quelle:'lernverlauf.json (Modellversion '+(lv.modellversion||'?')+')', pruefbuchVersuch:versuch, huerde:huerde,
    hinweis:'Selbst gefundene, bestaetigte Erkenntnisse (Lagen und Quellen). In die Tipps gehen nur die uebernommenen (echtes Pruefbuch): Lagen als Merkmal, Quellen als Gruppe in beiden Modellen der Produktion.', aktiv:uebernommen,
    nichtUebernommen:aktiv.filter(function(e){ return uebernommen.indexOf(e)<0; }), verworfen:(lv.erkenntnisse||[]).filter(function(e){ return e.verworfen; }), quellen:(lv.erkenntnisse||[]).filter(function(e){ return e.art==='quelle'; }) };
}
/* Bestandene Hypothesen des Tageslaufs -> NUR Kandidaten (erkenntnisse.json, Liste kandidatenTageslauf), NIE in aktiv und nie in die Tipps.
   Korrektur W1 (Uebergabebericht 18.12.2026): Im Tageslauf werden Hypothesen aus der Fehleranalyse ALLER freien Spiele gebildet und ueber Zeitfenster
   aus denselben Spielen ausgewaehlt. Das Bestehen ist damit eine Auswahl, keine unabhaengige Bestaetigung. Unabhaengig bestaetigen kann nur ein Zeitraum,
   den weder Bildung noch Auswahl gesehen haben: im Lernverlauf die zwoelf Folgemonate eines Zyklus (von dort fuehrt uebergeben() mit eigenem
   Pruefbuch-Versuch in die Tipps); fuer die Kandidaten des Tageslaufs erst Spiele, die nach ihrer Bildung frei werden (alle Spiele ab dem Stichtag
   sind versiegelt). Aeltere Eintraege (Liste ausTageslauf, aktiv mit herkunft tageslauf) werden zu Kandidaten zurueckgestuft. */
var GRUND_KANDIDAT='bestand die Auswahl ueber Zeitfenster; unabhaengige Bestaetigung steht aus (Bildung und Auswahl haben alle freien Spiele gesehen) - nicht in den Tipps';
function alsKandidat(a){ return Object.assign({}, a, { herkunft:'tageslauf', status:'kandidat', uebernahme:{ uebernommen:false, grund:GRUND_KANDIDAT, huerde:a.uebernahme&&a.uebernahme.huerde, z:a.uebernahme&&a.uebernahme.z, pruefbuchVersuch:a.uebernahme&&a.uebernahme.pruefbuchVersuch } }); }
function ausTageslauf(datei, e, heute){
  var ERK=require('./erkenntnisse.js'), d=datei||{ schema:1, stand:heute, aktiv:[], nichtUebernommen:[], verworfen:[], quellen:[] }, neu=[], geaendert=false;
  var liste=d.kandidatenTageslauf=(d.kandidatenTageslauf||[]).slice();
  /* Rueckstufung alter Eintraege */
  (d.ausTageslauf||[]).concat((d.aktiv||[]).filter(function(a){ return a.herkunft==='tageslauf'; })).forEach(function(a){ geaendert=true; if(!liste.some(function(b){ return b.def.id===a.def.id; })) liste.push(alsKandidat(a)); });
  if(d.ausTageslauf){ delete d.ausTageslauf; geaendert=true; }
  d.aktiv=(d.aktiv||[]).filter(function(a){ return a.herkunft!=='tageslauf'; });
  (e.ergebnisse||[]).forEach(function(x){
    if(!x.r || !x.r.besteHuerde) return;
    var def=ERK.definition(x.h, e.dims||[]); if(!def || liste.some(function(a){ return a.def.id===def.id; })) return;
    liste.push(alsKandidat({ art:'lage', def:def, angenommen:heute, unbekanntAb:e.unbekanntAb||undefined, pruefung:{ z:x.r.z, huerde:x.r.huerde, pruefbuchVersuch:e.pruefbuchVersuch, fenster:x.r.fenster }, uebernahme:{ huerde:x.r.huerde, z:x.r.z, pruefbuchVersuch:e.pruefbuchVersuch } }));
    neu.push(def.id); geaendert=true;
  });
  return { datei:d, neu:neu, geaendert:geaendert };
}
function hash(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
/* Auftrag 2k (20.12.2026): die neue Uebergabe behaelt das Gedaechtnis der alten Datei.
   - Von der Wirkungskontrolle verworfene (schaedliche) Erkenntnisse kommen durch keine neue Uebergabe zurueck in die Tipps.
   - Wirkungsbloecke (wirkung, wirkungSeit) bleiben erhalten; Kandidaten des Tageslaufs bleiben Kandidaten;
     an unbekannten Spielen bestaetigte Erkenntnisse (bestaetigung.js) bleiben aktiv, ausser sie sind schaedlich. */
function mitGedaechtnis(out, alt){
  if(!alt) return out;
  var schaed=alt.schaedlich||[];
  if(schaed.length){ out.aktiv=out.aktiv.filter(function(e){ return schaed.indexOf(e.def.id)<0; }); out.schaedlich=schaed.slice(); out.verworfen=out.verworfen||[];
    (alt.verworfen||[]).filter(function(e){ return schaed.indexOf(e.def&&e.def.id)>=0; }).forEach(function(e){ if(!out.verworfen.some(function(v){ return v.def&&v.def.id===e.def.id; })) out.verworfen.push(e); }); }
  out.aktiv.forEach(function(e){ var a=(alt.aktiv||[]).filter(function(x){ return x.def&&e.def&&x.def.id===e.def.id; })[0]; if(a && a.wirkung){ e.wirkung=a.wirkung; e.wirkungSeit=a.wirkungSeit; } });
  var kt=ausTageslauf(alt, {}, out.stand).datei.kandidatenTageslauf; if(kt.length) out.kandidatenTageslauf=kt;
  (alt.aktiv||[]).filter(function(e){ return e.herkunft==='tageslauf-bestaetigt' && schaed.indexOf(e.def.id)<0; }).forEach(function(e){ if(!out.aktiv.some(function(a){ return a.def.id===e.def.id; })) out.aktiv.push(e); });
  return out;
}
module.exports={ mitGedaechtnis:mitGedaechtnis, uebergeben:uebergeben, ausTageslauf:ausTageslauf, GRUND_KANDIDAT:GRUND_KANDIDAT };
if(require.main===module){
  var g=path.join(__dirname,'generated'), lv=JSON.parse(fs.readFileSync(path.join(g,'lernverlauf.json'),'utf8')), buch=PB.laden()||PB.leer();
  var out=uebergeben(lv, buch, new Date().toISOString().slice(0,10), require('./lernverlauf.js').codestand()), efA=path.join(g,'erkenntnisse.json'), alt=fs.existsSync(efA)?JSON.parse(fs.readFileSync(efA,'utf8')):null;
  if(out.gesperrt){ console.log('Erkenntnisse: '+out.hinweis+' erkenntnisse.json bleibt unveraendert.'); process.exit(0); }
  out=mitGedaechtnis(out, alt);
  fs.writeFileSync(path.join(g,'erkenntnisse.json'), JSON.stringify(out,null,1)+'\n'); PB.speichern(buch);
  console.log('Erkenntnisse: '+out.aktiv.length+' uebernommen, '+out.nichtUebernommen.length+' nicht uebernommen, '+out.verworfen.length+' verworfen'+(out.huerde?' (Huerde '+out.huerde+', Pruefbuch-Versuch '+out.pruefbuchVersuch+')':'')+'.');
}
