/* ===================================================================================
   ONDO CORE - Marktwerte der Spieler von Bzzoiro sammeln, hoechstens einmal je Woche und Mannschaft (28.12.2026).
   Lizenz wie bsd_sammeln.js (Data licence 4.0): Speichern fuer eigene Zwecke und KI-Training erlaubt, Rohdaten nicht weitergeben. Darum liegen die
   Werte nur verschluesselt im Zwischenspeicher des Laufs (tresor.js), nie im Klartext und nie im Repo: marktwerte.json (letzter Stand je Mannschaft) und marktwerte_JJJJ-MM.json (jeder Wochenstand
   mit Abrufzeit, damit spaeter zeitpunkt-treu gelernt werden kann). Ins Repo kommt nur generated/bsd_marktwerte_stand.json mit Zaehlwerten.
   Schnittstelle: /api/v2/players/?team_id=..&limit=200 (Feld market_value_eur). Ohne Marktwert wird der Spieler als null gemerkt, nie als 0.
   Aufruf: node core/data/bsd_marktwerte.js --cache <ordner> [--budget 400] [--minuten 5]   (Schluessel: Umgebung BSD_API_KEY)
   =================================================================================== */
var fs=require('fs'), path=require('path'), KW=require('../model/kaderwert.js');
var TAGE=7;
/* Bzzoiro-Mannschaften der Core-Mannschaften in unseren kommenden Spielen: [teamId] (ids = gelernte Zuordnung { teamId: unserSchluessel }) */
function mannschaften(ids, schluessel){ var s={}; schluessel.forEach(function(k){ s[k]=1; }); return Object.keys(ids||{}).filter(function(t){ return s[ids[t]]; }).sort(function(a,b){ return Number(a)-Number(b); }); }
async function lauf(o){
  var sp=o.speicher, st=sp.lesen('marktwerte.json')||{ schema:1, teams:{} }, jetzt=o.jetzt, mon='marktwerte_'+jetzt.slice(0,7)+'.json', V=null, b={ teams:o.teams.length, frisch:0, geholt:0, spieler:0, mitWert:0, leer:0, anfragen:0, fehler:[], abbruch:null }, t0=(o.uhr||Date.now)();
  try{
    for(var i=0;i<o.teams.length;i++){
      var t=o.teams[i], alt=st.teams[t];
      if(alt && Date.parse(jetzt)-Date.parse(alt.geholt)<TAGE*86400000-3600000*6){ b.frisch++; continue; }
      if((o.uhr||Date.now)()-t0>(o.zeitGrenzeMs||Infinity)){ b.abbruch='Zeitgrenze erreicht'; break; }
      var kader={}, off=0, n=0;
      while(true){
        if(b.anfragen>=o.budget) throw Object.assign(new Error('Budget'), { budget:true });
        b.anfragen++; var r=await o.hol('/api/v2/players/?team_id='+t+'&limit=200&offset='+off);
        if(r.status===429) throw Object.assign(new Error('HTTP 429'), { budget:true });
        if(r.status!==200){ b.fehler.push('players '+r.status); kader=null; break; }
        var l=Array.isArray(r.json)?r.json:((r.json&&r.json.results)||[]);
        l.forEach(function(p){ if(!p || p.id===undefined) return; var w=p.market_value_eur; w=(w===null||w===undefined||w==='')?null:Number(w); kader[p.id]=(w!==null && isFinite(w) && w>0)?w:null; n++; });
        if(l.length<200) break; off+=200; if(off>=1000) break;
      }
      if(!kader) continue; if(!n){ b.leer++; continue; }   /* leere Antwort ueberschreibt nie einen alten Stand */
      st.teams[t]={ geholt:jetzt, kader:kader }; b.geholt++; b.spieler+=n; b.mitWert+=Object.keys(kader).filter(function(k){ return kader[k]!==null; }).length;
      V=V||sp.lesen(mon)||{}; (V[t]=V[t]||{})[jetzt.slice(0,10)]=kader;
    }
  }catch(e){ b.abbruch=e.budget?(e.message==='Budget'?'Budget erreicht':'Anfragegrenze (429)'):String(e.message).slice(0,80); }
  sp.schreiben('marktwerte.json', st); if(V) sp.schreiben(mon, V);
  b.teamsMitStand=Object.keys(st.teams).length; return b;
}
/* Kaderwerte kommender Spiele, Rechnung wie im bestaetigten Nachweis (tm_kaderwert.py, Pruefbuch-Versuch 17; berichtigt 29.12.2026, Befunde ChatGPT):
     letzt  Summe der Marktwerte der Startelf des vorigen Ligaspiels (nicht die von Bzzoiro vorausgesagte Elf)
     best   Summe der elf hoechsten Marktwerte aller Spieler, die in den letzten 90 Tagen im Spieltagskader (Startelf oder Bank) standen, dazu die Startelf des vorigen Ligaspiels
     nur erste Ligen, nur Ligaspiele STRENG vor dem Spieltag, mindestens 5 Ligaspiele mit voller Startelf; Marktwert = letzter Stand streng vor dem Spieltag
   spiele: jedes Spiel einmal (bsd_speicher.js); erste(spiel) -> true, wenn beide Seiten in einer ersten Liga spielen; wert(spielerId, datum) -> Euro oder null.
   Marktwert unbekannt: Bzzoiro kennt deutlich weniger Spieler als der Nachweis-Bestand. Eine 0 dafuer waere eine erfundene Zahl. Darum gilt: Fehlt ein Wert in der
   vorigen Startelf, gibt es fuer das Spiel KEINEN Kaderwert (Kw tippt dann wie A). */
var MIN_SPIELE=5, KADER_TAGE=90;
function tageDazwischen(a, b){ return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000); }
function geschichte(spiele, erste){
  var je={}; spiele.forEach(function(s){ var a=s&&s.aufst; if(!a || a.status!=='confirmed' || !erste(s)) return; [[s.hk,a.elf_h,a.bank_h],[s.gk,a.elf_a,a.bank_a]].forEach(function(q){ (je[q[0]]=je[q[0]]||[]).push({ d:s.datum, geholt:a.geholt||null, elf:q[1]||[], bank:q[2]||[] }); }); });
  Object.keys(je).forEach(function(k){ je[k].sort(function(x,y){ return x.d<y.d?-1:x.d>y.d?1:0; }); }); return je;
}
/* { letzte, kader } einer Mannschaft vor dem Spieltag d, null bei zu wenig Vorgeschichte */
function kaderVor(liste, d){
  var vor=(liste||[]).filter(function(q){ return q.d<d; }), volle=vor.filter(function(q){ return q.elf.length===11; }); if(volle.length<MIN_SPIELE) return null;
  var letzte=volle[volle.length-1].elf, k={}; letzte.forEach(function(p){ k[p]=1; }); vor.forEach(function(q){ if(tageDazwischen(q.d,d)<=KADER_TAGE) q.elf.concat(q.bank).forEach(function(p){ k[p]=1; }); });
  return { letzte:letzte, kader:Object.keys(k), mitBank:vor.some(function(q){ return q.bank.length>0 && tageDazwischen(q.d,d)<=KADER_TAGE; }) };
}
function seite(K, d, wert, fehltIstNull){
  if(!K) return null; var zahl=function(p){ var v=wert(p,d); return typeof v==='number' && v>0?v:null; }, e=K.letzte.map(zahl); if(!fehltIstNull && e.some(function(v){ return v===null; })) return null;
  var w=K.kader.map(zahl).filter(function(v){ return v!==null; }).sort(function(a,b){ return b-a; }); if(!fehltIstNull && w.length<11) return null;
  var s=function(l){ return l.reduce(function(a,b){ return a+(b||0); },0); }; return { best:s(w.slice(0,11)), elf:s(e) };
}
/* fehltIstNull: nur fuer den Gleichheitsnachweis mit tm_kaderwert.py (dort zaehlt ein fehlender Wert als 0) */
function kommendRechnen(spiele, erste, wert, ab, fehltIstNull){
  var je=geschichte(spiele, erste), out={};
  spiele.forEach(function(s){ if(!s || s.datum<ab || (s.aufst && s.aufst.status==='confirmed' && !fehltIstNull) || !erste(s)) return;
    var h=seite(kaderVor(je[s.hk],s.datum),s.datum,wert,fehltIstNull), a=seite(kaderVor(je[s.gk],s.datum),s.datum,wert,fehltIstNull), w=KW.spiel(h,a); if(w) out[s.datum+'|'+s.hk+'|'+s.gk]=w; });
  return out;
}
/* Marktwert je Spieler aus allen gesammelten Kadern: gewechselte Spieler stehen beim neuen Verein, ihr Wert gilt weiter. Es zaehlt der letzte Stand streng vor dem Spieltag. */
function werteTabelle(markt){ var t={}; Object.keys(markt.teams||{}).forEach(function(i){ var q=markt.teams[i], z=(q.geholt||'').slice(0,10); Object.keys(q.kader||{}).forEach(function(p){ var v=q.kader[p]; if(v>0 && (!t[p] || t[p].z<z)) t[p]={ z:z, v:v }; }); });
  return function(p, d){ var q=t[p]; return q && q.z<d?q.v:null; }; }
/* ligen: { 'datum|hk|gk': liga } aus Bestand und Prognose */
function ersteLiga(ligen){ return function(s){ return /\.1$/.test(ligen[s.datum+'|'+s.hk+'|'+s.gk]||''); }; }
function kommend(cache, spiele, ab, ligen){ var f=path.join(cache,'marktwerte.json'); return fs.existsSync(f)?kommendRechnen(spiele, ersteLiga(ligen), werteTabelle(JSON.parse(fs.readFileSync(f,'utf8'))), ab):{}; }
module.exports={ mannschaften:mannschaften, lauf:lauf, geschichte:geschichte, kaderVor:kaderVor, seite:seite, kommendRechnen:kommendRechnen, werteTabelle:werteTabelle, ersteLiga:ersteLiga, kommend:kommend, TAGE:TAGE };

if(require.main===module){
  var args=process.argv.slice(2), arg=function(n,d){ var i=args.indexOf(n); return i>=0?args[i+1]:d; }, key=process.env.BSD_API_KEY, cache=arg('--cache'), hier=__dirname, G=path.join(hier,'..','model','generated');
  if(!key || !cache || !fs.existsSync(path.join(cache,'zustand.json'))){ console.log('Marktwerte: Schluessel oder Zwischenspeicher fehlt - nichts gesammelt.'); process.exit(0); }
  var sp={ lesen:function(n){ var f=path.join(cache,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }, schreiben:function(n,o){ fs.writeFileSync(path.join(cache,n), JSON.stringify(o)); } };
  var pf=path.join(G,'prognose.json'), pr=fs.existsSync(pf)?sp.lesen(path.relative(cache,pf)):{ spiele:[] }, ks=[]; (pr.spiele||[]).forEach(function(s){ if(s.schluessel) ks.push(s.schluessel.heim, s.schluessel.gast); });
  var hol=async function(p){ await new Promise(function(ok){ setTimeout(ok,150); }); var r=await fetch('https://sports.bzzoiro.com'+p,{ headers:{ Authorization:'Token '+key, Accept:'application/json' } }), j=null; try{ j=await r.json(); }catch(e){} return { status:r.status, json:j }; };
  lauf({ hol:hol, speicher:sp, teams:mannschaften(sp.lesen('zustand.json').ids, ks), jetzt:new Date().toISOString(), budget:Number(arg('--budget',400)), zeitGrenzeMs:Number(arg('--minuten',5))*60000 }).then(function(b){
    b.text='Marktwerte (Bzzoiro): '+b.teams+' Mannschaften mit kommenden Spielen, '+b.frisch+' noch frisch, '+b.geholt+' neu geholt ('+b.mitWert+' von '+b.spieler+' Spielern mit Wert), '+b.anfragen+' Anfragen.'+(b.abbruch?' '+b.abbruch+'.':'');
    fs.writeFileSync(path.join(G,'bsd_marktwerte_stand.json'), JSON.stringify({ schema:1, quelle:'Bzzoiro Sports Data (Data licence 4.0)', hinweis:'Nur Zaehlwerte. Die Marktwerte liegen ausschliesslich im verschluesselten Zwischenspeicher.', lauf:b },null,1)+'\n'); console.log(b.text);
  }).catch(function(e){ console.error('bsd_marktwerte: '+e.message); process.exit(0); });
}
