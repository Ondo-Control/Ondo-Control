/* Unsicherheit (Stufe 4), 2.12.2026. Zu jedem Tipp gibt der Core eine Ergebnismenge mit Abdeckungsgarantie und eine Warnlampe.
   Der Tipp selbst (die Wahrscheinlichkeiten) bleibt unveraendert. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), US=require('../core/model/unsicherheit.js'), LS=require('../core/model/luecken_suche.js'), LA=require('../core/model/lagen.js');
function sim(seed,extra,n){ return P.simulator(Object.assign({ seed:seed, spiele:n||8000, klassen:3, kandidaten:[], saisons:3, bereiche:['A','B','C'] }, extra||{})); }
var M={ basis:['lnH','lnD','lnA'] };
function aufbau(z){ var t=LS.teileZeit(z,0.6), l=t.lernen, c=Math.floor(l.length*0.75); var tr=l.slice(0,c), kal=l.slice(c); return { m:LS.modellFuer(tr,M,[]), tr:tr, kal:kal, test:t.pruefen }; }

u.block('Eichtest (Handrechnung)');
var sc=[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.0];
u.pruef('Schwelle bei a=0,2 und 10 Fehlmassen: ceil(11*0,8)=9 -> neuntes = 0,9', Math.abs(US.schwelle(sc,0.2)-0.9)<1e-12);
u.pruef('Gegenprobe: zu wenig Kalibrierspiele (a=0,05, n=10: Rang 11 > 10) -> alles zugelassen', US.schwelle(sc,0.05)===Infinity);
u.pruef('Menge bei p=(0,5/0,3/0,2) und q=0,75 = Klassen 0 und 1', JSON.stringify(US.menge([0.5,0.3,0.2],0.75))==='[0,1]');
u.pruef('Gegenprobe: q=0 -> nie leer, immer das wahrscheinlichste Ergebnis', JSON.stringify(US.menge([0.2,0.5,0.3],0))==='[1]');

u.block('Ruhige Welt: Abdeckung haelt das Ziel (90 %)');
var abS=[], abA=[], war=0, tipp0=true;
for(var s=1;s<=6;s++){
  var a=aufbau(sim(300+s)), st=US.statisch(a.m,a.kal,a.test,0.1), ad=US.adaptiv(a.m,a.kal,a.test,0.1,0.02);
  abS.push(st.abdeckung); abA.push(ad.abdeckung); war+=ad.warnung.filter(Boolean).length;
  if(st.mengen.some(function(m){ return m.length<1; })) tipp0=false;
}
var mS=abS.reduce(function(x,y){ return x+y; })/abS.length, mA=abA.reduce(function(x,y){ return x+y; })/abA.length;
u.pruef('Feste Schwelle: mittlere Abdeckung 6 Welten zwischen 0,87 und 0,93 (gemessen '+mS.toFixed(3)+')', mS>0.87 && mS<0.93);
u.pruef('Adaptiv: mittlere Abdeckung zwischen 0,87 und 0,93 (gemessen '+mA.toFixed(3)+')', mA>0.87 && mA<0.93);
u.pruef('Keine Menge ist je leer', tipp0);
u.pruef('Gegenprobe: Warnlampe bleibt in ruhiger Welt aus (gemessen '+war+' Meldungen)', war===0);

u.block('Menge sagt etwas: sichere Spiele bekommen kleinere Mengen');
var b=aufbau(sim(311)), st2=US.statisch(b.m,b.kal,b.test,0.1), sich=[], unsich=[];
st2.mengen.forEach(function(m,i){ (st2.pmax[i]>0.55?sich:unsich).push(m.length); });
function mit(a){ return a.reduce(function(x,y){ return x+y; },0)/a.length; }
u.pruef('Spiele mit p(max) ueber 0,55 haben im Mittel kleinere Mengen als der Rest (gemessen '+mit(sich).toFixed(2)+' gegen '+mit(unsich).toFixed(2)+')', sich.length>50 && unsich.length>50 && mit(sich)<mit(unsich));
u.pruef('Gegenprobe: ein Modell ohne Wissen (Gleichverteilung) hat dennoch Abdeckung, aber Mengen fast so gross wie alles', (function(){
  var flat={ namen:['lnH','lnD','lnA'], standardisierung:{ mittel:{ lnH:0,lnD:0,lnA:0 }, streuung:{ lnH:1,lnD:1,lnA:1 } }, gewichte:[[0,0,0],[0,0,0],[0,0,0]], bias:[0,0,0] };
  var r=US.statisch(flat,b.kal,b.test,0.1); return r.abdeckung>0.86 && r.mittlereGroesse>2.3; })());

u.block('Welt aendert sich: Warnlampe und adaptive Nachstellung');
var c=aufbau(sim(321)), kaputt=c.test.map(function(z,i){ return { x:z.x, y:(z.y+1+(i%2))%3, r:z.r }; });
var stK=US.statisch(c.m,c.kal,kaputt,0.1), adK=US.adaptiv(c.m,c.kal,kaputt,0.1,0.02);
u.pruef('Wenn die Ergebnisse nicht mehr zum Modell passen, bricht die feste Abdeckung ein (gemessen '+stK.abdeckung.toFixed(3)+')', stK.abdeckung<0.8);
u.pruef('Die Warnlampe geht an ("Sicherheitsangabe nicht mehr verlaesslich")', adK.warnung.filter(Boolean).length>0);
u.pruef('Adaptiv haelt die Abdeckung besser als fest (gemessen '+adK.abdeckung.toFixed(3)+' gegen '+stK.abdeckung.toFixed(3)+')', adK.abdeckung>stK.abdeckung+0.03);
u.pruef('Preis dafuer: die Mengen werden groesser (gemessen '+adK.mittlereGroesse.toFixed(2)+' gegen '+stK.mittlereGroesse.toFixed(2)+')', adK.mittlereGroesse>stK.mittlereGroesse);

u.block('Wackeligkeit der Wahrscheinlichkeit (Bootstrap)');
var d=aufbau(sim(331)), kleinL=d.tr.slice(0,600), test30=d.test.slice(0,30);
var spGross=US.bootstrapSpanne(d.tr,M,[],test30,15,7), spKlein=US.bootstrapSpanne(kleinL,M,[],test30,15,7), spGross2=US.bootstrapSpanne(d.tr,M,[],test30,15,7);
function msd(s){ var t=0,n=0; s.forEach(function(e){ e.sd.forEach(function(x){ t+=x; n++; }); }); return t/n; }
u.pruef('Wenige Lernspiele (600) -> groessere Wackeligkeit als viele (gemessen '+msd(spKlein).toFixed(4)+' gegen '+msd(spGross).toFixed(4)+')', msd(spKlein)>msd(spGross));
u.pruef('Mittelwerte je Spiel summieren sich auf 1', spGross.every(function(e){ return Math.abs(e.p.reduce(function(x,y){ return x+y; })-1)<1e-6; }));
u.pruef('Gleicher Startwert: gleiche Spannen (wiederholbar)', JSON.stringify(spGross)===JSON.stringify(spGross2));

u.block('Der Tipp bleibt unveraendert');
var p1=LA.vorhersage(d.m,d.test[0].x); US.statisch(d.m,d.kal,d.test,0.1); US.adaptiv(d.m,d.kal,d.test,0.1,0.02);
u.pruef('Wahrscheinlichkeiten vor und nach der Unsicherheitsrechnung bitgleich', JSON.stringify(p1)===JSON.stringify(LA.vorhersage(d.m,d.test[0].x)));
process.exit(u.bilanz()?1:0);
