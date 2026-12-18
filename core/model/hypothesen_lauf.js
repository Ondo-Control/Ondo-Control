/* ===================================================================================
   ONDO CORE - Lauf "Hypothesen aus eigenen Fehlern" (Punkt 9). Liest luecken.json (Fehleranalyse), bildet neue Hypothesen mit realistischer Chance (Macht >= 10 %),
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
  var pool=ctx.zeilen.filter(function(z){ return (z.r.rolle==='lernen'||z.r.rolle==='pruefen') && !z.r.zusatz && z.r.datum<ctx.stichtag; });
  var fp=require('./budget.js').fingerabdruck(pool), kennung={ daten:fp.n+'-'+fp.summe, modellversion:LL.modellversion() };
  /* Hypothesen mit realistischer Chance (Macht >= 10 % an der Huerde der naechsten Pruefung), ohne feste Hoechstzahl */
  var neue=HY.bilden(luecken, register, { huerde:LL.zFuer(0.05/(ideen+geprueft+1)), daten:kennung.daten, max:opt&&opt.maxJeLauf });
  var dims=FA.dimsBauen(pool.filter(function(z){ return z.r.rolle==='pruefen'; }).map(function(z){ return { z:z }; }), 5);
  var ergebnisse=[];
  var geprueftJetzt=0;
  neue.forEach(function(h){
    var mit=HY.markieren(pool, h, dims);
    if(!mit){ ergebnisse.push({ h:h, grund:'Schnitt nicht nachbildbar' }); return; }
    var folgen=LL.folgenBauen(mit, ctx.stichtag), M=Object.assign({}, ctx.merkmale||LA.MERKMALE); M[h.name]=[h.name];
    if(folgen.length<2){ ergebnisse.push({ h:h, grund:'zu wenige Zeitfenster' }); return; }
    var ue=HY.uebertragbar(folgen, h.name);
    if(!ue.ok){ ergebnisse.push({ h:h, grund:'nicht pruefbar: Lage in nur '+ue.fensterMitFaellen+' von '+ue.je.length+' Fenstern vertreten', eintrag:HY.eintragNichtPruefbar(h, ue, heute, ctx.basis, kennung) }); return; }
    var huerde=LL.zFuer(0.05/(ideen+geprueft+geprueftJetzt+1)); geprueftJetzt++;
    var r=LL.pruefeKandidat(folgen, ctx.basis, h.name, Object.assign({ merkmale:M }, opt), Math.round(huerde*100)/100);
    ergebnisse.push({ h:h, r:r, eintrag:HY.eintrag(h, r, r.huerde, heute, ctx.basis, kennung) });
  });
  return { ergebnisse:ergebnisse, eintraege:ergebnisse.filter(function(e){ return e.eintrag; }).map(function(e){ return e.eintrag; }), vorher:geprueft, ideen:ideen };
}
module.exports={ lauf:lauf };

if(require.main===module){
  var hier=__dirname, g=path.join(hier,'generated'), lies=function(f){ return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; };
  var ctx=AL.kontextLaden(), luecken=lies(path.join(g,'luecken.json')), register=lies(path.join(g,'experimente.json')), heute=new Date().toISOString().slice(0,10);
  if(!luecken){ console.log('Keine luecken.json - keine Hypothesen.'); process.exit(0); }
  var t0=Date.now(), e=lauf(ctx, luecken, register, heute);
  var reg=EX.ergaenzen(register, e.eintraege, heute);
  if(process.argv.indexOf('--nur-pruefen')<0) fs.writeFileSync(path.join(g,'experimente.json'), JSON.stringify(reg.register,null,1)+'\n');
  var out={ schema:1, stand:heute, hinweis:'Hypothesen aus den eigenen Fehlern (Fehleranalyse), nicht unter den festen Ideen. Jede zaehlt in der Huerde mit. Bestehen heisst: Kandidat fuer Champion/Challenger, keine Uebernahme.',
    feste_ideen:e.ideen, bisherGeprueft:e.vorher+e.ergebnisse.filter(function(x){ return x.r; }).length, neu:e.ergebnisse.map(function(x){ return x.r?{ hypothese:x.h.id, text:x.h.text, z:x.r.z, huerde:x.r.huerde, stabil:x.r.stabil, fenster:x.r.fenster, ergebnis:x.r.besteHuerde?'besteht':'abgelehnt' }:{ hypothese:x.h.id, grund:x.grund }; }) };
  if(process.argv.indexOf('--nur-pruefen')<0) fs.writeFileSync(path.join(g,'hypothesen.json'), JSON.stringify(out,null,1)+'\n');
  console.log('Hypothesen: '+e.ergebnisse.length+' neu geprueft ('+Math.round((Date.now()-t0)/1000)+' s), bisher '+out.bisherGeprueft+'.');
  out.neu.forEach(function(n){ console.log('  '+n.hypothese+': '+(n.ergebnis||n.grund)+(n.z!==undefined?' z='+n.z+' Huerde '+n.huerde+(n.stabil?'':' (nicht in jedem Fenster vorn)'):'')); });
}
