/* Sprache Stufe 2: Kette Google -> Groq -> OpenRouter -> Stufe 1. Mit Attrappen, ohne Netz. */
var S=require('../core/model/sprache.js'),K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var daten={ klassenNamen:['Heimsieg','Remis','Auswaertssieg'], tipps:{ '1':{ p:[0.4,0.27,0.33], namen:'A - B', datum:'2026-12-02' } }, markt:{ spiele:671, coreAllein:0.9943, pinnacle:0.9698, kombi:0.9702 } };
var zaehler={ a:0, b:0 };
function fest(name,antwort,z){ return { name:name, uebersetzen:async function(){ if(z) zaehler[z]++; if(antwort instanceof Error) throw antwort; return antwort; } }; }
(async function(){
  var KI0=K.frageStellenKI; K.frageStellenKI=function(a,b,c,d,o){ return KI0(a,b,c,d,Object.assign({ offen:false },o||{})); };
  var frei2=function(){ return 'Haust du die Wettbude eigentlich in die Tasche?'; };
  var r=await K.frageStellenKI('Tipp fuer Spiel 1', daten, null, [fest('A','{"art":"markt"}','a')], { immerKI:false });
  t('Mit immerKI:false: Stufe 1 versteht sicher -> KI wird NICHT gefragt', zaehler.a===0 && r.art==='tipp');
  r=await K.frageStellenKI('Tipp fuer Spiel 1', daten, null, [fest('A','{"art":"hilfe"}','a')]);
  t('Standard: KI wird IMMER zuerst gefragt (auch bei sicherem Stufe 1)', zaehler.a>=1 && r.art==='hilfe');
  r=await K.frageStellenKI('Tipp fuer Spiel 1', daten, null, [fest('A',new Error('aus'))]);
  t('KI faellt aus -> Stufe 1 antwortet trotzdem', r.art==='tipp' && r.text.indexOf('Spiel 1 (A - B')>=0);
  var frei='Haust du die Wettbude eigentlich in die Tasche?';
  t('Stufe 1 allein: freie Frage nicht sicher verstanden', S.verstehen(frei).status!=='verstanden');
  r=await K.frageStellenKI(frei, daten, null, [fest('Google Gemini','{"art":"markt","spiel":"","team":""}','a')]);
  t('KI waehlt Frageart, Antwort kommt aus eigenen Zahlen', r.art==='markt' && r.text.indexOf('0,9943')>=0 && r.text.indexOf('Google Gemini')>=0 && r.text.indexOf('Ich habe verstanden')===0);
  r=await K.frageStellenKI(frei, daten, null, [fest('Google Gemini',new Error('429 Kontingent')), fest('KI in der App','{"art":"markt"}','b')]);
  t('Google faellt aus -> KI in der App', r.art==='markt' && r.text.indexOf('KI in der App')>=0 && r.bericht[0].ergebnis.indexOf('ausgefallen')===0);
  r=await K.frageStellenKI(frei, daten, null, [fest('Google Gemini',new Error('aus')), fest('KI in der App',new Error('aus'))]);
  t('Alle fallen aus -> Stufe 1 (keine erfundene Antwort)', r.art!=='markt' && /nicht|Meinst du/.test(r.text) && r.bericht.length===2);
  r=await K.frageStellenKI(frei, daten, null, [fest('X','ich glaube das ist eine Frage nach Fussball'), fest('Y','{"art":"quatsch"}')]);
  t('Unbrauchbare / erfundene Art wird abgelehnt', r.art===null && r.bericht[0].ergebnis==='unbrauchbare Antwort' && r.bericht[1].ergebnis==='unbrauchbare Antwort');
  r=await K.frageStellenKI(frei, daten, null, [fest('X','{"art":"keine"}')]);
  t('KI sagt "keine" -> ehrlich unklar', r.art===null);
  var langsam={ name:'Langsam', uebersetzen:function(){ return new Promise(function(){}); } };
  r=await K.frageStellenKI(frei, daten, null, [langsam, fest('KI in der App','{"art":"markt"}')], { timeoutMs:50 });
  t('Haengende KI: Zeitgrenze, naechster Uebersetzer', r.art==='markt' && r.bericht[0].ergebnis.indexOf('Zeitueberschreitung')>=0);
  r=await K.frageStellenKI('Wie laeuft es bei Spiel 1 so?', daten, null, [fest('X','{"art":"tipp","spiel":"1","team":""}')]);
  t('Spielnummer aus der KI wird genommen', r.art==='tipp' && r.text.indexOf('Spiel 1 (A - B')>=0);
  t('Spielnummer nur Ziffern', K.pruefen('{"art":"tipp","spiel":"1; DROP"}').spiel===null);
  /* Formulierung: Uebersetzer, der je nach Auftrag antwortet */
  function freiKI(art, form){ return { name:'F', uebersetzen:async function(a){ if(/^Du bist der Core/.test(a)){ if(form instanceof Error) throw form; return form; } return art; } }; }
  var gut='Nein, noch nicht. Allein ist mein Fehler groesser als der der Quote (0,9943 gegen 0,9698, kleiner ist besser). Mit der Quote liege ich fast gleichauf (0,9702).';
  r=await K.frageStellenKI(frei2(), daten, null, [freiKI('{"art":"markt"}', gut)]);
  t('Formulierung der KI wird genommen, wenn alle Zahlen aus dem Core stammen', r.formuliert===true && r.text.indexOf('Nein, noch nicht. Allein')===0 && r.text.indexOf('[verstanden als:')>0);
  r=await K.frageStellenKI(frei2(), daten, null, [freiKI('{"art":"markt"}', 'Nein, noch nicht. Der Core liegt bei 0,9943 und der Markt bei 0,95.')]);
  t('Erfundene Zahl (0,95) -> Formulierung verworfen, Vorlage mit Core-Zahlen', !r.formuliert && r.text.indexOf('0,9698')>=0 && r.text.indexOf('0,95')<0 && r.bericht.some(function(b){ return /verworfen/.test(b.ergebnis); }));
  r=await K.frageStellenKI(frei2(), daten, null, [freiKI('{"art":"markt"}', 'Ja, der Core schlaegt den Markt klar.')]);
  t('Formulierung ganz ohne Zahlen aus den Fakten -> verworfen', !r.formuliert && r.text.indexOf('0,9698')>=0);
  r=await K.frageStellenKI(frei2(), daten, null, [freiKI('{"art":"markt"}', '{"art":"markt"}')]);
  t('Formulierung als JSON -> verworfen', !r.formuliert);
  r=await K.frageStellenKI(frei2(), daten, null, [freiKI('{"art":"markt"}', new Error('429'))]);
  t('Formulierung faellt aus -> Vorlage, nichts geht verloren', !r.formuliert && r.art==='markt' && r.text.indexOf('0,9943')>=0);
  r=await K.frageStellenKI(frei2(), daten, null, [freiKI('{"art":"markt"}', gut)], { formulieren:false });
  t('opt.formulieren:false -> nur Vorlage', !r.formuliert && r.text.indexOf('Ich habe verstanden (uebersetzt von F)')===0);
  r=await K.frageStellenKI('Wie laeuft es bei Spiel 99 so?', daten, null, [freiKI('{"art":"tipp","spiel":"99"}', 'Spiel 99 hat 100 Prozent.')]);
  t('Antwort "keine Zahlen" wird nicht ausgeschmueckt', !r.formuliert && /keine Zahlen/.test(r.text));
  t('Pruefung: Zahl mit Komma wie mit Punkt', K.formulierungPruefen('Wert 0.9943', 'Core 0,9943')==='Wert 0.9943');
  r=await K.frageStellenKI('Wie ist es bei Spiel 1?', daten, null, [freiKI('{"art":"stand"}', 'x')], { formulieren:false });
  t('KI sagt "stand", Frage nennt aber Spiel 1 -> Tipp zu Spiel 1', r.art==='tipp' && r.text.indexOf('Spiel 1 (A - B')>=0);
  r=await K.frageStellenKI('Verstehst du mich ueberhaupt?', daten, null, [freiKI('{"art":"hilfe"}', 'Ja, ich verstehe dich. Du kannst mich nach Tipps fragen.')]);
  t('Hilfe laeuft wie jede andere Art durch die KI-Formulierung (keine Ausnahme)', r.formuliert===true && r.text.indexOf('Ja, ich verstehe dich')===0);
  var DN={ google:['Google Gemini','generativelanguage.googleapis.com'], groq:['Groq','api.groq.com'], openrouter:['OpenRouter','openrouter.ai'] };
  for(var dk in DN){
    var gesendet=null, a=K.dienstUebersetzer(dk, async function(u,h,b){ gesendet={u:u,h:h,b:b}; return { choices:[{ message:{ content:'{"art":"hilfe"}' } }] }; }, 'TOKEN');
    var raw=await a.uebersetzen('x');
    t(DN[dk][0]+'-Adapter: Name, Adresse, Token, temperature 0', a.name===DN[dk][0] && gesendet.u.indexOf(DN[dk][1])>0 && gesendet.h.Authorization==='Bearer TOKEN' && gesendet.b.temperature===0 && raw.indexOf('hilfe')>0);
  }
  var bad1=false; try{ K.dienstUebersetzer('github', async function(){}, 'T'); }catch(e){ bad1=/unbekannt/.test(e.message); }
  t('GitHub Models (eingestellt) ist kein Dienst mehr', bad1 && !K.githubModelsUebersetzer);
  var kette3=[fest('Google Gemini',new Error('HTTP 429')), fest('Groq',new Error('HTTP 503')), fest('OpenRouter','{"art":"markt"}','b')];
  r=await K.frageStellenKI(frei, daten, null, kette3);
  t('Kette Google -> Groq -> OpenRouter: dritter springt ein', r.art==='markt' && r.text.indexOf('OpenRouter')>=0 && r.bericht.length>=3);
  r=await K.frageStellenKI(frei, daten, null, []);
  t('Leere Kette = reines Stufe 1', /nicht|Meinst du/.test(r.text));
  /* Offene Fragen: freie Antwort der KI aus dem ganzen Wissen des Core */
  var offKI=function(antwort){ return { name:'O', uebersetzen:async function(a){ if(!/^Du bist der Core/.test(a)) throw new Error('falscher Auftrag'); if(antwort instanceof Error) throw antwort; return antwort; } }; };
  r=await KI0('Wie denkst du eigentlich?', daten, null, [offKI('Ich lerne, wie man eine Lage bewertet, und behalte nur Merkmale, die eine strenge Pruefung bestehen.')]);
  t('Offene Frage ueber den Core selbst wird frei beantwortet (keine Frageart noetig)', r.art==='offen' && r.formuliert===true && r.text.indexOf('Ich lerne, wie man eine Lage')===0 && !r.luecke);
  r=await KI0('Wie wird das Wetter morgen?', daten, null, [offKI('KEINE_DATEN Das habe ich nicht gemessen.')]);
  t('Unbekanntes -> Luecke gemerkt, ehrliche Antwort ohne Marke', r.luecke && r.luecke.frage==='Wie wird das Wetter morgen?' && r.text.indexOf('KEINE_DATEN')<0 && r.text.indexOf('Luecke gemerkt')>0);
  r=await KI0('Hauptstadt?', daten, null, [offKI('KEINE_DATEN. Dazu habe ich keine Daten gemessen.')]);
  t('Marke KEINE_DATEN samt Satzzeichen wird entfernt', r.text.indexOf('Dazu habe ich keine Daten gemessen.')===0);
  r=await KI0('Wie steht es gegen den Markt?', daten, null, [offKI('Mein Fehler ist 0,9943 und der der Quote 0,9698.')]);
  t('Offene Antwort mit Zahlen aus dem Wissen wird genommen', r.art==='offen' && r.text.indexOf('0,9943')>=0);
  r=await KI0('Wie steht es gegen den Markt?', daten, null, [offKI('Mein Fehler ist 0,77.')]);
  t('Offene Antwort mit erfundener Zahl wird verworfen, Stufe 1 antwortet mit Core-Zahlen', r.art!=='offen' && r.text.indexOf('0,77')<0 && r.text.indexOf('0,9698')>=0 && r.bericht.some(function(b){ return /verworfen/.test(b.ergebnis); }));
  r=await KI0('Wie denkst du eigentlich?', daten, null, [offKI(new Error('HTTP 429'))]);
  t('KI faellt aus -> Stufe 1 (Rueckfall)', r.art!=='offen' && r.bericht.some(function(b){ return /ausgefallen/.test(b.ergebnis); }));
  /* Websuche bei Luecken */
  var tr=[{ titel:'Wetter Berlin', url:'https://example.org/w', text:'Morgen 5 Grad und Regen in Berlin.' }];
  var KS=function(f,k,su){ return K.frageStellenKI(f,daten,null,k,{ offen:true, suche:su }); };
  var zweiStufen=function(){ var n=0; return { name:'x', uebersetzen:async function(a){ n++; return /Treffer einer Websuche/.test(a)?'Morgen sind es 5 Grad und es regnet.':'KEINE_DATEN Nicht gemessen.'; } }; };
  r=await KS('Wie wird das Wetter morgen?',[zweiStufen()],async function(){ return tr; });
  t('Luecke + Websuche: Antwort aus Treffern, als fremd gekennzeichnet, Quelle genannt, Luecke bleibt', r.text.indexOf('5 Grad')>=0 && r.text.indexOf('nicht vom Core gemessen')>0 && r.text.indexOf('https://example.org/w')>0 && r.luecke);
  var erf={ name:'x', uebersetzen:async function(a){ return /Treffer einer Websuche/.test(a)?'Morgen sind es 9 Grad.':'KEINE_DATEN Nicht gemessen.'; } };
  r=await KS('Wie wird das Wetter morgen?',[erf],async function(){ return tr; });
  t('Websuche: erfundene Zahl wird verworfen, ehrliche Luecken-Antwort bleibt', r.text.indexOf('9 Grad')<0 && r.text.indexOf('Luecke gemerkt')>0 && r.bericht.some(function(b){ return b.name==='Websuche' && /verworfen/.test(b.ergebnis); }));
  r=await KS('Wie wird das Wetter morgen?',[zweiStufen()],async function(){ throw new Error('HTTP 401'); });
  t('Websuche faellt aus: Core antwortet ehrlich mit Luecke', r.text.indexOf('Luecke gemerkt')>0 && r.bericht.some(function(b){ return b.name==='Websuche' && /ausgefallen/.test(b.ergebnis); }));
  var aufr=[]; var ts=K.tavilySuche(async function(u,h,b){ aufr.push([u,h,b]); return { results:[{ title:'T', url:'https://a.b', content:'Inhalt' }] }; },'KEY');
  var tt=await ts('Frage');
  t('Tavily-Adapter: richtiger Weg, Schluessel im Kopf, Treffer umgesetzt', aufr[0][0]==='https://api.tavily.com/search' && aufr[0][1].authorization==='Bearer KEY' && aufr[0][2].query==='Frage' && tt[0].text==='Inhalt');
  var pr=[]; var spion={ name:'S', uebersetzen:async function(a){ pr.push(a); return 'Oui, je parle francais.'; } };
  r=await KS('Tu parles francais?',[spion],async function(){ throw new Error('Suche darf nicht laufen'); });
  t('Selbstfrage (Sprache): KI antwortet selbst, keine Luecke, keine Websuche', r.text.indexOf('Oui')===0 && !r.luecke && !r.bericht.some(function(b){ return b.name==='Websuche'; }));
  var pa=pr.filter(function(a){ return /Fakten sind dein ganzes Wissen/.test(a); })[0]||'';
  t('Anweisung: Sprache des Nutzers, Selbstfragen sind keine Luecke', /Sprache, in der der Nutzer schreibt/.test(pa) && /Fragen ueber dich selbst/.test(pa) && /Besitzer und Auftraggeber ist Ondo/.test(pa) && /Franzoesisch/.test(pa));
  var w=K.wissen(daten);
  t('Wissen enthaelt Selbstbeschreibung, Messantworten und Tipps', w.indexOf('Ich bin der Ondo Core')>=0 && w.indexOf('0,9943')>=0 && w.indexOf('Spiel 1 (A - B')>=0);
  console.log('  '+ok+' Pruefungen bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
