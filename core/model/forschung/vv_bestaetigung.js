/* ===================================================================================
   ONDO CORE - Verfahrensvergleich, Schritt 4: Bestaetigung an Zyklen, die noch nie zur Bewertung von Verfahren benutzt wurden (20.12.2026).
   Der Verfahrensvergleich (vv_lauf.js) hat die Verfahren an den Zyklen 2017..2025 entworfen und verglichen. Dort gefundene Vorspruenge
   sind deshalb nur Hinweise. Die Zyklen 2012..2016 (getippte Spiele 01.07.2012 bis 30.06.2017) hat bisher keine Bewertung benutzt.
   Ablauf, fest in dieser Reihenfolge:
     1. --anmelden   VOR jeder Rechnung von F oder neu auf diesen Zyklen: Plan, Fingerabdruck der zu tippenden Spiele und Code-Stand der
                     Verfahren festhalten, Versuch im Pruefbuch eintragen (Art 'verfahren', ein Test). Danach lokal committen.
     2. Lernverlauf 2012..2016 ohne Hypothesen in einer Kopie rechnen (liefert die Merkmalswahl des heutigen Cores je Zyklus = "neu").
     3. vv_lauf.js --daten <Ordner> --zyklen 2012,..,2016 --nur A,E,F --lernverlauf <Datei aus 2.>
     4. --auswerten  prueft, dass Daten und Code unveraendert sind, und traegt das Ergebnis ein. Die Huerde ist die angemeldete.
   Ein bestandener Versuch ist ein Beleg, keine Uebernahme. Ein Wechsel des Verfahrens im Tageslauf braucht Ondos Freigabe.
   Aufruf: node core/model/forschung/vv_bestaetigung.js --daten <Ordner> --anmelden [--schreiben]
           node core/model/forschung/vv_bestaetigung.js --daten <Ordner> --auswerten <vv_ergebnis_AEF.json> [--schreiben]
   =================================================================================== */
var fs=require('fs'), path=require('path'), crypto=require('crypto'), M=path.join(__dirname,'..');
var PB=require(M+'/pruefbuch.js');
var PLAN={
  frage:'Tippt das Verfahren F (Mittel der Wahrscheinlichkeiten aus A = lineares Modell mit allen bekannten Gruppen und E = Gradient Boosting auf den Logits von A) mit kleinerem Log-Loss 1X2 als der heutige Core (neu = Merkmalswahl je Zyklus wie im Lernverlauf)?',
  zyklen:['2012-07-01','2013-07-01','2014-07-01','2015-07-01','2016-07-01'],
  getippt:'je Zyklus die zwoelf Monate ab dem Stichtag (01.07.2012 bis 30.06.2017), gelernt nur mit Spielen vor dem Stichtag',
  test:'einseitig, gepaart ueber alle getippten Spiele, Standardfehler nach Liga und Spieltag (lagen.vergleich); bestanden, wenn z >= Huerde und Vorsprung > 0',
  hauptvergleiche:1,
  nebenwerte:'A und E gegen neu, F gegen kal, Werte je Zyklus: nur Bericht, keine Entscheidung',
  einstellungen:'unveraendert wie im Verfahrensvergleich 2017..2025 (baeume.EINST, lagen_lauf.TRAINING); keine Anpassung nach diesem Lauf',
  folge:'bestanden: Empfehlung an Ondo, F als Herausforderer vorausschauend mitzufuehren; nicht bestanden: F bleibt unbelegt. In keinem Fall eine eigenstaendige Uebernahme.',
  ehrlich:'Diese Zyklen sind nicht unberuehrt im strengen Sinn: ihre Spiele gingen als Lerndaten in das heutige Grundmodell ein. Sie wurden aber nie benutzt, um Verfahren zu bewerten oder zu entwerfen.'
};
var MV_DATEIEN=['baeume.js','lagen.js','lagen_lauf.js','forschung/vv_lauf.js'];
function jahrPlus(d,n){ return (Number(d.slice(0,4))+n)+d.slice(4); }
function codestand(){ var h=crypto.createHash('sha256'); MV_DATEIEN.forEach(function(f){ h.update(f+'\n'); h.update(fs.readFileSync(path.join(M,f))); }); return h.digest('hex').slice(0,12); }
function mv(){ return 'verfahren-F-v1:'+codestand(); }
/* Fingerabdruck der getippten Spiele: Datum, Liga, Teams, Ergebnis, in Zyklus-Reihenfolge (keine Vorhersage, kein Verlust) */
function fingerabdruck(ordner){
  var meta=JSON.parse(fs.readFileSync(path.join(ordner,'meta.json'),'utf8')), h=2166136261, n=0, letzte='', je={};
  function fnv(s){ for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } }
  PLAN.zyklen.forEach(function(S){
    var c=meta.zyklen.filter(function(z){ return z.stichtag===S; })[0]; if(!c) throw new Error('Zyklus '+S+' fehlt im Datenordner');
    var zm=JSON.parse(fs.readFileSync(path.join(ordner,'zeilen_'+c.kandidat+'.json'),'utf8')), ende=jahrPlus(S,1), k=0;
    zm.forEach(function(m){ if(m[0]>=S && m[0]<ende){ fnv(m.join('|')+';'); n++; k++; if(m[0]>letzte) letzte=m[0]; } });
    je[S]={ grundmodell:c.kandidat, spiele:k };
  });
  return { n:n, letzte:letzte, summe:('0000000'+h.toString(16)).slice(-8), je:je };
}
function phi(z){ var t=1/(1+0.2316419*Math.abs(z)), d=0.3989423*Math.exp(-z*z/2), p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return z>0?1-p:p; }
/* Macht vorab: Effekt und Standardfehler aus dem Entwurf 2017..2025, auf die Spielzahl hier umgerechnet (Wurzelgesetz) */
function macht(entwurf, n, huerde){
  if(!entwurf || !entwurf.gesamt || !entwurf.gesamt.F) return null;
  var g=entwurf.gesamt.F.gegenNeu, se=g.standardfehler*Math.sqrt(entwurf.gesamt.spiele/n), zErw=g.vorsprung/se;
  return { effektEntwurf:g.vorsprung, standardfehlerErwartet:Math.round(se*1e6)/1e6, zErwartet:Math.round(zErw*100)/100, macht:Math.round(phi(zErw-huerde)*1000)/1000,
           hinweis:'Der Effekt im Entwurf ist eher zu gross geschaetzt (Auswahl des Besten); die wahre Macht ist eher kleiner.' };
}
function anmelden(buch, ordner, am, entwurf){
  var fp=fingerabdruck(ordner), a=PB.anmelden(buch, 'verfahren', fp, mv(), PLAN.hauptvergleiche);
  if(a.wiederholung) return { buch:buch, anm:a, fp:fp, schon:true };
  var plan=Object.assign({}, PLAN, { codestand:codestand(), dateien:MV_DATEIEN, spieleJeZyklus:fp.je, huerde:a.huerde, alphaJeTest:a.alphaJeTest, macht:macht(entwurf, fp.n, a.huerde) });
  PB.eintragen(buch, a, 'verfahren', fp, mv(), am, { studie:'verfahren-bestaetigung', status:'angemeldet', plan:plan, testsTatsaechlich:PLAN.hauptvergleiche });
  return { buch:buch, anm:a, fp:fp, plan:plan };
}
function auswerten(buch, ordner, erg, am){
  var fp=fingerabdruck(ordner), a=PB.anmelden(buch, 'verfahren', fp, mv(), PLAN.hauptvergleiche);
  if(!a.wiederholung) throw new Error('SPERRE: kein angemeldeter Versuch zu diesen Daten und diesem Code-Stand ('+a.kennung+'). Erst anmelden, dann rechnen.');
  var v=a.versuch;
  if(v.ergebnis.status!=='angemeldet') return { buch:buch, versuch:v, schon:true };
  var ges=erg.gesamt; if(!ges || !ges.F) throw new Error('Ergebnis ohne F');
  if(ges.spiele!==fp.n) throw new Error('Spielzahl im Ergebnis ('+ges.spiele+') passt nicht zum Fingerabdruck ('+fp.n+')');
  var zy=erg.zyklen.map(function(z){ return z.stichtag; }).sort();
  if(JSON.stringify(zy)!==JSON.stringify(PLAN.zyklen)) throw new Error('Zyklen im Ergebnis passen nicht zum Plan: '+zy.join(','));
  var g=ges.F.gegenNeu, bestanden=g.z>=v.huerde && g.vorsprung>0;
  var kontrolle=erg.zyklen.map(function(z){ return { stichtag:z.stichtag, lernverlauf:z.kontrolleNeu.lernverlauf, hier:z.kontrolleNeu.hier }; });
  v.ergebnis.status='ausgewertet'; v.ergebnis.ausgewertetAm=am;
  v.ergebnis.haupt={ vorsprung:g.vorsprung, standardfehler:g.standardfehler, z:g.z, huerde:v.huerde, bestanden:bestanden, spiele:ges.spiele };
  v.ergebnis.neben={ A:ges.A&&ges.A.gegenNeu, E:ges.E&&ges.E.gegenNeu, FgegenKal:ges.F.gegenKal, neuGegenKal:ges.neuGegenKal,
                     verlust:{ kal:ges.verlustKal, neu:ges.verlustNeu, A:ges.A&&ges.A.verlust, E:ges.E&&ges.E.verlust, F:ges.F.verlust },
                     jeZyklus:erg.zyklen.map(function(z){ return { stichtag:z.stichtag, n:z.zukunft, kal:z.verlust.kal, neu:z.verlust.neu, A:z.verlust.A, E:z.verlust.E, F:z.verlust.F }; }) };
  v.ergebnis.kontrolleNeu=kontrolle;
  v.ergebnis.angenommen=bestanden?['F']:[];
  return { buch:buch, versuch:v };
}
module.exports={ PLAN:PLAN, codestand:codestand, mv:mv, fingerabdruck:fingerabdruck, macht:macht, anmelden:anmelden, auswerten:auswerten };

if(require.main===module){
  var arg=function(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }, hat=function(n){ return process.argv.indexOf(n)>=0; };
  var ordner=arg('--daten'), buch=PB.laden(), am=arg('--am','2026-12-20'), r;
  if(!ordner) throw new Error('--daten fehlt');
  if(hat('--anmelden')){
    var ef=path.join(ordner,'..','vv','vv_ergebnis.json'), entwurf=fs.existsSync(ef)?JSON.parse(fs.readFileSync(ef,'utf8')):null;
    r=anmelden(buch, ordner, am, entwurf);
    console.log(r.schon?'Schon angemeldet: Versuch '+r.anm.versuch.nr:'Angemeldet: Versuch '+r.anm.nr+', Huerde z '+r.anm.huerde+', Spiele '+r.fp.n+', Kennung '+r.anm.kennung);
    if(r.plan) console.log(JSON.stringify(r.plan,null,1));
  } else if(arg('--auswerten')){
    r=auswerten(buch, ordner, JSON.parse(fs.readFileSync(arg('--auswerten'),'utf8')), am);
    console.log(JSON.stringify(r.versuch.ergebnis.haupt||r.versuch.ergebnis,null,1));
  } else throw new Error('--anmelden oder --auswerten');
  if(hat('--schreiben')){ PB.speichern(r.buch); console.log('Pruefbuch gespeichert ('+PB.datei()+')'); } else console.log('(nur Probe, nichts gespeichert; --schreiben speichert)');
}
