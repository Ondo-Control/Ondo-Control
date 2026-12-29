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
/* Kaderwerte kommender Spiele. Erwartete Elf = bestaetigte Startelf des vorigen Ligaspiels, genau wie im bestaetigten Nachweis (Versuch 17, tm_kaderwert.py; mindestens
   5 Ligaspiele Vorgeschichte). Bis 29.12.2026 stand hier die von Bzzoiro vorausgesagte Elf; sie trifft im Messlauf vom 29.12.2026 seltener zu (8,1 bis 8,5 statt 9,1 von elf).
   Es zaehlen nur Spiele, deren Anstoss und Abruf vor dem Anstoss des kommenden Spiels liegen. Fehlt etwas: kein Wert (nicht 0). */
var MIN_SPIELE=5;
function kommendRechnen(spiele, ids, markt, ab){
  var je={}, out={}; Object.keys(ids||{}).forEach(function(t){ if(markt.teams[t]) (je[ids[t]]=je[ids[t]]||[]).push(markt.teams[t]); });
  function seite(key, elf, anstoss){ var best=null, m=-1; (je[key]||[]).forEach(function(q){ if(!(Date.parse(q.geholt)<anstoss)) return; var n=(elf||[]).filter(function(id){ return q.kader[id]!==undefined; }).length; if(n>m){ m=n; best=q; } }); return best?KW.mannschaft(best.kader, elf):null; }   /* gleicher Schluessel in zwei Laendern: der Kader, der zur Elf passt */
  var zeit=function(s){ return Date.parse(s.anstoss||(s.datum+'T00:00:00Z')); }, frueher={};
  spiele.forEach(function(s){ var a=s&&s.aufst; if(!a || a.status!=='confirmed' || !a.geholt) return; [[s.hk,a.elf_h],[s.gk,a.elf_a]].forEach(function(q){ if(q[1] && q[1].length===11) (frueher[q[0]]=frueher[q[0]]||[]).push({ z:zeit(s), geholt:Date.parse(a.geholt), elf:q[1] }); }); });
  function vorige(key, z){ var l=(frueher[key]||[]).filter(function(q){ return q.z<z && q.geholt<z; }); return l.length<MIN_SPIELE?null:l.reduce(function(a,b){ return b.z>a.z?b:a; }).elf; }
  spiele.forEach(function(s){ var a=s&&s.aufst; if(!s || !s.hk || !s.gk || !(s.datum>=ab) || (a && a.status==='confirmed')) return; var z=zeit(s), eh=vorige(s.hk,z), ea=vorige(s.gk,z); if(!eh || !ea) return;
    var w=KW.spiel(seite(s.hk, eh, z), seite(s.gk, ea, z)); if(w) out[s.datum+'|'+s.hk+'|'+s.gk]=w; });
  return out;
}
function kommend(cache, spiele, ab){ var l=function(n){ var f=path.join(cache,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }, m=l('marktwerte.json'), z=l('zustand.json'); return m&&z?kommendRechnen(spiele, z.ids, m, ab):{}; }
module.exports={ mannschaften:mannschaften, lauf:lauf, kommendRechnen:kommendRechnen, kommend:kommend, TAGE:TAGE };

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
