/* ===================================================================================
   FEHLENDES ERKENNEN (Stufe 3 des Denk-Plans, 2.12.2026) - Kern, ohne Fachwissen und ohne Sprachmodell.
   Der Core sucht selbst, WO sein Modell systematisch danebenliegt, und entscheidet, ob die Luecke mit Daten zu schliessen ist,
   die er schon hat, oder ob ihm Information fehlt.
   Ablauf:
   1. Luecken finden (nur auf den fruehen Spielen, "lernen"): je Zelle (Schnitt des Fachmoduls, z. B. Bereich, Saison) und Klasse
      Eichtest: wie oft trat Klasse k ein, verglichen mit dem, was das Modell vorhergesagt hat? Unter "Modell stimmt" gilt exakt
      z = Summe(y-p) / Wurzel(Summe p(1-p)). Strenge: Bonferroni ueber ALLE Zellen und Klassen (zweiseitig, 5 %).
   2. Je Luecke ein Kandidat "Zelle" (1 in der Zelle, sonst 0; Zellen sind vor dem Spiel bekannt). Alle Kandidaten gehen durch die
      Beweismaschine auf den SPAETEREN Spielen ("pruefen"), Niveau 5 % geteilt durch die Zahl der Kandidaten.
   3. Bestanden: Luecke geschlossen, Merkmal uebernommen. Nicht bestanden: Luecke bleibt OFFEN. Das heisst: sie war nur in der
      Vergangenheit da oder ist mit den vorhandenen Zellen nicht zu fassen - dem Core fehlt Information. Er schreibt dafuer einen
      Beschaffungsauftrag (wo, welche Klasse, welche Richtung, wie gross, wie viele Spiele) fuer Stufe 5.
   4. Tipp-Garantie: Das laufende Modell wird nur durch ein BEWIESENES ersetzt. Bei jedem Ausgang (keine Luecke, offene Luecke, Fehler)
      bekommt JEDES Spiel eine Wahrscheinlichkeit. "Nicht belegbar" ersetzt nie einen Tipp.
   =================================================================================== */
var PS=require('./pruefstand.js'), LA=require('./lagen.js'), LL=require('./lagen_lauf.js');
var TRAIN=LL.TRAINING;

function teileZeit(zeilen, anteil){
  var s=zeilen.slice().sort(function(a,b){ return a.r.datum<b.r.datum?-1:a.r.datum>b.r.datum?1:(a.r.id<b.r.id?-1:1); });
  var g=Math.floor(s.length*(anteil||0.6)), grenze=s[g-1].r.datum;
  return { lernen:s.slice(0,g), pruefen:s.slice(g).filter(function(z){ return z.r.datum>grenze; }) };
}
function modellFuer(lernen, M, gruppen){
  var sp=LL.teile(lernen);
  return LA.trainieren(sp.training, sp.stopp, gruppen||[], Object.assign({ merkmale:M }, TRAIN));
}
/* Luecken: schnitte = [{ name, wert:function(zeile) }] vom Fachmodul. */
function lueckenFinden(lernstand, zeilen, K, schnitte, opt){
  opt=opt||{};
  var minN=opt.mindestSpiele||100, zellen={}, n=0;
  var P=zeilen.map(function(z){ return LA.vorhersage(lernstand, z.x); });
  schnitte.forEach(function(sc){
    zeilen.forEach(function(z,i){
      var w=String(sc.wert(z)), key=sc.name+'='+w;
      if(!zellen[key]) zellen[key]={ schnitt:sc.name, wert:w, idx:[] };
      zellen[key].idx.push(i);
    });
  });
  var liste=Object.keys(zellen).map(function(k){ return zellen[k]; }).filter(function(c){ return c.idx.length>=minN; });
  var tests=liste.length*K, huerde=LL.zFuer(0.025/Math.max(1,tests)), funde=[];
  liste.forEach(function(c){
    for(var k=0;k<K;k++){
      var d=0, v=0;
      c.idx.forEach(function(i){ d+=(zeilen[i].y===k?1:0)-P[i][k]; v+=P[i][k]*(1-P[i][k]); });
      var z=v>0?d/Math.sqrt(v):0;
      if(Math.abs(z)>=huerde) funde.push({ schnitt:c.schnitt, wert:c.wert, klasse:k, spiele:c.idx.length, abweichung:Math.round(d/c.idx.length*10000)/10000, richtung:d>0?'Klasse tritt oefter ein als vorhergesagt':'Klasse tritt seltener ein als vorhergesagt', z:Math.round(z*100)/100 });
    }
  });
  funde.sort(function(a,b){ return Math.abs(b.z)-Math.abs(a.z); });
  return { luecken:funde, zellen:liste.length, tests:tests, huerde:huerde };
}
/* Alles zusammen. Rueckgabe: { luecken, geschlossen, offen (Beschaffungsauftraege mit Hauptursache/Folge), tipps (fuer ALLE pruefen-Zeilen),
   verlustVorher, verlustNachher, fehler } */
function luckenBericht(zeilen, K, schnitte, opt){
  opt=opt||{};
  var t=teileZeit(zeilen, opt.lernAnteil||0.6), basisNamen=Object.keys(zeilen[0].x).filter(function(n){ return /^ln[A-Z]/.test(n); }).slice(0,K);
  var M0={ basis:basisNamen }, ergebnis={ luecken:[], geschlossen:[], offen:[], fehler:null };
  var lernstand=modellFuer(t.lernen, M0, []);
  var verlustVor=mittel(LA.verlusteAuf(lernstand, t.pruefen)), endModell=lernstand, pz=t.pruefen;
  try{
    var f=lueckenFinden(lernstand, t.lernen, K, schnitte, opt);
    ergebnis.luecken=f.luecken; ergebnis.suche={ zellen:f.zellen, tests:f.tests, huerde:f.huerde };
    var kz={}; f.luecken.forEach(function(l){ kz[l.schnitt+'='+l.wert]={ schnitt:l.schnitt, wert:l.wert }; });
    var namen=Object.keys(kz);
    if(namen.length){
      var sc={}; schnitte.forEach(function(x){ sc[x.name]=x; });
      var abb=new Map();     /* Zeile -> Zeile mit Zellmerkmalen (Zellen sind vor dem Spiel bekannt) */
      zeilen.forEach(function(z){ var x=Object.assign({}, z.x), st={};
        namen.forEach(function(nm){ var c=kz[nm]; x['zelle:'+nm]=String(sc[c.schnitt].wert(z))===c.wert?1:0; st['zelle:'+nm]=PS.tag(z.r.datum,-1); });
        abb.set(z, Object.assign({}, z, { x:x, stand:st })); });
      var neu=zeilen.map(function(z){ return abb.get(z); }), lernN=t.lernen.map(function(z){ return abb.get(z); }), pruefN=t.pruefen.map(function(z){ return abb.get(z); });
      var Mx=Object.assign({}, M0); namen.forEach(function(nm){ Mx['zelle:'+nm]=['zelle:'+nm]; });
      var res=PS.pruefeKandidaten(neu, K, namen.map(function(nm){ return { name:'zelle:'+nm, familie:'zelle' }; }), { versuche:namen.length, alpha:0.05, lernAnteil:opt.lernAnteil||0.6 });
      var angenommen=res.entscheidungen.filter(function(e){ return e.entscheidung==='angenommen'; }).map(function(e){ return e.name; });
      ergebnis.geschlossen=angenommen; ergebnis.pruefung=res.entscheidungen; ergebnis.protokoll=res.protokoll;
      function trainMit(gr){ var sp=LL.teile(lernN); return LA.trainieren(sp.training, sp.stopp, gr, Object.assign({ merkmale:Mx }, TRAIN)); }
      if(angenommen.length){ endModell=trainMit(angenommen); pz=pruefN; }
      /* Was bleibt offen? Luecken, die im Modell MIT den uebernommenen Zellen noch bestehen und nicht uebernommen wurden. */
      var rest=lueckenFinden(endModell, pz===pruefN?lernN:t.lernen, K, schnitte, opt).luecken.filter(function(l){ return angenommen.indexOf('zelle:'+l.schnitt+'='+l.wert)<0; });
      /* Hauptursache und Folgen: Zelle der groessten Luecke probehalber einbauen (Lernzeitraum, ohne getrennten Stopp-Teil: nur zur Diagnose,
         nie fuers Modell); was dann verschwindet, ist Folge. */
      var uebrig=rest.slice(), mains=0;
      while(uebrig.length && mains<3){
        var top=uebrig[0], nm='zelle:'+top.schnitt+'='+top.wert, folgen=[];
        if(Mx[nm]){
          var m2=LA.trainieren(lernN, lernN, angenommen.concat([nm]), Object.assign({ merkmale:Mx }, TRAIN)), noch=lueckenFinden(m2, lernN, K, schnitte, opt).luecken;
          var keys=noch.map(function(l){ return l.schnitt+'='+l.wert+'/'+l.klasse; });
          folgen=uebrig.slice(1).filter(function(l){ return keys.indexOf(l.schnitt+'='+l.wert+'/'+l.klasse)<0; });
          uebrig=uebrig.slice(1).filter(function(l){ return folgen.indexOf(l)<0; });
        } else uebrig=uebrig.slice(1);
        var inPr=pruefN.filter(function(z){ return z.x[nm]===1; }).length;
        ergebnis.offen.push({ schnitt:top.schnitt, wert:top.wert, klasse:top.klasse, richtung:top.richtung, abweichung:top.abweichung, spiele:top.spiele, z:top.z, hauptursache:true,
          folgen:folgen.map(function(l){ return l.schnitt+'='+l.wert+' (Klasse '+l.klasse+')'; }),
          grund: inPr===0 ? 'zeitlich: die Zelle kommt in den spaeteren Spielen nicht mehr vor, die Luecke ist nicht uebertragbar' : 'auf den spaeteren Spielen nicht bestaetigt',
          befund:'Luecke im Lernzeitraum, nicht schliessbar mit den vorhandenen Zellen: dem Core fehlt Information (Auftrag fuer die Wissensbeschaffung).' });
        mains++;
      }
    }
  } catch(e){ ergebnis.fehler=String(e&&e.message||e); endModell=lernstand; pz=t.pruefen; ergebnis.geschlossen=[]; }     /* Fehler: altes Modell bleibt, Tipp bleibt */
  ergebnis.verlustVorher=verlustVor;
  ergebnis.verlustNachher=mittel(LA.verlusteAuf(endModell, pz));
  ergebnis.tipps=pz.map(function(z){ return LA.vorhersage(endModell, z.x); });
  ergebnis.spielePruefen=t.pruefen.length;
  return ergebnis;
}
function mittel(a){ var s=0; a.forEach(function(x){ s+=x; }); return s/a.length; }
module.exports={ lueckenFinden:lueckenFinden, luckenBericht:luckenBericht, teileZeit:teileZeit, modellFuer:modellFuer };
