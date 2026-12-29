/* ===================================================================================
   ONDO CORE - Messlauf Bzzoiro (28.12.2026), nur lesend, einmal von Hand gestartet (.github/workflows/core-messung.yml).
   Beantwortet drei Fragen, ausgegeben werden NUR Zaehlwerte (Data licence 4.0: keine Rohdaten weitergeben):
     1. Wie viele der elf vorausgesagten Spieler stehen wirklich in der Startelf, je nach Stunden vor dem Anstoss? Vergleich: Startelf des vorigen Spiels,
        an denselben Mannschaftsspielen. Das sind echte Vorhersagen, keine simulierten Aufstellungen.
     2. Wie weit zurueck gibt es Durchschnitts-Schlussquoten und gemessene (nicht geschaetzte) xG-Werte? Stichprobe je Halbjahr.
     3. Haben die Spieler unserer Mannschaften einen Marktwert, und stimmen die Werte derselben Spieler am selben Tag mit dem Transfermarkt-Bestand ueberein?
   Schreibt nichts in den Zwischenspeicher und nichts ins Repo. Aufruf: node core/model/bsd_messung.js --cache <ordner> [--je 12] [--teams 40] [--spieler 200]
   =================================================================================== */
var fs=require('fs'), path=require('path');
var STUFEN=[[0,12],[12,24],[24,48],[48,72],[72,200]];
function treffer(a,b){ var s={}; b.forEach(function(x){ s[x]=1; }); return a.filter(function(x){ return s[x]; }).length; }
/* 1. Genauigkeit der echten Vorhersagen */
function genauigkeit(spiele){
  var l=spiele.filter(function(s){ return s && s.aufst && s.aufst.status==='confirmed' && s.anstoss; }).sort(function(a,b){ return Date.parse(a.anstoss)-Date.parse(b.anstoss); }), letzte={}, st=STUFEN.map(function(q){ return { stunden:q[0]+' bis '+q[1], mannschaftsspiele:0, vorhersage:0, voriges:0, bessere:0, schlechtere:0 }; });
  l.forEach(function(s){ var z=Date.parse(s.anstoss);
    [['hk','elf_h'],['gk','elf_a']].forEach(function(q){ var ist=s.aufst[q[1]]||[]; if(ist.length!==11) return; var vor=letzte[s[q[0]]];
      if(vor){ var je={}; (s.verlauf||[]).forEach(function(a){ if(!a || a.status==='confirmed' || !a.geholt || (a[q[1]]||[]).length!==11) return; var h=(z-Date.parse(a.geholt))/3600000; if(!(h>0)) return; STUFEN.forEach(function(g,i){ if(h>=g[0] && h<g[1]) je[i]=a[q[1]]; }); });   /* je Stufe der letzte Stand */
        Object.keys(je).forEach(function(i){ var a=treffer(je[i],ist), b=treffer(vor,ist), o=st[i]; o.mannschaftsspiele++; o.vorhersage+=a; o.voriges+=b; if(a>b) o.bessere++; if(a<b) o.schlechtere++; }); }
      letzte[s[q[0]]]=ist; }); });
  return st.map(function(o){ var n=o.mannschaftsspiele; return { stundenVorAnstoss:o.stunden, mannschaftsspiele:n, richtigVonElfVorhersage:n?Math.round(o.vorhersage/n*100)/100:null, richtigVonElfVorigesSpiel:n?Math.round(o.voriges/n*100)/100:null, vorhersageBesser:o.bessere, vorhersageSchlechter:o.schlechtere }; });
}
/* 2. Stichprobe je Halbjahr: gleichmaessig verteilt, kein Zufall noetig */
function stichprobe(spiele, je){ var h={}; spiele.filter(function(s){ return s && s.bsd && s.datum; }).sort(function(a,b){ return a.datum<b.datum?-1:a.datum>b.datum?1:Number(a.bsd)-Number(b.bsd); }).forEach(function(s){ var k=s.datum.slice(0,4)+(s.datum.slice(5,7)<'07'?' erstes':' zweites')+' Halbjahr'; (h[k]=h[k]||[]).push(s.bsd); });
  var o={}; Object.keys(h).sort().forEach(function(k){ var l=h[k], n=Math.min(je,l.length); o[k]=[]; for(var i=0;i<n;i++) o[k].push(l[Math.floor((i+0.5)*l.length/n)]); }); return o; }
function hatDrei(o){ if(!o) return false; var v=[o.home,o.draw,o.away]; return v.every(function(x){ return Number(x)>1; }) || [o.HOME,o.DRAW,o.AWAY].every(function(x){ return Number(x)>1; }); }
function hat1x2(j){ if(!j || !j.odds) return false; var o=j.odds; return hatDrei(o['1x2']) || hatDrei(o.match_winner) || hatDrei(o) || [o.home_win,o.draw,o.away_win].every(function(x){ return Number(x)>1; }) || [o.odds_home,o.odds_draw,o.odds_away].every(function(x){ return Number(x)>1; }); }
function felder(j){ var o=j&&j.odds; return o&&typeof o==='object'?Object.keys(o).slice(0,25):[]; }   /* nur Feldnamen */
async function abdeckung(hol, spiele, je){
  var p=stichprobe(spiele, je), aus=[], namen={}, anfragen=0;
  for(var k of Object.keys(p)){ var o={ zeitraum:k, spiele:p[k].length, durchschnittsquote:0, schlussquote:0, xg:0, xgGemessen:0, status:{} };
    for(var id of p[k]){
      var a=await hol('/api/v2/events/'+id+'/odds/'), b=await hol('/api/v2/odds/?event_id='+id+'&market=1x2&limit=50'), c=await hol('/api/v2/events/'+id+'/stats/'); anfragen+=3;
      [a,b,c].forEach(function(r){ o.status[r.status]=(o.status[r.status]||0)+1; }); if([a,b,c].some(function(r){ return r.status===429; })) return { abbruch:'Anfragegrenze (429)', je:aus, anfragen:anfragen };
      felder(a.json).forEach(function(n){ namen[n]=1; }); if(hat1x2(a.json)) o.durchschnittsquote++;
      var l=(b.json&&(b.json.results||b.json))||[], cl={}; if(Array.isArray(l)) l.forEach(function(q){ if(Number(q.closing_decimal_odds)>1 && q.closing_at) cl[String(q.outcome).toUpperCase()]=1; }); if(cl.HOME && cl.DRAW && cl.AWAY) o.schlussquote++;
      if(c.json && c.json.xg_estimated!==null && c.json.xg_estimated!==undefined){ o.xg++; if(c.json.xg_estimated===false) o.xgGemessen++; }
    } aus.push(o); }
  return { je:aus, felderDerQuotenantwort:Object.keys(namen).sort(), anfragen:anfragen };
}
function rang(l){ var i=l.map(function(v,k){ return [v,k]; }).sort(function(a,b){ return a[0]-b[0]; }), r=[]; i.forEach(function(q,n){ r[q[1]]=n; }); return r; }
function korrelation(a,b){ var n=a.length, ma=a.reduce(function(s,x){ return s+x; },0)/n, mb=b.reduce(function(s,x){ return s+x; },0)/n, s=0, p=0, q=0; for(var i=0;i<n;i++){ s+=(a[i]-ma)*(b[i]-mb); p+=Math.pow(a[i]-ma,2); q+=Math.pow(b[i]-mb,2); } return Math.round(s/Math.sqrt(p*q)*1000)/1000; }
/* 3. Marktwerte: echter Vergleich Bzzoiro gegen Transfermarkt (berichtigt 29.12.2026, Befund ChatGPT: vorher gegen die Tipp-Wahrscheinlichkeit, die vom Gegner abhaengt).
   a) je Spieler zum GLEICHEN Tag: Bzzoiro-Wert aus der Wertgeschichte am Stand der Transfermarkt-Liste; Zuordnung ueber Mannschaft und vollstaendigen Namen
   b) je Mannschaft: Summe der elf teuersten, Bzzoiro heute gegen Transfermarkt damals (enthaelt Transfers seit dem Sommer)
   teams: [{ key, spieler:[{ id, name, wert }] }], tm: { stand, mannschaften:{ 'land|key': { Kurzschluessel: Wert } } }, geschichte(id) -> [{ date, value_eur }] | null */
function nachbar(t, tm){ return Object.keys(tm.mannschaften).filter(function(k){ return k.split('|')[1]===t.key; }); }
function vergleichPaare(x, y){ var n=x.length; if(n<8) return { verglichen:n, hinweis:'zu wenige' }; var lx=x.map(Math.log), ly=y.map(Math.log), q=x.map(function(v,i){ return v/y[i]; }).sort(function(a,b){ return a-b; }), ab=x.filter(function(v,i){ return Math.abs(v/y[i]-1)<=0.25; }).length;
  return { verglichen:n, korrelationLog:korrelation(lx,ly), rangkorrelation:korrelation(rang(x),rang(y)), verhaeltnisMedian:Math.round(q[Math.floor(n/2)]*100)/100, verhaeltnis10bis90:[Math.round(q[Math.floor(n*0.1)]*100)/100, Math.round(q[Math.floor(n*0.9)]*100)/100], hoechstens25ProzentAuseinander:Math.round(ab/n*1000)/1000 }; }
async function marktwerte(teams, tm, geschichte, hoechstens){
  var K=require('../data/tm_vergleich_bauen.js'), sp=0, mit=0, voll=0, ohneTm=0, par=[], tx=[], ty=[], summe=function(l){ return l.sort(function(a,b){ return b-a; }).slice(0,11).reduce(function(a,b){ return a+b; },0); };
  teams.forEach(function(t){ var w=t.spieler.map(function(p){ return p.wert; }).filter(function(v){ return v>0; }), l=nachbar(t,tm), h={}, dop={}; sp+=t.spieler.length; mit+=w.length; if(w.length>=11) voll++;
    if(l.length!==1){ ohneTm++; return; } var T=tm.mannschaften[l[0]], tv=Object.keys(T).map(function(k){ return T[k]; });
    if(w.length>=11 && tv.length>=11){ tx.push(summe(w)); ty.push(summe(tv)); }
    t.spieler.forEach(function(p){ var k=K.kurz(p.name); if(h[k]) dop[k]=1; h[k]=p; }); Object.keys(h).sort().forEach(function(k){ if(T[k] && !dop[k]) par.push({ id:h[k].id, tm:T[k], k:k }); }); });
  par.sort(function(a,b){ return a.k<b.k?-1:1; }); var x=[], y=[], ohneAlt=0, gefragt=0;
  for(var i=0;i<par.length && gefragt<hoechstens;i++){ gefragt++; var g=await geschichte(par[i].id), v=null; (g||[]).forEach(function(q){ if(q && q.date<=tm.stand && q.value_eur>0 && (!v || q.date>v.date)) v=q; }); if(!v){ ohneAlt++; continue; } x.push(v.value_eur); y.push(par[i].tm); }
  return { mannschaften:teams.length, ohneEindeutigeVergleichsmannschaft:ohneTm, mitElfWertenOderMehr:voll, spieler:sp, mitMarktwert:mit, anteil:sp?Math.round(mit/sp*1000)/1000:null, gleicherSpielerGefunden:par.length,
    spielerAmGleichenTag:Object.assign({ stand:tm.stand, gefragt:gefragt, ohneWertZumStand:ohneAlt }, vergleichPaare(x,y)), mannschaftElfTeuerste:Object.assign({ hinweis:'Bzzoiro heute gegen Transfermarkt '+tm.stand }, vergleichPaare(tx,ty)) };
}
module.exports={ genauigkeit:genauigkeit, stichprobe:stichprobe, abdeckung:abdeckung, marktwerte:marktwerte, vergleichPaare:vergleichPaare, hat1x2:hat1x2 };
if(require.main===module){ (async function(){
  var arg=function(n,d){ var i=process.argv.indexOf(n); return i>=0?process.argv[i+1]:d; }, key=process.env.BSD_API_KEY, cache=arg('--cache'), lies=function(f){ return JSON.parse(fs.readFileSync(f,'utf8')); };
  if(!cache || !fs.existsSync(cache)){ console.log('Messlauf: kein Zwischenspeicher.'); return; }
  var sp=[]; fs.readdirSync(cache).filter(function(f){ return /^spiele_\d{4}-\d{2}\.json$/.test(f); }).forEach(function(f){ var M=lies(path.join(cache,f)); Object.keys(M).forEach(function(k){ sp.push(M[k]); }); });
  var o={ hinweis:'Nur Zaehlwerte, keine Rohdaten.', spieleImZwischenspeicher:sp.length, genauigkeit:genauigkeit(sp) };
  if(key){
    var hol=async function(p){ await new Promise(function(ok){ setTimeout(ok,150); }); try{ var r=await fetch('https://sports.bzzoiro.com'+p,{ headers:{ Authorization:'Token '+key, Accept:'application/json' } }), j=null; try{ j=await r.json(); }catch(e){} return { status:r.status, json:j }; }catch(e){ return { status:0, json:null }; } };
    o.abdeckung=await abdeckung(hol, sp, Number(arg('--je','12')));
    var tm=lies(path.join(__dirname,'..','data','generated','tm_vergleich.json')), zf=path.join(cache,'zustand.json'), ids=fs.existsSync(zf)?lies(zf).ids||{}:{}, keys={}, teams=[], z={ anfragen:0, fehler:0 }; Object.keys(tm.mannschaften).forEach(function(k){ keys[k.split('|')[1]]=1; });
    var tl=Object.keys(ids).filter(function(t){ return keys[ids[t]]; }).sort(function(p,q){ return Number(p)-Number(q); }), nT=Math.min(tl.length, Number(arg('--teams','40')));
    for(var i=0;i<nT;i++){ var t=tl[Math.floor((i+0.5)*tl.length/nT)], r=await hol('/api/v2/players/?team_id='+t+'&limit=200'); z.anfragen++; if(r.status!==200){ z.fehler++; if(r.status===429) break; continue; }
      var l=Array.isArray(r.json)?r.json:((r.json&&r.json.results)||[]); teams.push({ key:ids[t], spieler:l.filter(function(p){ return p && p.id!==undefined; }).map(function(p){ return { id:p.id, name:p.name, wert:Number(p.market_value_eur)>0?Number(p.market_value_eur):null }; }) }); }
    o.marktwerte=await marktwerte(teams, tm, async function(id){ z.anfragen++; var r=await hol('/api/v2/players/'+id+'/market-value/'); if(r.status!==200) z.fehler++; return r.status===200 && r.json ? r.json.history : null; }, Number(arg('--spieler','200'))); o.marktwerte.lauf=z;
  }
  console.log(JSON.stringify(o,null,1));
})().catch(function(e){ console.error('Messlauf: '+e.message); process.exit(1); }); }
