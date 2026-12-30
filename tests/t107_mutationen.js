/* (t107) Erkennen die Tests eine fehlerhafte Umsetzung? (Ondo 18.12.2026: "Grüne Tests allein sind kein Leistungsnachweis.")
   Jede Mutation baut absichtlich einen Fehler in den echten Code ein, der schon einmal vorkam oder genau das zerstoert, was der Baustein leisten soll.
   Der zugehoerige Test MUSS dann fehlschlagen. Danach wird die Datei wieder hergestellt (auch bei Abbruch).
   Aufruf: node tests/t107_mutationen.js  (schnelle Tests; laeuft im Tageslauf) */
var fs=require('fs'), path=require('path'), cp=require('child_process'), u=require('./umgebung.js');
var R=path.join(__dirname,'..');
var MUT=[
  { name:'Produktion trainiert wieder mit Spielen nach dem Stichtag', datei:'core/model/lagen_produktion.js', von:"var freigegeben=function(z){ return !!freigabe && z.r.datum>=stichtag && LF.frei(z.r, freigabe.vers, freigabe.idx); };", zu:"var freigegeben=function(z){ return z.r.datum>=stichtag; };", test:'t106_versiegelung_lernkreis.js' },
  { name:'F4: Produktion nimmt neue Spiele ohne archivierte und ausgewertete Vorhersage', datei:'core/model/lagen_produktion.js', von:"var freigegeben=function(z){ return !!freigabe && z.r.datum>=stichtag && LF.frei(z.r, freigabe.vers, freigabe.idx); };", zu:"var freigegeben=function(z){ return !!freigabe && z.r.datum>=freigabe.vers.lernfreigabe.ab; };", test:'t118_lernbetrieb.js' },
  { name:'F2: Herausforderer-Vergleich nimmt den versiegelten Block', datei:'core/model/herausforderer.js', von:"(!seit || q.r.datum>seit) && LF.frei(q.r, vers, idx); })", zu:"(!seit || q.r.datum>seit); })", test:'t118_lernbetrieb.js' },
  { name:'F2: Herausforderer uebernommen ohne Grenze', datei:'core/model/herausforderer.js', von:"var ent=(r.z>=gz && r.vorsprung>0)?'bestaetigt'", zu:"var ent=(r.vorsprung>0)?'bestaetigt'", test:'t118_lernbetrieb.js' },
  { name:'F2: Archiv legt die Alternativen nicht ab', datei:'core/model/prognose_archiv.js', von:"if(s.alternativen) ee.alternativen=s.alternativen;", zu:"", test:'t118_lernbetrieb.js' },
  { name:'Merkmalsgewinn ohne Wirkung wieder "wahr"', datei:'core/model/lagen_produktion.js', von:"gewinn=maxGewicht>1e-4 && vorsprung>0", zu:"gewinn=true", test:'t106_versiegelung_lernkreis.js' },
  { name:'Sprech-Seite sagt bei fehlender Wirkung wieder Ja', datei:'core/model/sprache.js', von:"if(ohneWirkung.length) return", zu:"if(false) return", test:'t106_versiegelung_lernkreis.js' },
  { name:'Spielfehler-Lehren wieder aus versiegelten Archivspielen', datei:'core/model/spielfehler_lauf.js', von:"SF.verarbeiten(g, archivFrei,", zu:"SF.verarbeiten(g, archiv,", test:'t106_versiegelung_lernkreis.js' },
  { name:'Bzzoiro: bestaetigt ohne volle Elf gilt wieder als fertig', datei:'core/data/bsd_sammeln.js', von:"alt.aufst.status==='confirmed' && (alt.aufst.elf_h||[]).length===11 && (alt.aufst.elf_a||[]).length===11", zu:"alt.aufst.status==='confirmed'", test:'t106_versiegelung_lernkreis.js' },
  { name:'Erkenntnis bildet ihre Lage falsch nach', datei:'core/model/erkenntnisse.js', von:"while(b<kanten.length && v>=kanten[b]) b++;", zu:"while(b<kanten.length && v>kanten[b]) b++;", test:'t106_versiegelung_lernkreis.js' },
  { name:'Zwischenspeicher achtet nicht auf geaenderte Werte', datei:'core/model/modellcache.js', von:"s+=(typeof v==='number'?v.toFixed(6):'u')+',';", zu:"s+='';", test:'t106_versiegelung_lernkreis.js' },
  { name:'Pruefbuch: Budget ohne Teleskopsumme (wuerde ueber 5 % steigen)', datei:'core/model/pruefbuch.js', von:"return ALPHA/(j*(j+1));", zu:"return ALPHA/j;", test:'t108_pruefbuch.js' },
  { name:'Pruefbuch erkennt Wiederholung nicht', datei:'core/model/pruefbuch.js', von:"if(alt) return { wiederholung:true, versuch:alt };", zu:"", test:'t108_pruefbuch.js' },
  { name:'Pruefbuch uebersieht neue Werte zu alten Spielen', datei:'core/model/pruefbuch.js', von:"s+=(typeof v==='number'?v.toFixed(6):'-')+',';", zu:"s+='';", test:'t108_pruefbuch.js' },
  { name:'Experimentschluessel wieder mit Ergebnis statt Daten/Modellversion', datei:'core/model/experimente.js', von:"e.pruefart||'', e.daten||'?', e.modellversion||'?'].join('|')", zu:"e.z, e.vorsprung, e.entscheidung].join('|')", test:'t100_champion_register.js' },
  { name:'Schnelles Training: Schrittwachstum veraendert', datei:'core/model/lagen.js', von:"return { w:neu, schritt:schritt*1.5, vl:vn };", zu:"return { w:neu, schritt:schritt*1.49, vl:vn };", test:'t111_training_rechengleich.js' },
  { name:'Schnelles Training: Lernverlauf der naechsten Runde vom alten Stand', datei:'core/model/lagen.js', von:"w=rr.w; schritt=rr.schritt; vl=rr.vl;", zu:"w=rr.w; schritt=rr.schritt;", test:'t111_training_rechengleich.js' },
  { name:'Zeitpunkt-Treue: Bzzoiro-Elf nach dem Anstoss abgerufen gilt wieder als vorab', datei:'core/model/bsd_merkmale.js', von:"return isFinite(g) && isFinite(z) && g<z; }", zu:"return true; }", test:'t92_bsd.js' },
  { name:'Zeitpunkt-Treue (echte Daten): Nachrichten vom Spieltag selbst', datei:'core/model/nachrichten_merkmale.js', von:"for(var i=1;i<=63;i++)", zu:"for(var i=0;i<=63;i++)", test:'t112_zeitpunkt_gesamt.js' },
  { name:'Zeitpunkt-Treue (echte Daten): Trainerwechsel am Spieltag', datei:'core/model/lagen.js', von:"var vortagR=trainer?vortag(r.datum):r.datum,", zu:"var vortagR=r.datum,", test:'t112_zeitpunkt_gesamt.js' },
  { name:'W1: Kandidaten des Tageslaufs wieder sofort in den Tipps', datei:'core/model/erkenntnisse_uebergabe.js', von:"d.aktiv=(d.aktiv||[]).filter(function(a){ return a.herkunft!=='tageslauf'; });", zu:"d.aktiv=(d.aktiv||[]).filter(function(a){ return a.herkunft!=='tageslauf'; }).concat(liste);", test:'t110_uebernahme_budget.js' },
  { name:'W1: Produktion nimmt Kandidaten des Tageslaufs', datei:'core/model/lagen_produktion.js', von:"return e.herkunft!=='tageslauf' && !(e.uebernahme && e.uebernahme.uebernommen===false); })", zu:"return true; })", test:'t110_uebernahme_budget.js' },
  { name:'Training bricht wieder nach 15 Runden ab', datei:'core/model/lagen_lauf.js', von:"var TRAINING = { maxRunden:400, geduld:100,", zu:"var TRAINING = { maxRunden:400, geduld:15,", test:'t105_produktion_training.js' },
  { name:'Uebergabe in die Tipps ohne Huerde', datei:'core/model/erkenntnisse_uebergabe.js', von:"e.letzterBeleg.z>=huerde", zu:"true", test:'t106_versiegelung_lernkreis.js' },
  { name:'Selbstpruefung uebersieht Training nach dem Stichtag', datei:'core/model/selbstpruefung.js', von:"m.bis && m.bis<vers.stichtag && m.stichtag===vers.stichtag", zu:"true", test:'t106_versiegelung_lernkreis.js' },
  { name:'22.12 verlegte Spiele: geplantes statt tatsaechliches Datum entscheidet ueber die Freigabe', datei:'core/model/lernfreigabe.js', von:"datum:(a&&a.ergebnisDatum)||t[1]", zu:"datum:t[1]", test:'t116_lernfreigabe_nachzaehlen.js' },
  { name:'22.12 Verfahrensvergleich benutzt einen Tipp vom Spieltag selbst', datei:'core/model/lernfreigabe.js', von:"L && L.erstelltAm && L.erstelltAm<archivZeile(k, a).datum ? L : null", zu:"L || null", test:'t118_lernbetrieb.js' },
  { name:'22.12 Selbstpruefung prueft das gemeldete letzte Lernspiel nicht (neues Format)', datei:'core/model/selbstpruefung.js', von:"!!m.bis && m.bis===letztesB", zu:"true", test:'t106_versiegelung_lernkreis.js' },
  { name:'22.12 Selbstpruefung uebersieht Spiele nach dem Stichtag unter den Spielen davor (neues Format)', datei:'core/model/selbstpruefung.js', von:"(!m.vorStichtagSpiele || (m.vorStichtagBis && m.vorStichtagBis<vers.stichtag))", zu:"true", test:'t106_versiegelung_lernkreis.js' },
  { name:'Hypothesen: Wiederholung wird neu geprueft', datei:'core/model/hypothesen_lauf.js', von:"if(anm.wiederholung){", zu:"if(false){", test:'t102_hypothesen.js' },
  { name:'Zeitpunkt-Treue: Filter laesst Wetter wieder durch', datei:'core/model/quellenarchiv.js', von:"function ohneNichtVorab(zeilen, M){ return beschneiden(zeilen, ausgeschlosseneSpalten(M), true); }", zu:"function ohneNichtVorab(zeilen, M){ return zeilen; }", test:'t110_uebernahme_budget.js' },
  { name:'Zeitpunkt-Treue: Produktion nimmt Erkenntnis ueber Wetter-Spalte', datei:'core/model/lagen_produktion.js', von:"akt=akt.filter(function(e){ return !(e.def && verbotenD.indexOf(e.def.dimension)>=0); });", zu:"", test:'t110_uebernahme_budget.js' },
  { name:'Zeitpunkt-Treue: Wetter wieder in der Merkmalswahl', datei:'core/model/lagen_lauf.js', von:"return { alle:QA.erlaubteGruppen(FMx.gruppen),", zu:"return { alle:FMx.gruppen,", test:'t110_uebernahme_budget.js' },
  { name:'Zeitpunkt-Treue: Trainerwechsel am Spieltag wieder sichtbar', datei:'core/model/lagen.js', von:"var vortagR=trainer?vortag(r.datum):r.datum,", zu:"var vortagR=r.datum,", test:'t110_uebernahme_budget.js' },
  { name:'Uebernahme: selbst entdeckte Quelle geht nicht in die Produktion', datei:'core/model/lagen_produktion.js', von:"gr=m.gewaehlt.concat(qNeu)", zu:"gr=m.gewaehlt.concat([])", test:'t110_uebernahme_budget.js' },
  { name:'Uebernahme: Quellen werden bei der Uebergabe wieder ausgeschlossen', datei:'core/model/erkenntnisse_uebergabe.js', von:"return !e.verworfen && !((e.art==='quelle') && QA.NICHT_VORAB[e.gruppe]);", zu:"return !e.verworfen && e.art!=='quelle';", test:'t110_uebernahme_budget.js' },
  { name:'Tages-Hypothese wird nicht einmal als Kandidat vermerkt', datei:'core/model/erkenntnisse_uebergabe.js', von:"if(!x.r || !x.r.besteHuerde) return;", zu:"return;", test:'t110_uebernahme_budget.js' },
  { name:'Selbstpruefung uebersieht fehlende Erkenntnis im Modell', datei:'core/model/selbstpruefung.js', von:"!!(nw && nw.imModell && nw.wirksam && drin)", zu:"true", test:'t110_uebernahme_budget.js' },
  { name:'Fehlerbudget: Testzahl wird nicht begrenzt', datei:'core/model/lagen_lauf.js', von:"function testFrei(){ if(testsGezaehlt>=testsGrenze){", zu:"function testFrei(){ if(false){", test:'t110_uebernahme_budget.js' },
  /* Pruefbefunde 19.12.2026 */
  { name:'Bzzoiro-Elf ohne Abrufzeit gilt wieder als vorab', datei:'core/model/bsd_merkmale.js', von:"if(!a.geholt) return false;", zu:"if(!a.geholt) return true;", test:'t92_bsd.js' },
  { name:'Prognose gibt dem Aufstellungsmodell wieder keine Aufstellung', datei:'core/model/prognose.js', von:"{ aufstellungVorab:av||null, spielId:sid }", zu:"{}", test:'t114_kandidaten_aufstellung.js' },
  { name:'Aufgenommene Daten ueberschreiben gelernte Erkenntnisse wieder', datei:'core/model/aufnahme.js', von:"if(fehlt.length){ grund=", zu:"if(false){ grund=", test:'t114_kandidaten_aufstellung.js' },
  { name:'Selbst gefundene Quelle wieder ohne Bestaetigung produktiv', datei:'core/model/aufnahme.js', von:"if(m.status!=='bestaetigt'){", zu:"if(false){", test:'t114_kandidaten_aufstellung.js' },
  { name:'Bestaetigung an versiegelten Spielen', datei:'core/model/bestaetigung.js', von:"function frei(z, vers, idx){ return LF.frei(z.r||z, vers, idx); }", zu:"function frei(z, vers, idx){ return true; }", test:'t114_kandidaten_aufstellung.js' },
  { name:'Bestaetigung ohne Huerde', datei:'core/model/bestaetigung.js', von:"var ent=(r.z>=gz && r.vorsprung>0)?", zu:"var ent=(true)?", test:'t114_kandidaten_aufstellung.js' },
  { name:'Verfahren auswerten ohne vorherige Anmeldung', datei:'core/model/forschung/vv_bestaetigung.js', von:"if(!a.wiederholung) throw new Error('SPERRE: kein angemeldeter Versuch", zu:"if(false) throw new Error('SPERRE: kein angemeldeter Versuch", test:'t117_verfahren_baeume.js' },
  { name:'Verfahren: Huerde nachtraeglich gesenkt', datei:'core/model/forschung/vv_bestaetigung.js', von:"bestanden=g.z>=v.huerde && g.vorsprung>0", zu:"bestanden=g.z>=v.huerde-0.5 && g.vorsprung>0", test:'t117_verfahren_baeume.js' },
  { name:'Baeume ohne fruehes Stoppen', datei:'core/model/baeume.js', von:"baeume:alle.slice(0, beste.r), runden:beste.r", zu:"baeume:alle, runden:alle.length", test:'t117_verfahren_baeume.js' },
  { name:'Lernfreigabe ohne archivierte Vorhersage', datei:'core/model/lernfreigabe.js', von:"return idx && idx[archivSchluessel(r)] ? 'frei' : 'gesperrt';", zu:"return 'frei';", test:'t116_lernfreigabe_nachzaehlen.js' },
  { name:'Pruefbuch nimmt Versuch ohne Testzahl', datei:'core/model/pruefbuch.js', von:"throw new Error('Pruefbuch: Versuch '+anm.nr+' ('+art+') ohne gezaehlte Testzahl", zu:"if(0) throw new Error('Pruefbuch: Versuch '+anm.nr+' ('+art+') ohne gezaehlte Testzahl", test:'t108_pruefbuch.js' },
  { name:'Selbstpruefung uebersieht fehlende Testzahl', datei:'core/model/selbstpruefung.js', von:"ohneZahl.length===0,", zu:"true,", test:'t108_pruefbuch.js' },
  { name:'Selbstpruefung uebersieht Grundmodell-Wahl mit versiegelten Spielen', datei:'core/model/selbstpruefung.js', von:"wp.versiegeltBenutzt===false && wp.letzte<wp.stichtag", zu:"true", test:'t115_grundmodell_budget.js' },
  { name:'Trainer: kleiner Teilverlust entfernt Amtszeiten sofort', datei:'core/data/trainer_bauen.js', von:"(teams[k]=teams[k]||[]).push(a.slice()); offen.push(id); behalten++;", zu:"offen.push(id);", test:'t113_trainer_teilausfall.js' },
  { name:'Selbstpruefung uebersieht mehr Tests als angemeldet', datei:'core/model/selbstpruefung.js', value:null, von:"x.ergebnis.testsTatsaechlich>x.tests; });", zu:"false; });", test:'t110_uebernahme_budget.js' },
  /* Auftrag vom 20.12.2026 (1.1-1.4, Teil 2) */
  { name:'1.1 Gewichte wieder nur auf 85 % (zweistufig abgeschaltet)', datei:'core/model/lagen_lauf.js', von:"var modell=LA.trainieren(lernen, [], gruppen, Object.assign({}, opt, { festeRunden:wahl.runde }));", zu:"var modell=Object.assign({}, wahl);", test:'t118_lernbetrieb.js' },
  { name:'1.2 Selbstpruefung uebersieht versiegelte Spiel-ID', datei:'core/model/selbstpruefung.js', von:"var grund=LFm.zustand(r, vers, idxA)!=='frei'?LFm.zustand(r, vers, idxA):", zu:"var grund=false?LFm.zustand(r, vers, idxA):", test:'t118_lernbetrieb.js' },
  { name:'1.2 Selbstpruefung uebersieht Gewichte auf 85 %', datei:'core/model/selbstpruefung.js', von:"m.gewichtsspiele===m.trainingsspiele && !!m.rundenwahl,", zu:"true,", test:'t118_lernbetrieb.js' },
  { name:'1.3 Vergleich nach Wechsel nimmt alte Spiele mit', datei:'core/model/herausforderer.js', von:"(!seit || q.r.datum>seit)", zu:"true", test:'t118_lernbetrieb.js' },
  { name:'1.3 Verschlechterung des uebernommenen Verfahrens unerkannt', datei:'core/model/herausforderer.js', von:"var schaden=rk.z>=-ERK.Z_SCHADEN;", zu:"var schaden=false;", test:'t118_lernbetrieb.js' },
  { name:'2 Freie Spiele ohne ganze Bloecke', datei:'core/model/lernfreigabe.js', von:"var voll=Math.floor(neu.length/schritt)*schritt;", zu:"var voll=neu.length;", test:'t120_lernkreis_neu.js' },
  { name:'2k Schaedliche Erkenntnis nicht erkannt', datei:'core/model/bestaetigung.js', von:"schaedlich:z<=ERK.Z_SCHADEN };", zu:"schaedlich:false };", test:'t120_lernkreis_neu.js' },
  { name:'2k Schaedliche Erkenntnis kommt durch Uebergabe zurueck', datei:'core/model/erkenntnisse_uebergabe.js', von:"out.aktiv=out.aktiv.filter(function(e){ return schaed.indexOf(e.def.id)<0; });", zu:"", test:'t120_lernkreis_neu.js' },
  { name:'1.4 Vorab-Archiv der Quelle wird ueberschrieben', datei:'core/model/quellen_kreis.js', von:"var key=k.datum+'|'+k.heimKey+'|'+k.gastKey; if(e.werte[key]) return;", zu:"var key=k.datum+'|'+k.heimKey+'|'+k.gastKey;", test:'t119_quellenkreis.js' },
  { name:'1.4 Bestaetigung mit nachtraeglich gebauten Quellenwerten', datei:'core/model/quellen_kreis.js', von:"if(a && a.erstelltAm<z.r.datum) w=a.werte;", zu:"if(true) w=bau.jeSpiel[key];", test:'t119_quellenkreis.js' },
  { name:'1.4 Quellenmodell ueberschreibt gelernte Erkenntnisse', datei:'core/model/quellen_kreis.js', von:".concat(defs.map(function(d){ return d.name; })).concat([g]);", zu:".concat([g]);", test:'t119_quellenkreis.js' },
  { name:'1.4 Neuer Fund ersetzt bestaetigte Quelle', datei:'core/model/aufnahme_lauf.js', von:"if(r.modell && r.gewaehlt.length && !schonDa){", zu:"if(r.modell && r.gewaehlt.length){", test:'t119_quellenkreis.js' },
  { name:'1.4 Selbstpruefung uebersieht nachtraeglich archivierte Quellenwerte', datei:'core/model/selbstpruefung.js', von:"if(!(w[s].erstelltAm<s.split('|')[0])) falsch++;", zu:"", test:'t119_quellenkreis.js' },
  /* Auftrag 2.1-2.3 vom 21.12.2026 */
  { name:'2.1 Ruecknahme verliert die tiefere Vorgeschichte (alter Fehler)', datei:'core/model/herausforderer.js', von:"if(u.vorherStand && u.vorherStand.id===ziel) return u.vorherStand;", zu:"if(u.vorherStand && u.vorherStand.id===ziel) return Object.assign({}, u.vorherStand, { vorher:'core', vorherStand:null });", test:'t118_lernbetrieb.js' },
  { name:'2.1 Wechsel speichert den vorherigen Stand nicht', datei:'core/model/herausforderer.js', von:"vorher:basis, vorherStand:alter||null };", zu:"vorher:basis, vorherStand:null };", test:'t118_lernbetrieb.js' },
  { name:'2.1 Selbstpruefung uebersieht gebrochene Vorgeschichte', datei:'core/model/selbstpruefung.js', von:"if((u0.vorher||'core')!==(vs?vs.id:'core')) okK=false;", zu:"", test:'t118_lernbetrieb.js' },
  { name:'2.1 Selbstpruefung uebersieht Prognose mit falschem Verfahren', datei:'core/model/selbstpruefung.js', von:"var q=s.alternativen[b]; return Math.abs(q[0]-s.prognose.heimsieg)<0.002", zu:"var q=s.alternativen[b]; return true || Math.abs(q[0]-s.prognose.heimsieg)<0.002", test:'t118_lernbetrieb.js' },
  { name:'2.2 Training nimmt nachgerechnete statt archivierter Quellenwerte (alter Fehler)', datei:'core/model/quellen_kreis.js', von:"if(a && a.erstelltAm<z.r.datum) w=a.werte;\n    else if(z.r.datum<ab && (!erst || z.r.datum<=erst)) w=bau.jeSpiel[key];", zu:"if(z.r.datum<ab) w=bau.jeSpiel[key]; else if(a && a.erstelltAm<z.r.datum) w=a.werte;", test:'t119_quellenkreis.js' },
  { name:'2.2 nachgerechnete Werte auch nach dem ersten Archivtag', datei:'core/model/quellen_kreis.js', von:"(!erst || z.r.datum<=erst)", zu:"true", test:'t119_quellenkreis.js' },
  { name:'2.3 Herausforderer lernen ohne die Erkenntnisse (alter Fehler)', datei:'core/model/herausforderer.js', von:"function wissen(erk){ var ea=require('./quellen_kreis.js').erkenntnisAuswahl(erk);", zu:"function wissen(erk){ var ea=require('./quellen_kreis.js').erkenntnisAuswahl(null);", test:'t120_lernkreis_neu.js' },
  { name:'2.3 Uebernahme verdraengt bestaetigte Quelle aus dem Tipp', datei:'core/model/herausforderer.js', von:"var ausgesetzt=basis!=='core' && wissenNurImCore(s);", zu:"var ausgesetzt=false;", test:'t120_lernkreis_neu.js' },
  { name:'2.3 Selbstpruefung uebersieht fehlende Erkenntnis im Verfahren', datei:'core/model/selbstpruefung.js', von:"filter(function(id){ return istE.indexOf(id)<0 || !nw.some(", zu:"filter(function(id){ return false && !nw.some(", test:'t120_lernkreis_neu.js' },
  { name:'2.3 Selbstpruefung laesst unbelegtes Aussetzen durch', datei:'core/model/selbstpruefung.js', von:"return !!HFm.wissenNurImCore(s) && s.uebernahmeAusgesetzt.verfahren===akt", zu:"return true || s.uebernahmeAusgesetzt.verfahren===akt", test:'t120_lernkreis_neu.js' },
  { name:"21.12 Bestaetigung: Versuch nicht ueber Mitgliedschaft (neuer Versuch mit frischem Alpha)", datei:'core/model/bestaetigung.js', von:"function versuchVon(buch, id, ab){ return ((buch&&buch.versuche)||[]).filter(", zu:"function versuchVon(buch, id, ab){ return [].filter(", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Bestaetigung: Vergleichsmodelle bei jedem Blick neu trainiert", datei:'core/model/bestaetigung.js', von:"fl=fingerLern(lern), mo=E.modelle[e.f.id];", zu:"fl=fingerLern(lern), mo=null;", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Bestaetigung: Pruefdaten nach Datum statt in fester Reihenfolge", datei:'core/model/bestaetigung.js', von:"var fs=festerStrom(e.f.zeilen, ab, vers, idx, E.pruefdaten);", zu:"var fs=festerStrom(e.f.zeilen, ab, vers, idx, []);", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Herausforderer: nach Ablehnung aller Verfahren keine neue Runde", datei:'core/model/herausforderer.js', von:"} else if(!wartet.length && ids.every(function(id){ var f=bl.filter(", zu:"} else if(false && ids.every(function(id){ var f=bl.filter(", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Selbstpruefung: aktives Verfahren nicht nachgerechnet", datei:'core/model/selbstpruefung.js', von:"!fehltM && abwA<0.002", zu:"true", test:'t120_lernkreis_neu.js' },
  { name:"21.12 Selbstpruefung: Produktionsmodell am Tipp des uebernommenen Verfahrens geprueft", datei:'core/model/selbstpruefung.js', von:"s.ohneLehren||s.ohneUebernahme||s.prognose", zu:"s.ohneLehren||s.prognose", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Selbstpruefung: doppelte Versuche und Luecken in Blicken uebersehen", datei:'core/model/selbstpruefung.js', von:"!mehrfach.length && !luecke.length", zu:"true", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Selbstpruefung: fehlende Vergleichsmodelle und Pruefdaten uebersehen", datei:'core/model/selbstpruefung.js', von:"!ohneMod.length && !ohneDaten.length", zu:"true", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Bestaetigung: frueher entschiedene Entscheidung wird nie eingetragen (Kandidat haengt fest)", datei:'core/model/bestaetigung.js', von:"r.ergebnisse.forEach(function(x){ if(!x.unveraendert) je[x.id]=x; });", zu:"r.ergebnisse.forEach(function(x){ if(!x.abgeschlossen && !x.unveraendert) je[x.id]=x; });", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Quelle: nach der Ablehnung fuer immer gesperrt (keine neue Runde)", datei:'core/model/quellen_kreis.js', von:"m.unbekanntAb=naechsterTag(heute); delete m.letzterBlick;", zu:"m.status='verworfen'; delete m.letzterBlick;", test:'t119_quellenkreis.js' },
  { name:"21.12 Suche: Gedaechtnis wird nicht benutzt (feste Reihenfolge)", datei:'core/model/suche_lauf.js', von:"lesen(path.join(hier,'spiel_luecken.json')), erf), beschaffer=", zu:"lesen(path.join(hier,'spiel_luecken.json')), null), beschaffer=", test:'t123_suche_lernt.js' },
  { name:"21.12 Suche: kein Platz fuer die Spur mit der laengsten Pause", datei:'core/model/suche_lauf.js', von:"kand=(frei.length?frei:rest).slice()", zu:"kand=[].slice()", test:'t123_suche_lernt.js' },
  { name:"21.12 Bestaetigung: veraenderte Merkmalswerte frueherer Pruefspiele aendern laufende Blicke (Verluste nicht festgehalten)", datei:'core/model/bestaetigung.js', von:"f.ohne=f.ohne.slice(0, L).concat(na.slice(L)); f.mit=f.mit.slice(0, L).concat(nb.slice(L));", zu:"f.ohne=na; f.mit=nb;", test:'t122_bestaetigung_fest.js' },
  { name:"21.12 Selbstpruefung uebersieht zu kurz festgehaltene Verluste", datei:'core/model/selbstpruefung.js', von:"if(fv && !(fv.ohne.length===fv.mit.length", zu:"if(false && fv && !(fv.ohne.length===fv.mit.length", test:'t122_bestaetigung_fest.js' },
  { name:'Zusatzstufe: Spiel ohne Wert zaehlt wieder wie eine gemessene 0', datei:'core/model/zusatz.js', von:"return da?o:null; }", zu:"return o; }", test:'t124_zusatz_kaderwert.js' },
  { name:'Zusatzstufe: Skala haengt wieder nicht an der festen Einheit', datei:'core/model/zusatz.js', von:"return v[m.name]/m.einheit; })", zu:"return v[m.name]*100/m.einheit; })", test:'t124_zusatz_kaderwert.js' },
  { name:'Wirtschaftlichkeit: Quote von vor dem Tipp gilt wieder', datei:'core/model/wirtschaft.js', von:"return Date.parse(x.abgerufenUtc)>fest; })", zu:"return tagVon(x.abgerufenUtc)>=a.erstelltAm; })", test:'t125_wirtschaft.js' },
  { name:'Wirtschaftlichkeit: Quote nach dem Anstoss gilt', datei:'core/model/wirtschaft.js', von:"Date.parse(x.abgerufenUtc)<Date.parse(q.anstossUtc); })", zu:"true; })", test:'t125_wirtschaft.js' },
  { name:'Wirtschaftlichkeit: Wettsteuer vergessen', datei:'core/model/wirtschaft.js', von:"var netto=q[bi]*(1-o.steuer);", zu:"var netto=q[bi];", test:'t125_wirtschaft.js' },
  { name:'Messlauf: vorhergesagte Elf nach dem Anstoss zaehlt mit', datei:'core/model/bsd_messung.js', von:"if(!(h>0)) return;", zu:"h=Math.abs(h);", test:'t126_messlauf.js' },
  { name:'Wirtschaftlichkeit: versiegelte Spiele zaehlen in die Entscheidung', datei:'core/model/wirtschaft.js', von:"return x.gruppe==='entscheidung'; })", zu:"return true; })", test:'t125_wirtschaft.js' },
  { name:'Wirtschaftlichkeit: Blick wird jeden Tag neu gerechnet', datei:'core/model/wirtschaft.js', von:"for(var j=e.blicke.length+1;", zu:"e.blicke=[]; for(var j=1;", test:'t125_wirtschaft.js' },
  { name:'Kw2 wechselt ohne Ondos Freigabe in die Tipps', datei:'core/model/herausforderer.js', von:"return !q || !!(q.freigabe &&", zu:"return true || !!(q.freigabe &&", test:'t127_tresor.js' },
  { name:'Doppelt gespeicherte Spiele zaehlen doppelt', datei:'core/data/bsd_speicher.js', von:"if(i===undefined){ i=l.length; l.push(s); }", zu:"if(true){ i=l.length; l.push(s); }", test:'t128_kaderwert_nachweis.js' },
  { name:'Kaderwert: Bank der letzten 90 Tage fehlt', datei:'core/data/bsd_marktwerte.js', von:"q.elf.concat(q.bank).forEach(function(p){ k[p]=1; });", zu:"q.elf.forEach(function(p){ k[p]=1; });", test:'t128_kaderwert_nachweis.js' },
  { name:'Kaderwert: Spiele desselben Tages zaehlen als Vorspiel', datei:'core/data/bsd_marktwerte.js', von:"return q.d<d; }), volle", zu:"return q.d<=d; }), volle", test:'t128_kaderwert_nachweis.js' },
  { name:'Kaderwert: Marktwert vom Spieltag gilt', datei:'core/data/bsd_marktwerte.js', von:"return q && q.z<d?q.v:null;", zu:"return q && q.z<=d?q.v:null;", test:'t128_kaderwert_nachweis.js' },
  { name:'Kaderwert: fehlender Wert wird 0', datei:'core/data/bsd_marktwerte.js', von:"if(!fehltIstNull && e.some(", zu:"if(false && e.some(", test:'t128_kaderwert_nachweis.js' },
  { name:'xG: Kennzeichnung ohne Wert zaehlt als gemessen', datei:'core/model/bsd_messung.js', von:"if(!z(h.actual) || !z(a.actual) || !(", zu:"if(!(", test:'t126_messlauf.js' },
  { name:'xG: geschaetzter Wert geht ins Aufnahmeverfahren', datei:'core/data/bsd_xg.js', von:"q[5]?q[3]:''", zu:"q[3]", test:'t129_xg_ablage.js' },
  { name:'xG: Pruefung schon bei unvollstaendiger Sammlung', datei:'core/data/bsd_xg.js', von:"return st.vollstaendig?{ name", zu:"return true?{ name", test:'t129_xg_ablage.js' },
  { name:'Tageslauf: Name der dauerhaften Sicherung wird leer', datei:'.github/workflows/core-daten.yml', von:"ablage/${m}${{ github.run_id }}", zu:"ablage/$m${{ github.run_id }}", test:'t129_xg_ablage.js' },
  { name:'Tageslauf: gescheiterte Sicherung bleibt unbemerkt', datei:'.github/workflows/core-daten.yml', von:"steps.bsd_ablage.outcome == 'failure' || ", zu:"", test:'t129_xg_ablage.js' },
  { name:'Ablage entfernt alte Sicherung ohne Rueckvergleich', datei:'core/data/ablage.js', von:"if(!(await laden(a)).equals(datei)) throw", zu:"if(false) throw", test:'t129_xg_ablage.js' },
  { name:'Tresor-Paket mit nur einem Schluessel', datei:'core/data/tresor.js', von:"if(zweiPflicht && k.length<2)", zu:"if(false)", test:'t127_tresor.js' },
  { name:'Tresor prueft Unversehrtheit nicht und schreibt halb', datei:'core/data/tresor.js', von:"var o=l.map(function(f){ var n=path.basename(f).slice(0,-ENDE.length); return [n, oeffnen(fs.readFileSync(f),k,n)]; });", zu:"var o=l.map(function(f){ var n=path.basename(f).slice(0,-ENDE.length); try{ return [n, oeffnen(fs.readFileSync(f),k,n)]; }catch(e){ return [n, Buffer.from('')]; } });", test:'t127_tresor.js' }
];
var gesichert={};
function zurueck(){ Object.keys(gesichert).forEach(function(f){ fs.writeFileSync(f, gesichert[f]); }); gesichert={}; }
process.on('exit', zurueck); process.on('SIGINT', function(){ zurueck(); process.exit(2); }); process.on('SIGTERM', function(){ zurueck(); process.exit(2); });
function laeuft(test){ try{ cp.execFileSync(process.execPath, [path.join(__dirname,test)], { cwd:R, stdio:'pipe', timeout:600000 }); return true; }catch(e){ return false; } }
u.block('Ausgangslage: alle beteiligten Tests sind ohne Mutation gruen');
var tests={}; MUT.forEach(function(m){ tests[m.test]=1; });
Object.keys(tests).forEach(function(t){ u.pruef(t+' gruen', laeuft(t)); });
u.block('Mutationen: jeder eingebaute Fehler muss einen Test rot machen');
MUT.forEach(function(m){
  var f=path.join(R,m.datei), alt=fs.readFileSync(f,'utf8');
  if(alt.indexOf(m.von)<0){ u.pruef(m.name+' (Stelle im Code nicht gefunden - Mutation passt nicht mehr)', false); return; }
  gesichert[f]=alt; fs.writeFileSync(f, alt.replace(m.von, m.zu));
  var gruen=laeuft(m.test);
  fs.writeFileSync(f, alt); delete gesichert[f];
  u.pruef(m.name+' -> '+m.test+' schlaegt an', !gruen);
});
process.exit(u.bilanz()?1:0);
