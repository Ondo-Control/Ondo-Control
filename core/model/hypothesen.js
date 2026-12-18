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
var MAX_JE_LAUF=3, MIN_ZELLE=30, MIN_FENSTER=2;
/* Wie viele Hypothesen je Lauf? Alle, die die Fehleranalyse als auffaellig, aber unbestaetigt meldet (hoechstens zehn je Analyse, das ist ihre
   Ausgabe). Keine Vorauswahl nach Erfolgschance (die 10-%-Regel vom 18.12. ist entfernt). Jede gepruefte Hypothese bekommt ihren Anteil am
   Versuch im Pruefbuch (pruefbuch.js); wer mehr prueft, braucht je Test etwas mehr Beleg. Die Reihenfolge kommt aus der Lernstrategie. */
function id(f){ return [f.dimension, f.schnitt, f.ergebnis].join('|'); }
function merkmalsName(f){ return 'hyp_'+id(f).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,''); }
/* Lernstrategie (Ondo 16.12.2026: "aus erfolgreichen und gescheiterten Lernversuchen lernen, die eigene Lernstrategie und Effizienz verbessern"):
   Die Reihenfolge, in der der Core seine Hypothesen prueft, richtet sich nach seinen bisherigen Erfahrungen je Dimension (Art der Lage).
   Gewicht = 2 * (1 + bestandene Versuche) / (2 + gepruefte Versuche), ohne Erfahrung also 1, und eine Dimension mit mindestens FLAUTE gepruefen Versuchen und KEINEM bestandenen
   wird auf ein Fuenftel gesetzt. Das aendert nur die Reihenfolge und spart Rechenzeit; Huerde und Pruefung bleiben unveraendert, nichts wird ausgeschlossen. */
var FLAUTE=5;
function lernstrategie(register){
  var t={}, a={};
  ((register&&register.eintraege)||[]).forEach(function(e){
    if(e.art!=='hypothese' || e.entscheidung==='nicht pruefbar' || !e.hypothese) return;
    var d=String(e.hypothese).split('|')[0]; t[d]=(t[d]||0)+1; if(e.entscheidung==='angenommen') a[d]=(a[d]||0)+1;
  });
  var w={}; Object.keys(t).forEach(function(d){ w[d]=2*(1+(a[d]||0))/(2+t[d]); if(t[d]>=FLAUTE && !(a[d]>0)) w[d]=Math.min(w[d],0.2); });
  return w;
}
/* luecken: Datei luecken.json; register: Experimentregister (oder null). Gibt hoechstens 'maxJeLauf' NEUE Hypothesen zurueck,
   die auffaelligsten zuerst. Eine Hypothese gilt als bekannt, sobald sie im Register steht (auch abgelehnt). */
function bilden(luecken, register, maxJeLauf){
  var opt=(maxJeLauf && typeof maxJeLauf==='object')?maxJeLauf:null; if(opt) maxJeLauf=opt.max;
  var bekannt={}; ((register&&register.eintraege)||[]).forEach(function(e){ if(e.art==='hypothese' && (!opt || !opt.daten || e.daten===opt.daten || (opt.datenAlt && e.daten===opt.datenAlt) || !e.daten)) bekannt[e.hypothese]=true; });
  var liste=(luecken&&luecken.auffaelligsteNichtBestaetigt||[]).filter(function(f){ return !bekannt[id(f)]; });
  if(opt && maxJeLauf===undefined) maxJeLauf=liste.length;
  var w=lernstrategie(register);
  liste.sort(function(a,b){ return Math.abs(b.z)*(w[b.dimension]||1)-Math.abs(a.z)*(w[a.dimension]||1); });
  return liste.slice(0, maxJeLauf===undefined?MAX_JE_LAUF:maxJeLauf).map(function(f){
    return { id:id(f), name:merkmalsName(f), dimension:f.dimension, schnitt:f.schnitt, ergebnis:f.ergebnis, n:f.n, abweichungProzentpunkte:f.abweichungProzentpunkte, zBeobachtet:f.z,
             text:'In der Lage "'+f.schnitt+'" weicht '+f.ergebnis+' um '+f.abweichungProzentpunkte+' Prozentpunkte von der Vorhersage ab; dem Modell fehlt dort etwas.' };
  });
}
/* Wie viele Hypothesen sind bisher geprueft? Sie zaehlen in der Huerde mit. */
function bisherGeprueft(register){ var m={}; ((register&&register.eintraege)||[]).forEach(function(e){ if(e.art==='hypothese' && e.entscheidung!=='nicht pruefbar') m[e.hypothese]=true; }); return Object.keys(m).length; }
/* Uebertragbarkeit (Beanstandung ChatGPT 15.12.): Eine Hypothese ueber eine Lage ist nur pruefbar, wenn die Lage in mindestens MIN_FENSTER Zeitfenstern
   sowohl im Lernteil als auch im Pruefteil je mindestens MIN_ZELLE Spiele hat. Sonst gibt es keinen historischen Vergleichsfall (zum Beispiel eine
   Saison, die es im Lernteil noch nicht gab). Das ist keine Ablehnung am Ergebnis, sondern "nicht pruefbar"; es kostet keinen Platz in der Huerde. */
function uebertragbar(folgen, name){
  var zaehle=function(zl){ var n=0; zl.forEach(function(z){ if(z.x[name]===1) n++; }); return n; };
  var je=(folgen||[]).map(function(f){ return { lernen:zaehle(f.lernen), pruefen:zaehle(f.pruefen) }; });
  var ok=je.filter(function(x){ return x.lernen>=MIN_ZELLE && x.pruefen>=MIN_ZELLE; }).length;
  return { ok:ok>=MIN_FENSTER, fensterMitFaellen:ok, je:je, verlangt:MIN_FENSTER, minZelle:MIN_ZELLE };
}
function eintragNichtPruefbar(h, u, stand, basis, kennung){
  return Object.assign({ menge:'alle', art:'hypothese', name:h.name, hypothese:h.id, zu:basis||[], pruefart:'walk-forward', z:null, huerde:null, vorsprung:null, standardfehler:null, fenster:u.je,
           entscheidung:'nicht pruefbar', text:h.text+' Nicht pruefbar: nur in '+u.fensterMitFaellen+' von '+u.je.length+' Zeitfenstern mit je mindestens '+u.minZelle+' Faellen im Lern- und Pruefteil (verlangt '+u.verlangt+').', stand:stand }, kennung||{});
}
/* Merkmal 1/0 je Zeile. dims: aus fehleranalyse.dimsBauen(), aufgebaut an den Pruefspielen. */
function markieren(zeilen, h, dims){
  var d=dims.filter(function(x){ return x.name===h.dimension; })[0];
  if(!d) return null;
  return zeilen.map(function(z){ var x=Object.assign({}, z.x); x[h.name]=(d.f({ z:z })===h.schnitt)?1:0; return Object.assign({}, z, { x:x }); });
}
/* Eintrag fuer das Experimentregister */
function eintrag(h, ergebnis, huerde, stand, basis, kennung){
  return Object.assign({ menge:'alle', art:'hypothese', name:h.name, hypothese:h.id, zu:basis||[], pruefart:'walk-forward', z:ergebnis.z, huerde:huerde, vorsprung:ergebnis.vorsprung, standardfehler:ergebnis.standardfehler,
           fenster:ergebnis.fenster, entscheidung:ergebnis.besteHuerde?'angenommen':'abgelehnt', text:h.text, stand:stand, zBeobachtet:h.zBeobachtet }, kennung||{});
}
module.exports={ lernstrategie:lernstrategie, FLAUTE:FLAUTE, uebertragbar:uebertragbar, eintragNichtPruefbar:eintragNichtPruefbar, MIN_ZELLE:MIN_ZELLE, MIN_FENSTER:MIN_FENSTER, bilden:bilden, bisherGeprueft:bisherGeprueft, markieren:markieren, eintrag:eintrag, id:id, merkmalsName:merkmalsName, MAX_JE_LAUF:MAX_JE_LAUF };
