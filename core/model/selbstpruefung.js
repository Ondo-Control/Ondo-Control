/* ===================================================================================
   ONDO CORE - Selbstpruefung vor jeder Lieferung und in jedem Tageslauf (Ondo 18.12.2026: "Ist die Funktion korrekt gebaut? Ist sie tatsaechlich
   eingebunden? Wirkt sie in der realen Prognose? Sind die Aussagen in den Berichten durch die tatsaechlichen Ergebnisse belegt?").
   Liest nur die erzeugten Dateien des Laufs und rechnet nach. Jede Pruefung sagt ok/FEHL mit Grund. Die Frage "erkennt der Test eine fehlerhafte
   Umsetzung?" beantwortet tests/t107_mutationen.js.
   Aufruf: node core/model/selbstpruefung.js   (schreibt generated/selbstpruefung.json; Exit 1 bei FEHL)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var G=path.join(__dirname,'generated');
function lies(n){ var f=path.join(G,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }
function pruefen(d){
  var LA=require('./lagen.js'), S=require('./sprache.js'), SD=require('./sprechen_daten.js'), PB=require('./pruefbuch.js'), ERK=require('./erkenntnisse.js');
  var vers=d.vers||JSON.parse(fs.readFileSync(path.join(__dirname,'versiegelt.json'),'utf8')), out=[];   /* d.vers nur fuer Simulationen mit eigenem Stichtag (t121) */
  function p(gruppe, frage, ok, beleg){ out.push({ gruppe:gruppe, frage:frage, ok:!!ok, beleg:beleg }); }
  var lg=d.lagen, pr=d.produktion, pg=d.prognose, erk=d.erkenntnisse, pb=d.pruefbuch, lv=d.lernverlauf;
  /* 1. Eingebunden */
  if(lg && pr){
    lg.mengen.forEach(function(m){ var q=(pr.mengen||[]).filter(function(x){ return x.menge===m.menge; })[0];
      p('eingebunden', 'Produktion '+m.menge+' nutzt die Gruppen des Champions ('+m.gewaehlt.join(',')+')', q && JSON.stringify(q.gruppen.filter(function(g){ return !/^hyp_/.test(g) && (q.quellenAusErkenntnissen||[]).indexOf(g)<0; }))===JSON.stringify(m.gewaehlt), q?q.gruppen.join(','):'fehlt');
      if(q) p('eingebunden', 'Produktion '+m.menge+': jede gewaehlte Gruppe steht mit ihren Spalten im Modell', m.gewaehlt.every(function(g){ return (LA.MERKMALE[g]||[]).every(function(n){ return q.namen.indexOf(n)>=0; }); }), q.namen.join(','));
    });
  }
  /* Uebernahme (Korrektur 18.12.2026): jede uebernommene Erkenntnis - Lage UND Quelle - steht in JEDEM Produktionsmodell mit eigenem, von null verschiedenem Gewicht
     (uebernahmeNachweis, unabhaengig von der normalen Merkmalswahl) und veraendert die gespeicherten Tipps nachweislich (erkenntnisseImTipp). */
  /* W1: Kandidaten des Tageslaufs (Bildung und Auswahl auf denselben Spielen, keine unabhaengige Bestaetigung) stehen weder in aktiv noch in einem Produktionsmodell */
  if(erk){
    var kand=(erk.kandidatenTageslauf||[]).concat((erk.aktiv||[]).filter(function(e){ return e.herkunft==='tageslauf'; })), kandNamen=kand.map(function(e){ return e.def&&e.def.name; });
    var imModell=pr?(pr.mengen||[]).filter(function(m){ return (m.namen||[]).some(function(n){ return kandNamen.indexOf(n)>=0; }); }).map(function(m){ return m.menge; }):[];
    p('uebernahme', 'Kein unbestaetigter Kandidat des Tageslaufs in aktiv oder in einem Produktionsmodell', !(erk.aktiv||[]).some(function(e){ return e.herkunft==='tageslauf'; }) && !imModell.length, kand.length+' Kandidat(en)'+(imModell.length?', im Modell: '+imModell.join(','):''));
  }
  if(erk && pr){
    var akt=(erk.aktiv||[]).filter(function(e){ return e.herkunft!=='tageslauf' && !(e.art==='quelle' && require('./quellenarchiv.js').NICHT_VORAB[e.gruppe]); });
    (pr.mengen||[]).forEach(function(m){
      akt.forEach(function(e){
        var nw=(m.uebernahmeNachweis||[]).filter(function(n){ return n.erkenntnis===e.def.id; })[0];
        var spalten=e.art==='quelle'?LA.namenVon([e.gruppe]):[e.def.name], drin=spalten.length && spalten.some(function(n){ return m.namen.indexOf(n)>=0; });
        p('uebernahme', 'Erkenntnis '+e.def.id+' steht im Produktionsmodell '+m.menge+' mit Gewicht', !!(nw && nw.imModell && nw.wirksam && drin), nw?('Gewicht '+nw.groesstesGewicht+', Stopp ohne '+nw.stoppOhne+' / mit '+nw.stoppMit):'kein Nachweis');
      });
    });
    if(akt.length && pg){
      var mitT=(pg.spiele||[]).filter(function(s){ return s.prognose; });
      akt.forEach(function(e){
        var n=0, trifft=0, max=0; mitT.forEach(function(s){ (s.erkenntnisseImTipp||[]).forEach(function(t){ if(t.erkenntnis===e.def.id){ n++; if(t.lageTrifft){ trifft++; max=Math.max(max, t.verschiebung); } } }); });
        p('uebernahme', 'Erkenntnis '+e.def.id+' ist in jedem Tipp nachgerechnet und verschiebt ihn, wo ihre Lage zutrifft', mitT.length===0 || (n===mitT.length && (trifft===0 || max>0)), n+' von '+mitT.length+' Tipps nachgerechnet, Lage trifft in '+trifft+', groesste Verschiebung '+max);
      });
    }
  }
  /* 2. Versiegelung */
  /* Auftrag 1.2 (20.12.2026): Nach der Lernfreigabe (E2) darf die Produktion Spiele ab lernfreigabe.ab benutzen, aber nur vorab archivierte und ausgewertete.
     Geprueft wird jede benutzte Spiel-ID einzeln gegen versiegelt.json und das Prognose-Archiv - nicht nur ein zusammengefasstes Datum.
     Eine Produktionsdatei ohne Einzelbelege (alter Ablauf) gilt nur, wenn sie kein einziges Spiel ab dem Stichtag enthaelt. */
  if(pr){
    var LFm=require('./lernfreigabe.js'), idxA=LFm.archivIndex(d.archiv||null);
    (pr.mengen||[]).forEach(function(m){
      if(!m.freigegebene){ p('versiegelung', 'Produktion '+m.menge+' trainiert nur vor dem Stichtag '+vers.stichtag+' (Datei ohne Einzelbelege)', m.bis && m.bis<vers.stichtag && m.stichtag===vers.stichtag, 'letztes Spiel '+m.bis+', '+m.trainingsspiele+' Spiele'); return; }
      p('versiegelung', 'Produktion '+m.menge+': Spiele vor dem Stichtag enden vor '+vers.stichtag, m.stichtag===vers.stichtag && (!m.vorStichtagSpiele || (m.vorStichtagBis && m.vorStichtagBis<vers.stichtag)), 'letztes Spiel davor '+m.vorStichtagBis+', '+m.vorStichtagSpiele+' Spiele');
      /* Befund Tageslauf 50987631931 (22.12.2026): das gemeldete letzte Spiel (bis) wurde im neuen Dateiformat nicht mehr geprueft */
      var letztesB=m.freigegebene.reduce(function(x,f){ var t=String(f[1]).split('|')[1]; return t>x?t:x; }, m.vorStichtagBis||'');
      p('versiegelung', 'Produktion '+m.menge+': gemeldetes letztes Lernspiel ist durch die Einzelbelege gedeckt', !!m.bis && m.bis===letztesB, 'gemeldet '+m.bis+', belegt '+letztesB);
      var gesehen={}, doppelt=[], schlecht=[];
      m.freigegebene.forEach(function(f){
        var id=f[0], t=String(f[1]).split('|'), r={ id:id, liga:t[0], datum:t[1], heimKey:t[2], gastKey:t[3] }, idTag=(String(id).match(/(\d{8})/)||[])[1];
        if(gesehen[id]) doppelt.push(id); gesehen[id]=1;
        var grund=LFm.zustand(r, vers, idxA)!=='frei'?LFm.zustand(r, vers, idxA):(idTag && idTag!==r.datum.replace(/-/g,'')?'Spiel-ID passt nicht zum Datum':null);
        if(grund) schlecht.push(id+' ('+r.datum+': '+grund+')');
      });
      p('versiegelung', 'Produktion '+m.menge+': jede Spiel-ID ab dem Stichtag ist freigegeben (vorab archiviert, ausgewertet, nicht versiegelt)', schlecht.length===0 && doppelt.length===0 && m.freigegebene.length===m.freigegebeneSpiele && m.trainingsspiele===m.vorStichtagSpiele+m.freigegebene.length,
        m.freigegebene.length+' Spiel-IDs einzeln geprueft'+(schlecht.length?'; nicht frei: '+schlecht.slice(0,5).join(', ')+(schlecht.length>5?' ...':''):'')+(doppelt.length?'; doppelt: '+doppelt.slice(0,5).join(', '):''));
      p('eingebunden', 'Produktion '+m.menge+': alle Lernspiele tragen zu den Gewichten bei (zweistufiges Training)', m.gewichtsspiele===m.trainingsspiele && !!m.rundenwahl, m.gewichtsspiele?('Gewichte auf '+m.gewichtsspiele+' von '+m.trainingsspiele+' Spielen, Rundenzahl '+(m.rundenwahl&&m.rundenwahl.runde)+' aus getrennten Daten'):'keine Angabe (alter Ablauf: Gewichte nur auf 85 %)');
    });
  }
  /* 3. Wirkt in der realen Prognose */
  if(pr && pg){
    var pa2=(pr.mengen||[]).filter(function(m){ return m.menge==='alle'; })[0], L0=LA.startLernstand(), mitX=(pg.spiele||[]).filter(function(s){ return s.prognose && s.x; });
    if(pa2 && mitX.length){
      var abw=0, wirk=0, n=0;
      mitX.forEach(function(s){
        var x=Object.assign({}, s.x); (pa2.erkenntnisse||[]).forEach(function(dd){ x[dd.name]=ERK.indikator(dd, { x:x, r:{ datum:s.datum, liga:s.liga } }); });
        var pmS=(pr.mengen||[]).filter(function(m){ return m.menge==='mitAufstellung'; })[0], mitA=s.modell && s.modell.quelle && !/Rueckfall/.test(s.modell.quelle) && pmS;
        var pp=LA.vorhersage(mitA?pmS:pa2, x), p0=LA.vorhersage(L0, x), basis=s.ohneAufgenommen||s.ohneKorrektur||s.ohneLehren||s.ohneUebernahme||s.prognose;   /* Auftrag 21.12.: nach einem Verfahrenswechsel wird das Produktionsmodell an SEINEM Tipp (ohneUebernahme) geprueft, nicht am Tipp des uebernommenen Verfahrens */
        abw=Math.max(abw, Math.abs(basis.heimsieg-pp[0]), Math.abs(basis.remis-pp[1]), Math.abs(basis.auswaertssieg-pp[2]));
        wirk+=Math.abs(pp[0]-p0[0])+Math.abs(pp[1]-p0[1])+Math.abs(pp[2]-p0[2]); n++;
      });
      p('wirkung', 'Tipps stammen aus dem Produktionsmodell (nachgerechnet an '+n+' Spielen, groesste Abweichung '+abw.toFixed(4)+')', abw<0.012, 'Toleranz 0,012 wegen gerundeter Merkmale in prognose.json');
      var mw=wirk/n/3;
      p('wirkung', 'Merkmalsgewinn und Tippwirkung passen zusammen (mittlere Aenderung gegen das alte Modell '+mw.toFixed(4)+')', pa2.merkmalsgewinn ? mw>0.001 : true, pa2.merkmalsgewinn?'Gewinn gemeldet':'kein Gewinn gemeldet');
    }
  }
  /* 4. Pruefbuch */
  if(pb){
    var v=PB.verbraucht(pb);
    p('statistik', 'Pruefbuch: verbraucht '+(v*100).toFixed(3)+' % von 5 %', v<=0.05+1e-12, pb.versuche.length+' Versuche');
    p('statistik', 'Pruefbuch: Versuche lueckenlos nummeriert, Huerde passt zum Anteil', pb.versuche.every(function(x,i){ return x.nr===i+1 && Math.abs(x.alpha-PB.alphaVersuch(x.nr))<1e-12 && x.huerde>=require('./lagen_lauf.js').zFuer(x.alphaJeTest)-0.006; }), '');
    /* Gesamtkonzept (pruefbuch.KONZEPT): jede Art ist eine erklaerte Entscheidung, nie mehr Tests als angemeldet, geltende Entscheidungen nur aus gueltigen Versuchen */
    p('statistik', 'Pruefbuch: jeder Versuch gehoert zu einer im Gesamtkonzept erklaerten Entscheidung (oder ist als nachgetragen vermerkt)', pb.versuche.every(function(x){ return PB.artErlaubt(x.art) || /^nachgetragen/.test(x.gueltigkeit||''); }), pb.versuche.filter(function(x){ return !PB.artErlaubt(x.art); }).map(function(x){ return x.nr+':'+x.art; }).join(', ')||'alle erklaert');
    /* Pruefbefund 19.12.2026: eine fehlende Testzahl ist ein Fehler (ohne Zahl ist "nicht mehr als angemeldet" unbelegt); nachgetragene Versuche sind ausgenommen,
       sie stuetzen ohnehin keine Entscheidung */
    var ohneZahl=pb.versuche.filter(function(x){ return !/^nachgetragen/.test(x.gueltigkeit||'') && !(x.ergebnis && typeof x.ergebnis.testsTatsaechlich==='number'); });
    p('statistik', 'Pruefbuch: jeder geltende Versuch hat eine gezaehlte Testzahl', ohneZahl.length===0, ohneZahl.length?'ohne Zahl: '+ohneZahl.map(function(x){ return x.nr+' ('+x.art+')'; }).join(', '):'alle gezaehlt');
    var ueber=pb.versuche.filter(function(x){ return x.ergebnis && typeof x.ergebnis.testsTatsaechlich==='number' && x.ergebnis.testsTatsaechlich>x.tests; });
    p('statistik', 'Pruefbuch: kein Versuch hat mehr Tests ausgefuehrt als angemeldet', ueber.length===0, ueber.map(function(x){ return x.nr+': '+x.ergebnis.testsTatsaechlich+' > '+x.tests; }).join(', ')||pb.versuche.filter(function(x){ return x.ergebnis && typeof x.ergebnis.testsTatsaechlich==='number'; }).map(function(x){ return x.nr+': '+x.ergebnis.testsTatsaechlich+'/'+x.tests; }).join(', '));
    /* Auftrag 21.12.2026: laufende Bestaetigungen bleiben nachvollziehbar - jeder Kandidat in genau einem Versuch, Blicke lueckenlos,
       Vergleichsmodelle festgelegt, Pruefdaten fuer jeden Blick gespeichert */
    var vB=pb.versuche.filter(function(x){ return x.art==='bestaetigung' && x.ergebnis; });
    if(vB.length){ var mehrfach=[], luecke=[], ohneMod=[], ohneDaten=[], seen={};
      vB.forEach(function(x){ var E=x.ergebnis; (E.kandidaten||[]).forEach(function(id){ var kk=id+'@'+x.letzte; if(seen[kk]) mehrfach.push(id+' (Versuche '+seen[kk]+' und '+x.nr+')'); else seen[kk]=x.nr; });
        var jeId={}; (E.blicke||[]).forEach(function(b){ (jeId[b.id]=jeId[b.id]||[]).push(b); });
        Object.keys(jeId).forEach(function(id){ var bb=jeId[id]; if(!bb.every(function(b,i){ return b.blick===i+1; })) luecke.push(id+' in Versuch '+x.nr);
          if(E.modelle && !E.modelle[id]) ohneMod.push(id+' in Versuch '+x.nr);
          if(E.pruefdaten && E.pruefdaten.length<Math.max.apply(null, bb.map(function(b){ return b.spiele; }))) ohneDaten.push(id+' in Versuch '+x.nr);
          var fv=E.verluste&&E.verluste[id], mx=Math.max.apply(null, bb.map(function(b){ return b.spiele; }));
          if(fv && !(fv.ohne.length===fv.mit.length && fv.ohne.length>=mx && fv.ohne.length<=(E.pruefdaten||[]).length)) ohneDaten.push(id+' in Versuch '+x.nr+': festgehaltene Verluste '+fv.ohne.length+'/'+fv.mit.length+' fuer '+mx+' Spiele');
          if((E.kandidaten||[]).indexOf(id)<0) mehrfach.push(id+' blickt in Versuch '+x.nr+' ohne dort angemeldet zu sein'); }); });
      p('statistik', 'Bestaetigung: jeder Kandidat in genau einem Versuch, Blicke lueckenlos ab 1 (kein Neubeginn mit frischem Alpha)', !mehrfach.length && !luecke.length, mehrfach.concat(luecke).join(', ')||vB.length+' Versuch(e)');
      p('statistik', 'Bestaetigung: Vergleichsmodelle festgelegt, Pruefdaten und festgehaltene Verluste jedes Blicks gespeichert', !ohneMod.length && !ohneDaten.length, ohneMod.concat(ohneDaten).join(', ')||'ok'); }
    /* Ondo F2 (20.12.2026): ein uebernommener Herausforderer stuetzt sich auf einen bestaetigten Blick in einem gueltigen Versuch der Art herausforderer */
    var hf=d.herausforderer;
    /* Auftrag 2.1: aktives Verfahren, letzter Wechsel, Vorgeschichte und Prognose stimmen ueberein */
    if(hf){ var akt=(hf.uebernommen&&hf.uebernommen.id)||'core', lw=(hf.verlauf||[]).slice(-1)[0];
      p('uebernahme', 'Kein freigabepflichtiges Verfahren ohne Ondos Freigabe in den Tipps', require('./herausforderer.js').darfUebernehmen(akt), 'aktiv: '+akt);
      if(lw) p('statistik', 'Herausforderer: letzter Wechsel ('+lw.von+' -> '+lw.zu+') und aktives Verfahren ('+akt+') stimmen ueberein', lw.zu===akt && (lw.aktiv===undefined || lw.aktiv===akt), lw.am);
      var kette=[], u0=hf.uebernommen, okK=true; while(u0){ kette.push(u0.id); var vs=u0.vorherStand||null; if((u0.vorher||'core')!==(vs?vs.id:'core')) okK=false; u0=vs; if(kette.length>50) break; }
      if(hf.uebernommen) p('statistik', 'Herausforderer: Vorgeschichte vollstaendig (Ruecknahmen landen beim gemeldeten Verfahren)', okK, kette.concat(['core']).join(' <- '));
      var mitA=((d.prognose&&d.prognose.spiele)||[]).filter(function(s){ return s.alternativen; });
      var HFm=require('./herausforderer.js'), nAus=0;
      if(mitA.length) p('wirkung', 'Prognose tippt mit dem aktiven Verfahren ('+akt+')', mitA.every(function(s){ var b=s.alternativen.basis||'core'; if(b!==akt) return false; if(b==='core') return !s.uebernahmeAusgesetzt;
        if(s.uebernahmeAusgesetzt){ nAus++; return !!HFm.wissenNurImCore(s) && s.uebernahmeAusgesetzt.verfahren===akt && !s.ohneUebernahme; }   /* Auftrag 2.3: nur mit belegtem bestaetigtem Wissen im Tipp */
        var q=s.alternativen[b]; return Math.abs(q[0]-s.prognose.heimsieg)<0.002 && Math.abs(q[2]-s.prognose.auswaertssieg)<0.002; }), mitA.length+' Spiele mit Alternativen'+(nAus?', davon '+nAus+' mit bestaetigtem Wissen, das '+akt+' nicht kennt (Tipp des Cores bleibt)':''));
      /* Auftrag 21.12.: das tatsaechlich aktive Modell nachrechnen (gespeicherte Gewichte bzw. Baeume des Verfahrens aus herausforderer.json) */
      if(akt!=='core' && mitA.length){ var nachA=mitA.filter(function(s){ return !s.uebernahmeAusgesetzt; }), abwA=0, fehltM=!hf.modelle;
        if(!fehltM) nachA.forEach(function(s){ var q=HFm.vorhersagen(hf.modelle, s.x)[akt]; abwA=Math.max(abwA, Math.abs(q[0]-s.prognose.heimsieg), Math.abs(q[1]-s.prognose.remis), Math.abs(q[2]-s.prognose.auswaertssieg)); });
        p('wirkung', 'Tipps stammen aus dem aktiven Verfahren '+akt+' (nachgerechnet an '+nachA.length+' Spielen'+(fehltM?'':', groesste Abweichung '+abwA.toFixed(4))+')', !fehltM && abwA<0.002, fehltM?'gespeichertes Modell des Verfahrens fehlt in herausforderer.json':'Toleranz 0,002 (Tipp auf 3 Stellen gerundet)'); }
      /* Auftrag 2.3: die Verfahren lernen mit allen uebernommenen Erkenntnissen der Produktion - ein Wechsel verdraengt keine Erkenntnis aus dem Tipp */
      if(hf.lernen && erk){ var sollE=HFm.wissen(erk), istE=(hf.lernen.erkenntnisse||[]), istQ=(hf.lernen.quellenGruppen||[]), nw=hf.lernen.erkenntnisNachweis||[];
        var fehltE=sollE.defs.map(function(x){ return x.id||x.name; }).filter(function(id){ return istE.indexOf(id)<0 || !nw.some(function(n){ return n.id===id && n.inA && n.inF && (n.inZusatz || n.inAbsd); }); }).concat(sollE.gruppen.filter(function(g){ return istQ.indexOf(g)<0; }));
        if(sollE.defs.length || sollE.gruppen.length || hf.uebernommen) p('wirkung', 'Herausforderer lernen mit allen uebernommenen Erkenntnissen ('+(sollE.defs.length+sollE.gruppen.length)+')', !fehltE.length, fehltE.length?'fehlt: '+fehltE.join(', '):(istE.concat(istQ).join(', ')||'keine aktiven Erkenntnisse')); }
    }
    if(hf && hf.uebernommen) p('statistik', 'Uebernommener Herausforderer '+hf.uebernommen.id+' ist im Pruefbuch bestaetigt', pb.versuche.some(function(x){ return x.nr===hf.uebernommen.versuch && x.art==='herausforderer' && PB.gueltig(pb, x.nr) && (x.ergebnis.blicke||[]).some(function(b){ return b.id===hf.uebernommen.id && b.entscheidung==='bestaetigt'; }); }), 'Versuch '+hf.uebernommen.versuch);
    var nrW=lg?(lg.pruefbuch?lg.pruefbuch.versuch:lg.betrachtung):null;
    if(nrW) p('statistik', 'Geltende Merkmalswahl stuetzt sich auf einen gueltigen (vorab geplanten) Versuch', PB.gueltig(pb, nrW), 'Versuch '+nrW);
    if(erk) (erk.aktiv||[]).forEach(function(e){ var nr=e.uebernahme&&e.uebernahme.pruefbuchVersuch; p('statistik', 'Erkenntnis '+e.def.id+' stuetzt sich auf einen gueltigen Versuch', nr && PB.gueltig(pb, nr), 'Versuch '+nr); });
    if(lg && lg.pruefbuch) p('statistik', 'Merkmalswahl steht als Versuch '+lg.pruefbuch.versuch+' im Pruefbuch mit gleicher Huerde', pb.versuche.some(function(x){ return x.nr===lg.pruefbuch.versuch && x.art==='merkmalswahl' && x.huerde===lg.huerde; }), 'Huerde '+lg.huerde);
  }
  /* Pruefbefund 19.12.2026: Wahl des Grundmodells im Gesamtkonzept (pruefbuch.KONZEPT.auswahlen) */
  var bw=d.bericht&&d.bericht.wahl;
  if(bw){
    var wp=bw.pruefbuch, festK=d.kandidaten?d.kandidaten.kandidaten.map(function(k){ return k.name; }):null;
    p('statistik', 'Grundmodell: Wahl mit Fingerabdruck, ohne versiegelte Spiele', !!(wp && wp.fingerabdruck && wp.versiegeltBenutzt===false && wp.letzte<wp.stichtag), wp?('Wahl '+wp.gewaehlt+' aus '+wp.kandidaten.join(',')+', '+wp.spiele+' Spiele bis '+wp.letzte):'keine Angaben zur Wahl');
    if(wp && festK) p('statistik', 'Grundmodell: gewaehlt nur unter den vorab festgelegten Kandidaten', JSON.stringify(wp.kandidaten)===JSON.stringify(festK) && festK.indexOf(wp.gewaehlt)>=0, 'kandidaten.json: '+festK.join(','));
    if(wp && pb) p('statistik', 'Grundmodell: Wahl steht im Pruefbuch (auswahlen)', (pb.auswahlen||[]).some(function(x){ return x.fingerabdruck===wp.fingerabdruck; }), wp.fingerabdruck);
    if(wp && d.modell) p('statistik', 'Grundmodell: modell.json rechnet mit der gewaehlten Einstellung', d.modell.kandidat===wp.gewaehlt, 'modell.json '+d.modell.kandidat);
  }
  /* Auftrag 1.4: Quellenkreislauf - jede bestaetigte Quelle hat einen Bestaetigungsversuch im Pruefbuch und enthaelt alle gelernten Erkenntnisse;
     jeder vorab archivierte Wert ist vor dem Spieltag erstellt */
  var qm=((d.aufgenommen&&d.aufgenommen.modelle)||[]).filter(function(m){ return /zenodo\.org|github\.com/.test(String(m.quelle)); });
  qm.filter(function(m){ return m.status==='bestaetigt'; }).forEach(function(m){
    var nr=m.bestaetigung&&m.bestaetigung.pruefbuchVersuch, id='quelle:'+m.quelle+'|'+m.datei;
    p('statistik', 'Bestaetigte Quelle '+m.datei+' ist im Pruefbuch bestaetigt', !!pb && pb.versuche.some(function(x){ return x.nr===nr && x.art==='bestaetigung' && (x.ergebnis.blicke||[]).some(function(b){ return b.id===id && b.entscheidung==='bestaetigt'; }); }), 'Versuch '+nr);
    var namenE=((erk&&erk.aktiv)||[]).filter(function(e){ return (e.art||'lage')!=='quelle' && e.def && e.herkunft!=='tageslauf' && !(e.uebernahme && e.uebernahme.uebernommen===false); }).map(function(e){ return e.def.name; });
    p('eingebunden', 'Bestaetigte Quelle '+m.datei+' enthaelt alle gelernten Erkenntnisse (ueberschreibt keine)', !!m.modell && namenE.every(function(n){ return m.modell.namen.indexOf(n)>=0; }), namenE.join(',')||'keine Erkenntnis');
  });
  if(d.quellenArchiv){ var falsch=0, n=0; Object.keys(d.quellenArchiv.quellen||{}).forEach(function(k){ var w=d.quellenArchiv.quellen[k].werte||{}; Object.keys(w).forEach(function(s){ n++; if(!(w[s].erstelltAm<s.split('|')[0])) falsch++; }); });
    p('versiegelung', 'Vorab archivierte Quellenwerte sind alle vor dem Spieltag erstellt', falsch===0, n+' Werte, '+falsch+' nicht vorab'); }
  /* 5. Berichte belegt */
  if(pr){
    var dd2=SD.bauen({ lagen:d.lagenBericht, produktion:pr, lernverlauf:lv }), ant=S.frageStellen('bist du besser geworden', dd2).text;
    var ohne=(pr.mengen||[]).some(function(m){ return m.gruppen.length && !m.merkmalsgewinn; });
    p('berichte', 'Sprech-Seite "besser geworden" passt zum Produktionsmodell', ohne ? /^.*Nein/.test(ant) : true, ant.slice(0,140));
  }
  if(lv && lv.gesamt && lv.text){
    var gk=lv.gesamt.neuGegenKalibriert;
    p('berichte', 'Lernverlauf-Text nennt die Zahlen aus gesamt', gk && lv.text.indexOf(String(gk.vorsprung))>=0, 'neu gegen kalibriert '+(gk&&gk.vorsprung));
  }
  return out;
}
module.exports={ pruefen:pruefen };
if(require.main===module){
  var d={ lagen:lies('lagen.json'), produktion:lies('lagen_produktion.json'), prognose:lies('prognose.json'), erkenntnisse:lies('erkenntnisse.json'), pruefbuch:lies('pruefbuch.json'), herausforderer:lies('herausforderer.json'), archiv:lies('prognose_archiv.json'), aufgenommen:lies('aufgenommen.json'), quellenArchiv:lies('quellen_archiv.json'), lernverlauf:lies('lernverlauf.json'), lagenBericht:lies('lagen_bericht.json'), bericht:lies('bericht.json'), modell:lies('modell.json'), kandidaten:JSON.parse(fs.readFileSync(path.join(__dirname,'kandidaten.json'),'utf8')) };
  var r=pruefen(d), fehl=r.filter(function(x){ return !x.ok; });
  fs.writeFileSync(path.join(G,'selbstpruefung.json'), JSON.stringify({ schema:1, stand:new Date().toISOString().slice(0,10), ok:fehl.length===0, pruefungen:r },null,1)+'\n');
  r.forEach(function(x){ console.log((x.ok?'  ok   ':'  FEHL ')+x.gruppe+': '+x.frage+(x.beleg?' | '+x.beleg:'')); });
  console.log(fehl.length?('SELBSTPRUEFUNG: '+fehl.length+' FEHL'):'SELBSTPRUEFUNG: alles belegt');
  process.exit(fehl.length?1:0);
}
