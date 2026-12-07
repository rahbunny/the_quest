/* Plum Blossom dialogue presentation only. No story or persistence changes. */
(function () {
  'use strict';
  const names = {'fire sprite':'fire','will-o’-wisp':'wisp',"will-o'-wisp":'wisp','wisp':'wisp','basilisk':'basilisk','gnoll':'gnoll','traveler':'traveler','unknown voice':'unknown'};
  const label = /(?:Fire Sprite|Will-o[’']-Wisp|Wisp|Basilisk|Gnoll|Traveler|Unknown Voice):\s*$/i;
  function defaultVoice(id) {
    if (/^(red_|memory_fire)/.test(id)) return 'fire';
    if (/^(blue_|memory_wisp)/.test(id)) return 'wisp';
    if (/^(purple_|memory_basilisk)/.test(id)) return 'basilisk';
    if (/^guild_/.test(id)) return 'gnoll';
    if (/^(prism_entry|hidden_memories|hidden_observe)/.test(id)) return 'unknown';
    return 'narrator';
  }
  function parts(text, id) {
    const out=[]; let cursor=0, voice=defaultVoice(id);
    const quotes=/“[^”]*”|"[^"\n]*"/g;
    for (const match of text.matchAll(quotes)) {
      const before=text.slice(cursor,match.index), tagged=before.match(label);
      let spoken=voice;
      if(tagged) { spoken=names[tagged[0].replace(/:\s*$/,'').toLowerCase()] || voice; voice=spoken; }
      else if (/^memory_fire/.test(id)) {
        // The original memory contains alternating unlabeled speakers.
        const q=match[0].slice(1,-1);
        if (/^(That’s beautiful!|Wait\.\.\. That’s enough\.)/.test(q)) spoken='wisp';
        else if (/^(Bigger\?|See\?)/.test(q)) spoken='fire';
      }
      if (/^hidden_start/.test(id) && /On the wall:\s*$/.test(before)) spoken='narrator';
      if(before) out.push({voice:'narrator',text:before});
      out.push({voice:spoken,text:match[0]}); cursor=match.index+match[0].length;
    }
    if(cursor<text.length) out.push({voice:'narrator',text:text.slice(cursor)});
    return out;
  }
  window.questRenderDialogue=function(el,text,id,isPlum) {
    text=String(text??'');
    el.classList.toggle('plum-dialogue',!!isPlum);
    if(!isPlum){el.textContent=text;return;}
    // Keep speaker breaks, but remove empty spacer lines from the dialogue display.
    text=text.replace(/\r\n?/g,'\n').replace(/\n[ \t]*(?:\n[ \t]*)+/g,'\n');
    const fragment=document.createDocumentFragment();
    for(const p of parts(text,String(id||''))) {
      const span=document.createElement('span');span.className='plum-voice-'+p.voice;span.textContent=p.text;fragment.append(span);
    }
    el.replaceChildren(fragment);
  };
})();
