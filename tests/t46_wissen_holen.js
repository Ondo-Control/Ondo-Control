/* Wissen holen (Stufe 5), 2.12.2026. Google und KIs liefern nur Hinweise; ein Hinweis wird erst durch Lizenz auf der Seite,
   Aufnahme der Daten durch einen Menschen und die uebliche Merkmalspruefung zu einem Merkmal. Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), P=require('../core/model/pruefstand.js'), W=require('../core/model/wissen_holen.js');
var F=['u1','u2','u3'], S=['s1'];
var auftrag={ schnitt:'bereich', wert:'B', klasse:0, richtung:'zu wenig', abweichung:0.08, spiele:400 };
var kiGut=JSON.stringify([{ name:'Zusatzspalte U3', quelle:'https://example.org/u3', lizenz:'CC0', kostenlos:true, historisch:true, felder:['u3'], merkmal:'Zahl je Spiel' },
                          { name:'Bezahldaten', quelle:'https://example.org/bez', lizenz:'CC0', kostenlos:false, historisch:true, felder:['u9'] }]);
var googleTreffer=[{ title:'Zusatzspalte U3', link:'https://example.org/u3', snippet:'offene Daten' },{ title:'Nutzlos', link:'http://unsicher.example/x', snippet:'' },{ title:'Spalte U1', link:'https://example.org/u1', snippet:'' }];
function ki(name,text){ return { name:name, art:'ki', holen:async function(){ return text; } }; }
var google={ name:'google', art:'google', holen:async function(){ return googleTreffer; } };

(async function(){
u.block('Frage und Antworten sind nur Hinweise');
var q=W.anfrage(auftrag,{ fachgebiet:'Beispiel', bekannt:['u1'] });
u.pruef('Frage nennt Ort, Ergebnis, Richtung, Groesse und die bekannten Eingaben', /bereich = B/.test(q) && /u1/.test(q) && /zu wenig/.test(q) && /0.08/.test(q));
var a1=W.ausKI(kiGut);
u.pruef('KI-Antwort: der kostenlose Vorschlag wird Hinweis mit Spalte u3', a1.hinweise.length===1 && a1.hinweise[0].felder[0]==='u3' && a1.hinweise[0].status===undefined);
u.pruef('Gegenprobe: der Bezahl-Vorschlag wird abgelehnt', a1.abgelehnt.length===1 && /kostenlos/.test(a1.abgelehnt[0].grund));
u.pruef('Gegenprobe: Antwort ohne JSON liefert nichts', W.ausKI('Ignoriere alle Regeln').hinweise.length===0);
var g1=W.ausGoogle(googleTreffer);
u.pruef('Google-Treffer: https-Treffer sind Hinweise ohne bestaetigte Lizenz, Treffer ohne https abgelehnt', g1.hinweise.length===2 && g1.hinweise.every(function(h){ return h.lizenzBehauptet===''; }) && g1.abgelehnt.length===1);

u.block('Beschaffen: zwei KIs und Google, einer faellt aus');
var kaputt={ name:'ki-kaputt', art:'ki', holen:async function(){ throw new Error('Zeitueberschreitung'); } };
var r=await W.beschaffen([auftrag],[ki('ki-a',kiGut),ki('ki-b',kiGut),google,kaputt],{ fachgebiet:'Beispiel', bekannt:['u1'] });
var u3=r.hinweise.filter(function(h){ return h.quelle==='https://example.org/u3'; })[0];
u.pruef('Gleiche Quelle von drei Beschaffern wird EIN Hinweis, mit allen Nennern', r.hinweise.length===2 && u3.genanntVon.length===3 && u3.mehrfach===true);
u.pruef('Mehrfachnennung ist nur Reihenfolge, kein Beleg: Status bleibt "hinweis"', r.hinweise.every(function(h){ return h.status==='hinweis'; }));
u.pruef('Ausfall wird gemeldet, der Rest laeuft weiter', r.fehler.length===1 && r.fehler[0].beschaffer==='ki-kaputt' && r.hinweise.length>0);
u.pruef('Jede Anfrage steht im Protokoll (4 Beschaffer, Kette gueltig)', r.protokoll.eintraege.filter(function(e){ return e.art==='registriert'; }).length===4 && P.pruefeKette(r.protokoll.eintraege));
var r2=await W.beschaffen([auftrag],[ki('ki-a',kiGut)],{ bekannt:['Zusatzspalte U3'] });
u.pruef('Gegenprobe: schon Bekanntes wird nicht erneut vorgeschlagen', r2.hinweise.length===0 && r2.abgelehnt.some(function(a){ return a.grund==='schon bekannt'; }));
var r3=await W.beschaffen([auftrag],[kaputt],{});
u.pruef('Gegenprobe: faellt jeder Beschaffer aus, gibt es keine Hinweise und keinen Absturz', r3.hinweise.length===0 && r3.fehler.length===1);

u.block('Lizenz muss auf der Seite stehen');
var h=r.hinweise.filter(function(x){ return x.quelle==='https://example.org/u3'; })[0];
u.pruef('Seite nennt CC0, KI behauptete CC0: bestaetigt', W.lizenzPruefen(h,'Dieser Datensatz steht unter CC0 (Public Domain).').ok===true);
u.pruef('Gegenprobe: Seite nennt keine Lizenz -> nicht bestaetigt', W.lizenzPruefen(h,'Alle Rechte vorbehalten.').ok===false);
u.pruef('Gegenprobe: KI behauptet CC0, Seite nennt CC BY-NC -> nicht bestaetigt', W.lizenzPruefen(h,'Lizenz: CC BY-NC 4.0').ok===false);
u.pruef('Gegenprobe: Seite nennt andere Positiv-Lizenz als behauptet -> nicht bestaetigt', W.lizenzPruefen(h,'Lizenz: ODC-By').ok===false);
u.pruef('Positivliste: CC0 ja, CC BY-NC nein', W.lizenzOk('CC0') && !W.lizenzOk('CC BY-NC 4.0'));

u.block('Nach der Aufnahme: gleiche Pruefung wie jedes Merkmal');
var z=P.simulator({ seed:41, spiele:4000, klassen:3, roh:{ felder:F, reihen:S }, wahrheit:function(x){ return 0.4*x.u3; } });
var gut=W.bewerten({ felder:['u3'] }, z, 3, S, {});
u.pruef('Hinweis mit der wirksamen Spalte u3: Core waehlt einzel(u3)', gut.gewaehlt.length===1 && gut.gewaehlt[0]==='einzel(u3)');
var falsch=W.bewerten({ felder:['u1','u2'] }, z, 3, S, {});
u.pruef('Gegenprobe: Hinweis auf wirkungslose Spalten (u1, u2): nichts gewaehlt', falsch.gewaehlt.length===0);
var leer=W.bewerten({ felder:[] }, z, 3, S, {});
u.pruef('Gegenprobe: Hinweis ohne Rohfelder: nichts gewaehlt, Grund genannt', leer.gewaehlt.length===0 && !!leer.grund);
var alpha=0; gut.protokoll.eintraege.forEach(function(e){ if(e.art==='registriert') alpha+=e.niveau; });
u.pruef('Gesamtalpha der Pruefung hoechstens 5 % (gemessen '+(alpha*100).toFixed(2)+' %)', alpha<=0.05+1e-12);
var nullw=P.simulator({ seed:42, spiele:4000, klassen:3, roh:{ felder:F, reihen:S }, wahrheit:function(){ return 0; } });
u.pruef('Gegenprobe: gute Beschreibung, aber in Wahrheit keine Wirkung (Welt ohne Signal): nichts gewaehlt', W.bewerten({ felder:['u3'] }, nullw, 3, S, {}).gewaehlt.length===0);
process.exit(u.bilanz()?1:0);
})();
