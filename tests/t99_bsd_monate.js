/* (t99) Punkt 4 der Gesamtpruefung (15.12.2026): Zaehlung je Monat fuer Bzzoiro - gesammelt, volle Elf, mit Wert, Core-Spiele, zugeordnet,
   davon im versiegelten Zeitraum. Nur Zahlen. */
var u=require('./umgebung.js'), B=require('../core/model/bsd_merkmale.js');
var elf=function(p){ var a=[]; for(var i=0;i<11;i++) a.push(p+i); return a; };
function sp(d,h,g,voll){ return { datum:d, hk:h, gk:g, aufst:{ status:'confirmed', elf_h:voll?elf('h'+h):[1,2], elf_a:voll?elf('a'+g):[1], fehlt_h:[], fehlt_a:[] } }; }
var spiele=[sp('2026-06-10','a','b',true), sp('2026-06-11','c','d',false), sp('2026-09-02','a','c',true)];
var bau={ jeSpiel:{ '2026-06-10|a|b':{ dq_bsd_stamm:1 }, '2026-09-02|a|c':{ dq_bsd_stamm:0 } }, kommend:{} };
var core=[ { r:{ datum:'2026-06-10', heimKey:'a', gastKey:'b' } }, { r:{ datum:'2026-06-12', heimKey:'x', gastKey:'y' } }, { r:{ datum:'2026-09-02', heimKey:'a', gastKey:'c' } } ];
var m=B.monatsZaehlung(spiele, bau, core, '2026-08-01'), je={}; m.forEach(function(x){ je[x.monat]=x; });
u.block('Zaehlung je Monat');
u.pruef('Monate in Reihenfolge', m.map(function(x){ return x.monat; }).join()==='2026-06,2026-09');
u.pruef('Juni: 2 gesammelt, 1 mit voller Elf, 1 mit Wert', je['2026-06'].gesammelt===2 && je['2026-06'].elfVoll===1 && je['2026-06'].mitWert===1);
u.pruef('Juni: 2 Core-Spiele, 1 zugeordnet, keins davon versiegelt', je['2026-06'].coreSpiele===2 && je['2026-06'].zugeordnet===1 && je['2026-06'].davonVersiegelt===0);
u.pruef('Gegenprobe: das Septemberspiel (nach dem Stichtag) wird als versiegelt gezaehlt', je['2026-09'].zugeordnet===1 && je['2026-09'].davonVersiegelt===1);
u.pruef('Es stehen nur Zahlen drin, keine Mannschaften oder Spieler', m.every(function(x){ return Object.keys(x).every(function(k){ return typeof x[k]==='number' || k==='monat'; }); }));
process.exit(u.bilanz()?1:0);
