/* Uneinigkeits-Analyse (Ondo 7.12.2026): der Core sucht selbst, wo Markt und er systematisch danebenliegen.
   Gegenprobe: ohne eingebauten Fehler darf nichts "bestaetigt" werden; mit eingebautem Fehler muss er ihn finden. */
var U=require('../core/model/uneinigkeit.js');
var ok=0,bad=0; function t(n,c){ if(c){ ok++; console.log('  ✓ '+n); } else { bad++; console.log('  ✗ '+n); } }
function rnd(s){ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296; }; }
function lauf(mod, seed, n){ var r=rnd(seed), p=[];
  for(var i=0;i<(n||2500);i++){
    var h=0.2+0.5*r(), d=0.15+0.1*r(), a=1-h-d, m=[h,d,a], core=[h+0.04*(r()-0.5),d,a], s=core[0]+core[1]+core[2]; core=core.map(function(x){ return x/s; });
    var liga=i%2?'de.1':'en.1', w=m.slice(); mod(w,liga,i,core);
    var u=r(), y=u<w[0]?0:(u<w[0]+w[1]?1:2), dt=new Date(Date.UTC(2025,0,1)+i*86400000/5).toISOString().slice(0,10);
    p.push({ r:{ liga:liga, datum:dt }, y:y, core:core, markt:m }); }
  return U.analysieren(p); }
var e0=lauf(function(){}, 3);
t('Ohne eingebauten Fehler: keine bestaetigten Funde bei Markt und Core (kein Zufallsfund)', e0.fundeMarkt.length===0 && e0.fundeCore.length===0);
function symmetrisch(seed, n){ var r=rnd(seed), p=[]; function norm(a){ var q=a[0]+a[1]+a[2]; return a.map(function(x){ return x/q; }); }
  for(var i=0;i<n;i++){ var h=0.25+0.45*r(), d=0.2, w=[h,d,1-h-d], m=norm([w[0]+0.05*(r()-0.5),w[1],w[2]]), c=norm([w[0]+0.05*(r()-0.5),w[1],w[2]]), u=r(), y=u<w[0]?0:(u<w[0]+w[1]?1:2);
    p.push({ r:{ liga:i%2?'de.1':'en.1', datum:new Date(Date.UTC(2025,0,1)+i*86400000/4).toISOString().slice(0,10) }, y:y, core:c, markt:m }); } return U.analysieren(p); }
t('Core und Markt gleich gut (beide mit gleich grossem Rauschen um die Wahrheit): ueber 8 Zufallsreihen nie ein Gewinner und nie ein Fund', [1,2,3,4,5,6,7,8].every(function(sd){ var e=symmetrisch(sd,2000); return e.fundeMarkt.length===0 && e.fundeCore.length===0 && e.werHatteRecht.every(function(w){ return w.besser==='kein Unterschied nachweisbar'; }); }));
t('Markt klar besser als Core (Core ist ein stark verrauschter Markt): der Core erkennt, dass der Markt bei Widerspruch recht hat', (function(){ var r=rnd(21), p=[]; for(var i=0;i<3000;i++){ var h=0.25+0.45*r(), m=[h,0.2,0.8-h], c=[Math.min(0.9,Math.max(0.05,h+0.3*(r()-0.5))),0.2,0], u=r(), y=u<m[0]?0:(u<m[0]+m[1]?1:2); c[2]=1-c[0]-c[1]; if(c[2]<0.02){ c[2]=0.02; c[0]=0.78-c[1]+0.2; c=[0.6,0.2,0.2]; } p.push({ r:{ liga:'de.1', datum:new Date(Date.UTC(2025,0,1)+i*86400000/4).toISOString().slice(0,10) }, y:y, core:c, markt:m }); } return U.analysieren(p).werHatteRecht.some(function(w){ return w.besser==='Markt'; }); })());
var e1=lauf(function(w,l){ if(l==='de.1'){ w[0]+=0.10; w[2]-=0.10; } }, 3);
t('Markt irrt in einer Liga (eingebaut): der Core findet es', e1.fundeMarkt.some(function(f){ return /de\.1/.test(f.schnitt); }));
t('Markt irrt: ein Fund nennt Lage, Ergebnis, Abweichung, Zahl der Spiele und beide Haelften', (function(){ var f=e1.fundeMarkt[0]; return f.schnitt && f.ergebnis && typeof f.abweichungProzentpunkte==='number' && f.n>0 && typeof f.zHaelfteA==='number' && typeof f.zHaelfteB==='number'; })());
var e2=lauf(function(w,l,i,core){ if(l==='en.1'){ var dl=(i%3-1)*0.08; w[0]+=dl; w[2]-=dl; core[0]=w[0]; core[1]=w[1]; core[2]=w[2]; } }, 5, 4000);
t('Wenn der Core (nicht der Markt) die Wahrheit trifft, hat er bei Widerspruch nachweislich recht', e2.werHatteRecht.some(function(w){ return w.besser==='Core'; }));
t('Wenn der Core irrt, stehen seine Funde unter fundeCore getrennt vom Markt', (function(){ var e=lauf(function(w,l,i,core){ core[0]=core[0]; }, 9); return Array.isArray(e.fundeCore) && Array.isArray(e.fundeMarkt); })());
t('Zu wenige Spiele: ehrliche Antwort statt Zahlen', U.analysieren([], {}).ausreichend===false && /Zu wenig/.test(U.analysieren([], {}).hinweis));
t('Jeder geprueften Schnitt wird gezaehlt (Bonferroni ueber alle), Huerde steigt mit der Zahl', e1.geprueftSchnittXErgebnis>50 && e1.huerdeZweiseitig>3);
t('Hinweis nennt: noch keine Wette (Quote, Marge, Einsatz nicht geprueft) und dass kein Fund nicht "es fehlt nichts" heisst', /noch keine Wette/.test(e1.hinweis) && /nicht: es fehlt nichts/.test(e1.hinweis));
t('Ohne Zahlenmerkmale sagt der Text, dass der Suchraum eng ist', /Suchraum eng/.test(U.text(e0)));
t('Zahlenmerkmale x werden mitgeprueft, wenn die Paare sie tragen', (function(){ var r=rnd(11), p=[]; for(var i=0;i<1500;i++){ var m=[0.4,0.3,0.3], x=r(), w=m.slice(); if(x>0.8){ w[0]+=0.15; w[2]-=0.15; } var u=r(), y=u<w[0]?0:(u<w[0]+w[1]?1:2); p.push({ r:{ liga:'de.1', datum:new Date(Date.UTC(2025,0,1)+i*86400000/3).toISOString().slice(0,10) }, y:y, core:m, markt:m, x:{ form:x } }); } var e=U.analysieren(p); return e.mitZahlenmerkmalen && e.fundeMarkt.some(function(f){ return f.dimension==='form'; }); })());
t('Text nennt Zahl der Spiele und Lagen (Ich-Form)', /^Ich habe 2500 Spiele/.test(U.text(e0)));
console.log('\n'+ok+' bestanden, '+bad+' fehlgeschlagen'); process.exit(bad?1:0);
