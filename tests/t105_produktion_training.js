/* (t105) Training ohne vorzeitigen Abbruch (Befund 16./18.12.2026): Die Geduld von 15 Runden stoppte in den pendelnden ersten Runden; Lernstaende blieben
   bei Runde 0 stehen - im Produktionspfad (staerke ohne Wirkung) und in Pruef-Fenstern des Messpfads (Vorsprung genau 0 -> "nicht in jedem Fenster vorn").
   Jetzt: alle Runden rechnen, beste Stopp-Runde waehlen; ein Training fuer Messpfad, Produktion und Lernverlauf. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path'), LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js');
function rng(seed){ var s=seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function normal(r){ var a=0; for(var i=0;i<12;i++) a+=r(); return a-6; }
function baue(seed,n,start){ var R=rng(seed), a=[], B=[0.45,0.27,0.28];
  for(var i=0;i<n;i++){ var x={ lnH:Math.log(B[0]), lnD:Math.log(B[1]), lnA:Math.log(B[2]) };
    ['dPpg3','dPpg5','dPpg10','dGd5','dGd10','dOrt','dRuhe','dSaisonPpg','dSaisonGd','dElo','tempo10'].forEach(function(k){ x[k]=normal(R); });
    var s=0.3*x.dElo, lg=[Math.log(B[0])+s, Math.log(B[1]), Math.log(B[2])-s], e=lg.map(Math.exp), t=e[0]+e[1]+e[2], p=e.map(function(v){ return v/t; }), u1=R(), y=u1<p[0]?0:(u1<p[0]+p[1]?1:2);
    a.push({ x:x, y:y, mitAufst:false, r:{ id:'k'+seed+'-'+i, liga:'t.1', saison:'1', datum:new Date(Date.UTC(start,0,1)+i*86400000).toISOString().slice(0,10), rolle:'lernen', heimKey:'h'+i, gastKey:'g'+i } }); }
  return a; }
u.block('Training');
var tr=baue(5,3000,2015), st=baue(6,600,2024);
var kurz={ maxRunden:300, geduld:1, lernrate:1, bremse:0.0001 }, voll={ maxRunden:300, geduld:300, lernrate:1, bremse:0.0001 };
var mk=LA.trainieren(tr, st, ['staerke'], kurz), mv=LA.trainieren(tr, st, ['staerke'], voll);
u.pruef('volle Runden: alle gerechnet, beste Stopp-Runde gewaehlt ('+mv.versionen.length+' Versionen, Runde '+mv.runde+')', mv.versionen.length===301 && mv.verlustPruefen===Math.min.apply(null, mv.versionen.map(function(v){ return v.verlustPruefen; })));
u.pruef('Gegenprobe: kurze Geduld bricht frueh ab und ist nie besser ('+mk.versionen.length+' Versionen)', mk.versionen.length<mv.versionen.length && mv.verlustPruefen<=mk.verlustPruefen+1e-12);
u.pruef('ein Training fuer alle: Produktion = Messpfad, Geduld 100 statt 15', LL.TRAINING_PRODUKTION===LL.TRAINING && LL.TRAINING.geduld===100);
var q=fs.readFileSync(path.join(__dirname,'..','core','model','lagen_produktion.js'),'utf8');
u.pruef('lagen_produktion benutzt das gemeinsame Training', q.indexOf('LL.TRAINING_PRODUKTION')>=0);
u.pruef('Modellstand ist erhoeht und steht in der Modellversion', LL.MODELLSTAND==='2026-12-18-voll' && LL.modellversion().indexOf('2026-12-18-voll')===0);
process.exit(u.bilanz()?1:0);
