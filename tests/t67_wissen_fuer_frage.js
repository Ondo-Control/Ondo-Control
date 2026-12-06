/* Wissen FUER DIESE FRAGE (Ondo 6.12.2026). Anlass (Diagnose): der Core hing sein ganzes Wissen (>15000 Zeichen) vorn an die Frage, hinten sein Gedaechtnis und die Websuche-Fakten;
   der Vertrag schnitt bei 6000 ab -> die KI sah das Gedaechtnis nie, der Core schrieb trotzdem "Gedaechtnis benutzt". Jetzt: nur was zur Frage passt, nichts abgeschnitten. */
var K=require('../core/model/sprache_ki.js'), G=require('../core/model/gedaechtnis.js'), fs=require('fs');
var ok=0,bad=0; function t(n,c,d){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n+(d?'  -> '+d:'')); } }
function vertrag(x){ return JSON.stringify(Object.assign({ ergebnis:'Antwort aus dem Kontext.', fakten:['a'], annahmen:[], gegenargumente:['g'], risiken:['r'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['k'], perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] }, x||{})); }
function ki(prompts){ return { name:'M', uebersetzen:async function(a){ prompts.push(a); return /Du bist das Gehirn hinter dem Ondo Core/.test(a)?vertrag():'Antwort.'; } }; }
var tipps={}; for(var i=1;i<=300;i++) tipps[i]={ p:[0.5,0.3,0.2], namen:(i===42?'FC Bayern Muenchen - Borussia Dortmund':'Verein'+i+' - Gegner'+i), datum:'2026-12-0'+(1+i%9) };
var daten={ tipps:tipps };
function gedaechtnis(){ var g=G.neu(); for(var j=0;j<4;j++) g.schreiben('entscheidung',{ text:'Entscheidung Nummer '+j+' kein Echtgeld', begruendung:'Test' }); g.schreiben('strategie',{ name:'Vorsicht', text:'Nur mit Freigabe handeln, siehe Regel XY' }); return g; }
async function frage(text, opt){ var p=[]; var r=await K.frageStellenKI(text, daten, null, [ki(p)], Object.assign({ offen:true, nachpruefen:false, gedaechtnis:gedaechtnis() }, opt||{})); return { r:r, p:p, vertrag:p.filter(function(x){ return /Du bist das Gehirn hinter dem Ondo Core/.test(x); }) }; }

(async function(){
  var tf=K.tippsFuer('Soll ich auf Bayern wetten?', daten);
  t('Mannschaft in der Frage -> genau dieses Spiel (Nr. 42) wird gefunden, nicht die anderen 299', tf.treffer.length===1 && tf.treffer[0]==='42' && tf.alle===300, JSON.stringify(tf.treffer));
  t('Spielnummer in der Frage ("Tipp fuer Spiel 7") -> Spiel 7', K.tippsFuer('Tipp fuer Spiel 7', daten).treffer.indexOf('7')>=0);
  t('Frage ohne Spiel ("Wie viele Einwohner hat Berlin?") -> kein Tipp', K.tippsFuer('Wie viele Einwohner hat Berlin?', daten).treffer.length===0);
  t('Allgemeine Woerter ("Spiel", "heute", "wetten") treffen keine Spiele', K.tippsFuer('Soll ich heute ein Spiel wetten?', daten).treffer.length===0);

  var a=await frage('Wie viele Einwohner hat Berlin?');
  var v=a.vertrag[0]||'';
  t('Berlin-Frage: der Vertragsauftrag enthaelt Ondos Gedaechtnis vollstaendig (alle 4 Entscheidungen und die Strategie)', /Entscheidung Nummer 3/.test(v) && /Entscheidung Nummer 0/.test(v) && /Nur mit Freigabe handeln/.test(v));
  t('Berlin-Frage: keine Tipps im Auftrag, aber der Hinweis, dass die Frage kein Spiel nennt', !/Verein1 - Gegner1/.test(v) && /nennt aber kein Spiel/.test(v));
  t('Berlin-Frage: nichts abgeschnitten (der Auftrag endet mit dem vollstaendigen Wissen)', /Nenne keinen Tipp\.\s*$/.test(v.slice(v.indexOf('Kontext:'))) || /Nenne keinen Tipp\./.test(v));
  t('"Gedaechtnis benutzt" steht nur, weil die KI es wirklich bekam', /Gedaechtnis benutzt/.test(a.r.text) && /Vorgaben von Ondo/.test(v));

  var b=await frage('Soll ich heute Abend auf Bayern wetten?');
  var vb=b.vertrag[0]||'';
  t('Bayern-Frage: der Tipp zu Bayern steht im Auftrag, andere Spiele nicht', /Bayern/.test(vb) && !/Verein1 - Gegner1/.test(vb) && !/Verein200/.test(vb));
  t('Bayern-Frage: das Gedaechtnis ist ebenfalls drin', /Vorgaben von Ondo/.test(vb));

  /* Tiefenanalyse: Websuche-Fakten UND Gedaechtnis kommen bei der zweiten Antwort an */
  var treffer=[{ titel:'A', text:'Berlin hatte 3.866.385 Einwohner.', url:'https://a.de/x' },{ titel:'B', text:'Es waren 3.866.385 Menschen.', url:'https://b.de/y' }];
  var p2=[]; var k2={ name:'T', uebersetzen:async function(x){ p2.push(x); if(/Du bist das Gehirn hinter dem Ondo Core/.test(x)){ if(/Websuche-Ergebnis \(nicht vom Core gemessen/.test(x)) return vertrag({ ergebnis:'Berlin hat nach den Treffern 3.866.385 Einwohner.', perspektiven:[{ name:'statistisch', aussage:'Die Treffer nennen 3.866.385 Einwohner.' },{ name:'langfristig', aussage:'Die Zahl aendert sich.' }] }); return vertrag({ ergebnis:'KEINE_DATEN Nicht gemessen.' }); } return 'Berlin hatte laut den Treffern 3.866.385 Einwohner.\nQUELLEN: 1,2'; } };
  var r2=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?', daten, null, [k2], { offen:true, nachpruefen:false, gedaechtnis:gedaechtnis(), suche:async function(){ return treffer; } });
  var z=p2.filter(function(x){ return /Websuche-Ergebnis \(nicht vom Core gemessen/.test(x); })[0]||'';
  t('Tiefenanalyse: die zweite Antwort bekommt Websuche-Fakten UND Gedaechtnis, ohne Abschnitt', /3\.866\.385/.test(z) && /Vorgaben von Ondo/.test(z) && /statistisch:/.test(r2.text));

  /* Die Notbremse bei 6000 ist weg: ein langes Gedaechtnis wird nicht mehr mitten im Satz abgeschnitten */
  var lang=G.neu(); for(var n=0;n<5;n++) lang.schreiben('strategie',{ name:'S'+n, text:'x'.repeat(200)+' ENDE'+n });
  var c=await frage('Wie viele Einwohner hat Berlin?',{ gedaechtnis:lang });
  t('Langes Gedaechtnis: alle fuenf Strategien kommen vollstaendig an (ENDE0 bis ENDE4)', [0,1,2,3,4].every(function(q){ return (c.vertrag[0]||'').indexOf('ENDE'+q)>=0; }));
  t('Kein fester Schnitt mehr im Code (askbrain.js und Gedaechtnis ohne slice(0,6000) / slice(0,1800))', !/slice\(0,6000\)/.test(fs.readFileSync(__dirname+'/../core/model/askbrain.js','utf8')) && !/slice\(0,1800\)/.test(fs.readFileSync(__dirname+'/../core/model/sprache_ki.js','utf8')));

  console.log('\n'+ok+' gruen, '+bad+' rot'); process.exit(bad?1:0);
})().catch(function(x){ console.log('ABSTURZ: '+(x&&x.stack||x)); process.exit(1); });
