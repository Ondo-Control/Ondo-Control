/* Diagnose (Ondo 6.12.2026): ein kopierbarer Bericht aus Selbsttest, Live-Test und Protokoll. Geprueft wird mit den ECHTEN Modulen und der ECHTEN Seite (Node-vm);
   Gegenproben: ein kaputtes Modul muss im Bericht als FEHLER stehen, ein Schluessel darf nie im Bericht stehen, der Rueckfall der Tiefenanalyse nennt seinen Grund. */
var fs=require('fs'), vm=require('vm'), path=require('path');
var ROOT=path.join(__dirname,'..','core')+path.sep, P=ROOT+'model/';
var ok=0,bad=0; function t(n,c,d){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n+(d?'  -> '+d:'')); } }
var L={Sprache:'sprache.js',SprechenDaten:'sprechen_daten.js',Rechnen:'rechnen.js',Grundsaetze:'grundsaetze.js',Zeit:'zeit.js',Laeufer:'laeufer.js',CoreRegeln:'../regeln.js',AskBrain:'askbrain.js',Freigabe:'freigabe.js',Anbieter:'anbieter.js',QuellenRegister:'quellenregister.js',Gedaechtnis:'gedaechtnis.js',Regelschreiber:'regelschreiber.js',Denken:'denken.js',SpracheKI:'sprache_ki.js',Handeln:'handeln.js',Anbindung:'anbindung.js',Sync:'sync.js'};
var env={ regelText:fs.readFileSync(ROOT+'REGELN.md','utf8') }; Object.keys(L).forEach(function(k){ env[k]=require(P+L[k]); });
var D=require(P+'diagnose.js');
function fehler(e){ return e.filter(function(x){ return !x.ok; }); }
function vertrag(x){ return Object.assign({ ergebnis:'Antwort.', fakten:['a'], annahmen:[], gegenargumente:['g'], risiken:['r'], vertrauen:'MITTEL', vertrauen_gruende:['+ a','- b'], quellen:['k'] }, x||{}); }

(async function(){
  /* 1) alle echten Module gruen */
  var e=await D.selbsttest(env);
  t('Selbsttest mit den echten Modulen: alles gruen ('+e.length+' Pruefungen)', e.length>=35 && fehler(e).length===0, fehler(e).map(function(x){ return x.name+': '+x.detail; }).join(' | '));
  t('Jede Pruefung hat Gruppe, Name und Zeit', e.every(function(x){ return x.gruppe && x.name && typeof x.ms==='number'; }));
  var gr={}; e.forEach(function(x){ gr[x.gruppe]=1; });
  t('Alle Bereiche kommen vor (Module, Rechnen, Zeit, Gedaechtnis, Regeln, Freigabe, Vertrag, Decision Layer, Tiefenanalyse, Quellenregister, Denken, Anbieter, Handeln, Anbindung, Sync)',
    ['Module','Rechnen','Zeit','Gedaechtnis','Regeln','Freigabe','Vertrag','Decision Layer','Tiefenanalyse','Quellenregister','Denken','Anbieter','Handeln','Anbindung','Sync'].every(function(g){ return gr[g]; }));

  /* 2) Mutanten: ein kaputtes Modul muss rot werden */
  async function mutant(name, kaputt, erwartetGruppe){
    var rest=kaputt(); var r=await D.selbsttest(env); rest(); var f=fehler(r);
    t('Mutant '+name+': der Selbsttest wird rot ('+erwartetGruppe+')', f.some(function(x){ return x.gruppe===erwartetGruppe; }), f.map(function(x){ return x.gruppe; }).join(','));
  }
  await mutant('Rechnen liefert nichts', function(){ var o=env.Rechnen.rechne; env.Rechnen.rechne=function(){ return null; }; return function(){ env.Rechnen.rechne=o; }; }, 'Rechnen');
  await mutant('Freigabe erkennt Ja immer', function(){ var o=env.Freigabe.istJa; env.Freigabe.istJa=function(){ return true; }; return function(){ env.Freigabe.istJa=o; }; }, 'Freigabe');
  await mutant('Gedaechtnis liest nichts', function(){ var o=env.Gedaechtnis.neu; env.Gedaechtnis.neu=function(){ var g=o.apply(this,arguments); g.lesen=function(){ return []; }; return g; }; return function(){ env.Gedaechtnis.neu=o; }; }, 'Gedaechtnis');
  await mutant('Handeln fuehrt aus, obwohl aus', function(){ var o=env.Handeln.neu; env.Handeln.neu=function(){ return { status:function(){ return { ein:true }; }, ausfuehren:async function(){ return { ok:true }; } }; }; return function(){ env.Handeln.neu=o; }; }, 'Handeln');
  await mutant('Decision Layer: die Tür liefert nur Geplapper ohne Pflichtfelder', function(){ var o=env.AskBrain.fragen; env.AskBrain.fragen=async function(){ return { ok:true, name:'M', antwort:{ ergebnis:'Kaufen!', vertrauen:'HOCH', gegenargumente:[], risiken:[] }, text:'Kaufen!' }; }; return function(){ env.AskBrain.fragen=o; }; }, 'Decision Layer');
  var fehltMod=Object.assign({}, env); delete fehltMod.Sync; var rf=await D.selbsttest(fehltMod);
  t('Fehlt ein Modul (Skript nicht angekommen): "NICHT GELADEN" im Bericht', fehler(rf).some(function(x){ return x.name==='Sync' && /NICHT GELADEN/.test(x.detail); }));
  var halb=Object.assign({}, env, { Freigabe:{ istJa:env.Freigabe.istJa } }); var rh=await D.selbsttest(halb);
  t('Fehlen Funktionen (aelteres Skript): sie werden einzeln genannt', fehler(rh).some(function(x){ return x.name==='Freigabe' && /entscheiden/.test(x.detail); }));
  var ra=await D.selbsttest({}); t('Leere Umgebung: stuerzt nicht ab, meldet alle Module als nicht geladen', fehler(ra).length>=18);

  /* 3) Ausnahme in einer Pruefung wird FEHLER mit Text, bricht die Diagnose nicht ab */
  var o1=env.Rechnen.rechne; env.Rechnen.rechne=function(){ throw new Error('kaputt!'); }; var rx=await D.selbsttest(env); env.Rechnen.rechne=o1;
  t('Ausnahme in einer Pruefung: FEHLER mit Text, alle anderen laufen weiter', fehler(rx).some(function(x){ return /kaputt!/.test(x.detail); }) && rx.length>=35);

  /* 4) Schluessel nie im Bericht */
  var GEHEIM='ABCDEFGH-1234567890-GEHEIM';
  var b=D.bericht({ info:{ zeit:'z', geraet:'g '+GEHEIM }, selbst:[{ gruppe:'x', name:'n '+GEHEIM, ok:false, detail:'Fehler mit key='+GEHEIM, ms:5 }], protokoll:[{ zeit:'2026-12-06T10:00:00Z', frage:'f '+GEHEIM, text:'AIzaSyA1234567890123456789012345', bericht:['gsk_abcdefghijklmnopqrstuvwxyz1234'] }] }, [GEHEIM]);
  t('Bericht: bekannter Schluessel ueberall entfernt', b.indexOf(GEHEIM)<0 && /Schluessel entfernt/.test(b));
  t('Bericht: Schluessel-Muster (AIza..., gsk_...) auch ohne Kenntnis entfernt', !/AIzaSy|gsk_abc/.test(b));
  t('Bericht: Kopf, Ergebnis und Ende vorhanden', /=== ONDO CORE DIAGNOSE/.test(b) && /ERGEBNIS: 0 von 1/.test(b) && /=== ENDE ===/.test(b));
  t('Bericht: Fehler stehen zuerst in einem eigenen Abschnitt', /--- FEHLER \(zuerst\) ---/.test(b));
  var bm=D.bericht({ selbst:[{ gruppe:'x', name:'n', ok:true, detail:'', ms:1 }] }, ['AAAAAA']); t('Bericht ohne Fehler: kein Fehlerabschnitt', !/FEHLER \(zuerst\)/.test(bm) && /1 von 1 Pruefungen bestanden/.test(bm));

  /* 5) live() mit Attrappen: Anbieter-Fehler stehen mit Text im Bericht, nichts bricht ab */
  var senden=async function(u){ throw new Error('HTTP 429 (Kontingent)'); }, holen=async function(){ throw new Error('HTTP 503'); };
  var lv=await D.live(env,{ tokens:{ google:'FAKE-G', groq:'FAKE-Q', tavily:'FAKE-T' }, senden:senden, holenJson:holen, daten:{} });
  var anb=lv.eintraege.filter(function(x){ return x.gruppe==='Live Anbieter' && !x.info; });
  t('Live: alle Anbieter fallen aus -> je ein FEHLER mit dem Grund, kein Abbruch', anb.length>=2 && anb.every(function(x){ return !x.ok && /429/.test(x.detail); }), JSON.stringify(anb.map(function(x){ return x.detail; })));
  t('Live: Tavily und Wikipedia-Fehler stehen mit Grund da', lv.eintraege.filter(function(x){ return x.gruppe==='Live Quellen' && !x.ok; }).length===2);
  t('Live: die zwei Core-Laeufe laufen trotzdem und zeigen ALLE Schritte (nichts gefiltert)', lv.laeufe.length===2 && lv.laeufe.every(function(l){ return Array.isArray(l.bericht) && l.bericht.length>0; }), JSON.stringify(lv.laeufe.map(function(l){ return l.bericht.length; })));
  var lb=D.bericht({ selbst:[], live:lv, protokoll:[] }, ['FAKE-G','FAKE-Q','FAKE-T']);
  t('Live-Bericht: enthaelt "Core-Lauf im Detail" mit nummerierten Schritten und keine Schluessel', /Core-Lauf im Detail: Tiefenanalyse/.test(lb) && /\n  1\. /.test(lb) && !/FAKE-[GQT]/.test(lb));
  var kein=await D.live(env,{ tokens:{}, senden:senden, holenJson:holen, daten:{} });
  t('Live ohne Schluessel: Anbieter werden uebersprungen (INFO), kein Fehler', kein.eintraege.filter(function(x){ return x.gruppe==='Live Anbieter'; }).every(function(x){ return x.info && x.ok; }) && kein.laeufe.length===0);

  /* 6) Der Rueckfall der Tiefenanalyse nennt seinen Grund (Anlass: Handytest Berlin 6.12.) */
  var K=env.SpracheKI, treffer=[{ titel:'A', text:'Berlin hatte 3.866.385 Einwohner.', url:'https://a.de/x' },{ titel:'B', text:'Es waren 3.866.385 Menschen.', url:'https://b.de/y' }];
  function ki(zweite){ return { name:'T', uebersetzen:async function(a){ if(/Du bist das Gehirn hinter dem Ondo Core/.test(a)){ if(/Websuche-Ergebnis \(nicht vom Core gemessen/.test(a)) return JSON.stringify(zweite); return JSON.stringify(vertrag({ ergebnis:'KEINE_DATEN Nicht gemessen.', perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] })); } return 'Berlin hatte laut den Treffern 3.866.385 Einwohner.\nQUELLEN: 1,2'; } }; }
  async function lauf(zweite){ var r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',{},null,[ki(zweite)],{ offen:true, nachpruefen:false, suche:async function(){ return treffer; } }); return (r.bericht||[]).filter(function(x){ return x.name==='Tiefenanalyse'; }).map(function(x){ return x.ergebnis; }).join(' '); }
  var g1=await lauf(vertrag({ ergebnis:'Berlin hat etwa 3,9 Millionen Einwohner.', perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] }));
  t('Rueckfall wegen fremder Zahl: der Bericht nennt Feld und Zahl', /Grund: Zahlen nicht aus Wissen\/Websuche: ergebnis: 3,9/.test(g1) || /Grund: .*3[,.]9/.test(g1), g1);
  var g2=await lauf(vertrag({ ergebnis:'KEINE_DATEN Ich weiss es nicht.', perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] }));
  t('Rueckfall wegen KEINE_DATEN: der Bericht nennt es', /KEINE_DATEN/.test(g2) && /Grund/.test(g2), g2);
  var g3=await lauf({ nur:'Muell' });
  t('Rueckfall wegen unbrauchbarer Vertragsantwort: der Bericht nennt die Ablehnung', /Grund: zweite Vertragsantwort abgelehnt/.test(g3), g3);

  /* 6b) Anlass Diagnose 6.12.: die KI meldete trotz Websuche-Fakten KEINE_DATEN. Die zweite Aufgabe muss die Fakten ausdruecklich als Wissen benennen. */
  var kz={ name:'Z', uebersetzen:async function(a){ if(/Du bist das Gehirn hinter dem Ondo Core/.test(a)){ if(/Websuche-Ergebnis \(nicht vom Core gemessen/.test(a)){ if(!/Beginne NICHT mit KEINE_DATEN/.test(a)) return JSON.stringify(vertrag({ ergebnis:'KEINE_DATEN Nicht gemessen.', perspektiven:PERS2 })); return JSON.stringify(vertrag({ ergebnis:'Berlin hat nach den Treffern 3.866.385 Einwohner.', perspektiven:PERS2 })); } return JSON.stringify(vertrag({ ergebnis:'KEINE_DATEN Nicht gemessen.', perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] })); } return 'Berlin hatte laut den Treffern 3.866.385 Einwohner.\nQUELLEN: 1,2'; } };
  var PERS2=[{ name:'statistisch', aussage:'Die Treffer nennen 3.866.385 Einwohner.' },{ name:'langfristig', aussage:'Die Zahl aendert sich mit der Zeit.' }];
  var rz=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',{},null,[kz],{ offen:true, nachpruefen:false, suche:async function(){ return treffer; } });
  t('Tiefenanalyse: die zweite Aufgabe sagt der KI, dass die Websuche-Fakten Wissen sind (sonst KEINE_DATEN, nur Websuche)', /statistisch:/.test(rz.text) && /langfristig:/.test(rz.text), rz.text.slice(0,200));

  /* 6c) Ursache vom 6.12. (Diagnose): mein Wissen ist >15000 Zeichen, der Vertrag schneidet bei 6000 ab -> die Websuche-Fakten hinten gingen verloren. */
  var kl={ name:'L', uebersetzen:async function(a){ if(/Du bist das Gehirn hinter dem Ondo Core/.test(a)){ var kont=a.slice(a.indexOf('Kontext:\n')); if(/Websuche-Ergebnis \(nicht vom Core gemessen/.test(a) && a.length>0){ if(kont.indexOf('3.866.385')<0) return JSON.stringify(vertrag({ ergebnis:'KEINE_DATEN Nicht gemessen.', perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] })); return JSON.stringify(vertrag({ ergebnis:'Berlin hat nach den Treffern 3.866.385 Einwohner.', perspektiven:PERS2 })); } return JSON.stringify(vertrag({ ergebnis:'KEINE_DATEN Nicht gemessen.', perspektiven:[{ name:'a', aussage:'x' },{ name:'b', aussage:'y' }] })); } return 'Berlin hatte laut den Treffern 3.866.385 Einwohner.\nQUELLEN: 1,2'; } };
  var grossDaten=(function(){ var tipps={}; for(var q=1;q<=400;q++) tipps[q]={ p:[0.5,0.3,0.2], namen:'Mannschaft '+q+' - Gegner '+q }; return { tipps:tipps }; })();
  var rl=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',grossDaten,null,[kl],{ offen:true, nachpruefen:false, suche:async function(){ return treffer; } });
  t('Tiefenanalyse mit sehr grossem Wissen: die Websuche-Fakten werden nicht abgeschnitten (Sichtweisen kommen)', K.wissen(grossDaten).length>6000 && /statistisch:/.test(rl.text), K.wissen(grossDaten).length+' / '+rl.text.slice(0,160));

  /* 7) Protokoll */
  var mem={}, sp={ getItem:function(k){ return k in mem?mem[k]:null; }, setItem:function(k,v){ mem[k]=String(v); } };
  var p=D.protokoll(3,sp,'pk'); for(var i=0;i<5;i++) p.eintragen('Frage '+i,{ art:'offen', text:'Antwort '+i, bericht:[{ name:'Plan', ergebnis:'ok' }], vertrauen:'MITTEL' },100);
  p.eintragen('kaputt',null,50,'Zeitgrenze');
  t('Protokoll behaelt nur die letzten Eintraege, auch Fehler', p.liste().length===3 && p.liste()[2].fehler==='Zeitgrenze' && p.liste()[0].frage==='Frage 3');
  t('Protokoll ueberlebt ein Neuladen der Seite (localStorage)', D.protokoll(3,sp,'pk').liste().length===3);
  var ps=D.protokoll(3,{ getItem:function(){ throw new Error('gesperrt'); }, setItem:function(){ throw new Error('gesperrt'); } },'pk'); ps.eintragen('x',{ text:'y' },1);
  t('Gesperrter Speicher: das Protokoll arbeitet im Arbeitsspeicher weiter, kein Absturz', ps.liste().length===1);

  /* 8) Die ECHTE Seite */
  var src=fs.readFileSync(__dirname+'/t64_seite_senden.js','utf8'); var i0=src.indexOf('function seite('), i1=src.indexOf('\n}\n',i0)+3;
  var seiteSrc=src.slice(i0,i1); var HTML=fs.readFileSync(ROOT+'sprechen.html','utf8');
  var seite=new Function('fs','vm','ROOT','HTML','Promise','setTimeout', seiteSrc+'\nreturn seite;')(fs,vm,ROOT,HTML,Promise,setTimeout);
  var S=seite(401,true); await new Promise(function(r){ setTimeout(r,300); });
  S.ctx.navigator={ userAgent:'TestGeraet', onLine:true }; S.ctx.location={ href:'https://x.test/core/sprechen.html?a=1' }; S.el('dbericht').style={};
  t('Seite mit Diagnose laedt ohne Fehler', S.fehler.length===0, S.fehler.join('|'));
  t('Die Seite hat die Knoepfe und das Berichtsfeld', ['dsb','dki','dcp','dbericht'].every(function(id){ return /id="'+id+'"/.test(HTML)||new RegExp('id="'+id+'"').test(HTML); }) && /<script src="model\/diagnose\.js\?v=/.test(HTML) && /<script src="model\/sync\.js\?v=/.test(HTML));
  await S.senden('hilfe');
  await S.senden('Merke Entscheidung: Kein Echtgeld weil Test');
  var gedVor=JSON.parse(S.ctx.localStorage.getItem('ondoCoreGedaechtnis')||'null');
  S.el('dsb').onclick(); await new Promise(function(r){ setTimeout(r,2500); });
  var tx=S.el('dbericht').value;
  t('Knopf "Diagnose (ohne KI)": Bericht im Feld, alle Pruefungen bestanden', /=== ONDO CORE DIAGNOSE/.test(tx) && /Pruefungen bestanden\s*\(nur Selbsttest/.test(tx) && !/\nFEHLER /.test(tx), tx.slice(0,600));
  t('Bericht: Umgebung der Seite steht drin (Geraet, Speicher, Regeln, Schluessel nur ja/nein)', /Geraet: TestGeraet/.test(tx) && /localStorage schreibbar/.test(tx) && /REGELN\.md geladen/.test(tx) && /google: ja, groq: ja, openrouter: nein, tavily: nein/.test(tx));
  t('Bericht: die letzten Antworten der Seite stehen im Protokoll ("hilfe", "Merke Entscheidung")', /\* \d\d:\d\d:\d\d \| hilfe \|/.test(tx) && /Merke Entscheidung/.test(tx));
  t('Bericht: kein Schluessel im Text', !/FAKE-[GQ]/.test(tx));
  var gedNach=JSON.parse(S.ctx.localStorage.getItem('ondoCoreGedaechtnis')||'null');
  t('Die Diagnose aendert das echte Gedaechtnis nicht', JSON.stringify(gedVor)===JSON.stringify(gedNach));
  S.el('dki').onclick(); await new Promise(function(r){ setTimeout(r,6000); });
  var tk=S.el('dbericht').value;
  t('Knopf "Diagnose mit KI": Live-Abschnitte da, Anbieterfehler (HTTP 401) stehen mit Grund, kein Schluessel', /--- Live Anbieter ---/.test(tk) && /HTTP 401/.test(tk) && /Core-Lauf im Detail/.test(tk) && !/FAKE-[GQ]/.test(tk), tk.slice(0,1500));
  var kopiert=null; S.ctx.navigator.clipboard={ writeText:function(x){ kopiert=x; return Promise.resolve(); } };
  S.el('dcp').onclick(); await new Promise(function(r){ setTimeout(r,200); });
  t('Knopf "Bericht kopieren": der ganze Bericht geht in die Zwischenablage', kopiert===S.el('dbericht').value && kopiert.length>500);
  var N=seite(401,false); await new Promise(function(r){ setTimeout(r,300); }); N.ctx.navigator={ userAgent:'x', onLine:false }; N.ctx.location={ href:'https://x' }; N.el('dbericht').style={};
  N.el('dcp').onclick(); await new Promise(function(r){ setTimeout(r,100); });
  t('Kopieren ohne Bericht: sagt es, stuerzt nicht ab', /Noch kein Bericht/.test(N.el('dbericht').value));

  console.log('\n'+ok+' gruen, '+bad+' rot'); process.exit(bad?1:0);
})().catch(function(x){ console.log('ABSTURZ im Test: '+(x&&x.stack||x)); process.exit(1); });
