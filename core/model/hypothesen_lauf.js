/* ===================================================================================
   ONDO CORE - Lauf "Hypothesen aus eigenen Fehlern" (Punkt 9). Liest luecken.json (Fehleranalyse), bildet aus jeder gemeldeten Auffaelligkeit eine Hypothese (keine Vorauswahl),
   prueft sie ueber drei Zeitfenster gegen die Wahl des Champions und traegt jedes Ergebnis ins Experimentregister ein.
   Aufruf: node core/model/hypothesen_lauf.js [--nur-pruefen]
   Kein Netz, keine Uhr (Datum = Datenstand).
   =================================================================================== */
var fs=require('fs'), path=require('path');
var LL=require('./lagen_lauf.js'), LA=require('./lagen.js'), FA=require('./fehleranalyse.js'), HY=require('./hypothesen.js'), EX=require('./experimente.js'), AL=require('./aufnahme_lauf.js');

function lauf(ctx, luecken, register, heute, opt){
  opt=opt||LL.TRAINING;
  if(!opt.cache) opt=Object.assign({}, opt, { cache:require('./modellcache.js').neu(null), modellstand:LL.MODELLSTAND });   /* Grundmodell je Fenster nur einmal trainieren, nicht je Hypothese */
  var geprueft=HY.bisherGeprueft(register), ideen=LL.anzahlIdeen(__dirname);
  var pool=ctx.zeilen.filter(function(z){ return (z.r.rolle==='lernen'||z.r.rolle==='pruefen') && !z.r.zusatz && z.r.datum<ctx.stichtag; }).concat(ctx.freiNeu||[]), ende=ctx.ende||ctx.stichtag;   /* Auftrag 2: plus freigegebene neue Spiele (ganze Bloecke) */
  var PB=require('./pruefbuch.js'), fp=PB.fingerabdruck(pool, LA.namenVon((ctx.basis||[]).filter(function(g){ return (ctx.merkmale||LA.MERKMALE)[g]; }), ctx.merkmale||LA.MERKMALE)), kennung={ daten:fp.n+'-'+fp.summe, modellversion:LL.modellversion() };
  /* bekannt ist eine Hypothese, die auf demselben Bestand schon geprueft wurde - auch mit dem Fingerabdruck vor dem 18.12. (nur Spiel-IDs) */
  var hA=2166136261; pool.forEach(function(z){ var t=String(z.r.id); for(var i=0;i<t.length;i++){ hA^=t.charCodeAt(i); hA=Math.imul(hA,16777619)>>>0; } });
  var datenAlt=pool.length+'-'+('0000000'+hA.toString(16)).slice(-8);
  var neue=HY.bilden(luecken, register, { daten:kennung.daten, datenAlt:datenAlt });
  var buch=ctx.buch||PB.leer();
  var dims=FA.dimsBauen(pool.filter(function(z){ return z.r.rolle==='pruefen'; }).map(function(z){ return { z:z }; }), 5);
  var ergebnisse=[], pruefbar=[];
  /* 1. Pruefbarkeit (nur Zaehlungen, kein Ergebnis): erst danach steht die Zahl der Tests fest */
  neue.forEach(function(h){
    var mit=HY.markieren(pool, h, dims);
    if(!mit){ ergebnisse.push({ h:h, grund:'Schnitt nicht nachbildbar' }); return; }
    var folgen=LL.folgenBauen(mit, ende), M=Object.assign({}, ctx.merkmale||LA.MERKMALE); M[h.name]=[h.name];
    if(folgen.length<2){ ergebnisse.push({ h:h, grund:'zu wenige Zeitfenster' }); return; }
    var ue=HY.uebertragbar(folgen, h.name);
    if(!ue.ok){ ergebnisse.push({ h:h, grund:'nicht pruefbar: Lage in nur '+ue.fensterMitFaellen+' von '+ue.je.length+' Fenstern vertreten', eintrag:HY.eintragNichtPruefbar(h, ue, heute, ctx.basis, kennung) }); return; }
    pruefbar.push({ h:h, folgen:folgen, M:M });
  });
  /* 2. Pruefbuch: ein Versuch fuer alle pruefbaren Hypothesen dieses Laufs (Stand = Daten + Modellversion + welche Hypothesen) */
  var anm=null;
  if(pruefbar.length){
    var fpH={ n:fp.n, letzte:fp.letzte, summe:fp.summe+'-'+hash(pruefbar.map(function(p){ return p.h.id; }).join(';')) };
    anm=PB.anmelden(buch, 'hypothesen', fpH, kennung.modellversion, pruefbar.length);
    if(anm.wiederholung){ pruefbar.forEach(function(p){ ergebnisse.push({ h:p.h, grund:'Wiederholung von Pruefbuch-Versuch '+anm.versuch.nr+' (gleicher Stand), keine neue Entscheidung' }); }); pruefbar=[]; }
  }
  var nTests=0;   /* gezaehlt, nicht geplant: eingetragen wird erst nach den Tests */
  pruefbar.forEach(function(p){
    nTests++; var r=LL.pruefeKandidat(p.folgen, ctx.basis, p.h.name, Object.assign({ merkmale:p.M }, opt), anm.huerde);
    ergebnisse.push({ h:p.h, r:r, eintrag:Object.assign(HY.eintrag(p.h, r, r.huerde, heute, ctx.basis, kennung), { pruefbuchVersuch:anm.nr }) });
  });
  if(anm && anm.neu) PB.eintragen(buch, anm, 'hypothesen', fpH, kennung.modellversion, heute, { hypothesen:pruefbar.map(function(p){ return p.h.id; }), bestanden:ergebnisse.filter(function(e){ return e.r && e.r.besteHuerde; }).map(function(e){ return e.h.id; }), testsTatsaechlich:nTests });
  return { unbekanntAb:ende, freigegebeneSpiele:(ctx.freiNeu||[]).length, dims:dims, buch:buch, pruefbuchVersuch:anm&&anm.neu?anm.nr:null, ergebnisse:ergebnisse, eintraege:ergebnisse.filter(function(e){ return e.eintrag; }).map(function(e){ return e.eintrag; }), vorher:geprueft, ideen:ideen };
}
function hash(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
module.exports={ lauf:lauf };

if(require.main===module){
  var hier=__dirname, g=path.join(hier,'generated'), lies=function(f){ return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; };
  var ctx=AL.kontextLaden(), luecken=lies(path.join(g,'luecken.json')), register=lies(path.join(g,'experimente.json')), heute=new Date().toISOString().slice(0,10);
  if(!luecken){ console.log('Keine luecken.json - keine Hypothesen.'); process.exit(0); }
  var PBx=require('./pruefbuch.js'); ctx.buch=PBx.laden()||PBx.leer();
  var t0=Date.now(), e=lauf(ctx, luecken, register, heute, LL.trainingMitCache());
  if(process.argv.indexOf('--nur-pruefen')<0) PBx.speichern(ctx.buch);
  var reg=EX.ergaenzen(register, e.eintraege, heute);
  if(process.argv.indexOf('--nur-pruefen')<0) fs.writeFileSync(path.join(g,'experimente.json'), JSON.stringify(reg.register,null,1)+'\n');
  var out={ schema:1, stand:heute, hinweis:'Hypothesen aus den eigenen Fehlern (Fehleranalyse), nicht unter den festen Ideen. Jeder Lauf mit neuem Stand ist ein Versuch im Pruefbuch. Bestehen heisst: Kandidat fuer Champion/Challenger, keine Uebernahme.',
    feste_ideen:e.ideen, bisherGeprueft:e.vorher+e.ergebnisse.filter(function(x){ return x.r; }).length, neu:e.ergebnisse.map(function(x){ return x.r?{ hypothese:x.h.id, text:x.h.text, z:x.r.z, huerde:x.r.huerde, stabil:x.r.stabil, fenster:x.r.fenster, ergebnis:x.r.besteHuerde?'besteht':'abgelehnt' }:{ hypothese:x.h.id, grund:x.grund }; }) };
  if(process.argv.indexOf('--nur-pruefen')<0) fs.writeFileSync(path.join(g,'hypothesen.json'), JSON.stringify(out,null,1)+'\n');
  /* Korrektur W1: Eine Hypothese, die die Huerde ihres Pruefbuch-Versuchs in allen Zeitfenstern besteht, ist ein KANDIDAT (erkenntnisse.json,
     Liste kandidatenTageslauf), keine bestaetigte Erkenntnis: Bildung und Auswahl haben dieselben Spiele gesehen. Sie geht nicht in die Tipps. */
  if(process.argv.indexOf('--nur-pruefen')<0){ var EU=require('./erkenntnisse_uebergabe.js'), ef=path.join(g,'erkenntnisse.json'), neuE=EU.ausTageslauf(lies(ef), e, heute); if(neuE.geaendert) fs.writeFileSync(ef, JSON.stringify(neuE.datei,null,1)+'\n'); if(neuE.neu.length) console.log('  als Kandidat vermerkt (unabhaengige Bestaetigung steht aus, nicht in den Tipps): '+neuE.neu.join(', ')); }
  console.log('Hypothesen: '+e.ergebnisse.length+' neu geprueft ('+Math.round((Date.now()-t0)/1000)+' s), bisher '+out.bisherGeprueft+'.');
  out.neu.forEach(function(n){ console.log('  '+n.hypothese+': '+(n.ergebnis||n.grund)+(n.z!==undefined?' z='+n.z+' Huerde '+n.huerde+(n.stabil?'':' (nicht in jedem Fenster vorn)'):'')); });
}
