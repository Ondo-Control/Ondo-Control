/* ===================================================================================
   ONDO CORE - Verfahrensvergleich (Ondos Auftrag vom 20.12.2026), Schritt 4: sequenzielle Bestaetigung an echten Daten.
   Grundlage: die gepaarten Verlustdifferenzen je Spiel aus vv_lauf.js (echte Zukunftsspiele der neun Zyklen, Datumsreihenfolge).
   (a) Fehlerquote: Jeder echte Differenzenstrom wird zentriert (Mittel 0 = kein Unterschied) und je Spieltag (Liga+Datum) mit einem
       zufaelligen Vorzeichen versehen. So bleibt die echte Streuung und die Abhaengigkeit innerhalb eines Spieltags erhalten, aber es gibt
       sicher keinen Effekt. Gemessen wird, wie oft (i) der feste Plan (ein Test nach zwoelf Monaten) und (ii) der sequenzielle Plan aus
       bestaetigung.js faelschlich bestaetigen. Niveau 0,05 je Strom, damit die Quote messbar ist (im Core ist es viel kleiner).
   (b) Entscheidungszeit: an den echten Stroemen mit Effekt (Verfahren A, E, F gegen kal), Niveau 0,001 (Groessenordnung des Pruefbuchs):
       nach wie vielen Spielen entscheidet der sequenzielle Plan, und was entscheidet der feste Plan nach zwoelf Monaten?
   Aufruf: node core/model/forschung/vv_sequenziell.js --daten <Ordner>
   =================================================================================== */
var fs=require('fs'), path=require('path'), M=path.join(__dirname,'..');
var LA=require(M+'/lagen.js'), LL=require(M+'/lagen_lauf.js'), B=require(M+'/bestaetigung.js');
function arg(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }
var ordner=arg('--daten'), V=JSON.parse(fs.readFileSync(path.join(ordner,'verluste.json'),'utf8')), meta=JSON.parse(fs.readFileSync(path.join(ordner,'meta.json'),'utf8'));
function runden(x,n){ var f=Math.pow(10,n===undefined?4:n); return Math.round(x*f)/f; }
/* Zukunftsspiele je Zyklus in der Reihenfolge von vv_lauf (gleiche Reihenfolge wie die Verluste) */
var proZyklus={}, pos=0;
meta.zyklen.forEach(function(c){ var n=V.verluste['kal|'+c.stichtag].length; proZyklus[c.stichtag]=V.zukunft.slice(pos, pos+n).map(function(m){ return { r:{ datum:m[0], liga:m[1] } }; }); pos+=n; });
function zAuf(zl, d, n){ var a=[], b=[]; for(var i=0;i<n;i++){ a.push(d[i]); b.push(0); } var v=LA.vergleich(zl.slice(0,n), a, b); return { z:v.standardfehler>0?v.differenz/v.standardfehler:0, m:v.differenz }; }
function sortiert(zl, d){ var ix=zl.map(function(_,i){ return i; }).sort(function(a,b){ return zl[a].r.datum<zl[b].r.datum?-1:zl[a].r.datum>zl[b].r.datum?1:a-b; }); return { zl:ix.map(function(i){ return zl[i]; }), d:ix.map(function(i){ return d[i]; }) }; }
function sequenziell(zl, d, alpha){
  for(var k=1;k<=B.BLICKE;k++){ var n=k*B.SCHRITT; if(n>d.length) return { entscheidung:'offen', spiele:(k-1)*B.SCHRITT };
    var r=zAuf(zl, d, n), g=B.grenze(k, alpha);
    if(r.z>=g && r.m>0) return { entscheidung:'bestaetigt', spiele:n, blick:k };
    if(k>=B.ABBRUCH_AB && r.z<0) return { entscheidung:'verworfen', spiele:n, blick:k }; }
  return { entscheidung:'verworfen', spiele:B.BLICKE*B.SCHRITT };
}
function fest(zl, d, alpha){ var r=zAuf(zl, d, d.length); return { entscheidung:(r.z>=LL.zFuer(alpha) && r.m>0)?'bestaetigt':'verworfen', spiele:d.length, z:runden(r.z,2) }; }
function rng(s){ return function(){ s=(s+0x6D2B79F5)>>>0; var t=s; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
var verf=['A','A2','B','C','D','E','F','neu'], erg={ schema:1, plan:{ schritt:B.SCHRITT, blicke:B.BLICKE, abbruchAb:B.ABBRUCH_AB }, fehlerquote:{}, entscheidungszeit:[] };
/* (a) */
var WDH=Number(arg('--wdh','40')), fF=0, fS=0, nS=0, R=rng(20261220);
meta.zyklen.forEach(function(c){ var zl0=proZyklus[c.stichtag], kal=V.verluste['kal|'+c.stichtag];
  verf.forEach(function(v){ var x=V.verluste[v+'|'+c.stichtag]; if(!x) return; var d0=kal.map(function(a,i){ return a-x[i]; }), m=d0.reduce(function(s,y){ return s+y; },0)/d0.length;
    var so=sortiert(zl0, d0.map(function(y){ return y-m; }));
    for(var w=0; w<WDH; w++){ var vz={}, d=so.d.map(function(y,i){ var k=so.zl[i].r.liga+'|'+so.zl[i].r.datum; if(vz[k]===undefined) vz[k]=R()<0.5?-1:1; return y*vz[k]; });
      nS++; if(fest(so.zl, d, 0.05).entscheidung==='bestaetigt') fF++; if(sequenziell(so.zl, d, 0.05).entscheidung==='bestaetigt') fS++; } }); });
erg.fehlerquote={ stroeme:nS, niveau:0.05, festBestaetigt:fF, festQuote:runden(fF/nS,4), sequenziellBestaetigt:fS, sequenziellQuote:runden(fS/nS,4) };
/* (b) */
meta.zyklen.forEach(function(c){ var zl0=proZyklus[c.stichtag], kal=V.verluste['kal|'+c.stichtag];
  ['A','E','F'].forEach(function(v){ var x=V.verluste[v+'|'+c.stichtag], so=sortiert(zl0, kal.map(function(a,i){ return a-x[i]; }));
    erg.entscheidungszeit.push({ stichtag:c.stichtag, verfahren:v, spieleZyklus:so.d.length, fest:fest(so.zl, so.d, 0.001), sequenziell:sequenziell(so.zl, so.d, 0.001) }); }); });
/* Mindestens erkennbarer Effekt bei 4.000 Spielen (Streuung je Spiel aus den echten Stroemen, Niveau 0,001, Macht 80 %) */
var sds=[]; meta.zyklen.forEach(function(c){ var kal=V.verluste['kal|'+c.stichtag], x=V.verluste['F|'+c.stichtag], zl0=proZyklus[c.stichtag], d=kal.map(function(a,i){ return a-x[i]; }); var v=LA.vergleich(zl0, d, d.map(function(){ return 0; })); sds.push(v.standardfehler*Math.sqrt(v.n)); });
var sd=sds.reduce(function(s,x){ return s+x; },0)/sds.length;
erg.mindesteffekt={ streuungJeSpiel:runden(sd,4), bei4000:runden((B.grenze(8,0.001)+0.84)*sd/Math.sqrt(4000),5), bei37631:runden((LL.zFuer(0.001)+0.84)*sd/Math.sqrt(37631),5) };
fs.writeFileSync(path.join(ordner,'vv_sequenziell.json'), JSON.stringify(erg,null,1));
console.log(JSON.stringify({ fehlerquote:erg.fehlerquote, mindesteffekt:erg.mindesteffekt },null,1));
erg.entscheidungszeit.forEach(function(e){ console.log(e.stichtag+' '+e.verfahren+' fest('+e.spieleZyklus+'): '+e.fest.entscheidung+' z '+e.fest.z+' | sequenziell: '+e.sequenziell.entscheidung+' nach '+e.sequenziell.spiele); });
