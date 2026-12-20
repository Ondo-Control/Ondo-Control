/* ===================================================================================
   ONDO CORE - Gradient-Boosting mit Entscheidungsbaeumen (Verfahrensvergleich, Ondos Auftrag vom 20.12.2026).
   Idee: Das lineare Modell liefert je Spiel drei Logits (Heimsieg, Remis, Auswaertssieg). Darauf lernen kleine Entscheidungsbaeume
   (Tiefe 3) Schritt fuer Schritt, was das lineare Modell noch falsch macht. Ein Baum der Tiefe 3 verknuepft bis zu drei Merkmale mit
   Schwellen: er findet damit Wechselwirkungen ("Form schlecht UND Gegner stark UND spaete Saison") und nichtlineare Verlaeufe selbst,
   ohne dass sie vorher als Hypothese formuliert werden muessen.
   Lernen: Newton-Schritt je Blatt (Gradient und Kruemmung der Log-Loss), kleine Schrittweite, Zufallsauswahl der Zeilen je Runde
   (fester Startwert), Stopp ueber die zeitlich spaetere Stoppmenge (wie lagen.js). Die Schwellen werden nur aus den Trainingszeilen
   bestimmt. Deterministisch, kein Netz, keine Uhr.
   =================================================================================== */
var EINST = { tiefe:3, schritt:0.05, lambda:5, minHessian:20, minZeilen:150, maxRunden:600, geduld:40, anteil:0.7, stufen:32, seed:20261220 };

function rng(seed){ var s=seed>>>0; return function(){ s=(s+0x6D2B79F5)>>>0; var t=s; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }

/* Schwellen je Merkmal aus den Trainingswerten (Quantile, ohne Doppel) */
function schwellen(X, n, D, stufen){
  var cuts=[];
  for(var d=0; d<D; d++){
    var v=new Float64Array(n); for(var i=0;i<n;i++) v[i]=X[i*D+d];
    v.sort(); var c=[], last=null;
    for(var q=1;q<stufen;q++){ var x=v[Math.min(n-1, Math.floor(q*n/stufen))]; if(last===null || x>last){ c.push(x); last=x; } }
    cuts.push(c);
  }
  return cuts;
}
/* Stufen je Zeile: Stufe b heisst Wert <= cuts[b] (b < Anzahl Schwellen) oder groesser als alle */
function einstufen(X, n, D, cuts){
  var B=new Uint8Array(n*D);
  for(var d=0; d<D; d++){ var c=cuts[d], m=c.length;
    for(var i=0;i<n;i++){ var x=X[i*D+d], lo=0, hi=m; while(lo<hi){ var mid=(lo+hi)>>1; if(x<=c[mid]) hi=mid; else lo=mid+1; } B[d*n+i]=lo; } }
  return B;
}
function softmaxZeile(F, i, K, out){ var m=-Infinity, k, t=0; for(k=0;k<K;k++) if(F[i*K+k]>m) m=F[i*K+k]; for(k=0;k<K;k++){ out[k]=Math.exp(F[i*K+k]-m); t+=out[k]; } for(k=0;k<K;k++) out[k]/=t; }
function logLoss(F, y, n, K){ var p=new Float64Array(K), s=0; for(var i=0;i<n;i++){ softmaxZeile(F,i,K,p); s+=-Math.log(Math.max(1e-12,p[y[i]])); } return s/n; }

/* Einen Baum bauen. idx: Zeilen (Teilauswahl), B: Stufen (Merkmal-major, Laenge n*D), g,h: Gradient/Kruemmung je Zeile */
function baum(idx, B, n, D, nStufen, g, h, e){
  var knoten=[];
  function blatt(ix){ var G=0,H=0; for(var j=0;j<ix.length;j++){ G+=g[ix[j]]; H+=h[ix[j]]; } return { w:-G/(H+e.lambda)*e.schritt }; }
  function wachsen(ix, tiefe){
    var id=knoten.length; knoten.push(null);
    var G=0,H=0; for(var j=0;j<ix.length;j++){ G+=g[ix[j]]; H+=h[ix[j]]; }
    if(tiefe>=e.tiefe || ix.length<2*e.minZeilen){ knoten[id]=blatt(ix); return id; }
    var best=null, basis=G*G/(H+e.lambda), gH=new Float64Array(33), hH=new Float64Array(33), cH=new Int32Array(33);
    for(var d=0; d<D; d++){
      var S=nStufen[d]+1; if(S<2) continue;
      gH.fill(0,0,S); hH.fill(0,0,S); cH.fill(0,0,S);
      var off=d*n; for(j=0;j<ix.length;j++){ var r=ix[j], b=B[off+r]; gH[b]+=g[r]; hH[b]+=h[r]; cH[b]++; }
      var GL=0,HL=0,CL=0;
      for(var s=0;s<S-1;s++){
        GL+=gH[s]; HL+=hH[s]; CL+=cH[s];
        var GR=G-GL, HR=H-HL, CR=ix.length-CL;
        if(CL<e.minZeilen || CR<e.minZeilen || HL<e.minHessian || HR<e.minHessian) continue;
        var gain=GL*GL/(HL+e.lambda)+GR*GR/(HR+e.lambda)-basis;
        if(gain>1e-9 && (!best || gain>best.gain)) best={ gain:gain, d:d, s:s };
      }
    }
    if(!best){ knoten[id]=blatt(ix); return id; }
    var li=[], re=[], o2=best.d*n; for(j=0;j<ix.length;j++){ if(B[o2+ix[j]]<=best.s) li.push(ix[j]); else re.push(ix[j]); }
    var k={ d:best.d, s:best.s, gain:best.gain }; knoten[id]=k;
    k.l=wachsen(li, tiefe+1); k.r=wachsen(re, tiefe+1);
    return id;
  }
  wachsen(idx, 0);
  return knoten;
}
function baumWert(t, B, n, i){ var k=t[0], id=0; while(k.w===undefined){ id=(B[k.d*n+i]<=k.s)?k.l:k.r; k=t[id]; } return k.w; }

/* Training. Xt/Xs: Float64Array (Zeilen x D) fuer Training und Stopp, Ft/Fs: Anfangs-Logits (Zeilen x K), yt/ys: Klassen.
   -> { cuts, baeume:[[Baum je Klasse], ...], runden, verlustStopp, verlauf } */
function trainieren(Xt, Ft0, yt, Xs, Fs0, ys, D, K, einst){
  var e=Object.assign({}, EINST, einst||{}), nt=yt.length, ns=ys.length, R=rng(e.seed);
  var cuts=schwellen(Xt, nt, D, e.stufen), nSt=cuts.map(function(c){ return c.length; });
  var Bt=einstufen(Xt, nt, D, cuts), Bs=einstufen(Xs, ns, D, cuts);
  var Ft=Float64Array.from(Ft0), Fs=Float64Array.from(Fs0), p=new Float64Array(K), g=new Float64Array(nt), h=new Float64Array(nt);
  var alle=[], beste={ v:logLoss(Fs, ys, ns, K), r:0 }, ohne=0, verlauf=[beste.v];
  var Pt=new Float64Array(nt*K), fest=e.festeRunden!==undefined && e.festeRunden!==null;   /* festeRunden: genau so viele Runden, ohne Stoppblock (Auftrag 1.1) */
  for(var r=1; r<=(fest?e.festeRunden:e.maxRunden); r++){
    for(var i=0;i<nt;i++){ softmaxZeile(Ft,i,K,p); for(var k=0;k<K;k++) Pt[i*K+k]=p[k]; }
    var idx=[]; for(i=0;i<nt;i++) if(R()<e.anteil) idx.push(i);
    var runde=[];
    for(k=0;k<K;k++){
      for(i=0;i<nt;i++){ var pk=Pt[i*K+k]; g[i]=pk-(yt[i]===k?1:0); h[i]=Math.max(pk*(1-pk),1e-6); }
      var t=baum(idx, Bt, nt, D, nSt, g, h, e); runde.push(t);
    }
    for(k=0;k<K;k++){ var tk=runde[k]; for(i=0;i<nt;i++) Ft[i*K+k]+=baumWert(tk, Bt, nt, i); for(i=0;i<ns;i++) Fs[i*K+k]+=baumWert(tk, Bs, ns, i); }
    alle.push(runde);
    if(fest){ beste={ v:null, r:r }; continue; }
    var vs=logLoss(Fs, ys, ns, K); verlauf.push(vs);
    if(vs<beste.v-1e-7){ beste={ v:vs, r:r }; ohne=0; } else if(++ohne>=e.geduld) break;
  }
  return { einst:e, cuts:cuts, baeume:alle.slice(0, beste.r), runden:beste.r, verlustStopp:beste.v, verlauf:verlauf };
}
/* Logits fuer neue Zeilen: F0 (Anfangs-Logits) + Summe der Baumwerte */
function logits(m, X, F0, D, K){
  var n=F0.length/K, B=einstufen(X, n, D, m.cuts), F=Float64Array.from(F0);
  m.baeume.forEach(function(runde){ for(var k=0;k<K;k++){ var t=runde[k]; for(var i=0;i<n;i++) F[i*K+k]+=baumWert(t, B, n, i); } });
  return F;
}
function wahrscheinlichkeiten(F, K){ var n=F.length/K, P=new Float64Array(F.length), p=new Float64Array(K); for(var i=0;i<n;i++){ softmaxZeile(F,i,K,p); for(var k=0;k<K;k++) P[i*K+k]=p[k]; } return P; }
/* Wie oft jedes Merkmal fuer eine Teilung benutzt wurde, mit Summe des Gewinns (Erklaerung fuer Berichte) */
function wichtigkeit(m, namen){
  var s={}; m.baeume.forEach(function(runde){ runde.forEach(function(t){ t.forEach(function(k){ if(k.w===undefined){ var nm=namen[k.d]; s[nm]=(s[nm]||0)+k.gain; } }); }); });
  return Object.keys(s).map(function(k){ return { merkmal:k, gewinn:s[k] }; }).sort(function(a,b){ return b.gewinn-a.gewinn; });
}
module.exports={ EINST:EINST, trainieren:trainieren, logits:logits, wahrscheinlichkeiten:wahrscheinlichkeiten, wichtigkeit:wichtigkeit, schwellen:schwellen, einstufen:einstufen };
