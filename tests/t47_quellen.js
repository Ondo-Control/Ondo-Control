/* Quellen (Stufe 5b), 2.12.2026: vier Abrufer gegen aufgezeichnete Antworten (kein Netz). Jede Pruefung hat eine Gegenprobe. */
var u=require('./umgebung.js'), Q=require('../core/model/quellen.js'), W=require('../core/model/wissen_holen.js');
var auftrag={ schnitt:'bereich', wert:'B', klasse:0, richtung:'zu wenig', abweichung:0.08, spiele:400 }, ctx={ fachgebiet:'football', bekannt:[] };
var ZEN={ hits:{ hits:[
  { metadata:{ title:'La Liga Ergebnisse', license:{ id:'cc-by-sa-4.0' }, description:'<p>x</p>' }, links:{ self_html:'https://zenodo.org/records/1' } },
  { metadata:{ title:'Club-Daten', license:{ id:'cc-zero' }, description:'Daten' }, links:{ self_html:'https://zenodo.org/records/2' } },
  { metadata:{ title:'Extreme', license:{ id:'cc-by-4.0' } }, links:{ self_html:'https://zenodo.org/records/3' } } ] } };
var GH={ items:[ { full_name:'a/b', html_url:'https://github.com/a/b', license:{ spdx_id:'CC0-1.0' }, description:'d' }, { full_name:'c/d', html_url:'https://github.com/c/d', license:null, description:'' } ] };
var WD={ search:[ { id:'Q1', label:'stadium', description:'place' } ] };
var OA={ results:[ { id:'https://openalex.org/W1', display_name:'Paper', publication_year:2020 } ] };
var urls=[];
function holer(url){ urls.push(url); return Promise.resolve(/zenodo/.test(url)?ZEN:/github/.test(url)?GH:/wikidata/.test(url)?WD:OA); }
(async function(){
u.block('Jeder Abrufer gegen aufgezeichnete Antwort');
var z=W.ausGoogle(await Q.zenodo(holer).holen('',auftrag,ctx));
u.pruef('Zenodo: CC0 ("cc-zero") und CC BY 4.0 werden Hinweise', z.hinweise.length===2 && z.hinweise.map(function(h){ return h.quelle; }).join()==='https://zenodo.org/records/2,https://zenodo.org/records/3');
u.pruef('Gegenprobe Zenodo: CC BY-SA 4.0 (Share-alike) wird abgelehnt', z.abgelehnt.length===1 && /Positivliste/.test(z.abgelehnt[0].grund));
var g=W.ausGoogle(await Q.github(holer).holen('',auftrag,ctx));
u.pruef('GitHub: SPDX CC0-1.0 wird Hinweis; es wird je Lizenz einmal gesucht (2 Abrufe)', g.hinweise.some(function(h){ return h.quelle==='https://github.com/a/b'; }) && urls.filter(function(x){ return /github/.test(x); }).length===2);
u.pruef('Gegenprobe GitHub: Projekt ohne Lizenzangabe bleibt Hinweis OHNE Lizenz (nie als lizenziert gefuehrt)', g.hinweise.some(function(h){ return h.quelle==='https://github.com/c/d' && h.lizenzBehauptet===''; }));
var w=W.ausGoogle(await Q.wikidata(holer).holen('',auftrag,ctx));
u.pruef('Wikidata: Hinweis mit Lizenz CC0', w.hinweise.length===1 && w.hinweise[0].lizenzBehauptet==='CC0');
var o=W.ausGoogle(await Q.openalex(holer).holen('',auftrag,ctx));
u.pruef('OpenAlex: Hinweis nur als Literatur gekennzeichnet', o.hinweise.length===1 && o.hinweise[0].nurLiteratur===true);
u.pruef('Gegenprobe: Literaturhinweis wird nie zum Merkmal (bewerten sagt nichts gewaehlt, Grund genannt)', W.bewerten(Object.assign({}, o.hinweise[0], { felder:['u3'] }), [], 3, [], {}).grund==='nur Literaturhinweis, keine Daten');
u.pruef('Suchwort kommt aus Fachgebiet und Ort (football bereich); Vorrang fuer Suchwoerter vom Fachmodul', W.suchwort(auftrag,ctx)==='football bereich' && W.suchwort(auftrag,{ suchwoerter:['a','b'] })==='a b');

u.block('Zusammen mit Beschaffen');
var r=await W.beschaffen([auftrag], Q.alle(holer), ctx);
u.pruef('Vier Quellen im Protokoll, Hinweise zusammengefuehrt, keine Fehler', r.protokoll.eintraege.filter(function(e){ return e.art==='registriert'; }).length===4 && r.hinweise.length>=5 && r.fehler.length===0);
u.pruef('Alle Hinweise haben Status "hinweis" (nichts ist belegt)', r.hinweise.every(function(h){ return h.status==='hinweis'; }));
var down=Q.alle(function(){ return Promise.reject(new Error('HTTP 429 von x')); });
var r2=await W.beschaffen([auftrag], down, ctx);
u.pruef('Gegenprobe: alle Quellen geben Fehler -> 4 Fehler gemeldet, kein Absturz, keine Hinweise', r2.fehler.length===4 && r2.hinweise.length===0);
var teil=Q.alle(function(url){ return /zenodo/.test(url)?Promise.reject(new Error('HTTP 503')):holer(url); });
var r3=await W.beschaffen([auftrag], teil, ctx);
u.pruef('Gegenprobe: faellt eine Quelle aus, liefern die anderen weiter', r3.fehler.length===1 && r3.fehler[0].beschaffer==='zenodo' && r3.hinweise.length>=3);
process.exit(u.bilanz()?1:0);
})();
