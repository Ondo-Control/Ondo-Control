/* Bzzoiro: Sammeln (Zuordnung ohne Raten, nur IDs, Budget, Zwischenspeicher) und Merkmale (Stammspieler nur aus Vorspielen, Huerde, Werte je kommendem Spiel). */
var u=require('./umgebung.js'), S=require('../core/data/bsd_sammeln.js'), BM=require('../core/model/bsd_merkmale.js'), A=require('../core/model/aufnahme.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
(async function(){
u.block('Namen und Zuordnung');
u.pruef('Bayern Munich = FC Bayern München', S.aehnlich('Bayern Munich','FC Bayern München')===1);
u.pruef('Wolverhampton ~ Wolverhampton Wanderers (hoch)', S.aehnlich('Wolverhampton','Wolverhampton Wanderers FC')>=0.85);
var jeTag=S.unsereSpiele({ jeLand:{ en:[
  { id:'a', datum:'2026-11-01', heim:'Manchester United FC', gast:'Arsenal FC', heimKey:'manutd', gastKey:'arsenal', liga:'en.1' },
  { id:'b', datum:'2026-11-01', heim:'Manchester City FC', gast:'Chelsea FC', heimKey:'mancity', gastKey:'chelsea', liga:'en.1' },
  { id:'c', datum:'2014-01-01', heim:'Alt', gast:'Uralt', heimKey:'alt', gastKey:'uralt', liga:'en.1' } ] } }, [{ datum:'2026-12-20', heim:'Liverpool FC', gast:'Everton FC', heimKey:'liverpool', gastKey:'everton', liga:'en.1' }]);
u.pruef('Spiele vor 2015-08-01 werden nicht gesammelt, kommende kommen dazu', !jeTag['2014-01-01'] && jeTag['2026-12-20'] && jeTag['2026-12-20'][0].kommend===true);
var ids={};
var m1=S.zuordnen({ id:1, event_date:'2026-11-01T15:00:00Z', home_team:'Manchester United', away_team:'Arsenal', home_team_id:10, away_team_id:11 }, jeTag, ids);
u.pruef('Man United gegen Arsenal wird richtig zugeordnet (nicht City)', m1 && m1.spiel.id==='a');
var m2=S.zuordnen({ id:2, event_date:'2026-11-01T23:30:00Z', home_team:'Man City', away_team:'Chelsea', home_team_id:12, away_team_id:13 }, jeTag, ids);
u.pruef('Spaete Anstosszeit (Datum in UTC) findet trotzdem das Spiel', m2 && m2.spiel.id==='b');
u.pruef('Gegenprobe: unbekannte Mannschaften -> keine Zuordnung', S.zuordnen({ id:3, event_date:'2026-11-01T15:00:00Z', home_team:'Real Madrid', away_team:'Getafe' }, jeTag, ids)===null);
var jt2=S.unsereSpiele({ jeLand:{ de:[{ id:'u1', datum:'2026-11-02', heim:'Union Berlin', gast:'Hertha BSC', heimKey:'unionberlin', gastKey:'hertha', liga:'de.1' },{ id:'u2', datum:'2026-11-02', heim:'Union Saint-Gilloise', gast:'Hertha BSC', heimKey:'usg', gastKey:'hertha', liga:'be.1' }] } }, []);
u.pruef('Gegenprobe: zwei gleich gute Kandidaten -> keine Zuordnung (nicht raten)', S.zuordnen({ id:9, event_date:'2026-11-02T15:00:00Z', home_team:'Union', away_team:'Hertha BSC' }, jt2, {})===null);
u.pruef('Bekannte IDs ordnen ohne Namen zu', (function(){ var r=S.zuordnen({ id:4, event_date:'2026-11-01T15:00:00Z', home_team:'X', away_team:'Y', home_team_id:10, away_team_id:11 }, jeTag, { 10:'manutd', 11:'arsenal' }); return r && r.weg==='id' && r.spiel.id==='a'; })());
var ak=S.aufstellungKompakt({ lineup_status:'confirmed', lineups:{ home:{ players:[{ id:1, name:'A' },{ id:2, name:'B' }], substitutes:[{ id:3 }], confidence:0.9 }, away:{ players:[{ id:5 }] } }, unavailable_players:{ home:[{ id:7, status:'injured', reason:'Knee' }], away:[] } }, 'T');
u.pruef('Kompakt: nur IDs, Status, Ausfaelle - keine Namen', ak.status==='confirmed' && ak.elf_h.join()==='1,2' && ak.bank_h.join()==='3' && ak.fehlt_h[0].id===7 && JSON.stringify(ak).indexOf('"A"')<0);

u.block('Sammel-Lauf mit Attrappe');
var speicher={}, sp={ lesen:function(n){ return speicher[n]?JSON.parse(speicher[n]):null; }, schreiben:function(n,o){ speicher[n]=JSON.stringify(o); } };
var anfr=[], hol=async function(p){ anfr.push(p);
  if(/events\/\?/.test(p)){ if(/date_from=2026-11-01/.test(p)) return { status:200, json:{ results:[{ id:1, event_date:'2026-11-01T15:00:00Z', home_team:'Manchester United', away_team:'Arsenal', home_team_id:10, away_team_id:11 }] } }; return { status:200, json:{ results:[] } }; }
  if(/events\/1\/lineups/.test(p)) return { status:200, json:{ lineup_status:'confirmed', lineups:{ home:{ players:new Array(11).fill(0).map(function(_,i){ return { id:i+1 }; }) }, away:{ players:new Array(11).fill(0).map(function(_,i){ return { id:i+100 }; }) } }, unavailable_players:{ home:[], away:[] } } };
  return { status:404, json:null }; };
var b=await S.lauf({ hol:hol, speicher:sp, bestand:{ jeLand:{ en:[{ id:'a', datum:'2026-11-01', heim:'Manchester United FC', gast:'Arsenal FC', heimKey:'manutd', gastKey:'arsenal', liga:'en.1' }] } }, kommend:[], heute:'2026-11-03', budget:50 });
u.pruef('Lauf: Spiel zugeordnet, Aufstellung im Zwischenspeicher (Monat 2026-11), IDs gelernt', b.zugeordnet===1 && b.aufstellungen===1 && sp.lesen('spiele_2026-11.json').a.aufst.elf_h.length===11 && sp.lesen('zustand.json').ids['10']==='manutd');
u.pruef('Nur Tage mit unseren Spielen werden abgefragt', anfr.filter(function(p){ return /events\/\?/.test(p); }).length<=3);
var vorher=anfr.length, b2=await S.lauf({ hol:hol, speicher:sp, bestand:{ jeLand:{ en:[{ id:'a', datum:'2026-11-01', heim:'Manchester United FC', gast:'Arsenal FC', heimKey:'manutd', gastKey:'arsenal', liga:'en.1' }] } }, kommend:[], heute:'2026-11-03', budget:50 });
u.pruef('Zweiter Lauf holt eine bestaetigte Aufstellung nicht noch einmal', anfr.slice(vorher).every(function(p){ return !/lineups/.test(p); }));
var b3=await S.lauf({ hol:hol, speicher:{ lesen:function(){ return null; }, schreiben:function(){} }, bestand:{ jeLand:{ en:[{ id:'a', datum:'2026-11-01', heim:'Manchester United FC', gast:'Arsenal FC', heimKey:'manutd', gastKey:'arsenal', liga:'en.1' }] } }, kommend:[], heute:'2026-11-03', budget:1 });
u.pruef('Budget wird eingehalten und als Grund genannt', b3.anfragen===1 && /Budget/.test(b3.abbruch));
var b4=await S.lauf({ hol:async function(){ return { status:429, json:null }; }, speicher:{ lesen:function(){ return null; }, schreiben:function(){} }, bestand:{ jeLand:{ en:[{ id:'a', datum:'2026-11-01', heim:'M', gast:'A', heimKey:'m', gastKey:'a', liga:'en.1' }] } }, kommend:[], heute:'2026-11-03', budget:50 });
u.pruef('Gegenprobe: Anfragegrenze 429 -> sauberer Abbruch, kein Absturz', /429/.test(b4.abbruch));

u.block('Merkmale: Stammspieler nur aus Vorspielen');
/* Seit dem Pruefbefund 19.12.2026 zaehlt ein vorab vorausgesagter Stand nur MIT Abrufzeit (bsd_sammeln.js schreibt sie immer). Die kuenstlichen
   Daten bekommen deshalb, wo sie fehlt, einen Abruf am Vortag 09:00 UTC; Faelle mit eigener Abrufzeit bleiben, wie sie sind. */
function mitAbruf(l){ return l.map(function(s){ function f(a){ return a && a.status!=='confirmed' && !('geholt' in a) ? Object.assign({ geholt:new Date(Date.parse(s.datum+'T00:00:00Z')-15*3600e3).toISOString() }, a) : a; }
  return Object.assign({}, s, { aufst:f(s.aufst), verlauf:s.verlauf?s.verlauf.map(f):s.verlauf }); }); }
function bauM(l, h){ return BM.bauen(mitAbruf(l), h); }
function team(t){ return { stamm:new Array(11).fill(0).map(function(_,i){ return t*100+i; }), ersatz:[t*100+50,t*100+51,t*100+52,t*100+53,t*100+54] }; }
function elf(T, fehlen){ return T.stamm.slice(0, 11-fehlen).concat(T.ersatz.slice(0,fehlen)); }
var tA=team(1), tB=team(2), sp2=[];
function vor(a){ return [Object.assign({}, a, { status:'predicted' })]; }   /* vorab vorausgesagte Elf (Verlauf) */
for(var i=0;i<6;i++){ var a0={ status:'confirmed', elf_h:elf(tA,0), elf_a:elf(tB,0), fehlt_h:[], fehlt_a:[] }; sp2.push({ datum:'2020-01-0'+(i+1), hk:'a', gk:'b', aufst:a0, verlauf:vor(a0) }); }
var a20={ status:'confirmed', elf_h:elf(tA,3), elf_a:elf(tB,0), fehlt_h:[{ id:110 },{ id:109 }], fehlt_a:[] }; sp2.push({ datum:'2020-01-20', hk:'a', gk:'b', aufst:a20, verlauf:vor(a20) });
sp2.push({ datum:'2020-01-25', hk:'a', gk:'b', aufst:{ status:'confirmed', elf_h:elf(tA,2), elf_a:elf(tB,0), fehlt_h:[], fehlt_a:[] } });
sp2.push({ datum:'2030-01-01', hk:'a', gk:'b', aufst:{ status:'predicted', elf_h:elf(tA,1), elf_a:elf(tB,2), fehlt_h:null, fehlt_a:null } });
var bau=bauM(sp2, '2026-12-13');
u.pruef('Erste 5 Spiele ohne Wert (zu wenige Vorspiele), danach Werte', !bau.jeSpiel['2020-01-01|a|b'] && !bau.jeSpiel['2020-01-05|a|b'] && bau.jeSpiel['2020-01-06|a|b'] && bau.jeSpiel['2020-01-06|a|b'].dq_bsd_stamm===0);
u.pruef('Drei Stammspieler fehlen bei a: stamm -3, gemeldete Ausfaelle -> fehlt 2', bau.jeSpiel['2020-01-20|a|b'].dq_bsd_stamm===-3 && bau.jeSpiel['2020-01-20|a|b'].dq_bsd_fehlt===2);
u.pruef('Kommendes Spiel mit vorausgesagter Elf: Wert je Spiel; ohne Meldung gibt es KEINEN Ausfallwert (nicht 0)', bau.kommend['2030-01-01|a|b'] && bau.kommend['2030-01-01|a|b'].dq_bsd_stamm===1 && bau.kommend['2030-01-01|a|b'].dq_bsd_fehlt===undefined && bau.jeSpiel['2020-01-06|a|b'].dq_bsd_fehlt===0);
u.pruef('Zeitpunkt-Treue: nur bestaetigte Elf ohne vorab vorausgesagte -> kein Wert fuer das Spiel selbst (Gegenprobe)', !bau.jeSpiel['2020-01-25|a|b']);
var spZ=sp2.slice(0,6), aZ={ status:'predicted', elf_h:elf(tA,3), elf_a:elf(tB,0), fehlt_h:[], fehlt_a:[] };
var spSpaet=spZ.concat([{ datum:'2020-01-20', hk:'a', gk:'b', anstoss:'2020-01-20T15:00:00Z', aufst:Object.assign({ geholt:'2020-01-20T15:30:00Z' }, aZ) }]);
var spFrueh=spZ.concat([{ datum:'2020-01-20', hk:'a', gk:'b', anstoss:'2020-01-20T15:00:00Z', aufst:Object.assign({ geholt:'2020-01-20T09:10:00Z' }, aZ) }]);
var spOhneAnst=spZ.concat([{ datum:'2020-01-20', hk:'a', gk:'b', aufst:Object.assign({ geholt:'2020-01-20T09:10:00Z' }, aZ) }]);
u.pruef('Zeitpunkt-Treue (Abrufzeit): vorausgesagte Elf, NACH dem Anstoss abgerufen -> kein Wert', !bauM(spSpaet,'2026-12-13').jeSpiel['2020-01-20|a|b']);
u.pruef('Gegenprobe: dieselbe Elf VOR dem Anstoss abgerufen -> Wert (stamm -3)', (bauM(spFrueh,'2026-12-13').jeSpiel['2020-01-20|a|b']||{}).dq_bsd_stamm===-3);
var spOhneAbruf=spZ.concat([{ datum:'2020-01-20', hk:'a', gk:'b', anstoss:'2020-01-20T15:00:00Z', aufst:Object.assign({ geholt:null }, aZ) }]);
u.pruef('Pruefbefund 19.12.: vorausgesagte Elf OHNE Abrufzeit -> kein Wert (auch im Verlauf)', !BM.bauen(spOhneAbruf,'2026-12-13').jeSpiel['2020-01-20|a|b'] && !BM.bauen(sp2.slice(0,7),'2026-12-13').jeSpiel['2020-01-20|a|b']);
u.pruef('Gegenprobe: dieselben Daten mit Abrufzeit -> Wert', !!bauM(sp2.slice(0,7),'2026-12-13').jeSpiel['2020-01-20|a|b']);
u.pruef('Ohne Anstosszeit zaehlt nur ein Abruf vor Mitternacht UTC des Spieltags', !bauM(spOhneAnst,'2026-12-13').jeSpiel['2020-01-20|a|b']);
var a7={ status:'confirmed', elf_h:elf(tA,0).slice(0,10), elf_a:elf(tB,0), fehlt_h:[], fehlt_a:[] }, sp3=sp2.slice(0,6).concat([{ datum:'2020-01-07', hk:'a', gk:'b', aufst:a7, verlauf:vor(a7) }]);
u.pruef('Gegenprobe: unvollstaendige Elf -> kein Wert', !bauM(sp3,'2026-12-13').jeSpiel['2020-01-07|a|b']);

u.block('Pruefung mit Huerde und Weg in die Tipps');
function welt(seed, info){
  var r=rnd(seed), T=[], st=[], kader={}, i; for(i=0;i<20;i++){ T.push('t'+i); st.push(r()*2-1); kader['t'+i]=team(i+1); }
  var zeilen=[], spiele=[], id=0, start=Date.UTC(2016,7,1);
  for(var saison=0;saison<6;saison++) for(var spt=0;spt<38;spt++) for(var k=0;k<10;k++){
    var h=(k*2+spt)%20, g=(k*2+1+spt*3)%20; if(h===g) g=(g+1)%20;
    var d=new Date(start+(saison*300+spt*7)*86400000).toISOString().slice(0,10), fh=r()<0.5?Math.floor(r()*5):0, fg=r()<0.5?Math.floor(r()*5):0;
    var diff=st[h]-st[g]+0.3+(info?0.5*(fg-fh):0), u1=r(), pH=1/(1+Math.exp(-(diff*1.6))), y=u1<pH*0.75?0:(u1<pH*0.75+0.25?1:2);
    zeilen.push({ r:{ datum:d, heimKey:T[h], gastKey:T[g], heim:T[h], gast:T[g], id:'s'+(id++), rolle:(saison<4?'lernen':'pruefen'), zusatz:false }, x:{ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) }, y:y });
    var au={ status:'confirmed', elf_h:elf(kader[T[h]],fh), elf_a:elf(kader[T[g]],fg), fehlt_h:[], fehlt_a:[] }; spiele.push({ datum:d, hk:T[h], gk:T[g], aufst:au, verlauf:[Object.assign({}, au, { status:'predicted' })] });
  }
  spiele.push({ datum:'2030-01-01', hk:T[0], gk:T[1], aufst:{ status:'predicted', elf_h:elf(kader[T[0]],3), elf_a:elf(kader[T[1]],0), fehlt_h:null, fehlt_a:null } });
  return { zeilen:zeilen, spiele:spiele, T:T };
}
var opt={ maxRunden:60, geduld:6, lernrate:1, bremse:0.0001 };
var w1=welt(5,true), a1=BM.auswerten({ zeilen:w1.zeilen, basis:[], stichtag:'2100-01-01' }, bauM(w1.spiele,'2026-12-13'), null, '2026-12-13', opt);
u.pruef('Fehlende Stammspieler mit echter Wirkung: dq_bsd_stamm angenommen, Modell mit Werten je kommendem Spiel', a1.bericht.gewaehlt.indexOf('dq_bsd_stamm')>=0 && a1.aufgenommen.modelle.length===1 && a1.aufgenommen.modelle[0].spielWerte['2030-01-01|t0|t1'].dq_bsd_stamm<0);
var w0=welt(9,false), a0=BM.auswerten({ zeilen:w0.zeilen, basis:[], stichtag:'2100-01-01' }, bauM(w0.spiele,'2026-12-13'), null, '2026-12-13', opt);
u.pruef('Gegenprobe: ohne Wirkung -> nichts angenommen, kein Modell', a0.bericht.gewaehlt.length===0 && !(a0.aufgenommen.modelle||[]).length);
var wenig=bauM(w1.spiele.slice(0,500),'2026-12-13'), aw=BM.auswerten({ zeilen:w1.zeilen, basis:[], stichtag:'2100-01-01' }, wenig, null, '2026-12-13', opt);
u.pruef('Zu wenige gesammelte Spiele -> "sammle noch", nichts geprueft', /sammle noch/.test(aw.bericht.grund||'') && !aw.bericht.versuche.length);
var mod=a1.aufgenommen.modelle[0], x={ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) };
var pK=A.vorhersageErweitert({ modelle:[Object.assign({}, mod, { stand:'2029-12-30' })] }, x, 't0', 't1', '2030-01-01');
u.pruef('Pruefbefund 19.12.: angenommene Quelle ist Kandidat -> nicht in den Tipps, Grund genannt', mod.status==='kandidat' && pK && !pK.p && /Kandidat/.test(pK.nichtBenutzt));
var modB=Object.assign({}, mod, { stand:'2029-12-30', status:'bestaetigt' }), p=A.vorhersageErweitert({ modelle:[modB] }, x, 't0', 't1', '2030-01-01');
u.pruef('nach Bestaetigung: Tipp fuer das kommende Spiel nutzt die vorausgesagte Elf', p && p.p && /Bzzoiro/.test(p.quelle));
u.pruef('Gegenprobe: Spiel ohne vorausgesagte Elf -> Rueckfall (null)', A.vorhersageErweitert({ modelle:[modB] }, x, 't2', 't3', '2030-01-01')===null);
u.pruef('Text nennt Ergebnis und dass die Quelle Kandidat ist', /angenommen/.test(BM.text(a1.bericht)) && /Kandidat/.test(BM.text(a1.bericht)) && /unabhaengiger Bestaetigung/.test(BM.text(a1.bericht)));
process.exit(u.bilanz());
})();
