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
      var fam={}; rest.forEach(function(k){ if(fam[k.familie||k.op]===undefined){ var h=g[k.familie||k.op]||{ versuche:0, erfolge:0 }; fam[k.familie||k.op]=beta(R, 1+h.erfolge, 1+h.versuche-h.erfolge); } });
      var best=null; Object.keys(fam).forEach(function(f){ if(best===null||fam[f]>fam[best]) best=f; });
      i=rest.findIndex(function(k){ return (k.familie||k.op)===best; });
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
/* ---------- Ohne festes Budget: alles in gelernter Reihenfolge, Alpha laeuft ab ----------
   Reihenfolge: Thompson-Ziehung je Familie (Gedaechtnis), jeder 4. Platz Erkundung (gleiche Chance fuer alle). Der i-te Test bekommt
   das Niveau alpha/(i(i+1)); die Summe bleibt unter alpha, GLEICH WO man aufhoert. Darum braucht es keine feste Zahl: aufhoeren
   darf man jederzeit (Zeit, Rechenaufwand), die Aussage bleibt gueltig. Vorne in der Reihe ist es leichter, hinten schwerer. */
function reihenfolge(kand, g, seed, erkundung){
  var R=PS.rng(seed), rest=kand.slice(), out=[], takt=Math.max(2, Math.round(1/(erkundung===undefined?0.25:erkundung)));
  while(rest.length){
    var i;
    if(out.length%takt===takt-1) i=Math.floor(R.u()*rest.length);
    else {
      var fam={}; rest.forEach(function(k){ if(fam[k.familie||k.op]===undefined){ var h=g[k.familie||k.op]||{ versuche:0, erfolge:0 }; fam[k.familie||k.op]=beta(R, 1+h.erfolge, 1+h.versuche-h.erfolge); } });
      var best=null; Object.keys(fam).forEach(function(f){ if(best===null||fam[f]>fam[best]) best=f; });
      i=rest.findIndex(function(k){ return (k.familie||k.op)===best; });
    }
    out.push(rest[i]); rest.splice(i,1);
  }
  return out;
}
function niveauFolge(n, alpha){ var a=[]; for(var i=1;i<=n;i++) a.push(alpha/(i*(i+1))); return a; }
/* Kampagne ohne Budget. opt.maxVersuche (nur Rechenzeit, keine Statistik): spaeter abbrechen ist erlaubt. */
function kampagneAuto(zeilen, K, kand, g, seed, opt){
  opt=opt||{};
  var ord=reihenfolge(kand, g, seed, opt.erkundung);
  if(opt.vorrang && opt.vorrang.length){     /* Vorschlaege mit nachgewiesenem Wert zuerst (bekommen die groessten Niveaus) */
    var vn=opt.vorrang, vor=[]; vn.forEach(function(n){ var k=ord.filter(function(x){ return x.name===n; })[0]; if(k) vor.push(k); });
    ord=vor.concat(ord.filter(function(x){ return vn.indexOf(x.name)<0; }));
  }
  if(opt.maxVersuche) ord=ord.slice(0,opt.maxVersuche);
  var r=MB.denkschleifeAuswahl(zeilen, K, ord, Object.assign({}, opt, { niveaus:niveauFolge(ord.length, 0.025) }));
  r.versucht=ord.map(function(k){ return k.name; });
  if(opt.grenze){     /* Nachweisgrenze am ersten und am letzten Niveau dieser Kampagne (kostet Rechenzeit) */
    var nv=niveauFolge(ord.length, 0.025);
    r.grenze={ erstes:nachweisgrenze(zeilen, K, nv[0], seed+1), letztes:nachweisgrenze(zeilen, K, nv[nv.length-1], seed+2) };
  }
  return r;
}
/* Nachweisgrenze durch EIGENE Probe (Pflanztest im Kern): Der Core zieht aus seinem Basismodell neue Ausgaenge, pflanzt ein
   Zufallsmerkmal mit Wirkung s hinein und prueft, ab welchem s er es bei diesem Niveau in mindestens 80 % der Wiederholungen findet.
   Ergebnis: kleinste nachweisbare Wirkung (Verschiebung der Log-Quote je Standardabweichung) mit den vorhandenen Spielen.
   Keine Annahmen ueber das Fachgebiet: nur Basismerkmale und Zeitreihenfolge der Zeilen. */
var STUFEN=[0.05,0.075,0.1,0.15,0.2,0.3,0.45,0.6,0.9];
function nachweisgrenze(zeilen, K, niveau, seed, opt){
  opt=opt||{};
  var reps=opt.wiederholungen||5, basis=Object.keys(zeilen[0].x).filter(function(n){ return /^ln[A-Z]/.test(n); }).slice(0,K);
  var rich=K===2?[1,-1]:(function(){ var a=[1]; for(var i=1;i<K-1;i++) a.push(0); a.push(-1); return a; })(), tabelle=[], gefunden=null;
  for(var si=0; si<STUFEN.length && gefunden===null; si++){
    var st=STUFEN[si], treffer=0;
    for(var rep=0; rep<reps; rep++){
      var R=PS.rng(seed*1000+si*37+rep+1);
      var neu=zeilen.map(function(z){
        var f=R.n(), lg=basis.map(function(b,k){ return z.x[b]+st*f*rich[k]; }), m=Math.max.apply(null,lg), e=lg.map(function(v){ return Math.exp(v-m); }), t=e.reduce(function(a,b){ return a+b; },0), r=R.u()*t, y=0, acc=e[0];
        while(r>acc && y<K-1){ y++; acc+=e[y]; }
        var x=Object.assign({}, z.x); x.plant=f;
        return Object.assign({}, z, { x:x, y:y, stand:{ plant:'0000-00-00' } });
      });
      var res=PS.pruefeKandidaten(neu, K, [{ name:'plant' }], { versuche:1, alpha:niveau });
      if(res.entscheidungen[0].entscheidung==='angenommen' || res.entscheidungen[0].entscheidung==='Verdacht') treffer++;
    }
    tabelle.push({ staerke:st, treffer:treffer, von:reps });
    if(treffer/reps>=0.8) gefunden=st;
  }
  return { staerke:gefunden, tabelle:tabelle, niveau:niveau, spiele:zeilen.length };
}
/* Wie viele Spiele waeren noetig, um eine Wirkung s zu belegen? Die Schwelle waechst mit 1/Wurzel(n): n * (Grenze/s)^2. */
function spieleNoetig(grenze, s){ return Math.ceil(grenze.spiele*Math.pow(grenze.staerke/s, 2)); }
module.exports={ nachweisgrenze:nachweisgrenze, reihenfolge:reihenfolge, niveauFolge:niveauFolge, kampagneAuto:kampagneAuto, spieleNoetig:spieleNoetig, gedaechtnis:gedaechtnis, waehleKandidaten:waehleKandidaten, kampagne:kampagne, beta:beta };
