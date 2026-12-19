/* Aufgenommene Merkmale fliessen in Prognosen kommender Spiele (aufnahme.js vorhersageErweitert): nur mit allen Merkmalen beider Mannschaften, nur mit frischem Datenstand. */
var u=require('./umgebung.js'), A=require('../core/model/aufnahme.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function liga(seed, info){
  var r=rnd(seed), T=[], i, st=[]; for(i=0;i<20;i++){ T.push('Team'+String.fromCharCode(65+i)+'x'); st.push(r()*2-1); }
  var kopf='Date,HomeTeam,AwayTeam,FTHG,FTAG,HS,AS', zeilen=[], core=[], id=0, tag=Date.UTC(2018,7,1);
  for(var saison=0;saison<6;saison++) for(var spt=0;spt<38;spt++){ for(var k=0;k<10;k++){
    var h=(k*2+spt)%20, g=(k*2+1+spt*3)%20; if(h===g) g=(g+1)%20;
    var d=new Date(tag+ (saison*300+spt*7)*86400000).toISOString().slice(0,10), diff=st[h]-st[g]+0.3, u1=r(), pH=1/(1+Math.exp(-(diff*1.6))), y=u1<pH*0.75?0:(u1<pH*0.75+0.25?1:2);
    var schuss1=info?Math.round(11+1.2*st[h]+6*r()):Math.round(11+6*r()), schuss2=info?Math.round(11+1.2*st[g]+6*r()):Math.round(11+6*r());
    var ds=d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
    zeilen.push([ds,T[h],T[g],y===0?1:0,y===2?1:0,schuss1,schuss2].join(','));
    core.push({ r:{ datum:d, heimKey:T[h].toLowerCase(), gastKey:T[g].toLowerCase(), id:'s'+(id++), rolle:(saison<4?'lernen':'pruefen') }, x:{ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) }, y:y });
  } }
  return { csv:kopf+'\n'+zeilen.join('\n'), core:core };
}
var sk=function(n){ return [String(n||'').toLowerCase()]; };
var opt={ maxRunden:60, geduld:6, lernrate:1, bremse:0.0001 };
u.block('Modell wird beim Aufnehmen mittrainiert');
var L=liga(5,true), r=A.datei(L.csv, L.core, sk, [], function(){ return 2.5; }, '2100-01-01', opt);
u.pruef('Aufnahme liefert Modell mit den aufgenommenen Namen und Gewichten', r.ok && r.modell && r.gewaehlt.every(function(n){ return r.modell.namen.indexOf(n)>=0; }) && r.modell.gewichte.length===3 && r.modell.trainingsspiele>300);
var R=liga(9,false), rr=A.datei(R.csv, R.core, sk, [], function(){ return 2.5; }, '2100-01-01', opt);
u.pruef('Gegenprobe Rauschen: kein Modell', rr.ok && rr.modell===null);
u.block('Prognose kommender Spiele');
var n=r.gewaehlt[0], ts={}; ts[n]={ teama:1.5, teamb:-1.5 };
var auf={ modelle:[{ status:'bestaetigt', quelle:'Q', datei:'d.csv', stand:'2026-12-01', merkmale:[n], teamStand:ts, modell:r.modell }] };   /* bestaetigt (bestaetigung.js); Kandidaten pruefen t114 */
var x={ lnH:Math.log(0.45), lnD:Math.log(0.25), lnA:Math.log(0.30) }, L2=L.core[0].x; x=Object.assign({}, L2);
var e=A.vorhersageErweitert(auf, x, 'teama', 'teamb', '2026-12-10');
u.pruef('Frischer Stand, beide Mannschaften da: Wahrscheinlichkeiten, Summe 1, Quelle genannt', e && Math.abs(e.p[0]+e.p[1]+e.p[2]-1)<1e-9 && /Aufgenommene Daten/.test(e.quelle));
var e2=A.vorhersageErweitert(auf, x, 'teamb', 'teama', '2026-12-10');
u.pruef('Seiten getauscht: Heim-Gast-Unterschied zaehlt (andere Zahl)', e2 && Math.abs(e.p[0]-e2.p[0])>1e-6);
u.pruef('Gegenprobe: Datenstand 40 Tage alt -> null (nicht benutzt)', A.vorhersageErweitert(auf, x, 'teama', 'teamb', '2027-01-10')===null);
u.pruef('Gegenprobe: Stand in der Zukunft des Spiels -> null', A.vorhersageErweitert(auf, x, 'teama', 'teamb', '2026-11-20')===null);
u.pruef('Gegenprobe: unbekannte Mannschaft -> null', A.vorhersageErweitert(auf, x, 'teama', 'fremd', '2026-12-10')===null);
u.pruef('Gegenprobe: keine Datei / leer -> null, kein Absturz', A.vorhersageErweitert(null, x, 'a','b','2026-12-10')===null && A.vorhersageErweitert({}, x, 'a','b','2026-12-10')===null);
process.exit(u.bilanz()?1:0);
