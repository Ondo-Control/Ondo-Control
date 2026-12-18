/* ===================================================================================
   ONDO CORE - Fremde Vorhersager vorwaerts messen (13.12.2026).
   Erste Quelle: Football Analytics (github.com/serayd61/football-predictions-open-data, CC BY 4.0 laut README; Namensnennung:
   "Football Analytics"). Laut README jede Wahrscheinlichkeit vor dem Anstoss geschrieben und nie geaendert; die Datei enthaelt nur
   abgeschlossene Spiele (keine kommenden), seit 7.6.2026.
   Gemessen wird NUR an Spielen, die der Core selbst vorher getippt hat (Prognose-Archiv, echte Vorwaerts-Tipps):
     1. Wer lag besser: Core oder der fremde Vorhersager (Log-Verlust, gepaart)?
     2. Gemischt: Der Core lernt das Mischgewicht vorwaerts (Spiel fuer Spiel, nur aus frueheren Spielen gewaehlt) und misst,
        ob die Mischung besser ist als er allein (Huerde wie ueberall).
     3. Wo war der Fremde deutlich besser? (Ligen) - Hinweis fuer die Suche: dort fehlt dem Core etwas.
   Ehrliche Grenze: Fuer KOMMENDE Spiele enthaelt die Datei keine Wahrscheinlichkeiten. Selbst wenn die Mischung besteht, kann sie erst in
   Tipps wirken, wenn eine Quelle vorab Wahrscheinlichkeiten fuer kommende Spiele liefert.
   =================================================================================== */
var S=require('../data/bsd_sammeln.js');
var QUELLE='Football Analytics (serayd61/football-predictions-open-data, CC BY 4.0)', GEWICHTE=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1];

function csvLesen(t){ var z=String(t||'').split(/\r?\n/).filter(Boolean), kopf=z[0].split(','); return z.slice(1).map(function(l){ var c=l.split(','), o={}; kopf.forEach(function(k,i){ o[k]=c[i]; }); return o; }); }
function tag(d,n){ var t=new Date(d+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); }
function ll(p,i){ return -Math.log(Math.max(1e-12,p[i])); }
function mix(a,b,w){ var m=[0,1,2].map(function(i){ return (1-w)*a[i]+w*b[i]; }), s=m[0]+m[1]+m[2]; return m.map(function(x){ return x/s; }); }

/* archiv: prognose_archiv.eintraege; fremd: Zeilen der CSV -> Paare { datum, liga, core:p, fremd:p, i } */
function paaren(archiv, fremd){
  var jeTag={};
  fremd.forEach(function(r){ var d=String(r.kickoff_utc||'').slice(0,10), ph=Number(r.p_home), pd=Number(r.p_draw), pa=Number(r.p_away);
    if(!d || !isFinite(ph+pd+pa) || ph+pd+pa<=0) return; (jeTag[d]=jeTag[d]||[]).push({ heim:r.home_team, gast:r.away_team, p:[ph,pd,pa].map(function(x){ return x/(ph+pd+pa); }) }); });
  var paare=[], doppelt=0;
  Object.keys(archiv||{}).forEach(function(k){ var e=archiv[k]; if(!e || !e.ergebnis || !Array.isArray(e.p)) return;
    var i=['Heimsieg','Remis','Auswaertssieg'].indexOf(e.ergebnis.ausgang); if(i<0) return;
    var kand=[].concat(jeTag[e.datum]||[], jeTag[tag(e.datum,-1)]||[], jeTag[tag(e.datum,1)]||[]).map(function(f){ return { f:f, w:Math.min(S.aehnlich(e.heim,f.heim), S.aehnlich(e.gast,f.gast)) }; }).filter(function(x){ return x.w>=0.6; }).sort(function(a,b){ return b.w-a.w; });
    if(!kand.length) return; if(kand.length>1 && kand[0].w-kand[1].w<0.15){ doppelt++; return; }
    paare.push({ datum:e.datum, liga:e.liga, core:e.p, fremd:kand[0].f.p, i:i });
  });
  paare.sort(function(a,b){ return a.datum<b.datum?-1:a.datum>b.datum?1:0; });
  return { paare:paare, mehrdeutig:doppelt };
}
function mittelSe(d){ var n=d.length, m=0, q=0; d.forEach(function(x){ m+=x; }); m/=n||1; d.forEach(function(x){ q+=(x-m)*(x-m); }); return { m:m, se:n>1?Math.sqrt(q/(n-1)/n):0 }; }
function messen(paare, huerde){
  var n=paare.length, b={ spiele:n };
  if(n<30){ b.grund='erst '+n+' gemeinsame Spiele (mindestens 30)'; return b; }
  var dCore=paare.map(function(p){ return ll(p.fremd,p.i)-ll(p.core,p.i); }), v=mittelSe(dCore);   /* >0: Core besser */
  b.coreVerlust=Math.round(paare.reduce(function(s,p){ return s+ll(p.core,p.i); },0)/n*1e4)/1e4; b.fremdVerlust=Math.round(paare.reduce(function(s,p){ return s+ll(p.fremd,p.i); },0)/n*1e4)/1e4;
  b.zCoreBesser=v.se>0?Math.round(v.m/v.se*100)/100:0;
  /* Mischgewicht vorwaerts: fuer Spiel t nur Spiele < t; Einlauf 20 Spiele mit w=0 */
  var dMix=[], ws=[];
  paare.forEach(function(p,t){ var w=0; if(t>=20){ var best=Infinity; GEWICHTE.forEach(function(g){ var s=0; for(var u=0;u<t;u++) s+=ll(mix(paare[u].core,paare[u].fremd,g),paare[u].i); if(s<best-1e-12){ best=s; w=g; } }); }
    ws.push(w); dMix.push(ll(p.core,p.i)-ll(mix(p.core,p.fremd,w),p.i)); });   /* >0: Mischung besser */
  var vm=mittelSe(dMix.slice(20)); b.mischGewichtZuletzt=ws[ws.length-1]; b.zMischungBesser=vm.se>0?Math.round(vm.m/vm.se*100)/100:0; b.huerde=huerde; b.mischungHilft=b.zMischungBesser>=huerde;
  var jeLiga={}; paare.forEach(function(p){ var l=jeLiga[p.liga]=jeLiga[p.liga]||{ n:0, d:0 }; l.n++; l.d+=ll(p.core,p.i)-ll(p.fremd,p.i); });
  b.fremdBesserIn=Object.keys(jeLiga).filter(function(l){ return jeLiga[l].n>=10 && jeLiga[l].d/jeLiga[l].n>0.05; }).map(function(l){ return { liga:l, spiele:jeLiga[l].n, vorsprungFremd:Math.round(jeLiga[l].d/jeLiga[l].n*1e4)/1e4 }; });
  return b;
}
function text(b){
  if(b.grund) return QUELLE.split(' (')[0]+': '+b.grund+'.';
  var t=QUELLE.split(' (')[0]+' gegen mich auf '+b.spiele+' gemeinsamen Spielen: ich '+b.coreVerlust+', fremd '+b.fremdVerlust+' (kleiner ist besser; '+(b.zCoreBesser>0?'ich besser':'fremd besser')+', z '+Math.abs(b.zCoreBesser)+'). ';
  t+='Vorwaerts gelernte Mischung (zuletzt '+Math.round(b.mischGewichtZuletzt*100)+' % fremd): z '+b.zMischungBesser+' gegen die Messlatte z '+b.huerde+' (Huerde der letzten Merkmalswahl). Das ist nur eine Messung an versiegelten Spielen und aendert keinen Tipp. ';
  if(b.fremdBesserIn.length) t+='Deutlich besser als ich war die fremde Quelle in: '+b.fremdBesserIn.map(function(x){ return x.liga+' ('+x.spiele+' Spiele)'; }).join(', ')+'. ';
  return t+'Fuer kommende Spiele liefert die Quelle keine Wahrscheinlichkeiten - in Tipps wirken kann sie erst mit einer Quelle, die das tut.';
}
module.exports={ paaren:paaren, messen:messen, text:text, csvLesen:csvLesen, QUELLE:QUELLE };

if(require.main===module){
  var fs=require('fs'), path=require('path'), args=process.argv.slice(2), i=args.indexOf('--csv'), g=path.join(__dirname,'generated');
  var csv=i>=0&&fs.existsSync(args[i+1])?fs.readFileSync(args[i+1],'utf8'):null, ziel=path.join(g,'fremdvorhersage.json');
  if(!csv){ fs.writeFileSync(ziel, JSON.stringify({ schema:1, quelle:QUELLE, text:'Fremde Vorhersager: Datei nicht geholt.' },null,1)+'\n'); process.exit(0); }
  var arch=JSON.parse(fs.readFileSync(path.join(g,'prognose_archiv.json'),'utf8')).eintraege, pr=paaren(arch, csvLesen(csv));
  var lgF=fs.existsSync(path.join(g,'lagen.json'))?JSON.parse(fs.readFileSync(path.join(g,'lagen.json'),'utf8')):null, b=messen(pr.paare, (lgF&&lgF.huerde)||require('./lagen_lauf.js').HUERDE); b.mehrdeutig=pr.mehrdeutig; b.art='Messung, keine Entscheidung';
  var out={ schema:1, quelle:QUELLE, namensnennung:'Daten: Football Analytics, https://github.com/serayd61/football-predictions-open-data (CC BY 4.0)', bericht:b, text:text(b) };
  fs.writeFileSync(ziel, JSON.stringify(out,null,1)+'\n'); console.log(out.text);
}
