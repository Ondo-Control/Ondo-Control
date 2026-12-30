/* ===================================================================================
   ONDO CORE - Tatsaechlich gemessene Torchancen (xG) abgeschlossener Spiele sammeln (Auftrag Ondo 29.12.2026, Punkt 4).
   Quelle: Bzzoiro Sports Data (Data licence 4.0: Speichern und KI-Training erlaubt, Rohdaten nicht weitergeben). Eine Sammelliste gibt es nicht, also
   /api/v2/events/{id}/stats/ mit einer Anfrage je Spiel. Die Werte liegen NUR verschluesselt im Zwischenspeicher (xg.json, tresor.js); ins Repo kommen
   Zaehlwerte (generated/bsd_xg_stand.json) und, nur nach bestandener Pruefung, abgeleitete Mittelwerte wie bei jeder aufgenommenen Quelle.
   Gemessen am 29.12.2026 (Stichprobe): vor Sommer 2021 kein xG, Saison 2021-22 nur etwa zur Haelfte gemessen, danach in ersten Ligen fast immer gemessen, in zweiten
   Ligen erst seit 2024/25. Darum: erste Ligen ab 1.7.2022. Nur gemessene Werte zaehlen (xg_estimated ausdruecklich false), geschaetzte gelten als fehlend.
   Reihenfolge: erst alle Spiele vor dem Stichtag (Pruefung), dann die laufende Saison. Die Pruefung (aufnahme_lauf.js, Pruefbuch) beginnt erst, wenn die
   Spiele vor dem Stichtag VOLLSTAENDIG abgefragt sind: genau ein Versuch, nicht einer je Teilstand.
   Aufruf: node core/data/bsd_xg.js --cache <ordner> [--kontingent 6300] [--minuten 25]   (Schluessel: Umgebung BSD_API_KEY)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var AB='2022-07-01', RUHE_TAGE=3, QUELLE='Bzzoiro gemessene Torchancen', DATEI='bzzoiro-xg', LIZENZ='Bzzoiro Data licence 4.0';
function tag(d,n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
/* Spiele, die abgefragt werden: erste Liga, abgeschlossen (bestaetigte Aufstellung, Spieltag vorbei), mit Bzzoiro-Nummer */
function passend(spiele, erste, heute){ return spiele.filter(function(s){ return s.bsd && s.datum>=AB && s.datum<heute && s.aufst && s.aufst.status==='confirmed' && erste(s); }); }
function offen(spiele, erste, heute, st, stichtag){
  var l=passend(spiele, erste, heute).filter(function(s){ return !st.spiele[s.bsd]; });
  return l.sort(function(a,b){ var x=a.datum<stichtag?0:1, y=b.datum<stichtag?0:1; return x!==y?x-y:(a.datum>b.datum?-1:a.datum<b.datum?1:Number(a.bsd)-Number(b.bsd)); });
}
/* o: { hol, speicher, spiele, erste, heute, stichtag, kontingent, schonVerbraucht, zeitGrenzeMs, parallel, uhr } */
async function lauf(o){
  var sp=o.speicher, st=sp.lesen('xg.json')||{ schema:1, spiele:{}, verbrauch:{} }, v=st.verbrauch=st.verbrauch&&st.verbrauch.tag===o.heute?st.verbrauch:{ tag:o.heute, n:0 }; v.n+=o.schonVerbraucht||0;
  var l=offen(o.spiele, o.erste, o.heute, st, o.stichtag), uhr=o.uhr||Date.now, t0=uhr(), i=0, b={ offenVorher:l.length, anfragen:0, gespeichert:0, gemessen:0, nurGeschaetzt:0, ohneXg:0, spaeterNochmal:0, fehler:{}, abbruch:null }, xgVon=require('../model/bsd_messung.js').xgVon;
  async function arbeiter(){
    while(!b.abbruch){
      if(i>=l.length) return; if(v.n>=o.kontingent){ b.abbruch='Tageskontingent erreicht'; return; } if(uhr()-t0>(o.zeitGrenzeMs||Infinity)){ b.abbruch='Zeitgrenze erreicht'; return; }
      var s=l[i++]; v.n++; b.anfragen++; var r; try{ r=await o.hol('/api/v2/events/'+s.bsd+'/stats/'); }catch(e){ r={ status:0 }; }
      if(r.status===429){ b.abbruch='Anfragegrenze (429)'; return; }
      if(r.status!==200 && r.status!==404){ b.fehler[r.status]=(b.fehler[r.status]||0)+1; if(b.fehler[r.status]>=25) b.abbruch='zu viele Fehler (HTTP '+r.status+')'; continue; }
      var x=r.status===200?xgVon(r.json):null;
      if((!x || !x.gemessen) && s.datum>=tag(o.heute,-RUHE_TAGE)){ b.spaeterNochmal++; continue; }   /* frisch gespielt: Werte koennen noch kommen */
      st.spiele[s.bsd]=x?[s.datum,s.hk,s.gk,x.h,x.a,x.gemessen?1:0]:[s.datum,s.hk,s.gk,null,null,0]; b.gespeichert++; if(!x) b.ohneXg++; else if(x.gemessen) b.gemessen++; else b.nurGeschaetzt++;
    }
  }
  var a=[]; for(var k=0;k<(o.parallel||1);k++) a.push(arbeiter()); await Promise.all(a);
  var rest=offen(o.spiele, o.erste, o.heute, st, o.stichtag).filter(function(s){ return s.datum<o.stichtag; }).length, alle=passend(o.spiele, o.erste, o.heute).filter(function(s){ return s.datum<o.stichtag; }).length;
  st.vollstaendig=alle>0 && rest===0; b.offenVorStichtag=rest; b.offenGesamt=offen(o.spiele, o.erste, o.heute, st, o.stichtag).length; b.verbrauchHeute=v.n; sp.schreiben('xg.json', st);
  return b;
}
/* Bestand je Saison: [abgefragt, gemessen] */
function zaehlen(st){ var o={}; Object.keys(st.spiele).forEach(function(k){ var q=st.spiele[k], j=Number(q[0].slice(0,4))-(q[0].slice(5,7)<'07'?1:0), n=j+'-'+String((j+1)%100).padStart(2,'0'), e=o[n]=o[n]||{ abgefragt:0, gemessen:0 }; e.abgefragt++; if(q[5]) e.gemessen++; }); return o; }
/* Tabelle fuer das bestehende Aufnahmeverfahren (nur im Lauf, nie als Datei). Ohne gemessenen Wert bleibt das Feld leer: das Spiel geht dann in keine Mittelwerte ein. */
function csv(st){ var z=Object.keys(st.spiele).map(function(k){ return st.spiele[k]; }).sort(function(a,b){ return a[0]<b[0]?-1:a[0]>b[0]?1:(a[1]<b[1]?-1:1); }); return 'date,home_team,away_team,home_xg,away_xg\n'+z.map(function(q){ return [q[0],q[1],q[2],q[5]?q[3]:'',q[5]?q[4]:''].join(','); }).join('\n')+'\n'; }
/* Quelle fuer aufnahme_lauf.js; null, solange die Spiele vor dem Stichtag nicht vollstaendig abgefragt sind */
function quelle(cache){ var f=path.join(cache||'','xg.json'); if(!cache || !fs.existsSync(f)) return null; var st=JSON.parse(fs.readFileSync(f,'utf8')); return st.vollstaendig?{ name:QUELLE, quelle:QUELLE, datei:DATEI, lizenz:LIZENZ, text:csv(st) }:null; }
module.exports={ AB:AB, QUELLE:QUELLE, DATEI:DATEI, offen:offen, passend:passend, lauf:lauf, zaehlen:zaehlen, csv:csv, quelle:quelle };

if(require.main===module){
  var args=process.argv.slice(2), arg=function(n,d){ var i=args.indexOf(n); return i>=0?args[i+1]:d; }, key=process.env.BSD_API_KEY, cache=arg('--cache'), hier=__dirname, G=path.join(hier,'..','model','generated'), lies=function(p){ return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):null; };
  if(!key || !cache || !fs.existsSync(path.join(cache,'zustand.json'))){ console.log('xG: Schluessel oder Zwischenspeicher fehlt - nichts gesammelt.'); process.exit(0); }
  var bestand=require('../model/lauf.js').bestandLaden(path.join(hier,'generated'), lies(path.join(hier,'aliases.json'))), ligen={}; Object.keys(bestand.jeLand).forEach(function(l){ bestand.jeLand[l].forEach(function(r){ if(!r.zusatz) ligen[r.datum+'|'+r.heimKey+'|'+r.gastKey]=r.liga; }); });
  var sp={ lesen:function(n){ return lies(path.join(cache,n)); }, schreiben:function(n,o){ fs.writeFileSync(path.join(cache,n), JSON.stringify(o)); } };
  var vor=['bsd_stand.json','bsd_marktwerte_stand.json'].reduce(function(s,f){ var d=lies(path.join(G,f)); return s+((d&&d.lauf&&d.lauf.anfragen)||0); },0);   /* Anfragen der beiden Sammler desselben Laufs */
  var hol=async function(p){ await new Promise(function(ok){ setTimeout(ok,220); }); var r=await fetch('https://sports.bzzoiro.com'+p,{ headers:{ Authorization:'Token '+key, Accept:'application/json' } }), j=null; try{ j=await r.json(); }catch(e){} return { status:r.status, json:j }; };
  lauf({ hol:hol, speicher:sp, spiele:require('./bsd_speicher.js').lesen(cache), erste:require('./bsd_marktwerte.js').ersteLiga(ligen), heute:new Date().toISOString().slice(0,10), stichtag:lies(path.join(hier,'..','model','versiegelt.json')).stichtag, kontingent:Number(arg('--kontingent',6300)), schonVerbraucht:vor, zeitGrenzeMs:Number(arg('--minuten',25))*60000, parallel:2 }).then(function(b){
    var st=sp.lesen('xg.json'), z=zaehlen(st), n=Object.keys(st.spiele).length, g=Object.keys(z).reduce(function(s,k){ return s+z[k].gemessen; },0);
    var aus={ schema:1, quelle:'Bzzoiro Sports Data (Data licence 4.0)', hinweis:'Nur Zaehlwerte. Die Werte liegen ausschliesslich im verschluesselten Zwischenspeicher.', umfang:'erste Ligen ab '+AB+', nur gemessene Werte', lauf:b, jeSaison:z, vollstaendigVorStichtag:st.vollstaendig,
      text:'Gemessene Torchancen (xG): '+n+' Spiele abgefragt, '+g+' davon mit gemessenen Werten. Dieser Lauf: '+b.anfragen+' Anfragen'+(b.abbruch?' ('+b.abbruch+')':'')+'. '+(st.vollstaendig?'Vollstaendig bis zum Stichtag, die Pruefung darf laufen.':'Bis zur Pruefung fehlen noch '+b.offenVorStichtag+' Spiele.') };
    fs.writeFileSync(path.join(G,'bsd_xg_stand.json'), JSON.stringify(aus,null,1)+'\n'); console.log(aus.text);
  }).catch(function(e){ console.error('bsd_xg: '+e.message); process.exit(0); });
}
