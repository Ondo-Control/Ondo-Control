/* ===================================================================================
   WISSEN HOLEN (Stufe 5 des Denk-Plans, 2.12.2026) - Kern, ohne Fachwissen.
   Ondo (2.12., 15:49): der Core darf sich fehlendes Wissen ueber Google und durch Befragen der eingebundenen KIs holen.
   Grundsatz: Alles, was von dort kommt, ist ein HINWEIS, nie ein Beleg. Ein Hinweis wird nur zu einem Merkmal, wenn
   (1) seine Quelle eine Lizenz aus der Positivliste hat, die auf der Seite selbst steht (nicht nur behauptet wird),
   (2) ein Mensch die Daten per Pull-Request aufnimmt, und
   (3) das daraus gebaute Merkmal die gleiche Pruefung besteht wie jedes andere (Zeitpruefung, Huerde, Protokoll).
   Dieses Modul ruft selbst nichts auf: Google und KI werden als Beschaffer-Funktionen hineingereicht (Schluessel liegen nur
   in der App bzw. in den GitHub-Geheimnissen). Faellt ein Beschaffer aus, laeuft der Core mit seinem Tipp weiter.
   =================================================================================== */
var PS=require('./pruefstand.js'), B=require('./merkmalsbau.js'), KA=require('./kriterien_anfrage.js'), LE=require('./lernen.js');
var POSITIV=['cc0','cc by 4 0','odc by','pddl','public domain'];
var MAX=10;
function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(); }
function lizenzOk(l){ var n=kanon(l); return POSITIV.indexOf(n)>=0; }
/* maschinenlesbare Lizenzkennungen (Zenodo, GitHub/SPDX) auf die Positivliste abbilden */
var KENNUNG={ 'cc zero':'cc0','cc0 1 0':'cc0','cc by 4 0':'cc by 4 0','cc by 4 0 international':'cc by 4 0','odc by 1 0':'odc by','pddl 1 0':'pddl' };
function kanon(l){ var n=norm(l); return KENNUNG[n]||n; }
function feldName(s){ return typeof s==='string' && /^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(s); }

/* Beschaffungsauftrag aus Stufe 3 -> Frage ohne Fussball-Wissen; Fachgebiet kommt als Text */
function anfrage(auftrag, ctx){
  ctx=ctx||{};
  return 'Ein Vorhersage-Modell ('+(ctx.fachgebiet||'Fachgebiet nicht genannt')+') liegt systematisch daneben: '+
    'bei '+auftrag.schnitt+' = '+auftrag.wert+' weicht es fuer Ergebnis '+auftrag.klasse+' um '+auftrag.abweichung+' ab ('+auftrag.richtung+', '+auftrag.spiele+' Faelle).\n'+
    'Bekannte Eingaben (nicht erneut nennen): '+(ctx.bekannt||[]).join(', ')+'\n'+
    'Nenne bis zu '+MAX+' ANDERE Informationen, die diese Abweichung erklaeren koennten. Bedingung: dauerhaft kostenlos, Lizenz CC0/CC BY 4.0/ODC-By/PDDL, fuer alte Faelle verfuegbar.\n'+
    'Antworte NUR mit JSON: [{"name":"...","quelle":"https://...","lizenz":"...","kostenlos":true,"historisch":true,"felder":["spaltenname"],"merkmal":"..."}]';
}
/* KI-Antwort (Text) -> Hinweise; Google-Treffer ([{title,link,snippet}]) -> Hinweise ohne bestaetigte Lizenz */
function ausKI(text){
  var r=KA.auswerten(text,{ kriterien:[] }), m=/\[[\s\S]*\]/.exec(String(text||'')), roh=[]; try{ roh=m?JSON.parse(m[0]):[]; }catch(e){}
  var felder={}; roh.forEach(function(v){ if(v && typeof v.name==='string') felder[v.name.trim().slice(0,300)]=(Array.isArray(v.felder)?v.felder:[]).filter(feldName).slice(0,6); });
  return { hinweise:r.neu.map(function(h){ return { name:h.name, quelle:h.quelle, lizenzBehauptet:h.lizenz, felder:felder[h.name]||[], merkmal:h.merkmal }; }), abgelehnt:r.abgelehnt };
}
function ausGoogle(treffer){
  var h=[], abg=[]; (Array.isArray(treffer)?treffer:[]).slice(0,MAX).forEach(function(t){
    if(!t || typeof t.link!=='string' || !/^https:\/\/[^\s]+$/.test(t.link)) return abg.push({ name:(t&&t.title)||'(ohne Titel)', grund:'keine https-Quelle' });
    var lz=typeof t.lizenz==='string'?t.lizenz.trim():'';
    if(lz && !lizenzOk(lz)) return abg.push({ name:String(t.title||t.link).slice(0,300), grund:'Lizenz nicht in der Positivliste ('+lz.slice(0,40)+')' });
    h.push({ name:String(t.title||t.link).slice(0,300), quelle:t.link.slice(0,300), lizenzBehauptet:lz, felder:[], merkmal:String(t.snippet||'').slice(0,300), nurLiteratur:t.nurLiteratur===true });
  });
  return { hinweise:h, abgelehnt:abg };
}
/* beschaffer: [{ name, art:'ki'|'google', holen:function(frageText) -> Text bzw. Trefferliste (auch Promise) }] */
/* Quellen-Gedaechtnis: je Quelle Versuche (Hinweis geprueft) und Erfolge (Merkmal gewaehlt). Rein, ohne Speicher. */
function merkeQuellen(g, hinweis, gewaehlt){
  var n=JSON.parse(JSON.stringify(g||{}));
  (hinweis.genanntVon||[]).forEach(function(q){ if(!n[q]) n[q]={ versuche:0, erfolge:0 }; n[q].versuche++; if(gewaehlt) n[q].erfolge++; });
  return n;
}
/* Reihenfolge der Beschaffer: nach gelerntem Erfolg (Thompson, fester Startwert); im Sparmodus kommen KIs immer nach den freien Quellen */
function ordneBeschaffer(beschaffer, g, seed, sparmodus){
  var R=PS.rng(seed||1), m=beschaffer.map(function(b,i){ var h=(g&&g[b.name])||{ versuche:0, erfolge:0 }; return { b:b, i:i, w:LE.beta(R,1+h.erfolge,1+h.versuche-h.erfolge) }; });
  m.sort(function(x,y){ if(sparmodus){ var kx=x.b.art==='ki'?1:0, ky=y.b.art==='ki'?1:0; if(kx!==ky) return kx-ky; } return (y.w-x.w)||(x.i-y.i); });
  return m.map(function(x){ return x.b; });
}
/* brauchbar = Lizenz maschinell aus der Positivliste bestaetigt und kein reiner Literaturhinweis */
function brauchbar(h){ return !h.nurLiteratur && lizenzOk(h.lizenzBehauptet); }
async function beschaffen(auftraege, beschaffer, ctx, opt){
  opt=opt||{}; var Q=opt.protokoll||PS.protokoll(), alle={}, abgelehnt=[], fehler=[], uebersprungen=[];
  if(opt.gedaechtnis || opt.sparmodus) beschaffer=ordneBeschaffer(beschaffer, opt.gedaechtnis, opt.seed, opt.sparmodus);
  var bekannt={}; (ctx&&ctx.bekannt||[]).forEach(function(b){ bekannt[norm(b)]=1; });
  for(var i=0;i<auftraege.length;i++){
    var text=anfrage(auftraege[i], ctx);
    for(var j=0;j<beschaffer.length;j++){
      var b=beschaffer[j];
      /* Sparmodus: KI nur, wenn die freien Quellen fuer DIESEN Auftrag nichts Brauchbares geliefert haben */
      if(opt.sparmodus && b.art==='ki' && Object.keys(alle).some(function(k){ return alle[k].auftrag===i && brauchbar(alle[k]); })){ uebersprungen.push({ beschaffer:b.name, auftrag:i, grund:'freie Quellen haben schon Brauchbares geliefert' }); continue; }
      var id=Q.registriere({ name:'anfrage#'+i+'@'+b.name, art:b.art });
      var ant, erg;
      try{ ant=await b.holen(text, auftraege[i], ctx); erg=b.art==='ki'?ausKI(ant):ausGoogle(ant); }
      catch(e){ fehler.push({ beschaffer:b.name, fehler:String(e&&e.message||e) }); Q.ergebnis(id,{ entscheidung:'fehler' }); continue; }
      Q.ergebnis(id,{ entscheidung:'antwort', anzahl:erg.hinweise.length });
      erg.abgelehnt.forEach(function(a){ abgelehnt.push(Object.assign({ beschaffer:b.name }, a)); });
      erg.hinweise.forEach(function(h){
        if(bekannt[norm(h.name)]) return abgelehnt.push({ beschaffer:b.name, name:h.name, grund:'schon bekannt' });
        var key=norm(h.quelle);
        if(!alle[key]) alle[key]=Object.assign({ status:'hinweis', genanntVon:[], felder:[], auftrag:i }, h);
        if(alle[key].genanntVon.indexOf(b.name)<0) alle[key].genanntVon.push(b.name);
        h.felder.forEach(function(f){ if(alle[key].felder.indexOf(f)<0) alle[key].felder.push(f); });
        if(!alle[key].lizenzBehauptet && h.lizenzBehauptet) alle[key].lizenzBehauptet=h.lizenzBehauptet;
      });
    }
  }
  var liste=Object.keys(alle).map(function(k){ var h=alle[k]; h.mehrfach=h.genanntVon.length>1; return h; });
  return { hinweise:liste, abgelehnt:abgelehnt, fehler:fehler, uebersprungen:uebersprungen, protokoll:Q };
}
/* Lizenz auf der Seite selbst nachlesen: behauptete Lizenz muss im Seitentext stehen und in der Positivliste sein */
function lizenzPruefen(hinweis, seitenText){
  var t=norm(seitenText).replace(/cc zero/g,'cc0'), pos=POSITIV.filter(function(p){ return (' '+t+' ').indexOf(' '+p+' ')>=0; });
  var beh=kanon(hinweis.lizenzBehauptet);
  if(!pos.length) return { ok:false, grund:'auf der Seite steht keine Lizenz aus der Positivliste' };
  if(beh && pos.indexOf(beh)<0) return { ok:false, grund:'behauptete Lizenz steht nicht auf der Seite' };
  return { ok:true, lizenz:beh||pos[0] };
}
/* Nachdem ein Mensch die Daten per Pull-Request aufgenommen hat: gleiche Pruefung wie jedes Merkmal */
function bewerten(hinweis, zeilen, K, reihen, opt){
  if(hinweis.nurLiteratur) return { gewaehlt:[], grund:'nur Literaturhinweis, keine Daten' };
  if(!hinweis.felder.length) return { gewaehlt:[], grund:'keine Rohfelder genannt' };
  var kand=B.erzeuge(hinweis.felder, reihen||[]);
  var r=B.denkschleifeAuswahl(zeilen, K, kand, opt||{});
  return { gewaehlt:r.gewaehlt, runden:r.runden, protokoll:r.protokoll };
}
/* kurzes Suchwort aus Auftrag und Fachgebiet (ctx.suchwoerter vom Fachmodul hat Vorrang) */
/* Ein Auftrag mit eigenen Suchwoertern (z. B. aus einer Luecke eines Spiels: "football lineups injuries") hat Vorrang; sonst Fachmodul, sonst Schnitt.
   (Bis 13.12. suchte jeder Auftrag mit denselben Wortern des Fachmoduls - die Luecke selbst kam in der Suche nicht vor.) */
function suchwort(auftrag, ctx){ ctx=ctx||{}; if(auftrag && auftrag.suchwoerter && auftrag.suchwoerter.length) return auftrag.suchwoerter.join(' ').slice(0,100); return (ctx.suchwoerter&&ctx.suchwoerter.length?ctx.suchwoerter.join(' '):String(ctx.fachgebiet||'')+' '+String(auftrag&&auftrag.schnitt||'')).trim().slice(0,100); }
module.exports={ merkeQuellen:merkeQuellen, ordneBeschaffer:ordneBeschaffer, brauchbar:brauchbar, suchwort:suchwort, kanon:kanon, POSITIV:POSITIV, lizenzOk:lizenzOk, anfrage:anfrage, ausKI:ausKI, ausGoogle:ausGoogle, beschaffen:beschaffen, lizenzPruefen:lizenzPruefen, bewerten:bewerten };
