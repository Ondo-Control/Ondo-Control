/* ===================================================================================
   ONDO CORE - Produktionspfad der Lagen-Stufe (Backlog-Punkt 94). Aendert versiegelt.json NICHT.
   Die Merkmalsgruppen werden aus generated/lagen.json uebernommen (Wahl des Messpfads, KEINE neue Wahl,
   der Versuchszaehler waechst nicht). Die GEWICHTE werden je Lauf neu trainiert.
   Versiegelung (Ondos Regel, Korrektur 18.12.2026): trainiert wird NUR mit Spielen VOR dem Stichtag aus versiegelt.json.
   Vorher flossen auch Spiele nach dem Stichtag ein (69.266 bis 14.12.2026) - das widersprach der Regel und ist entfernt.
   Merkmalsgewinn (Korrektur 18.12.2026): Eine gewaehlte Gruppe ist noch kein Gewinn. "merkmalsgewinn" ist nur wahr, wenn das
   trainierte Modell den Gruppen ein Gewicht gibt UND auf dem inneren Stoppblock besser ist als dasselbe Modell ohne Gruppe.
   Der Stoppblock waehlt auch die Runde, darum ist das ein Wirkungsnachweis im Modell, kein unabhaengiger Leistungsnachweis.
   Qualitaet an neuen Spielen misst nur das Vorab-Archiv (prognose_archiv.js).
   =================================================================================== */
var fs=require('fs'), path=require('path');
var L=require('./lauf.js'), LA=require('./lagen.js'), FM=require('./fachmodul.js').aktiv(), LL=require('./lagen_lauf.js'), NL=require('./nichtlinear.js');
function rund(x){ return Math.round(x*1e5)/1e5; }
/* zeilen: alle Spielzeilen; gewaehlt: { menge:[gruppen] }; opt: Trainingsparameter */
/* freigabe (Ondo F4, 20.12.2026): { vers, idx } = versiegelt.json und Index des Prognose-Archivs. Dann lernt die Produktion zusaetzlich mit Spielen ab der
   Lernfreigabe, deren Vorhersage vorab archiviert und deren Ergebnis eingetragen ist (lernfreigabe.js). Der versiegelte Block bleibt immer draussen.
   Die Merkmalsgruppen bleiben die der letzten Wahl (keine neue Wahl, kein neuer Pruefbuch-Versuch); nur die Gewichte lernen nach.
   Auftrag 1.1 (20.12.2026): Die Gewichte entstehen zweistufig (LL.zweistufig) auf ALLEN Spielen der Menge, auch den neuesten. */
function produktion(zeilen, lagen, heute, opt, stichtag, erkenntnisse, freigabe){
  stichtag=stichtag||lagen.stichtag;
  /* Uebernommene Erkenntnisse (erkenntnisse.json, echtes Pruefbuch) gehen in BEIDE Modelle (alle, mitAufstellung), unabhaengig von der normalen Merkmalswahl:
     Lagen als Merkmal 1/0, selbst entdeckte Quellen als ganze Gruppe. Je Erkenntnis wird festgehalten, ob sie im Modell steht, welches Gewicht sie hat und
     wie der Stoppblock ohne sie aussaehe (uebernahmeNachweis). */
  var akt=((erkenntnisse&&erkenntnisse.aktiv)||[]).filter(function(e){ return e.herkunft!=='tageslauf' && !(e.uebernahme && e.uebernahme.uebernommen===false); }), QA=require('./quellenarchiv.js');   /* W1: nur unabhaengig bestaetigte und uebernommene, nie Kandidaten des Tageslaufs */
  var verbotenD=QA.ausgeschlosseneSpalten(LA.MERKMALE);   /* Zeitpunkt-Treue: eine Lage ueber eine Spalte, die vor dem Spiel unbekannt ist, geht nie in die Tipps */
  akt=akt.filter(function(e){ return !(e.def && verbotenD.indexOf(e.def.dimension)>=0); });
  var defs=akt.filter(function(e){ return (e.art||'lage')!=='quelle'; }).map(function(e){ return e.def; }), ERK=require('./erkenntnisse.js');
  var qGruppen=akt.filter(function(e){ return e.art==='quelle' && !QA.NICHT_VORAB[e.gruppe] && FM.gruppen.indexOf(e.gruppe)>=0; }).map(function(e){ return e.gruppe; });
  if(defs.length) zeilen=ERK.markieren(zeilen, defs);
  if(!stichtag) throw new Error('Produktion: kein Stichtag - ohne Stichtag wird nicht trainiert (Versiegelung)');
  var LF=require('./lernfreigabe.js');
  var vorher=function(z){ return z.r.datum<stichtag && (z.r.rolle==='lernen'||z.r.rolle==='pruefen'); };
  var freigegeben=function(z){ return !!freigabe && z.r.datum>=stichtag && LF.frei(z.r, freigabe.vers, freigabe.idx); };
  var alle=zeilen.filter(function(z){ return !z.r.zusatz && z.r.datum<=heute && (vorher(z) || freigegeben(z)); });   /* freier Bestand der Wahl + freigegebene neue Spiele */
  if(freigabe) LF.sperre([alle], freigabe.vers, freigabe.idx); else LL.sperre([alle], stichtag);
  var ergebnis=[];
  lagen.mengen.forEach(function(m){
    var mitE=!!defs.length, qNeu=qGruppen.filter(function(g){ return m.gewaehlt.indexOf(g)<0; }), gr=m.gewaehlt.concat(qNeu).concat(defs.map(function(d){ return d.name; })), menge=m.menge==='mitAufstellung'?alle.filter(function(z){ return z.mitAufst; }):alle;
    if(!menge.length) return;
    var tr=Object.assign({}, opt||LL.TRAINING_PRODUKTION, mitE?{ merkmale:ERK.merkmale(LA.MERKMALE, defs) }:{});
    /* Auftrag 1.1: Rundenzahl auf getrennten Daten bestimmen (modW), Gewichte dann mit dieser Rundenzahl auf ALLEN Spielen der Menge (mod) -
       so tragen die neu freigegebenen Spiele zu den Gewichten bei. Wirkungsvergleich (mit/ohne Gruppe) bleibt auf der getrennten Stufe. */
    var zs=LL.zweistufig(menge, gr, tr), sp=zs.teilung, modW=zs.wahl, mod=zs.modell;
    var ohne=gr.length?LA.trainieren(sp.training, sp.stopp, [], tr):modW, wirk=wirkung(modW, ohne, gr);
    /* Nachweis je uebernommener Erkenntnis: steht im Modell, Gewicht, Stoppblock ohne sie */
    var nachweis=akt.filter(function(e){ return (e.art||'lage')!=='quelle' || qGruppen.indexOf(e.gruppe)>=0; }).map(function(e){
      var istQ=e.art==='quelle', spalten=istQ?LA.namenVon([e.gruppe], tr.merkmale):[e.def.name], idx=spalten.map(function(n){ return mod.namen.indexOf(n); }).filter(function(i){ return i>=0; });
      var gw=0; idx.forEach(function(i){ mod.gewichte.forEach(function(r){ gw=Math.max(gw, Math.abs(r[i])); }); });
      var weg=istQ?(qNeu.indexOf(e.gruppe)>=0?[e.gruppe]:[]):[e.def.name], ohneE=weg.length?LA.trainieren(sp.training, sp.stopp, gr.filter(function(g){ return weg.indexOf(g)<0; }), tr):null;
      return { erkenntnis:e.def.id, art:istQ?'quelle':'lage', imModell:idx.length>0, spalten:idx.length, groesstesGewicht:rund(gw), wirksam:idx.length>0 && gw>1e-4,
               stoppOhne:ohneE?rund(ohneE.verlustPruefen):null, stoppMit:rund(modW.verlustPruefen), vorsprungStopp:ohneE?rund(ohneE.verlustPruefen-modW.verlustPruefen):null,
               hinweis:istQ&&!qNeu.length&&m.gewaehlt.indexOf(e.gruppe)>=0?'Gruppe war schon durch die normale Merkmalswahl gewaehlt':null };
    });
    var nlm=null;
    if(m.nichtlinear && m.nichtlinear.uebernommen){      /* nur bei bestandener Huerde im Messpfad */
      var voll=LA.trainieren(sp.training, sp.stopp, m.nichtlinear.gruppen, opt||LL.TRAINING_PRODUKTION), nl=NL.trainieren(sp.training, sp.stopp, voll.namen, voll.standardisierung, LL.TRAINING_NL);
      nlm={ namen:nl.namen, standardisierung:nl.standardisierung, netz:nl.netz, runde:nl.runde, pruefsumme:NL.pruefsumme(nl.netz) };
    }
    var letzt=menge.reduce(function(m2,z){ return z.r.datum>m2?z.r.datum:m2; }, '');
    ergebnis.push({ nichtlinear:nlm, menge:m.menge, gruppen:gr, trainingsspiele:menge.length, gewichtsspiele:mod.rundenwahl.gewichtsspiele, rundenwahl:mod.rundenwahl, freigegebeneSpiele:menge.filter(function(z){ return z.r.datum>=stichtag; }).length,
      /* Auftrag 1.2: Belege je Spiel fuer die Selbstpruefung - jede benutzte Spiel-ID ab dem Stichtag mit Archivschluessel, dazu Zahl und letztes Datum der Spiele davor */
      freigegebene:menge.filter(function(z){ return z.r.datum>=stichtag; }).map(function(z){ return [z.r.id, LF.archivSchluessel(z.r)]; }),
      vorStichtagSpiele:menge.filter(function(z){ return z.r.datum<stichtag; }).length, vorStichtagBis:menge.reduce(function(m2,z){ return z.r.datum<stichtag && z.r.datum>m2?z.r.datum:m2; }, ''), bis:letzt, stichtag:stichtag,
      pruefsumme:mod.pruefsumme, runde:mod.runde, wirkung:wirk,
      erkenntnisse:defs, quellenAusErkenntnissen:qNeu, uebernahmeNachweis:nachweis, merkmalsgewinn:wirk.gewinn, hinweis:!gr.length?'Keine Gruppe gewaehlt: nur Kalibrierung, KEIN Merkmalsgewinn':(wirk.gewinn?'Gruppen gewaehlt und im Modell wirksam (Stoppblock besser als ohne Gruppe; kein unabhaengiger Nachweis)':'Gruppen gewaehlt, im trainierten Modell aber OHNE nachweisbare Wirkung: KEIN Merkmalsgewinn'),
      namen:mod.namen, gewichte:mod.gewichte.map(function(r){ return r.map(rund); }), standardisierung:mod.standardisierung });
  });
  return ergebnis;
}
/* Wirkung der Gruppen im trainierten Modell: Gewichte der Gruppen-Spalten und Stopp-Verlust mit gegen ohne Gruppe */
function wirkung(mit, ohne, gr){
  if(!gr.length) return { gewinn:false, grund:'keine Gruppe' };
  var basisNamen=ohne.namen, maxGewicht=0;
  mit.namen.forEach(function(n,i){ if(basisNamen.indexOf(n)>=0) return; mit.gewichte.forEach(function(r){ maxGewicht=Math.max(maxGewicht, Math.abs(r[i])); }); });
  var vorsprung=ohne.verlustPruefen-mit.verlustPruefen, gewinn=maxGewicht>1e-4 && vorsprung>0;
  return { gewinn:gewinn, groesstesGewicht:rund(maxGewicht), stoppOhne:rund(ohne.verlustPruefen), stoppMit:rund(mit.verlustPruefen), vorsprungStopp:rund(vorsprung), rundeMit:mit.runde, rundeOhne:ohne.runde,
           grund:gewinn?null:(maxGewicht<=1e-4?'Gewicht der Gruppe ist null (Training blieb bei der Anfangsrunde)':'mit Gruppe auf dem Stoppblock nicht besser als ohne') };
}
module.exports={ produktion:produktion, wirkung:wirkung };

if(require.main===module){
  var hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); };
  var par=lies(path.join(hier,'generated','modell.json')).parameter, lagen=lies(path.join(hier,'generated','lagen.json'));
  var af=path.join(hier,'..','data','generated','aufstellung.json'), aufst=fs.existsSync(af)?lies(af):null;
  var bestand=L.bestandLaden(path.join(hier,'..','data','generated'), lies(path.join(hier,'..','data','aliases.json')));
  var zeilen=FM.faelleBauen(bestand, par, aufst), t0=Date.now();
  var vs=lies(path.join(hier,'versiegelt.json')), ef=path.join(hier,'generated','erkenntnisse.json'), paf=path.join(hier,'generated','prognose_archiv.json');
  var freigabe=require('./lernfreigabe.js').pruefen(vs).gueltig?{ vers:vs, idx:require('./lernfreigabe.js').archivIndex(fs.existsSync(paf)?lies(paf):null) }:null;
  var out=produktion(zeilen, lagen, bestand.heute, LL.trainingMitCache(), vs.stichtag, fs.existsSync(ef)?lies(ef):null, freigabe), pf=path.join(hier,'generated','lagen_produktion.json');
  var alt=fs.existsSync(pf)?lies(pf):{ verlauf:[] }, verlauf=alt.verlauf||[];
  out.forEach(function(o){ var v=verlauf.filter(function(x){ return x.menge===o.menge; }); var letzt=v[v.length-1];
    if(!letzt || letzt.bis!==o.bis) verlauf.push({ menge:o.menge, bis:o.bis, trainingsspiele:o.trainingsspiele, zuwachs:letzt?o.trainingsspiele-letzt.trainingsspiele:null, pruefsumme:o.pruefsumme }); });
  fs.writeFileSync(pf, JSON.stringify({ schema:2, hinweis:'Produktionspfad: trainiert mit Spielen vor dem Stichtag und mit freigegebenen neuen Spielen (Lernfreigabe ab '+(vs.lernfreigabe&&vs.lernfreigabe.ab)+', nur vorab archiviert und ausgewertet); der versiegelte Block bleibt draussen; merkmalsgewinn nur bei Wirkung im Modell; Qualitaet an neuen Spielen nur am Vorab-Archiv.', mengen:out, verlauf:verlauf },null,1)+'\n');
  out.forEach(function(o){ console.log(o.menge+': '+o.trainingsspiele+' Spiele bis '+o.bis+' (davon freigegeben nach dem Stichtag '+o.freigegebeneSpiele+'), Pruefsumme '+o.pruefsumme+', Runde '+o.runde+(o.merkmalsgewinn?', Merkmalsgewinn (Stopp '+o.wirkung.stoppOhne+' -> '+o.wirkung.stoppMit+')':', KEIN Merkmalsgewinn'+(o.wirkung.grund?' ('+o.wirkung.grund+')':''))); });
  console.log('Dauer '+Math.round((Date.now()-t0)/1000)+' s');
}
