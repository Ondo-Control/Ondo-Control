/* Auftrag Ondo 29.12.2026: gemessene Torchancen (bsd_xg.js, Aufnahmeverfahren) und dauerhafte Ablage (ablage.js). Attrappen, kein Netz. */
var u=require('./umgebung.js'), fs=require('fs'), os=require('os'), path=require('path'), X=require('../core/data/bsd_xg.js'), A=require('../core/data/ablage.js'), AL=require('../core/model/aufnahme_lauf.js'), AU=require('../core/model/aufnahme.js');
(async function(){
u.block('xG sammeln');
function s(i,d,x){ return Object.assign({ bsd:i, datum:d, hk:'h'+i, gk:'g'+i, liga:1, aufst:{ status:'confirmed' } },x||{}); }
var alle=[s(1,'2022-08-01'),s(2,'2024-08-01'),s(3,'2026-09-01'),s(4,'2022-06-30'),s(5,'2024-08-02',{ liga:2 }),s(6,'2027-01-10'),s(7,'2027-01-09'),s(8,'2024-08-03',{ aufst:{ status:'predicted' } })], erste=function(q){ return q.liga===1; };
var sp0={}, sp={ lesen:function(n){ return sp0[n]?JSON.parse(sp0[n]):null; }, schreiben:function(n,o){ sp0[n]=JSON.stringify(o); } };
function antw(h,a,est){ return { status:200, json:{ xg_estimated:est, stats:{ home:{ total_shots:9, xg:{ actual:h, estimated:est } }, away:{ total_shots:5, xg:{ actual:a, estimated:est } } } } }; }
var gef=[], hol=async function(p){ var i=Number(/events\/(\d+)/.exec(p)[1]); gef.push(i); return i===1?antw(1.5,0.5,true):i===7?{ status:200, json:{ xg_estimated:false } }:antw(1+i/10,0.5,false); };
function lauf(o){ return X.lauf(Object.assign({ hol:hol, speicher:sp, spiele:alle, erste:erste, heute:'2027-01-10', stichtag:'2026-08-01', kontingent:100 },o||{})); }
var b1=await lauf({ kontingent:3, schonVerbraucht:2 });
u.pruef('zuerst Spiele vor dem Stichtag, neueste zuerst; Kontingent zaehlt die anderen Sammler mit (2 + 1 = 3)', gef.join()==='2' && /Tageskontingent/.test(b1.abbruch) && b1.verbrauchHeute===3 && b1.offenVorStichtag===1);
fs.mkdirSync(path.join(os.tmpdir(),'xg-t'),{ recursive:true }); var C=path.join(os.tmpdir(),'xg-t'); fs.writeFileSync(path.join(C,'xg.json'),sp0['xg.json']);
u.pruef('unvollstaendig: das Aufnahmeverfahren bekommt noch nichts (kein Versuch je Teilstand)', X.quelle(C)===null && X.quelle(null)===null);
var b2=await lauf(); u.pruef('naechster Lauf holt nur Fehlendes: Spiel 1, dann laufende Saison; vor Juli 2022, zweite Liga, heute und ohne bestaetigte Elf nie', gef.slice(1).join()==='1,7,3' && b2.nurGeschaetzt===1 && b2.gemessen===1);
u.pruef('frisches Spiel ohne Wert wird nicht als fehlend abgelegt, sondern spaeter noch einmal geholt', b2.spaeterNochmal===1 && !sp.lesen('xg.json').spiele[7]);
fs.writeFileSync(path.join(C,'xg.json'),sp0['xg.json']); var Q=X.quelle(C), z=Q.text.trim().split('\n');
u.pruef('vollstaendig: Tabelle fuer das Aufnahmeverfahren; geschaetzter Wert bleibt leer (fehlend, nicht 0)', z.length===4 && z[1]==='2022-08-01,h1,g1,,' && z[2]==='2024-08-01,h2,g2,1.2,0.5');
u.pruef('Zaehlung je Saison ohne Werte', JSON.stringify(X.zaehlen(sp.lesen('xg.json')))==='{"2022-23":{"abgefragt":1,"gemessen":0},"2024-25":{"abgefragt":1,"gemessen":1},"2026-27":{"abgefragt":1,"gemessen":1}}');
gef=[]; var b3=await X.lauf({ hol:async function(p){ gef.push(p); return { status:429 }; }, speicher:{ lesen:function(){ return null; }, schreiben:function(){} }, spiele:alle, erste:erste, heute:'2027-01-10', stichtag:'2026-08-01', kontingent:100, parallel:2 });
u.pruef('Anfragegrenze beendet sofort und sauber', /429/.test(b3.abbruch) && gef.length<=2);
u.block('xG im bestehenden Aufnahmeverfahren');
function rnd(k){ return function(){ k=(k*1664525+1013904223)%4294967296; return k/4294967296; }; }
function welt(seed, info){ var r=rnd(seed), st=[], i, core=[], spl={}, id=0; for(i=0;i<20;i++) st.push(r()*2-1); for(var sa=0;sa<4;sa++) for(var t=0;t<38;t++) for(var k=0;k<10;k++){ var h=(k*2+t)%20, g=(k*2+1+t*3)%20; if(h===g) g=(g+1)%20; var d=new Date(Date.UTC(2022,7,1)+(sa*300+t*7)*86400000).toISOString().slice(0,10), pH=1/(1+Math.exp(-((st[h]-st[g]+0.3)*1.6))), w=r(), y=w<pH*0.75?0:(w<pH*0.75+0.25?1:2); spl[++id]=[d,'t'+h,'t'+g,1.6+(info?0.5*st[h]:0)+2*(r()-0.5),1.6+(info?0.5*st[g]:0)+2*(r()-0.5),1]; core.push({ r:{ datum:d, liga:'t.1', heimKey:'t'+h, gastKey:'t'+g, id:'s'+id, rolle:sa<3?'lernen':'pruefen' }, x:{ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.3) }, y:y }); } return { core:core, st:{ spiele:spl } }; }
var tmp=fs.mkdtempSync(path.join(os.tmpdir(),'xga-')); async function nimm(w){ var PB=require('../core/model/pruefbuch.js'), buch=PB.leer(), o={ hier:tmp, eigene:{ name:X.QUELLE, quelle:X.QUELLE, datei:X.DATEI, lizenz:'L', text:X.csv(w.st) }, buch:buch, kontext:{ zeilen:w.core, basis:[], stichtag:'2100-01-01', schluessel:function(n){ return [n]; } }, holerJson:async function(){ throw new Error('Netz'); }, holerText:async function(){ throw new Error('Netz'); }, training:{ maxRunden:60, geduld:6, lernrate:1, bremse:0.0001 } }; var a=await AL.lauf(o), b=await AL.lauf(o); return { a:a, b:b, buch:buch }; }
var gut=await nimm(welt(5,true)), leer=await nimm(welt(5,false)), v=gut.buch.versuche[0];
u.pruef('nuetzliche Torchancen werden als KANDIDAT aufgenommen (nicht sofort in die Tipps); ein Versuch, zwei Tests im Pruefbuch', gut.a.aufgenommen.modelle.length===1 && gut.a.aufgenommen.modelle[0].status==='kandidat' && gut.buch.versuche.length===1 && v.tests===2 && v.art==='aufnahme:'+X.QUELLE+'/'+X.DATEI);
u.pruef('zweiter Lauf mit demselben Stand: Wiederholung, kein weiterer Versuch', gut.buch.versuche.length===1 && /Wiederholung/.test(gut.b.bericht.quellen[0].dateien[0].grund));
u.pruef('Gegenprobe: Zufallszahlen als Torchancen werden abgelehnt', leer.a.aufgenommen.modelle.length===0 && leer.a.bericht.abgelehnt===2);
var j=gut.a.bericht; u.pruef('Bericht enthaelt keine einzelnen Spielwerte', !/2022-08-01/.test(JSON.stringify(j)) );
u.block('Dauerhafte Ablage');
var netz={ rel:[], ass:[], n:0, geloescht:[] }, kaputt=false;
var f=async function(url,opt){ opt=opt||{}; var m=opt.method||'GET', ja=function(o,st){ return { ok:true, status:st||200, json:async function(){ return o; }, arrayBuffer:async function(){ return o; } }; };
  if(/uploads\.github/.test(url)){ var a={ id:++netz.n, name:decodeURIComponent(url.split('name=')[1]), size:opt.body.length, state:'uploaded', created_at:'2027-01-'+String(netz.n).padStart(2,'0'), d:Buffer.from(opt.body) }; if(kaputt) a.d[a.d.length-1]^=1; netz.ass.push(a); return ja(a,201); }
  if(m==='DELETE'){ var id=Number(url.split('/').pop()); netz.geloescht.push(netz.ass.filter(function(q){ return q.id===id; })[0].name); netz.ass=netz.ass.filter(function(q){ return q.id!==id; }); return ja(null,204); }
  if(/releases\/assets\//.test(url)){ var w=netz.ass.filter(function(q){ return q.id===Number(url.split('/').pop()); })[0]; return ja(w.d.buffer.slice(w.d.byteOffset,w.d.byteOffset+w.d.length)); }
  if(/\/assets\?/.test(url)) return ja(netz.ass); if(m==='POST'){ var rl=Object.assign({ id:5 },JSON.parse(opt.body)); netz.rel.push(rl); return ja(rl,201); } if(/\/releases\?/.test(url)) return ja(netz.rel); return { ok:false, status:404 }; };
var ab=A.neu({ fetch:f, token:'t', repo:'o/r', warte:async function(){} }), enc=function(n){ return Buffer.concat([Buffer.from('ONDOTR2\n'),Buffer.alloc(n,7)]); };
async function wirft(p){ try{ await p; return false; }catch(e){ return e.message; } }
u.pruef('nichts Unverschluesseltes kommt hinein', /nur Tresor-Dateien/.test(await wirft(ab.legen(Buffer.from('{"quote":2.1}'),'x.enc'))) && /nur Tresor-Dateien/.test(await wirft(ab.legen(enc(5),'x.json'))) && netz.ass.length===0);
await ab.legen(enc(100),'bsd-stand-2026-12-1.enc','bsd-stand-2026-12-'); await ab.legen(enc(110),'bsd-stand-2027-01-1.enc','bsd-stand-2027-01-'); var r2=await ab.legen(enc(120),'bsd-stand-2027-01-2.enc','bsd-stand-2027-01-');
u.pruef('Ablage ist ein Entwurf; innerhalb des Monats bleibt der neueste Stand, der Dezemberstand bleibt fuer immer', netz.rel.length===1 && netz.rel[0].draft===true && r2.entfernt===1 && netz.ass.map(function(q){ return q.name; }).join()==='bsd-stand-2026-12-1.enc,bsd-stand-2027-01-2.enc');
var r3=await ab.legen(enc(10),'bsd-stand-2027-01-3.enc','bsd-stand-2027-01-'); u.pruef('neuer Stand viel kleiner (Verdacht auf Datenverlust): der aeltere bleibt', r3.geschrumpft===true && netz.ass.length===3);
kaputt=true; var vor=netz.geloescht.length, fe=await wirft(ab.legen(enc(130),'bsd-stand-2027-01-4.enc','bsd-stand-2027-01-')); kaputt=false; u.pruef('Hochladen beschaedigt: Fehler, nichts Aelteres wird entfernt', /Rueckvergleich/.test(fe) && netz.geloescht.length===vor);
var hd=path.join(tmp,'h'), h1=await ab.holen('bsd-stand-2026',hd,true); u.pruef('Zurueckholen liefert dieselben Bytes; kein Treffer = leere Liste ohne Fehler', h1.length===1 && fs.readFileSync(path.join(hd,h1[0])).equals(enc(100)) && (await ab.holen('gibtesnicht',hd)).length===0);
netz.rel[0].draft=false; u.pruef('wurde der Entwurf veroeffentlicht, wird nichts mehr abgelegt', /veroeffentlicht/.test(await wirft(ab.legen(enc(9),'z.enc'))));
/* 30.12.2026: "$m${{ github.run_id }}" wurde zu "$m5279..." - fuer die Shell ein leerer Name; die Sicherung fiel aus und der Lauf blieb gruen. Darum laufen hier die ECHTEN Befehle des Ablaufplans, node ist eine Attrappe. */
var wd=__dirname+'/../.github/workflows/', wy=fs.readFileSync(wd+'core-daten.yml','utf8'), at=path.join(tmp,'bin'); fs.mkdirSync(at,{ recursive:true }); fs.writeFileSync(path.join(at,'node'),'#!/bin/sh\necho "$@"\n',{ mode:0o755 });
var stuecke=wy.split('\n      - '), befehl=function(id){ var t=stuecke.filter(function(q){ return q.indexOf('\n        id: '+id+'\n')>=0; })[0]; return t.slice(t.indexOf('run: |')+6).replace(/\$\{\{ github\.run_id \}\}/g,'52791462450'); };
u.pruef('Tageslauf: beide Sicherungen bekommen einen Namen, der zu ihrer Gruppe passt', [['bsd_ablage','bsd-stand'],['wert_ablage','wert-archiv']].every(function(q){ var r=require('child_process').spawnSync('bash',['-e','-c',befehl(q[0])],{ encoding:'utf8', env:{ PATH:at+':'+process.env.PATH, RUNNER_TEMP:'/t' } }).stdout; return new RegExp('^core/data/tresor.js paket .*--nach /t/ablage/'+q[1]+'-\\d{4}-\\d\\d-52791462450\\.enc\\ncore/data/ablage.js legen --streng --datei /t/ablage/('+q[1]+'-\\d{4}-\\d\\d-)52791462450\\.enc --gruppe \\1\\n$').test(r); }));
u.pruef('kein Ablaufplan haengt einen GitHub-Wert ohne Klammern an einen Shell-Namen', fs.readdirSync(wd).every(function(d){ return !/\$[A-Za-z_]\w*\$\{\{/.test(fs.readFileSync(wd+d,'utf8')); }));
/* 31.12.2026 (Befund ChatGPT): Auch eine gescheiterte Verschluesselung oder eine dadurch uebersprungene Pflichtsicherung macht den Lauf rot, die Tagesdaten werden trotzdem
   gespeichert. Der Ablauf wird nachgespielt: ECHTE Bedingungen, ECHTE Befehle, echter Tresor; Attrappen sind nur GitHub (gh, Ablage, Artefakte), das Rechnen und der Commit. */
var T2=require('../core/data/tresor.js'), G1='geheim-nummer-eins-1234', G3='geheim-nummer-zwei-5678', cps=require('child_process'), REPO=path.join(__dirname,'..');
var IDS=['bsd_auf','bsd_zu','bsd_ablage','quoten_zu','quoten_artefakt','wert','wert_zu','wert_artefakt','wert_ablage','tagesdaten',null];
/* o: { quoten:bool, stoer:{ id: 'secret'|'absturz'|'netz' }, archivWeg:bool } -> { rot, gespeichert, text, archivAus, st } */
function nachspielen(o){
  var W=fs.mkdtempSync(path.join(os.tmpdir(),'lauf')), RT=path.join(W,'rt'), B=path.join(W,'bin'), st={}, jobOk=true, text='', stoer=o.stoer||{}; [RT,B,path.join(W,'kl')].forEach(function(d){ fs.mkdirSync(d,{ recursive:true }); });
  fs.writeFileSync(path.join(W,'kl','a.json'),'{"a":1}'); T2.zu(path.join(W,'kl'),path.join(W,'bsd_tresor'),[G1,G3],'bsd');
  /* zwei fruehere Laeufe: 1 gruen, 2 (neuer) rot; beide mit Archiv */
  ['1','2'].forEach(function(n){ var k=path.join(W,'arch'+n); fs.mkdirSync(k); fs.writeFileSync(path.join(k,'wert_archiv.json'),'{"aus":"lauf'+n+'"}'); T2.zu(k,path.join(W,'art'+n),[G3,G1],'quoten'); });
  if(o.quoten) fs.writeFileSync(path.join(RT,'quoten_roh.json'),'{}'); fs.writeFileSync(path.join(RT,'markt_prognose.json'),'{}');
  fs.writeFileSync(path.join(B,'node'),'#!/bin/bash\n[ "$STOER" = absturz ] && exit 134\ncase "$1" in\n core/data/tresor.js) s="$1"; shift; exec "'+process.execPath+'" "'+REPO+'/$s" "$@";;\n core/data/ablage.js) [ "$STOER" = netz ] && exit 1; while [ $# -gt 0 ]; do [ "$1" = --datei ] && { [ -s "$2" ] || exit 1; }; shift; done; exit 0;;\n core/model/wert_messung.js) if [ -f "$QUOTEN_ROH_PFAD" ]; then cp "$WERT_ARCHIV_ALT" "$WERT_ARCHIV_NEU"; fi;;\n *) exit 99;;\nesac\n',{ mode:0o755 });
  fs.writeFileSync(path.join(B,'gh'),'#!/bin/bash\ncase "$1 $2" in\n "run list") case "$*" in *"--status completed"*) printf "2\\n1\\n";; *"--status success"*) echo 1;; esac;;\n "run download") '+(o.archivWeg?'exit 1':'mkdir -p "$7"; cp "'+W+'/art$3/"*.enc "$7/"')+';;\n "api "*) echo 77;;\nesac\n',{ mode:0o755 });
  function wert(a){ a=a.trim(); var m; if(a==='github.run_id') return '900'; if(a==='github.repository') return 'o/r'; if(a==='runner.temp') return RT; if(a==='secrets.BSD_API_KEY') return G1; if(a==='secrets.ODDS_API_KEY') return G3; if(a==='github.token') return 't';
    if((m=/^steps\.(\w+)\.outcome$/.exec(a))) return (st[m[1]]||{}).outcome||''; if((m=/^steps\.(\w+)\.outputs\.(\w+)$/.exec(a))) return ((st[m[1]]||{}).aus||{})[m[2]]||''; throw new Error('unbekannter Ausdruck '+a); }
  function fuelle(s){ return s.replace(/\$\{\{(.*?)\}\}/g,function(_,a){ return wert(a); }); }
  function bedingung(c){ var immer=/always\(\)/.test(c||''); if(!immer && !jobOk) return false; if(!c) return true; return c.split('&&').every(function(q){ q=q.trim(); if(q==='always()') return true; var m=/^(\S+) (==|!=) '(.*)'$/.exec(q); if(!m) throw new Error('unbekannte Bedingung '+q); return (wert(m[1])===m[3])===(m[2]==='=='); }); }
  IDS.forEach(function(id){
    var s=id?stuecke.filter(function(q){ return q.indexOf('\n        id: '+id+'\n')>=0; })[0]:stuecke[stuecke.length-1], k=id||'schluss', aus=path.join(W,'aus_'+k), r=0, env={ PATH:B+':'+process.env.PATH, RUNNER_TEMP:RT, GITHUB_OUTPUT:aus, STOER:stoer[k]||'' };
    if(!bedingung((/\n        if: (.*)/.exec(s)||[])[1])){ st[k]={ outcome:'skipped' }; return; }
    fs.writeFileSync(aus,''); (((/\n        env:\n((?:          .*\n)+)/.exec(s)||[])[1]||'').match(/\w+: .*/g)||[]).forEach(function(z){ var i=z.indexOf(': '); env[z.slice(0,i)]=fuelle(z.slice(i+2)); });
    if(stoer[k]==='secret') env.TRESOR_SCHLUESSEL='';
    if(id==='tagesdaten' || /\n        uses: /.test(s)) r=stoer[k]?1:0;
    else { var t=s.slice(s.indexOf('run: ')+5).replace(/^\|\n/,'').split(/\n(?:      # |\n)/)[0], p=cps.spawnSync('bash',['-e','-c',fuelle(t)],{ cwd:W, encoding:'utf8', env:env }); r=p.status; if(!id) text=p.stdout; }
    var a={}; fs.readFileSync(aus,'utf8').split('\n').forEach(function(z){ var i=z.indexOf('='); if(i>0) a[z.slice(0,i)]=z.slice(i+1); });
    st[k]={ outcome:r?'failure':'success', aus:a }; if(r && !/\n        continue-on-error: true/.test(s)) jobOk=false;
  });
  var na=path.join(RT,'wert_neu','wert_archiv.json'), e={ rot:!jobOk, gespeichert:st.tagesdaten.outcome==='success', text:text, archivAus:fs.existsSync(na)?JSON.parse(fs.readFileSync(na,'utf8')).aus:null, st:st }; fs.rmSync(W,{ recursive:true, force:true }); return e;
}
u.block('Pflichtsicherung im Tageslauf (nachgespielt)');
var gQ=nachspielen({ quoten:true }), gO=nachspielen({ quoten:false });
u.pruef('alles in Ordnung: gruen, mit Quoten wie ohne; ohne Quoten wird das Quoten-Archiv zu Recht uebersprungen', !gQ.rot && gQ.gespeichert && gQ.st.wert_ablage.outcome==='success' && !gO.rot && gO.gespeichert && gO.st.wert_ablage.outcome==='skipped' && /Alle Pflichtsicherungen/.test(gQ.text));
function rotAber(o, was, uebersprungen){ var e=nachspielen(o), ok=e.rot && e.gespeichert && e.text.indexOf(was)>=0 && /Die Tagesdaten sind gespeichert/.test(e.text) && (!uebersprungen || e.st[uebersprungen].outcome==='skipped'); if(!ok) console.log(JSON.stringify(o), JSON.stringify(e)); return ok; }
u.pruef('Verschluesselung scheitert (Secret fehlt): Pflichtsicherung wird uebersprungen, Lauf rot, Tagesdaten gespeichert', rotAber({ quoten:true, stoer:{ bsd_zu:'secret' } },'Bzzoiro-Daten dauerhaft (skipped)','bsd_ablage') && rotAber({ quoten:true, stoer:{ wert_zu:'secret' } },'Quoten-Archiv dauerhaft (skipped)','wert_ablage') && rotAber({ quoten:true, stoer:{ quoten_zu:'secret' } },'Quoten dieses Laufs (skipped)','quoten_artefakt'));
u.pruef('Verschluesselung stuerzt ab: Lauf rot, Tagesdaten trotzdem gespeichert', ['bsd_zu','quoten_zu','wert_zu'].every(function(i){ var s={}; s[i]='absturz'; return rotAber({ quoten:true, stoer:s },'(skipped)'); }));
u.pruef('Tresor laesst sich nicht oeffnen, auch im Lauf ohne Quoten: rot, Tagesdaten gespeichert', rotAber({ quoten:false, stoer:{ bsd_auf:'secret' } },'Bzzoiro-Daten dauerhaft (skipped)','bsd_ablage') && rotAber({ quoten:false, stoer:{ bsd_auf:'absturz' } },'Bzzoiro-Daten dauerhaft (skipped)','bsd_ablage'));
u.pruef('Ablage oder Artefakt nicht erreichbar: rot, Tagesdaten gespeichert', [['bsd_ablage','Bzzoiro-Daten dauerhaft (failure)'],['wert_ablage','Quoten-Archiv dauerhaft (failure)'],['wert_artefakt','Quoten-Archiv fuer den naechsten Lauf (failure)'],['quoten_artefakt','Quoten dieses Laufs (failure)']].every(function(q){ var s={}; s[q[0]]='netz'; return rotAber({ quoten:true, stoer:s },q[1]); }));
u.pruef('altes Quoten-Archiv nicht ladbar oder Messung abgestuerzt: rot, Tagesdaten gespeichert', rotAber({ quoten:true, archivWeg:true },'Quoten-Archiv dauerhaft (skipped)','wert_ablage') && rotAber({ quoten:false, stoer:{ wert:'absturz' } },'Quoten-Archiv dauerhaft (skipped)'));
u.pruef('nach einem roten Lauf macht das Quoten-Archiv dort weiter, nicht beim letzten gruenen', gQ.archivAus==='lauf2');
var nc=nachspielen({ quoten:true, stoer:{ tagesdaten:'netz', bsd_zu:'secret' } }); u.pruef('scheitert auch der Commit, behauptet die Meldung nicht das Gegenteil', nc.rot && /NICHT gespeichert/.test(nc.text));
fs.rmSync(tmp,{ recursive:true, force:true }); fs.rmSync(C,{ recursive:true, force:true });
process.exit(u.bilanz());
})().catch(function(e){ console.error(e); process.exit(1); });
