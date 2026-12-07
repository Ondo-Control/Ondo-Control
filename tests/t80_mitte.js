/* Gruppe "mitte" (Rueckkehr zur Mitte, Ondo 7.12.): Merkmale aus Handrechnung, nur Spiele VOR dem Spiel, Extreme zaehlen staerker, Schrumpfung zieht zur Mitte.
   Gegenproben: ohne Vorgeschichte 0, spaetere Spiele aendern den Wert nicht. */
var fs=require('fs'), u=require('./umgebung.js'), LA=require('../core/model/lagen.js');
var par=JSON.parse(fs.readFileSync(__dirname+'/../core/model/generated/modell.json','utf8')).parameter;
function sp(h,g,d,th,tg){ return { liga:'de.1', saison:'2024-25', datum:d, heimKey:h, gastKey:g, heim:h, gast:g, th:th, tg:tg, rolle:'lernen' }; }
u.block('Gruppe mitte');
u.pruef('mitte hat zwei Merkmale und steht in GRUPPEN und GRUPPEN_AUFST', LA.MERKMALE.mitte.length===2 && LA.GRUPPEN.indexOf('mitte')>=0 && LA.GRUPPEN_AUFST.indexOf('mitte')>=0);
/* a siegt 5x, b verliert 5x (je gegen Fremde), dann a gegen b */
var v=[]; for(var i=1;i<=5;i++){ v.push(sp('a','x'+i,'2024-08-0'+i,2,0)); v.push(sp('y'+i,'b','2024-08-0'+i,3,0)); }
var z=LA.zeilenFuerLand(v.concat([sp('a','b','2024-08-20',1,0)]), par, null, null, null, null);
var x=z[z.length-1].x;
/* Handrechnung: ppg5 a = (15+1.4*3)/(5+3)=2.4, b = (0+4.2)/8=0.525 -> d=1.875, Extrem = d*|d|/2 */
u.pruef('dFormExtrem = d*|d|/2 mit d = Formunterschied der letzten 5 (Handrechnung)', Math.abs(x.dFormExtrem-(1.875*1.875/2))<1e-9);
/* Schrumpf: a = (15+14)/(5+10)=1.9333, b = (0+14)/15=0.9333 -> 1.0 */
u.pruef('dFormSchrumpf = Unterschied der mit 10 Spielen Vorwissen gezogenen Punkte (Handrechnung 1,0)', Math.abs(x.dFormSchrumpf-1.0)<1e-9);
u.pruef('Schrumpfung zieht staerker zur Mitte als die Form (1,0 < 1,875)', x.dFormSchrumpf<1.875);
var z0=LA.zeilenFuerLand([sp('a','b','2024-08-20',1,0)], par, null, null, null, null)[0].x;
u.pruef('Gegenprobe: ohne Vorgeschichte beide 0', z0.dFormExtrem===0 && z0.dFormSchrumpf===0);
var spaeter=LA.zeilenFuerLand(v.concat([sp('a','b','2024-08-20',1,0), sp('a','z','2024-09-01',0,9), sp('b','z','2024-09-02',9,0)]), par, null, null, null, null);
u.pruef('Gegenprobe: spaetere Spiele aendern den Wert des 20.8. nicht', Math.abs(spaeter[10].x.dFormExtrem-x.dFormExtrem)<1e-12 && Math.abs(spaeter[10].x.dFormSchrumpf-x.dFormSchrumpf)<1e-12);
u.pruef('Vorzeichen dreht sich bei vertauschten Mannschaften', (function(){ var w=LA.zeilenFuerLand(v.concat([sp('b','a','2024-08-20',0,1)]), par, null, null, null, null); var q=w[w.length-1].x; return Math.abs(q.dFormExtrem+x.dFormExtrem)<1e-9 && Math.abs(q.dFormSchrumpf+x.dFormSchrumpf)<1e-9; })());
process.exit(u.bilanz()?1:0);
