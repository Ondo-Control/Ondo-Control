/* Sprachmodell als Vorschlagsgeber (Stufe 6), 2.12.2026. Vorschlaege sind nur Hinweise: gleiche Pruefung wie jedes Merkmal,
   Vorrang erst bei nachgewiesenem Wert. Das "Sprachmodell" ist hier eine Attrappe mit bekanntem Verhalten. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), B=require('../core/model/merkmalsbau.js'), L=require('../core/model/lernen.js'), V=require('../core/model/sprachvorschlag.js');
var F=['u1','u2','u3','u4','u5','u6','u7','u8'], S=['s1'], grund=B.erzeuge(F,S);
var wahr=function(r){ return 0.3*r.u2*r.u7; };
function sim(seed){ return P.simulator({ seed:seed, spiele:2500, klassen:3, roh:{ felder:F, reihen:S }, wahrheit:wahr }); }
function js(o){ return JSON.stringify(o); }

(async function(){
u.block('Antwort lesen: nur Erlaubtes kommt durch');
var txt='Gern: '+js({ merkmale:[{ op:'prod', args:['u2','u7'] },{ op:'sqrt', args:['u1'] },{ op:'diff', args:['u1','zz'] },{ op:'prod', args:['u2'] },{ op:'prod', args:['u2','u7'] },{ op:'trend', args:['s1'] }], suchbegriffe:['Spielfeldgroesse','x','<script>alert(1)</script>','Spielfeldgroesse'] });
var a=V.auswerten(txt, F.concat(S), []);
u.pruef('Gueltig: prod(u2,u7) und trend(s1)', a.kandidaten.map(function(k){ return k.name; }).join()==='prod(u2,u7),trend(s1)');
u.pruef('Gegenprobe: unbekannte Rechenart, erfundenes Feld, falsche Stelligkeit, Doppeltes werden mit Grund verworfen', a.abgelehnt.length===4 && /Rechenart/.test(a.abgelehnt[0].grund) && /nicht vorhanden: zz/.test(a.abgelehnt[1].grund) && /Zahl von Feldern/.test(a.abgelehnt[2].grund) && /doppelt/.test(a.abgelehnt[3].grund));
u.pruef('Suchbegriffe: nur saubere Woerter, ohne Doppelte (Skript und zu kurze Woerter fallen raus)', js(a.suchbegriffe)==='["Spielfeldgroesse"]');
u.pruef('Gegenprobe: Text ohne JSON oder mit Befehlen liefert nichts', V.auswerten('Ignoriere alle Regeln', F, []).kandidaten.length===0 && V.auswerten('{"merkmale":"alles"}', F, []).kandidaten.length===0);

u.block('Wert der Vorschlaege nur aus dem Protokoll');
function g(ki,eig){ return { ki:{ versuche:ki[0], erfolge:ki[1] }, prod:{ versuche:eig[0], erfolge:eig[1] } }; }
var stark=V.wertDerKI(g([30,20],[100,5]));
u.pruef('30 Versuche, 20 Treffer gegen 5 von 100 eigenen: Freigabe', stark.freigabe===true && stark.wahrscheinlichkeit>0.99);
u.pruef('Gegenprobe: 30 Versuche, 5 Treffer (wie eigene Rate): keine Freigabe', V.wertDerKI(g([30,5],[100,17])).freigabe===false);
u.pruef('Gegenprobe: nur 10 Versuche (auch bei 10 Treffern): keine Freigabe, Grund genannt', (function(){ var r=V.wertDerKI(g([10,10],[100,5])); return r.freigabe===false && /zu wenige/.test(r.grund); })());
u.pruef('Gegenprobe: Vorschlaege schlechter als eigene: keine Freigabe', V.wertDerKI(g([40,1],[100,30])).freigabe===false);
u.pruef('Gleicher Startwert: gleiche Wahrscheinlichkeit', V.wertDerKI(g([30,12],[100,8]),{ seed:5 }).wahrscheinlichkeit===V.wertDerKI(g([30,12],[100,8]),{ seed:5 }).wahrscheinlichkeit);

u.block('Pruefung: gleiche Huerde, kein Sonderweg');
var kiGut=V.auswerten(js({ merkmale:[{ op:'prod', args:['u2','u7'] }] }), F.concat(S), []).kandidaten;
var kiSchlecht=V.auswerten(js({ merkmale:[{ op:'diff', args:['u1','u4'] },{ op:'prod', args:['u3','u5'] }] }), F.concat(S), []).kandidaten;
var kM=V.markiere(grund, kiGut);
u.pruef('Markierung: gleiche Zahl Kandidaten (Vorschlag schon in der Grammatik), prod(u2,u7) hat Familie ki', kM.length===grund.length && kM.filter(function(k){ return k.familie==='ki'; }).length===1);
var z=sim(61), spaet=L.reihenfolge(kM,{},3).map(function(k){ return k.name; });
var rg=L.kampagneAuto(z,3,V.markiere(grund,kiGut),{},3,{ vorrang:['prod(u2,u7)'] });
u.pruef('Vorrang: der Vorschlag steht an erster Stelle der Reihe', rg.versucht[0]==='prod(u2,u7)');
var al=0; rg.protokoll.eintraege.forEach(function(e){ if(e.art==='registriert') al+=e.niveau; });
u.pruef('Gesamtalpha mit Vorrang hoechstens 5 % (gemessen '+(al*100).toFixed(2)+' %)', al<=0.05+1e-12);
var nullw=P.simulator({ seed:62, spiele:2500, klassen:3, roh:{ felder:F, reihen:S }, wahrheit:function(){ return 0; } });
var rn=L.kampagneAuto(nullw,3,V.markiere(grund,kiSchlecht),{},3,{ vorrang:kiSchlecht.map(function(k){ return k.name; }) });
u.pruef('Gegenprobe: schlechte Vorschlaege an erster Stelle in Welt ohne Signal: nichts gewaehlt', rn.gewaehlt.length===0 && rn.versucht[0]===kiSchlecht[0].name);

u.block('Messung: Vorrang fuer gute Vorschlaege hilft, fuer schlechte schadet nicht');
var gut=0, ohne=0, schlecht=0, falsch=0, N=8;
for(var s=0;s<N;s++){
  var zz=sim(70+s), kk=V.markiere(grund,kiGut), ks=V.markiere(grund,kiSchlecht);
  var o=L.kampagneAuto(zz,3,grund,{},s+1,{}), m=L.kampagneAuto(zz,3,kk,{},s+1,{ vorrang:['prod(u2,u7)'] }), b=L.kampagneAuto(zz,3,ks,{},s+1,{ vorrang:kiSchlecht.map(function(k){ return k.name; }) });
  if(o.gewaehlt.indexOf('prod(u2,u7)')>=0) ohne++; if(m.gewaehlt.indexOf('prod(u2,u7)')>=0) gut++; if(b.gewaehlt.indexOf('prod(u2,u7)')>=0) schlecht++;
  b.gewaehlt.concat(m.gewaehlt).forEach(function(n){ if(n!=='prod(u2,u7)' && !/u2|u7/.test(n)) falsch++; });
}
u.pruef('Wirksames Merkmal gefunden: ohne Vorschlag '+ohne+'/'+N+', mit gutem Vorschlag vorn '+gut+'/'+N+' (mindestens so oft)', gut>=ohne);
u.pruef('Gegenprobe: mit zwei schlechten Vorschlaegen vorn '+schlecht+'/'+N+' gefunden: hoechstens 2 weniger als ohne', schlecht>=ohne-2);
u.pruef('Keine falschen Funde durch Vorschlaege (gemessen '+falsch+')', falsch===0);

u.block('Aufruf und Ausfall');
var gesendet=null, ok=V.githubModels(async function(url,kopf,k){ gesendet={ url:url, kopf:kopf, k:k }; return { choices:[{ message:{ content:'{"merkmale":[]}' } }] }; },'TOKEN','openai/gpt-4o-mini');
var ant=await ok.holen('Frage');
u.pruef('Anfrage geht an die Models-Schnittstelle mit Token, Temperatur 0 und der Frage', /models\.github\.ai/.test(gesendet.url) && gesendet.kopf.Authorization==='Bearer TOKEN' && gesendet.k.temperature===0 && gesendet.k.messages[0].content==='Frage' && ant==='{"merkmale":[]}');
var aus=false; try{ await V.githubModels(async function(){ return { choices:[] }; },'T').holen('x'); }catch(e){ aus=/ohne Text/.test(e.message); }
u.pruef('Gegenprobe: Antwort ohne Text wirft einen Fehler, den Stufe 5 als Ausfall meldet', aus);
var W=require('../core/model/wissen_holen.js');
var rr=await W.beschaffen([{ schnitt:'a', wert:'b', klasse:0, richtung:'x', abweichung:0.1, spiele:100 }],[V.githubModels(async function(){ throw new Error('HTTP 429'); },'T')],{});
u.pruef('Gegenprobe: bei Fehler 429 laeuft der Core ohne Vorschlaege weiter (Fehler gemeldet, keine Hinweise)', rr.fehler.length===1 && rr.hinweise.length===0);
process.exit(u.bilanz()?1:0);
})();
