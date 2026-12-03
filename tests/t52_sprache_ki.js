/* Sprache Stufe 2: Kette GitHub -> App-KI -> Stufe 1. Mit Attrappen, ohne Netz. */
var S=require('../core/model/sprache.js'),K=require('../core/model/sprache_ki.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var daten={ klassenNamen:['Heimsieg','Remis','Auswaertssieg'], tipps:{ '1':{ p:[0.4,0.27,0.33], namen:'A - B', datum:'2026-12-02' } }, markt:{ spiele:671, coreAllein:0.9943, pinnacle:0.9698, kombi:0.9702 } };
var zaehler={ a:0, b:0 };
function fest(name,antwort,z){ return { name:name, uebersetzen:async function(){ if(z) zaehler[z]++; if(antwort instanceof Error) throw antwort; return antwort; } }; }
(async function(){
  var r=await K.frageStellenKI('Tipp fuer Spiel 1', daten, null, [fest('A','{"art":"markt"}','a')]);
  t('Stufe 1 versteht sicher -> KI wird NICHT gefragt', zaehler.a===0 && r.art==='tipp');
  var frei='Haust du die Wettbude eigentlich in die Tasche?';
  t('Stufe 1 allein: freie Frage nicht sicher verstanden', S.verstehen(frei).status!=='verstanden');
  r=await K.frageStellenKI(frei, daten, null, [fest('GitHub Models','{"art":"markt","spiel":"","team":""}','a')]);
  t('KI waehlt Frageart, Antwort kommt aus eigenen Zahlen', r.art==='markt' && r.text.indexOf('0,9943')>=0 && r.text.indexOf('GitHub Models')>=0 && r.text.indexOf('Ich habe verstanden')===0);
  r=await K.frageStellenKI(frei, daten, null, [fest('GitHub Models',new Error('429 Kontingent')), fest('KI in der App','{"art":"markt"}','b')]);
  t('GitHub faellt aus -> KI in der App', r.art==='markt' && r.text.indexOf('KI in der App')>=0 && r.bericht[0].ergebnis.indexOf('ausgefallen')===0);
  r=await K.frageStellenKI(frei, daten, null, [fest('GitHub Models',new Error('aus')), fest('KI in der App',new Error('aus'))]);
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
  var gesendet=null, a=K.githubModelsUebersetzer(async function(u,h,b){ gesendet={u:u,h:h,b:b}; return { choices:[{ message:{ content:'{"art":"hilfe"}' } }] }; }, 'TOKEN');
  var raw=await a.uebersetzen('x');
  t('GitHub-Adapter: Adresse, Token, temperature 0', gesendet.u.indexOf('models.github.ai')>0 && gesendet.h.Authorization==='Bearer TOKEN' && gesendet.b.temperature===0 && raw.indexOf('hilfe')>0);
  r=await K.frageStellenKI(frei, daten, null, []);
  t('Leere Kette = reines Stufe 1', /nicht|Meinst du/.test(r.text));
  console.log('  '+ok+' Pruefungen bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
})();
