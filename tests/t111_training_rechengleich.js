/* ===================================================================================
   t111 - Das schnelle Training rechnet genau dasselbe wie der alte, langsame Weg.
   Der schnelle Weg in lagen.js spart nur doppelte Durchlaeufe (Wahrscheinlichkeiten einmal je
   Lernstand statt mehrfach). Jede Zahl muss bitgleich bleiben: Gewichte, jede Runde, jeder Verlust.
   A  Vergleich mit einer woertlichen Kopie des alten Verfahrens auf kuenstlichen Daten
      (mehrere Gruppenwahlen, mit und ohne Geduld-Abbruch, minRunden).
   B  Vergleich auf echten Spielen (eine Liga-Teilmenge), falls die Daten vorliegen.
   C  Gegenprobe: eine minimal veraenderte Kopie (Schrittwachstum 1,5 -> 1,49) wird als
      verschieden erkannt - der Vergleich ist nicht blind.
   Laedt beta.html nicht.
   =================================================================================== */
var fs=require('fs'), path=require('path');
var u=require('./umgebung.js');
var LA=require('../core/model/lagen.js');

/* ---- woertliche Kopie des alten Verfahrens (Stand 0d86090) ---- */
function altFabrik(wachstum){
  function wahrsch(w, v){
    var K=w.length, l=new Array(K), m=-Infinity, i, k;
    for(k=0;k<K;k++){ var s=0; for(i=0;i<v.length;i++) s+=w[k][i]*v[i]; l[k]=s; if(s>m) m=s; }
    var e=l.map(function(s){ return Math.exp(s-m); }), t=0;
    for(k=0;k<K;k++) t+=e[k];
    return e.map(function(x){ return x/t; });
  }
  function verlust(w, daten){
    var s=0; daten.forEach(function(d){ s+=-Math.log(Math.max(1e-12, wahrsch(w,d.v)[d.y])); });
    return s/daten.length;
  }
  function bremseKosten(w, anker, b){
    var s=0; for(var k=0;k<w.length;k++) for(var i=0;i<w[k].length;i++) s+=Math.pow(w[k][i]-anker[k][i],2);
    return 0.5*b*s;
  }
  function runde(w, daten, opt){
    var K=w.length, F=daten[0].v.length, g=[], n=daten.length;
    for(var k0=0;k0<K;k0++) g.push(new Array(F).fill(0));
    daten.forEach(function(d){
      var p=wahrsch(w,d.v);
      for(var k=0;k<K;k++){ var f=p[k]-(d.y===k?1:0); for(var i=0;i<F;i++) g[k][i]+=f*d.v[i]; }
    });
    var anker=opt.anker, alt=verlust(w,daten)+bremseKosten(w,anker,opt.bremse), schritt=opt.schritt;
    for(var versuch=0; versuch<12; versuch++){
      var neu=[];
      for(var k1=0;k1<K;k1++) neu.push([]);
      for(var k=0;k<K;k++) for(var i=0;i<F;i++){
        var br=opt.bremse*(w[k][i]-anker[k][i]);
        neu[k][i]=w[k][i]-schritt*(g[k][i]/n+br);
      }
      if(verlust(neu,daten)+bremseKosten(neu,anker,opt.bremse) <= alt) return { w:neu, schritt:schritt*wachstum };
      schritt/=2;
    }
    return { w:w, schritt:opt.schritt };
  }
  return function trainieren(lernen, pruefen, gruppen, opt){
    var M=LA.MERKMALE, namen=LA.namenVon(gruppen, M);
    var st=standardisierung(lernen, namen, M);
    function vektor(x){ return namen.map(function(n){ return (x[n]-st.mittel[n])/st.streuung[n]; }); }
    var dl=lernen.map(function(z){ return { v:vektor(z.x), y:z.y }; });
    var dp=pruefen.map(function(z){ return { v:vektor(z.x), y:z.y }; });
    function anfang(){ var w=[]; for(var k=0;k<M.basis.length;k++){ w.push([]); namen.forEach(function(n){ w[k].push(n===M.basis[k]?1:0); }); } return w; }
    var w=anfang(), anker=anfang(), versionen=[], beste=null, ohneBesserung=0, schritt=opt.lernrate;
    for(var r=0;r<=opt.maxRunden;r++){
      var vl=verlust(w,dl), vp=verlust(w,dp);
      versionen.push({ runde:r, lernstand:'L'+r, verlustLernen:vl, verlustPruefen:vp, pruefsumme:LA.pruefsumme(w) });
      if(!beste || vp<beste.vp-1e-7){ beste={ vp:vp, vl:vl, runde:r, w:w.map(function(x){return x.slice();}) }; ohneBesserung=0; }
      else if(++ohneBesserung>=opt.geduld && r>=(opt.minRunden||0)) break;
      var rr=runde(w, dl, { schritt:schritt, bremse:opt.bremse, anker:anker }); w=rr.w; schritt=rr.schritt;
    }
    return { gruppen:gruppen, namen:namen, standardisierung:st, gewichte:beste.w, runde:beste.runde,
             verlustLernen:beste.vl, verlustPruefen:beste.vp, versionen:versionen, pruefsumme:LA.pruefsumme(beste.w) };
  };
}
function standardisierung(zeilen, namen, M){
  var mw={}, sd={};
  namen.forEach(function(n){
    if(M.basis.indexOf(n)>=0){ mw[n]=0; sd[n]=1; return; }
    var s=0, q=0, c=zeilen.length;
    zeilen.forEach(function(z){ s+=z.x[n]; });
    var m=s/c; zeilen.forEach(function(z){ q+=Math.pow(z.x[n]-m,2); });
    mw[n]=m; sd[n]=Math.sqrt(q/c)||1;
  });
  return { mittel:mw, streuung:sd };
}
var altTrain=altFabrik(1.5), falschTrain=altFabrik(1.49);
function gleich(a, b){ return JSON.stringify(a)===JSON.stringify(b); }

/* ---- kuenstliche Daten: feste Pseudozufallsfolge, keine Uhr ---- */
function zufallsquelle(s){ var a=s>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function kuenstlich(n, start){
  var z=zufallsquelle(start), M=LA.MERKMALE, alle=[];
  Object.keys(M).forEach(function(g){ alle=alle.concat(M[g]); });
  var zeilen=[];
  for(var j=0;j<n;j++){
    var x={}; alle.forEach(function(nm){ x[nm]=z()*2-1; });
    var pH=0.3+0.4*z(), pD=(1-pH)*(0.3+0.2*z()); x.lnH=Math.log(pH); x.lnD=Math.log(pD); x.lnA=Math.log(1-pH-pD);
    var r=z(), stark=x[M.staerke[0]]||0, y=r<pH+0.05*stark?0:(r<pH+pD?1:2);
    zeilen.push({ r:{ datum:'2020-01-01', liga:'xx.1' }, x:x, y:y });
  }
  return zeilen;
}

u.block('A. Kuenstliche Daten: schnell = alt, bitgleich');
var lern=kuenstlich(1500, 11), pruef=kuenstlich(400, 12);
var faelle=[
  { g:[], o:{ maxRunden:60, geduld:100, lernrate:1, bremse:0.0001 } },
  { g:['staerke'], o:{ maxRunden:80, geduld:5, lernrate:1, bremse:0.0001 } },
  { g:['staerke','form','termin'], o:{ maxRunden:50, geduld:3, lernrate:4, bremse:0.01, minRunden:20 } },
  { g:['ort','ruhe','saison'], o:{ maxRunden:0, geduld:1, lernrate:1, bremse:0.0001 } }
];
faelle.forEach(function(f){
  var a=altTrain(lern, pruef, f.g, f.o), b=LA.trainieren(lern, pruef, f.g, f.o);
  u.pruef('Gruppen '+JSON.stringify(f.g)+' maxRunden '+f.o.maxRunden+': Ergebnis bitgleich ('+b.versionen.length+' Runden)', gleich(a,b));
});

u.block('B. Echte Spiele (Teilmenge), falls vorhanden');
var echt=null;
try{
  var AL=require('../core/model/aufnahme_lauf.js'), ctx=AL.kontextLaden();
  var pool=ctx.zeilen.filter(function(z){ return !z.r.zusatz && z.r.datum<'2020-07-01' && z.r.liga && /^de\./.test(z.r.liga) && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'); });
  if(pool.length>500){ var c=Math.floor(pool.length*0.85); echt={ l:pool.slice(0,c), p:pool.slice(c) }; }
}catch(e){ console.log('  (echte Daten nicht ladbar: '+e.message+')'); }
if(echt){
  var oe={ maxRunden:120, geduld:100, lernrate:1, bremse:0.0001 };
  var a2=altTrain(echt.l, echt.p, ['staerke','form'], oe), b2=LA.trainieren(echt.l, echt.p, ['staerke','form'], oe);
  u.pruef('Echte Spiele ('+echt.l.length+' Lern, '+echt.p.length+' Pruef): Ergebnis bitgleich, Pruefsumme '+b2.pruefsumme, gleich(a2,b2));
} else u.pruef('Echte Spiele: Daten fehlen - Teil B uebersprungen (kein Fehler, A und C tragen den Nachweis)', true);

u.block('C. Gegenprobe: der Vergleich erkennt eine kleine Abweichung');
var f0=faelle[1], c1=falschTrain(lern, pruef, f0.g, f0.o), c2=LA.trainieren(lern, pruef, f0.g, f0.o);
u.pruef('Veraenderte Kopie (Schrittwachstum 1,49) wird als verschieden erkannt', !gleich(c1,c2));

process.exit(u.bilanz()?1:0);
