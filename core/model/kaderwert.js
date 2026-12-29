/* ===================================================================================
   ONDO CORE - Verfahren Kw "Kaderwert" (28.12.2026): Grundverfahren A plus Marktwerte der Kader, ueber die Zusatzstufe (zusatz.js).
   Vier Gewichte, alles Unterschiede Heim minus Gast, alles vor dem Spiel bekannt:
     kw_best   Log-Marktwert der elf teuersten Spieler des Kaders
     kw_elf    Log-Marktwert der erwarteten Startelf minus kw_best (Geschichte: Startelf des vorigen Ligaspiels; kommend: vorab vorausgesagte Elf)
     basis     ln(pH/pA) des Grundverfahrens: so darf das Gewicht des Grundverfahrens sinken, wenn der Kaderwert bekannt ist
     heim      1: Verschiebung des Heimvorteils
   Vergleichsmodell OHNE Marktwerte (Forderung ChatGPT 28.12.2026): gleiche Stufe, gleiche Spiele, gleiches Training, nur basis und heim.
   Fehlt kw_best oder kw_elf, gilt das Spiel als "ohne Wert": Es lernt hier nicht mit und bekommt genau die Wahrscheinlichkeit von A.
   Reine Funktionen, kein Netz, keine Uhr.
   =================================================================================== */
var ZU=require('./zusatz.js');
var NAMEN=['kw_best','kw_elf'], TAU=1, MIN_MIT_WERT=9;
function m(n){ return { name:n, einheit:1, tau:TAU }; }
var SPEC=[m('kw_best'), m('kw_elf'), m('basis'), m('heim')], SPEC_OHNE=[m('basis'), m('heim')];
/* Werte eines Spiels fuer die Zusatzstufe; null = fehlend (nicht 0) */
function werte(x, p){ if(!x || !ZU.zahl(x.kw_best) || !ZU.zahl(x.kw_elf)) return null; return { kw_best:x.kw_best, kw_elf:x.kw_elf, basis:Math.log(Math.max(1e-12,p[0])/Math.max(1e-12,p[2])), heim:1 }; }
/* faelle: [{ p, x:{kw_best,kw_elf}, y }] */
function trainieren(faelle, spec){ return ZU.trainieren(faelle.map(function(f){ return { p:f.p, y:f.y, v:werte(f.x, f.p) }; }), spec||SPEC); }
function vorhersagen(mo, p, x){ return ZU.vorhersagen(mo, p, werte(x, p)); }
/* Kommendes Spiel aus Bzzoiro-Marktwerten: kader { spielerId: Wert } je Mannschaft, elf = vorausgesagte elf IDs. Unvollstaendig = null, nie 0. */
function mannschaft(kader, elf){
  if(!kader || !elf || elf.length!==11) return null;
  var w=Object.keys(kader).map(function(k){ return kader[k]; }).filter(function(v){ return ZU.zahl(v) && v>0; }).sort(function(a,b){ return b-a; });
  var e=elf.map(function(id){ return kader[id]; }).filter(function(v){ return ZU.zahl(v) && v>0; });
  if(w.length<11 || e.length<MIN_MIT_WERT) return null;
  var s=function(l){ return l.reduce(function(a,b){ return a+b; },0); };
  return { best:s(w.slice(0,11)), elf:s(e)*11/e.length };   /* hoechstens zwei Spieler ohne Wert: mit dem Mittel der uebrigen Elf */
}
function spiel(h, a){ if(!h || !a) return null; var f=function(x,y){ return Math.log(x+1e6)-Math.log(y+1e6); }, b=f(h.best,a.best); return { kw_best:Math.round(b*100)/100, kw_elf:Math.round((f(h.elf,a.elf)-b)*100)/100 }; }
module.exports={ NAMEN:NAMEN, SPEC:SPEC, SPEC_OHNE:SPEC_OHNE, TAU:TAU, MIN_MIT_WERT:MIN_MIT_WERT, werte:werte, trainieren:trainieren, vorhersagen:vorhersagen, mannschaft:mannschaft, spiel:spiel };
