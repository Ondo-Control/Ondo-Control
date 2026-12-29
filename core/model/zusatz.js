/* ===================================================================================
   ONDO CORE - Zusatzstufe fuer Werte, die es nur fuer einen Teil der Spiele gibt (28.12.2026).
   Anlass (Fehler im Verfahren Absd): Spiele OHNE Bzzoiro-Wert wurden mit 0 gefuellt, also wie eine gemessene 0 behandelt. Bei rund 65.000 Lernspielen
   und 18 Spielen mit Werten war die Streuung der Spalte fast 0; ein gewoehnlicher Wert zaehlte dadurch wie ein Ausreisser von 100 Streuungen
   (Maritimo - Braga: 98 % statt 18 % Heimsieg). Hier gilt deshalb:
     1. fehlend ist nicht 0: Ein Spiel ohne Wert (v = null) lernt hier nicht mit und behaelt beim Tippen GENAU die Wahrscheinlichkeit des Grundverfahrens.
        Ein einzelner fehlender Wert (null/undefined) wirkt nicht; eine gemessene 0 ist ein Wert ("beide Mannschaften gleich betroffen").
     2. feste Skala: Jedes Merkmal hat eine vorab festgelegte Einheit. Sie haengt nie davon ab, wie viele Spiele Werte haben.
     3. wenig Daten, kleine Wirkung: Jedes Gewicht startet bei 0 mit einer vorab festgelegten Vorannahme (Normalverteilung, Streuung tau).
        Gelernt wird ab dem ersten Spiel mit Wert (keine Mindestzahl); wie weit sich ein Gewicht von 0 entfernt, bestimmt allein die Menge der Belege.
   Form: Aus den Wahrscheinlichkeiten des Grundverfahrens wird  p' ~ ( pH*exp(e), pD, pA*exp(-e) )  mit  e = Summe Gewicht * Wert/Einheit.
   Alle Werte sind Unterschiede Heim minus Gast; Heim und Gast werden gleich behandelt. Reine Funktionen, kein Netz, keine Uhr.
   =================================================================================== */
function zahl(v){ return typeof v==='number' && isFinite(v); }
/* Merkmalsvektor eines Spiels: null, wenn das Spiel keinen einzigen Wert hat (fehlend) */
function vektor(v, spec){ if(!v) return null; var da=false, o=spec.map(function(m){ if(!zahl(v[m.name])) return 0; da=true; return v[m.name]/m.einheit; }); return da?o:null; }
function anwenden(p, b, w){
  if(!w) return p.slice();                     /* kein Wert: genau das Grundverfahren */
  var e=0; for(var j=0;j<b.length;j++) e+=b[j]*w[j];
  var h=p[0]*Math.exp(e), a=p[2]*Math.exp(-e), s=h+p[1]+a; return [h/s, p[1]/s, a/s];
}
function loesen(H, g){ var n=g.length, A=H.map(function(r,i){ return r.concat([g[i]]); }), i, j, k;
  for(i=0;i<n;i++){ var pi=i; for(j=i+1;j<n;j++) if(Math.abs(A[j][i])>Math.abs(A[pi][i])) pi=j; var t=A[i]; A[i]=A[pi]; A[pi]=t; for(j=i+1;j<n;j++){ var f=A[j][i]/A[i][i]; for(k=i;k<=n;k++) A[j][k]-=f*A[i][k]; } }
  var x=new Array(n); for(i=n-1;i>=0;i--){ var s=A[i][n]; for(k=i+1;k<n;k++) s-=A[i][k]*x[k]; x[i]=s/A[i][i]; } return x; }
/* faelle: [{ p:[H,D,A] des Grundverfahrens, v:{name:Zahl}|null, y:0|1|2 }], spec: [{ name, einheit, tau }] (tau = Streuung der Vorannahme fuer ein Gewicht) */
function trainieren(faelle, spec){
  var n=spec.length, b=spec.map(function(){ return 0; }), da=[], i, j, k;
  faelle.forEach(function(f){ var w=vektor(f.v, spec); if(w && f.y>=0) da.push({ p:f.p, w:w, y:f.y }); });
  function ziel(bb){ var s=0; da.forEach(function(d){ s-=Math.log(Math.max(1e-300, anwenden(d.p, bb, d.w)[d.y])); }); spec.forEach(function(m,q){ s+=bb[q]*bb[q]/(2*m.tau*m.tau); }); return s; }
  var H=null, alt=ziel(b);
  for(var r=0;r<60;r++){
    var g=spec.map(function(m,q){ return -b[q]/(m.tau*m.tau); }); H=spec.map(function(m,q){ return spec.map(function(_,z){ return q===z?1/(m.tau*m.tau):0; }); });
    da.forEach(function(d){ var q=anwenden(d.p, b, d.w), mi=q[0]-q[2], va=q[0]+q[2]-mi*mi, t=d.y===0?1:(d.y===2?-1:0);
      for(j=0;j<n;j++){ g[j]+=(t-mi)*d.w[j]; for(k=0;k<n;k++) H[j][k]+=va*d.w[j]*d.w[k]; } });
    var s=loesen(H, g), f=1, nb, neu; do{ nb=b.map(function(x,q){ return x+f*s[q]; }); neu=ziel(nb); f/=2; }while(neu>alt+1e-12 && f>1e-6);
    var aend=0; for(i=0;i<n;i++) aend=Math.max(aend, Math.abs(nb[i]-b[i])); if(neu>alt+1e-12) break; b=nb; alt=neu; if(aend<1e-9) break;
  }
  var unsicher=spec.map(function(m,q){ var e=spec.map(function(_,z){ return z===q?1:0; }); return H?Math.sqrt(Math.max(0, loesen(H, e)[q])):m.tau; });
  return { spec:spec.map(function(m){ return { name:m.name, einheit:m.einheit, tau:m.tau }; }), gewichte:b, unsicherheit:unsicher, spieleMitWert:da.length, spieleOhneWert:faelle.length-da.length };
}
function vorhersagen(m, p, v){ return anwenden(p, m.gewichte, vektor(v, m.spec)); }
module.exports={ zahl:zahl, vektor:vektor, trainieren:trainieren, vorhersagen:vorhersagen };
