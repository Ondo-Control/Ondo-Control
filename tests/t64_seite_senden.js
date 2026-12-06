/* Die ECHTE Seite core/sprechen.html: alle ihre Skripte werden wortgleich in einen Node-vm-Kontext geladen, nachgebildet ist nur, was ein Browser mitbringt
   (document, localStorage, fetch). Anlass 6.12.2026: Die Seite rief K.wikipediaQuelle auf, sprache_ki.js gab sie nicht heraus -> jede Eingabe brach still ab;
   die Node-Tests haben das nie gesehen, weil sie die Seite nicht laden. Gegenproben: Fehlt die Funktion wieder, muss die Seite den Fehler ANZEIGEN statt zu schweigen. */
var fs=require('fs'), vm=require('vm'), path=require('path');
var ROOT=path.join(__dirname,'..','core')+path.sep;
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
var HTML=fs.readFileSync(ROOT+'sprechen.html','utf8');

function seite(modus, mitSchluessel){
  var els={}; function el(id){ return els[id]||(els[id]={ id:id, value:'', textContent:'', className:'', children:[], style:{}, scrollTop:0, scrollHeight:0, appendChild:function(c){ this.children.push(c); }, addEventListener:function(){}, click:function(){}, remove:function(){} }); }
  var ls={}; var localStorage={ getItem:function(k){ return k in ls?ls[k]:null; }, setItem:function(k,v){ ls[k]=String(v); }, removeItem:function(k){ delete ls[k]; }, key:function(i){ return Object.keys(ls)[i]; }, get length(){ return Object.keys(ls).length; } };
  if(mitSchluessel){ ls.ondoCoreTok_google='FAKE-G'; ls.ondoCoreTok_groq='FAKE-Q'; }
  var kiAufrufe=0;
  function fetchF(u){ u=String(u);
    if(/REGELN\.md$/.test(u)) return Promise.resolve({ ok:true, text:function(){ return Promise.resolve(fs.readFileSync(ROOT+'REGELN.md','utf8')); } });
    var m=/model\/generated\/(\w+)\.json$/.exec(u); if(m){ var f=ROOT+'model/generated/'+m[1]+'.json'; return Promise.resolve(fs.existsSync(f)?{ ok:true, json:function(){ return Promise.resolve(JSON.parse(fs.readFileSync(f,'utf8'))); } }:{ ok:false }); }
    kiAufrufe++; return Promise.resolve({ ok:false, status:modus||401, json:function(){ return Promise.resolve({}); } });
  }
  var doc={ getElementById:el, createElement:function(){ return { className:'', textContent:'', style:{}, appendChild:function(){}, click:function(){}, remove:function(){} }; }, body:{ appendChild:function(){} } };
  var ctx={ document:doc, localStorage:localStorage, fetch:fetchF, console:console, setTimeout:setTimeout, clearTimeout:clearTimeout, setInterval:setInterval, clearInterval:clearInterval, Promise:Promise, URL:{ createObjectURL:function(){ return 'x'; }, revokeObjectURL:function(){} }, Blob:function(){}, FileReader:function(){} };
  ctx.window=ctx; vm.createContext(ctx);
  var fehler=[]; var tags=[]; HTML.replace(/<script src="([^"]+)"><\/script>/g,function(_,s){ tags.push(s); });
  tags.forEach(function(s){ try{ vm.runInContext(fs.readFileSync(ROOT+s.split('?')[0],'utf8'), ctx, { filename:s }); }catch(e){ fehler.push('Laden '+s+': '+e.message); } });
  try{ vm.runInContext(/<script>([\s\S]*?)<\/script>\s*<\/body>/.exec(HTML)[1], ctx, { filename:'seite' }); }catch(e){ fehler.push('Seiten-Skript: '+e.message); }
  return { ctx:ctx, el:el, fehler:fehler, ki:function(){ return kiAufrufe; },
    senden:function(text){ return new Promise(function(res){ var vor=el('log').children.length; el('t').value=text;
      try{ el('f').onsubmit({ preventDefault:function(){} }); }catch(e){ fehler.push('Senden: '+e.message); }
      setTimeout(function(){ res(el('log').children.slice(vor).map(function(c){ return c.className+'|'+c.textContent; })); }, 1500); }); } };
}

(async function(){
  var stand=/var STAND='([^']+)'/.exec(HTML); var sk=[]; HTML.replace(/<script src="([^"]+)"><\/script>/g,function(_,x){ sk.push(x); });
  t('Jede Skript-Adresse der Seite traegt dieselbe Versionsnummer wie STAND (sonst laedt Safari alte Skripte)', !!stand && sk.length>10 && sk.every(function(x){ return x.split('?v=')[1]===stand[1]; }), sk.filter(function(x){ return !stand || x.split('?v=')[1]!==stand[1]; }).join(' '));
  t('Die Seite zeigt ihren Stand (Zeile oben und im Diagnose-Bericht)', /' \| Stand: '\+STAND/.test(HTML) && /'Seite '\+STAND/.test(HTML));
  var S=seite(401,true); await new Promise(function(r){ setTimeout(r,300); });
  t('Alle Skripte der Seite laden ohne Fehler', S.fehler.length===0);
  t('Die Seite kennt die Wikipedia-Quelle (Werkzeug aus sprache_ki.js)', typeof S.ctx.OndoSpracheKI.wikipediaQuelle==='function' && typeof S.ctx.OndoSpracheKI.tavilyQuelle==='function');
  var a=await S.senden('hilfe');
  t('"hilfe" auf der echten Seite (mit Schluesseln, Anbieter melden Fehler): der Core antwortet', a.length===2 && /^m core\|Ich habe verstanden: Was kann ich den Core fragen/.test(a[1]));
  var b=await S.senden('Merke Entscheidung: Kein Echtgeld weil Test');
  t('Merken auf der Seite: "Gemerkt ... Entscheidung Nr. 1"', /Gemerkt .*Entscheidung Nr\. 1/.test(b.join(' ')));
  var c=await S.senden('Gedaechtnis zeigen');
  t('Gedaechtnis zeigen: der Eintrag steht da', /entscheidung: 1/.test(c.join(' ')));
  var d=await S.senden('Regeln');
  t('Regeln: "wette platzieren: mit Freigabe"', /wette platzieren: mit Freigabe/.test(d.join(' ')));
  var e=await S.senden('Tiefenanalyse: Wie viele Einwohner hat Berlin?');
  t('Tiefenanalyse mit Schluesseln, aber alle Anbieter fallen aus: eine Antwort kommt (kein Schweigen)', e.length===2 && e[1].length>20);

  /* Gegenprobe: fehlt wikipediaQuelle (der Fehler vom 6.12.), muss die Seite den Fehler zeigen, nicht schweigen */
  var M=seite(401,true); await new Promise(function(r){ setTimeout(r,300); }); M.ctx.OndoSpracheKI.wikipediaQuelle=undefined;
  var f=await M.senden('hilfe');
  t('Gegenprobe: ohne wikipediaQuelle zeigt die Seite "Fehler im Core" statt still zu bleiben', f.length===2 && /Fehler im Core/.test(f[1]));
  var N=seite(401,false); await new Promise(function(r){ setTimeout(r,300); });
  var g=await N.senden('hilfe');
  t('Ohne Schluessel: "hilfe" antwortet sofort, keine KI gerufen', g.length===2 && N.ki()===0);

  console.log('\n'+ok+' gruen, '+bad+' rot'); process.exit(bad?1:0);
})();
