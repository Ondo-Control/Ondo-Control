/* ===================================================================================
   ONDO CORE - Kaderwert (Kw): EIN Blick auf sieben Laender, die der Core nicht kennt (28.12.2026).
   Entworfen wurde das Verfahren nur an den sieben Core-Laendern mit Marktwerten. Die Prueflaender (Tuerkei, Belgien, Schottland, Daenemark,
   Griechenland, Russland, Ukraine) wurden dafuer nicht benutzt. Ablauf, fest in dieser Reihenfolge:
     1. --probe      derselbe Rechenweg an den Core-Laendern (nur Fehlersuche, keine Entscheidung, oeffnet die Prueflaender nicht)
     2. --anmelden   Plan, Fingerabdruck der Prueflaender-Spiele (ohne Ergebnis im Bericht) und Codestand ins Pruefbuch; danach Commit
     3. --auswerten  genau einmal; gesperrt ohne Anmeldung, bei anderem Code, anderen Daten oder wenn schon ausgewertet
   Ein bestandener Versuch ist ein Beleg, keine Uebernahme: Kw laeuft nur im Vergleich mit, die Tipps des Cores aendern sich dadurch nicht.
   Aufruf: node core/model/forschung/kw_bestaetigung.js --daten <vv_daten-Ordner 2014..2025> --kern <kw_core.json> [--pruef <kw_pruef.json>] --probe|--anmelden|--auswerten [--am JJJJ-MM-TT] [--schreiben]
           (kw_core.json / kw_pruef.json aus core/data/tm_kaderwert.py)
   =================================================================================== */
var fs=require('fs'), path=require('path'), crypto=require('crypto'), M=path.join(__dirname,'..');
var PB=require(M+'/pruefbuch.js'), LA=require(M+'/lagen.js'), LL=require(M+'/lagen_lauf.js'), KW=require(M+'/kaderwert.js'), AB=require(M+'/../data/aufstellung_bauen.js'), ident=require(M+'/../data/identity.js');
var KERN={ GB1:'en', ES1:'es', IT1:'it', L1:'de', FR1:'fr', NL1:'nl', PO1:'pt' }, PRUEF={ TR1:'tr', BE1:'be', SC1:'sc', DK1:'dk', GR1:'gr', RU1:'ru', UKR1:'ua' };
var PLAN={
  frage:'Tippt Kw (Grundverfahren A plus Marktwerte: bester Kader, vorige Startelf, Gewicht des Grundverfahrens, Heimvorteil) mit kleinerem Log-Loss 1X2 als das GLEICH AUFGEBAUTE Modell ohne Marktwerte (nur Gewicht des Grundverfahrens und Heimvorteil)?',
  laender:Object.keys(PRUEF), zyklen:[2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025].map(function(j){ return j+'-07-01'; }),
  getippt:'erste Ligen der sieben Prueflaender, je Zyklus die zwoelf Monate ab dem Stichtag, alle Spiele mit Kaderwert (mindestens 5 Ligaspiele Vorgeschichte)',
  gelernt:'Grundverfahren A und beide Zusatzstufen nur mit Spielen der Core-Laender VOR dem Stichtag; aus den Prueflaendern wird kein Gewicht gelernt. Deren fruehere Ergebnisse gehen nur in laufende Staerken und Form ein, wie bei jedem Tipp.',
  test:'einseitig, gepaart ueber alle getippten Spiele, Standardfehler nach Liga und Spieltag (lagen.vergleich); bestanden, wenn z >= Huerde und Vorsprung > 0',
  hauptvergleiche:1, nebenwerte:'Kw gegen A, Werte je Land und Zyklus: nur Bericht, keine Entscheidung',
  folge:'bestanden: Beleg, dass Marktwerte die Tipps verbessern; nicht bestanden: Nutzen bleibt unbelegt. In keinem Fall eine eigenstaendige Uebernahme in die Tipps.',
  ehrlich:'(1) Vor diesem Plan hat eine Messung (merkmale.py, 28.12.2026) die Tordifferenzen aller 14 Laender fuer eine laufende Spielerstaerke und deren Lernrate gelesen; diese Spielerstaerke kommt hier nicht vor. Ein Vergleich von Verfahren wurde an den Prueflaendern nie gerechnet. (2) Die Startelf ist die des vorigen Ligaspiels, keine echte Vorhersage. (3) Den Prueflaendern fehlen Pokal, Reise, Wetter, Trainer und Nachrichten; diese Merkmale stehen dort auf 0, fuer beide Vergleichsmodelle gleich. (4) Gemessen wird gegen ein eigenes Modell, nicht gegen Buchmacher.'
};
var DATEIEN=['zusatz.js','kaderwert.js','lagen.js','lagen_lauf.js','poisson.js','forschung/kw_bestaetigung.js','../data/tm_kaderwert.py','../data/aufstellung_bauen.js'];
function codestand(){ var h=crypto.createHash('sha256'); DATEIEN.forEach(function(f){ h.update(f+'\n'); h.update(fs.readFileSync(path.join(M,f))); }); return h.digest('hex').slice(0,12); }
function mv(){ return 'kaderwert-v1:'+codestand(); }
function jahrPlus(d,n){ return (Number(d.slice(0,4))+n)+d.slice(4); }
function saison(d){ var j=Number(d.slice(0,4)); if(d.slice(5,7)<'07') j--; return j+'-'+String((j+1)%100).padStart(2,'0'); }
/* Spielliste eines Landes in der Form des Bestands (nur erste Liga) */
function liste(tm, comp, land){ return tm.filter(function(t){ return t.comp===comp; }).map(function(t){ var h=ident.teamSchluessel(t.home), g=ident.teamSchluessel(t.away);
  return { id:'kw_'+land+'_'+t.date+'_'+h+'_'+g, datum:t.date, saison:saison(t.date), liga:land+'.1', heim:t.home, gast:t.away, heimKey:land+'~'+t.homeId, gastKey:land+'~'+t.awayId, th:t.th, tg:t.tg, rolle:'lernen', kw:t.best===undefined?null:{ kw_best:t.best, kw_elf:Math.round((t.letzt-t.best)*1e4)/1e4 } }; })
  .sort(function(a,b){ return a.datum<b.datum?-1:a.datum>b.datum?1:(a.id<b.id?-1:1); }); }
function fingerabdruck(tm){ return PB.fingerabdruck([].concat.apply([], Object.keys(PRUEF).map(function(c){ return liste(tm, c, PRUEF[c]); })).filter(function(r){ return r.kw && r.datum>=PLAN.zyklen[0]; }).map(function(r){ return { r:r, y:r.th>r.tg?0:r.th===r.tg?1:2, x:r.kw }; }), KW.NAMEN); }
/* Core-Spiele aus dem vv_daten-Ordner, mit Kaderwert (gleiche Zuordnung wie aufstellung_bauen.js) */
function kernZeilen(ordner, meta, k, werte){ var inf=meta.saetze[k], b=fs.readFileSync(path.join(ordner,'X_'+k+'.bin')), X=new Float64Array(b.buffer, b.byteOffset, inf.n*inf.D), z=JSON.parse(fs.readFileSync(path.join(ordner,'zeilen_'+k+'.json'),'utf8'));
  return z.map(function(m,i){ var x={}; for(var d=0;d<inf.D;d++) x[meta.namen[d]]=X[i*inf.D+d]; return { r:{ id:i, datum:m[0], liga:m[1] }, y:m[2], x:x, kw:werte[[m[0],m[1],m[3],m[4]].join('|')]||null }; }); }
function kernWerte(tm){ var L=require(M+'/lauf.js'), G=path.join(M,'..','data'), b=L.bestandLaden(path.join(G,'generated'), JSON.parse(fs.readFileSync(path.join(G,'aliases.json'),'utf8'))), alle=[], o={};
  Object.keys(b.jeLand).forEach(function(l){ b.jeLand[l].forEach(function(r){ if(r.datum<'2026-08-01') alle.push(r); }); });
  AB.paare(alle, tm).forEach(function(q){ var t=q.tm, r=q.spiel; if(t.best===undefined || t.th!==r.th || t.tg!==r.tg) return; o[[r.datum,r.liga,r.heimKey,r.gastKey].join('|')]={ kw_best:t.best, kw_elf:Math.round((t.letzt-t.best)*1e4)/1e4 }; });
  return o; }
/* Rechnung: ziel = { comp: land }, tm = Spiele dieser Laender. Rueckgabe je Spiel die Verluste von A, ohne (Marktwerte) und Kw. */
function rechnen(ordner, tmKern, tmZiel, ziel){
  var meta=JSON.parse(fs.readFileSync(path.join(ordner,'meta.json'),'utf8')), kand=JSON.parse(fs.readFileSync(path.join(M,'kandidaten.json'),'utf8')), werte=kernWerte(tmKern), satz={}, zeilenZiel={}, out=[], gew=[];
  function par(n){ var k=kand.kandidaten.filter(function(q){ return q.name===n; })[0]; return Object.assign({}, kand.fest, { lernrate:k.lernrate, saisonBehalt:k.saisonBehalt, dc:k.dc }); }
  PLAN.zyklen.forEach(function(S){
    var c=meta.zyklen.filter(function(z){ return z.stichtag===S; })[0]; if(!c) throw new Error('Zyklus '+S+' fehlt im Datenordner'); var k=c.kandidat, E=jahrPlus(S,1);
    satz[k]=satz[k]||kernZeilen(ordner, meta, k, werte);
    zeilenZiel[k]=zeilenZiel[k]||[].concat.apply([], Object.keys(ziel).map(function(co){ return LA.zeilenFuerLand(liste(tmZiel, co, ziel[co]), par(k)); }));
    var pool=satz[k].filter(function(z){ return z.r.datum<S; }), A=LL.zweistufig(pool, meta.gruppen, Object.assign({ merkmale:meta.merkmale }, LL.TRAINING)).modell;
    var f=pool.filter(function(z){ return z.kw; }).map(function(z){ return { p:LA.vorhersage(A, z.x), x:z.kw, y:z.y }; }), mit=KW.trainieren(f), ohne=KW.trainieren(f, KW.SPEC_OHNE);
    gew.push({ stichtag:S, grundmodell:k, lernspiele:pool.length, mitKaderwert:f.length, kw:mit.gewichte.map(function(v){ return Math.round(v*1e4)/1e4; }), ohne:ohne.gewichte.map(function(v){ return Math.round(v*1e4)/1e4; }) });
    zeilenZiel[k].filter(function(z){ return z.r.datum>=S && z.r.datum<E && z.r.kw; }).forEach(function(z){
      A.namen.forEach(function(n){ if(typeof z.x[n]!=='number' || !isFinite(z.x[n])) z.x[n]=0; });
      var p=LA.vorhersage(A, z.x), v=function(q){ return -Math.log(Math.max(1e-12, q[z.y])); };
      out.push({ r:{ liga:z.r.liga, datum:z.r.datum }, S:S, A:v(p), ohne:v(KW.vorhersagen(ohne, p, z.r.kw)), kw:v(KW.vorhersagen(mit, p, z.r.kw)) });
    });
  });
  return { zeilen:out, gewichte:gew };
}
function bericht(e){
  var r5=function(x){ return Math.round(x*1e5)/1e5; }, mi=function(l,n){ return r5(l.reduce(function(s,z){ return s+z[n]; },0)/l.length); };
  function v(l,a,b){ var q=LA.vergleich(l, l.map(function(z){ return z[a]; }), l.map(function(z){ return z[b]; })); return { spiele:l.length, vorsprung:r5(q.differenz), standardfehler:r5(q.standardfehler), z:Math.round(q.differenz/q.standardfehler*100)/100 }; }
  function je(f){ var g={}; e.zeilen.forEach(function(z){ var k=f(z); (g[k]=g[k]||[]).push(z); }); return Object.keys(g).sort().map(function(k){ return Object.assign({ teil:k }, v(g[k],'ohne','kw')); }); }
  return { haupt:v(e.zeilen,'ohne','kw'), kwGegenA:v(e.zeilen,'A','kw'), ohneGegenA:v(e.zeilen,'A','ohne'), logLoss:{ A:mi(e.zeilen,'A'), ohne:mi(e.zeilen,'ohne'), kw:mi(e.zeilen,'kw') }, jeLand:je(function(z){ return z.r.liga; }), jeZyklus:je(function(z){ return z.S; }), gewichte:e.gewichte };
}
function anmelden(buch, tm, am){
  var fp=fingerabdruck(tm), a=PB.anmelden(buch, 'verfahren', fp, mv(), PLAN.hauptvergleiche); if(a.wiederholung) return { buch:buch, anm:a, fp:fp, schon:true };
  if(buch.versuche.some(function(v){ return v.ergebnis && v.ergebnis.studie==='kaderwert-bestaetigung' && v.ergebnis.status==='ausgewertet'; })) throw new Error('SPERRE: Die Prueflaender wurden schon einmal ausgewertet - kein zweiter Blick mit anderem Code oder anderen Daten.');
  PB.eintragen(buch, a, 'verfahren', fp, mv(), am, { studie:'kaderwert-bestaetigung', status:'angemeldet', plan:Object.assign({}, PLAN, { codestand:codestand(), dateien:DATEIEN, huerde:a.huerde, alphaJeTest:a.alphaJeTest }), testsTatsaechlich:PLAN.hauptvergleiche });
  return { buch:buch, anm:a, fp:fp };
}
function versuchDazu(buch, tm){
  var a=PB.anmelden(buch, 'verfahren', fingerabdruck(tm), mv(), PLAN.hauptvergleiche);
  if(!a.wiederholung) throw new Error('SPERRE: kein angemeldeter Versuch zu diesen Daten und diesem Codestand. Erst anmelden, dann rechnen.');
  if(a.versuch.ergebnis.status!=='angemeldet') throw new Error('SPERRE: Versuch '+a.versuch.nr+' ist schon ausgewertet - es gibt nur einen Blick.');
  return a.versuch;
}
function eintragen(v, b, am){ v.ergebnis.status='ausgewertet'; v.ergebnis.ausgewertetAm=am; v.ergebnis.haupt=Object.assign({ huerde:v.huerde, bestanden:b.haupt.z>=v.huerde && b.haupt.vorsprung>0 }, b.haupt);
  v.ergebnis.neben={ kwGegenA:b.kwGegenA, ohneGegenA:b.ohneGegenA, logLoss:b.logLoss, jeLand:b.jeLand, jeZyklus:b.jeZyklus, gewichte:b.gewichte }; v.ergebnis.angenommen=v.ergebnis.haupt.bestanden?['Kw']:[]; return v; }
module.exports={ PLAN:PLAN, KERN:KERN, PRUEF:PRUEF, codestand:codestand, liste:liste, fingerabdruck:fingerabdruck, rechnen:rechnen, bericht:bericht, anmelden:anmelden, versuchDazu:versuchDazu, eintragen:eintragen };

if(require.main===module){
  var arg=function(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }, hat=function(n){ return process.argv.indexOf(n)>=0; }, lies=function(f){ return JSON.parse(fs.readFileSync(f,'utf8')); };
  var am=arg('--am'), buch=PB.laden(), r;
  if(hat('--probe')){ var tk=lies(arg('--kern')); console.log(JSON.stringify(bericht(rechnen(arg('--daten'), tk, tk, KERN)),null,1)); process.exit(0); }
  if(!am) throw new Error('--am fehlt'); var tp=lies(arg('--pruef'));
  if(hat('--anmelden')){ r=anmelden(buch, tp, am); console.log(r.schon?'Schon angemeldet: Versuch '+r.anm.versuch.nr:'Angemeldet: Versuch '+r.anm.nr+', Huerde z '+r.anm.huerde+', Spiele '+r.fp.n+', letztes '+r.fp.letzte+', Kennung '+r.anm.kennung); }
  else if(hat('--auswerten')){ var v=versuchDazu(buch, tp); eintragen(v, bericht(rechnen(arg('--daten'), lies(arg('--kern')), tp, PRUEF)), am); console.log(JSON.stringify(v.ergebnis,null,1)); }
  else throw new Error('--probe, --anmelden oder --auswerten');
  if(hat('--schreiben')){ PB.speichern(buch); console.log('Pruefbuch gespeichert'); } else console.log('(nichts gespeichert; --schreiben speichert)');
}
