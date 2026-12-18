/* ===================================================================================
   ONDO CORE - Gespeicherte Erkenntnisse (Ondo 18.12.2026: "Fehler erkennen -> Ursachen untersuchen -> Hypothesen entwickeln -> ... ->
   Erkenntnisse pruefen -> speichern -> bei weiteren Prognosen anwenden -> Wirkung kontrollieren").
   Eine Erkenntnis ist eine selbst gebildete Hypothese ("in Lage L fehlt dem Modell etwas"), die
     1. die Pruefung ueber drei Zeitfenster mit der vollen Huerde bestanden hat (in jedem Fenster vorn) UND
     2. danach an den zwoelf FOLGEMONATEN bestaetigt wurde, die beim Bilden und Pruefen unbekannt waren. Die Bestaetigungen werden laufend
        nummeriert; Bestaetigung k braucht einseitig Alpha 0,05/(k*(k+1)). So bleibt die Summe ueber alle je gemachten Bestaetigungen unter 5 %
        (Mehrfachtests), ohne die Zahl kuenftiger Bestaetigungen vorher kennen zu muessen.
   Nur dann wird sie gespeichert und als Merkmal (1/0) ins Modell genommen. Danach kontrolliert der Core ihre Wirkung an jedem neuen Zeitraum
   (mit gegen ohne Erkenntnis); ist sie dort einseitig signifikant schaedlich (z <= -1,645), wird sie verworfen und nicht mehr angewandt.
   Die Definition ist ohne Spieldaten nachbildbar (Grenzen der Stufen stehen in der Erkenntnis), damit sie auch fuer kommende Spiele gilt.
   Reine Funktionen.
   =================================================================================== */
var ALPHA=0.05, Z_SCHADEN=-1.645;
function alphaBestaetigung(k){ return ALPHA/(k*(k+1)); }
/* Definition aus Hypothese und der Dimension (fehleranalyse.dimsBauen) */
function definition(h, dims){
  var d=dims.filter(function(x){ return x.name===h.dimension; })[0]; if(!d) return null;
  return { id:h.id, name:h.name, dimension:h.dimension, schnitt:h.schnitt, ergebnis:h.ergebnis, art:d.art, kanten:d.kanten?d.kanten.slice():null, text:h.text };
}
function stufeText(n, kanten, v){ var b=0; while(b<kanten.length && v>=kanten[b]) b++; return n+' Stufe '+(b+1)+'/'+(kanten.length+1)+(b===0?' (niedrigste)':b===kanten.length?' (hoechste)':''); }
/* 1 oder 0 fuer eine Zeile { x, r } */
function indikator(def, z, fm){
  if(def.art==='zahl'){ var v=z.x[def.dimension]; if(typeof v!=='number') return 0; return stufeText(def.dimension, def.kanten, v)===def.schnitt?1:0; }
  var FM=fm||require('./fachmodul.js').aktiv(), t=null;
  (FM.felder.schnitte||[]).forEach(function(sc){ if(sc.name===def.dimension) t=sc.text+sc.wert(z.r); });
  if(def.dimension==='monat') t='Monat '+String(z.r.datum).slice(5,7);
  if(def.dimension==='wochentag') t='Wochentag '+new Date(z.r.datum+'T00:00:00Z').getUTCDay();
  return t===def.schnitt?1:0;
}
function markieren(zeilen, defs, fm){ if(!defs.length) return zeilen; return zeilen.map(function(z){ var x=Object.assign({}, z.x); defs.forEach(function(d){ x[d.name]=indikator(d, z, fm); }); return Object.assign({}, z, { x:x }); }); }
function merkmale(basisM, defs){ var M=Object.assign({}, basisM); defs.forEach(function(d){ M[d.name]=[d.name]; }); return M; }
module.exports={ alphaBestaetigung:alphaBestaetigung, definition:definition, indikator:indikator, markieren:markieren, merkmale:merkmale, Z_SCHADEN:Z_SCHADEN, ALPHA:ALPHA };
