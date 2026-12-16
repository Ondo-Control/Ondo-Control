/* (t105) Produktionstraining: die Geduld darf nicht in den ersten springenden Runden stoppen (Befund im echten Tageslauf 16.12.2026:
   Menge "alle" blieb bei Runde 0, das gewaehlte Merkmal staerke hatte keine Wirkung). Messpfad bleibt unveraendert. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path'), LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
function baue(seed,n,start){ var R=rng(seed), a=[], B=[0.45,0.27,0.28];
  for(var i=0;i<n;i++){ var x={ lnH:Math.log(B[0]), lnD:Math.log(B[1]), lnA:Math.log(B[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var s=0.3*x.dElo, lg=[Math.log(B[0])+s, Math.log(B[1]), Math.log(B[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; }), u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'k'+seed+'-'+i, liga:'t.1', saison:'1', datum:new Date(Date.UTC(start,0,1)+i*86400000).toISOString().slice(0,10), rolle:'lernen', heimKey:'h'+i, gastKey:'g'+i, th:0, tg:0 } }); }
  return a; }
u.block('Produktionstraining');
var tr=baue(5,3000,2015), st=baue(6,600,2024);
var kurz={ maxRunden:300, geduld:1, lernrate:1, bremse:0.0001 };
var ohne=LA.trainieren(tr, st, ['staerke'], kurz), mit=LA.trainieren(tr, st, ['staerke'], Object.assign({}, kurz, { minRunden:100 }));
u.pruef('Messpfad ohne minRunden bleibt wie bisher (gleiche Pruefsumme bei minRunden 0)', LA.trainieren(tr, st, ['staerke'], Object.assign({}, kurz, { minRunden:0 })).pruefsumme===ohne.pruefsumme);
u.pruef('mit minRunden laeuft das Training mindestens so weit und ist nicht schlechter ('+ohne.runde+' -> '+mit.runde+')', mit.versionen.length>=Math.min(101, kurz.maxRunden) && mit.verlustPruefen<=ohne.verlustPruefen+1e-12);
u.pruef('Gegenprobe: Kurzgeduld ohne Mindestrunden bricht frueh ab ('+ohne.versionen.length+' Versionen)', ohne.versionen.length<mit.versionen.length);
u.pruef('Produktionstraining hat Mindestrunden, Messpfad nicht', LL.TRAINING_PRODUKTION.minRunden>0 && !LL.TRAINING.minRunden);
var q=fs.readFileSync(path.join(__dirname,'..','core','model','lagen_produktion.js'),'utf8');
u.pruef('lagen_produktion benutzt das Produktionstraining', q.indexOf('LL.TRAINING_PRODUKTION')>=0 && q.indexOf('||LL.TRAINING,')<0 && q.indexOf('||LL.TRAINING)')<0);
process.exit(u.bilanz()?1:0);
