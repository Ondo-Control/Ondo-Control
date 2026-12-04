/* ONDO CORE - Programm-Laeufer (Denkschleife, 4.12.2026).
   Die KI schreibt ein kleines Programm (nur Funktionskoerper, endet mit "return <JSON-faehiger Wert>"), der Core fuehrt es SELBST aus
   und liest nur das Ergebnis als Daten. Abgeschottet:
   - Node (Tests, spaetere Server-Laeufe): eigener vm-Kontext ohne Host-Objekte, ohne process/require/Netz, Zeitgrenze.
   - Browser: Web Worker aus einem Blob. Ein Worker hat keinen Zugriff auf die Seite, localStorage (dort liegen die Schluessel) und DOM;
     Netz-Funktionen (fetch, XMLHttpRequest, WebSocket, importScripts ...) werden vor dem Programm abgeschaltet; Zeitgrenze per terminate().
   - Gibt es keinen abgeschotteten Bereich, wird NICHT ungeschuetzt gelaufen, sondern ehrlich abgelehnt.
   Ehrliche Grenze: Das ist kein Sicherheitsbeweis gegen gezielt boesartigen Code, sondern Schutz gegen Fehler und Neugier eines
   Programms, das von der eigenen, selbst gewaehlten KI kommt. Zusaetzlich sperrt eine Vorpruefung offensichtlich verbotene Woerter. */
(function(){
  var VERBOTEN=/\b(require|import|process|fetch|XMLHttpRequest|WebSocket|EventSource|eval|Function|constructor|prototype|__proto__|globalThis|window|self|document|localStorage|sessionStorage|indexedDB|importScripts|postMessage|Worker|SharedWorker|setTimeout|setInterval|setImmediate|Atomics|SharedArrayBuffer|WebAssembly|navigator|location)\b/;
  var MAX_CODE=4000, MAX_ERGEBNIS=20000;
  function vorpruefen(code){
    if(typeof code!=='string' || !code.trim()) return 'kein Programm';
    if(code.length>MAX_CODE) return 'Programm zu lang';
    var m=VERBOTEN.exec(code); if(m) return 'verbotenes Wort im Programm: '+m[1];
    if(!/\breturn\b/.test(code)) return 'Programm gibt nichts zurueck (kein return)';
    return null;
  }
  function lesen(s){
    if(typeof s!=='string') return { ok:false, fehler:'kein Ergebnis' };
    if(s==='__undef__') return { ok:false, fehler:'Programm gab undefined zurueck' };
    if(s.length>MAX_ERGEBNIS) return { ok:false, fehler:'Ergebnis zu gross' };
    try{ return { ok:true, wert:JSON.parse(s) }; }catch(e){ return { ok:false, fehler:'Ergebnis nicht lesbar' }; }
  }
  var UMHUELLUNG_VOR='var __r=(function(){"use strict";\n', UMHUELLUNG_NACH='\n})(); __r===undefined?"__undef__":JSON.stringify(__r,function(k,v){ return typeof v==="bigint"?v.toString():v; });';

  function laufenNode(code, ms){
    return new Promise(function(ok){
      try{
        var vm=require('vm');
        var box=vm.runInNewContext('Object.create(null)');   /* Objekt stammt aus einem fremden Kontext, nicht vom Host */
        var ctx=vm.createContext(box);
        var s=vm.runInContext(UMHUELLUNG_VOR+code+UMHUELLUNG_NACH, ctx, { timeout:ms });
        ok(lesen(s));
      }catch(e){
        var m=String(e&&e.message||e);
        ok({ ok:false, fehler:/timed out|Script execution/i.test(m)?'Zeitgrenze ueberschritten':m.slice(0,200) });
      }
    });
  }

  var WORKER_QUELLE=
    'var _pm=self.postMessage.bind(self);\n'+
    'var _namen=["fetch","XMLHttpRequest","WebSocket","EventSource","importScripts","indexedDB","caches","BroadcastChannel","navigator","Worker","SharedWorker","postMessage","close","location","setTimeout","setInterval"];\n'+
    'self.onmessage=function(e){\n'+
    '  var o=self; while(o){ _namen.forEach(function(n){ try{ Object.defineProperty(o,n,{ value:undefined, configurable:false, writable:false }); }catch(x){} }); o=Object.getPrototypeOf(o); }\n'+
    '  var res; try{ var r=(new Function(e.data.code))(); res={ s: r===undefined?"__undef__":JSON.stringify(r,function(k,v){ return typeof v==="bigint"?v.toString():v; }) }; }\n'+
    '  catch(x){ res={ f:String(x&&x.message||x).slice(0,200) }; }\n'+
    '  _pm(res); };';

  function laufenBrowser(code, ms){
    return new Promise(function(ok){
      var w, url, fertig=false, t;
      function ende(r){ if(fertig) return; fertig=true; clearTimeout(t); try{ w.terminate(); }catch(e){} try{ URL.revokeObjectURL(url); }catch(e){} ok(r); }
      try{
        url=URL.createObjectURL(new Blob([WORKER_QUELLE],{ type:'text/javascript' }));
        w=new Worker(url);
        w.onmessage=function(e){ var d=e.data||{}; ende(d.f!=null?{ ok:false, fehler:String(d.f) }:lesen(d.s)); };
        w.onerror=function(e){ ende({ ok:false, fehler:'Fehler im Programm: '+String(e&&e.message||'unbekannt').slice(0,200) }); };
        t=setTimeout(function(){ ende({ ok:false, fehler:'Zeitgrenze ueberschritten' }); }, ms);
        w.postMessage({ code:'"use strict";\n'+code });
      }catch(e){ ende({ ok:false, fehler:'kein abgeschotteter Bereich moeglich: '+String(e&&e.message||e).slice(0,120) }); }
    });
  }

  /* laufen(code, opt) -> { ok:true, wert } | { ok:false, fehler }.  opt.ms (Standard 3000), opt.vorpruefung:false nur fuer Tests der Abschottung */
  async function laufen(code, opt){
    opt=opt||{}; var ms=opt.ms||3000;
    if(opt.vorpruefung!==false){ var f=vorpruefen(code); if(f) return { ok:false, fehler:f }; }
    var node=typeof process!=='undefined' && process.versions && process.versions.node && typeof require!=='undefined';
    if(node) return laufenNode(code, ms);
    if(typeof Worker!=='undefined' && typeof Blob!=='undefined') return laufenBrowser(code, ms);
    return { ok:false, fehler:'kein abgeschotteter Bereich verfuegbar' };
  }
  var API={ laufen:laufen, vorpruefen:vorpruefen, WORKER_QUELLE:WORKER_QUELLE };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoLaeufer=API;
})();
