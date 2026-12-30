/* Auftrag Ondo 29.12.2026: Jedes Spiel zaehlt einmal; Kaderwerte kommender Spiele genau wie im bestaetigten Nachweis (tm_kaderwert.py); Kw und Kw2 getrennt. */
var u=require('./umgebung.js'), fs=require('fs'), os=require('os'), path=require('path'), cp=require('child_process'), zlib=require('zlib');
var S=require('../core/data/bsd_speicher.js'), MW=require('../core/data/bsd_marktwerte.js'), BM=require('../core/model/bsd_merkmale.js'), D=fs.mkdtempSync(path.join(os.tmpdir(),'kw-'));
function r(a,n){ var l=[]; for(var i=0;i<n;i++) l.push(a+i); return l; }
function tag(d,n){ var x=new Date(d+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
u.block('Jedes Spiel genau einmal');
function sp(bsd,d,h,g,st,x){ return Object.assign({ bsd:bsd, datum:d, hk:h, gk:g, aufst:{ status:st, geholt:d+'T0'+(st==='confirmed'?9:1)+':00:00Z', elf_h:r(1,11), elf_a:r(101,11), bank_h:[], bank_a:[] }, verlauf:[] },x||{}); }
var k1=sp(7,'2027-01-02','a','b','predicted',{ verlauf:[{ status:'predicted', geholt:'2027-01-01T01:00:00Z' }] }), f1=sp(7,'2027-01-02','a','b','confirmed');
var e1=S.einmalig([k1,f1]), e2=S.einmalig([f1,k1]);
u.pruef('vorlaeufiger und fertiger Eintrag werden ein Spiel; bestaetigte Elf gilt, beide Vorhersagen bleiben im Verlauf; Reihenfolge egal', e1.length===1 && e1.doppelt===1 && e1[0].aufst.status==='confirmed' && e1[0].verlauf.length===2 && JSON.stringify(e1[0])===JSON.stringify(e2[0]));
u.pruef('gleiche Paarung ohne gleiche Nummer: 1 Tag daneben = dasselbe Spiel; Rueckspiel und Spiel zwei Wochen spaeter bleiben eigene', S.einmalig([sp(1,'2027-01-02','a','b','confirmed'),sp(2,'2027-01-03','a','b','confirmed')]).length===1 && S.einmalig([sp(1,'2027-01-02','a','b','confirmed'),sp(2,'2027-01-03','b','a','confirmed'),sp(3,'2027-01-16','a','b','confirmed')]).length===3);
u.pruef('Eingabe bleibt unveraendert', k1.verlauf.length===1 && f1.verlauf.length===0);
fs.writeFileSync(path.join(D,'spiele_2027-01.json'),JSON.stringify({ k_x:k1, f:f1 })); fs.writeFileSync(path.join(D,'marktwerte.json'),'{}');
u.pruef('Lesen des Zwischenspeichers: nur Spieldateien, zusammengefuehrt', S.lesen(D).length===1 && S.lesen(D).doppelt===1);
var vier=r(0,4).map(function(i){ return sp(20+i,'2027-01-0'+(i+1),'a','x'+i,'confirmed'); }), dop=vier.concat(vier.map(function(s){ return Object.assign({},s,{ aufst:Object.assign({},s.aufst) }); })), kom=sp(99,'2027-01-20','a','b','predicted',{ anstoss:'2027-01-20T15:00:00Z' }), bEl=r(0,5).map(function(i){ return sp(50+i,'2027-01-0'+(i+1),'y'+i,'b','confirmed'); });
u.pruef('Gegenprobe Stammspieler: 4 doppelt gespeicherte Vorspiele reichen roh fuer einen Wert (8), zusammengefuehrt nicht (4 < 5)', Object.keys(BM.bauen(dop.concat(bEl,[kom]),'2027-01-15').kommend).length===1 && Object.keys(BM.bauen(S.einmalig(dop.concat(bEl,[kom])),'2027-01-15').kommend).length===0);

u.block('Kaderwert: gleiche Zahlen wie tm_kaderwert.py');
/* Kunstliga: 8 Mannschaften, Wechsel der Startelf, Bank, ein Spieler nur auf der Bank vor 80 und einer vor 100 Tagen, Marktwerte mit Spruengen am Spieltag */
var sd=3, R=function(){ sd=(sd*1664525+1013904223)%4294967296; return sd/4294967296; }, G=[], LU=[], V=[], T=r(1,8), gid=0;
for(var rd=0;rd<36;rd++) for(var m=0;m<4;m++){ var h=T[(m+rd)%8], a=T[(m+rd+1+(rd%3)*2)%8]; if(h===a) a=T[(m+rd+4)%8]; var d=tag('2025-08-02',rd*9); if(G.some(function(g){ return g[1]===d && [g[3],g[4]].some(function(x){ return x===h||x===a; }); })) continue; gid++; G.push([gid,d,'L1',h,a,1+Math.floor(R()*3),Math.floor(R()*3)]);
  [h,a].forEach(function(c){ var alle=r(c*100,24).map(function(p){ return [R(),p]; }).sort(function(x,y){ return x[0]-y[0]; }).map(function(x){ return x[1]; }), n=rd===2&&m===0?10:11; alle.slice(0,18).forEach(function(p,i){ LU.push([gid,c,p,i<n?'starting_lineup':'substitutes']); }); }); }
T.forEach(function(c){ r(c*100,24).forEach(function(p){ if(R()<0.04) return; for(var q=0;q<4;q++) V.push([p,q===2?G[Math.floor(R()*G.length)][1]:tag('2025-06-01',Math.floor(R()*240)),Math.round(1e5+R()*4e7)]); }); });
function gz(n,k,z){ fs.writeFileSync(path.join(D,n),zlib.gzipSync([k].concat(z.map(function(x){ return x.join(','); })).join('\n')+'\n')); }
gz('games.csv.gz','game_id,date,competition_id,home_club_id,away_club_id,home_club_goals,away_club_goals,home_club_name,away_club_name',G.map(function(g){ return g.concat(['Verein '+g[3],'Verein '+g[4]]); })); gz('game_lineups.csv.gz','game_id,club_id,player_id,type',LU); gz('player_valuations.csv.gz','player_id,date,market_value_in_eur',V); gz('clubs.csv.gz','club_id,name',T.map(function(t){ return [t,'Verein '+t]; }));
var py=cp.spawnSync('python3',['-I',path.join(__dirname,'../core/data/tm_kaderwert.py'),D,path.join(D,'aus.json'),'L1'],{ encoding:'utf8' }); if(py.status) console.log(py.stderr);
var P=JSON.parse(fs.readFileSync(path.join(D,'aus.json'),'utf8')), wJe={}; V.slice().sort(function(x,y){ return x[1]<y[1]?-1:x[1]>y[1]?1:x[2]-y[2]; }).forEach(function(v){ (wJe[v[0]]=wJe[v[0]]||[]).push(v); });
var wert=function(p,d){ var o=null; (wJe[p]||[]).forEach(function(v){ if(v[1]<d) o=v[2]; }); return o; }, ele=function(g,c,t){ return LU.filter(function(x){ return x[0]===g && x[1]===c && x[3]===t; }).map(function(x){ return x[2]; }); };
var spiele=G.map(function(g){ return { datum:g[1], hk:String(g[3]), gk:String(g[4]), aufst:{ status:'confirmed', elf_h:ele(g[0],g[3],'starting_lineup'), bank_h:ele(g[0],g[3],'substitutes'), elf_a:ele(g[0],g[4],'starting_lineup'), bank_a:ele(g[0],g[4],'substitutes') } }; });
var ja=function(){ return true; }, js=MW.kommendRechnen(spiele,ja,wert,'2025-08-01',true), n=0, gleich=0, ohne=0; P.forEach(function(t){ var q=js[t.date+'|'+t.homeId+'|'+t.awayId]; if(t.best===undefined){ if(!q) ohne++; return; } n++; if(q && Math.abs(q.kw_best-t.best)<0.0051 && Math.abs(q.kw_elf-(t.letzt-t.best))<0.0101) gleich++; });
u.pruef('dieselben Eingaben: '+gleich+' von '+n+' Spielen gleich (bis auf Rundung), dieselben '+ohne+' Spiele ohne Vorgeschichte', n>50 && gleich===n && ohne===P.length-n && Object.keys(js).length===n);

u.block('Kaderwert: Regeln einzeln');
function l(d,elf,bank,liga){ return { datum:d, hk:'a', gk:'z', aufst:{ status:'confirmed', elf_h:elf, bank_h:bank||[], elf_a:r(900,11), bank_a:[] }, liga:liga||1 }; }
var W=function(p,d){ return p>=500 && p<600?90e6:1e6; }, vor=r(0,5).map(function(i){ return l(tag('2027-01-01',i*7),r(1,11)); }), ziel={ datum:'2027-02-06', hk:'a', gk:'z', aufst:{ status:'predicted', elf_h:r(500,11), elf_a:r(500,11) } };
function kv(liste){ return MW.kaderVor(MW.geschichte(liste,function(s){ return s.liga===1; }).a,'2027-02-06'); }
u.pruef('Spieltagskader: Bank vor genau 90 Tagen zaehlt, vor 91 Tagen nicht', kv(vor.concat([l(tag('2027-02-06',-90),r(1,11),[500])])).kader.indexOf('500')>=0 && kv(vor.concat([l(tag('2027-02-06',-91),r(1,11),[500])])).kader.indexOf('500')<0);
u.pruef('vorige Startelf zaehlt immer, auch wenn das Spiel laenger als 90 Tage her ist', (function(){ var q=MW.kaderVor(MW.geschichte(vor,function(){ return true; }).a,'2027-08-01'); return q.letzte.length===11 && q.kader.length===11; })());
u.pruef('nur erste Liga: ein Spiel zweiter Liga zaehlt nicht als Vorspiel; Spiel am selben Tag auch nicht', kv(vor.slice(0,4).concat([l('2027-02-01',r(1,11),[],2)]))===null && kv(vor.slice(0,4).concat([l('2027-02-06',r(1,11))]))===null && kv(vor)!==null);
u.pruef('Elf des vorigen Spiels, nicht die vorausgesagte und nicht die aelteste', kv(vor.concat([l('2027-02-01',r(21,11))])).letzte.join()===r(21,11).join());
var beide=vor.map(function(s){ return s; }), ko=MW.kommendRechnen(beide.concat([ziel]),function(s){ return s.liga!==2; },function(p){ return p>=900?2e6:1e6; },'2027-02-01'), K='2027-02-06|a|z';
u.pruef('kommendes Spiel: kw_best = ln((11+1)/(22+1)), Startelf ohne Abweichung', Math.abs(ko[K].kw_best-Math.log(12/23))<0.0051 && ko[K].kw_elf===0);
u.pruef('fehlt ein Marktwert in der vorigen Startelf: kein Kaderwert (keine erfundene 0); fehlt er nur bei einem Bankspieler: Wert bleibt', !MW.kommendRechnen(beide.concat([ziel]),ja,function(p){ return p===3?null:1e6; },'2027-02-01')[K] && !!MW.kommendRechnen(beide.concat([l('2027-02-01',r(1,11),[77]),ziel]),ja,function(p){ return p===77?null:1e6; },'2027-02-01')[K]);
var tw=MW.werteTabelle({ teams:{ 1:{ geholt:'2027-01-04T18:00:00Z', kader:{ 5:1e6 } }, 2:{ geholt:'2027-01-11T18:00:00Z', kader:{ 5:3e6, 6:null } } } });
u.pruef('Marktwert: neuester Stand ueber alle Kader (Vereinswechsel), nur streng vor dem Spieltag, unbekannt bleibt unbekannt', tw(5,'2027-01-12')===3e6 && tw(5,'2027-01-11')===null && tw(6,'2027-01-12')===null);
u.pruef('Ligakennung: .1 ist erste Liga, unbekannt und .2 nicht', (function(){ var e=MW.ersteLiga({ 'd|a|b':'de.1', 'd|c|d':'de.2' }); return e({ datum:'d', hk:'a', gk:'b' }) && !e({ datum:'d', hk:'c', gk:'d' }) && !e({ datum:'d', hk:'x', gk:'y' }); })());
u.block('Kw und Kw2 getrennt');
var q=fs.readFileSync(path.join(__dirname,'../core/model/herausforderer.js'),'utf8'), H=require('../core/model/herausforderer.js');
u.pruef('gefuehrt wird Kw2, Kw nicht mehr; alte Kw-Werte im Archiv werden nicht gelesen', H.VERFAHREN.map(function(v){ return v.id; }).join()==='A,F,Bzz,Kw2' && !/Lb\.kw\)|a\.kwVorab/.test(q) && /Lb\.kw2\)/.test(q));
u.pruef('Codestand des Nachweises (Versuch 17) unveraendert', require('../core/model/forschung/kw_bestaetigung.js').codestand()==='a06a845ba660');
fs.rmSync(D,{ recursive:true, force:true });
process.exit(u.bilanz());
