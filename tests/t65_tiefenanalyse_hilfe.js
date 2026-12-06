/* Ondo 6.12.2026 (Handytest): (1) "Tiefenanalyse:" bei einer Luecke behaelt die Sichtweisen: die Websuche liefert nur die Fakten, die Sichtweisen kommen aus einer zweiten
   Vertragsantwort mit diesen Fakten; Vertrauen nie hoeher als das der Websuche; Zahlen nur aus Wissen oder Websuche. (2) "hilfe" beantwortet der Core selbst, auch mit Schluesseln. */
var K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var PERS=[{ name:'statistisch', aussage:'Die Treffer nennen 3.866.385 Einwohner.' },{ name:'langfristig', aussage:'Die Zahl aendert sich mit der Zeit.' }];
function vertrag(x){ return JSON.stringify(Object.assign({ ergebnis:'Berlin hat nach den Treffern 3.866.385 Einwohner.', fakten:['Treffer nennt 3.866.385'], annahmen:[], gegenargumente:['Zahl kann veraltet sein'], risiken:['Quelle ungeprueft'],
  vertrauen:'HOCH', vertrauen_gruende:['+ steht in den Treffern'], quellen:['Websuche'], perspektiven:PERS }, x||{})); }
/* eine KI, die nach Auftrag antwortet: Vertrag ohne Websuche-Fakten -> KEINE_DATEN; Websuche-Auftrag -> Text mit Quellen; Vertrag mit Websuche-Fakten -> Vertragsantwort */
function ki(opt){ opt=opt||{}; var n={ vertragOhne:0, suche:0, vertragMit:0 };
  return { name:'K', n:n, uebersetzen:async function(a){
    if(/Du bist das Gehirn hinter dem Ondo Core/.test(a)){
      if(/Websuche-Ergebnis \(nicht vom Core gemessen/.test(a)){ n.vertragMit++; return opt.mit!==undefined?opt.mit:vertrag(); }
      n.vertragOhne++; return vertrag({ ergebnis:'KEINE_DATEN Das habe ich nicht gemessen.', fakten:['keine'], perspektiven:[{ name:'statistisch', aussage:'Ohne Daten keine Aussage.' },{ name:'langfristig', aussage:'Unklar.' }] }); }
    if(/Unten stehen Treffer einer Websuche/.test(a)){ n.suche++; return opt.sucheText||'Berlin hatte laut den Treffern 3.866.385 Einwohner.\nQUELLEN: 1,2'; }
    return '{"art":null}'; } }; }
var TR2=[{ titel:'A', text:'Berlin hatte 3.866.385 Einwohner.', url:'https://a.de/x' },{ titel:'B', text:'Es waren 3.866.385 Menschen.', url:'https://b.de/y' }];
var TR1=[{ titel:'A', text:'Berlin hatte 3.866.385 Einwohner.', url:'https://a.de/x' },{ titel:'B', text:'Es waren 3.755.251 Menschen.', url:'https://b.de/y' }];
var daten={ spiele:[], teams:[] };
(async function(){
  /* (1) Tiefenanalyse + Luecke + Websuche mit zwei uebereinstimmenden Quellen */
  var k=ki();
  var r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',daten,null,[k],{ offen:true, nachpruefen:false, suche:async function(){ return TR2; } });
  t('Sichtweisen bleiben erhalten (statistisch: ..., langfristig: ...)', /statistisch: Die Treffer nennen/.test(r.text) && /langfristig: /.test(r.text));
  t('Genau eine Websuche-Antwort und eine Vertragsantwort mit Fakten; kein Ersatz der Antwort durch die Websuche', k.n.suche===1 && k.n.vertragMit===1 && /Vertrag/.test(r.text) && /Gegenargumente:/.test(r.text));
  t('Quelle genannt, Websuche nicht als gemessen ausgegeben', /nicht vom Core gemessen/.test(r.text) && /https:\/\/a\.de/.test(r.text));
  t('Vertrauen: die KI sagte HOCH, die Websuche nur MITTEL -> Anzeige MITTEL, nicht HOCH', /Vertrauen: MITTEL/.test(r.text) && !/Vertrauen: HOCH/.test(r.text));
  /* (2) widerspruechige Treffer -> Websuche NIEDRIG -> Anzeige hoechstens NIEDRIG, Sichtweisen trotzdem da */
  k=ki({ sucheText:'Berlin hatte 3.866.385 Einwohner.\nQUELLEN: 1,2' });
  r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',daten,null,[k],{ offen:true, nachpruefen:false, suche:async function(){ return TR1; } });
  t('Widerspruechige Treffer: Vertrauen NIEDRIG und Sichtweisen sichtbar', /Vertrauen: NIEDRIG/.test(r.text) && /statistisch: /.test(r.text) && /stehen nicht in zwei verschiedenen Treffern/.test(r.text));
  /* (3) Zahl in den Sichtweisen, die weder im Wissen noch in der Websuche steht -> verworfen, es gilt die Websuche-Antwort */
  k=ki({ mit:vertrag({ perspektiven:[{ name:'statistisch', aussage:'Es sind 4.500.000.' },PERS[1]] }) });
  r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',daten,null,[k],{ offen:true, nachpruefen:false, suche:async function(){ return TR2; } });
  t('Erfundene Zahl in einer Sichtweise: nicht angezeigt, Websuche-Antwort gilt', !/4\.500\.000/.test(r.text) && /aus der Websuche, nicht vom Core gemessen/.test(r.text) && !/statistisch:/.test(r.text));
  /* (4) KI liefert mit den Fakten wieder keine Sichtweisen -> Websuche-Antwort */
  k=ki({ mit:vertrag({ perspektiven:undefined }) });
  r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',daten,null,[k],{ offen:true, nachpruefen:false, suche:async function(){ return TR2; } });
  t('Ohne Sichtweisen auch beim zweiten Mal: ehrlich die Websuche-Antwort, nichts erfunden', /aus der Websuche, nicht vom Core gemessen/.test(r.text));
  /* (5) Normale Frage (keine Tiefenanalyse) bleibt wie bisher: Websuche ersetzt die Antwort, kein zweiter Vertrag */
  k=ki();
  r=await K.frageStellenKI('Wie viele Einwohner hat Berlin?',daten,null,[k],{ offen:true, denken:false, nachpruefen:false, suche:async function(){ return TR2; } });
  t('Ohne Tiefenanalyse: unveraendert, kein zweiter Vertragsaufruf', k.n.vertragMit===0 && /aus der Websuche, nicht vom Core gemessen/.test(r.text));
  /* (6) Ohne Treffer: unveraendert */
  k=ki();
  r=await K.frageStellenKI('Tiefenanalyse: Wie viele Einwohner hat Berlin?',daten,null,[k],{ offen:true, nachpruefen:false, suche:async function(){ return []; } });
  t('Tiefenanalyse ohne Treffer: kein Absturz, keine erfundene Antwort mit Zahl', r && !/3\.866\.385/.test(r.text));

  /* (7) hilfe */
  k=ki(); var aufr=0; k.uebersetzen=async function(){ aufr++; return '{"art":"hilfe"}'; };
  r=await K.frageStellenKI('hilfe',daten,null,[k],{ offen:true });
  t('"hilfe" mit Schluessel: keine KI gefragt, feste Antwort des Core', aufr===0 && r.art==='hilfe' && /Du kannst mich fragen: Tipp fuer ein Spiel/.test(r.text));
  t('Hilfe nennt auch Merken, Gedaechtnis, Regeln, Tiefenanalyse, Entscheidung, Rechnen', /Merke Entscheidung/.test(r.text) && /Gedaechtnis/.test(r.text) && /Regeln/.test(r.text) && /Tiefenanalyse:/.test(r.text) && /Entscheidung:/.test(r.text) && /Rechenaufgaben/.test(r.text));
  aufr=0; r=await K.frageStellenKI('was kannst du alles',daten,null,[k],{ offen:true });
  t('Andere Formulierung derselben Frage: ebenfalls ohne KI', aufr===0 && r.art==='hilfe');
  aufr=0; r=await K.frageStellenKI('Tipp fuer Spiel 1',{ tipps:{ '1':{ p:[0.5,0.3,0.2], namen:'A - B' } } },null,[k],{});
  t('Andere feste Fragen laufen weiter wie bisher ueber die KI (Gegenprobe)', aufr>=1);

  console.log(ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
