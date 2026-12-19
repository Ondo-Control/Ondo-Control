/* ===================================================================================
   ONDO CORE - Prognose je Spiel (Backlog-Punkt 94). Kostenlos, ohne Netz im Rechenteil, ohne Uhr.
   Liest die Spielplaene aus OpenFootball (CC0; die Action holt sie schon taeglich) und die aktuellen
   Staerken aus generated/modell.json. Fuer jedes noch nicht gespielte Spiel der naechsten Tage:
     Ergebnis-Tipp, Wahrscheinlichkeiten fuer Heimsieg/Remis/Gastsieg, erwartete Tore,
     haeufigste Toranzahl-Kombination, und die Position.
   Position: "keine Wette", solange keine Quote mit Quelle und Zeitstempel vorliegt. Vorteil gegen die
   Quote ist nicht belegt (Pinnacle schlaegt das alte Modell, siehe STAND).
   Der Lernstand MIT Aufstellung wird nur benutzt, wenn eine Aufstellung mit Vorab-Zeitstempel,
   Spiel-ID und 11 Startern je Mannschaft vorliegt (vorhersageGeprueft). Heute gibt es keine solche
   Quelle: der Rueckfall auf den Lernstand OHNE Aufstellung ist der Normalfall und wird je Spiel vermerkt.
   "Heute" kommt als Argument (--ab JJJJ-MM-TT), nie aus der Systemuhr.
   Aufruf: node core/model/prognose.js --of <football.json-Ordner> --ab JJJJ-MM-TT [--tage 7]
   =================================================================================== */
var fs=require('fs'), path=require('path');
var ident=require('../data/identity.js'), schema=require('../data/schema.js'), quellen=require('../data/quellen.js');
var P=require('./poisson.js'), LA=require('./lagen.js'), NLM=require('./nichtlinear.js');

function tageDazu(d,n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
function r3(x){ return Math.round(x*1000)/1000; }
function poissonP(k,l){ var f=1; for(var i=2;i<=k;i++) f*=i; return Math.pow(l,k)*Math.exp(-l)/f; }
function haeufigstes(lh,la){ var b={ p:-1, h:0, a:0 }; for(var h=0;h<=6;h++) for(var a=0;a<=6;a++){ var p=poissonP(h,lh)*poissonP(a,la); if(p>b.p) b={ p:p, h:h, a:a }; } return b.h+':'+b.a; }

/* Nachweis im Tipp: dieselbe Vorhersage ohne den Beitrag jeder uebernommenen Erkenntnis (Lage: Merkmal 0; Quelle: Spalten der Gruppe auf ihren Mittelwert,
   das heisst Beitrag null). Gibt je Erkenntnis die Verschiebung der Wahrscheinlichkeiten zurueck (groesste absolute Aenderung). */
function erkenntnisImTipp(q, lsMit, lsOhne, x, pa, pm){
  var ls=/Rueckfall/.test(q.quelle||'')?lsOhne:lsMit, m=ls===lsOhne?pa:pm; if(!m || !(m.uebernahmeNachweis||[]).length) return null;
  return m.uebernahmeNachweis.map(function(n){
    var x2=Object.assign({}, x), istQ=n.art==='quelle', aktiv=true;
    if(istQ){ (ls.namen||[]).forEach(function(nm){ if(m.quellenAusErkenntnissen && LA.namenVon(m.quellenAusErkenntnissen).indexOf(nm)>=0 && n.erkenntnis==='quelle:'+gruppeVon(nm, m.quellenAusErkenntnissen)) x2[nm]=ls.standardisierung&&ls.standardisierung.mittel&&typeof ls.standardisierung.mittel[nm]==='number'?ls.standardisierung.mittel[nm]:0; }); }
    else { var de=(m.erkenntnisse||[]).filter(function(e){ return e.id===n.erkenntnis; })[0]; if(de){ aktiv=!!x[de.name]; x2[de.name]=0; } }
    var p2=LA.vorhersage(ls, x2), d=0; for(var k=0;k<3;k++) d=Math.max(d, Math.abs(q.p[k]-p2[k]));
    return { erkenntnis:n.erkenntnis, lageTrifft:aktiv, verschiebung:Math.round(d*1e6)/1e6 };
  });
}
function gruppeVon(nm, gruppen){ for(var i=0;i<gruppen.length;i++) if(LA.namenVon([gruppen[i]]).indexOf(nm)>=0) return gruppen[i]; return null; }
/* opt: { ofWurzel, ab, tage, aliases, modell, lagen } -> { ...Datei } */
function prognose(opt){
  var aufloesen=ident.aliasIndex(opt.aliases), tage=opt.tage||7, bis=tageDazu(opt.ab, tage), spiele=[], ohne=0;
  var mit=opt.lagen && (opt.lagen.mengen||[]).filter(function(m){ return m.menge==='mitAufstellung'; })[0];
  var lsMit=mit&&mit.lernstand&&mit.gewaehlt.length?mit.lernstand:{ namen:LA.namenVon(['aufst']), standardisierung:{ mittel:{}, streuung:{} }, gewichte:[[0,0,0],[0,0,0],[0,0,0]] };
  /* Korrektur 18.12.2026: Gibt es ein Produktionsmodell 'mitAufstellung' (taeglich trainiert, mit den uebernommenen Erkenntnissen), wird DIESES benutzt */
  var pm=opt.produktion && (opt.produktion.mengen||[]).filter(function(m){ return m.menge==='mitAufstellung' && m.namen && m.gewichte && m.gruppen && m.gruppen.length; })[0];
  if(pm) lsMit={ namen:pm.namen, standardisierung:pm.standardisierung, gewichte:pm.gewichte };
  var lsOhne=LA.startLernstand(), lagenStand='L0 (keine Gruppe)';
  /* Produktionspfad: taeglich neu trainierte Gewichte der Menge 'alle' (Kalibrierung); ohne Datei bleibt L0 */
  var pa=opt.produktion && (opt.produktion.mengen||[]).filter(function(m){ return m.menge==='alle' && m.namen && m.gewichte; })[0];
  var nlProd=pa&&pa.nichtlinear?pa.nichtlinear:null;
  if(pa){ lsOhne={ namen:pa.namen, standardisierung:pa.standardisierung, gewichte:pa.gewichte }; lagenStand='Produktion alle '+pa.pruefsumme+' ('+pa.trainingsspiele+' Spiele bis '+pa.bis+')'+(pa.merkmalsgewinn?', Merkmalsgewinn':', kein Merkmalsgewinn')+(pa.erkenntnisse&&pa.erkenntnisse.length?', '+pa.erkenntnisse.length+' gespeicherte Erkenntnis(se)':''); }
  /* 1. Kandidaten sammeln (Spielplan ohne Ergebnis im Fenster) */
  var kand=[];
  schema.LIGEN.forEach(function(l){
    var s=quellen.openfootballSaisons(opt.ofWurzel, l.id); if(!s.length) return;
    var saison=s[s.length-1];
    quellen.openfootballLesen(opt.ofWurzel, l.id, saison).forEach(function(r){
      if(r.hatErgebnis || r.datum<opt.ab || r.datum>bis) return;
      var hk=aufloesen(l.land, r.heim).schluessel, gk=aufloesen(l.land, r.gast).schluessel;
      kand.push({ l:l, r:r, saison:saison, hk:hk, gk:gk, v:P.vorhersage(opt.modell, l.id, hk, gk) });
    });
  });
  /* 2. Merkmale fuer kommende Spiele (Stand aller bisher gespielten Spiele, nichts eingebucht) */
  var zk=opt.bestand?LA.zeilenKommend(opt.bestand, opt.modell.parameter, kand.map(function(c){ return { liga:c.l.id, saison:c.saison, datum:c.r.datum, heimKey:c.hk, gastKey:c.gk }; })):null;
  var nlEingesetzt=!!(nlProd && zk);
  if(pa && nlProd) lagenStand=lagenStand.replace(/, nichtlineares Netz .*$/,'')+', nichtlineares Netz '+nlProd.pruefsumme+(nlEingesetzt?' eingesetzt':' vorhanden, aber NICHT eingesetzt (kein Bestand uebergeben)');
  kand.forEach(function(c,i){
    var l=c.l, r=c.r, hk=c.hk, gk=c.gk, v=c.v;
    var eintrag={ liga:l.id, ligaName:l.name, datum:r.datum, heim:r.heim, gast:r.gast, schluessel:{ heim:hk, gast:gk } };
    if(!v.ok){ eintrag.prognose=null; eintrag.grund=v.grund; eintrag.position={ empfehlung:'keine Wette', grund:'keine Prognose moeglich' }; ohne++; spiele.push(eintrag); return; }
    var x=zk&&zk[i]?zk[i].x:LA.GRUNDVORHERSAGE.merkmale(v.p);
    var erkDefs=(pa&&pa.erkenntnisse||[]).concat((pm&&pm.erkenntnisse||[]).filter(function(d){ return !(pa&&pa.erkenntnisse||[]).some(function(e){ return e.id===d.id; }); }));
    if(erkDefs.length){ x=Object.assign({}, x); var ERKx=require('./erkenntnisse.js'); erkDefs.forEach(function(d){ x[d.name]=ERKx.indikator(d, { x:x, r:{ datum:r.datum, liga:l.id, saison:c.saison } }); }); }   /* uebernommene Lage-Erkenntnisse anwenden */
    /* Pruefbefund 19.12.2026: das Aufstellungsmodell bekommt die Aufstellung, wenn eine vorab erfasste vorliegt (opt.aufstellungVorab, Schluessel
       datum|heim|gast: { erfasstUtc, anstossUtc, spielId, starterHeim, starterGast, werte:[dLnStart, dLnBest, dFehlt] }). Ob sie gilt, entscheidet
       vorhersageGeprueft (Zeitstempel vor Anstoss, gleiches Spiel, 11 Starter je Seite); sonst Rueckfall mit Grund. */
    var sid=r.datum+'|'+hk+'|'+gk, av=opt.aufstellungVorab&&opt.aufstellungVorab[sid], xA=x;
    if(av && Array.isArray(av.werte) && av.werte.length===LA.MERKMALE.aufst.length){ xA=Object.assign({}, x); LA.MERKMALE.aufst.forEach(function(n,j){ xA[n]=av.werte[j]; }); }
    var q=LA.vorhersageMitFallback(lsMit, lsOhne, xA, { aufstellungVorab:av||null, spielId:sid });
    eintrag.aufstellung=/Rueckfall/.test(q.quelle)?{ verwendet:false, grund:q.grundRueckfall||'keine Aufstellung vorhanden' }:{ verwendet:true, erfasstUtc:av.erfasstUtc };
    if(!/Rueckfall/.test(q.quelle)) x=xA;
    var erkImTipp=erkenntnisImTipp(q, lsMit, lsOhne, x, pa, pm);
    if(erkImTipp) eintrag.erkenntnisseImTipp=erkImTipp;
    if(nlEingesetzt && /Rueckfall/.test(q.quelle)) q={ p:NLM.vorhersageNetz(nlProd, x), quelle:q.quelle+' (nichtlineares Netz)' };
    /* Pruefbefund 19.12.2026: aufgenommene Daten ersetzen die Rechnung nur, wenn (a) die Quelle unabhaengig bestaetigt ist (aufnahme.js) und
       (b) ihr Modell ALLE Merkmale des eben benutzten Modells enthaelt (auch die uebernommenen Erkenntnisse). Sonst wuerde ein Modell ohne
       diese Erkenntnisse sie stillschweigend ueberschreiben; dann bleibt die Rechnung, und der Grund steht im Tipp. */
    var benutzt=(/Rueckfall/.test(q.quelle)?lsOhne:lsMit).namen||[];
    var erw=opt.aufgenommen?require('./aufnahme.js').vorhersageErweitert(opt.aufgenommen, x, hk, gk, r.datum, benutzt):null;
    if(erw && erw.p){ eintrag.ohneAufgenommen={ heimsieg:r3(q.p[0]), remis:r3(q.p[1]), auswaertssieg:r3(q.p[2]) }; q={ p:erw.p, quelle:erw.quelle }; }
    else if(erw && erw.nichtBenutzt) eintrag.aufgenommenNichtBenutzt=erw.nichtBenutzt;
    var flk=opt.fehlerlogik&&opt.fehlerlogik.korrektur;
    if(flk && flk.gilt && flk.kAlle){ eintrag.ohneKorrektur={ heimsieg:r3(q.p[0]), remis:r3(q.p[1]), auswaertssieg:r3(q.p[2]) }; q={ p:require('./fehlerlogik.js').anwenden(flk.kAlle, q.p), quelle:q.quelle+' + bestaetigte Korrektur der Fehler-Logik' }; }
    var dgm=opt.fehlerlogik&&opt.fehlerlogik.durchgaenge;
    if(dgm && dgm.gilt && dgm.gilt.length && dgm.modell){ eintrag.ohneLehren={ heimsieg:r3(q.p[0]), remis:r3(q.p[1]), auswaertssieg:r3(q.p[2]) }; q={ p:require('./durchgaenge.js').anwenden(dgm.modell, x, q.p), quelle:q.quelle+' + in fremden Jahren bestaetigte Lehren ('+dgm.gilt.join(', ')+')' }; }
    var p=q.p, schwaechen=null;
    if(opt.spielLehren){   /* Lehren aus Spielen aendern die Zahl NIE (kein Pflaster); bei bestaetigter Schwaeche in dieser Lage steht ein Hinweis dabei (spielfehler.js) */
      var hw=require('./spielfehler.js').hinweise(opt.spielLehren, x); if(hw.hinweise.length) schwaechen=hw.hinweise;
    }
    var tipp=p[0]>=p[1]&&p[0]>=p[2]?'Heimsieg':(p[2]>=p[1]?'Auswaertssieg':'Remis');
    eintrag.prognose={ heimsieg:r3(p[0]), remis:r3(p[1]), auswaertssieg:r3(p[2]) };
    if(schwaechen) eintrag.schwaechen=schwaechen;
    eintrag.x=Object.keys(x).reduce(function(o,k){ if(typeof x[k]==='number'&&isFinite(x[k])) o[k]=Math.round(x[k]*1000)/1000; return o; },{});   /* die Zahlen der Lage, damit ein Fehler spaeter zugeordnet werden kann */
    eintrag.tipp=tipp; eintrag.erwarteteTore={ heim:r3(v.lh), gast:r3(v.la) }; eintrag.haeufigsteTorfolge=haeufigstes(v.lh, v.la);
    eintrag.modell={ lagenStand:lagenStand, merkmale:zk?'fuer kommende Spiele berechnet':'nur K6', quelle:q.quelle, belastbar:v.belastbar, hinweis:v.belastbar?'':v.grund };
    var SPx=require('./spiel_pruefung.js'), FLx=require('./fehlerlogik.js');
    eintrag.pruefung=SPx.pruefen({ datum:r.datum, hk:hk, gk:gk, p:p, belastbar:v.belastbar, schwaechen:schwaechen },
      { quellen:SPx.quellenFuer(r.datum, hk, gk, opt.aufgenommen&&opt.aufgenommen.modelle, opt.sammeln), gruppe:FLx.gruppeFuer(opt.fehlerlogik&&opt.fehlerlogik.karte, x), baender:SPx.baenderAus(opt.fehlerlogik) });
    eintrag.position={ empfehlung:'keine Wette', grund:'keine Quote mit Quelle und Zeitstempel; Vorteil gegen die Quote nicht belegt' };
    spiele.push(eintrag);
  });
  spiele.sort(function(a,b){ return a.datum<b.datum?-1:a.datum>b.datum?1:(a.liga+a.heim<b.liga+b.heim?-1:1); });
  return { schema:1, ab:opt.ab, bis:bis, anzahl:spiele.length, ohnePrognose:ohne,
    hinweis:'Prozentzahlen sind die Rechnung des Modells, keine Garantie. Das Modell ist auf Pruefspielen schlechter als die Pinnacle-Quote (STAND). Position: keine Wette, solange keine Quote mit Quelle und Zeitstempel und kein belegter Vorteil vorliegen.',
    spiele:spiele };
}
module.exports={ prognose:prognose, haeufigstes:haeufigstes, erkenntnisImTipp:erkenntnisImTipp };

if(require.main===module){
  var a=process.argv, wert=function(k){ var i=a.indexOf(k); return i>=0?a[i+1]:null; };
  var of=wert('--of'), ab=wert('--ab'), tage=Number(wert('--tage')||7);
  if(!of || !/^\d{4}-\d{2}-\d{2}$/.test(ab||'')){ console.error('Aufruf: node core/model/prognose.js --of <Ordner> --ab JJJJ-MM-TT [--tage 7]'); process.exit(2); }
  var hier=__dirname, lies=function(p){ return JSON.parse(fs.readFileSync(p,'utf8')); };
  var slf=path.join(hier,'generated','spiel_lehren.json'), GD=require('./gedaechtnis.js');
  var spielLehren=fs.existsSync(slf)?GD.neu(GD.dateiAdapter(fs, slf)):null;
  var af2=path.join(hier,'generated','aufgenommen.json'), aufgenommen=fs.existsSync(af2)?lies(af2):null;
  var avf=path.join(hier,'..','data','generated','aufstellung_vorab.json'), aufstellungVorab=fs.existsSync(avf)?(lies(avf).spiele||null):null;   /* heute gibt es keine Quelle, die diese Datei fuellt (Bericht) */
  var opt2=function(n){ var f=path.join(hier,'generated',n); return fs.existsSync(f)?lies(f):null; };
  /* Quellen, die der Core selbst sammelt (Name aus dem eigenen Bericht), fuer die Pruefung je Spiel */
  var bsdM=opt2('bsd_merkmale.json'), bsdS=opt2('bsd_stand.json'), wz=opt2('wiki_zuordnung.json'), sammeln=[];
  if(bsdM && bsdM.kommendKeys){ var kk={}; bsdM.kommendKeys.forEach(function(k){ kk[k]=1; }); sammeln.push({ name:String((bsdS&&bsdS.quelle)||'Bzzoiro Sports Data').split(' (')[0]+' (Aufstellung)', keys:kk }); }
  if(wz && wz.zuordnung){ var tt={}; Object.keys(wz.zuordnung).forEach(function(k){ tt[k]=1; }); sammeln.push({ name:'Wikipedia-Aufrufe', teams:tt }); }
  var e=prognose({ aufstellungVorab:aufstellungVorab, fehlerlogik:opt2('fehlerlogik.json'), sammeln:sammeln, aufgenommen:aufgenommen, spielLehren:spielLehren, ofWurzel:of, ab:ab, tage:tage, aliases:lies(path.join(hier,'..','data','aliases.json')), modell:lies(path.join(hier,'generated','modell.json')), lagen:lies(path.join(hier,'generated','lagen.json')), produktion:fs.existsSync(path.join(hier,'generated','lagen_produktion.json'))?lies(path.join(hier,'generated','lagen_produktion.json')):null,
    bestand:require('./lauf.js').bestandLaden(path.join(hier,'..','data','generated'), lies(path.join(hier,'..','data','aliases.json'))) });
  fs.writeFileSync(path.join(hier,'generated','prognose.json'), JSON.stringify(e,null,1)+'\n');
  var lu=require('./spiel_pruefung.js').luecken(e.spiele.filter(function(s){ return s.pruefung; }).map(function(s){ return s.pruefung; }));
  fs.writeFileSync(path.join(hier,'generated','spiel_luecken.json'), JSON.stringify(lu,null,1)+'\n');
  console.log('Prognose '+e.ab+' bis '+e.bis+': '+e.anzahl+' Spiele, ohne Prognose '+e.ohnePrognose);
}
