/* ===================================================================================
   ONDO CORE - Anbieter (Architektur Abschnitt 0 und 6): Adressen und Aufruf-Formate der Dienste, getrennt von der Sprach-Schicht.
   - KI-Dienste (Provider-Register fuer askbrain.js): Google Gemini, Groq, OpenRouter und "KI in der App". Jeder Anbieter ist { name, uebersetzen(text) -> Rohtext }.
     Nur askbrain.js ruft einen Anbieter auf (Test t58).
   - Suchquellen (fuer das Quellen-Register, quellenregister.js): Tavily. Jede Quelle ist { name, typ, vertrauen, kosten, rolle, holen(frage) -> [{titel,url,text}] }.
   Kein Netz in dieser Datei selbst: senden(url, kopf, koerper) -> geparste JSON-Antwort kommt von aussen (in der Seite fetch, in Tests eine Attrappe).
   Stand: Google live getestet 3.12.2026 (Modell gemini-3.5-flash-lite, gemini-2.5-flash ist fuer neue Nutzer gesperrt); Groq/OpenRouter-Modellnamen NICHT getestet;
   Browser-Zugriff (CORS) aller drei per Vorabfrage bestaetigt. GitHub Models ist seit 30.7.2026 eingestellt und deshalb entfernt.
   =================================================================================== */
(function(){
  var DIENSTE={
    google:{ name:'Google Gemini', url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', modell:'gemini-3.5-flash-lite' },
    groq:{ name:'Groq', url:'https://api.groq.com/openai/v1/chat/completions', modell:'openai/gpt-oss-20b' },
    openrouter:{ name:'OpenRouter', url:'https://openrouter.ai/api/v1/chat/completions', modell:'openrouter/free' }
  };
  /* Adapter fuer Dienste mit OpenAI-kompatibler Schnittstelle. */
  function dienstUebersetzer(dienst, senden, token, modell){
    var d=DIENSTE[dienst]; if(!d) throw new Error('unbekannter Dienst: '+dienst);
    return { name:d.name, uebersetzen:async function(t){
      var a=await senden(d.url, { Authorization:'Bearer '+token, 'Content-Type':'application/json' },
        { model:modell||d.modell, temperature:0, messages:[{ role:'user', content:t }] });
      var c=a&&a.choices&&a.choices[0]&&a.choices[0].message&&a.choices[0].message.content; if(typeof c!=='string') throw new Error('Antwort ohne Text'); return c; } };
  }
  /* KI in der App: die App reicht eine Funktion text -> Rohtext herein (ihr eigener Aufruf mit eigenem Schluessel) */
  function appKIUebersetzer(name, aufruf){ return { name:name||'KI in der App', uebersetzen:aufruf }; }
  /* Tavily: POST https://api.tavily.com/search, Schluessel im Kopf (Bearer). Rueckgabe: Funktion frage -> [{titel,url,text}] */
  function tavilySuche(senden, key){
    return async function(frage){
      var j=await senden('https://api.tavily.com/search', { 'content-type':'application/json', authorization:'Bearer '+key }, { query:String(frage).slice(0,300), max_results:4, search_depth:'basic' });
      return ((j&&j.results)||[]).map(function(x){ return { titel:x.title, url:x.url, text:x.content }; });
    };
  }
  /* Tavily als Quelle fuers Register: Vertrauen mittel (Treffer sind fremde Seiten, der Core prueft sie selbst), 1 Credit je Suche (1.000 im Monat frei). */
  function tavilyQuelle(senden, key){
    return { name:'Tavily', typ:'websuche', vertrauen:'mittel', kosten:1, rolle:'Websuche bei Luecken', holen:tavilySuche(senden, key) };
  }
  var API={ DIENSTE:DIENSTE, dienstUebersetzer:dienstUebersetzer, appKIUebersetzer:appKIUebersetzer, tavilySuche:tavilySuche, tavilyQuelle:tavilyQuelle };
  if(typeof module!=='undefined' && module.exports) module.exports=API; else window.OndoAnbieter=API;
})();
