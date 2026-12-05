/* The Quest — public maintenance gate. Run in advance of quest.js and auth.js. */
(() => {
 'use strict';
 window.questMaintenanceOffline=true; // fail closed until the server responds
 const panel=document.createElement('section');
 panel.id='quest-maintenance-screen';panel.setAttribute('role','status');
 panel.innerHTML='<div class="maintenance-message"><div class="maintenance-flower" aria-hidden="true">✿</div><h1>THE QUEST</h1><p id="quest-maintenance-copy">Checking adventure availability…</p><p class="maintenance-footer">GT MSA · THE QUEST</p></div>';
 document.body.appendChild(panel);
 window.questMaintenanceReady=(async()=>{
  try{
   const cfg=window.ADVENTURE_SUPABASE_CONFIG;
   if(!cfg||!window.supabase?.createClient)throw Error('Service unavailable');
   const client=window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
   const {data,error}=await client.rpc('quest_public_site_status');
   if(error)throw error;
   if(data?.maintenance_enabled){
    // Private preview only: the admin RPC is authoritative; a URL parameter by itself is not a bypass.
    const preview=new URLSearchParams(location.search).has('preview_edition');
    if(preview){
     const {data:admin}=await client.rpc('is_quest_admin');
     if(admin===true){window.questMaintenanceOffline=false;panel.remove();return;}
    }
    document.getElementById('quest-maintenance-copy').textContent='Sorry, The Quest is offline right now. Check back in a few hours for the newest edition!';
   }else{window.questMaintenanceOffline=false;panel.remove();}
  }catch(err){
   console.warn('Unable to check Quest maintenance status:',err);
   document.getElementById('quest-maintenance-copy').textContent='The Quest is unavailable right now. Please refresh the page in a moment.';
  }
 })();
})();
