/* ===================================================================================
   ONDO CORE - Dauerhafte Ablage verschluesselter Dateien (Auftrag Ondo 29.12.2026: "dauerhafte Aufbewahrung gewaehrleistet").
   Artefakte verfallen nach 90 Tagen, Zwischenspeicher frueher. Darum liegen Sicherungen zusaetzlich als Anhang eines ENTWURFS (Draft-Release "core-tresor"):
   kein Ablaufdatum, 0 Euro, nicht im Git-Verlauf, und als Entwurf nur fuer Personen mit Schreibrecht sichtbar. Hinein kommen NUR Tresor-Dateien (.enc).
   Den Entwurf nie veroeffentlichen und nie loeschen.
   Jede hochgeladene Datei wird sofort wieder geladen und Byte fuer Byte verglichen. Erst danach werden aeltere derselben Gruppe entfernt (--gruppe).
   Aufruf: node core/data/ablage.js legen --datei <x.enc> [--name <n.enc>] [--gruppe <vorsilbe>]
           node core/data/ablage.js holen --vorsilbe <text> --nach <ordner> [--neueste]      node core/data/ablage.js liste | anlegen
   Umgebung: GH_TOKEN, GITHUB_REPOSITORY. Schreibt ok=1|0 und anzahl nach GITHUB_OUTPUT.
   =================================================================================== */
var fs=require('fs'), path=require('path'), MARKE='core-tresor', TITEL='Core-Tresor (verschluesselt) - Entwurf, nicht veroeffentlichen, nicht loeschen';
function neu(o){ var f=o.fetch||fetch, R=o.repo, kopf={ Authorization:'Bearer '+o.token, 'X-GitHub-Api-Version':'2022-11-28', Accept:'application/vnd.github+json' }, warte=o.warte||function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
  async function ruf(url, opt, art){ var r, i; for(i=0;i<4;i++){ try{ r=await f(url, Object.assign({}, opt||{}, { headers:Object.assign({}, kopf, (opt||{}).headers||{}) })); if(r.status<500 && r.status!==429) break; }catch(e){ if(i===3) throw e; } if(!(opt && opt.method==='POST')) await warte(2000*(i+1)); else break; }
    if(!r || !r.ok) throw new Error('Ablage: '+(art||'Anfrage')+' HTTP '+(r?r.status:'-')); return r; }
  var api='https://api.github.com/repos/'+R;
  async function entwurf(anlegen){ for(var s=1;s<20;s++){ var l=await (await ruf(api+'/releases?per_page=100&page='+s,null,'Entwurf suchen')).json(), t=l.filter(function(q){ return q.tag_name===MARKE; })[0]; if(t){ if(!t.draft) throw new Error('Ablage: Entwurf wurde veroeffentlicht - nichts wird abgelegt'); return t; } if(l.length<100) break; }
    if(!anlegen) return null; return (await ruf(api+'/releases',{ method:'POST', body:JSON.stringify({ tag_name:MARKE, name:TITEL, draft:true, body:'Verschluesselte Sicherungen des Core (tresor.js). Ohne die Secrets nicht lesbar.' }) },'Entwurf anlegen')).json(); }
  async function liste(){ var e=await entwurf(false), a=[]; if(!e) return a; for(var s=1;;s++){ var l=await (await ruf(api+'/releases/'+e.id+'/assets?per_page=100&page='+s,null,'Liste')).json(); a=a.concat(l.filter(function(q){ return q.state==='uploaded'; })); if(l.length<100) return a; } }
  async function laden(a){ return Buffer.from(await (await ruf(api+'/releases/assets/'+a.id,{ headers:{ Accept:'application/octet-stream' } },'Laden')).arrayBuffer()); }
  async function legen(datei, name, gruppe){ if(!/\.enc$/.test(name) || !/^ONDOTR\d\n/.test(datei.subarray(0,8).toString('latin1'))) throw new Error('Ablage: nur Tresor-Dateien'); if(gruppe && name.indexOf(gruppe)!==0) throw new Error('Ablage: Name passt nicht zur Gruppe');
    var e=await entwurf(true), vorher=await liste(), gleich=vorher.filter(function(q){ return q.name===name; })[0]; if(gleich){ if((await laden(gleich)).equals(datei)) return { name:name, schonDa:true, entfernt:0 }; throw new Error('Ablage: '+name+' gibt es schon mit anderem Inhalt'); }
    var a=await (await ruf('https://uploads.github.com/repos/'+R+'/releases/'+e.id+'/assets?name='+encodeURIComponent(name),{ method:'POST', headers:{ 'Content-Type':'application/octet-stream' }, body:datei },'Hochladen')).json();
    if(!(await laden(a)).equals(datei)) throw new Error('Ablage: Rueckvergleich fehlgeschlagen');
    var alt=gruppe?vorher.filter(function(x){ return x.name.indexOf(gruppe)===0; }):[], n=0;
    if(alt.some(function(x){ return datei.length<x.size*0.5; })) return { name:name, entfernt:0, geschrumpft:true };   /* neuer Stand viel kleiner: nichts Aelteres entfernen */
    for(var q of alt){ await ruf(api+'/releases/assets/'+q.id,{ method:'DELETE' },'Entfernen'); n++; }
    return { name:name, entfernt:n }; }
  async function holen(vorsilbe, nach, neueste){ var l=(await liste()).filter(function(q){ return q.name.indexOf(vorsilbe)===0; }).sort(function(x,y){ return x.created_at<y.created_at?-1:x.created_at>y.created_at?1:0; }); if(neueste) l=l.slice(-1); if(l.length) fs.mkdirSync(nach,{ recursive:true }); for(var a of l) fs.writeFileSync(path.join(nach,a.name), await laden(a)); return l.map(function(a){ return a.name; }); }
  return { entwurf:entwurf, liste:liste, legen:legen, holen:holen }; }
module.exports={ neu:neu, MARKE:MARKE };
if(require.main===module){ (async function(){
  var arg=function(n){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:null; }, A=neu({ token:process.env.GH_TOKEN, repo:process.env.GITHUB_REPOSITORY }), was=process.argv[2], n=0, ok=1;
  try{ if(was==='legen'){ var d=arg('--datei'), r=await A.legen(fs.readFileSync(d), arg('--name')||path.basename(d), arg('--gruppe')); n=1; console.log('Ablage: '+r.name+(r.schonDa?' war schon da.':' abgelegt und geprueft, '+r.entfernt+' aeltere entfernt.')); if(r.geschrumpft) console.log('::warning::Neuer Stand ist viel kleiner als der vorige - die aeltere Sicherung bleibt deshalb erhalten.'); }
    else if(was==='holen'){ var l=await A.holen(arg('--vorsilbe'), arg('--nach'), process.argv.indexOf('--neueste')>=0); n=l.length; console.log('Ablage: '+n+' Datei(en) geholt.'); }
    else if(was==='anlegen'){ await A.entwurf(true); console.log('Ablage: Entwurf vorhanden.'); }
    else if(was==='liste'){ var a=await A.liste(); n=a.length; a.forEach(function(q){ console.log(q.name+'\t'+q.size+'\t'+q.created_at); }); } else throw new Error('Ablage: legen, holen, anlegen oder liste'); }
  catch(e){ ok=0; console.log('::warning::'+(/^Ablage:/.test(e.message)?e.message:'Ablage nicht erreichbar')); if(process.argv.indexOf('--streng')>=0) process.exitCode=1; }
  if(process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT,'ok='+ok+'\nanzahl='+n+'\n');
})(); }
