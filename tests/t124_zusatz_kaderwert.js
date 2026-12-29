/* Zusatzstufe, Bzz und Kaderwert (28.12.2026): fehlend ist nicht 0, feste Skala, sehr wenige Werte, Marktwert-Sammler, neuer Vergleich, eine einzige Auswertung der Prueflaender. */
var u=require('./umgebung.js'), fs=require('fs'), path=require('path'), M='../core/model/', ZU=require(M+'zusatz.js'), KW=require(M+'kaderwert.js'), H=require(M+'herausforderer.js'), MW=require('../core/data/bsd_marktwerte.js'), KB=require('../core/data/kaderwert_bauen.js'), KF=require(M+'forschung/kw_bestaetigung.js'), PB=require(M+'pruefbuch.js'), LA=require(M+'lagen.js'), PA=require(M+'prognose_archiv.js');
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function zug(R,p){ var q=R(); return q<p[0]?0:(q<p[0]+p[1]?1:2); }
function nah(a,b,t){ return a.every(function(x,i){ return Math.abs(x-b[i])<(t||1e-9); }); }
(async function(){
u.block('Zusatzstufe: fehlend ist nicht 0');
var S1=[{ name:'v', einheit:1, tau:0.02 }], p0=[0.18,0.24,0.58], m1={ spec:S1, gewichte:[0.1] };
u.pruef('ohne Wert: genau die Wahrscheinlichkeit des Grundverfahrens', JSON.stringify(ZU.vorhersagen(m1,p0,null))===JSON.stringify(p0) && JSON.stringify(ZU.vorhersagen(m1,p0,{ v:undefined }))===JSON.stringify(p0) && JSON.stringify(ZU.vorhersagen(m1,p0,{ v:null }))===JSON.stringify(p0));
var mF=ZU.trainieren([{ p:p0, v:null, y:0 },{ p:p0, v:{ v:0 }, y:0 },{ p:p0, v:{ v:3 }, y:0 },{ p:p0, v:{ v:NaN }, y:0 }], S1);
u.pruef('gemessene 0 zaehlt als Spiel mit Wert, null und NaN als fehlend (2 mit, 2 ohne)', mF.spieleMitWert===2 && mF.spieleOhneWert===2);
var R=rnd(5), wenig=[]; for(var i=0;i<18;i++) wenig.push({ p:p0, v:{ v:Math.round((R()-0.5)*8) }, y:zug(R,[0.4,0.27,0.33]) });
var ohne=[]; for(i=0;i<65000;i++) ohne.push({ p:p0, v:null, y:i%3 });
var mW=ZU.trainieren(wenig,S1), mG=ZU.trainieren(wenig.concat(ohne),S1);
u.pruef('65.000 Spiele ohne Wert aendern Gewicht und Skala nicht (Ursache des Absd-Fehlers)', Math.abs(mW.gewichte[0]-mG.gewichte[0])<1e-12);
var ex=ZU.vorhersagen(mG,p0,{ v:5 });
u.pruef('18 Spiele mit Werten: ein grosser Wert (5 Spieler) verschiebt hoechstens wenige Punkte ('+(ex[0]-p0[0]).toFixed(3)+')', Math.abs(ex[0]-p0[0])<0.05);
/* Gegenprobe: das alte Verfahren (0 statt fehlend, Streuung ueber alle Spiele) wird mit denselben Daten masslos */
var z0=wenig.map(function(f,j){ return { r:{ id:j }, y:f.y, x:{ lnH:Math.log(p0[0]), lnD:Math.log(p0[1]), lnA:Math.log(p0[2]), dq:f.v.v } }; }).concat(ohne.map(function(f,j){ return { r:{ id:100+j }, y:f.y, x:{ lnH:Math.log(p0[0]), lnD:Math.log(p0[1]), lnA:Math.log(p0[2]), dq:0 } }; }));
var sd=LA.standardisierung?LA.standardisierung(z0,['dq'],Object.assign({},LA.MERKMALE,{ dq:['dq'] })).streuung.dq:Math.sqrt(wenig.reduce(function(s,f){ return s+f.v.v*f.v.v; },0)/z0.length);
u.pruef('Gegenprobe: in der alten Rechnung waere der Wert 5 ein Ausreisser von mehr als 50 Streuungen ('+Math.round(5/sd)+')', 5/sd>50);
var viel=[], R2=rnd(9); for(i=0;i<20000;i++){ var v=Math.round((R2()-0.5)*10), wahr=ZU.vorhersagen({ spec:S1, gewichte:[0.06] },[0.42,0.27,0.31],{ v:v }); viel.push({ p:[0.42,0.27,0.31], v:{ v:v }, y:zug(R2,wahr) }); }
var mV=ZU.trainieren(viel,S1);
u.pruef('viele Spiele: der wahre Einfluss 0,06 wird gelernt ('+mV.gewichte[0].toFixed(3)+' +- '+mV.unsicherheit[0].toFixed(3)+')', Math.abs(mV.gewichte[0]-0.06)<4*mV.unsicherheit[0]+0.003);
var spiegel=ZU.trainieren(viel.map(function(f){ return { p:[f.p[2],f.p[1],f.p[0]], v:{ v:-f.v.v }, y:2-f.y }; }),S1);
u.pruef('Heim und Gast werden gleich behandelt (gespiegelte Spiele, gleiches Gewicht)', Math.abs(spiegel.gewichte[0]-mV.gewichte[0])<1e-9);

u.block('Kaderwert: Rechenweg');
var elfA=[1,2,3,4,5,6,7,8,9,10,11], kA={}, kB={}; for(i=1;i<=15;i++){ kA[i]=10e6; kB[100+i]=1e6; } var elfB=elfA.map(function(x){ return x+100; });
var mA=KW.mannschaft(kA,elfA), mB=KW.mannschaft(kB,elfB), s1=KW.spiel(mA,mB);
u.pruef('elf Spieler zu 10 Mio gegen elf zu 1 Mio: kw_best = ln(111/12), Startelf ohne Abweichung', Math.abs(s1.kw_best-Math.log(111/12))<0.006 && s1.kw_elf===0);
var kC=Object.assign({},kA); kC[1]=null; kC[2]=null; var kD=Object.assign({},kC); kD[3]=null;
u.pruef('zwei Spieler ohne Marktwert: Mittel der uebrigen; drei: kein Wert (nie 0)', Math.abs(KW.mannschaft(kC,elfA).elf-110e6)<1 && KW.mannschaft(kD,elfA)===null && KW.spiel(null,mB)===null);
u.pruef('fehlt ein Kaderwert, tippt Kw genau wie A', nah(KW.vorhersagen({ spec:KW.SPEC, gewichte:[0.2,0.2,-0.2,0.1] },p0,{ kw_best:1 }),p0) && !nah(KW.vorhersagen({ spec:KW.SPEC, gewichte:[0.2,0.2,-0.2,0.1] },p0,{ kw_best:1, kw_elf:0 }),p0,1e-3));
u.pruef('Vergleichsmodell ohne Marktwerte: gleiche Stufe, nur basis und heim', KW.SPEC_OHNE.map(function(q){ return q.name; }).join()==='basis,heim' && KW.SPEC.map(function(q){ return q.name; }).join()==='kw_best,kw_elf,basis,heim');

u.block('Marktwert-Sammler (Attrappe, kein Netz)');
var sp0={}, sp={ lesen:function(n){ return sp0[n]?JSON.parse(sp0[n]):null; }, schreiben:function(n,o){ sp0[n]=JSON.stringify(o); } }, anfr=[];
var hol=async function(p){ anfr.push(p); if(/team_id=10&/.test(p)) return { status:200, json:{ results:Object.keys(kA).map(function(k){ return { id:Number(k), market_value_eur:kA[k] }; }).concat([{ id:77, market_value_eur:null }]) } }; if(/team_id=11&/.test(p)) return { status:200, json:{ results:Object.keys(kB).map(function(k){ return { id:Number(k), market_value_eur:kB[k] }; }) } }; return { status:200, json:{ results:[] } }; };
u.pruef('nur Mannschaften mit kommenden Spielen', MW.mannschaften({ 10:'a', 11:'b', 12:'c' },['a','b']).join()==='10,11');
var b1=await MW.lauf({ hol:hol, speicher:sp, teams:['10','11','12'], jetzt:'2027-01-04T18:00:00.000Z', budget:50 });
u.pruef('erster Lauf: 2 Mannschaften geholt, fehlender Marktwert bleibt null, leere Antwort wird nicht gespeichert', b1.geholt===2 && b1.leer===1 && sp.lesen('marktwerte.json').teams['10'].kader['77']===null && !sp.lesen('marktwerte.json').teams['12']);
var n1=anfr.length, b2=await MW.lauf({ hol:hol, speicher:sp, teams:['10','11'], jetzt:'2027-01-06T18:00:00.000Z', budget:50 });
u.pruef('zwei Tage spaeter: keine neue Anfrage', b2.frisch===2 && anfr.length===n1);
var b3=await MW.lauf({ hol:hol, speicher:sp, teams:['10','11'], jetzt:'2027-01-11T17:00:00.000Z', budget:50 }), mo=sp.lesen('marktwerte_2027-01.json');
u.pruef('nach einer Woche neu, beide Wochenstaende bleiben mit Datum erhalten', b3.geholt===2 && Object.keys(mo['10']).join()==='2027-01-04,2027-01-11');
var b4=await MW.lauf({ hol:hol, speicher:sp, teams:['20','21','22'], jetzt:'2027-01-11T17:00:00.000Z', budget:1 }), b5=await MW.lauf({ hol:async function(){ return { status:429 }; }, speicher:sp, teams:['30'], jetzt:'2027-01-11T17:00:00.000Z', budget:9 });
u.pruef('Budget und Anfragegrenze beenden sauber, der alte Stand bleibt', /Budget/.test(b4.abbruch) && /429/.test(b5.abbruch) && Object.keys(sp.lesen('marktwerte.json').teams).length===2);
/* Erwartete Elf = Startelf des vorigen Ligaspiels (wie im Nachweis Versuch 17); die vorausgesagte Elf wird nicht mehr benutzt */
function vorher(n, eA, eB, geholt){ var l=[]; for(var i=0;i<n;i++){ var d='2027-01-0'+(i+1), le=i===n-1; l.push({ datum:d, hk:'a', gk:'x', anstoss:d+'T15:00:00Z', aufst:{ status:'confirmed', geholt:geholt||d+'T20:00:00Z', elf_h:le?eA:elfB, elf_a:elfB } }); l.push({ datum:d, hk:'y', gk:'b', anstoss:d+'T15:00:00Z', aufst:{ status:'confirmed', geholt:geholt||d+'T20:00:00Z', elf_h:elfA, elf_a:le?eB:elfA } }); } return l; }
function sK(st, n, eA, eB, geholt){ return vorher(n===undefined?5:n, eA||elfA, eB||elfB, geholt).reverse().concat([{ datum:'2027-01-16', hk:'a', gk:'b', anstoss:'2027-01-16T15:00:00Z', aufst:st?{ status:st, geholt:'2027-01-14T09:00:00Z', elf_h:elfB, elf_a:elfA }:null }]); }
var ids={ 10:'a', 11:'b' }, mk=sp.lesen('marktwerte.json'), kk=MW.kommendRechnen(sK('predicted'),ids,mk,'2027-01-12'), K1='2027-01-16|a|b';
u.pruef('kommendes Spiel bekommt Kaderwerte aus der Elf des vorigen Spiels, nicht aus der vorausgesagten (hier absichtlich vertauscht)', kk[K1] && Object.keys(kk).length===1 && Math.abs(kk[K1].kw_best-s1.kw_best)<1e-9 && Math.abs(kk[K1].kw_elf-s1.kw_elf)<1e-9);
u.pruef('auch ohne jede Vorhersage von Bzzoiro gibt es denselben Wert', JSON.stringify(MW.kommendRechnen(sK(null),ids,mk,'2027-01-12'))===JSON.stringify(kk));
u.pruef('Gegenprobe: Elf schon bestaetigt, nur 4 Vorspiele, Vorspiele erst nach dem Anstoss abgerufen, fehlender Kader -> kein Wert', [MW.kommendRechnen(sK('confirmed'),ids,mk,'2027-01-12'),MW.kommendRechnen(sK('predicted',4),ids,mk,'2027-01-12'),MW.kommendRechnen(sK('predicted',5,null,null,'2027-01-16T15:10:00Z'),ids,mk,'2027-01-12'),MW.kommendRechnen(sK('predicted'),{ 10:'a' },mk,'2027-01-12')].every(function(o){ return !Object.keys(o).length; }));

u.block('Archiv und neuer Vergleich');
var pr={ ab:'2027-01-14', spiele:[{ datum:'2027-01-16', liga:'t.1', schluessel:{ heim:'a', gast:'b' }, prognose:{ heimsieg:0.4, remis:0.3, auswaertssieg:0.3 }, tipp:'Heimsieg', x:{ dq_bsd_stamm:1, kw_best:0.5, kw_elf:0.1 }, bsdVorab:true, kwVorab:true, alternativen:{ A:p0, F:p0, Bzz:p0, Kw:p0, basis:'core' } }] }, ar={ eintraege:{} };
PA.aufnehmen(ar,Object.assign({},pr,{ ab:'2027-01-13' }),'m'); PA.aufnehmen(ar,pr,'m'); var e0=ar.eintraege['t.1|2027-01-16|a|b'];
u.pruef('Archiv: Kaderwert vorab mit abgelegt, unbekannter Ausfallwert bleibt unbekannt', e0.kwVorab===true && e0.letzter.kw.kw_best===0.5 && JSON.parse(JSON.stringify(e0.letzter.bsd)).dq_bsd_fehlt===undefined);
u.pruef('werteVon: nur echte Zahlen; ganz ohne Wert null', H.werteVon({ r:{ datum:'d', heimKey:'h', gastKey:'g' }, x:{} },{ 'd|h|g':{ dq_bsd_stamm:2 } },H.BSD).dq_bsd_fehlt===undefined && H.werteVon({ r:{ datum:'d', heimKey:'h', gastKey:'g' }, x:{} },null,H.BSD)===null);
var LF=require(M+'lernfreigabe.js'), V=JSON.parse(fs.readFileSync(path.join(__dirname,'..','core','model','versiegelt.json'),'utf8')), VA={ eintraege:{} };
function ein(d,i,alt){ VA.eintraege['t.1|'+d+'|h'+i+'|g'+i]={ liga:'t.1', datum:d, erstelltAm:'2026-12-21', p:p0, alternativen:alt, ergebnis:{ ausgang:'Heimsieg', verlust:1 } }; }
for(i=0;i<23;i++) ein('2026-12-27',i,{ A:p0, F:p0, Absd:p0, basis:'core' }); for(i=50;i<60;i++) ein('2027-01-03',i,{ A:p0, F:p0, Bzz:p0, Kw:p0, basis:'core' });
var alt={ schema:2, uebernommen:null, basisSeit:'', gruppen:[{ basis:'core', seit:'', verfahren:['A','Absd','F'], freieSpiele:23, blicke:[], pruefdaten:[] }], verlauf:[] }, buch=PB.leer(), st=H.vergleichen(VA,V,LF.archivIndex(VA),buch,alt,'2027-01-05');
u.pruef('neue Liste: alter Vergleich bleibt mit Grund stehen, neuer beginnt nur mit Spielen, die ALLE vier Verfahren getippt haben (10)', st.gruppen.length===2 && st.gruppen[0].ersetzt && st.gruppen[0].freieSpiele===23 && !st.gruppen[1].ersetzt && st.gruppen[1].freieSpiele===10 && st.gruppen[1].verfahren.join()==='A,Bzz,F,Kw' && buch.versuche.length===0);
u.pruef('naechster Tag: dieselbe Gruppe laeuft weiter, keine dritte', H.vergleichen(VA,V,LF.archivIndex(VA),buch,st,'2027-01-06').gruppen.length===2);
var altB=JSON.parse(JSON.stringify(alt)); altB.gruppen[0].blicke=[{ id:'A', blick:1 }];
u.pruef('hatte der alte Vergleich schon einen Blick, zaehlen nur Spiele ab heute (keine Doppelnutzung)', (function(){ var q=H.vergleichen(VA,V,LF.archivIndex(VA),PB.leer(),altB,'2027-01-05'); return q.basisSeit==='2027-01-05' && q.gruppen[1].freieSpiele===0; })());
u.pruef('Kaderwerte der Vergangenheit: nur vor dem Stichtag, anderes Ergebnis wird weggelassen', (function(){ var c=[['a','2025-01-01',2],['b','2025-01-02',1],['c','2026-09-01',2]].map(function(q){ return { id:q[0], datum:q[1], liga:'en.1', heim:'Arsenal FC', gast:'Chelsea FC', th:q[2], tg:0 }; }), t=['2025-01-01','2025-01-02','2026-09-01'].map(function(d){ return { comp:'GB1', date:d, home:'Arsenal FC', away:'Chelsea FC', th:2, tg:0, best:0.5, letzt:0.4 }; }), r=KB.bauen(c,t,'2026-08-01'); return Object.keys(r.werte).join()==='a' && r.anderesErgebnis===1 && r.werte.a.join()==='0.5,-0.1'; })());

u.block('Prueflaender: genau ein Blick');
var R3=rnd(3), tm=[]; for(i=0;i<40;i++) tm.push({ comp:'TR1', date:'2020-0'+(1+i%6)+'-1'+(i%9), home:'H'+i, away:'G'+i, homeId:i, awayId:i+100, th:Math.floor(R3()*3), tg:Math.floor(R3()*3), best:0.1*i, letzt:0.1*i });
function wirft(f, re){ try{ f(); return false; }catch(e){ return re.test(e.message); } }
var pb=PB.leer(); u.pruef('ohne Anmeldung gesperrt', wirft(function(){ KF.versuchDazu(pb,tm); },/SPERRE/));
var an=KF.anmelden(pb,tm,'2026-12-28'); u.pruef('Anmeldung steht als ein Test im Pruefbuch, mit Plan, Codestand und Huerde, ohne Ergebnis', pb.versuche.length===1 && pb.versuche[0].tests===1 && pb.versuche[0].ergebnis.status==='angemeldet' && pb.versuche[0].ergebnis.plan.codestand===KF.codestand() && !pb.versuche[0].ergebnis.haupt && an.fp.n===40);
u.pruef('andere Daten (ein Ergebnis geaendert) -> gesperrt', wirft(function(){ var t2=JSON.parse(JSON.stringify(tm)); t2[3].th+=5; t2[3].tg=0; t2[4].th=0; t2[4].tg=4; KF.versuchDazu(pb,t2); },/SPERRE/));
var vv=KF.versuchDazu(pb,tm); KF.eintragen(vv,{ haupt:{ spiele:40, vorsprung:0.004, standardfehler:0.0027, z:1.5 } },'2026-12-28');
u.pruef('z 1,5 unter der angemeldeten Huerde: nicht bestanden, nichts angenommen', vv.ergebnis.haupt.bestanden===false && vv.ergebnis.angenommen.length===0);
u.pruef('zweiter Blick gesperrt, auch mit anderen Daten', wirft(function(){ KF.versuchDazu(pb,tm); },/nur einen Blick/) && wirft(function(){ KF.anmelden(pb,tm.slice(0,30),'2026-12-29'); },/SPERRE/));
u.pruef('Prueflaender und Core-Laender ueberschneiden sich nicht', Object.keys(KF.PRUEF).every(function(k){ return !KF.KERN[k]; }));
process.exit(u.bilanz());
})().catch(function(e){ console.error(e); process.exit(1); });
