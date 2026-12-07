/* Gruppe "pi" (pi-Ratings, Constantinou & Fenton 2013): Handrechnung nach einem 2:0, Gegenproben (ohne Vorgeschichte 0, gleicher Tag zaehlt nicht, Zukunft aendert nichts, Vorzeichen). */
var fs=require('fs'), u=require('./umgebung.js'), LA=require('../core/model/lagen.js');
var par=JSON.parse(fs.readFileSync(__dirname+'/../core/model/generated/modell.json','utf8')).parameter;
function sp(h,g,d,th,tg){ return { liga:'de.1', saison:'2024-25', datum:d, heimKey:h, gastKey:g, heim:h, gast:g, th:th, tg:tg, rolle:'lernen' }; }
function rechne(l){ return LA.zeilenFuerLand(l, par, null, null, null, null); }
u.block('Gruppe pi');
u.pruef('pi hat zwei Merkmale und steht in GRUPPEN und GRUPPEN_AUFST', LA.MERKMALE.pi.length===2 && LA.GRUPPEN.indexOf('pi')>=0 && LA.GRUPPEN_AUFST.indexOf('pi')>=0);
var z=rechne([sp('a','b','2024-08-01',2,0), sp('a','b','2024-08-08',1,1)]), x0=z[0].x, x1=z[1].x;
u.pruef('Gegenprobe: erstes Spiel ohne Vorgeschichte: beide 0', x0.piErw===0 && x0.dPiAlle===0);
/* Handrechnung: Fehler 2 - 0 = 2; dPi = 0,06*3*log10(3) = 0,085880; a.h = 0,085880, a.a = 0,6*0,085880; b.a = -0,085880, b.h = -0,6*0,085880.
   erwartete Tordifferenz = g(a.h) - g(b.a) = 2*(10^(0,085880/3) - 1) = 0,136262; piErw = halbe Differenz = 0,068131
   dPiAlle = ((a.h+a.a)/2 - (b.h+b.a)/2)/3 = (0,068704 + 0,068704)/3 = 0,045803 */
var dPi=0.06*3*Math.log10(3), erw=2*(Math.pow(10,dPi/3)-1), alle=(((dPi+0.6*dPi)/2)-((-0.6*dPi-dPi)/2))/3;
u.pruef('piErw nach einem 2:0 stimmt mit der Handrechnung (0,0681)', Math.abs(x1.piErw-erw/2)<1e-9 && Math.abs(erw/2-0.068131)<1e-5);
u.pruef('dPiAlle nach einem 2:0 stimmt mit der Handrechnung (0,0458)', Math.abs(x1.dPiAlle-alle)<1e-9 && Math.abs(alle-0.045803)<1e-5);
var gl=rechne([sp('a','b','2024-08-01',2,0), sp('a','c','2024-08-01',0,0)]);
u.pruef('Gegenprobe: zwei Spiele am selben Tag: das zweite sieht das 2:0 des ersten NICHT', gl[1].x.piErw===0);
var sp2=rechne([sp('a','b','2024-08-01',2,0), sp('a','b','2024-08-08',1,1), sp('a','b','2024-08-15',9,0)]);
u.pruef('Gegenprobe Zukunft: ein spaeteres 9:0 aendert den Wert des 8.8. nicht', Math.abs(sp2[1].x.piErw-x1.piErw)<1e-12);
var v=rechne([sp('b','a','2024-08-01',0,2), sp('a','b','2024-08-08',1,1)]);
u.pruef('Auch Auswaertssieg zaehlt: b gewinnt zu Hause 0:2 verloren = a siegt auswaerts, a ist danach staerker', v[1].x.dPiAlle>0);
var t=rechne([sp('a','b','2024-08-01',0,2), sp('a','b','2024-08-08',1,1)]);
u.pruef('Vorzeichen: verliert a, ist a danach schwaecher (piErw und dPiAlle unter 0)', t[1].x.piErw<0 && t[1].x.dPiAlle<0);
var gross=rechne([sp('a','b','2024-08-01',12,0), sp('a','b','2024-08-08',1,1)]), mittel=rechne([sp('a','b','2024-08-01',4,0), sp('a','b','2024-08-08',1,1)]);
u.pruef('Gegenprobe Ausreisser: ein 12:0 wirkt nicht staerker als ein 4:0 (Fehler bei 4 Toren gedeckelt)', Math.abs(gross[1].x.piErw-mittel[1].x.piErw)<1e-12);
process.exit(u.bilanz()?1:0);
