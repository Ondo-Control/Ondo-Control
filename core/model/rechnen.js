/* ONDO CORE - eigener Rechner (Ondo 4.12.): Rechenaufgaben rechnet der Core SELBST, nie die KI.
   Exakt mit Bruechen und beliebig grossen ganzen Zahlen (BigInt): + - * / ^ ! %, Klammern, Wurzeln, Potenzen.
   Gleitkomma nur dort, wo es nicht anders geht (sin, ln, exp, irrationale Wurzeln ...), dann auf 12 Stellen gerundet und so gekennzeichnet.
   Kein eval, nur ein eigener kleiner Parser. Erkennt Fragen in Deutsch, Franzoesisch, Englisch.
   rechne(text) -> null (keine Rechenaufgabe) oder { text, ausdruck, ergebnis, exakt, fehler } */
(function(){
  var FUNK={ sqrt:1,cbrt:1,abs:1,floor:1,ceil:1,round:1,trunc:1,sin:1,cos:1,tan:1,asin:1,acos:1,atan:1,sinh:1,cosh:1,tanh:1,ln:1,log:1,log2:1,log10:1,exp:1,fact:1,
    min:2,max:2,pow:2,mod:2,gcd:2,lcm:2,atan2:2 };
  var KONST={ pi:1,e:1,tau:1,phi:1 };
  var MAXZIFFERN=200000;
  function Fehler(m){ this.msg=m; }
  function werfen(m){ throw new Fehler(m); }
  function abs(x){ return x<0n?-x:x; }
  function ggT(a,b){ a=abs(a); b=abs(b); while(b){ var t=a%b; a=b; b=t; } return a; }
  function R(n,d){ if(d===undefined) d=1n; if(d===0n) werfen('null'); if(d<0n){ n=-n; d=-d; } var g=ggT(n,d); if(g>1n){ n/=g; d/=g; } return { t:'r', n:n, d:d }; }
  function F(v){ return { t:'f', v:v }; }
  function istGanz(a){ return a.t==='r' && a.d===1n; }
  function zuFloat(a){
    if(a.t==='f') return a.v;
    if(a.n.toString().length>300 || a.d.toString().length>300) werfen('Die Zahl ist fuer diese Rechenart zu gross.');
    return Number(a.n)/Number(a.d);
  }
  function pruefeF(v){ if(!isFinite(v)) werfen(isNaN(v)?'Das Ergebnis ist keine reelle Zahl.':'Das Ergebnis ist zu gross.'); return F(v); }
  function add(a,b){ if(a.t==='r'&&b.t==='r') return R(a.n*b.d+b.n*a.d, a.d*b.d); return pruefeF(zuFloat(a)+zuFloat(b)); }
  function sub(a,b){ if(a.t==='r'&&b.t==='r') return R(a.n*b.d-b.n*a.d, a.d*b.d); return pruefeF(zuFloat(a)-zuFloat(b)); }
  function mul(a,b){ if(a.t==='r'&&b.t==='r') return R(a.n*b.n, a.d*b.d); return pruefeF(zuFloat(a)*zuFloat(b)); }
  function div(a,b){ if(a.t==='r'&&b.t==='r'){ if(b.n===0n) werfen('null'); return R(a.n*b.d, a.d*b.n); } var y=zuFloat(b); if(y===0) werfen('null'); return pruefeF(zuFloat(a)/y); }
  function neg(a){ return a.t==='r'?R(-a.n,a.d):F(-a.v); }
  function ziffern(x){ return abs(x).toString().length; }
  /* ganzzahlige k-te Wurzel, exakt oder null */
  function iwurzel(x,k){
    if(x<0n) return null; if(x<2n) return x;
    var kb=BigInt(k), lo=0n, hi=1n; while(hi**kb<=x) hi*=2n;
    while(lo<hi){ var mid=(lo+hi+1n)/2n; if(mid**kb<=x) lo=mid; else hi=mid-1n; }
    return lo**kb===x?lo:null;
  }
  function ganzPot(a,e){ /* a rational, e BigInt */
    if(e<0n){ if(a.n===0n) werfen('null'); return ganzPot(R(a.d,a.n),-e); }
    if(e>1000000n || (a.n!==0n && BigInt(Math.max(ziffern(a.n),ziffern(a.d)))*e>BigInt(MAXZIFFERN)) ) werfen('Die Zahl wird zu gross zum Ausrechnen.');
    return R(a.n**e, a.d**e);
  }
  function pot(a,b){
    if(b.t==='r' && b.d===1n && a.t==='r') return ganzPot(a,b.n);
    if(a.t==='r' && b.t==='r' && b.d<=64n && (a.n>=0n || b.d%2n===1n)){
      var k=Number(b.d), zn=a.n<0n?iwurzel(-a.n,k):iwurzel(a.n,k), zd=iwurzel(a.d,k);
      if(zn!==null && zd!==null){ if(a.n<0n) zn=-zn; return ganzPot(R(zn,zd),b.n); }
    }
    var x=zuFloat(a), y=zuFloat(b), v=Math.pow(x,y);
    if(isNaN(v)) werfen('Das ist keine reelle Zahl (Wurzel oder Potenz einer negativen Zahl).');
    return pruefeF(v);
  }
  function fakultaet(a){
    if(!istGanz(a) || a.n<0n) werfen('Fakultaet gibt es nur fuer ganze Zahlen ab 0.');
    if(a.n>3000n) werfen('Die Fakultaet ist zu gross zum Ausrechnen (hoechstens 3000!).');
    var r=1n, i; for(i=2n;i<=a.n;i++) r*=i; return R(r);
  }
  function ganzArg(a,name){ if(!istGanz(a)) werfen(name+' braucht ganze Zahlen.'); return a.n; }
  function rund(a,art){
    if(a.t==='f'){ return R(BigInt(Math[art](a.v))); }
    var q=a.n/a.d, r=a.n%a.d; /* BigInt teilt zur Null hin */
    if(art==='trunc') return R(q);
    if(art==='floor') return R(r<0n?q-1n:q);
    if(art==='ceil') return R(r>0n?q+1n:q);
    /* round: halb weg von null */
    var zwei=abs(r)*2n; if(zwei>=a.d) q+= a.n<0n?-1n:1n; return R(q);
  }
  function funk(name,a){
    var x, y;
    switch(name){
      case 'sqrt': return pot(a[0],R(1n,2n));
      case 'cbrt': return pot(a[0],R(1n,3n));
      case 'abs': return a[0].t==='r'?R(abs(a[0].n),a[0].d):F(Math.abs(a[0].v));
      case 'floor': case 'ceil': case 'trunc': return rund(a[0],name);
      case 'round': return rund(a[0],'round');
      case 'fact': return fakultaet(a[0]);
      case 'pow': return pot(a[0],a[1]);
      case 'mod': { var p=a[0], q=a[1]; if(p.t==='r'&&q.t==='r'){ if(q.n===0n) werfen('null'); var t=div(p,q); var fl=rund(t,'floor'); return sub(p,mul(q,fl)); } y=zuFloat(a[1]); if(y===0) werfen('null'); x=zuFloat(a[0]); return pruefeF(x-y*Math.floor(x/y)); }
      case 'gcd': return R(ggT(ganzArg(a[0],'ggT'),ganzArg(a[1],'ggT')));
      case 'lcm': { var m=ganzArg(a[0],'kgV'), n=ganzArg(a[1],'kgV'); if(m===0n||n===0n) return R(0n); return R(abs(m*n)/ggT(m,n)); }
      case 'min': return zuFloat(a[0])<=zuFloat(a[1])?a[0]:a[1];
      case 'max': return zuFloat(a[0])>=zuFloat(a[1])?a[0]:a[1];
      case 'atan2': return pruefeF(Math.atan2(zuFloat(a[0]),zuFloat(a[1])));
      case 'ln': x=zuFloat(a[0]); if(x<=0) werfen('Der Logarithmus ist nur fuer positive Zahlen definiert.'); return pruefeF(Math.log(x));
      case 'log': case 'log10': x=zuFloat(a[0]); if(x<=0) werfen('Der Logarithmus ist nur fuer positive Zahlen definiert.');
        if(a[0].t==='r'&&a[0].d===1n){ var zz=a[0].n, st=0; while(zz>1n && zz%10n===0n){ zz/=10n; st++; } if(zz===1n) return R(BigInt(st)); }
        return pruefeF(Math.log10(x));
      case 'log2': x=zuFloat(a[0]); if(x<=0) werfen('Der Logarithmus ist nur fuer positive Zahlen definiert.'); return pruefeF(Math.log2(x));
      case 'exp': return pruefeF(Math.exp(zuFloat(a[0])));
      default: x=zuFloat(a[0]);
        if(name==='tan' && Math.abs(Math.cos(x))<1e-12) werfen('Der Tangens ist an dieser Stelle nicht definiert.');
        if((name==='asin'||name==='acos') && (x<-1||x>1)) werfen('Arkussinus und -kosinus gibt es nur fuer Werte von -1 bis 1.');
        return pruefeF(Math[name](x));
    }
  }
  /* ---------- Zerlegen ---------- */
  function zerlegen(s){
    var t=[], i=0, m;
    while(i<s.length){
      var c=s[i];
      if(c===' '){ i++; continue; }
      if((m=/^\d+(?:\.\d+)?(?:e[+-]?\d+)?|^\.\d+/.exec(s.slice(i)))){ var z=m[0]; if(/e$/.test(z)) z=z.slice(0,-1); t.push({ k:'z', v:z }); i+=z.length; continue; }
      if((m=/^[a-z][a-z0-9]*/.exec(s.slice(i)))){ t.push({ k:'i', v:m[0] }); i+=m[0].length; continue; }
      if(c==='°'){ t.push({ k:'o', v:'°' }); i++; continue; }
      if('+-*/^!%(),;'.indexOf(c)>=0){ t.push({ k:'o', v:(c===';'?',':c) }); i++; continue; }
      werfen('Unbekanntes Zeichen: '+c);
    }
    return t;
  }
  function zahlWert(z){
    var m=/^(\d*)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(z); if(!m) werfen('Zahl nicht lesbar: '+z);
    var ganz=m[1]||'0', br=m[2]||'', ex=m[3]?parseInt(m[3],10):0;
    var n=BigInt(ganz+br), d=10n**BigInt(br.length);
    if(Math.abs(ex)>2000) werfen('Der Exponent ist zu gross.');
    if(ex>0) n*=10n**BigInt(ex); else if(ex<0) d*=10n**BigInt(-ex);
    return R(n,d);
  }
  function auswerten(tok){
    var p=0, tiefe=0;
    function la(){ return tok[p]; }
    function op(v){ var x=tok[p]; return x && x.k==='o' && x.v===v; }
    function expr(){
      var a=term();
      while(op('+')||op('-')){ var o=tok[p++].v, b=term(); a=o==='+'?add(a,b):sub(a,b); }
      return a;
    }
    function startetFaktor(x){ return x && (x.k==='z' || x.k==='i' || (x.k==='o'&&x.v==='(')); }
    function term(){
      var a=unaer();
      for(;;){
        if(op('*')){ p++; a=mul(a,unaer()); }
        else if(op('/')){ p++; var b=unaer(); a=div(a,b); }
        else if(startetFaktor(la())){ a=mul(a,unaer()); } /* 2(3+4), 2pi */
        else break;
      }
      return a;
    }
    function unaer(){
      if(op('-')){ p++; return neg(unaer()); }
      if(op('+')){ p++; return unaer(); }
      return potenz();
    }
    function potenz(){
      var a=nachsatz();
      if(op('^')){ p++; var b=unaer(); return pot(a,b); }
      return a;
    }
    function nachsatz(){
      var a=primaer();
      for(;;){
        if(op('!')){ p++; a=fakultaet(a); }
        else if(op('%')){ p++; a=div(a,R(100n)); }
        else if(op('°')){ p++; a=mul(a,F(Math.PI/180)); }
        else break;
      }
      return a;
    }
    function primaer(){
      var x=tok[p]; if(!x) werfen('Der Ausdruck ist unvollstaendig.');
      if(x.k==='z'){ p++; return zahlWert(x.v); }
      if(x.k==='o' && x.v==='('){ p++; tiefe++; if(tiefe>60) werfen('Zu viele Klammern ineinander.'); var a=expr(); if(!op(')')) werfen('Eine Klammer wird nicht geschlossen.'); p++; tiefe--; return a; }
      if(x.k==='i'){
        p++;
        if(KONST[x.v]){ return F({ pi:Math.PI, e:Math.E, tau:2*Math.PI, phi:(1+Math.sqrt(5))/2 }[x.v]); }
        if(FUNK[x.v]){
          var n=FUNK[x.v], args=[];
          if(op('(')){
            p++; tiefe++; if(tiefe>60) werfen('Zu viele Klammern ineinander.');
            if(!op(')')){ args.push(expr()); while(op(',')){ p++; args.push(expr()); } }
            if(!op(')')) werfen('Eine Klammer wird nicht geschlossen.'); p++; tiefe--;
          } else { args.push(nachsatz()); }
          if(x.v==='log' && args.length===2){ var b=zuFloat(args[1]); if(b<=0||b===1) werfen('Ungueltige Basis beim Logarithmus.'); return pruefeF(Math.log(zuFloat(args[0]))/Math.log(b)); }
          if(args.length!==n) werfen(x.v+' braucht '+n+(n===1?' Zahl':' Zahlen')+' (bei mehreren Zahlen mit Komma oder Semikolon trennen).');
          return funk(x.v,args);
        }
        werfen('Unbekanntes Wort: '+x.v);
      }
      werfen('Unerwartetes Zeichen: '+x.v);
    }
    var w=expr();
    if(p<tok.length) werfen('Das Ende des Ausdrucks passt nicht: '+tok[p].v);
    return w;
  }
  /* ---------- Erkennen ---------- */
  var STOP='was|wie|viel|viele|wieviel|macht|ist|sind|ergibt|ergeben|ergibt sich|berechne|berechnen|rechne|rechnen|rechne aus|bitte|kannst|du|mir|sag|sage|gleich|ergebnis|das|der|die|'+
    'combien|font|fait|est|quel|quelle|le|la|resultat|calcule|calculer|stp|'+
    'what|whats|what\'s|is|are|how|much|calculate|compute|equals|equal|result|answer|please';
  var STOPRE=new RegExp('(^|[^a-z0-9])('+STOP+')(?![a-z0-9])','g');
  function normalisieren(text){
    var s=' '+String(text).toLowerCase()+' ';
    s=s.replace(/\*\*/g,'^').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/[−–—]/g,'-').replace(/²/g,'^2').replace(/³/g,'^3').replace(/√/g,' sqrt ').replace(/π/g,' pi ').replace(/ä/g,'a').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ß/g,'ss').replace(/é|è|ê/g,'e');
    s=s.replace(/\bgeteilt durch\b|\bdividiert durch\b|\bdivided by\b|\bdivise par\b|\bdivisé par\b/g,' / ')
      .replace(/\bdurch\b/g,' / ')
      .replace(/\bmultipliziert mit\b|\bmal\b|\btimes\b|\bfois\b|\bmultiplied by\b|\bmultiplie par\b/g,' * ')
      .replace(/(\d)\s*et\s*(\d)/g,'$1 + $2').replace(/\bplus\b/g,' + ').replace(/\bminus\b|\bmoins\b/g,' - ')
      .replace(/\bhoch\b|\bto the power of\b|\bpuissance\b|\bpower\b/g,' ^ ')
      .replace(/\b(?:zum|im|ins)?\s*quadrat\b/g,' ^2 ').replace(/\bquadrat\b/g,' ^2 ')
      .replace(/\bwurzel\s+(?:aus|von)\b|\bracine\s+(?:carree\s+)?de\b|\bsquare root of\b|\bwurzel\b|\bracine\b/g,' sqrt ')
      .replace(/\bprozent\b|\bpercent\b|\bpourcent\b|\bpour cent\b/g,' % ')
      .replace(/%\s*(?:von|of|de|d')\s*/g,' % * ')
      .replace(/(\d|\))\s*x\s*(\d|\()/g,'$1 * $2');
    s=s.replace(STOPRE,' ');
    s=s.replace(STOPRE,' ');
    s=s.replace(/\?+/g,' ').replace(/=/g,' ');
    return s.replace(/\s+/g,' ').trim();
  }
  function kommaBehandeln(s){
    /* Komma zwischen Ziffern ist ein Dezimalkomma, ausser in der Klammer einer Funktion (dort Trenner) */
    var out='', stack=[], i, c;
    for(i=0;i<s.length;i++){
      c=s[i];
      if(c==='('){ stack.push(/[a-z]\s*$/.test(s.slice(0,i))); out+=c; continue; }
      if(c===')'){ stack.pop(); out+=c; continue; }
      if(c===',' && /\d/.test(s[i-1]||'') && /\d/.test(s[i+1]||'') && !(stack.length&&stack[stack.length-1])) { out+='.'; continue; }
      out+=c;
    }
    return out;
  }

  /* ---------- Zahlwoerter (de/en) und Tausenderpunkte ---------- */
  var DE_E={ null:0, eins:1, ein:1, eine:1, zwei:2, drei:3, vier:4, funf:5, sechs:6, sieben:7, acht:8, neun:9, zehn:10, elf:11, zwolf:12, dreizehn:13, vierzehn:14, funfzehn:15, sechzehn:16, siebzehn:17, achtzehn:18, neunzehn:19 };
  var DE_Z={ zwanzig:20, dreissig:30, vierzig:40, funfzig:50, sechzig:60, siebzig:70, achtzig:80, neunzig:90 };
  function deWort(w){
    if(w===''||w==null) return null;
    if(Object.prototype.hasOwnProperty.call(DE_E,w)) return DE_E[w];
    if(Object.prototype.hasOwnProperty.call(DE_Z,w)) return DE_Z[w];
    var i, a, b, m;
    if((i=w.indexOf('tausend'))>=0){ a=i===0?1:deWort(w.slice(0,i)); b=i+7>=w.length?0:deWort(w.slice(i+7)); return (a==null||b==null)?null:a*1000+b; }
    if((i=w.indexOf('hundert'))>=0){ a=i===0?1:deWort(w.slice(0,i)); b=i+7>=w.length?0:deWort(w.slice(i+7)); return (a==null||b==null||a>9)?null:a*100+b; }
    if((m=/^(ein|zwei|drei|vier|funf|sechs|sieben|acht|neun)und(zwanzig|dreissig|vierzig|funfzig|sechzig|siebzig|achtzig|neunzig)$/.exec(w))) return DE_E[m[1]]+DE_Z[m[2]];
    return null;
  }
  var EN_E={ zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };
  function zahlwoerter(s, l){
    if(l==='de'){
      return s.replace(/[a-z]+/g,function(w){ if(w==='ein'||w==='eine') return w; var v=deWort(w.replace(/ü/g,'u').replace(/ö/g,'o').replace(/ß/g,'ss')); return v==null?w:String(v); });
    }
    if(l==='en'){
      var t=s.split(/(\s+)/), out=[], i=0;
      while(i<t.length){
        if(Object.prototype.hasOwnProperty.call(EN_E,t[i])){
          var sum=0, cur=0, j=i, ok=false;
          while(j<t.length){
            var w=t[j];
            if(/^\s+$/.test(w)){ j++; continue; }
            if(Object.prototype.hasOwnProperty.call(EN_E,w)){ cur+=EN_E[w]; ok=true; j++; }
            else if(w==='hundred'&&ok){ cur*=100; j++; }
            else if(w==='thousand'&&ok){ sum+=cur*1000; cur=0; j++; }
            else if(w==='and'&&ok&&Object.prototype.hasOwnProperty.call(EN_E,t[j+2]||'')){ j++; }
            else break;
          }
          out.push(String(sum+cur)); i=j; if(t[i-1]&&/^\s+$/.test(t[i-1])) out.push(' ');
        } else { out.push(t[i]); i++; }
      }
      return out.join('');
    }
    return s;
  }
  /* de/fr: 1.000 und 1.000.000 sind Tausender (Punkt), 1.000,5 ist 1000,5; en: 1,000 ist Tausender */
  function tausender(s, l){
    var hinweis=false, r;
    if(l==='en') r=s.replace(/\b\d{1,3}(?:,\d{3})+(?![\d,])/g,function(m){ hinweis=true; return m.replace(/,/g,''); });
    else r=s.replace(/\b\d{1,3}(?:\.\d{3})+(?!\d)/g,function(m){ hinweis=true; return m.replace(/\./g,''); });
    return { s:r, hinweis:hinweis };
  }
  function sprache(text){
    var t=String(text).toLowerCase();
    if(/\b(combien|quel|quelle|calcule|calculer|r[ée]sultat|fois|moins|racine|puissance|pourcent)\b/.test(t)) return 'fr';
    if(/\b(what|whats|what's|calculate|compute|times|divided|square|how much)\b/.test(t)) return 'en';
    return 'de';
  }
  var TX={
    de:{ erg:'Das Ergebnis ist ', durchnull:'Durch null kann man nicht teilen.', nicht:'Ich habe das als Rechenaufgabe gelesen, konnte sie aber nicht auswerten: ', exakt:'exakt', rund:'auf 12 Stellen gerundet', selbst:'selbst gerechnet', stellen:' Stellen' },
    fr:{ erg:'Le résultat est ', durchnull:'On ne peut pas diviser par zéro.', nicht:'J\'ai lu cela comme un calcul, mais je n\'ai pas pu l\'évaluer : ', exakt:'exact', rund:'arrondi à 12 chiffres', selbst:'calculé par moi-même', stellen:' chiffres' },
    en:{ erg:'The result is ', durchnull:'You cannot divide by zero.', nicht:'I read this as a calculation but could not evaluate it: ', exakt:'exact', rund:'rounded to 12 digits', selbst:'calculated by myself', stellen:' digits' }
  };
  /* ---------- Ausgabe ---------- */
  function komma(str,l){ return l==='en'?str:str.replace('.',','); }
  function formatFloat(v,l){
    var s=String(Number(v.toPrecision(12)));
    s=s.replace('e+','e'); return komma(s,l);
  }
  function formatR(a,l){
    var neg=a.n<0n, n=abs(a.n), d=a.d, vor=neg?'-':'';
    if(d===1n){
      var s=n.toString();
      if(s.length>40) return { text:vor+komma(s[0]+'.'+s.slice(1,12).replace(/0+$/,'').replace(/^$/,'0'),l)+'e'+(s.length-1)+' ('+s.length+TX[l].stellen+')', exakt:false };
      return { text:vor+s, exakt:true };
    }
    var dd=d, e2=0, e5=0; while(dd%2n===0n){ dd/=2n; e2++; } while(dd%5n===0n){ dd/=5n; e5++; }
    if(dd===1n){
      var k=Math.max(e2,e5), sc=(n*10n**BigInt(k)/d).toString(); while(sc.length<=k) sc='0'+sc;
      var ganz=sc.slice(0,sc.length-k), br=sc.slice(sc.length-k).replace(/0+$/,'');
      if(ganz.length+br.length<=60) return { text:vor+komma(ganz+(br?'.'+br:''),l), exakt:true };
    }
    if(n.toString().length>300||d.toString().length>300) return { text:vor+'(Zahl zu gross zum Darstellen)', exakt:false };
    return { text:vor+formatFloat(Number(n)/Number(d),l), exakt:false, bruch:(neg?'-':'')+n.toString()+'/'+d.toString() };
  }
  function rechne(text){
    var roh=String(text==null?'':text);
    if(roh.length>400) return null;
    var l=sprache(roh);
    if(/\b\d{4}[-./]\d{1,2}[-./]\d{1,2}\b/.test(roh) || /\b\d{1,2}[-./]\d{1,2}[-./]\d{4}\b/.test(roh) || /\b\d{1,2}:\d{2}\b/.test(roh)) return null;
    var s=zahlwoerter(normalisieren(roh), l);
    s=s.replace(/(\d)\s*:\s*(\d)/g,'$1 / $2').replace(/\s:\s/g,' / ');
    var tz=tausender(s,l); s=tz.s;
    s=kommaBehandeln(s);
    if(!s) return null;
    /* nur erlaubte Zeichen und Woerter, sonst ist es keine Rechenaufgabe */
    if(/[^a-z0-9+\-*\/^!%°().,;\s]/.test(s)) return null;
    var woerter=s.match(/[a-z][a-z0-9]*/g)||[], i;
    /* Zahl direkt vor "e" und Ziffern (1e5) ist schon als Zahl gelesen; hier nur echte Woerter pruefen */
    var ohneZahlE=s.replace(/\d+(?:\.\d+)?e[+-]?\d+/g,' ');
    woerter=ohneZahlE.match(/[a-z][a-z0-9]*/g)||[];
    for(i=0;i<woerter.length;i++) if(!FUNK[woerter[i]] && !KONST[woerter[i]]) return null;
    var hatOp=/[+\-*\/^!%°]/.test(s.replace(/^\s*[-+]\s*(?=\d)/,'')) || woerter.some(function(w){ return !!FUNK[w]; });
    if(!hatOp || !/[0-9]|\b(pi|e|tau|phi)\b/.test(s)) return null;
    var ausdruck=s.replace(/\s+/g,' ');
    try{
      var w=auswerten(zerlegen(ausdruck)), f=w.t==='r'?formatR(w,l):{ text:formatFloat(w.v,l), exakt:false };
      var hinweis=(f.exakt?TX[l].exakt:TX[l].rund);
      var anz=l==='en'?ausdruck:ausdruck.replace(/(\d)\.(\d)/g,'$1,$2');
      var ber=TX[l].selbst+': '+anz+' = '+f.text+(f.bruch?' ('+f.bruch+')':'')+', '+hinweis+(tz.hinweis?(l==='en'?'; commas read as thousands separators':l==='fr'?'; point lu comme separateur de milliers':'; Punkt als Tausendertrenner gelesen'):'');
      return { text:TX[l].erg+f.text+'.\n['+ber+']', ausdruck:ausdruck, ergebnis:f.text, exakt:f.exakt, fehler:null };
    }catch(e){
      if(!(e instanceof Fehler)) throw e;
      if(e.msg==='null') return { text:TX[l].durchnull+'\n['+TX[l].selbst+': '+ausdruck+']', ausdruck:ausdruck, ergebnis:null, exakt:false, fehler:'durch null' };
      return { text:TX[l].nicht+e.msg+'\n['+ausdruck+']', ausdruck:ausdruck, ergebnis:null, exakt:false, fehler:e.msg };
    }
  }
  var API={ rechne:rechne, normalisieren:normalisieren };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoRechnen=API;
})();
