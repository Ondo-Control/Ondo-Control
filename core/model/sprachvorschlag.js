/* ===================================================================================
   SPRACHMODELL ALS VORSCHLAGSGEBER (Stufe 6 des Denk-Plans, 2.12.2026) - Kern, ohne Fachwissen.
   Ein Sprachmodell darf dem Core nur Vorschlaege machen, nie entscheiden:
   1. Es nennt Merkmale in der festen Schreibweise der Grammatik (op + vorhandene Rohfelder) und Suchbegriffe fuer Stufe 5.
      Alles andere (unbekannte Rechenart, erfundene Felder, falsche Stelligkeit, Doppelte) wird verworfen und mit Grund gemeldet.
   2. Jeder Vorschlag laeuft durch dieselbe Pruefung wie jedes Merkmal (Zeitpruefung, Huerde, Protokoll). Kein Sonderweg.
   3. Wirkung auf die Reihenfolge: Vorschlaege rutschen nur nach vorn (und bekommen damit groessere Pruefniveaus), wenn der Core
      aus seinem Protokoll NACHGEWIESEN hat, dass sie haeufiger treffen als seine eigenen Kandidaten (Wahrscheinlichkeit >= 95 %,
      mindestens 20 Versuche). Vorher stehen sie ganz normal in der Reihe.
   Der Aufruf selbst wird hineingereicht (Schluessel nur in App/GitHub). Faellt er aus, laeuft der Core ohne Vorschlaege weiter.
   =================================================================================== */
var PS=require('./pruefstand.js'), MB=require('./merkmalsbau.js'), LE=require('./lernen.js');
var STELLIG={ einzel:1, diff:2, prod:2, quot:2, mittel:1, trend:1 };
var MAXM=10, MAXB=8;

function frage(auftrag, ctx, rohfelder){
  return 'Ein Vorhersage-Modell ('+((ctx&&ctx.fachgebiet)||'Fachgebiet nicht genannt')+') liegt systematisch daneben: bei '+auftrag.schnitt+' = '+auftrag.wert+
    ' weicht es fuer Ergebnis '+auftrag.klasse+' um '+auftrag.abweichung+' ab ('+auftrag.richtung+').\n'+
    'Vorhandene Rohfelder: '+rohfelder.join(', ')+'.\nErlaubte Rechenarten: '+Object.keys(STELLIG).map(function(o){ return o+'('+STELLIG[o]+' Feld'+(STELLIG[o]>1?'er':'')+')'; }).join(', ')+'.\n'+
    'Nenne bis zu '+MAXM+' Merkmale NUR aus diesen Rechenarten und Feldern und bis zu '+MAXB+' Suchbegriffe fuer fehlende Datenquellen.\n'+
    'Antworte NUR mit JSON: {"merkmale":[{"op":"diff","args":["feld1","feld2"]}],"suchbegriffe":["..."]}';
}
function lies(text){ var m=/\{[\s\S]*\}/.exec(String(text||'')); try{ return m?JSON.parse(m[0]):null; }catch(e){ return null; } }
/* Antworttext -> { kandidaten:[{name,op,args,herkunft:'ki'}], abgelehnt:[{was,grund}], suchbegriffe:[] } */
function auswerten(text, rohfelder, bekannteNamen){
  var d=lies(text), out={ kandidaten:[], abgelehnt:[], suchbegriffe:[] };
  if(!d || typeof d!=='object') { out.abgelehnt.push({ was:'(Antwort)', grund:'kein lesbares JSON' }); return out; }
  var gesehen={}; (bekannteNamen||[]).forEach(function(n){ gesehen[n]=1; });
  (Array.isArray(d.merkmale)?d.merkmale:[]).slice(0,MAXM).forEach(function(m){
    var was=JSON.stringify(m||null).slice(0,80), no=function(g){ out.abgelehnt.push({ was:was, grund:g }); };
    if(!m || typeof m.op!=='string' || !STELLIG[m.op]) return no('unbekannte Rechenart');
    if(!Array.isArray(m.args) || m.args.length!==STELLIG[m.op]) return no('falsche Zahl von Feldern');
    var fehl=m.args.filter(function(a){ return rohfelder.indexOf(a)<0; });
    if(fehl.length) return no('Feld nicht vorhanden: '+fehl.join(','));
    var name=m.op+'('+m.args.join(',')+')';
    if(gesehen[name]===2) return no('doppelt'); gesehen[name]=2;
    out.kandidaten.push({ name:name, op:m.op, args:m.args.slice(), herkunft:'ki' });
  });
  (Array.isArray(d.suchbegriffe)?d.suchbegriffe:[]).forEach(function(b){
    if(out.suchbegriffe.length<MAXB && typeof b==='string' && /^[A-Za-zÄÖÜäöüß0-9 \-]{2,40}$/.test(b.trim()) && out.suchbegriffe.indexOf(b.trim())<0) out.suchbegriffe.push(b.trim());
  });
  return out;
}
/* Vorschlaege in der Kandidatenliste kennzeichnen (Familie "ki"); nicht in der Grammatik enthaltene werden hinzugefuegt */
function markiere(kand, kiKandidaten){
  var namen={}; kiKandidaten.forEach(function(k){ namen[k.name]=1; });
  var vorhanden={}, out=kand.map(function(k){ vorhanden[k.name]=1; return namen[k.name]?Object.assign({}, k, { familie:'ki' }):k; });
  kiKandidaten.forEach(function(k){ if(!vorhanden[k.name]) out.push(Object.assign({}, k, { familie:'ki' })); });
  return out;
}
/* Hat das Protokoll gezeigt, dass Vorschlaege haeufiger treffen als die eigenen Kandidaten? g = lernen.gedaechtnis(...) */
function wertDerKI(g, opt){
  opt=opt||{}; var ki=g.ki||{ versuche:0, erfolge:0 }, rest={ versuche:0, erfolge:0 };
  Object.keys(g).forEach(function(f){ if(f!=='ki'){ rest.versuche+=g[f].versuche; rest.erfolge+=g[f].erfolge; } });
  var mind=opt.mindestVersuche||20, R=PS.rng(opt.seed||1), n=4000, besser=0;
  if(ki.versuche<mind) return { freigabe:false, grund:'zu wenige Versuche ('+ki.versuche+' von mindestens '+mind+')', ki:ki, eigene:rest, wahrscheinlichkeit:null };
  for(var i=0;i<n;i++){ var a=LE.beta(R,1+ki.erfolge,1+ki.versuche-ki.erfolge), b=LE.beta(R,1+rest.erfolge,1+rest.versuche-rest.erfolge); if(a>b) besser++; }
  var p=besser/n, schwelle=opt.sicherheit||0.95;
  return { freigabe:p>=schwelle, grund:p>=schwelle?'Vorschlaege treffen nachweislich haeufiger':'kein Vorsprung nachgewiesen', ki:ki, eigene:rest, wahrscheinlichkeit:p };
}
/* Beschaffer fuer Dienste mit OpenAI-kompatibler Schnittstelle (Google Gemini, Groq, OpenRouter): senden(url, kopf, koerper) -> Antwortobjekt
   (hineingereicht, damit Tests ohne Netz laufen). GitHub Models ist seit 30.7.2026 eingestellt. */
function kiDienst(dienst, senden, token, modell){
  var K=require('./sprache_ki.js'), d=K.DIENSTE[dienst]; if(!d) throw new Error('unbekannter Dienst: '+dienst);
  return { name:dienst, art:'ki', holen:async function(text){
    var a=await senden(d.url, { Authorization:'Bearer '+token, 'Content-Type':'application/json' },
      { model:modell||d.modell, temperature:0, messages:[{ role:'user', content:text }] });
    var c=a&&a.choices&&a.choices[0]&&a.choices[0].message&&a.choices[0].message.content; if(typeof c!=='string') throw new Error('Antwort ohne Text'); return c; } };
}
module.exports={ frage:frage, auswerten:auswerten, markiere:markiere, wertDerKI:wertDerKI, kiDienst:kiDienst, STELLIG:STELLIG };
