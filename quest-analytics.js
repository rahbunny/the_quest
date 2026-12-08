/* Non-blocking, pseudonymous gameplay telemetry. No names, emails, run secrets,
   dialogue bodies, clipboard contents, or URLs are collected. */
(()=>{
 const KEY='quest.analytics.queue.v1'; let queue=[], busy=false, ctx=null, seq=0, scene=null, active=false, visibleSince=0, elapsed=0, disabledUntil=0;
 try{queue=JSON.parse(sessionStorage.getItem(KEY)||'[]').filter(x=>Date.now()-Date.parse(x.at)<86400000).slice(-200);}catch{}
 const uuid=()=>crypto.randomUUID();
 const preview=()=>window.adventureQuest?.previewMode||new URLSearchParams(location.search).has('preview_edition');
 function persist(){try{sessionStorage.setItem(KEY,JSON.stringify(queue));}catch{}}
 function clockStop(){if(visibleSince){elapsed+=performance.now()-visibleSince;visibleSince=0;}}
 function clockStart(){if(active&&!document.hidden&&!visibleSince)visibleSince=performance.now();}
 function context(edition,release,replay,kind){return {attempt:uuid(),edition:String(edition||'autumn-01'),release:String(release??'unknown'),replay:!!replay,kind,device:matchMedia('(max-width: 700px)').matches?'small-screen':'large-screen'};}
 function event(type,details={}){
  if(!ctx||preview())return;try{queue.push({...ctx,id:uuid(),seq:++seq,at:new Date().toISOString(),type,...details});if(queue.length>200)queue.splice(0,queue.length-200);persist();void flush();}catch{}
 }
 async function flush(){if(busy||!queue.length||Date.now()<disabledUntil||preview())return;busy=true;const batch=queue.slice(0,40);while(batch.length>1&&new TextEncoder().encode(JSON.stringify(batch)).length>140000)batch.pop();try{const client=window.getAdventureClient?.();if(!client)return;const {error}=await client.rpc('quest_analytics_ingest_v1',{p_events:batch});if(error){disabledUntil=Date.now()+60000;return;}const sent=new Set(batch.map(e=>e.id));queue=queue.filter(e=>!sent.has(e.id));persist();}catch{disabledUntil=Date.now()+60000;}finally{busy=false;}}
 const api={
  start(edition,release,replay){if(preview())return;try{clockStop();ctx=context(edition,release,replay,'attempt');seq=0;scene=null;active=false;elapsed=0;event('start');}catch{}},
  scene(node,choices){if(!ctx||preview())return;clockStop();scene=String(node);elapsed=0;active=true;clockStart();event('scene',{node:scene,options:choices.map(c=>({label:String(c.label).slice(0,300),target:String(c.target||'').slice(0,160)})).slice(0,30)});},
  choice(node,label,target){if(!ctx||preview())return;clockStop();active=false;event('choice',{node,label,target,ms:Math.min(1800000,Math.round(elapsed))});},
  blocked(node,label,target){event('blocked',{node,label,target});},
  finish(outcome,last){clockStop();active=false;event('finish',{outcome,node:last?.node||scene,label:last?.choice||null});},
  rejected(node,label,recoverable){clockStop();active=false;event(recoverable?'choice_rejected':'finish_error',{node,label});},
  hub(edition,release,replay,panel){if(preview())return;try{if(!ctx||ctx.edition!==String(edition)||active){clockStop();active=false;ctx=context(edition,release,replay,'hub');seq=0;}event('hub',{label:panel});}catch{}},
  action(type){event(type);},flush,
  async beforeExit(){const deadline=Date.now()+500;while(queue.length&&Date.now()<deadline){void flush();await new Promise(r=>setTimeout(r,50));}}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clockStop();if(active)event('hidden',{node:scene});void flush();}else{clockStart();if(active)event('heartbeat',{node:scene});void flush();}});
 window.addEventListener('pagehide',()=>{clockStop();if(active)event('hidden',{node:scene});void flush();});
 window.addEventListener('online',flush);
 setInterval(()=>{if(active&&!document.hidden)event('heartbeat',{node:scene});void flush();},30000);
 window.QuestAnalytics=api;
})();
