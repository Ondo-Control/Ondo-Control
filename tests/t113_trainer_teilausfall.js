/* Trainer-Abruf mit Teil-Ausfall (Tageslauf 18.12.2026, Run 50287314939: it 502, pt 429; Tageslauf 19.12.2026:
   de 502, en 502, fr 429). Ohne Absicherung schrieb trainer_bauen.js dann ein trainer.json mit nur 257 bzw. 159
   Mannschaften, veraenderte Werte alter Spiele und scheiterte an t38 (> 300 Mannschaften).
   Dieser Test laesst das ECHTE Skript core/data/trainer_bauen.js in einer Kopie des Ordners laufen (echter Katalog,
   echte Alias-Tabelle, echtes trainer.json); nur die Wikidata-Antworten sind nachgestellt, Land fuer Land genau
   so, wie sie in den beiden Laeufen ankamen (502 mit kurzem Text, 429 mit leerer Datei).
   Gegenprobe: dieselben Eingaben gegen eine Fassung ohne die Absicherung -> trainer.json wird ueberschrieben. */
var fs=require('fs'), path=require('path'), os=require('os'), cp=require('child_process'), u=require('./umgebung.js');
var QUELLE=path.join(__dirname,'..','core','data'), ident=require(path.join(QUELLE,'identity.js'));
var ORIGINAL=fs.readFileSync(path.join(QUELLE,'generated','trainer.json'),'utf8'), TJ=JSON.parse(ORIGINAL);

/* Mannschaften genau wie im Skript (erster Name je Land und Schluessel) */
var aufl=ident.aliasIndex(JSON.parse(fs.readFileSync(path.join(QUELLE,'aliases.json'),'utf8')));
var kat=JSON.parse(fs.readFileSync(path.join(QUELLE,'generated','katalog.json'),'utf8')), seen={}, ms=[];
kat.dateien.forEach(function(k){ var d=JSON.parse(fs.readFileSync(path.join(QUELLE,'generated',k.datei),'utf8')), land=d.liga.split('.')[0];
  d.teams.forEach(function(n){ var key=aufl(land,n).schluessel, id=land+'|'+key; if(!seen[id]){ seen[id]=1; ms.push({ land:land, name:n, key:key }); } }); });

/* Nachgestellte Wikidata-Antwort je Land: je zugeordnete Mannschaft ein Verein mit ihrem Namen und ihren Amtszeiten */
function antworten(extra){
  var je={}, nr=0;
  ms.forEach(function(t){ var amt=(TJ.teams[t.key]||[]).slice(); if(extra && extra[t.key]) amt=amt.concat(extra[t.key]);
    amt.forEach(function(a, i){ var b={ c:{ value:'Q'+t.land+(nr) }, lab:{ value:t.name }, coach:{ value:'C'+nr+'_'+i }, start:{ value:a[0]+'T00:00:00Z' } };
      if(a[1]) b.end={ value:a[1]+'T00:00:00Z' }; (je[t.land]=je[t.land]||[]).push(b); }); nr++; });
  return je;
}
var WALES=[{ c:{ value:'Qwales1' }, lab:{ value:'Nur Wales FC' }, coach:{ value:'Cw' }, start:{ value:'2020-01-01T00:00:00Z' } }];

/* Ordnerkopie: Skript, identity, aliases; Katalog und Spiele verlinkt; trainer.json als echte Kopie */
function lauf(dateien, ohneAbsicherung, start){   /* ohneAbsicherung: true = alle Stufen weg, 'zweimal' = nur die Zwei-Abrufe-Regel weg */
  var D=fs.mkdtempSync(path.join(os.tmpdir(),'t113-')), C=path.join(D,'core','data'), G=path.join(C,'generated'), W=path.join(D,'wd');
  fs.mkdirSync(G,{ recursive:true }); fs.mkdirSync(W);
  var skript=fs.readFileSync(path.join(QUELLE,'trainer_bauen.js'),'utf8');
  if(ohneAbsicherung){
    var vz=skript; skript=skript.replace('zusammenfuehren(altJ&&altJ.teams, altJ&&altJ.entfernungOffen, e.teams)','zusammenfuehren(null, null, e.teams)');
    if(skript===vz) throw new Error('Gegenprobe: Zwei-Abrufe-Regel nicht gefunden');
  }
  if(ohneAbsicherung===true){
    var vorher=skript;
    skript=skript.replace(/\n  if\(fehlt\.length\)\{[^\n]*/,'').replace(/\n  if\(laender\.length<7\)\{[^\n]*/,'').replace(/\n  if\(altN && n<altN\*0\.98\)\{[^\n]*/,'');
    if(skript===vorher || /altN\*0\.98\)\{/.test(skript)) throw new Error('Gegenprobe: Absicherung nicht gefunden');
  }
  fs.writeFileSync(path.join(C,'trainer_bauen.js'), skript);
  fs.copyFileSync(path.join(QUELLE,'identity.js'), path.join(C,'identity.js'));
  fs.copyFileSync(path.join(QUELLE,'aliases.json'), path.join(C,'aliases.json'));
  fs.symlinkSync(path.join(QUELLE,'generated','katalog.json'), path.join(G,'katalog.json'));
  fs.symlinkSync(path.join(QUELLE,'generated','spiele'), path.join(G,'spiele'));
  fs.writeFileSync(path.join(G,'trainer.json'), start||ORIGINAL);
  Object.keys(dateien).forEach(function(f){ fs.writeFileSync(path.join(W,f), dateien[f]); });
  var r=cp.spawnSync(process.execPath, [path.join(C,'trainer_bauen.js'), '--wd', W], { encoding:'utf8' });
  var neu=fs.readFileSync(path.join(G,'trainer.json'),'utf8');
  fs.rmSync(D,{ recursive:true, force:true });
  return { rc:r.status, aus:(r.stdout||'')+(r.stderr||''), neu:neu };
}
function json(b){ return JSON.stringify({ head:{ vars:[] }, results:{ bindings:b||[] } }); }
var FEHL502='<html><head><title>502 Bad Gateway</title></head><body><center><h1>502 Bad Gateway</h1></center><hr><center>nginx</center></body></html>\n';
function dateienAus(je, kaputt){ /* kaputt: { 'wd_it.json':'502'|'429' } */
  var d={}; ['de','en','es','fr','it','nl','pt'].forEach(function(l){ d['wd_'+l+'.json']=json(je[l]); }); d['wd_en2.json']=json(WALES);
  Object.keys(kaputt||{}).forEach(function(f){ d[f]=kaputt[f]==='502'?FEHL502:''; });
  return d;
}
var JE=antworten();

u.block('Ausgangslage');
u.pruef('echtes trainer.json: mehr als 300 Mannschaften (Bedingung von t38)', TJ.zugeordnet>300);
u.pruef('alle sieben Laender haben nachgestellte Amtszeiten', ['de','en','es','fr','it','nl','pt'].every(function(l){ return (JE[l]||[]).length>0; }));

u.block('Fall 18.12.2026 (it 502, pt 429)');
var f18=lauf(dateienAus(JE, { 'wd_it.json':'502', 'wd_pt.json':'429' }));
u.pruef('Meldung: Abruf unvollstaendig, fehlt it und pt', /Abruf unvollstaendig \(fehlt: it, pt\)/.test(f18.aus));
u.pruef('trainer.json bytegleich, Lauf endet ohne Fehler', f18.neu===ORIGINAL && f18.rc===0);

u.block('Fall 19.12.2026 (de 502, en 502, fr 429, Wales en2 geliefert)');
var f19=lauf(dateienAus(JE, { 'wd_de.json':'502', 'wd_en.json':'502', 'wd_fr.json':'429' }));
u.pruef('Meldung: fehlt de und fr (en gilt wegen en2 als geliefert)', /Abruf unvollstaendig \(fehlt: de, fr\)/.test(f19.aus));
u.pruef('trainer.json bytegleich, Lauf endet ohne Fehler', f19.neu===ORIGINAL && f19.rc===0);

u.block('Nur England faellt aus, Wales (en2) kommt an');
var fen=lauf(dateienAus(JE, { 'wd_en.json':'502' }));
u.pruef('Laenderpruefung greift nicht (en ueber en2), die Mannschaftszahl faengt es ab', !/Abruf unvollstaendig/.test(fen.aus) && /statt bisher \d+ Mannschaften/.test(fen.aus));
u.pruef('trainer.json bytegleich', fen.neu===ORIGINAL);

u.block('Kleiner Teilverlust (Pruefbefund 19.12.): eine Mannschaft fehlt in einem sonst vollstaendigen Abruf');
function gleich(a,b){ var ka=Object.keys(a).sort(), kb=Object.keys(b).sort(); return JSON.stringify(ka)===JSON.stringify(kb) && ka.every(function(k){ return JSON.stringify(a[k])===JSON.stringify(b[k]); }); }
var opfer=ms.filter(function(t){ return TJ.teams[t.key] && TJ.teams[t.key].length>=2; })[0], JEk=JSON.parse(JSON.stringify(JE));
JEk[opfer.land]=JEk[opfer.land].filter(function(b){ return b.lab.value!==opfer.name; });
var k1=lauf(dateienAus(JEk)), k1j=JSON.parse(k1.neu);
u.pruef('erster Abruf ohne die Mannschaft: ihre Amtszeiten bleiben, alle Amtszeiten unveraendert ('+opfer.key+')', gleich(k1j.teams, TJ.teams) && k1j.zugeordnet===TJ.zugeordnet && k1j.entfernungOffen.length===TJ.teams[opfer.key].length);
var k2=lauf(dateienAus(JE), false, k1.neu), k2j=JSON.parse(k2.neu);
u.pruef('naechster Abruf wieder vollstaendig: nichts entfernt, Liste offen leer', gleich(k2j.teams, TJ.teams) && k2j.entfernungOffen.length===0);
var k3=lauf(dateienAus(JEk), false, k1.neu), k3j=JSON.parse(k3.neu);
u.pruef('berechtigte Korrektur: fehlt sie auch im zweiten Abruf hintereinander, wird sie entfernt (alle anderen unveraendert)', !k3j.teams[opfer.key] && k3j.zugeordnet===TJ.zugeordnet-1 && Object.keys(TJ.teams).filter(function(k){ return k!==opfer.key; }).every(function(k){ return JSON.stringify(k3j.teams[k])===JSON.stringify(TJ.teams[k]); }));
var neuA={}; neuA[opfer.key]=[['2026-12-10', null]], kn=lauf(dateienAus(antworten(neuA)));
u.pruef('neue Amtszeit gilt sofort', JSON.parse(kn.neu).teams[opfer.key].some(function(a){ return a[0]==='2026-12-10'; }));
var kg=lauf(dateienAus(JEk), 'zweimal');
u.pruef('Gegenprobe ohne Zwei-Abrufe-Regel: die Mannschaft verschwindet schon beim ersten Teilverlust', !JSON.parse(kg.neu).teams[opfer.key]);

u.block('Gegenproben');
var k=ms.filter(function(t){ return TJ.teams[t.key]; })[0], extra={}; extra[k.key]=[['2026-12-01', null]];
var voll=lauf(dateienAus(antworten(extra)));
var vj=JSON.parse(voll.neu);
u.pruef('vollstaendiger Abruf: trainer.json wird geschrieben (neue Amtszeit steht drin)', voll.neu!==ORIGINAL && vj.zugeordnet===TJ.zugeordnet && vj.teams[k.key].some(function(a){ return a[0]==='2026-12-01'; }));
var g18=lauf(dateienAus(JE, { 'wd_it.json':'502', 'wd_pt.json':'429' }), true), g19=lauf(dateienAus(JE, { 'wd_de.json':'502', 'wd_en.json':'502', 'wd_fr.json':'429' }), true);
u.pruef('ohne Absicherung, Fall 18.12.: trainer.json ueberschrieben, 300 oder weniger (t38 waere rot)', g18.neu!==ORIGINAL && JSON.parse(g18.neu).zugeordnet<=300);
u.pruef('ohne Absicherung, Fall 19.12.: trainer.json ueberschrieben, 300 oder weniger (t38 waere rot)', g19.neu!==ORIGINAL && JSON.parse(g19.neu).zugeordnet<=300);
u.pruef('echtes trainer.json im Repository unveraendert', fs.readFileSync(path.join(QUELLE,'generated','trainer.json'),'utf8')===ORIGINAL);
process.exit(u.bilanz()?1:0);
