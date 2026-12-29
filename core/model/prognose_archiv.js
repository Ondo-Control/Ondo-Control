/* ===================================================================================
   ONDO CORE - Prognose-Archiv (Backlog-Punkt 94): die ECHTE Vorab-Messung (Teil C des Berichts).
   1. Jede Prognose wird EINMAL und unveraenderlich abgelegt, bevor das Spiel gespielt ist (nur wenn der
      Erstellungstag strikt vor dem Spieltag liegt, damit kein Anstoss am selben Tag vorweggenommen wird).
   2. Spaeter, wenn das Ergebnis im Spielbestand steht, wird der Eintrag bewertet. Bewertete Eintraege
      aendern sich nie mehr. Nur vorab abgelegte Tipps zaehlen in die laufende Log-Loss.
   Es ist die Messung des Produkts selbst, ohne Quote. Ein Vergleich mit der Quote folgt erst, wenn geprueft
   archivierte Quoten vorliegen. Reine Funktionen im Rechenteil, kein Netz, keine Uhr (Uhrzeit nur im Aufruf unten).
   =================================================================================== */
var fs=require('fs'), path=require('path');
function ergebnisIndex(r){ return r.th>r.tg?0:(r.th===r.tg?1:2); }
function schluessel(e){ return e.liga+'|'+e.datum+'|'+e.schluessel.heim+'|'+e.schluessel.gast; }

/* archiv: { eintraege:{ key:{...} } }; prog: Datei prognose.json; stand: Datenstand-Text; jetztUtc: Uhrzeit des Ablegens (ISO, UTC) - ab dann stand der
   Tipp nachweislich fest (29.12.2026, fuer den Vergleich mit Quoten vom selben Tag). Alte Eintraege bekommen nachtraeglich KEINE Uhrzeit. */
function aufnehmen(archiv, prog, stand, jetztUtc){
  var neu=0;
  prog.spiele.forEach(function(s){
    if(!s.prognose || !s.schluessel) return;
    if(!(prog.ab<s.datum)) return;                       /* nur Spiele ab dem Folgetag */
    var k=schluessel(s), alt=archiv.eintraege[k];
    if(alt){   /* nie ueberschreiben; zusaetzlich der LETZTE Stand vor dem Spiel (Ondo F2/F3, 20.12.2026): Tipp und Alternativen vom selben Tag, strikt vor dem Spieltag.
                  Grund: Aufstellungen und Ausfaelle gibt es erst wenige Tage vor dem Spiel. Der erste Eintrag bleibt unveraendert. */
      if(!alt.ergebnis && prog.ab>((alt.letzter&&alt.letzter.erstelltAm)||alt.erstelltAm)){
        alt.letzter={ erstelltAm:prog.ab, erstelltUtc:jetztUtc, p:[s.prognose.heimsieg,s.prognose.remis,s.prognose.auswaertssieg], tipp:s.tipp };
        if(s.alternativen) alt.letzter.alternativen=s.alternativen;
        if(s.bsdVorab && s.x) alt.letzter.bsd={ dq_bsd_stamm:s.x.dq_bsd_stamm, dq_bsd_fehlt:s.x.dq_bsd_fehlt };
        if(s.kw2Vorab && s.x) alt.letzter.kw2={ kw_best:s.x.kw_best, kw_elf:s.x.kw_elf };
      }
      return;
    }
    archiv.eintraege[k]={ liga:s.liga, datum:s.datum, heim:s.heim, gast:s.gast, erstelltAm:prog.ab, erstelltUtc:jetztUtc, modellStand:stand, lagenStand:(s.modell&&s.modell.lagenStand)||null,
      p:[s.prognose.heimsieg,s.prognose.remis,s.prognose.auswaertssieg], tipp:s.tipp };
    var ee=archiv.eintraege[k]; if(s.x) ee.x=s.x; if(s.erwarteteTore) ee.erwTore=s.erwarteteTore; if(s.schwaechen) ee.schwaechen=s.schwaechen; if(s.ohneLehren) ee.pOhneLehren=[s.ohneLehren.heimsieg,s.ohneLehren.remis,s.ohneLehren.auswaertssieg]; if(s.pruefung) ee.vertrauen=s.pruefung.vertrauen; if(s.alternativen) ee.alternativen=s.alternativen; if(s.ohneUebernahme) ee.pOhneUebernahme=[s.ohneUebernahme.heimsieg,s.ohneUebernahme.remis,s.ohneUebernahme.auswaertssieg]; if(s.bsdVorab) ee.bsdVorab=true; if(s.kw2Vorab) ee.kw2Vorab=true;   /* Herausforderer (herausforderer.js): gleich alt wie der Tipp, vorab abgelegt */   /* vorwaerts messen: Tipp mit und ohne bestaetigte Lehren */   /* Zahlen der Lage, erwartete Tore, Hinweise auf bestaetigte Schwaechen */ neu++;
  });
  return neu;
}
/* bestand: Ergebniszeilen mit liga, datum, heimKey, gastKey, th, tg */
function bewerten(archiv, zeilen){
  var idx={}; zeilen.forEach(function(r){ if(typeof r.th==='number' && typeof r.tg==='number' && !r.zusatz) idx[r.liga+'|'+r.datum+'|'+r.heimKey+'|'+r.gastKey]=r; });
  var neu=0;
  Object.keys(archiv.eintraege).forEach(function(k){
    var e=archiv.eintraege[k]; if(e.ergebnis) return;
    var r=idx[k];
    if(!r){ /* Datum weicht ab (Anstoss nach Mitternacht, Verlegung): gleiche Liga und Paarung bis 3 Tage daneben, nur wenn eindeutig */
      var t=k.split('|'), d0=Date.parse(t[1]+'T00:00:00Z'), kand=[]; if(t.length!==4 || !isFinite(d0)) return;
      for(var dd=-3; dd<=3; dd++){ if(!dd) continue; var d=new Date(d0+dd*86400000).toISOString().slice(0,10), rr=idx[t[0]+'|'+d+'|'+t[2]+'|'+t[3]]; if(rr) kand.push(rr); }
      if(kand.length!==1) return; r=kand[0]; e.ergebnisDatum=r.datum;
    }
    var i=ergebnisIndex(r);
    e.ergebnis={ tore:r.th+':'+r.tg, ausgang:['Heimsieg','Remis','Auswaertssieg'][i], verlust:Math.round(-Math.log(Math.max(1e-12,e.p[i]))*10000)/10000, treffer:['Heimsieg','Remis','Auswaertssieg'][i]===e.tipp };
    if(e.letzter){ var Lz=e.letzter; e.ergebnis.verlustLetzter=Math.round(-Math.log(Math.max(1e-12,Lz.p[i]))*10000)/10000; if(Lz.alternativen){ var vl={}; Object.keys(Lz.alternativen).forEach(function(id){ var pa=Lz.alternativen[id]; if(Array.isArray(pa)) vl[id]=Math.round(-Math.log(Math.max(1e-12,pa[i]))*10000)/10000; }); e.ergebnis.verlustAlternativenLetzter=vl; } }
    if(e.alternativen){ var va={}; Object.keys(e.alternativen).forEach(function(id){ var pa=e.alternativen[id]; if(Array.isArray(pa)) va[id]=Math.round(-Math.log(Math.max(1e-12,pa[i]))*10000)/10000; }); e.ergebnis.verlustAlternativen=va; }
    neu++;
  });
  return neu;
}
function zusammenfassung(archiv){
  var alle=Object.keys(archiv.eintraege).map(function(k){ return archiv.eintraege[k]; }), b=alle.filter(function(e){ return e.ergebnis; });
  var n=b.length, vl=n?b.reduce(function(a,e){ return a+e.ergebnis.verlust; },0)/n:null, tr=n?b.filter(function(e){ return e.ergebnis.treffer; }).length/n:null;
  return { abgelegt:alle.length, bewertet:n, offen:alle.length-n, logLoss:vl===null?null:Math.round(vl*10000)/10000, trefferquote:tr===null?null:Math.round(tr*1000)/1000,
    vergleichZufall:1.0986, hinweis:'Nur vorab abgelegte Tipps. Ohne Quote kein Vergleich mit dem Markt; die Zahl ist erst mit vielen Spielen aussagekraeftig.' };
}
module.exports={ aufnehmen:aufnehmen, bewerten:bewerten, zusammenfassung:zusammenfassung };

if(require.main===module){
  var hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); };
  var L=require('./lauf.js');
  var af=path.join(hier,'generated','prognose_archiv.json'), archiv=fs.existsSync(af)?lies(af):{ schema:1, eintraege:{} };
  var prog=lies(path.join(hier,'generated','prognose.json')), mod=lies(path.join(hier,'generated','modell.json'));
  var bestand=L.bestandLaden(path.join(hier,'..','data','generated'), lies(path.join(hier,'..','data','aliases.json')));
  var zeilen=[]; Object.keys(bestand.jeLand).forEach(function(l){ bestand.jeLand[l].forEach(function(r){ zeilen.push(r); }); });
  var a=aufnehmen(archiv, prog, mod.stand, new Date().toISOString()), b=bewerten(archiv, zeilen);
  archiv.zusammenfassung=zusammenfassung(archiv);
  fs.writeFileSync(af, JSON.stringify(archiv,null,1)+'\n');
  console.log('Archiv: neu '+a+', neu bewertet '+b+', gesamt '+archiv.zusammenfassung.abgelegt+', bewertet '+archiv.zusammenfassung.bewertet+', Log-Loss '+archiv.zusammenfassung.logLoss);
}
