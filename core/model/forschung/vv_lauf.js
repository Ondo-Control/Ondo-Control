/* ===================================================================================
   ONDO CORE - Verfahrensvergleich (Ondos Auftrag vom 20.12.2026), Schritt 2: Modellarchitekturen unter gleichen Bedingungen.
   Gleiche Bedingungen wie der Lernverlauf: neun Zyklen (Stichtag 1. Juli 2017..2025), je Zyklus nur Spiele VOR dem Stichtag zum Lernen
   (85 % Training, die zeitlich letzten 15 % als Stoppmenge, wie lagen_lauf.teile), getippt werden die zwoelf Monate danach.
   Die Spalten sind die, die der Core im Zyklus kennt (Basisgruppen ohne Archivquellen); Variante A2 zusaetzlich die Archivquellen.

   VORAB FESTGELEGT (vor dem ersten Lauf, keine Anpassung nach Ansicht der Ergebnisse):
     Vergleichsstaende:  kal = Grundmodell kalibriert (keine Gruppen), neu = heutiger Core (Gruppen der Merkmalswahl je Zyklus aus lernverlauf.json)
     A   lin-alle        lineares Modell (lagen.js, gleiches Training) mit allen bekannten Gruppen, ohne Auswahl
     A2  lin-alle-archiv A plus Archivquellen (termin, pokal, trainer, reise, nachrichten)
     B   lin-wechsel     A plus Wechselwirkungen: jedes Merkmal x Staerkeabstand (lnH-lnA) und x Saisonfortschritt
     C   netz            nichtlinear.js (eine verdeckte Schicht, Einstellung TRAINING_NL wie im Core) auf allen bekannten Merkmalen
     D   baeume-kal      baeume.js (EINST) auf den Logits von kal, alle bekannten Merkmale
     E   baeume-lin      baeume.js (EINST) auf den Logits von A
     F   mittel-A-E      Mittel der Wahrscheinlichkeiten von A und E
   Hauptvergleich: jedes Verfahren gegen neu, gepaart ueber alle 37.631 Zukunftsspiele, Standardfehler nach Spieltag (lagen.vergleich),
   Holm-Korrektur ueber die 7 Verfahren, einseitig, Familien-Alpha 0,05. Zusaetzlich gegen kal, Brier, Kalibrierfehler, Rechenzeit.
   Aufruf: node core/model/forschung/vv_lauf.js --daten <Ordner aus vv_daten.js> [--nur A,D] [--zyklen 2017,2018] [--lernverlauf <Datei>]
   =================================================================================== */
var fs=require('fs'), path=require('path'), M=path.join(__dirname,'..');
var LA=require(M+'/lagen.js'), LL=require(M+'/lagen_lauf.js'), NL=require(M+'/nichtlinear.js'), BA=require(M+'/baeume.js'), LV=require(M+'/lernverlauf.js');
function arg(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }
var ordner=arg('--daten'), nur=arg('--nur',null), meta=JSON.parse(fs.readFileSync(path.join(ordner,'meta.json'),'utf8'));
var lv=JSON.parse(fs.readFileSync(arg('--lernverlauf', path.join(M,'generated','lernverlauf.json')),'utf8'));   /* Bestaetigung 2012-2016: Lernverlauf aus einer Kopie */
var VERFAHREN=['A','A2','B','C','D','E','F'], K=3;
var archiv=meta.archiv, bekannt=meta.gruppen.filter(function(g){ return archiv.indexOf(g)<0; }), mitArchiv=meta.gruppen.slice();
var Mx=Object.assign({}, LA.MERKMALE);
function jahrPlus(d,n){ return (Number(d.slice(0,4))+n)+d.slice(4); }
function runden(x,n){ var f=Math.pow(10,n===undefined?5:n); return Math.round(x*f)/f; }
function mittel(a){ var s=0; for(var i=0;i<a.length;i++) s+=a[i]; return a.length?s/a.length:0; }
var saetze={};
function satz(k){
  if(saetze[k]) return saetze[k];
  var info=meta.saetze[k], buf=fs.readFileSync(path.join(ordner,'X_'+k+'.bin')), X=new Float64Array(buf.buffer, buf.byteOffset, info.n*info.D), zm=JSON.parse(fs.readFileSync(path.join(ordner,'zeilen_'+k+'.json'),'utf8'));
  var zeilen=zm.map(function(m,i){ var x={}; for(var d=0; d<info.D; d++) x[meta.namen[d]]=X[i*info.D+d]; return { r:{ id:k+i, datum:m[0], liga:m[1], heimKey:m[3], gastKey:m[4] }, y:m[2], x:x }; });
  return (saetze[k]={ zeilen:zeilen });
}
/* Wechselwirkungen (B): jedes bekannte Merkmal x gap und x Saisonfortschritt */
var wwBasis=LA.namenVon(bekannt, Mx).filter(function(n){ return Mx.basis.indexOf(n)<0 && n!=='saisonFortschritt'; }), wwNamen=[];
wwBasis.forEach(function(n){ wwNamen.push('ww_'+n+'_gap'); wwNamen.push('ww_'+n+'_sf'); });
Mx.ww=wwNamen;
function mitWw(z){ var x=Object.assign({}, z.x), gap=z.x.lnH-z.x.lnA, sf=z.x.saisonFortschritt||0; wwBasis.forEach(function(n){ x['ww_'+n+'_gap']=z.x[n]*gap; x['ww_'+n+'_sf']=z.x[n]*sf; }); return { r:z.r, y:z.y, x:x }; }
/* Matrizen fuer baeume.js */
function matrix(zeilen, namen){ var n=zeilen.length, D=namen.length, X=new Float64Array(n*D); zeilen.forEach(function(z,i){ for(var d=0; d<D; d++){ var v=z.x[namen[d]]; X[i*D+d]=(typeof v==='number'&&isFinite(v))?v:0; } }); return X; }
function logitsVon(ls, zeilen){ var F=new Float64Array(zeilen.length*K); zeilen.forEach(function(z,i){ var v=LA.vorhersage(ls, z.x); for(var k=0;k<K;k++) F[i*K+k]=Math.log(Math.max(1e-12,v[k])); }); return F; }
function verlusteP(P, zeilen){ return zeilen.map(function(z,i){ return -Math.log(Math.max(1e-12, P[i*K+z.y])); }); }
function kalib(P, zeilen){
  var bins=[]; for(var b=0;b<10;b++) bins.push({ n:0, p:0, t:0 }); var brier=0;
  zeilen.forEach(function(z,i){ for(var k=0;k<K;k++){ var p=P[i*K+k], t=z.y===k?1:0; brier+=(p-t)*(p-t); var j=Math.min(9,Math.floor(p*10)); bins[j].n++; bins[j].p+=p; bins[j].t+=t; } });
  var tot=0, ece=0; bins.forEach(function(b){ tot+=b.n; }); bins.forEach(function(b){ if(b.n) ece+=(b.n/tot)*Math.abs(b.p/b.n-b.t/b.n); });
  return { brier:runden(brier/zeilen.length,4), ece:runden(ece,4) };
}
function PvonLs(ls, zeilen){ var P=new Float64Array(zeilen.length*K); zeilen.forEach(function(z,i){ var v=LA.vorhersage(ls, z.x); for(var k=0;k<K;k++) P[i*K+k]=v[k]; }); return P; }

var ergebnis={ schema:1, vorab:{ verfahren:VERFAHREN, baeume:BA.EINST, netz:LL.TRAINING_NL||null, training:LL.TRAINING, bekannt:bekannt, archiv:archiv, wechselwirkungen:wwNamen.length }, zyklen:[] };
var alleZukunft=[], V={ kal:[], neu:[] }; VERFAHREN.forEach(function(v){ V[v]=[]; });
var verlusteDatei=path.join(ordner,'verluste.json'), verlusteJe={};
var nurZ=arg('--zyklen',null);
meta.zyklen.filter(function(c){ return !nurZ || nurZ.split(',').indexOf(c.stichtag.slice(0,4))>=0; }).forEach(function(c){
  var S=c.stichtag, ende=jahrPlus(S,1), st=satz(c.kandidat), t0=Date.now();
  var pool=st.zeilen.filter(function(z){ return z.r.datum<S; }), zuk=st.zeilen.filter(function(z){ return z.r.datum>=S && z.r.datum<ende; });
  LL.sperre([pool], S);
  var sp=LL.teile(pool), tr=Object.assign({ merkmale:Mx }, LL.TRAINING), rec={ stichtag:S, grundmodell:c.kandidat, lernen:pool.length, zukunft:zuk.length, zeit:{}, verlust:{}, kalibrierung:{} };
  var lvz=lv.zyklen.filter(function(z){ return z.stichtag===S; })[0], gNeu=lvz.gewaehlt.neu;
  function mess(name, P, sek){ var v=verlusteP(P, zuk); rec.verlust[name]=runden(mittel(v),4); rec.kalibrierung[name]=kalib(P, zuk); rec.zeit[name]=sek; V[name]=V[name].concat(v); verlusteJe[name+'|'+S]=v.map(function(x){ return Math.round(x*1e6)/1e6; }); }
  var t=Date.now(), kal=LA.trainieren(sp.training, sp.stopp, [], tr); mess('kal', PvonLs(kal, zuk), (Date.now()-t)/1000);
  t=Date.now(); var neu=LA.trainieren(sp.training, sp.stopp, gNeu, tr); mess('neu', PvonLs(neu, zuk), (Date.now()-t)/1000);
  rec.kontrolleNeu={ lernverlauf:lvz.verlust.neu, hier:rec.verlust.neu };
  var tun=function(v){ return !nur || nur.split(',').indexOf(v)>=0 || false; };
  var A=null, PA=null;
  if(tun('A')||tun('E')||tun('F')){ t=Date.now(); A=LA.trainieren(sp.training, sp.stopp, bekannt, tr); PA=PvonLs(A, zuk); mess('A', PA, (Date.now()-t)/1000); }
  if(tun('A2')){ t=Date.now(); var A2=LA.trainieren(sp.training, sp.stopp, mitArchiv, tr); mess('A2', PvonLs(A2, zuk), (Date.now()-t)/1000); }
  if(tun('B')){ t=Date.now(); var trW=sp.training.map(mitWw), stW=sp.stopp.map(mitWw), zkW=zuk.map(mitWw), Bm=LA.trainieren(trW, stW, bekannt.concat(['ww']), tr); mess('B', PvonLs(Bm, zkW), (Date.now()-t)/1000); }
  var namenAlle=LA.namenVon(bekannt, Mx);
  if(tun('C')){ t=Date.now(); var stdz=LA.trainieren(sp.training, sp.stopp, bekannt, Object.assign({}, tr, { maxRunden:0 })).standardisierung;
    var nl=NL.trainieren(sp.training, sp.stopp, namenAlle, stdz, LL.TRAINING_NL||{ maxRunden:300, geduld:20, lernrate:0.02, bremse:0.0001, versteckt:16 });
    var PC=new Float64Array(zuk.length*K); zuk.forEach(function(z,i){ var p=nl.vorhersage(z.x); for(var k=0;k<K;k++) PC[i*K+k]=p[k]; }); mess('C', PC, (Date.now()-t)/1000); rec.netzRunde=nl.runde; }
  var Xt=matrix(sp.training, namenAlle), Xs=matrix(sp.stopp, namenAlle), Xz=matrix(zuk, namenAlle), yt=Int8Array.from(sp.training.map(function(z){ return z.y; })), ys=Int8Array.from(sp.stopp.map(function(z){ return z.y; }));
  if(tun('D')){ t=Date.now(); var mD=BA.trainieren(Xt, logitsVon(kal, sp.training), yt, Xs, logitsVon(kal, sp.stopp), ys, namenAlle.length, K);
    mess('D', BA.wahrscheinlichkeiten(BA.logits(mD, Xz, logitsVon(kal, zuk), namenAlle.length, K), K), (Date.now()-t)/1000); rec.baeumeD={ runden:mD.runden, wichtig:BA.wichtigkeit(mD, namenAlle).slice(0,8).map(function(w){ return w.merkmal; }) }; }
  var PE=null;
  if(tun('E')||tun('F')){ t=Date.now(); var mE=BA.trainieren(Xt, logitsVon(A, sp.training), yt, Xs, logitsVon(A, sp.stopp), ys, namenAlle.length, K);
    PE=BA.wahrscheinlichkeiten(BA.logits(mE, Xz, logitsVon(A, zuk), namenAlle.length, K), K); mess('E', PE, (Date.now()-t)/1000); rec.baeumeE={ runden:mE.runden, wichtig:BA.wichtigkeit(mE, namenAlle).slice(0,8).map(function(w){ return w.merkmal; }) }; }
  if(PA && PE){ var PF=new Float64Array(PA.length); for(var i=0;i<PA.length;i++) PF[i]=(PA[i]+PE[i])/2; mess('F', PF, 0); }
  zuk.forEach(function(z){ alleZukunft.push(z); });
  rec.sekunden=Math.round((Date.now()-t0)/1000);
  ergebnis.zyklen.push(rec);
  console.log(S+' '+c.kandidat+' n='+zuk.length+' '+Object.keys(rec.verlust).map(function(k){ return k+' '+rec.verlust[k]; }).join(' ')+' ('+rec.sekunden+' s)');
});
/* Gesamtvergleich mit Holm */
function vgl(a,b){ var r=LA.vergleich(alleZukunft, V[a], V[b]); return { vorsprung:runden(r.differenz,5), standardfehler:runden(r.standardfehler,5), z:runden(r.standardfehler>0?r.differenz/r.standardfehler:0,2), spiele:r.n }; }
function phi(z){ var t=1/(1+0.2316419*Math.abs(z)), d=0.3989423*Math.exp(-z*z/2), p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return z>0?1-p:p; }
var ges={ spiele:alleZukunft.length, neuGegenKal:vgl('kal','neu') }, gemacht=VERFAHREN.filter(function(v){ return V[v].length===alleZukunft.length; });
gemacht.forEach(function(v){ ges[v]={ gegenNeu:vgl('neu',v), gegenKal:vgl('kal',v), verlust:runden(mittel(V[v]),4) }; ges[v].gegenNeu.p=runden(1-phi(ges[v].gegenNeu.z),6); });
var ord=gemacht.slice().sort(function(a,b){ return ges[a].gegenNeu.p-ges[b].gegenNeu.p; }), m=ord.length, weiter=true;
ord.forEach(function(v,i){ var grenze=0.05/(m-i); ges[v].holm={ rang:i+1, grenze:runden(grenze,5), signifikant:weiter && ges[v].gegenNeu.p<=grenze && ges[v].gegenNeu.vorsprung>0 }; if(!ges[v].holm.signifikant) weiter=false; });
ges.verlustKal=runden(mittel(V.kal),4); ges.verlustNeu=runden(mittel(V.neu),4);
ergebnis.gesamt=ges;
fs.writeFileSync(path.join(ordner, nur?'vv_ergebnis_'+nur.replace(/,/g,'')+'.json':'vv_ergebnis.json'), JSON.stringify(ergebnis,null,1));
fs.writeFileSync(verlusteDatei+(nur?'.'+nur.replace(/,/g,''):''), JSON.stringify({ zukunft:alleZukunft.map(function(z){ return [z.r.datum, z.r.liga, z.r.heimKey, z.r.gastKey]; }), verluste:verlusteJe }));
console.log(JSON.stringify(ges,null,1));
