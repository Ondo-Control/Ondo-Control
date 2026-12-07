/* ===================================================================================
   ONDO CORE - Mischgewicht Core/Markt SELBST lernen (Ondo 7.12.2026: "der Core soll mit allem, was wir gebaut haben, besser sein"; keine kuenstliche Blockade).
   Bisher stand das Gewicht fest bei 0,95 Markt / 0,05 Core (Claudes Setzung vom 27.11., aus der Literatur, nicht aus unseren Daten).
   Jetzt: Der Core waehlt das Gewicht des Core in der logarithmischen Mischung aus einem Raster so, dass der bisherige Fehler (log-loss) am kleinsten ist.
   Walk-forward (Ondos Regel 28.11.): jedes Spiel wird mit dem Gewicht vorhergesagt, das NUR aus fruehren Spielen gewaehlt wurde, erst dann zaehlt es mit.
   Gemessen wird das gelernte Verfahren gegen das feste 0,05. Das gelernte Gewicht gilt nur, wenn es in dieser Vorwaerts-Messung nicht schlechter war als das feste
   (sonst bleibt 0,05); eine Sperre ist das nicht, sondern die Messung. Kein Netz, keine KI.
   =================================================================================== */
var LA=require('./lagen.js');
var RASTER=[0,0.02,0.05,0.1,0.15,0.2,0.3,0.4,0.5,0.6,0.8,1], FEST=0.05, MIN_SPIELE=50;
function mischen(pc, pm, w){ var p=[0,1,2].map(function(i){ return Math.exp((1-w)*Math.log(Math.max(1e-12,pm[i]))+w*Math.log(Math.max(1e-12,pc[i]))); }), s=p[0]+p[1]+p[2]; return [p[0]/s,p[1]/s,p[2]/s]; }
function ll(p,i){ return -Math.log(Math.max(1e-12,p[i])); }
function r4(x){ return Math.round(x*10000)/10000; }
/* paare: [{ r:{datum}, y, core:[3], markt:[3] }], beliebige Reihenfolge (wird nach Datum sortiert; gleiche Tage behalten die Eingabe-Reihenfolge) */
function lernen(paare, opt){
  opt=opt||{}; var minN=opt.minSpiele||MIN_SPIELE, raster=opt.raster||RASTER, fest=opt.fest==null?FEST:opt.fest;
  var s=paare.map(function(x,i){ return { x:x, i:i }; }).sort(function(a,b){ var da=String(a.x.r&&a.x.r.datum||''), db=String(b.x.r&&b.x.r.datum||''); return da<db?-1:da>db?1:a.i-b.i; }).map(function(o){ return o.x; });
  var cum=raster.map(function(){ return 0; }), lern=[], festL=[], marktL=[], coreL=[], gew=[];
  s.forEach(function(x,t){
    var w=fest; if(t>=minN){ var b=0; for(var k=1;k<raster.length;k++) if(cum[k]<cum[b]-1e-12) b=k; w=raster[b]; }
    gew.push(w); lern.push(ll(mischen(x.core,x.markt,w),x.y)); festL.push(ll(mischen(x.core,x.markt,fest),x.y)); marktL.push(ll(x.markt,x.y)); coreL.push(ll(x.core,x.y));
    raster.forEach(function(g,k){ cum[k]+=ll(mischen(x.core,x.markt,g),x.y); });   /* erst NACH der Vorhersage lernen */
  });
  function m(a){ return a.length?r4(a.reduce(function(q,v){ return q+v; },0)/a.length):null; }
  var best=0; for(var k=1;k<raster.length;k++) if(cum[k]<cum[best]-1e-12) best=k;
  var gesamt=s.length>=minN, v=gesamt?LA.vergleich(s, festL, lern):null;
  var z=v&&v.standardfehler>0?Math.round(v.differenz/v.standardfehler*100)/100:0;
  var gilt=gesamt && m(lern)<=m(festL);
  return { spiele:s.length, ausreichend:gesamt, raster:raster, gewichtCoreBest:raster[best], gewichtCore:gilt?raster[best]:fest, gilt:gilt,
    logLoss:{ gelerntVorwaerts:m(lern), fest:m(festL), nurMarkt:m(marktL), nurCore:m(coreL) },
    gelerntGegenFest:v?{ vorsprung:r4(v.differenz), standardfehler:r4(v.standardfehler), z:z }:null,
    kurve:raster.map(function(g,k){ return { gewichtCore:g, logLoss:r4(cum[k]/Math.max(1,s.length)) }; }),
    hinweis:'Vorwaerts gemessen: jedes Spiel mit dem Gewicht aus fruehren Spielen. vorsprung positiv = gelernt besser als fest 0,05.' };
}
function regel(g){ var w=g&&typeof g.gewichtCore==='number'?g.gewichtCore:FEST; return { gewichtCore:w, gewichtMarkt:1-w }; }
function text(g){
  if(!g||!g.ausreichend) return 'Ich lerne das Gewicht des Core noch nicht: zu wenige Spiele mit Quote und Ergebnis.';
  var w=String(Math.round(g.gewichtCore*100)).replace('.',',');
  return 'Mein Gewicht in der Mischung mit dem Markt: '+w+' % (Markt '+(100-Math.round(g.gewichtCore*100))+' %). Ich waehle es selbst aus '+g.spiele+' Spielen, jedes vorwaerts gemessen; '+(g.gilt?'es war dabei nicht schlechter als das alte feste 5 %.':'es war schlechter als das feste 5 %, darum bleibe ich bei 5 %.');
}
module.exports={ lernen:lernen, regel:regel, text:text, mischen:mischen, RASTER:RASTER, FEST:FEST };
