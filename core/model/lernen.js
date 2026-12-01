/* ===================================================================================
   LERNEN AUS VERSUCHEN (Stufe 2 des Denk-Plans, 1.12.2026) - Kern, ohne Fachwissen und ohne Sprachmodell.
   Der Core merkt sich, in welcher FAMILIE von Merkmalen (hier: Operation der Grammatik) Versuche sich gelohnt haben,
   und sucht beim naechsten Mal mit begrenztem Budget bevorzugt dort. Das Gedaechtnis wird NUR aus dem Versuchsprotokoll
   abgeleitet (nichts Verstecktes): Erfolg = Kandidat wurde GEWAEHLT (angenommen und nicht redundant), Versuch = jeder
   registrierte Kandidat mit Ergebnis.
   Auswahl: Thompson-Ziehung mit festem Startwert (Beta(1+Erfolge, 1+Misserfolge) je Familie, jede Familie behaelt eine Restchance).
   Ehrlichkeit: Ein kleineres Budget senkt die Huerde (weniger Kandidaten), aber nur, wenn es VORHER festgelegt ist - es wird
   vor dem Datenzugriff gewaehlt, und die Huerde rechnet mit genau den Kandidaten, die wirklich getestet werden.
   Grenze: Das Gedaechtnis hilft nur, wenn die Welt gleich bleibt (gleiche Arten von Zusammenhaengen). Aendert sie sich, merkt der
   Core es an sinkender Trefferquote (siehe Lernkurve), und die Restchance sorgt dafuer, dass er andere Familien wieder probiert.
   =================================================================================== */
var PS=require('./pruefstand.js'), MB=require('./merkmalsbau.js');

function gamma(R, a){      /* Marsaglia-Tsang, a>0 */
  if(a<1){ var g=gamma(R,a+1); return g*Math.pow(Math.max(R.u(),1e-12), 1/a); }
  var d=a-1/3, c=1/Math.sqrt(9*d);
  for(;;){ var x=R.n(), v=1+c*x; if(v<=0) continue; v=v*v*v; var u=R.u();
    if(Math.log(Math.max(u,1e-12)) < 0.5*x*x+d-d*v+d*Math.log(v)) return d*v; }
}
function beta(R,a,b){ var x=gamma(R,a), y=gamma(R,b); return x/(x+y); }

/* Gedaechtnis aus Protokollen: { familie:{ versuche, erfolge } }. gewaehlt = Liste der gewaehlten Kandidatennamen je Protokoll. */
function gedaechtnis(protokolle, gewaehltListen, vergessen){
  var g={}, v=vergessen===undefined?1:vergessen;     /* v<1: aeltere Kampagnen zaehlen weniger (Welt kann sich aendern) */
  protokolle.forEach(function(P,i){
    var gew=(gewaehltListen&&gewaehltListen[i])||[], reg={}, wt=Math.pow(v, protokolle.length-1-i);
    P.eintraege.forEach(function(e){
      if(e.art==='registriert') reg[e.nr]=e;
      else if(e.art==='ergebnis'){
        var kd=reg[e.bezug], f=(kd&&e.ergebnis.familie)||'?';
        if(!g[f]) g[f]={ versuche:0, erfolge:0 };
        g[f].versuche+=wt; if(gew.indexOf(kd.name)>=0) g[f].erfolge+=wt;
      }
    });
  });
  return g;
}
/* Budget Kandidaten waehlen. strategie: 'zufall' | 'thompson' | 'alle'. Deterministisch mit seed. Rueckgabe: Teilliste von kand. */
function waehleKandidaten(kand, g, budget, strategie, seed, erkundung){
  if(strategie==='alle' || budget>=kand.length) return kand.slice();
  var R=PS.rng(seed), rest=kand.slice(), pick=[];
  while(pick.length<budget && rest.length){
    var i, frei=Math.ceil(budget*(erkundung===undefined?0.25:erkundung));     /* die ersten Plaetze: reine Erkundung, gleiche Chance fuer jeden Kandidaten */
    if(strategie==='zufall' || pick.length<frei) i=Math.floor(R.u()*rest.length);
    else {
      var fam={}; rest.forEach(function(k){ if(fam[k.op]===undefined){ var h=g[k.op]||{ versuche:0, erfolge:0 }; fam[k.op]=beta(R, 1+h.erfolge, 1+h.versuche-h.erfolge); } });
      var best=null; Object.keys(fam).forEach(function(f){ if(best===null||fam[f]>fam[best]) best=f; });
      i=rest.findIndex(function(k){ return k.op===best; });
    }
    pick.push(rest[i]); rest.splice(i,1);
  }
  return pick;
}
/* Eine Kampagne: Budget waehlen (vor dem Datenzugriff), Beweismaschine mit Auswahl, Ergebnis + Protokoll. */
function kampagne(zeilen, K, kand, g, budget, strategie, seed, opt){
  var wahl=waehleKandidaten(kand, g, budget, strategie, seed, opt&&opt.erkundung);
  var r=MB.denkschleifeAuswahl(zeilen, K, wahl, opt||{});
  r.versucht=wahl.map(function(k){ return k.name; });
  return r;
}
module.exports={ gedaechtnis:gedaechtnis, waehleKandidaten:waehleKandidaten, kampagne:kampagne, beta:beta };
