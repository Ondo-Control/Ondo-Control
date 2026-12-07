/* Kalendertag-Korrektur in lauf.js (K6): ein Spiel sieht das Ergebnis eines Spiels desselben Tags nicht. Gegenproben: ohne Option sieht es es; Folgetag sieht es. */
var u=require('./umgebung.js'), L=require('../core/model/lauf.js'), fs=require('fs'), path=require('path');
var par=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','model','generated','modell.json'),'utf8')).parameter;
function sp(id,d,h,g,th,tg){ return { id:id, liga:'DE.1', saison:'2020-21', datum:d, heimKey:h, gastKey:g, heim:h, gast:g, th:th, tg:tg, rolle:'lernen', zusatz:false }; }
function lauf(spiele,opt){ return L.durchlauf({ jeLand:{ DE:spiele } }, par, opt).zeilen; }
var vor=[sp('a','2020-08-01','a','b',1,1), sp('b','2020-08-02','c','d',2,0)];
var tag=[sp('c','2020-08-08','a','x',5,0), sp('d','2020-08-08','a','y',0,0)];
var nur=lauf(vor.concat([tag[1]]), { kalendertag:true }), mit=lauf(vor.concat(tag), { kalendertag:true }), alt=lauf(vor.concat(tag), {});
var pn=nur[nur.length-1].p, pm=mit[mit.length-1].p, pa=alt[alt.length-1].p;
function gleich(a,b){ return Object.keys(a).every(function(k){ return Math.abs(a[k]-b[k])<1e-12; }); }
u.block('Gleicher Tag');
u.pruef('Mit Korrektur: zweites Spiel des Tages sieht das 5:0 vom selben Tag NICHT (gleiche Vorhersage wie ohne das erste Spiel)', gleich(pn,pm));
u.pruef('Gegenprobe: ohne Korrektur sieht es das 5:0 (Vorhersage anders)', !gleich(pn,pa));
var spaet=lauf(vor.concat([tag[0], sp('e','2020-08-09','a','y',0,0)]), { kalendertag:true }), ohne=lauf(vor.concat([sp('e','2020-08-09','a','y',0,0)]), { kalendertag:true });
u.pruef('Am Folgetag zaehlt das 5:0 (Vorhersage anders als ohne das Spiel)', !gleich(spaet[spaet.length-1].p, ohne[ohne.length-1].p));
u.pruef('Standard bleibt unveraendert (ohne Option wie bisher: Vorhersagen des ersten Spiels gleich)', gleich(alt[2].p, mit[2].p));
process.exit(u.bilanz()?1:0);
