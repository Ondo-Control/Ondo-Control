/* Punkt 1 der Gesamtpruefung (15.12.2026): Das Mischgewicht und die Uneinigkeit werden NICHT an versiegelten Spielen gelernt.
   Spiele ab dem Stichtag dienen nur dem Messen einer festen Regel. */
var fs=require('fs'), u=require('./umgebung.js'), M=require('../core/model/markt_kombi.js');
var csv='id,kickoff_utc,league,country,home,away,result,void_reason,pin_open_home,pin_open_draw,pin_open_away,pin_close_home,pin_close_draw,pin_close_away,teams_reversed_after_logging\n'+
 '1,2026-09-01T18:00:00+00:00,Bundesliga,Germany,"Team A","Team B",1,,2.0,3.5,4.0,1.9,3.6,4.2,0\n'+
 '2,2026-07-01T18:00:00+00:00,Bundesliga,Germany,"Team C","Team D",1,,2.0,3.5,4.0,1.9,3.6,4.2,0\n';
var ta=M.csvLesen(csv), aufl=function(l,n){ return { schluessel:n.replace(/^Team /,'').toLowerCase()+'team' }; };
var zeilen=[{ liga:'de.1', datum:'2026-09-01', heimKey:'ateam', gastKey:'bteam', p:[0.4,0.3,0.3], y:0 }, { liga:'de.1', datum:'2026-07-01', heimKey:'cteam', gastKey:'dteam', p:[0.4,0.3,0.3], y:0 }];
u.block('Zuordnung nach Stichtag');
var ab=M.zuordnen(zeilen, ta, aufl, '2026-08-01'), vor=M.zuordnen(zeilen, ta, aufl, '2026-08-01', 'vor');
u.pruef('Standard (versiegelt): nur das Spiel ab dem Stichtag', ab.paare.length===1 && ab.paare[0].r.datum==='2026-09-01');
u.pruef('Modus vor (frei): nur das Spiel vor dem Stichtag', vor.paare.length===1 && vor.paare[0].r.datum==='2026-07-01');
u.pruef('Gegenprobe: das versiegelte Spiel taucht im freien Satz NICHT auf', !vor.paare.some(function(x){ return x.r.datum>='2026-08-01'; }));
u.block('Der Lauf lernt nur am freien Satz');
var src=fs.readFileSync(__dirname+'/../core/model/markt_kombi.js','utf8');
u.pruef('GL.lernen bekommt nur die freien Paare', /GL\.lernen\(paareFrei\)/.test(src) && !/GL\.lernen\(zo\.paare/.test(src));
u.pruef('Uneinigkeit wird nur an den freien Paaren gesucht', /UN\.analysieren\(paareFrei\)/.test(src) && !/UN\.analysieren\(zo\.paare/.test(src));
process.exit(u.bilanz()?1:0);
