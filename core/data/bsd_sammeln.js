/* ===================================================================================
   ONDO CORE - Bzzoiro Sports Data (BSD) sammeln: Aufstellungen und Ausfaelle je Spiel.
   Lizenz (Data licence 4.0, gueltig ab 1.10.2026, Wortlaut am 13.12.2026 gelesen: Abschnitt 2 Speichern, Forschung, Modellbau, KI-Training erlaubt; Abschnitt 3 eigene Ergebnisse frei, solange die Rohdaten daraus nicht rekonstruierbar sind; Abschnitt 4 Rohdaten nicht weitergeben, Anfragegrenzen nicht umgehen): Speichern fuer
   den eigenen Gebrauch, Forschung und Training von KI-Modellen erlaubt; verboten ist, die Rohdaten weiterzugeben.
   Darum: Rohdaten NUR im verschluesselten Zwischenspeicher des Laufs (actions/cache, Ordner --cache), NIE im Repo.
   Ins Repo kommt nur generated/bsd_stand.json mit Zaehlwerten.

   Ablauf je Lauf (Budget an Anfragen, faengt beim letzten Stand wieder an):
     1. Unsere Spiele (Datenbestand) nach Datum ordnen: abgeschlossene seit START und kommende 7 Tage.
     2. Je Tag die Spiele von BSD holen (/api/v2/events/?date_from&date_to, limit/offset) und unseren Spielen
        zuordnen: gleiches Datum (+-1 Tag) und BEIDE Mannschaften erkennbar (bekannte BSD-Mannschafts-ID oder
        Namensaehnlichkeit, eindeutig). Gelernte ID-Zuordnungen werden gespeichert.
     3. Fuer zugeordnete Spiele die Aufstellung holen (/lineups/): Startelf (IDs), Status (confirmed/predicted),
        nicht verfuegbare Spieler (Status, Grund). Kommende Spiele werden jeden Tag neu geholt (Stand mit Uhrzeit).
     4. Reihenfolge: zuerst kommende 7 Tage und die letzten 3 Tage, dann rueckwaerts in die Vergangenheit.
   Aufruf: node core/data/bsd_sammeln.js --cache <ordner> [--budget 4000]   (Schluessel: Umgebung BSD_API_KEY)
   =================================================================================== */
var fs=require('fs'), path=require('path');
var START='2015-08-01', TAGE_KOMMEND=7, TAGE_NACH=3, MIN_AEHNLICH=0.6, ABSTAND=0.15;
var FUELL=/\b(fc|cf|afc|ac|sc|sv|ssc|as|us|ss|cd|ud|rc|rcd|sd|real club|club|de|del|la|le|the|calcio|football|futebol|futbol|sporting club|cfc|bk|fk|vfb|vfl|tsg|1)\b/g;

function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9 ]+/g,' ').replace(FUELL,' ').replace(/\s+/g,' ').trim(); }
var GLEICH={ man:'manchester', utd:'united', munich:'munchen', munchen:'munchen', milan:'milano', inter:'internazionale', internazionale:'internazionale', lisbon:'lisboa', turin:'torino', rome:'roma', saint:'st', sankt:'st', germain:'germain' };
function woerter(s){ return norm(s).split(' ').filter(Boolean).map(function(w){ return GLEICH[w]||w; }); }
function trigramme(s){ var t=' '+woerter(s).join(' ')+' ', m={}; for(var i=0;i<t.length-2;i++) m[t.substr(i,3)]=1; return m; }
/* Aehnlichkeit zweier Mannschaftsnamen 0..1: gleiche Woerter oder enthaltenes Wort, sonst Buchstaben-Dreier */
function aehnlich(a, b){
  var wa=woerter(a), wb=woerter(b); if(!wa.length || !wb.length) return 0;
  if(wa.join(' ')===wb.join(' ')) return 1;
  var sa={}, sb={}, g=0; wa.forEach(function(w){ sa[w]=1; }); wb.forEach(function(w){ sb[w]=1; if(sa[w]) g++; });
  var wort=g/Math.max(Object.keys(sa).length, Object.keys(sb).length);
  if(g && (g===Object.keys(sa).length || g===Object.keys(sb).length)) wort=Math.max(wort, 0.85);
  var ta=trigramme(a), tb=trigramme(b), gt=0, na=Object.keys(ta).length, nb=Object.keys(tb).length; Object.keys(ta).forEach(function(k){ if(tb[k]) gt++; });
  return Math.max(wort, na&&nb ? 2*gt/(na+nb) : 0);
}
function tag(d, n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }

/* Unsere Spiele je Datum: { 'JJJJ-MM-TT': [ { id, datum, heim, gast, heimKey, gastKey, liga } ] } */
function unsereSpiele(bestand, kommend){
  var jeTag={};
  Object.keys(bestand.jeLand||{}).forEach(function(l){ (bestand.jeLand[l]||[]).forEach(function(s){ if(s.zusatz || s.datum<START) return; (jeTag[s.datum]=jeTag[s.datum]||[]).push({ id:s.id, datum:s.datum, heim:s.heim, gast:s.gast, heimKey:s.heimKey, gastKey:s.gastKey, liga:s.liga }); }); });
  (kommend||[]).forEach(function(s){ var id='k_'+s.datum+'_'+s.heimKey+'_'+s.gastKey; var l=jeTag[s.datum]=jeTag[s.datum]||[]; if(!l.some(function(x){ return x.heimKey===s.heimKey && x.gastKey===s.gastKey; })) l.push({ id:id, datum:s.datum, heim:s.heim, gast:s.gast, heimKey:s.heimKey, gastKey:s.gastKey, liga:s.liga, kommend:true }); });
  return jeTag;
}
function evDatum(ev){ var d=ev&&ev.event_date?new Date(ev.event_date):null; return d&&!isNaN(d)?d.toISOString().slice(0,10):null; }
function teamName(ev, seite){ var t=ev[seite+'_team']; return t&&typeof t==='object'?(t.name||t.short_name||''):String(t||''); }
function teamId(ev, seite){ var t=ev[seite+'_team']; return ev[seite+'_team_id']!==undefined?ev[seite+'_team_id']:(t&&typeof t==='object'?t.id:undefined); }

/* Ein BSD-Spiel einem unserer Spiele zuordnen. ids = { bsdTeamId: unserKey } (gelernt). Gibt { spiel, wert, weg } oder null. */
function zuordnen(ev, jeTag, ids){
  var d=evDatum(ev); if(!d) return null;
  var kand=[].concat(jeTag[d]||[], jeTag[tag(d,-1)]||[], jeTag[tag(d,1)]||[]);
  var hi=teamId(ev,'home'), ai=teamId(ev,'away'), hn=teamName(ev,'home'), an=teamName(ev,'away');
  if(ids[hi]!==undefined && ids[ai]!==undefined){ var f=kand.filter(function(s){ return s.heimKey===ids[hi] && s.gastKey===ids[ai]; }); if(f.length===1) return { spiel:f[0], wert:1, weg:'id' }; }
  var bew=kand.map(function(s){
    var h=ids[hi]!==undefined?(ids[hi]===s.heimKey?1:0):aehnlich(hn, s.heim), a=ids[ai]!==undefined?(ids[ai]===s.gastKey?1:0):aehnlich(an, s.gast);
    return { spiel:s, wert:Math.min(h,a) };
  }).sort(function(x,y){ return y.wert-x.wert; });
  if(!bew.length || bew[0].wert<MIN_AEHNLICH) return null;
  if(bew.length>1 && bew[0].wert-bew[1].wert<ABSTAND) return null;     /* nicht eindeutig: kein Raten */
  return { spiel:bew[0].spiel, wert:bew[0].wert, weg:'name' };
}

/* Aufstellung kompakt: nur IDs, Status, Ausfaelle (Status/Grund). Keine Namen. */
function aufstellungKompakt(j, jetzt){
  if(!j || typeof j!=='object') return null;
  var L=j.lineups||{}, ua=j.unavailable_players||{}, o={ status:j.lineup_status||null, geholt:jetzt };
  ['home','away'].forEach(function(k){
    var s=L[k]||{}, kurz=k==='home'?'h':'a';
    o['elf_'+kurz]=(Array.isArray(s.players)?s.players:[]).map(function(p){ return p&&p.id; }).filter(function(x){ return x!==undefined&&x!==null; });
    o['bank_'+kurz]=(Array.isArray(s.substitutes)?s.substitutes:[]).map(function(p){ return p&&p.id; }).filter(function(x){ return x!==undefined&&x!==null; });
    o['fehlt_'+kurz]=Array.isArray(ua[k])?ua[k].map(function(u){ return { id:u&&(u.id!==undefined?u.id:(u.player&&u.player.id)), status:u&&u.status||null, grund:u&&u.reason||null }; }):null;
    if(typeof s.confidence==='number') o['sicher_'+kurz]=s.confidence;
  });
  return o;
}

/* BSD-Spiele eines Tages holen, alle Seiten. Probiert einmal die Varianten der Parameter und merkt sich die erste, die geht. */
async function tagHolen(hol, d, zustand){
  var varianten=zustand.variante!==undefined?[zustand.variante]:[0,1,2], liste=[];
  for(var vi=0; vi<varianten.length; vi++){
    var v=varianten[vi], ok=true, off=0; liste=[];
    while(true){
      var q=v===0?'date_from='+d+'&date_to='+d:(v===1?'date='+d:'date_from='+d+'&date_to='+tag(d,1));
      var r=await hol('/api/v2/events/?'+q+'&limit=200&offset='+off);
      if(r.status===400){ ok=false; break; }
      if(r.status!==200) throw Object.assign(new Error('HTTP '+r.status), { status:r.status });
      var seite=Array.isArray(r.json)?r.json:(r.json&&(r.json.results||r.json.events))||[];
      liste=liste.concat(seite);
      if(seite.length<200 || Array.isArray(r.json)) break;
      off+=200;
    }
    if(ok){ zustand.variante=v; return liste; }
  }
  throw new Error('kein Datumsfilter angenommen');
}

/* Ein Lauf. opt = { hol(pfad)->{status,json,rest}, speicher:{ lesen(name), schreiben(name,obj) }, bestand, kommend, heute, budget } */
async function lauf(opt){
  var sp=opt.speicher, z=sp.lesen('zustand.json')||{ schema:1, ids:{}, fertigBis:null, variante:undefined }, ids=z.ids||{};
  var uhr=opt.uhr||Date.now, t0=uhr(), grenzeMs=opt.zeitGrenzeMs||Infinity;
  var jeTag=unsereSpiele(opt.bestand, opt.kommend), heute=opt.heute, budget=opt.budget||4000, anfragen=0, b={ tage:0, bsdSpiele:0, zugeordnet:0, aufstellungen:0, mitElf:0, mitAusfallFeld:0, kommendGeholt:0, fehler:[], abbruch:null, rateLimitRest:null };
  async function hol(p){ if(anfragen>=budget) throw Object.assign(new Error('Budget erreicht'), { budget:true }); anfragen++; var r=await opt.hol(p); if(r.rest!==undefined && r.rest!==null) b.rateLimitRest=r.rest; if(r.status===429) throw Object.assign(new Error('HTTP 429'), { status:429 }); return r; }
  var reihe=[]; for(var i=TAGE_KOMMEND;i>=-TAGE_NACH;i--) reihe.push(tag(heute,i));
  var ab=z.fertigBis?tag(z.fertigBis,-1):tag(heute,-TAGE_NACH-1); for(var d=ab; d>=START; d=tag(d,-1)) reihe.push(d);
  var monate={};
  function monat(m){ if(!monate[m]) monate[m]=sp.lesen('spiele_'+m+'.json')||{}; return monate[m]; }
  /* Zwischenstand nach jedem Tag sichern (Korrektur 18.12.2026): Vorher wurde erst am Ende geschrieben; der Schritt lief am 16. und 17.12. in die
     Zeitgrenze von 45 Minuten und alles Gesammelte dieses Laufs ging verloren. */
  var geaendert={};
  function sichern(){ Object.keys(geaendert).forEach(function(m){ sp.schreiben('spiele_'+m+'.json', monate[m]); }); geaendert={}; z.ids=ids; sp.schreiben('zustand.json', z); }
  try{
    for(var k=0;k<reihe.length;k++){
      if(uhr()-t0>grenzeMs){ b.abbruch='Zeitgrenze von '+Math.round(grenzeMs/60000)+' Minuten erreicht (sauber beendet, Stand gesichert)'; break; }
      var dd=reihe[k], vergangen=dd<tag(heute,-TAGE_NACH);
      if(!(jeTag[dd]||jeTag[tag(dd,-1)]||jeTag[tag(dd,1)])){ if(vergangen) z.fertigBis=dd; continue; }
      var liste=await tagHolen(hol, dd, z); b.tage++; b.bsdSpiele+=liste.length;
      for(var e=0;e<liste.length;e++){
        var ev=liste[e], m=zuordnen(ev, jeTag, ids); if(!m) continue;
        b.zugeordnet++; ids[teamId(ev,'home')]=m.spiel.heimKey; ids[teamId(ev,'away')]=m.spiel.gastKey;
        var M=monat(m.spiel.datum.slice(0,7)), alt=M[m.spiel.id];
        /* fertig nur mit bestaetigter Aufstellung UND voller Elf auf beiden Seiten (Korrektur 18.12.2026: 2.254 Spiele waren 'bestaetigt', aber ohne volle Elf,
           und wurden nie neu geholt; deshalb fehlten die Werte von August 2025 bis April 2026 grossteils) */
        var fertig=alt && alt.aufst && alt.aufst.status==='confirmed' && (alt.aufst.elf_h||[]).length===11 && (alt.aufst.elf_a||[]).length===11;
        if(fertig) continue;
        var r=await hol('/api/v2/events/'+ev.id+'/lineups/');
        if(r.status!==200){ if(r.status!==404) b.fehler.push('lineups '+r.status); continue; }
        var a=aufstellungKompakt(r.json, new Date().toISOString());
        if(!a) continue;
        b.aufstellungen++; if(a.elf_h.length===11 && a.elf_a.length===11) b.mitElf++; if(a.fehlt_h && a.fehlt_a) b.mitAusfallFeld++; if(m.spiel.kommend) b.kommendGeholt++;
        geaendert[m.spiel.datum.slice(0,7)]=1;
        M[m.spiel.id]={ bsd:ev.id, datum:m.spiel.datum, hk:m.spiel.heimKey, gk:m.spiel.gastKey, anstoss:ev.event_date||null, zuordnung:m.weg, aufst:a, verlauf:(alt&&alt.verlauf||[]).concat(alt&&alt.aufst&&m.spiel.kommend?[alt.aufst]:[]).slice(-5) };
      }
      if(vergangen) z.fertigBis=dd;
      sichern();
    }
    if(!b.abbruch) b.abbruch='alle Tage bis '+START+' fertig';
  }catch(err){ b.abbruch=err.budget?'Budget von '+budget+' Anfragen erreicht':(err.status===429?'Anfragegrenze (429)':'Fehler: '+String(err.message).slice(0,80)); if(!err.budget && err.status!==429) b.fehler.push(String(err.message).slice(0,80)); }
  sichern();
  b.anfragen=anfragen; b.fertigBis=z.fertigBis; b.idsGelernt=Object.keys(ids).length; b.variante=z.variante;
  return b;
}
/* Bestand des Zwischenspeichers zaehlen (nur Zahlen fuer das Repo) */
function zaehlen(sp, namen){
  var n=0, elf=0, bestaetigt=0, ausfall=0, monate=0;
  namen.filter(function(x){ return /^spiele_\d{4}-\d{2}\.json$/.test(x); }).forEach(function(f){ monate++; var M=sp.lesen(f)||{}; Object.keys(M).forEach(function(k){ var a=M[k].aufst||{}; n++; if((a.elf_h||[]).length===11 && (a.elf_a||[]).length===11) elf++; if(a.status==='confirmed') bestaetigt++; if(a.fehlt_h && a.fehlt_a && (a.fehlt_h.length||a.fehlt_a.length)) ausfall++; }); });
  return { spiele:n, mitElf:elf, bestaetigt:bestaetigt, mitAusfaellen:ausfall, monate:monate };
}
module.exports={ norm:norm, aehnlich:aehnlich, unsereSpiele:unsereSpiele, zuordnen:zuordnen, aufstellungKompakt:aufstellungKompakt, tagHolen:tagHolen, lauf:lauf, zaehlen:zaehlen, START:START };

if(require.main===module){
  var args=process.argv.slice(2), arg=function(n,d){ var i=args.indexOf(n); return i>=0?args[i+1]:d; };
  var key=process.env.BSD_API_KEY, cache=arg('--cache'), budget=Number(arg('--budget',4000)), minuten=Number(arg('--minuten',0));
  var hier=__dirname, ziel=path.join(hier,'..','model','generated','bsd_stand.json');
  if(!key || !cache){ console.log('BSD_API_KEY oder --cache fehlt - nichts gesammelt.'); process.exit(0); }
  fs.mkdirSync(cache,{ recursive:true });
  var speicher={ lesen:function(n){ var f=path.join(cache,n); return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null; }, schreiben:function(n,o){ fs.writeFileSync(path.join(cache,n), JSON.stringify(o)); } };
  var L=require('../model/lauf.js'), aliases=JSON.parse(fs.readFileSync(path.join(hier,'aliases.json'),'utf8'));
  var bestand=L.bestandLaden(path.join(hier,'generated'), aliases);
  var pf=path.join(hier,'..','model','generated','prognose.json'), pr=fs.existsSync(pf)?JSON.parse(fs.readFileSync(pf,'utf8')):{ spiele:[] };
  var kommend=(pr.spiele||[]).map(function(s){ return { datum:s.datum, heim:s.heim, gast:s.gast, heimKey:s.schluessel&&s.schluessel.heim, gastKey:s.schluessel&&s.schluessel.gast, liga:s.liga }; }).filter(function(s){ return s.heimKey&&s.gastKey; });
  var warte=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
  var hol=async function(p){ await warte(150);
    var r=await fetch('https://sports.bzzoiro.com'+p,{ headers:{ Authorization:'Token '+key, Accept:'application/json' } }), j=null; try{ j=await r.json(); }catch(e){}
    return { status:r.status, json:j, rest:r.headers.get('ratelimit-remaining')||r.headers.get('x-ratelimit-remaining') }; };
  lauf({ hol:hol, speicher:speicher, bestand:bestand, kommend:kommend, heute:new Date().toISOString().slice(0,10), budget:budget, zeitGrenzeMs:minuten>0?minuten*60000:Infinity }).then(function(b){
    var bestandZahl=zaehlen(speicher, fs.readdirSync(cache));
    var aus={ schema:1, quelle:'Bzzoiro Sports Data (Data licence 4.0: Speichern und KI-Training erlaubt, Rohdaten nicht weitergeben)', hinweis:'Nur Zaehlwerte. Rohdaten liegen ausschliesslich im verschluesselten Zwischenspeicher des Laufs.', lauf:b, bestand:bestandZahl,
      text:'Bzzoiro: '+bestandZahl.spiele+' unserer Spiele mit Aufstellung gesammelt ('+bestandZahl.bestaetigt+' bestaetigt, '+bestandZahl.mitAusfaellen+' mit Ausfaellen). Dieser Lauf: '+b.anfragen+' Anfragen, '+b.zugeordnet+' Spiele zugeordnet, Stand rueckwaerts bis '+(b.fertigBis||'-')+'. '+(b.abbruch||'') };
    fs.writeFileSync(ziel, JSON.stringify(aus,null,1)+'\n'); console.log(aus.text);
  }).catch(function(e){ console.error('bsd_sammeln: '+e.message); process.exit(0); });
}
