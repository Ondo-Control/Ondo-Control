/* ONDO CORE - Zeitrechnung (Ondo 4.12.2026, "Ja" 20:01): Datum, Wochentag, Tage/Wochen/Monate/Jahre/Stunden/Minuten dazu oder weg, Tage bis/seit.
   Der Core RECHNET SELBST (gregorianischer Kalender, Uhr des Geraets), ohne KI. Zwei Wege zur Frage:
   1) eigene Regeln (verstehen): "heute + 1000 Tage + 6 Stunden", "in 3 Wochen", "vor 2 Monaten", "wie viele Tage bis 24.12.2026", DE/EN/FR. Unklar -> null.
   2) KI als Uebersetzer (weg): Die KI bringt die Frage NUR in die feste Sprache des Core (unten), rechnet nichts. Zwei Uebersetzer muessen die Frage
      gleich verstehen (sonst keine Antwort), jede Zahl und jedes Datum der Uebersetzung muss in der Frage stehen (sonst verworfen).
   Feste Sprache des Core (eine Anfrage):
     { start: "heute" | "jetzt" | { datum:"JJJJ-MM-TT", zeit:"HH:MM" (optional) },
       aenderung: [ { einheit:"tage|wochen|monate|jahre|stunden|minuten", anzahl:<ganze Zahl, negativ = zurueck> } ],
       frage: "datum" | "tage_bis",  ziel: { datum:"JJJJ-MM-TT" } (nur bei tage_bis),  sprache: "de|en|fr" }
   Regeln: "heute" = heutiges Datum der Geraeteuhr um 0:00; "jetzt" = Datum und Uhrzeit der Geraeteuhr. Monate/Jahre kalendarisch (31.1. + 1 Monat = 28./29.2.,
   Monatsende wird gekuerzt). Stunden/Minuten als gleichmaessige Uhr, ohne Beruecksichtigung der Zeitumstellung. Gueltig 1583 bis 9999. */
(function(){
  var G=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./grundsaetze.js'):window.OndoGrundsaetze;
  var EINHEITEN={ tage:1, wochen:1, monate:1, jahre:1, stunden:1, minuten:1 }, FRAGEN={ datum:1, tage_bis:1 }, SPR={ de:1, en:1, fr:1 };
  var WT={ de:['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'], en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], fr:['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'] };
  var MN={ de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],
    en:['January','February','March','April','May','June','July','August','September','October','November','December'],
    fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'] };
  var EH={ de:{ tage:['Tag','Tage'], wochen:['Woche','Wochen'], monate:['Monat','Monate'], jahre:['Jahr','Jahre'], stunden:['Stunde','Stunden'], minuten:['Minute','Minuten'] },
    en:{ tage:['day','days'], wochen:['week','weeks'], monate:['month','months'], jahre:['year','years'], stunden:['hour','hours'], minuten:['minute','minutes'] },
    fr:{ tage:['jour','jours'], wochen:['semaine','semaines'], monate:['mois','mois'], jahre:['an','ans'], stunden:['heure','heures'], minuten:['minute','minutes'] } };
  var T={ de:{ heute:'heute', jetzt:'jetzt', verst:'Verstanden als: ', ab:'Ab jetzt', gerechnet:'gerechnet', uhr:' Uhr', basis:'selbst gerechnet mit meiner Zeitrechnung, ohne KI', uhrBasis:'heute = ', uhrQ:' nach der Uhr deines Geräts', ohneZU:'ohne Zeitumstellung gerechnet', bis:'Bis zum ', sind:' sind es ', von:'Von ', zurueck:' zurück', der:'Der ', liegt:' liegt ', gleich:' ist der Ausgangstag selbst', bis2:' bis ' },
    en:{ heute:'today', jetzt:'now', verst:'Understood as: ', ab:'Counted from now', gerechnet:'', uhr:'', basis:'calculated by myself with my own time calculation, without AI', uhrBasis:'today = ', uhrQ:' according to your device clock', ohneZU:'calculated without daylight saving changes', bis:'Until ', sind:' it is ', von:'From ', zurueck:' ago', der:'', liegt:' is ', gleich:' is the starting day itself', bis2:' to ' },
    fr:{ heute:'aujourd\'hui', jetzt:'maintenant', verst:'Compris comme : ', ab:'À partir de maintenant', gerechnet:'', uhr:'', basis:'calculé par moi-même avec mon propre calcul du temps, sans IA', uhrBasis:'aujourd\'hui = ', uhrQ:' selon l\'horloge de ton appareil', ohneZU:'calculé sans changement d\'heure', bis:'Jusqu\'au ', sind:' il y a ', von:'De ', zurueck:'', der:'Le ', liegt:' est ', gleich:' est le jour de départ lui-même', bis2:' jusqu\'au ' } };

  function schalt(y){ return (y%4===0&&y%100!==0)||y%400===0; }
  function tageIm(y,m){ return m===2&&schalt(y)?29:[31,28,31,30,31,30,31,31,30,31,30,31][m-1]; }
  function existiert(y,m,d){ return m>=1&&m<=12&&d>=1&&d<=tageIm(y,m); }
  function zerlege(t){ var d=new Date(t); return { y:d.getUTCFullYear(), m:d.getUTCMonth()+1, d:d.getUTCDate(), h:d.getUTCHours(), mi:d.getUTCMinutes() }; }
  function baue(c){ return Date.UTC(c.y,c.m-1,c.d,c.h,c.mi); }
  function p2(n){ return (n<10?'0':'')+n; }
  function iso(c){ return c.y+'-'+p2(c.m)+'-'+p2(c.d); }
  function anwenden(t,e){
    var n=e.anzahl;
    if(e.einheit==='tage') return t+n*864e5;
    if(e.einheit==='wochen') return t+n*7*864e5;
    if(e.einheit==='stunden') return t+n*36e5;
    if(e.einheit==='minuten') return t+n*6e4;
    var c=zerlege(t), tot=c.y*12+(c.m-1)+(e.einheit==='jahre'?n*12:n), y=Math.floor(tot/12), m=tot-y*12+1;
    c.y=y; c.m=m; c.d=Math.min(c.d,tageIm(y,m)); return baue(c);
  }
  function lokal(j){ return { y:j.getFullYear(), m:j.getMonth()+1, d:j.getDate(), h:j.getHours(), mi:j.getMinutes() }; }
  function isoParse(s){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s)); if(!m) return null; var y=+m[1], mo=+m[2], d=+m[3]; return (y>=1583&&y<=9999&&existiert(y,mo,d))?{ y:y, m:mo, d:d }:null; }
  function startMoment(st,jetzt){
    var J=lokal(jetzt);
    if(st==='heute') return baue({ y:J.y, m:J.m, d:J.d, h:0, mi:0 });
    if(st==='jetzt') return baue(J);
    if(st&&typeof st==='object'){ var p=isoParse(st.datum); if(!p) return null; var h=0, mi=0;
      if(st.zeit!=null){ var z=/^(\d{1,2}):(\d{2})$/.exec(String(st.zeit)); if(!z||+z[1]>23||+z[2]>59) return null; h=+z[1]; mi=+z[2]; }
      return baue({ y:p.y, m:p.m, d:p.d, h:h, mi:mi }); }
    return null;
  }
  function hatZeitEinheit(a){ return a.aenderung.some(function(e){ return e.einheit==='stunden'||e.einheit==='minuten'; }); }
  function fmtDatum(sp,c){
    var w=WT[sp][new Date(Date.UTC(c.y,c.m-1,c.d)).getUTCDay()];
    if(sp==='de') return w+', '+c.d+'. '+MN.de[c.m-1]+' '+c.y;
    if(sp==='en') return w+', '+c.d+' '+MN.en[c.m-1]+' '+c.y;
    return w+' '+(c.d===1?'1er':c.d)+' '+MN.fr[c.m-1]+' '+c.y;
  }
  function kurz(c){ return c.d+'.'+c.m+'.'+c.y; }
  function fmtZeit(sp,c){ return p2(c.h)+':'+p2(c.mi)+T[sp].uhr; }
  function einheitText(sp,e){ return EH[sp][e.einheit][Math.abs(e.anzahl)===1?0:1]; }
  /* Ausdruck in Worten des Nutzers, zum Zeigen "Verstanden als" */
  function beschreibe(a, sp){
    sp=sp||a.sprache||'de';
    var s=(a.start==='heute'||a.start==='jetzt')?T[sp][a.start]:(a.start&&a.start.datum?kurz(isoParse(a.start.datum))+(a.start.zeit?' '+a.start.zeit:''):'?');
    a.aenderung.forEach(function(e){ s+=' '+(e.anzahl<0?'-':'+')+' '+Math.abs(e.anzahl)+' '+einheitText(sp,e); });
    if(a.frage==='tage_bis'&&a.ziel) s+=' -> '+(sp==='de'?'Tage bis ':sp==='en'?'days until ':'jours jusqu\'au ')+kurz(isoParse(a.ziel.datum));
    return s;
  }
  /* Rechnung. Rueckgabe { ok, text, wert, fehler } */
  function rechne(a, jetzt){
    jetzt=jetzt||new Date(); var sp=SPR[a&&a.sprache]?a.sprache:'de', L=T[sp];
    var t0=startMoment(a.start,jetzt); if(t0==null) return { ok:false, fehler:'Start unklar' };
    var t=t0, i; for(i=0;i<a.aenderung.length;i++) t=anwenden(t,a.aenderung[i]);
    var c=zerlege(t); if(!(c.y>=1583&&c.y<=9999)) return { ok:false, fehler:'ausserhalb des gregorianischen Kalenders (1583 bis 9999)' };
    var J=lokal(jetzt), heuteTxt=kurz(J), mitZeit=a.start==='jetzt'||!!(a.start&&a.start.zeit)||hatZeitEinheit(a);
    var basis=[L.basis]; if(a.start==='heute'||a.start==='jetzt') basis.push(L.uhrBasis+heuteTxt+L.uhrQ); if(mitZeit) basis.push(L.ohneZU);
    var text, wert;
    if(a.frage==='tage_bis'){
      var z=isoParse(a.ziel&&a.ziel.datum); if(!z) return { ok:false, fehler:'Zieldatum unklar' };
      var d0=Date.UTC(c.y,c.m-1,c.d), diff=Math.round((Date.UTC(z.y,z.m-1,z.d)-d0)/864e5), n=Math.abs(diff);
      var vonTxt=(a.start==='heute'&&!a.aenderung.length)?(sp==='de'?'heute':sp==='en'?'today':'aujourd\'hui')+' ('+kurz(c)+')':kurz(c);
      var tw=EH[sp].tage[n===1?0:1];
      if(diff===0) text=(sp==='fr'?L.der:L.der)+kurz(z)+L.gleich+' ('+vonTxt+').';
      else if(diff>0) text=sp==='de'?L.bis+kurz(z)+L.sind+n+' '+tw+' (von '+vonTxt+' aus gerechnet).':sp==='en'?'From '+vonTxt+' until '+kurz(z)+' it is '+n+' '+tw+'.':'De '+vonTxt+' jusqu\'au '+kurz(z)+', il y a '+n+' '+tw+'.';
      else text=sp==='de'?'Der '+kurz(z)+' liegt '+n+' '+tw+' zurück (von '+vonTxt+' aus gerechnet).':sp==='en'?kurz(z)+' was '+n+' '+tw+' before '+vonTxt+'.':'Le '+kurz(z)+' était il y a '+n+' '+tw+' avant '+vonTxt+'.';
      wert={ tage:diff, von:iso(c), bis:iso(z) };
    }else{
      var tz=mitZeit?(sp==='fr'?' à ':', ')+fmtZeit(sp,c):'';
      text=beschreibe(a,sp)+' = '+fmtDatum(sp,c)+tz+'.';
      wert={ datum:iso(c), zeit:mitZeit?p2(c.h)+':'+p2(c.mi):null, wochentag:new Date(Date.UTC(c.y,c.m-1,c.d)).getUTCDay() };
      if(a.start==='heute'&&hatZeitEinheit(a)){
        var t2=startMoment('jetzt',jetzt); for(i=0;i<a.aenderung.length;i++) t2=anwenden(t2,a.aenderung[i]);
        var c2=zerlege(t2); text+=' '+L.ab+' ('+p2(J.h)+':'+p2(J.mi)+L.uhr+')'+(sp==='de'?' gerechnet: ':sp==='en'?': ':' : ')+fmtDatum(sp,c2)+(sp==='fr'?' à ':', ')+fmtZeit(sp,c2)+'.';
        wert.abJetzt={ datum:iso(c2), zeit:p2(c2.h)+':'+p2(c2.mi) };
      }
    }
    return { ok:true, text:text, basis:'['+basis.join(' | ')+']', wert:wert };
  }

  /* ---------- Eigene Regeln: Frage verstehen (ohne KI) ---------- */
  function norm(s){ return String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/é|è|ê|ë/g,'e').replace(/à|â/g,'a').replace(/ç/g,'c').replace(/û|ù/g,'u').replace(/ô/g,'o').replace(/î|ï/g,'i').replace(/['’`]/g,''); }
  var ZW={ ein:1, eine:1, einen:1, einem:1, einer:1, zwei:2, drei:3, vier:4, fuenf:5, sechs:6, sieben:7, acht:8, neun:9, zehn:10, elf:11, zwoelf:12,
    one:1, two:2, three:3, four:4, five:5, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12,
    un:1, une:1, deux:2, trois:3, quatre:4, cinq:5, sept:7, huit:8, neuf:9, dix:10, onze:11, douze:12 };
  var EREG='tagen|tage|tag|days|day|jours|jour|wochen|woche|weeks|week|semaines|semaine|monaten|monate|monat|months|month|mois|jahren|jahre|jahr|years|year|annees|annee|ans|an|stunden|stunde|std|hours|hour|heures|heure|minuten|minute|minutes|min';
  function einheitVon(w){ if(/^(tag|day|jour)/.test(w)) return 'tage'; if(/^(woche|week|semaine)/.test(w)) return 'wochen'; if(/^(monat|month|mois)/.test(w)) return 'monate'; if(/^(jahr|year|an$|ans$|annee)/.test(w)) return 'jahre';
    if(/^(stund|std|hour|heure)/.test(w)) return 'stunden'; if(/^(minut|min)/.test(w)) return 'minuten'; return null; }
  var FILLER=('ist sind wird werden der die das den dem welcher welches welche wochentag tag tage datum wann was wie es wir haben hat habe ich dann also am im von mir uns dir fuer nach vor in bis seit zum zur zu viele vielen wieviel noch ergibt macht gibt kommt fallen start gefragt frage '+
    'what which is are will be the day days date of on from at it we have does when how many until since left to ago start asked '+
    'quel quelle quels jour jours date sera sont est sommes nous le la les dans il y a de du au ce que cest quand combien jusquau jusqua depuis restent depart demande').split(' ');
  var FILLERSET={}; FILLER.forEach(function(w){ FILLERSET[w]=1; });
  var FRAGEWORT=/\b(welcher|welches|welche|was|wann|wochentag|datum|what|which|when|date|quel|quelle|quand|jour|day|wie|how|combien)\b/;
  function datenInText(t){
    var res=[], m, re=/\b(\d{4})-(\d{2})-(\d{2})\b/g;
    while((m=re.exec(t))){ var y=+m[1], mo=+m[2], d=+m[3]; if(y>=1583&&existiert(y,mo,d)) res.push({ y:y, m:mo, d:d, text:m[0] }); }
    if(G&&G.daten) G.daten(t).forEach(function(d){ if(d.y>=1583&&d.y<=9999&&existiert(d.y,d.m,d.d)) res.push({ y:d.y, m:d.m, d:d.d, text:d.text }); });
    return res;
  }
  function ohneDaten(t,ds){ ds.forEach(function(d){ t=t.split(d.text).join(' DATUM '); }); return t; }
  function sprachErkennung(low){ if(/\b(jours?|semaines?|mois|dans|quel|quelle|aujourdhui|heures?|apres|combien|demain|jusquau|depuis)\b/.test(low)) return 'fr'; if(/\b(days?|weeks?|today|what|ago|from|hours?|years?|months?|tomorrow|yesterday|until|since|many)\b/.test(low)) return 'en'; return 'de'; }
  /* Rueckgabe Anfrage oder null (dann KI-Uebersetzer oder anderer Weg) */
  function verstehen(text){
    var t0=String(text==null?'':text).trim().replace(/[?!\s]+$/,''); if(!t0||t0.length>200) return null;
    var ds=datenInText(t0), t=ohneDaten(t0,ds), low=norm(t).replace(/il y a/g,'vor ').replace(/\s+/g,' ');
    if(/\b\d{1,2}\.\d{1,2}\.\d{2,4}\b|\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.test(low)) return null; /* Datum-Form, aber kein gueltiges Datum: nicht still weglassen */
    var sp=sprachErkennung(low), wandel=[], ziel=null, start=null, frage='datum';
    var re=new RegExp('(?:(\\+|-|plus|minus|und|and|et|moins|in|vor|dans|apres|nach|ab|from|after|before|avant)\\s*)?(\\d+|'+Object.keys(ZW).join('|')+')\\s*('+EREG+')\\b(?:\\s*(ago|zurueck|her))?','g'), m;
    var rest=low;
    while((m=re.exec(low))){
      var z=/^\d+$/.test(m[2])?parseInt(m[2],10):ZW[m[2]], eh=einheitVon(m[3]); if(!eh||z>1e6) return null;
      var neg=/^(-|minus|moins|vor|before|avant)$/.test(m[1]||'')||/^(ago|zurueck|her)$/.test(m[4]||'');
      wandel.push({ einheit:eh, anzahl:neg?-z:z, impl:!!(m[1]&&/^(in|vor|dans|nach|apres|after|before|avant|from|ab)$/.test(m[1])) });
    }
    rest=rest.replace(re,' ');
    var rel=0, relm=/\b(uebermorgen|vorgestern|morgen|gestern|tomorrow|yesterday|demain|hier)\b/.exec(rest);
    if(relm&&!/heute morgen/.test(low)&&!wandel.length){ rel=({ uebermorgen:2, vorgestern:-2, morgen:1, gestern:-1, tomorrow:1, yesterday:-1, demain:1, hier:-1 })[relm[1]]; rest=rest.replace(relm[0],' '); wandel.push({ einheit:'tage', anzahl:rel }); }
    var sm=/\b(heute|today|aujourdhui|jetzt|now|maintenant)\b/.exec(rest);
    if(sm){ start=/jetzt|now|maintenant/.test(sm[1])?'jetzt':'heute'; rest=rest.replace(sm[0],' '); }
    if(ds.length&&/\b(bis|seit|until|since|jusquau|jusqua|depuis)\b/.test(rest)&&/\b(tage|tag|days|day|jours|jour)\b/.test(rest)){
      frage='tage_bis'; ziel={ datum:iso({ y:ds[0].y, m:ds[0].m, d:ds[0].d }) }; rest=rest.replace(/ datum /g,' '); if(!start) start='heute';
    }else if(ds.length){
      if(!start){ start={ datum:iso({ y:ds[0].y, m:ds[0].m, d:ds[0].d }) }; } else return null;
      rest=rest.replace(/ datum /g,' ');
    }
    var toks=rest.replace(/[^a-z]+/g,' ').trim(), i; toks=toks?toks.split(' '):[];
    for(i=0;i<toks.length;i++) if(!FILLERSET[toks[i]]) return null;
    if(frage==='tage_bis'){ if(wandel.length) return null; return { start:start, aenderung:[], frage:frage, ziel:ziel, sprache:sp }; }
    var hatFrage=FRAGEWORT.test(rest)||FRAGEWORT.test(low);
    if(!wandel.length&&!(hatFrage&&start)) return null;
    if(!start){ start=wandel.every(function(e){ return e.einheit==='stunden'||e.einheit==='minuten'; })?'jetzt':'heute'; }
    return { start:start, aenderung:wandel.map(function(e){ return { einheit:e.einheit, anzahl:e.anzahl }; }), frage:'datum', sprache:sp };
  }

  /* ---------- KI als Uebersetzer ---------- */
  function uebersetzungsAuftrag(frage){
    return 'Du bist der Uebersetzer des Core. Bringe die Frage des Nutzers in die feste Sprache des Core. Rechne NICHTS aus und beantworte die Frage NICHT. Antworte NUR mit JSON:\n'+
      '{"start":"heute" | "jetzt" | {"datum":"JJJJ-MM-TT","zeit":"HH:MM"},"aenderung":[{"einheit":"tage|wochen|monate|jahre|stunden|minuten","anzahl":<ganze Zahl, negativ = zurueck>}],"frage":"datum|tage_bis","ziel":{"datum":"JJJJ-MM-TT"},"sprache":"de|en|fr"}\n'+
      'Regeln: Zahlen und Einheiten genau so uebernehmen, wie sie in der Frage stehen (2 Wochen bleibt wochen 2, nicht tage 14). "heute" = das heutige Datum des Geraets, "jetzt" = jetzt, nur wenn die Frage es meint (zum Beispiel "in 3 Stunden"). Ein Datum in der Frage steht in "start" (Frage nach dem Tag, der Zeit danach) oder, bei "wie viele Tage bis/seit <Datum>", in "ziel" mit frage "tage_bis" (dann start "heute", aenderung leer). "ziel" nur bei tage_bis. "vor 3 Tagen" ist anzahl -3. "sprache" ist die Sprache der Frage.\n'+
      'Geht es nicht um Datum, Wochentag, Uhrzeit oder Zeitraeume, antworte {"frage":"keine"}. Ist ein Datum ohne Jahr oder nicht eindeutig genannt, antworte {"frage":"keine"}.\n'+
      'Frage: '+String(frage).slice(0,300);
  }
  function zahlenIn(t){
    var o={}, m, re=/\d+/g, low=norm(t);
    while((m=re.exec(t))) o[parseInt(m[0],10)]=1;
    Object.keys(ZW).forEach(function(w){ if(new RegExp('\\b'+w+'\\b').test(low)) o[ZW[w]]=1; });
    return o;
  }
  /* Antwort der KI pruefen: feste Form, Zahlen und Daten muessen in der Frage stehen. Sonst null. */
  function pruefenAnfrage(roh, frage){
    var m=/\{[\s\S]*\}/.exec(String(roh==null?'':roh)); if(!m) return null; var o; try{ o=JSON.parse(m[0]); }catch(e){ return null; }
    if(!o||typeof o!=='object'||!FRAGEN[o.frage]) return null;
    var ds=datenInText(String(frage)), isoD={}; ds.forEach(function(d){ isoD[iso(d)]=1; });
    var erlaubt=zahlenIn(ohneDaten(String(frage),ds)), start;
    if(o.start==='heute'||o.start==='jetzt') start=o.start;
    else if(o.start&&typeof o.start==='object'&&isoParse(o.start.datum)&&isoD[o.start.datum]){
      start={ datum:o.start.datum };
      if(o.start.zeit!=null){ var zm=/^(\d{1,2}):(\d{2})$/.exec(String(o.start.zeit)); if(!zm||+zm[1]>23||+zm[2]>59) return null;
        var hit=new RegExp('\\b0?'+(+zm[1])+'[:.]'+zm[2]+'\\b').test(String(frage)); if(!hit) return null; start.zeit=p2(+zm[1])+':'+zm[2]; }
    }else return null;
    var ae=Array.isArray(o.aenderung)?o.aenderung:[]; if(ae.length>6) return null;
    var liste=[], i;
    for(i=0;i<ae.length;i++){
      var e=ae[i]; if(!e||!EINHEITEN[e.einheit]||typeof e.anzahl!=='number'||Math.floor(e.anzahl)!==e.anzahl) return null;
      var n=Math.abs(e.anzahl); if(n>1e6||(e.einheit==='jahre'&&n>8000)||!erlaubt[n]) return null;
      liste.push({ einheit:e.einheit, anzahl:e.anzahl });
    }
    var sp=SPR[o.sprache]?o.sprache:sprachErkennung(norm(String(frage))), a={ start:start, aenderung:liste, frage:o.frage, sprache:sp };
    if(o.frage==='tage_bis'){ if(!o.ziel||!isoParse(o.ziel.datum)||!isoD[o.ziel.datum]) return null; a.ziel={ datum:o.ziel.datum }; }
    else if(o.ziel) return null;
    return a;
  }
  /* Antworttext mit Vertrauensstufe */
  function antwort(a, r, stufe, zeilen){ return r.text+'\n'+r.basis+'\n'+(T[a.sprache||'de'].verst)+beschreibe(a)+'\nVertrauen: '+stufe+'\n'+zeilen.join('\n'); }
  /* Weg fuer die Denkschleife: ctx { ki(auftrag, ausser)->{roh,name}|null, bericht, jetzt? } Rueckgabe { text, stufe, weg:'zeit', luecke? } oder null */
  async function weg(frage, ctx){
    var jetzt=ctx.jetzt||new Date(), auftrag=uebersetzungsAuftrag(frage), k=[null,null], a=[null,null], i;
    for(i=0;i<2;i++){
      try{ k[i]=await ctx.ki(auftrag, i===1&&k[0]?k[0].name:null, function(t){ return pruefenAnfrage(t, frage)?{ ok:true, wert:null }:{ ok:false, fehlt:['nicht in der festen Form, oder eine Zahl/ein Datum steht nicht in der Frage'] }; }); }catch(e){ k[i]=null; }
      var nm='Zeit '+(i?'B':'A');
      if(!k[i]) ctx.bericht.push({ name:nm, ergebnis:'keine KI erreichbar' });
      else{ a[i]=pruefenAnfrage(k[i].roh, frage); ctx.bericht.push({ name:nm, ergebnis:k[i].name+': '+(a[i]?'ok':'Uebersetzung unbrauchbar (nicht in der festen Form oder Zahl/Datum nicht aus der Frage)') }); }
    }
    var r=[a[0]?rechne(a[0],jetzt):null, a[1]?rechne(a[1],jetzt):null];
    var gut=[0,1].filter(function(j){ return r[j]&&r[j].ok; });
    if(!gut.length) return null;
    if(gut.length===2){
      if(JSON.stringify(r[0].wert)!==JSON.stringify(r[1].wert)){
        return { text:'Ich bin nicht sicher. Meine zwei Uebersetzer haben die Frage verschieden verstanden:\nA ('+k[0].name+'): '+beschreibe(a[0])+'\nB ('+k[1].name+'): '+beschreibe(a[1])+'\nIch nenne deshalb keine Antwort.\nVertrauen: NIEDRIG\n- die Uebersetzungen widersprechen sich', stufe:'NIEDRIG', weg:'zeit', luecke:{ frage:String(frage).slice(0,300) } };
      }
      var gleicheKI=k[0].name===k[1].name;
      return { text:antwort(a[0], r[0], gleicheKI?'MITTEL':'HOCH', ['+ zwei Uebersetzungen ('+k[0].name+(gleicheKI?' zweimal':' und '+k[1].name)+') ergeben dasselbe, gerechnet habe ich selbst'].concat(gleicheKI?['- beide Uebersetzungen kamen von derselben KI']:[])), stufe:gleicheKI?'MITTEL':'HOCH', weg:'zeit', wert:r[0].wert };
    }
    var j=gut[0];
    return { text:antwort(a[j], r[j], 'MITTEL', ['+ gerechnet habe ich selbst mit meiner Zeitrechnung ('+k[j].name+' hat nur uebersetzt)','- nur ein Uebersetzer hat die Frage in meine feste Sprache gebracht, die zweite Uebersetzung fehlt']), stufe:'MITTEL', weg:'zeit', wert:r[j].wert };
  }
  var API={ rechne:rechne, verstehen:verstehen, beschreibe:beschreibe, uebersetzungsAuftrag:uebersetzungsAuftrag, pruefenAnfrage:pruefenAnfrage, antwort:antwort, weg:weg, schalt:schalt };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoZeit=API;
})();
