/* ===================================================================================
   ONDO CORE - Bestaetigungspfad fuer Kandidaten (Pruefbefund 19.12.2026; sequenziell seit Ondos Auftrag vom 20.12.2026).
   Kandidaten sind Tages-Hypothesen (erkenntnisse.json, kandidatenTageslauf) und selbst gefundene Quellen (aufgenommen.json, modelle mit
   status 'kandidat'). Beide haben bei ihrer Pruefung ALLE freien Spiele bis 'unbekanntAb' gesehen. Unabhaengig bestaetigen koennen sie
   deshalb nur freie Spiele ab 'unbekanntAb'. Frei ist ein Spiel nach lernfreigabe.js (versiegelt.json): vor dem Stichtag; der Block
   01.08.-20.12.2026 nie; ab 21.12.2026 nur mit vorab archivierter und ausgewerteter Vorhersage.

   Statt pauschal zwoelf Monate zu warten (Ondo 20.12.2026: "Bestaetigung anhand ausreichender unabhaengiger Daten ... mit statistisch
   gueltiger Kontrolle wiederholter Pruefungen") wird gruppensequenziell geprueft. VORAB FESTER PLAN:
     - Blicke nach je SCHRITT=500 neuen freien Spielen, hoechstens BLICKE=8 (also hoechstens 4.000 Spiele).
     - Alpha des Kandidaten (aus dem echten Pruefbuch, Art 'bestaetigung': ein Versuch je Gruppe von Kandidaten mit gleichem unbekanntAb,
       Alpha je Kandidat = alphaJeTest) wird nach einer O'Brien-Fleming-artigen Ausgabefunktion verteilt:
          a(t) = 2 - 2 Phi( z(1-alpha/2) / wurzel(t) ),  t = k/BLICKE
       Die Grenzen werden EXAKT gruppensequenziell berechnet (Armitage-McPherson-Rowe): unter "kein Effekt" ist die Wahrscheinlichkeit,
       erstmals bei Blick k zu bestaetigen, genau a(t_k) - a(t_(k-1)); die Summe ueber alle Blicke ist alpha. Annahme: unabhaengige Zuwaechse
       zwischen den Blicken (gepaarte Differenzen je Spiel). Gegenprobe an echten Daten (forschung/vv_sequenziell.js): Fehlerquote bei
       zentrierten, vorzeichengewuerfelten echten Stroemen unter dem Niveau. Jeder Blick wird an genau den ersten k*500 freien Spielen
       gerechnet; ein in einem Lauf uebersprungener Blick wird nachgeholt (feste Daten, keine Wahl).
     - Bestaetigt, sobald z >= Grenze des Blicks und Vorsprung > 0.
     - Nicht bindender Abbruch wegen Aussichtslosigkeit ab dem halben Plan (k >= 4), wenn z < 0. Er senkt nur die Zahl der Bestaetigungen,
       nie die Fehlerkontrolle. Beim letzten Blick ohne Bestaetigung: verworfen.
   Gelernt wird nur auf freien Spielen vor unbekanntAb; die beiden Vergleichsmodelle (ohne / mit Kandidat) stehen damit fest. Gemessen
   wird an den ersten N_k freien Spielen ab unbekanntAb in Datumsreihenfolge, gepaart, Standardfehler nach Spieltag.
   Jeder Blick wird im Pruefbuch-Versuch angehaengt (ergebnis.blicke) und nie veraendert. Es sind keine e-Werte (Ondos Vorbehalt).
   =================================================================================== */
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js'), PB=require('./pruefbuch.js'), LF=require('./lernfreigabe.js');
var SCHRITT=500, BLICKE=8, ABBRUCH_AB=4, MODELL='sequenziell-v1';

/* Genaue Normalverteilung: obere Flaeche Q(x) ueber erfc (Numerical Recipes erfcc, relativer Fehler unter 1,2e-7 auch weit im Rand) */
function erfc(x){ var z=Math.abs(x), t=1/(1+0.5*z), r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277))))))))); return x>=0?r:2-r; }
function Q(x){ return 0.5*erfc(x/Math.SQRT2); }
function zFuer(a){ var lo=-10, hi=40; for(var i=0;i<200;i++){ var m=(lo+hi)/2; if(Q(m)>a) lo=m; else hi=m; } return (lo+hi)/2; }
function dichte(x){ return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI); }
/* Ausgabefunktion (O'Brien-Fleming-artig, Lan-DeMets, einseitig) */
function ausgabe(t, alpha){ if(t<=0) return 0; if(t>=1) return alpha; return Math.min(alpha, 2*Q(zFuer(alpha/2)/Math.sqrt(t))); }
/* Exakte gruppensequenzielle Grenzen (Armitage-McPherson-Rowe): Unter "kein Effekt" ist die Summe S_k = Z_k*wurzel(t_k) eine Brownsche
   Bewegung. Grenze k so, dass P(erstes Ueberschreiten genau bei Blick k) = a(t_k) - a(t_(k-1)). Numerisch auf einem Gitter (Schritt 0,01).
   Die Summe ueber alle Blicke ist genau alpha. Ergebnis je alpha zwischengespeichert. Gegenprobe an echten Daten: forschung/vv_sequenziell.js. */
var cacheG={};
function grenzenExakt(alpha){
  var key=String(alpha); if(cacheG[key]) return cacheG[key];
  var h=0.01, out=[], gitter=null, f=null;
  for(var k=1;k<=BLICKE;k++){
    var t=k/BLICKE, tv=(k-1)/BLICKE, d=ausgabe(t,alpha)-ausgabe(tv,alpha), b;
    if(k===1){ b=zFuer(d)*Math.sqrt(t); }
    else {
      var sd=Math.sqrt(t-tv), ueber=function(bb){ var s=0; for(var i=0;i<gitter.length;i++) s+=f[i]*Q((bb-gitter[i])/sd)*h; return s; };
      var lo=-10, hi=40; for(var it=0; it<100; it++){ var m=(lo+hi)/2; if(ueber(m)>d) lo=m; else hi=m; } b=(lo+hi)/2;
    }
    out.push(b/Math.sqrt(t));
    /* Dichte der Fortsetzung (S_k < b) auf dem Gitter */
    var unten=-8*Math.sqrt(t), ng=[], nf=[];
    for(var x=unten; x<b; x+=h){ var v; if(k===1) v=dichte(x/Math.sqrt(t))/Math.sqrt(t); else { var sd2=Math.sqrt(t-tv); v=0; for(var j=0;j<gitter.length;j++) v+=f[j]*dichte((x-gitter[j])/sd2)/sd2*h; } ng.push(x); nf.push(v); }
    gitter=ng; f=nf;
  }
  return (cacheG[key]=out);
}
function grenze(k, alpha){ return grenzenExakt(alpha)[k-1]; }
function grenzen(alpha){ return grenzenExakt(alpha).map(function(x){ return Math.round(x*100)/100; }); }

function frei(z, vers, idx){ return LF.frei(z.r||z, vers, idx); }
/* freie Spiele ab ab, Datumsreihenfolge (fest) */
function strom(zeilen, ab, vers, idx){
  return zeilen.filter(function(z){ return z.r.datum>=ab && !z.r.zusatz && typeof z.y==='number' && z.y>=0 && frei(z, vers, idx); })
    .sort(function(a,b){ return a.r.datum<b.r.datum?-1:a.r.datum>b.r.datum?1:(String(a.r.liga+a.r.id)<String(b.r.liga+b.r.id)?-1:1); });
}
/* Stand eines Kandidaten: wie viele freie Spiele liegen vor, welcher Blick ist erreicht */
function stand(ab, zeilen, vers, idx){
  var s=strom(zeilen, ab, vers, idx), k=Math.min(BLICKE, Math.floor(s.length/SCHRITT));
  var o={ ab:ab, freieSpiele:s.length, blick:k, naechsterBlickBei:k<BLICKE?(k+1)*SCHRITT:null };
  if(!k) o.grund=s.length+' freie Spiele ab '+ab+' (erster Blick bei '+SCHRITT+')'+(LF.pruefen(vers).gueltig?'':'; ohne gueltige Lernfreigabe ist nichts ab dem Stichtag frei');
  return o;
}
/* Ein Vergleich an den ersten N freien Spielen ab ab */
function vergleicheBlicke(zeilen, basis, kand, ab, vers, opt, idx, Ns){
  var lern=zeilen.filter(function(z){ return z.r.datum<ab && !z.r.zusatz && typeof z.y==='number' && z.y>=0 && frei(z, vers, idx) && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'||!z.r.rolle); });
  LF.sperre([lern], vers, idx);
  var s=strom(zeilen, ab, vers, idx);
  var M=Object.assign({}, LA.MERKMALE, kand.M), o=Object.assign({}, opt||LL.TRAINING, { merkmale:M }), sp=LL.teile(lern);
  var a=LA.trainieren(sp.training, sp.stopp, basis, o), b=LA.trainieren(sp.training, sp.stopp, basis.concat([kand.gruppe]), o);
  var va=LA.verlusteAuf(a, s), vb=LA.verlusteAuf(b, s);
  return Ns.map(function(N){ var ss=s.slice(0,N), v=LA.vergleich(ss, va.slice(0,N), vb.slice(0,N));
    return { spiele:v.n, vorsprung:Math.round(v.differenz*1e6)/1e6, standardfehler:Math.round(v.standardfehler*1e6)/1e6, z:v.standardfehler>0?Math.round(v.differenz/v.standardfehler*100)/100:0 }; });
}
function vergleichen(zeilen, basis, kand, ab, vers, opt, idx, N){ return vergleicheBlicke(zeilen, basis, kand, ab, vers, opt, idx, [N])[0]; }
/* Auftrag 21.12.2026: Waehrend einer laufenden Bestaetigung bleiben Versuch, Vergleichsmodelle und Pruefdaten fest und nachvollziehbar.
   - Versuchsidentitaet: ein Kandidat gehoert zu genau dem Pruefbuch-Versuch, in dem er angemeldet wurde (Mitgliedschaft in ergebnis.kandidaten).
     Scheiden andere Kandidaten derselben Gruppe aus (entschieden), wechselt sein Versuch nicht - frueher entstand dann ein neuer Versuch und der
     Kandidat begann mit frischem Alpha von vorn. Spaeter hinzukommende Kandidaten mit gleichem unbekanntAb bekommen einen eigenen Versuch.
   - Vergleichsmodelle: beim ersten Blick einmal auf den freien Spielen vor unbekanntAb trainiert und im Versuch gespeichert (ergebnis.modelle);
     jeder spaetere Blick rechnet mit genau diesen Gewichten (keine Aenderung durch neue Daten, neue Merkmalswahl oder Rechenweg).
   - Pruefdaten: die Reihenfolge der Spiele wird im Versuch festgehalten (ergebnis.pruefdaten, Kurzschluessel). Blick k nimmt genau die ersten
     k*SCHRITT gespeicherten Spiele; neue freie Spiele (auch spaet ausgewertete aelterer Spieltage) kommen nur hinten dazu. Fehlt ein Spiel eines
     frueheren Blicks, wird kein neuer Blick gerechnet und der Grund steht im Versuch. */
function kurz(z){ var t=LF.archivSchluessel(z.r), h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
function lin(a){ return { namen:a.namen, standardisierung:a.standardisierung, gewichte:a.gewichte, runde:a.runde }; }
function lernVor(zeilen, ab, vers, idx){
  var lern=zeilen.filter(function(z){ return z.r.datum<ab && !z.r.zusatz && typeof z.y==='number' && z.y>=0 && frei(z, vers, idx) && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'||!z.r.rolle); });
  LF.sperre([lern], vers, idx); return lern;
}
function fingerLern(lern){ var h=2166136261; lern.map(function(z){ return kurz(z)+z.y; }).sort().forEach(function(t){ for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } }); return lern.length+'-'+('0000000'+h.toString(16)).slice(-8); }
function festerStrom(zeilen, ab, vers, idx, liste){
  var s=strom(zeilen, ab, vers, idx), je={}, drin={}; s.forEach(function(z){ je[kurz(z)]=z; }); (liste||[]).forEach(function(k){ drin[k]=1; });
  return { zeilen:(liste||[]).filter(function(k){ return je[k]; }).map(function(k){ return je[k]; }).concat(s.filter(function(z){ return !drin[kurz(z)]; })), fehlt:(liste||[]).filter(function(k){ return !je[k]; }) };
}
/* Auftrag 21.12.2026 (Ondo, Punkt 2): nachtraeglich veraenderte Merkmalswerte duerfen eine laufende Bestaetigung nicht verfaelschen.
   Die Verluste beider Vergleichsmodelle werden je Pruefspiel festgehalten (ergebnis.verluste[id], auf 1e-6 gerundet, in der Reihenfolge von
   ergebnis.pruefdaten). Fruehere Pruefspiele rechnen immer mit den festgehaltenen Werten; nur neu hinzukommende Spiele werden berechnet und angehaengt.
   Liefert eine Neuberechnung frueherer Spiele andere Werte (z. B. weil eine Quelle Daten alter Spiele nachgeliefert hat), steht das als Hinweis im
   Versuch - der Lernbetrieb laeuft weiter, nichts wird gesperrt. */
function r6(x){ return Math.round(x*1e6)/1e6; }
function festeVerluste(E, id, mo, rows, heute){
  E.verluste=E.verluste||{}; var f=E.verluste[id]=E.verluste[id]||{ ohne:[], mit:[] };
  var na=LA.verlusteAuf(mo.ohne, rows).map(r6), nb=LA.verlusteAuf(mo.mit, rows).map(r6), L=Math.min(f.ohne.length, f.mit.length, rows.length), abw=0;
  for(var i=0;i<L;i++) if(Math.abs(na[i]-f.ohne[i])>1e-9 || Math.abs(nb[i]-f.mit[i])>1e-9) abw++;
  if(abw){ var gr='Merkmalswerte von '+abw+' Pruefspielen seit dem Festhalten veraendert - gerechnet wird mit den festgehaltenen Verlusten';
    E.hinweise=E.hinweise||[]; if(!E.hinweise.some(function(h){ return h.am===heute && h.id===id && h.grund===gr; })) E.hinweise.push({ am:heute, id:id, grund:gr }); }
  f.ohne=f.ohne.slice(0, L).concat(na.slice(L)); f.mit=f.mit.slice(0, L).concat(nb.slice(L));
  return { ohne:f.ohne.slice(0, rows.length), mit:f.mit.slice(0, rows.length), abweichend:abw };
}
function versuchVon(buch, id, ab){ return ((buch&&buch.versuche)||[]).filter(function(v){ return v.art==='bestaetigung' && v.letzte===ab && v.ergebnis && (v.ergebnis.kandidaten||[]).indexOf(id)>=0; })[0]||null; }
/* Lauf ueber alle Kandidaten. faelle: [{ id, ab, zeilen, kand:{ gruppe, M } }]. */
function lauf(faelle, basis, vers, buch, heute, opt, idx){
  var out={ stand:[], ergebnisse:[], pruefbuchVersuche:[] }, gruppen={};
  faelle.forEach(function(f){ var st=stand(f.ab, f.zeilen, vers, idx); out.stand.push({ id:f.id, stand:st }); if(st.blick>0) (gruppen[f.ab]=gruppen[f.ab]||[]).push({ f:f, st:st }); });
  Object.keys(gruppen).sort().forEach(function(ab){
    var je={}, neue=[];
    gruppen[ab].forEach(function(e){ var v=versuchVon(buch, e.f.id, ab); if(v) (je[v.nr]=je[v.nr]||{ v:v, g:[] }).g.push(e); else neue.push(e); });
    if(neue.length){   /* neu anzumelden: genau die Kandidaten, die noch in keinem Versuch stehen (gleiches ab, noch ohne Blick) */
      var ids=neue.map(function(e){ return e.f.id; }).sort(), fp={ n:ids.length, letzte:ab, summe:ids.join(';')+'@'+ab }, an=PB.anmelden(buch, 'bestaetigung', fp, MODELL, ids.length), v0;
      if(an.neu){ PB.eintragen(buch, an, 'bestaetigung', fp, MODELL, heute, { studie:'sequenziell', plan:{ schritt:SCHRITT, blicke:BLICKE, abbruchAb:ABBRUCH_AB, ausgabe:'O\'Brien-Fleming-artige Ausgabefunktion (Lan-DeMets), exakte Grenzen (Armitage-McPherson-Rowe)' }, kandidaten:ids, testsTatsaechlich:ids.length, blicke:[], modelle:{}, pruefdaten:[] }); v0=buch.versuche[buch.versuche.length-1]; }
      else v0=an.versuch;
      je[v0.nr]=je[v0.nr]||{ v:v0, g:[] }; je[v0.nr].g=je[v0.nr].g.concat(neue);
    }
    Object.keys(je).map(Number).sort(function(a,b){ return a-b; }).forEach(function(nr){
      var v=je[nr].v, g=je[nr].g.sort(function(a,b){ return a.f.id<b.f.id?-1:1; }), E=v.ergebnis;
      out.pruefbuchVersuche.push(v.nr);
      var bl=E.blicke=E.blicke||[]; E.modelle=E.modelle||{}; E.pruefdaten=E.pruefdaten||[];
      g.forEach(function(e){
        var frueher=bl.filter(function(b){ return b.id===e.f.id; }), letzter=frueher[frueher.length-1];
        if(letzter && letzter.entscheidung!=='laufend'){ out.ergebnisse.push(Object.assign({ abgeschlossen:true, huerde:letzter.grenze, bestaetigt:letzter.entscheidung==='bestaetigt', pruefbuchVersuch:v.nr }, letzter)); return; }
        var fs=festerStrom(e.f.zeilen, ab, vers, idx, E.pruefdaten);
        if(fs.fehlt.length){ var gr='Pruefdaten frueherer Blicke unvollstaendig ('+fs.fehlt.length+' Spiele fehlen) - kein neuer Blick';
          E.hinweise=(E.hinweise||[]); if(!E.hinweise.some(function(h){ return h.am===heute && h.grund===gr; })) E.hinweise.push({ am:heute, grund:gr });
          out.ergebnisse.push(Object.assign({ unveraendert:true, grund:gr }, letzter||{ id:e.f.id, blick:0, entscheidung:'laufend' })); return; }
        var kMax=Math.min(BLICKE, Math.floor(fs.zeilen.length/SCHRITT));
        if(letzter && letzter.blick>=kMax){ out.ergebnisse.push(Object.assign({ unveraendert:true }, letzter)); return; }
        if(E.pruefdaten.length<kMax*SCHRITT) E.pruefdaten=fs.zeilen.slice(0, kMax*SCHRITT).map(kurz);   /* nur hinten verlaengert: die ersten Eintraege stehen schon so */
        var lern=lernVor(e.f.zeilen, ab, vers, idx), fl=fingerLern(lern), mo=E.modelle[e.f.id];
        if(!mo){   /* Vergleichsmodelle einmal festlegen */
          var M=Object.assign({}, LA.MERKMALE, e.f.kand.M), o=Object.assign({}, opt||LL.TRAINING, { merkmale:M }), sp=LL.teile(lern);
          mo=E.modelle[e.f.id]={ am:heute, basis:basis.slice(), gruppe:e.f.kand.gruppe, lernspiele:lern.length, lernFingerabdruck:fl, ohne:lin(LA.trainieren(sp.training, sp.stopp, basis, o)), mit:lin(LA.trainieren(sp.training, sp.stopp, basis.concat([e.f.kand.gruppe]), o)), abBlick:letzter?letzter.blick+1:1 };
        } else if(mo.lernFingerabdruck!==fl || JSON.stringify(mo.basis)!==JSON.stringify(basis)){
          var gr2='Lernbestand oder Basis seit dem Festlegen veraendert ('+(mo.lernFingerabdruck!==fl?'Lernbestand '+mo.lernFingerabdruck+' -> '+fl:'')+(JSON.stringify(mo.basis)!==JSON.stringify(basis)?' Basis '+mo.basis.join(',')+' -> '+basis.join(','):'')+') - gerechnet wird weiter mit den festgelegten Modellen';
          E.hinweise=(E.hinweise||[]); if(!E.hinweise.some(function(h){ return h.grund===gr2; })) E.hinweise.push({ am:heute, id:e.f.id, grund:gr2 });
        }
        var von=letzter?letzter.blick+1:1, rows=fs.zeilen.slice(0, kMax*SCHRITT), fv=festeVerluste(E, e.f.id, mo, rows, heute), va=fv.ohne, vb=fv.mit;
        for(var k2=von;k2<=kMax;k2++){
          var N=k2*SCHRITT, vv=LA.vergleich(rows.slice(0,N), va.slice(0,N), vb.slice(0,N)), r={ spiele:vv.n, vorsprung:Math.round(vv.differenz*1e6)/1e6, standardfehler:Math.round(vv.standardfehler*1e6)/1e6, z:vv.standardfehler>0?Math.round(vv.differenz/vv.standardfehler*100)/100:0 };
          var gz=Math.round(grenze(k2, v.alphaJeTest)*100)/100;
          var ent=(r.z>=gz && r.vorsprung>0)?'bestaetigt':(k2>=BLICKE?'verworfen':(k2>=ABBRUCH_AB && r.z<0?'verworfen (aussichtslos)':'laufend'));
          var b={ id:e.f.id, blick:k2, am:heute, spiele:r.spiele, vorsprung:r.vorsprung, standardfehler:r.standardfehler, z:r.z, grenze:gz, entscheidung:ent };
          bl.push(b);
          if(ent!=='laufend' || k2===kMax){ out.ergebnisse.push(Object.assign({ huerde:gz, bestaetigt:ent==='bestaetigt', pruefbuchVersuch:v.nr }, b)); break; }
        }
      });
    });
  });
  return out;
}
/* Wirkungskontrolle (Auftrag 2k, 20.12.2026) fuer etwas, das schon in den Tipps steht (bestaetigte Erkenntnis, bestaetigte Quelle):
   Gelernt wird auf freien Spielen VOR 'seit' (ohne / mit Kandidat); gemessen in jedem neuen, getrennten Block von SCHRITT freien Spielen ab 'seit'.
   Ist der Kandidat in einem Block einseitig signifikant schaedlich (Schadensregel ERK.Z_SCHADEN = -1,645, erkenntnisse.js), wird er verworfen.
   bisher: Liste frueherer Bloecke (wird nur ergaenzt, nie veraendert). -> { bloecke, schaedlich, freieSpiele } */
function wirkungskontrolle(zeilen, basis, kand, seit, vers, opt, idx, bisher){
  var ERK=require('./erkenntnisse.js'), bl=(bisher||[]).slice(), s=strom(zeilen, seit, vers, idx), n=Math.min(Math.floor(s.length/SCHRITT), 1000);
  if(n<=bl.length) return { bloecke:bl, schaedlich:bl.some(function(b){ return b.schaedlich; }), freieSpiele:s.length };
  var lern=zeilen.filter(function(z){ return z.r.datum<seit && !z.r.zusatz && typeof z.y==='number' && z.y>=0 && frei(z, vers, idx) && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'||!z.r.rolle||z.r.datum>=vers.stichtag); });
  LF.sperre([lern], vers, idx);
  var M=Object.assign({}, LA.MERKMALE, kand.M), o=Object.assign({}, opt||LL.TRAINING, { merkmale:M }), sp=LL.teile(lern);
  var a=LA.trainieren(sp.training, sp.stopp, basis, o), b=LA.trainieren(sp.training, sp.stopp, basis.concat([kand.gruppe]), o), va=LA.verlusteAuf(a, s), vb=LA.verlusteAuf(b, s);
  for(var k=bl.length+1; k<=n; k++){
    var von=(k-1)*SCHRITT, bis=k*SCHRITT, v=LA.vergleich(s.slice(von,bis), va.slice(von,bis), vb.slice(von,bis)), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
    var e={ block:k, spiele:v.n, ab:s[von].r.datum, bis:s[bis-1].r.datum, vorsprung:Math.round(v.differenz*1e6)/1e6, z:Math.round(z*100)/100, schaedlich:z<=ERK.Z_SCHADEN };
    bl.push(e); if(e.schaedlich) break;
  }
  return { bloecke:bl, schaedlich:bl.some(function(b){ return b.schaedlich; }), freieSpiele:s.length };
}
/* Lage-Kandidaten aus erkenntnisse.json als Faelle (Spalte = Indikator der Lage) */
function lagenFaelle(erk, zeilen, vers){
  var ERK=require('./erkenntnisse.js');
  return (erk&&erk.kandidatenTageslauf||[]).filter(function(k){ return k.def && k.def.name; }).map(function(k){
    var nm=k.def.name, zz=zeilen.map(function(z){ var x=Object.assign({}, z.x); x[nm]=ERK.indikator(k.def, z); return { r:z.r, y:z.y, x:x }; }), M={}; M[nm]=[nm];
    return { id:k.def.id, ab:k.unbekanntAb||vers.stichtag, zeilen:zz, kand:{ gruppe:nm, M:M }, eintrag:k };
  });
}
/* Wirkungskontrolle aller aktiven Lage-Erkenntnisse: seit = Tag ihrer Bestaetigung bzw. Uebernahme, fruehestens Beginn der Lernfreigabe. Schaedliche
   gehen nach verworfen (mit Grund) und auf die Liste 'schaedlich', damit sie keine spaetere Uebergabe wieder in die Tipps bringt. */
function kontrolleErkenntnisse(erk, zeilen, basis, vers, opt, idx, heute, basisName){
  var d=JSON.parse(JSON.stringify(erk||{})), ERK=require('./erkenntnisse.js'), ab=(vers.lernfreigabe&&vers.lernfreigabe.ab)||vers.stichtag, ber=[], weg=[];
  d.aktiv=d.aktiv||[]; d.verworfen=d.verworfen||[]; d.schaedlich=d.schaedlich||[];
  d.aktiv=d.aktiv.filter(function(e){
    if((e.art||'lage')!=='lage' || !e.def || !e.def.name) return true;
    var seit=e.wirkungSeit||(e.bestaetigung&&e.bestaetigung.am)||e.angenommen||d.stand||ab; if(seit<ab) seit=ab;
    var nm=e.def.name, zz=zeilen.map(function(z){ var x=Object.assign({}, z.x); x[nm]=ERK.indikator(e.def, z); return { r:z.r, y:z.y, x:x }; }), M={}; M[nm]=[nm];
    var wk=wirkungskontrolle(zz, basis, { gruppe:nm, M:M }, seit, vers, opt, idx, e.wirkung||[]);
    if(basisName) wk.bloecke.forEach(function(b,i){ if(i>=(e.wirkung||[]).length) b.gegen=basisName; });   /* Auftrag 2.3: gegen welches Verfahren der neue Block gemessen wurde */
    e.wirkungSeit=seit; e.wirkung=wk.bloecke; ber.push({ id:e.def.id, seit:seit, freieSpiele:wk.freieSpiele, bloecke:wk.bloecke.length, schaedlich:wk.schaedlich, gegen:basisName||null });
    if(!wk.schaedlich) return true;
    var b=wk.bloecke[wk.bloecke.length-1]; e.verworfen=true; e.verworfenAm=heute; e.verworfenGrund='Wirkungskontrolle: in Block '+b.block+' ('+b.ab+' bis '+b.bis+') signifikant schaedlich (z '+b.z+' <= '+ERK.Z_SCHADEN+')';
    d.verworfen.push(e); if(d.schaedlich.indexOf(e.def.id)<0) d.schaedlich.push(e.def.id); weg.push(e.def.id); return false;
  });
  return { datei:d, bericht:ber, verworfen:weg, geaendert:ber.length>0 };
}
/* Ergebnis in erkenntnisse.json uebernehmen: bestaetigt -> aktiv (herkunft tageslauf-bestaetigt), verworfen -> verworfen; laufende bleiben Kandidaten (mit Stand) */
function inErkenntnisse(erk, faelle, r){
  var d=JSON.parse(JSON.stringify(erk||{})), je={}; r.ergebnisse.forEach(function(x){ if(!x.unveraendert) je[x.id]=x; });   /* Auftrag 21.12.: auch eine frueher entschiedene, noch nicht eingetragene Entscheidung (sonst bliebe der Kandidat fuer immer haengen) */
  d.aktiv=d.aktiv||[]; d.verworfen=d.verworfen||[];
  d.kandidatenTageslauf=(d.kandidatenTageslauf||[]).filter(function(k){
    var x=k.def&&je[k.def.id], st=r.stand.filter(function(s){ return k.def && s.id===k.def.id; })[0];
    if(st) k.bestaetigungsstand=st.stand;
    if(!x || x.entscheidung==='laufend'){ if(x) k.letzterBlick=x; return true; }
    var e=Object.assign({}, k, { status:x.bestaetigt?'bestaetigt':'verworfen', bestaetigung:x, letzterBeleg:{ art:'sequenzielle Bestaetigung an unbekannten freien Spielen', z:x.z, vorsprung:x.vorsprung, blick:x.blick } });
    if(x.bestaetigt){ e.herkunft='tageslauf-bestaetigt'; e.uebernahme={ uebernommen:true, huerde:x.huerde, z:x.z, pruefbuchVersuch:x.pruefbuchVersuch }; d.aktiv.push(e); }
    else { e.verworfen=true; d.verworfen.push(e); }
    return false;
  });
  return d;
}
module.exports={ kurz:kurz, festeVerluste:festeVerluste, versuchVon:versuchVon, festerStrom:festerStrom, kontrolleErkenntnisse:kontrolleErkenntnisse, wirkungskontrolle:wirkungskontrolle, vergleicheBlicke:vergleicheBlicke, grenzenExakt:grenzenExakt, Q:Q, SCHRITT:SCHRITT, BLICKE:BLICKE, ABBRUCH_AB:ABBRUCH_AB, ausgabe:ausgabe, grenze:grenze, grenzen:grenzen, frei:frei, strom:strom, stand:stand, vergleichen:vergleichen, lauf:lauf, lagenFaelle:lagenFaelle, inErkenntnisse:inErkenntnisse };

if(require.main===module){
  var fs=require('fs'), path=require('path'), g=path.join(__dirname,'generated'), lies=function(n){ var f=path.join(g,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; };
  var vers=JSON.parse(fs.readFileSync(path.join(__dirname,'versiegelt.json'),'utf8')), erk=lies('erkenntnisse.json'), idx=LF.archivIndex(lies('prognose_archiv.json'));
  var nK=(erk&&erk.kandidatenTageslauf||[]).length, aufg=lies('aufgenommen.json'), qK=((aufg&&aufg.modelle)||[]);
  var bericht=function(o){ fs.writeFileSync(path.join(g,'bestaetigung.json'), JSON.stringify(Object.assign({ schema:2, plan:{ schritt:SCHRITT, blicke:BLICKE, abbruchAb:ABBRUCH_AB }, lernfreigabe:LF.pruefen(vers), quellen:qK.map(function(m){ return { quelle:m.quelle, datei:m.datei, status:m.status, merkmale:m.merkmale, unbekanntAb:m.unbekanntAb||null, stand:m.bestaetigungsstand||null, hinweis:/zenodo\.org|github\.com/.test(String(m.quelle))?'Bestaetigung, Anwendung und Wirkungskontrolle im Quellenkreislauf (aufnahme_lauf.js, quellen_kreis.js)':'eigener Schritt des Core; kein automatischer Bestaetigungspfad' }; }) }, o),null,1)+'\n'); };
  var ctx=require('./aufnahme_lauf.js').kontextLaden(), buch=PB.laden()||PB.leer(), heute=ctx.heute||new Date().toISOString().slice(0,10), optB=LL.trainingMitCache?LL.trainingMitCache():LL.TRAINING;
  var mitErg=ctx.alleZeilen.filter(function(z){ return typeof z.y==='number' && z.y>=0; });
  /* Wirkungskontrolle der Lage-Erkenntnisse, die schon in den Tipps stehen (Auftrag 2k). Auftrag 2.3: ist ein Herausforderer uebernommen, tippt der Core
     mit ihm - dann wird die Wirkung jeder Erkenntnis in dessen (linearen) Gruppen gemessen, nicht mehr im alten Produktionsmodell. */
  var hfS=lies('herausforderer.json'), aktivV=hfS&&hfS.uebernommen&&hfS.uebernommen.id, HK=require('./herausforderer.js');
  var basisK=aktivV?HK.kontrollGruppen(erk):ctx.basis, nameK=aktivV?'Herausforderer '+aktivV+' (lineare Gruppen)':'Produktion';
  var erkK=kontrolleErkenntnisse(erk||{}, mitErg, basisK, vers, optB, idx, heute, nameK);
  if(!nK){ if(erkK.geaendert) fs.writeFileSync(path.join(g,'erkenntnisse.json'), JSON.stringify(erkK.datei,null,1)+'\n'); bericht({ neuBestaetigt:0, kandidaten:0, wirkungskontrolle:erkK.bericht, wirkungskontrolleGegen:nameK, verworfenWirkung:erkK.verworfen.length, produktionNeu:erkK.verworfen.length>0, text:'keine Kandidaten des Tageslaufs' }); console.log('Bestaetigung: keine Kandidaten des Tageslaufs. Wirkungskontrolle: '+erkK.bericht.length+' Erkenntnis(se) geprueft, verworfen: '+erkK.verworfen.length+'. Quellen-Kandidaten bestaetigt der Lauf der Aufnahme (quellen_kreis.js).'); process.exit(0); }
  erk=erkK.datei;
  var faelle=lagenFaelle(erk, mitErg, vers);
  var r=lauf(faelle, ctx.basis, vers, buch, heute, optB, idx), neu=inErkenntnisse(erk, faelle, r);
  if(r.pruefbuchVersuche.length) PB.speichern(buch);
  fs.writeFileSync(path.join(g,'erkenntnisse.json'), JSON.stringify(neu,null,1)+'\n');
  var nB=r.ergebnisse.filter(function(x){ return x.bestaetigt && !x.unveraendert; }).length;
  bericht({ wirkungskontrolle:erkK.bericht, wirkungskontrolleGegen:nameK, verworfenWirkung:erkK.verworfen.length, produktionNeu:nB>0 || erkK.verworfen.length>0, neuBestaetigt:nB, kandidaten:nK, pruefbuchVersuche:r.pruefbuchVersuche, stand:r.stand, ergebnisse:r.ergebnisse });
  r.stand.forEach(function(s){ console.log('Kandidat '+s.id+': '+s.stand.freieSpiele+' freie Spiele ab '+s.stand.ab+', Blick '+s.stand.blick+(s.stand.grund?' - '+s.stand.grund:'')); });
  r.ergebnisse.forEach(function(x){ console.log('  '+x.id+': Blick '+x.blick+', z '+x.z+' (Grenze '+x.grenze+') -> '+x.entscheidung); });
}
