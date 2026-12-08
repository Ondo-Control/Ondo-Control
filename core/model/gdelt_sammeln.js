/* ===================================================================================
   ONDO CORE - GDELT-Sammler (VORBEREITET, AUS). Haengt taeglich Tagestonwerte je Mannschaft an generated/gdelt_ton.json an,
   damit mit der Zeit ein Verlauf entsteht (GDELT DOC 2.0 reicht laut GDELT nur etwa 3 Monate zurueck).
   Nur abgeleitete Zahlen (mittlerer Ton je Tag), keine Artikel. Quellenangabe: The GDELT Project (gdeltproject.org).
   Laeuft nur, wenn core/model/vorbereitung.json gdelt.aktiv=true ist (Ondos Entscheidung, Lizenz nicht auf der Positivliste).
   NICHT GEPRUEFT gegen die echte Schnittstelle: Antwortform (timeline[0].data[{date,value}]) und Suchanfrage sind aus der GDELT-Beschreibung abgeleitet;
   der erste echte Lauf zeigt, ob sie stimmt. Bei jedem Fehler: nichts schreiben, Fehler zaehlen, weitermachen.
   Aufruf: node core/model/gdelt_sammeln.js
   =================================================================================== */
var fs=require('fs'), path=require('path');
function url(team){ return 'https://api.gdeltproject.org/api/v2/doc/doc?query='+encodeURIComponent('"'+team+'" (football OR soccer OR Fussball)')+'&mode=timelinetone&format=json&timespan=3m'; }
function datum(s){ var m=/^(\d{4})(\d{2})(\d{2})/.exec(String(s||'')); return m?m[1]+'-'+m[2]+'-'+m[3]:null; }
/* Antwort -> { 'JJJJ-MM-TT': ton } ; unbekannte Form -> null */
function tageAus(antwort){
  var t=antwort&&antwort.timeline&&antwort.timeline[0]&&antwort.timeline[0].data; if(!Array.isArray(t)) return null;
  var o={}; t.forEach(function(p){ var d=datum(p.date), v=Number(p.value); if(d && isFinite(v)) o[d]=Math.round(v*1000)/1000; });
  return o;
}
function zusammenfuehren(alt, team, tage){ alt=alt||{ schema:1, quelle:'The GDELT Project (gdeltproject.org)', teams:{} }; alt.teams[team]=Object.assign({}, alt.teams[team]||{}, tage); return alt; }
/* Ton der Mannschaft in den `fenster` Tagen STRENG VOR dem Spieltag (Mittel), sonst null */
function tonVorSpiel(verlauf, team, spieltag, fenster){
  var t=verlauf&&verlauf.teams&&verlauf.teams[team]; if(!t) return null; fenster=fenster||7;
  var ende=Date.parse(spieltag+'T00:00:00Z'), s=0, n=0;
  Object.keys(t).forEach(function(d){ var ms=Date.parse(d+'T00:00:00Z'); if(ms<ende && ms>=ende-fenster*86400000){ s+=t[d]; n++; } });
  return n>=3?s/n:null;
}
async function lauf(opt){
  var flag=opt.flag, hol=opt.hol, alt=opt.alt, max=(flag&&flag.maxMannschaften)||30, b={ aktiv:!!(flag&&flag.aktiv), versucht:0, ok:0, fehler:0, unbekannteForm:0 };
  if(!b.aktiv) return { bericht:b, verlauf:alt };
  var teams=(opt.teams||[]).slice(0,max), v=alt;
  for(var i=0;i<teams.length;i++){
    b.versucht++;
    try{ var tage=tageAus(await hol(url(teams[i]))); if(!tage){ b.unbekannteForm++; continue; } v=zusammenfuehren(v, teams[i], tage); b.ok++; }
    catch(e){ b.fehler++; }
    if(opt.pause) await new Promise(function(r){ setTimeout(r, opt.pause); });
  }
  return { bericht:b, verlauf:v };
}
module.exports={ url:url, tageAus:tageAus, zusammenfuehren:zusammenfuehren, tonVorSpiel:tonVorSpiel, lauf:lauf };
if(require.main===module){
  var g=path.join(__dirname,'generated'), lies=function(p){ try{ return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){ return null; } };
  var flag=(lies(path.join(__dirname,'vorbereitung.json'))||{}).gdelt, pr=lies(path.join(g,'prognose.json'))||{}, seen={}, teams=[];
  (pr.spiele||[]).forEach(function(s){ [s.heim,s.gast].forEach(function(t){ if(t && !seen[t]){ seen[t]=1; teams.push(t); } }); });
  lauf({ flag:flag, teams:teams, alt:lies(path.join(g,'gdelt_ton.json')), pause:6000, hol:async function(u){ var r=await fetch(u,{ headers:{ 'User-Agent':'ondo-control/1.0 (Forschungsprojekt)' } }); if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); } }).then(function(r){
    if(r.bericht.aktiv && r.bericht.ok) fs.writeFileSync(path.join(g,'gdelt_ton.json'), JSON.stringify(r.verlauf)+'\n');
    console.log('GDELT-Sammler:', JSON.stringify(r.bericht));
  });
}
