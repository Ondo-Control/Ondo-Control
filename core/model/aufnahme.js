/* ===================================================================================
   ONDO CORE - Aufnahme gefundener Daten (Ondo 7.12.2026: "Er nimmt sie aus den Quellen ... und testet sie im Kriterienkatalog. Wenn vorhandene nicht
   reichen, muss er neue finden"; "Ja" zum Wegfall der Huerde "Ondos Ja je Datensatz"). Ohne Mensch, aber nicht ohne Pruefung:
   1. Nur Kandidaten, deren Lizenz AUF DER SEITE selbst bestaetigt ist (suche.json, lizenzSeite). Sonst wird nichts geladen.
   2. Die Rohdaten (CSV) bleiben im Lauf; ins Repo kommen nur abgeleitete Zahlen (aufgenommen.json), nie die Quelldatei.
   3. Aus einer Spalte wird NUR ein Merkmal, das ausschliesslich Spiele VOR dem Spieltag benutzt (gleitende Mittel der letzten 5 eigenen Spiele,
      Heim minus Gast; das Ergebnis des Spiels selbst und gleiche Tage gehen nie ein). Das wird im Code mitgezaehlt (zeitFehler muss 0 sein).
   4. Zuordnung zu den Spielen des Core ueber Datum und Mannschaftsschluessel (mit Alias). Passen zu wenige Spiele zusammen, wird die Quelle verworfen.
   5. Pruefung wie jede Merkmalsgruppe: lernen auf Lernspielen, vergleichen auf Pruefspielen vor dem Stichtag, Huerde mit allen bisherigen Ideen.
      Nicht bestanden = verworfen (bleibt im Bericht, wird nicht benutzt). Zu gut (Vorsprung > 0,1 je Spiel) = Verdacht, nie uebernommen.
   Reine Funktionen; Netz nur im Lauf (aufnahme_lauf.js). Kein Schluessel, keine KI.
   =================================================================================== */
var LA=require('./lagen.js'), LL=require('./lagen_lauf.js');
var MIN_ZUGEORDNET=1500, MIN_ABDECKUNG=0.6, FENSTER=5, MIN_VORSPIELE=3, ZU_GUT=0.1;

/* ---------- CSV ---------- */
function csvLesen(text){
  text=String(text||'').replace(/^﻿/,'');
  var kopfZeile=text.split(/\r?\n/,1)[0]||'', trenner=[',',';','\t'].map(function(t){ return [t, kopfZeile.split(t).length]; }).sort(function(a,b){ return b[1]-a[1]; })[0][0];
  var zeilen=[], zeile=[], feld='', q=false;
  for(var i=0;i<text.length;i++){
    var c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){ feld+='"'; i++; } else q=false; } else feld+=c; }
    else if(c==='"') q=true;
    else if(c===trenner){ zeile.push(feld); feld=''; }
    else if(c==='\n' || c==='\r'){ if(c==='\r' && text[i+1]==='\n') i++; zeile.push(feld); feld=''; if(zeile.length>1 || zeile[0]!=='') zeilen.push(zeile); zeile=[]; }
    else feld+=c;
  }
  if(feld!=='' || zeile.length){ zeile.push(feld); zeilen.push(zeile); }
  if(!zeilen.length) return { kopf:[], zeilen:[] };
  return { kopf:zeilen[0].map(function(s){ return s.trim(); }), zeilen:zeilen.slice(1) };
}
function datumLesen(s){
  s=String(s||'').trim(); var m;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1]+'-'+m[2]+'-'+m[3];
  if((m=s.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})/))) return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
  if((m=s.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{2})$/))) return (Number(m[3])>50?'19':'20')+m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
  return null;
}
function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''); }
/* Spalten erkennen: Datum, Heim, Gast, Tore beider Seiten, und Paare je Seite (home_x/away_x, x_home/x_away, Hx/Ax) */
var A_DATUM=['date','datum','match_date','matchdate','kickoff','kick_off','kickoff_utc','kickoff_time','utc_date','utcdate','date_utc','match_datetime','datetime','start_time','event_date'], A_HEIM=['home','hometeam','home_team','heim','team1','team_1','hteam'], A_GAST=['away','awayteam','away_team','gast','team2','team_2','ateam'];
var A_TH=['fthg','hg','home_goals','homegoals','home_score','tore_heim','score1','goals_home','homescore'], A_TG=['ftag','ag','away_goals','awaygoals','away_score','tore_gast','score2','goals_away','awayscore'];
function finde(kopfN, liste){ for(var i=0;i<liste.length;i++){ var k=kopfN.indexOf(liste[i]); if(k>=0) return k; } return -1; }
function spalten(kopf){
  var n=kopf.map(norm), s={ datum:finde(n,A_DATUM), heim:finde(n,A_HEIM), gast:finde(n,A_GAST), th:finde(n,A_TH), tg:finde(n,A_TG), paare:[] };
  s.ok=s.datum>=0 && s.heim>=0 && s.gast>=0;
  var belegt={}; [s.datum,s.heim,s.gast,s.th,s.tg].forEach(function(i){ if(i>=0) belegt[i]=1; });
  function paar(re1, re2){ n.forEach(function(x,i){ if(belegt[i]) return; var m=x.match(re1); if(!m||!m[1]) return; var j=n.indexOf(re2(m[1])); if(j>=0 && !belegt[j] && j!==i){ belegt[i]=belegt[j]=1; s.paare.push({ name:m[1], heim:i, gast:j }); } }); }
  paar(/^home_?(.+)$/, function(r){ return 'away_'+r; }); paar(/^(.+?)_?home$/, function(r){ return r+'_away'; });
  paar(/^h(.+)$/, function(r){ return 'a'+r; });
  return s;
}
function zahl(v){ if(v===undefined||v===null) return null; v=String(v).trim().replace(',','.'); if(v===''||!/^-?\d+(\.\d+)?$/.test(v)) return null; return Number(v); }

/* ---------- Merkmale aus der Tabelle: nur Spiele VOR dem Spieltag ---------- */
/* Rueckgabe: { jeSpiel: { 'datum|H|G': { name: wert } }, teamStand: { name: { teamKey: mittelEigen } }, zeitFehler, stand, spiele }.
   schluessel(name) liefert die Mannschaftsschluessel (Liste moeglicher Schluessel je Name). */
function merkmaleBauen(tab, sp, schluessel){
  var sp2=tab.zeilen.map(function(z){ var d=datumLesen(z[sp.datum]); return d?{ d:d, h:schluessel(z[sp.heim]), g:schluessel(z[sp.gast]), z:z }:null; }).filter(Boolean);
  sp2.sort(function(a,b){ return a.d<b.d?-1:a.d>b.d?1:0; });
  var hist={}, jeSpiel={}, zeitFehler=0, tag=null, nachher=[], teamStand={};
  function tagAbschliessen(){ nachher.forEach(function(f){ f(); }); nachher=[]; }
  sp.paare.forEach(function(p){ teamStand[p.name+'_eigen']={}; teamStand[p.name+'_gegen']={}; });
  function mittel(liste, art){ var s=liste.slice(-FENSTER); if(s.length<MIN_VORSPIELE) return null; var t=0; s.forEach(function(e){ t+=e[art]; }); return t/s.length; }
  sp2.forEach(function(r){
    if(r.d!==tag){ tagAbschliessen(); tag=r.d; }
    var hk=r.h[0], gk=r.g[0]; if(!hk||!gk) return;
    var hh=hist[hk]||[], hg=hist[gk]||[], werte={};
    sp.paare.forEach(function(p){
      ['eigen','gegen'].forEach(function(art){
        var a=mittel(hh, p.name+'_'+art), b=mittel(hg, p.name+'_'+art);
        werte['dq_'+p.name+'_'+art]=(a===null||b===null)?0:a-b;
      });
    });
    [hh,hg].forEach(function(l){ l.forEach(function(e){ if(e.d>=r.d) zeitFehler++; }); });   /* Selbstkontrolle: nie ein Spiel von diesem Tag oder spaeter */
    var key=r.d+'|'+hk+'|'+gk; jeSpiel[key]=werte;
    var eintragH={ d:r.d }, eintragG={ d:r.d }, vollstaendig=true;
    sp.paare.forEach(function(p){ var a=zahl(r.z[p.heim]), b=zahl(r.z[p.gast]); if(a===null||b===null){ vollstaendig=false; return; }
      eintragH[p.name+'_eigen']=a; eintragH[p.name+'_gegen']=b; eintragG[p.name+'_eigen']=b; eintragG[p.name+'_gegen']=a; });
    if(vollstaendig) nachher.push(function(){ (hist[hk]=hist[hk]||[]).push(eintragH); (hist[gk]=hist[gk]||[]).push(eintragG); });
  });
  tagAbschliessen();
  var stand=sp2.length?sp2[sp2.length-1].d:null;
  Object.keys(hist).forEach(function(k){ sp.paare.forEach(function(p){ ['eigen','gegen'].forEach(function(art){ var m=mittel(hist[k], p.name+'_'+art); if(m!==null) teamStand[p.name+'_'+art][k]=Math.round(m*1000)/1000; }); }); });
  return { jeSpiel:jeSpiel, teamStand:teamStand, zeitFehler:zeitFehler, stand:stand, spiele:sp2.length };
}

/* ---------- Zuordnung und Pruefung ---------- */
/* zeilen: Zeilen des Core (r:{datum,heimKey,gastKey,rolle}, x, y). Rueckgabe: { zugeordnet, abdeckung } und die Zeilen mit neuen Merkmalen in x */
function zuordnen(zeilen, bau, namen){
  var von='9999', bis='0000'; Object.keys(bau.jeSpiel).forEach(function(k){ var d=k.slice(0,10); if(d<von) von=d; if(d>bis) bis=d; });
  var imBereich=0, treffer=[], jeLiga={}, trLiga={};   /* Abdeckung nur in den Ligen, die die Quelle ueberhaupt fuehrt (eine Quelle nur fuer erste Ligen ist kein Mangel) */
  zeilen.forEach(function(z){
    if(z.r.datum<von || z.r.datum>bis) return; var lg=z.r.liga||'?'; jeLiga[lg]=(jeLiga[lg]||0)+1;
    var w=bau.jeSpiel[z.r.datum+'|'+z.r.heimKey+'|'+z.r.gastKey]; if(!w) return;
    var x=Object.assign({}, z.x), st=Object.assign({}, z.stand||{});
    namen.forEach(function(n){ x[n]=w[n]===undefined?0:w[n]; st[n]=prev(z.r.datum); });
    treffer.push(Object.assign({}, z, { x:x, stand:st })); trLiga[z.r.liga||'?']=(trLiga[z.r.liga||'?']||0)+1;
  });
  Object.keys(trLiga).forEach(function(lg){ if(trLiga[lg]>=20) imBereich+=jeLiga[lg]; });
  var nGez=Object.keys(trLiga).filter(function(lg){ return trLiga[lg]>=20; }).reduce(function(a,lg){ return a+trLiga[lg]; },0);
  return { zeilen:treffer, zugeordnet:treffer.length, imBereich:imBereich, abdeckung:imBereich?nGez/imBereich:0, ligen:Object.keys(trLiga).filter(function(lg){ return trLiga[lg]>=20; }) };
}
function prev(d){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()-1); return t.toISOString().slice(0,10); }   /* Informationszeit = Vortag: nur Spiele davor */

/* Pruefung eines Merkmals als eigene Gruppe. basis: bereits gewaehlte Gruppen. huerde: z-Wert. */
function pruefen(zugeordnet, basis, name, huerde, stichtag, opt){
  var lernen=zugeordnet.filter(function(z){ return z.r.rolle==='lernen' && !z.r.zusatz && z.r.datum<stichtag; }), prf=zugeordnet.filter(function(z){ return z.r.rolle==='pruefen' && !z.r.zusatz && z.r.datum<stichtag; });
  if(lernen.length<300 || prf.length<150) return { entscheidung:'zuwenig', grund:'zu wenige Spiele mit Daten (lernen '+lernen.length+', pruefen '+prf.length+')' };
  LL.sperre([lernen,prf], stichtag);
  var M=Object.assign({}, LA.MERKMALE); M[name]=[name];
  var sp=LL.teile(lernen), o=Object.assign({ merkmale:M }, opt||LL.TRAINING);
  var m0=LA.trainieren(sp.training, sp.stopp, basis, o), m1=LA.trainieren(sp.training, sp.stopp, basis.concat([name]), o);
  var v=LA.vergleich(prf, LA.verlusteAuf(m0, prf), LA.verlusteAuf(m1, prf)), z=v.standardfehler>0?v.differenz/v.standardfehler:0;
  var ent=z>=huerde?(v.differenz>ZU_GUT?'Verdacht':'angenommen'):'abgelehnt';
  return { entscheidung:ent, z:Math.round(z*100)/100, vorsprung:Math.round(v.differenz*1e6)/1e6, standardfehler:Math.round(v.standardfehler*1e8)/1e8, huerde:Math.round(huerde*100)/100, spiele:v.n };
}

/* Pruefbuch (pruefbuch.js) fuer aufgenommene Daten: ein Versuch je Quelle und Stand (zugeordnete freie Spiele, ihre Werte, Basis, Modellversion).
   pb = { buch, art, heute }. Gleicher Stand = Wiederholung ohne neue Entscheidung. Rueckgabe { anm, fp, huerde }. */
function versuchAnmelden(pb, zeilen, basis, namen, stichtag){
  var PB=require('./pruefbuch.js'), frei=zeilen.filter(function(z){ return (z.r.rolle==='lernen'||z.r.rolle==='pruefen') && !z.r.zusatz && z.r.datum<stichtag; });
  var fp=PB.fingerabdruck(frei, LA.namenVon(basis).concat(namen)), anm=PB.anmelden(pb.buch, pb.art, fp, LL.modellversion(), namen.length);
  return { anm:anm, fp:fp, huerde:anm.neu?anm.huerde:null };
}
function versuchEintragen(pb, v, versuche){
  var PB=require('./pruefbuch.js');
  PB.eintragen(pb.buch, v.anm, pb.art, v.fp, LL.modellversion(), pb.heute, { bestanden:(versuche||[]).filter(function(x){ return x.entscheidung==='angenommen'; }).map(function(x){ return x.name; }), testsTatsaechlich:(versuche||[]).length });   /* je Merkmal genau ein pruefen() */
}
/* Eine Datei durchlaufen: Spalten erkennen, bauen, zuordnen, jedes Merkmal pruefen. huerdeFuer: Funktion (alt, nur Tests) oder { buch, art, heute } (Pruefbuch). */
function datei(csvText, zeilen, schluessel, basis, huerdeFuer, stichtag, opt){
  var tab=csvLesen(csvText), sp=spalten(tab.kopf);
  if(!sp.ok) return { ok:false, grund:'Spalten fuer Datum, Heim und Gast nicht erkannt' };
  /* Herkunft: Quotenspalten im Format von football-data.co.uk (PSH/PSCH/B365H/ps_h/psc_h ...) - deren Bedingungen erlauben nur Privatpersonen, kein KI-Training.
     Eine fremde Lizenz auf einer Kopie aendert die Herkunft nicht (Ondo 8.12.). */
  if(tab.kopf.map(norm).some(function(k){ return /^(psh|psch|b365h|ps_h|psc_h|avgh|maxh|bwh|iwh|whh|vch)$/.test(k); })) return { ok:false, grund:'Herkunft football-data.co.uk (Quotenspalten); deren Bedingungen verbieten KI-Nutzung - nicht verwendet' };
  var vorStichtag=tab.zeilen.filter(function(z){ var d=datumLesen(z[sp.datum]); return d && d<stichtag; }).length;
  if(vorStichtag<MIN_ZUGEORDNET) return { ok:false, grund:'nur '+vorStichtag+' Spiele vor dem Stichtag '+stichtag+' - zum Lernen und Pruefen ohne Blick auf neue Spiele zu wenig; die Datei wird bei jedem Lauf neu angesehen' };
  if(!sp.paare.length) return { ok:false, grund:'keine Spalten je Seite (Heim/Gast) gefunden, aus denen ein Merkmal vor dem Spiel entstehen kann' };
  var bau=merkmaleBauen(tab, sp, schluessel);
  if(bau.zeitFehler) return { ok:false, grund:'Zeitpruefung: '+bau.zeitFehler+' Eintraege nicht vor dem Spieltag' };
  var namen=[]; sp.paare.forEach(function(p){ namen.push('dq_'+p.name+'_eigen','dq_'+p.name+'_gegen'); });
  var zu=zuordnen(zeilen, bau, namen);
  if(zu.zugeordnet<MIN_ZUGEORDNET || zu.abdeckung<MIN_ABDECKUNG) return { ok:false, grund:'nur '+zu.zugeordnet+' Spiele zugeordnet ('+Math.round(zu.abdeckung*100)+' % der Spiele im Zeitraum); verlangt '+MIN_ZUGEORDNET+' und '+Math.round(MIN_ABDECKUNG*100)+' %', zugeordnet:zu.zugeordnet, abdeckung:zu.abdeckung };
  var erg=[], gewaehlt=[], gewaehltSpiele=null, pbV=null;
  if(typeof huerdeFuer!=='function'){
    pbV=versuchAnmelden(huerdeFuer, zu.zeilen, basis, namen, stichtag);
    if(pbV.anm.wiederholung) return { ok:false, wiederholung:true, grund:'Wiederholung von Pruefbuch-Versuch '+pbV.anm.versuch.nr+' (gleicher Stand), keine neue Entscheidung' };
  }
  namen.forEach(function(n,i){
    var r=pruefen(zu.zeilen, basis.concat(gewaehlt), n, pbV?pbV.huerde:huerdeFuer(i), stichtag, opt); r.name=n; erg.push(r);
    if(r.entscheidung==='angenommen') gewaehlt.push(n);
  });
  if(pbV) versuchEintragen(huerdeFuer, pbV, erg);
  var modell=null;
  if(gewaehlt.length){   /* das Modell MIT den aufgenommenen Merkmalen, trainiert nur auf den zugeordneten Lernspielen vor dem Stichtag; damit kann der Core kommende Spiele rechnen */
    var lern=zu.zeilen.filter(function(z){ return z.r.rolle==='lernen' && !z.r.zusatz && z.r.datum<stichtag; }), sp3=LL.teile(lern), M3=Object.assign({}, LA.MERKMALE);
    gewaehlt.forEach(function(n){ M3[n]=[n]; });
    var mm=LA.trainieren(sp3.training, sp3.stopp, basis.concat(gewaehlt), Object.assign({ merkmale:M3 }, opt||LL.TRAINING));
    modell={ namen:mm.namen, standardisierung:mm.standardisierung, gewichte:mm.gewichte.map(function(r){ return r.map(function(v){ return Math.round(v*1e5)/1e5; }); }), trainingsspiele:lern.length, pruefsumme:mm.pruefsumme };
  }
  return { ok:true, modell:modell, spalten:sp.paare.map(function(p){ return p.name; }), spieleInDatei:bau.spiele, stand:bau.stand, zugeordnet:zu.zugeordnet, abdeckung:Math.round(zu.abdeckung*100)/100, versuche:erg, gewaehlt:gewaehlt,
    teamStand:gewaehlt.reduce(function(o,n){ var b=n.slice(3); o[n]=bau.teamStand[b]; return o; }, {}) };
}
/* Kommendes Spiel mit aufgenommenen Merkmalen rechnen. auf = aufgenommen.json. Nur wenn ALLE Merkmale des Modells fuer beide Mannschaften vorliegen
   und der Datenstand hoechstens MAX_ALTER Tage vor dem Spiel liegt (veraltete Staende werden NICHT benutzt). Sonst null, der Aufrufer rechnet wie bisher. */
var MAX_ALTER=21;
function tageZwischen(a,b){ return (Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000; }
/* Pruefbefund 19.12.2026: (1) nur Modelle mit status 'bestaetigt' (eine selbst gefundene Quelle wird erst nach unabhaengiger Bestaetigung an
   Spielen, die ihre Pruefung nicht gesehen hat, produktiv; bestaetigung.js); (2) mit benutzteNamen: nur, wenn das Modell alle diese Merkmale
   enthaelt (sonst ueberschriebe es gelernte Erkenntnisse) - dann { nichtBenutzt:Grund } statt null. */
function vorhersageErweitert(auf, x, hk, gk, datum, benutzteNamen){
  if(!auf || !auf.modelle) return null;
  var grund=null;
  for(var i=0;i<auf.modelle.length;i++){
    var m=auf.modelle[i], md=m.modell; if(!md || !m.stand || tageZwischen(m.stand, datum)>MAX_ALTER || tageZwischen(m.stand, datum)<0) continue;
    if(m.status!=='bestaetigt'){ grund=grund||(m.quelle+': Kandidat, unabhaengige Bestaetigung steht aus'); continue; }
    var fehlt=(benutzteNamen||[]).filter(function(n){ return md.namen.indexOf(n)<0; });
    if(fehlt.length){ grund=m.quelle+': Modell ohne '+fehlt.join(', ')+' (wuerde gelernte Erkenntnisse ueberschreiben)'; continue; }
    var x2=Object.assign({}, x), ok=true;
    var sw=m.spielWerte&&m.spielWerte[datum+'|'+hk+'|'+gk];   /* Werte je Spiel (z. B. vorausgesagte Aufstellung) */
    (m.merkmale||[]).forEach(function(n){ if(m.spielWerte){ if(!sw || typeof sw[n]!=='number'){ ok=false; return; } x2[n]=sw[n]; return; } var ts=m.teamStand&&m.teamStand[n]; if(!ts || ts[hk]===undefined || ts[gk]===undefined){ ok=false; return; } x2[n]=ts[hk]-ts[gk]; });
    if(!ok) continue;
    var alleDa=md.namen.every(function(n){ return typeof x2[n]==='number' && isFinite(x2[n]); }); if(!alleDa) continue;
    return { p:LA.vorhersage(md, x2), quelle:'Aufgenommene Daten ('+m.quelle+': '+(m.merkmale||[]).join(', ')+')' };
  }
  return grund?{ nichtBenutzt:grund }:null;
}
function text(b){
  if(!b) return 'Die Aufnahme ist noch nicht gelaufen.';
  var s='Ich habe '+b.quellen.length+' Datenquelle(n) angesehen: '+b.angenommen+' Merkmal(e) uebernommen, '+b.abgelehnt+' geprueft und verworfen, '+b.verworfeneQuellen+' Quelle(n) ohne passende Daten.';
  var gut=b.quellen.filter(function(q){ return q.gewaehlt&&q.gewaehlt.length; }).map(function(q){ return q.name+': '+q.gewaehlt.join(', '); });
  return s+(gut.length?' Als Kandidat vermerkt (erst nach unabhaengiger Bestaetigung in den Tipps): '+gut.join('; ')+'.':'')+(b.fehlerSumme?' '+b.fehlerSumme+' Abruf(e) ausgefallen.':'');
}
module.exports={ versuchAnmelden:versuchAnmelden, versuchEintragen:versuchEintragen,  vorhersageErweitert:vorhersageErweitert, MAX_ALTER:MAX_ALTER, csvLesen:csvLesen, datumLesen:datumLesen, spalten:spalten, merkmaleBauen:merkmaleBauen, zuordnen:zuordnen, pruefen:pruefen, datei:datei, text:text, MIN_ZUGEORDNET:MIN_ZUGEORDNET, FENSTER:FENSTER };
