/* Zeitgrenze (Ondo 6.12.2026): haengende Quelle faellt aus, die naechste wird versucht; Seite zeigt "Der Core arbeitet" und bricht nach 120 s ab. */
var QR=require('../core/model/quellenregister.js'), fs=require('fs');
var ok=0,bad=0; function t(n,c){ if(c){ok++;console.log('  ✓ '+n);}else{bad++;console.log('  ✗ '+n);} }
(async function(){
  var r=QR.neu();
  r.eintragen({name:'haengt',typ:'x',vertrauen:'hoch',kosten:0,rolle:'x',holen:function(){ return new Promise(function(){}); }});
  r.eintragen({name:'geht',typ:'x',vertrauen:'mittel',kosten:0,rolle:'x',holen:async function(){ return 'ok'; }});
  var t0=Date.now(), a=await r.holen('x',{},{ms:200});
  t('haengende Quelle uebersprungen, naechste liefert',a.ok&&a.herkunft==='geht');
  t('Grund Zeitueberschreitung steht in versucht',/Zeitueberschreitung/.test(JSON.stringify(a.versucht)));
  t('dauert nur etwa die Grenze',Date.now()-t0<1500);
  var r2=QR.neu(); r2.eintragen({name:'langsam',typ:'x',vertrauen:'hoch',kosten:0,rolle:'x',holen:function(){ return new Promise(function(ok){ setTimeout(function(){ok('spaet');},100); }); }});
  t('schnelle genug Quelle bleibt unberuehrt',(await r2.holen('x',{},{ms:2000})).ok===true);
  var h=fs.readFileSync(__dirname+'/../core/sprechen.html','utf8');
  t('Seite zeigt "Der Core arbeitet"',/Der Core arbeitet/.test(h));
  t('Seite hat Gesamtgrenze 120 s mit Meldung',/GRENZE=120/.test(h)&&/keine Antwort nach/.test(h));
  var m=/function zeig\(w,t\)\{[\s\S]*?log\.scrollTop=log\.scrollHeight; \}/.exec(h);
  var kinder=[], log={ appendChild:function(c){ kinder.push(c); }, scrollTop:0, scrollHeight:0 };
  function mk(){ return { className:'', textContent:'', style:{}, kids:[], appendChild:function(c){ this.kids.push(c); } }; }
  new Function('document','log',m[0]+'; zeig("core","Ergebnis A\\nEmpfehlung: Nicht wetten (Begruendung: x)\\nGegenargumente: g\\nRisiken: r\\nVertrauen: MITTEL\\n+ Pruefzeile"); zeig("core","hilfe Text");')({ createElement:mk },log);
  new Function('document','log',m[0]+'; zeig("core","Je m\'appelle Ondo.\\n[Gespraech: beantwortet von Google Gemini, Vertrauen: MITTEL]\\n[Denken: Plan: gespraech (Die Frage ist x.)]"); zeig("core","Antwort hier [Luecke gemerkt: nicht in meinen Daten]");')({ createElement:mk },log);
  new Function('document','log',m[0]+'; zeig("core","Ergebnis B\\nEmpfehlung: Nicht wetten\\nMeine Begruendung (nur aus dem, was ich selbst geprueft habe): Vertrauen MITTEL\\nSichtweise der KI (ich habe nur ihre Zahlen geprueft): lang | Chance: c | Quellenlage: q\\nGegenargumente: g\\nRisiken: r\\nVertrauen: MITTEL\\n+ Pruefzeile");')({ createElement:mk },log);
  var n5=kinder[4];
  t('neue Form: oben nur Ergebnis, Empfehlung, Vertrauen; beide Begruendungen und Gegenargumente aufklappbar', /Empfehlung: Nicht wetten/.test(n5.textContent)&&/Vertrauen: MITTEL/.test(n5.textContent)&&!/Begruendung|Sichtweise|Gegenargumente/.test(n5.textContent)&&/Meine Begruendung/.test(n5.kids[0].kids[1].textContent)&&/Sichtweise der KI/.test(n5.kids[0].kids[1].textContent)&&/Gegenargumente: g/.test(n5.kids[0].kids[1].textContent));
  var g=kinder[2], l=kinder[3];
  t('Gespraech: nur Antwort oben, Klammer-Zeilen aufklappbar',g.textContent==="Je m'appelle Ondo."&&g.kids.length===1&&/Gespraech: beantwortet/.test(g.kids[0].kids[1].textContent)&&/Denken: Plan/.test(g.kids[0].kids[1].textContent));
  t('Luecke-Hinweis am Zeilenende aufklappbar',l.textContent==='Antwort hier'&&/Luecke gemerkt/.test(l.kids[0].kids[1].textContent));
  var a=kinder[0];
  t('lange Antwort: oben Empfehlung und Vertrauen, Gegenargumente nicht',/Empfehlung: Nicht wetten/.test(a.textContent)&&/Vertrauen: MITTEL/.test(a.textContent)&&!/Gegenargumente/.test(a.textContent));
  t('Gegenargumente, Risiken, Pruefzeile aufklappbar',a.kids.length===1&&/Gegenargumente: g/.test(a.kids[0].kids[1].textContent)&&/Pruefzeile/.test(a.kids[0].kids[1].textContent));
  t('kurze Antwort bleibt unveraendert',kinder[1].textContent==='hilfe Text'&&!kinder[1].kids.length);
  console.log(ok+' ok, '+bad+' fehlerhaft'); process.exit(bad?1:0);
})();
