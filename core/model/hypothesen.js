/* ===================================================================================
   ONDO CORE - Eigene Hypothesen aus eigenen Fehlern (Punkt 9 der Gesamtpruefung, 15.12.2026).
   Die Fehleranalyse (fehleranalyse.js) nennt Lagen, in denen der Core auffaellig danebenliegt, aber die Bestaetigung (beide Haelften,
   Bonferroni ueber alle Schnitte) nicht schafft. Hier macht der Core daraus selbst eine Hypothese: "In dieser Lage fehlt dem Modell
   etwas", als Merkmal "gehoert das Spiel zu dieser Lage (1/0)". Das Merkmal steht NICHT unter den festen Ideen in ideen.json.
   Es wird wie jedes andere ueber mehrere Zeitfenster geprueft (lagen_lauf.pruefeKandidat), mit einer Huerde, die JEDE bisher geprueften
   Hypothese mitzaehlt (Bonferroni ueber Ideen + alle Hypothesen). Das Ergebnis steht im Experimentregister. Nichts wird hier ins
   Tipp-Modell uebernommen: ein Bestehen macht die Hypothese zum Kandidaten, die Uebernahme laeuft ueber Champion/Challenger.
   Reine Funktionen, kein Netz, keine Uhr.
   =================================================================================== */
var MAX_JE_LAUF=3;
function id(f){ return [f.dimension, f.schnitt, f.ergebnis].join('|'); }
function merkmalsName(f){ return 'hyp_'+id(f).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,''); }
/* luecken: Datei luecken.json; register: Experimentregister (oder null). Gibt hoechstens 'maxJeLauf' NEUE Hypothesen zurueck,
   die auffaelligsten zuerst. Eine Hypothese gilt als bekannt, sobald sie im Register steht (auch abgelehnt). */
function bilden(luecken, register, maxJeLauf){
  var bekannt={}; ((register&&register.eintraege)||[]).forEach(function(e){ if(e.art==='hypothese') bekannt[e.hypothese]=true; });
  var liste=(luecken&&luecken.auffaelligsteNichtBestaetigt||[]).filter(function(f){ return !bekannt[id(f)]; });
  liste.sort(function(a,b){ return Math.abs(b.z)-Math.abs(a.z); });
  return liste.slice(0, maxJeLauf===undefined?MAX_JE_LAUF:maxJeLauf).map(function(f){
    return { id:id(f), name:merkmalsName(f), dimension:f.dimension, schnitt:f.schnitt, ergebnis:f.ergebnis, n:f.n, abweichungProzentpunkte:f.abweichungProzentpunkte, zBeobachtet:f.z,
             text:'In der Lage "'+f.schnitt+'" weicht '+f.ergebnis+' um '+f.abweichungProzentpunkte+' Prozentpunkte von der Vorhersage ab; dem Modell fehlt dort etwas.' };
  });
}
/* Wie viele Hypothesen sind bisher geprueft? Sie zaehlen in der Huerde mit. */
function bisherGeprueft(register){ var m={}; ((register&&register.eintraege)||[]).forEach(function(e){ if(e.art==='hypothese') m[e.hypothese]=true; }); return Object.keys(m).length; }
/* Merkmal 1/0 je Zeile. dims: aus fehleranalyse.dimsBauen(), aufgebaut an den Pruefspielen. */
function markieren(zeilen, h, dims){
  var d=dims.filter(function(x){ return x.name===h.dimension; })[0];
  if(!d) return null;
  return zeilen.map(function(z){ var x=Object.assign({}, z.x); x[h.name]=(d.f({ z:z })===h.schnitt)?1:0; return Object.assign({}, z, { x:x }); });
}
/* Eintrag fuer das Experimentregister */
function eintrag(h, ergebnis, huerde, stand, basis){
  return { menge:'alle', art:'hypothese', name:h.name, hypothese:h.id, zu:basis||[], pruefart:'walk-forward', z:ergebnis.z, huerde:huerde, vorsprung:ergebnis.vorsprung, standardfehler:ergebnis.standardfehler,
           fenster:ergebnis.fenster, entscheidung:ergebnis.besteHuerde?'angenommen':'abgelehnt', text:h.text, stand:stand };
}
module.exports={ bilden:bilden, bisherGeprueft:bisherGeprueft, markieren:markieren, eintrag:eintrag, id:id, merkmalsName:merkmalsName, MAX_JE_LAUF:MAX_JE_LAUF };
