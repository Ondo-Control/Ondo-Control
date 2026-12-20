/* ===================================================================================
   ONDO CORE - Verfahrensvergleich (Ondos Auftrag vom 20.12.2026), Schritt 3: Fehlererkennung und Hypothesenbildung.
   Frage: Welche Art, aus den eigenen Fehlern Hypothesen zu bilden, findet Zusammenhaenge, die an spaeteren, unbekannten Spielen halten?
   Gleiche Bedingungen fuer alle Bildner, je Zyklus (Stichtag S, 2017..2025):
     Grundmodell der Fehler = lineares Modell mit allen bekannten Gruppen (Verfahren A aus vv_lauf.js), gelernt auf Spielen vor S-1 Jahr.
     Fehler (Residuen y - p) auf den zwoelf Monaten vor S. Jeder Bildner liefert seine 10 staerksten Hypothesen (Anzeiger 0/1).
     Nachpruefung (nur Beobachtung, keine Entscheidung): Modell A gegen A + Anzeiger, gelernt auf allen Spielen vor S,
     gemessen an den zwoelf Monaten NACH S (unbekannt beim Bilden). Kennzahl: z der Nachpruefung.
   VORAB FESTGELEGTE BILDNER:
     G0 eindim   : Fuenftel-Zellen je Merkmal (wie heute fehleranalyse.js), Wert = groesstes |z| der Residuen ueber die drei Ausgaenge
     G1 zweidim  : Zellen aus Paaren (Drittel x Drittel) der 15 Merkmale mit dem staerksten eindimensionalen Signal
     G2 baeume   : Blaetter kleiner Entscheidungsbaeume (Tiefe 2, 10 Runden, Schritt 0,3), auf den Residuen gelernt; Wert = G/wurzel(H)
   Danach Simulation der selbststaendigen Lernstrategie: welcher Bildner bekommt im naechsten Zyklus wie viele der 10 Plaetze
   (Thompson-Ziehung aus Beta-Verteilungen der bisherigen Treffer, 200 feste Startwerte) gegen festen Bildner G0 und Gleichverteilung.
   Aufruf: node core/model/forschung/vv_hypothesen.js --daten <Ordner>
   =================================================================================== */
var fs=require('fs'), path=require('path'), M=path.join(__dirname,'..');
var LA=require(M+'/lagen.js'), LL=require(M+'/lagen_lauf.js'), BA=require(M+'/baeume.js');
function arg(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }
var ordner=arg('--daten'), meta=JSON.parse(fs.readFileSync(path.join(ordner,'meta.json'),'utf8')), K=3, TOP=10;
var bekannt=meta.gruppen.filter(function(g){ return meta.archiv.indexOf(g)<0; }), Mx=Object.assign({}, LA.MERKMALE);
var namen=LA.namenVon(bekannt, Mx), merk=namen.filter(function(n){ return Mx.basis.indexOf(n)<0; });
function jahrPlus(d,n){ return (Number(d.slice(0,4))+n)+d.slice(4); }
function runden(x,n){ var f=Math.pow(10,n===undefined?3:n); return Math.round(x*f)/f; }
var saetze={};
function satz(k){ if(saetze[k]) return saetze[k]; var info=meta.saetze[k], buf=fs.readFileSync(path.join(ordner,'X_'+k+'.bin')), X=new Float64Array(buf.buffer, buf.byteOffset, info.n*info.D), zm=JSON.parse(fs.readFileSync(path.join(ordner,'zeilen_'+k+'.json'),'utf8'));
  return (saetze[k]=zm.map(function(m,i){ var x={}; for(var d=0; d<info.D; d++) x[meta.namen[d]]=X[i*info.D+d]; return { r:{ id:k+i, datum:m[0], liga:m[1] }, y:m[2], x:x }; })); }
function quantile(werte, q){ var s=werte.slice().sort(function(a,b){ return a-b; }); return q.map(function(p){ return s[Math.min(s.length-1, Math.floor(p*s.length))]; }); }
/* Residuen-z einer Zellenmenge (Indizes): max ueber Ausgaenge von sum(y-p)/wurzel(sum p(1-p)) */
function zelleZ(ix, P, Y){ var best=0; for(var k=0;k<K;k++){ var s=0, v=0; for(var j=0;j<ix.length;j++){ var i=ix[j], p=P[i*K+k]; s+=(Y[i]===k?1:0)-p; v+=p*(1-p); } var z=v>0?s/Math.sqrt(v):0; if(Math.abs(z)>Math.abs(best)) best=z; } return best; }
function bildnerG0(rows, P, Y){
  var out=[];
  merk.forEach(function(f){ var w=rows.map(function(z){ return z.x[f]; }), q=quantile(w,[0.2,0.4,0.6,0.8]);
    for(var b=0;b<5;b++){ var lo=b?q[b-1]:-Infinity, hi=b<4?q[b]:Infinity; if(b && lo===hi) continue;
      var test=(function(f,lo,hi,b){ return function(x){ var v=x[f]; return (b===0?v<=hi:(v>lo && v<=hi)); }; })(f,lo,hi,b);
      var ix=[]; rows.forEach(function(z,i){ if(test(z.x)) ix.push(i); }); if(ix.length<100 || ix.length>rows.length-100) continue;
      out.push({ name:f+' Fuenftel '+(b+1), wert:zelleZ(ix,P,Y), test:test, n:ix.length }); } });
  return out;
}
function bildnerG1(rows, P, Y, g0){
  var staerke={}; g0.forEach(function(c){ var f=c.name.split(' ')[0]; staerke[f]=Math.max(staerke[f]||0, Math.abs(c.wert)); });
  var top=Object.keys(staerke).sort(function(a,b){ return staerke[b]-staerke[a]; }).slice(0,15), out=[], dr={};
  top.forEach(function(f){ dr[f]=quantile(rows.map(function(z){ return z.x[f]; }),[1/3,2/3]); });
  function teil(f,t,v){ var q=dr[f]; return t===0?v<=q[0]:(t===1?(v>q[0]&&v<=q[1]):v>q[1]); }
  for(var a=0;a<top.length;a++) for(var b=a+1;b<top.length;b++) for(var ta=0;ta<3;ta++) for(var tb=0;tb<3;tb++){
    var test=(function(fa,fb,ta,tb){ return function(x){ return teil(fa,ta,x[fa]) && teil(fb,tb,x[fb]); }; })(top[a],top[b],ta,tb);
    var ix=[]; rows.forEach(function(z,i){ if(test(z.x)) ix.push(i); }); if(ix.length<100) continue;
    out.push({ name:top[a]+' Drittel '+(ta+1)+' & '+top[b]+' Drittel '+(tb+1), wert:zelleZ(ix,P,Y), test:test, n:ix.length }); }
  return out;
}
function bildnerG2(rows, F, Y){
  var D=namen.length, n=rows.length, X=new Float64Array(n*D); rows.forEach(function(z,i){ for(var d=0; d<D; d++) X[i*D+d]=z.x[namen[d]]; });
  var nt=Math.floor(n*0.8), m=BA.trainieren(X.slice(0,nt*D), F.slice(0,nt*K), Y.slice(0,nt), X.slice(nt*D), F.slice(nt*K), Y.slice(nt), D, K, { tiefe:2, schritt:0.3, maxRunden:10, geduld:10, minZeilen:150 });
  var out=[], P=BA.wahrscheinlichkeiten(F, K);
  m.baeume.forEach(function(runde, ri){ runde.forEach(function(t, k){
    (function geh(id, bed){ var nd=t[id]; if(nd.w!==undefined){ if(!bed.length) return;
        var test=(function(bed){ return function(x){ return bed.every(function(c){ return c.kl?x[c.f]<=c.s:x[c.f]>c.s; }); }; })(bed.slice());
        var ix=[]; rows.forEach(function(z,i){ if(test(z.x)) ix.push(i); }); if(ix.length<100) return;
        out.push({ name:bed.map(function(c){ return c.f+(c.kl?' <= ':' > ')+runden(c.s,3); }).join(' & '), wert:zelleZ(ix,P,Y), test:test, n:ix.length }); return; }
      var f=namen[nd.d], s=m.cuts[nd.d][nd.s]; geh(nd.l, bed.concat([{ f:f, s:s, kl:true }])); geh(nd.r, bed.concat([{ f:f, s:s, kl:false }])); })(0, []);
  }); });
  var gesehen={}; return out.filter(function(c){ if(gesehen[c.name]) return false; gesehen[c.name]=1; return true; });
}
function auswahl(liste){ return liste.sort(function(a,b){ return Math.abs(b.wert)-Math.abs(a.wert); }).slice(0, TOP); }
function PvonLs(ls, zeilen){ var P=new Float64Array(zeilen.length*K); zeilen.forEach(function(z,i){ var v=LA.vorhersage(ls, z.x); for(var k=0;k<K;k++) P[i*K+k]=v[k]; }); return P; }

var nurSim=process.argv.indexOf('--nur-simulation')>=0;
var tr=Object.assign({ merkmale:Mx }, LL.TRAINING), erg=nurSim?JSON.parse(fs.readFileSync(path.join(ordner,'vv_hypothesen.json'),'utf8')):{ schema:1, vorab:{ bildner:['G0','G1','G2'], top:TOP, grundmodell:'A (alle bekannten Gruppen)' }, zyklen:[] };
(nurSim?[]:meta.zyklen).forEach(function(c){
  var S=c.stichtag, t0=Date.now(), st=satz(c.kandidat), grenze=jahrPlus(S,-1), ende=jahrPlus(S,1);
  var lernenA=st.filter(function(z){ return z.r.datum<grenze; }), pruefenA=st.filter(function(z){ return z.r.datum>=grenze && z.r.datum<S; }), pool=st.filter(function(z){ return z.r.datum<S; }), zuk=st.filter(function(z){ return z.r.datum>=S && z.r.datum<ende; });
  LL.sperre([pool], S);
  var spA=LL.teile(lernenA), mA=LA.trainieren(spA.training, spA.stopp, bekannt, tr), P=PvonLs(mA, pruefenA), Y=Int8Array.from(pruefenA.map(function(z){ return z.y; }));
  var F=new Float64Array(P.length); for(var i=0;i<P.length;i++) F[i]=Math.log(Math.max(1e-12,P[i]));
  var g0=bildnerG0(pruefenA, P, Y), G={ G0:auswahl(g0.slice()), G1:auswahl(bildnerG1(pruefenA, P, Y, g0)), G2:auswahl(bildnerG2(pruefenA, F, Y)) };
  var sp=LL.teile(pool), basis=LA.trainieren(sp.training, sp.stopp, bekannt, tr), vB=LA.verlusteAuf(basis, zuk), rec={ stichtag:S, bildner:{} };
  Object.keys(G).forEach(function(g){
    rec.bildner[g]=G[g].map(function(h){
      var add=function(z){ var x=Object.assign({}, z.x); x.hyp=h.test(z.x)?1:0; return { r:z.r, y:z.y, x:x }; };
      var Mh=Object.assign({}, Mx, { hyp:['hyp'] }), th=Object.assign({}, tr, { merkmale:Mh }), mh=LA.trainieren(sp.training.map(add), sp.stopp.map(add), bekannt.concat(['hyp']), th);
      var zk=zuk.map(add), v=LA.vergleich(zk, vB, LA.verlusteAuf(mh, zk)), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
      return { name:h.name, wertBilden:runden(h.wert,2), nBilden:h.n, nachZ:runden(z,2), nachVorsprung:runden(v.differenz,6), anteilZukunft:runden(zk.filter(function(q){ return q.x.hyp; }).length/zk.length,3) };
    });
  });
  erg.zyklen.push(rec);
  console.log(S+' '+Object.keys(rec.bildner).map(function(g){ var a=rec.bildner[g]; return g+' ('+a.length+') Mittel-z '+(a.length?runden(a.reduce(function(s,h){ return s+h.nachZ; },0)/a.length,2):'-')+' ueber1,645 '+a.filter(function(h){ return h.nachZ>1.645; }).length; }).join(' | ')+' ('+Math.round((Date.now()-t0)/1000)+' s)');
});
/* Gesamt je Bildner */
function korr(a,b){ var n=a.length, ma=a.reduce(function(s,x){return s+x;},0)/n, mb=b.reduce(function(s,x){return s+x;},0)/n, sab=0, saa=0, sbb=0; for(var i=0;i<n;i++){ sab+=(a[i]-ma)*(b[i]-mb); saa+=(a[i]-ma)*(a[i]-ma); sbb+=(b[i]-mb)*(b[i]-mb); } return saa&&sbb?sab/Math.sqrt(saa*sbb):0; }
erg.gesamt={};
['G0','G1','G2'].forEach(function(g){ var a=[]; erg.zyklen.forEach(function(z){ z.bildner[g].forEach(function(h){ a.push(h); }); });
  var zz=a.map(function(h){ return h.nachZ; });
  erg.gesamt[g]={ hypothesen:a.length, mittelNachZ:runden(zz.reduce(function(s,x){return s+x;},0)/a.length,3), ueber1645:zz.filter(function(x){ return x>1.645; }).length, erwartetZufall:runden(0.05*a.length,1),
    ueber2576:zz.filter(function(x){ return x>2.576; }).length, korrelationBildenNach:runden(korr(a.map(function(h){ return Math.abs(h.wertBilden); }), zz),3),
    mittelVorsprung:runden(a.reduce(function(s,h){ return s+h.nachVorsprung; },0)/a.length,6) }; });
/* Lernstrategie-Simulation: Treffer = Nachpruefung z > 1,645. Thompson ueber Bildner, Beta(1,1) zu Beginn. */
function rngS(s){ return function(){ s=(s+0x6D2B79F5)>>>0; var t=s; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function gamma(a, R){ if(a<1){ return gamma(a+1,R)*Math.pow(R(),1/a); } var d=a-1/3, c=1/Math.sqrt(9*d); for(;;){ var x, v; do{ var u1=R(), u2=R(); x=Math.sqrt(-2*Math.log(u1+1e-300))*Math.cos(2*Math.PI*u2); v=1+c*x; } while(v<=0); v=v*v*v; var u=R(); if(u<1-0.0331*x*x*x*x) return d*v; if(Math.log(u)<0.5*x*x+d*(1-v+Math.log(v))) return d*v; } }
function beta(a,b,R){ var x=gamma(a,R), y=gamma(b,R); return x/(x+y); }
var sim={ festG0:0, gleich:0, thompson:0, laeufe:200 }, bild=['G0','G1','G2'];
for(var s=1; s<=sim.laeufe; s++){
  var R=rngS(s*7919), post={ G0:[1,1], G1:[1,1], G2:[1,1] }, tT=0, tG=0, tF=0;
  erg.zyklen.forEach(function(z){
    var platz={ G0:0, G1:0, G2:0 };
    for(var p=0;p<TOP;p++){ var bester=null, bw=-1; bild.forEach(function(g){ if(platz[g]>=z.bildner[g].length) return; var w=beta(post[g][0], post[g][1], R); if(w>bw){ bw=w; bester=g; } }); if(bester) platz[bester]++; }
    bild.forEach(function(g){ var a=z.bildner[g].slice(0, platz[g]); a.forEach(function(h){ var t=h.nachZ>1.645?1:0; tT+=t; });
      z.bildner[g].forEach(function(h, i){ if(i<platz[g]){ var t=h.nachZ>1.645?1:0; post[g][0]+=t; post[g][1]+=1-t; } }); });
    tF+=z.bildner.G0.filter(function(h){ return h.nachZ>1.645; }).length;
    var gl=[4,3,3], rest=0, nimm={}; bild.forEach(function(g,i){ var w=gl[(i+erg.zyklen.indexOf(z))%3], h=Math.min(w, z.bildner[g].length); nimm[g]=h; rest+=w-h; }); bild.forEach(function(g){ var mehr=Math.min(rest, z.bildner[g].length-nimm[g]); nimm[g]+=mehr; rest-=mehr; tG+=z.bildner[g].slice(0,nimm[g]).filter(function(h){ return h.nachZ>1.645; }).length; });
  });
  sim.thompson+=tT; sim.gleich+=tG; sim.festG0+=tF;
}
sim.thompson=runden(sim.thompson/sim.laeufe,2); sim.gleich=runden(sim.gleich/sim.laeufe,2); sim.festG0=runden(sim.festG0/sim.laeufe,2);
erg.lernstrategie=sim;
fs.writeFileSync(path.join(ordner,'vv_hypothesen.json'), JSON.stringify(erg,null,1));
console.log(JSON.stringify({ gesamt:erg.gesamt, lernstrategie:sim },null,1));
