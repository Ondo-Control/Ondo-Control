/* ===================================================================================
   QUELLEN fuer "Wissen holen" (Stufe 5b, 2.12.2026). Vier offene Quellen mit maschinenlesbarer Lizenz bzw. ohne Schluessel:
   Zenodo (Datensaetze), GitHub (offene Datenprojekte), Wikidata (Fakten, CC0), OpenAlex (nur Literaturhinweise).
   Jede Quelle ist ein Beschaffer { name, art:'treffer', holen(frageText, auftrag, ctx) }. Der Abruf (holer) wird hineingereicht,
   damit Tests ohne Netz laufen; Standard ist fetch. Alles Gelieferte bleibt Hinweis (siehe wissen_holen.js).
   =================================================================================== */
var W=require('./wissen_holen.js');
var UA={ 'User-Agent':'ondo-control/1.0 (https://github.com/Ondo-Control; Forschungsprojekt, wenige Abrufe)' };
/* bei 429 (zu viele Anfragen) einmal nach kurzer Pause wiederholen, sonst Fehler melden */
async function standardHoler(url, kopf){
  for(var versuch=0; versuch<2; versuch++){
    var r=await fetch(url, { headers:Object.assign({}, UA, kopf||{}) });
    if(r.status===429 && versuch===0){ await new Promise(function(f){ setTimeout(f, 3000); }); continue; }
    if(!r.ok) throw new Error('HTTP '+r.status+' von '+url.split('?')[0]);
    return r.json();
  }
}
function q(s){ return encodeURIComponent(s); }

function zenodo(holer){
  holer=holer||standardHoler;
  return { name:'zenodo', art:'treffer', holen:async function(text, auftrag, ctx){
    var d=await holer('https://zenodo.org/api/records?type=dataset&size=10&access_status=open&q='+q(W.suchwort(auftrag,ctx)));
    return ((d&&d.hits&&d.hits.hits)||[]).map(function(h){ var m=h.metadata||{};
      return { title:m.title, link:(h.links&&(h.links.self_html||h.links.html))||h.doi_url, lizenz:m.license&&m.license.id||'', snippet:String(m.description||'').replace(/<[^>]*>/g,' ').slice(0,200) }; });
  } };
}
function github(holer, token){
  holer=holer||standardHoler;
  return { name:'github', art:'treffer', holen:async function(text, auftrag, ctx){
    var wort=W.suchwort(auftrag,ctx), out=[], kopf=token?{ Authorization:'Bearer '+token }:{};
    for(var l of ['cc0-1.0','cc-by-4.0']){
      var d=await holer('https://api.github.com/search/repositories?per_page=10&q='+q(wort+' data license:'+l), kopf);
      ((d&&d.items)||[]).forEach(function(i){ out.push({ title:i.full_name, link:i.html_url, lizenz:i.license&&i.license.spdx_id||'', snippet:i.description||'' }); });
    }
    return out;
  } };
}
function wikidata(holer){
  holer=holer||standardHoler;
  return { name:'wikidata', art:'treffer', holen:async function(text, auftrag, ctx){
    var d=await holer('https://www.wikidata.org/w/api.php?action=wbsearchentities&language=en&format=json&limit=10&search='+q(W.suchwort(auftrag,ctx)));
    return ((d&&d.search)||[]).map(function(e){ return { title:(e.label||e.id)+' (Wikidata)', link:'https://www.wikidata.org/wiki/'+e.id, lizenz:'CC0', snippet:(e.description||'') }; });
  } };
}
function openalex(holer){
  holer=holer||standardHoler;
  return { name:'openalex', art:'treffer', holen:async function(text, auftrag, ctx){
    var d=await holer('https://api.openalex.org/works?per-page=10&search='+q(W.suchwort(auftrag,ctx)));
    return ((d&&d.results)||[]).map(function(w){ return { title:w.display_name||w.title, link:w.id, lizenz:'', nurLiteratur:true, snippet:String(w.publication_year||'') }; });
  } };
}
function alle(holer, token){ return [zenodo(holer), github(holer, token), wikidata(holer), openalex(holer)]; }
module.exports={ zenodo:zenodo, github:github, wikidata:wikidata, openalex:openalex, alle:alle };
