/* Fehlendes erkennen (Stufe 3), 2.12.2026. Der Core findet selbst, wo sein Modell systematisch danebenliegt, schliesst Luecken,
   die mit vorhandenen Daten schliessbar sind, und meldet den Rest als Beschaffungsauftrag. JEDES Spiel bekommt immer einen Tipp.
   Wahrheit steht im Pruefstand vorher fest. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), LS=require('../core/model/luecken_suche.js'), LA=require('../core/model/lagen.js'), LL=require('../core/model/lagen_lauf.js');
var SCHN=[{ name:'bereich', wert:function(z){ return z.r.bereich; } },{ name:'saison', wert:function(z){ return z.r.saison; } }];
function sim(seed,extra,n){ return P.simulator(Object.assign({ seed:seed, spiele:n||6000, klassen:3, kandidaten:[], saisons:3, bereiche:['A','B','C'] }, extra||{})); }
function tippOk(r){ return r.tipps.length===r.spielePruefen && r.tipps.every(function(p){ return p.length===3 && p.every(function(x){ return isFinite(x)&&x>=0&&x<=1; }) && Math.abs(p[0]+p[1]+p[2]-1)<1e-9; }); }

u.block('Eichtest (Handrechnung)');
var ls={ namen:['lnH','lnD','lnA'], standardisierung:{ mittel:{ lnH:0,lnD:0,lnA:0 }, streuung:{ lnH:1,lnD:1,lnA:1 } }, gewichte:[[1,0,0],[0,1,0],[0,0,1]] };
var zs=[]; for(var i=0;i<200;i++) zs.push({ x:{ lnH:Math.log(0.5), lnD:Math.log(0.3), lnA:Math.log(0.2) }, y:i<120?0:(i<180?1:2), r:{ id:'h'+i, datum:'2020-01-01', bereich:'X' } });
var lf=LS.lueckenFinden(ls, zs, 3, [{ name:'alles', wert:function(){ return 'x'; } }], {});
var k0=lf.luecken.filter(function(l){ return l.klasse===0; })[0], k2=lf.luecken.filter(function(l){ return l.klasse===2; })[0];
u.pruef('Klasse 0: 120 statt 100 erwartet, z = 20 / Wurzel(200*0,25) = 2,83', k0 && Math.abs(k0.z-2.83)<0.01);
u.pruef('Klasse 2: 20 statt 40 erwartet, z = -20 / Wurzel(200*0,16) = -3,54', k2 && Math.abs(k2.z+3.54)<0.01);
u.pruef('Gegenprobe: Klasse 1 trifft genau (60 von 60 erwartet): keine Luecke', lf.luecken.every(function(l){ return l.klasse!==1; }));
u.pruef('Huerde = z fuer 0,025 geteilt durch (1 Zelle mal 3 Klassen)', Math.abs(lf.huerde-LL.zFuer(0.025/3))<1e-9);
var klein=LS.lueckenFinden(ls, zs.slice(0,90), 3, [{ name:'alles', wert:function(){ return 'x'; } }], {});
u.pruef('Gegenprobe: Zelle mit nur 90 Spielen (unter 100) wird nicht getestet', klein.zellen===0 && klein.luecken.length===0);

u.block('Keine Luecke: kein Alarm');
var alarm=0, uebern=0, L=20, tippsAlle=true;
for(var s=1;s<=L;s++){ var r=LS.luckenBericht(sim(100+s), 3, SCHN, {}); if(r.luecken.length) alarm++; uebern+=r.geschlossen.length; if(!tippOk(r)) tippsAlle=false; }
u.pruef('20 Laeufe ohne Luecke: hoechstens 3 mit irgendeinem Alarm (gemessen '+alarm+', erlaubt 5 %)', alarm<=3);
u.pruef('Es wird nichts uebernommen, wo nichts gefunden wurde (gemessen '+uebern+')', uebern===0);
u.pruef('Jedes Spiel hat einen Tipp (Wahrscheinlichkeiten, Summe 1) in allen 20 Laeufen', tippsAlle);

u.block('Luecke, die mit vorhandenen Daten schliessbar ist (Bereich B, alle Saisons)');
var ok=0, besser=0, offenN=0, tippB=true;
for(var s2=1;s2<=5;s2++){
  var rb=LS.luckenBericht(sim(200+s2,{ luecke:{ bereich:'B', delta:0.5 } }), 3, SCHN, {});
  if(rb.luecken.length && rb.luecken[0].schnitt==='bereich' && rb.luecken[0].wert==='B') ok++;
  if(rb.geschlossen.indexOf('zelle:bereich=B')>=0 && rb.verlustNachher<rb.verlustVorher-0.003) besser++;
  offenN+=rb.offen.length; if(!tippOk(rb)) tippB=false;
}
u.pruef('Die groesste Luecke ist Bereich B in mindestens 4 von 5 Welten (gemessen '+ok+')', ok>=4);
u.pruef('Bereich B wird geschlossen UND das Modell wird auf den spaeteren Spielen messbar besser (Verlust sinkt um mehr als 0,003) in mindestens 4 von 5 (gemessen '+besser+')', besser>=4);
u.pruef('Danach bleibt nichts Offenes uebrig (Folgen in A und C verschwinden, gemessen '+offenN+')', offenN===0);
u.pruef('Jedes Spiel hat einen Tipp', tippB);

u.block('Luecke nur in einer frueheren Saison: Information fehlt, nichts wird uebernommen');
var rz=LS.luckenBericht(sim(21,{ luecke:{ saison:0, delta:0.6 } }), 3, SCHN, {});
u.pruef('Die Luecke wird gefunden (Saison S0 an erster Stelle)', rz.luecken.length>0 && rz.luecken[0].schnitt==='saison' && rz.luecken[0].wert==='S0');
u.pruef('Gegenprobe zur Welt oben: NICHTS uebernommen, weil sie auf den spaeteren Spielen nicht gilt', rz.geschlossen.length===0);
u.pruef('Verlust auf den spaeteren Spielen unveraendert: das laufende Modell wurde nicht angefasst', rz.verlustNachher===rz.verlustVorher);
var o=rz.offen[0]||{};
u.pruef('Genau eine Hauptursache offen, Saison S0, mit Begruendung "zeitlich" und den Folgen in anderen Zellen', rz.offen.length===1 && o.schnitt==='saison' && o.wert==='S0' && /zeitlich/.test(o.grund) && o.hauptursache===true && o.folgen.length>=3);
u.pruef('Der Beschaffungsauftrag nennt wo, welche Klasse, Richtung, Groesse, Spielzahl, Staerke, Befund', ['schnitt','wert','klasse','richtung','abweichung','spiele','z','befund'].every(function(k){ return o[k]!==undefined; }));
u.pruef('Jedes Spiel hat trotzdem einen Tipp', tippOk(rz));

u.block('Tipp-Garantie auch bei Fehlern');
var kaputt=[{ name:'kaputt', wert:function(){ throw new Error('Zelle nicht lesbar'); } }];
var rf=LS.luckenBericht(sim(31,{ luecke:{ bereich:'B', delta:0.5 } }), 3, kaputt, {});
u.pruef('Fehler in der Suche: Fehler wird gemeldet, nichts uebernommen', rf.fehler==='Zelle nicht lesbar' && rf.geschlossen.length===0);
u.pruef('Gegenprobe: trotzdem Tipp fuer jedes Spiel, mit dem alten Modell (Verlust unveraendert)', tippOk(rf) && rf.verlustNachher===rf.verlustVorher);

u.block('Ehrliche Strenge und Wiederholbarkeit');
var rb1=LS.luckenBericht(sim(201,{ luecke:{ bereich:'B', delta:0.5 } }), 3, SCHN, {}), rb2=LS.luckenBericht(sim(201,{ luecke:{ bereich:'B', delta:0.5 } }), 3, SCHN, {});
var al=0; rb1.protokoll.eintraege.forEach(function(e){ if(e.art==='registriert') al+=e.niveau; });
u.pruef('Pruefung der Luecken auf den spaeteren Spielen: Gesamtalpha hoechstens 5 % (gemessen '+(al*100).toFixed(2)+' %)', al<=0.05+1e-12);
u.pruef('Gleicher Startwert: gleiche Luecken, gleiche Uebernahme, gleicher Verlust', JSON.stringify([rb1.luecken,rb1.geschlossen,rb1.verlustNachher])===JSON.stringify([rb2.luecken,rb2.geschlossen,rb2.verlustNachher]));
process.exit(u.bilanz()?1:0);
