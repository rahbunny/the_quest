/* v1.4: each run is owned by a Supabase anonymous or permanent user.
 * Supabase RPCs, not localStorage, authorize retrying and awarding items. */
(() => {
  'use strict';
  console.info('[The Quest] Replay verification repair build 2026-12-05-v2');
  const $ = id => document.getElementById(id);
  const pendingKey = 'thequest_pending_run_v14';
  let client, run, retryDeadline = 0, copied = false, failedRun = null, live = null, replayEditionId = null, allowArchiveGuest = false;
  let guestCoins=0, guestPathCoin=false;
  const archiveFiles={'autumn-01':'admin/autumn-template.json','plum-02':'admin/plum-template.json'};
  // Studio-only test wallet: never persisted, never sent to Supabase.
  const previewParams=new URLSearchParams(location.search);
  const previewStartingCoins=Math.max(0,Math.min(99,parseInt(previewParams.get('preview_coins')||'2',10)||0));
  const previewGuildTier=['NONE','BASIC','MEDIUM','GOOD','RARE','LEGENDARY'].includes((previewParams.get('preview_tier')||'RARE').toUpperCase())?(previewParams.get('preview_tier')||'RARE').toUpperCase():'RARE';
  let previewCoins=previewStartingCoins;
  let previewPurchased=false;
  let lastHint=null;
  let previewPathCoin=false;
  const previewNextTier={NONE:'MEDIUM',BASIC:'MEDIUM',MEDIUM:'GOOD',GOOD:'RARE',RARE:'LEGENDARY'};
  const api = {
    shadowEnabled:false, previewMode:false, begin, finish, claimPending, renderInventory, loadActiveEdition,
    newsletterReturn, retryRemaining, refreshRetryUI, loadStatus, restoreFailedRun, restoreCompletedRun,
    selectReplayEdition: (id, guestAllowed=false) => { replayEditionId=id; allowArchiveGuest=guestAllowed; }, clearReplayEdition: () => { replayEditionId=null; allowArchiveGuest=false; },
    currentReplayEdition: () => replayEditionId, listReplayEditions,
    isGuestReplay:()=>!!run?.isGuestReplay,
    isBlocked: () => !!failedRun && (!copied || retryRemaining()>0),
    coinBalance, buyGuildHint, collectPathCoin, cachedGuildHint:()=>lastHint?.run===run&&lastHint?lastHint.result:null, currentRun: () => run, currentRelease: () => live?.release_version ?? null,
    isReplayAttempt: () => !!(run?.isReplay || (api.previewMode && replayEditionId)),
    hasReturnedToNewsletter: () => copied, resetPreviewWallet:()=>{lastHint=null;previewCoins=previewStartingCoins;previewPurchased=false;previewPathCoin=false;window.refreshQuestCoinCounter?.({balance:previewCoins});}
  };
  window.adventureQuest=api;
  function getClient(){
    if(client)return client;
    if(!window.supabase?.createClient)throw new Error('Supabase SDK unavailable');
    const cfg=window.ADVENTURE_SUPABASE_CONFIG;
    client=window.supabase.createClient(cfg.url,cfg.publishableKey,{
      auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
    });
    return client;
  }
  window.getAdventureClient=getClient;
  const stored=()=>{try{return JSON.parse(localStorage.getItem(pendingKey)||'null')}catch{return null}};
  const save=(data)=>localStorage.setItem(pendingKey,JSON.stringify(data));
  const forget=()=>localStorage.removeItem(pendingKey);
  async function loadActiveEdition(){
    await window.questMaintenanceReady;
    const draftId=new URLSearchParams(location.search).get('preview_edition');
    if(!draftId && window.questMaintenanceOffline)throw new Error('The Quest is temporarily offline.');
    if(live)return live;
    if(draftId){
      const {data,error}=await getClient().rpc('quest_preview_edition',{p_edition_id:draftId});
      if(error)throw new Error('Private preview unavailable: '+error.message);
      if(!data?.config?.nodes)throw new Error('No saved Studio draft to preview');
      live=data;api.previewMode=true;window.applyLiveEdition?.(data);
      const banner=document.createElement('div');banner.className='studio-preview-banner';
      banner.textContent=`PRIVATE STUDIO PREVIEW · Test wallet: ${previewStartingCoins} coin(s) · Test Guild: ${previewGuildTier} · Nothing is saved`;
      window.refreshQuestCoinCounter?.({balance:previewCoins});
      document.body.prepend(banner);
      return live;
    }
    const {data,error}=await getClient().rpc('quest_get_live_edition');
    if(error){console.warn('Quest Studio publishing not installed; using original Autumn engine:',error.message);return null;}
    if(data?.config?.nodes){live=data;window.applyLiveEdition?.(data);}
    return live;
  }
  async function coinBalance(){
    if(run?.isGuestReplay)return {balance:guestCoins,guest:true};
    if(api.previewMode)return {balance:previewCoins,preview:true};
    const {data,error}=await getClient().rpc('quest_coin_balance');
    if(error)throw error;
    window.refreshQuestCoinCounter?.(data);
    return data;
  }
  async function buyGuildHint(choices){
    if(run?.isGuestReplay)throw new Error('Guild hints require a saved adventurer rank.');
    if(!run?.live)throw new Error('A published adventure is required.');
    if(api.previewMode){
      const conf=live?.config?.guild_coins||{};
      const price=Math.max(1,Math.min(25,Number(conf.price)||1));
      const target=previewNextTier[previewGuildTier];
      if(!target)throw new Error('LEGENDARY is the highest Guild tier; there is no higher hint.');
      if(lastHint?.run===run)return {...lastHint.result,balance:previewCoins,already_purchased:true};
      if(!String(conf.hints?.[target]||'').trim())throw new Error('This next-tier hint is not available yet. No coins spent.');
      if(previewCoins<price)throw new Error('Visit the Guild later when you have coins for a hint.');
      previewCoins-=price;
      previewPurchased=true;
      window.refreshQuestCoinCounter?.({balance:previewCoins});
      const result={preview:true,target_tier:target,hint:conf.hints[target],balance:previewCoins};lastHint={run,result};return result;
    }
    const {data,error}=await getClient().rpc('quest_buy_guild_hint',{
      p_run:run.id,p_secret:run.secret,p_choices:choices
    });
    if(error){if(error.message.includes('This hint has not been written'))throw new Error('This next-tier hint is not available yet. No coins spent.');throw error;}
    lastHint={run,result:data};return data;
  }
  async function collectPathCoin(choices){
    if(run?.isGuestReplay){
      const awarded=!guestPathCoin;
      if(awarded){guestCoins++;guestPathCoin=true;}
      window.refreshQuestCoinCounter?.({balance:guestCoins});
      return {awarded,already_collected:!awarded,balance:guestCoins,guest:true};
    }
    if(!run?.live)throw new Error('Start a published adventure first.');
    if(api.previewMode){
      const awarded=!previewPathCoin;
      if(awarded){previewCoins++;previewPathCoin=true;}
      window.refreshQuestCoinCounter?.({balance:previewCoins});
      return {awarded,already_collected:!awarded,balance:previewCoins};
    }
    const {data,error}=await getClient().rpc('quest_collect_plum_coin',{
      p_run:run.id,p_secret:run.secret,p_choices:choices
    });
    if(error)throw error;
    window.refreshQuestCoinCounter?.(data);
    return data;
  }
  function retryRemaining(){return Math.max(0,retryDeadline-Date.now());}
  function syncFailed(data){
    if(data?.last_outcome==='perished' && data.run_id){
      failedRun={id:data.run_id,secret:data.run_secret,legacy:!!data.legacy};
      copied=!!data.link_copied;
      retryDeadline=data.retry_at?new Date(data.retry_at).getTime():0;
    }else{failedRun=null;copied=false;retryDeadline=0;}
    refreshRetryUI();
  }
  async function loadStatus(){
    // The live-edition status must not restore a different story into an archive run.
    if(replayEditionId || run?.isReplay)return null;
    const {data:{user}}=await getClient().auth.getUser();
    if(!user)return null;
    await loadActiveEdition();
    if(api.previewMode)return {has_identity:true,completed:false,blocked:false};
    const {data,error}=await getClient().rpc(live?'quest_live_status':'quest_player_status');
    if(error)throw error;
    if(api.previewMode)return {has_identity:true,completed:false,blocked:false};
    syncFailed(data);
    // When signed in, silently credit a verified previous-edition player once.
    // Failure to fetch coins must never block logging in or replay.
    coinBalance().catch(err=>console.warn('[The Quest] Returning-player coin check:',err.message));
    return data;
  }
  function restoreCompletedRun(data){
    if(!data?.completed || !data.winning_outcome) return false;
    if(typeof state==='undefined')return false;
    state.outcome=data.winning_outcome;
    state.restoredCompletion=true;
    state.decisions=0;
    state.startedAt=Date.now();
    state.completedAt=state.startedAt;
    state.user=window.adventureAuth?.profileUser || {username:'Traveler'};
    if(typeof openHub==='function'){
      openHub();
      return true;
    }
    return false;
  }
  function restoreFailedRun(data){
    if(data?.last_outcome!=='perished' || !data?.run_id)return false;
    if(typeof state==='undefined')return false;
    state.outcome='perished';state.decisions=0;
    state.startedAt=Date.now();state.completedAt=Date.now();
    state.user=window.adventureAuth?.profileUser || {username:'Traveler'};
    if(typeof openHub==='function'){
      openHub();showHubPanel('share');
      return true;
    }
    return false;
  }
  async function listReplayEditions(){
    const {data,error}=await getClient().rpc('quest_player_replay_editions');
    if(error)throw error;
    return Array.isArray(data)?data:[];
  }
  async function beginGuestReplay(editionId){
    // The database catalog, not a URL or filename, decides which editions are archived.
    const {data,error}=await getClient().from('editions').select('id,status').eq('id',editionId).maybeSingle();
    if(error)throw error;
    if(data?.status!=='archived')throw new Error('Guest replay is only available for past editions.');
    if(!/^[a-z0-9-]+$/.test(editionId))throw new Error('Invalid edition.');
    const path=archiveFiles[editionId]||'editions/'+editionId+'/archive.json';
    const response=await fetch(path,{cache:'no-cache'});
    if(!response.ok)throw new Error('This edition’s guest replay is not available yet.');
    const config=await response.json();
    if(!config?.start_node || !config.nodes?.[config.start_node])throw new Error('Archive story is incomplete.');
    const snapshot={edition_id:editionId,release_version:'guest-archive',config};
    const chance=Number(config.appearance?.shadow_fight_chance??0.1);
    window.applyLiveEdition?.(snapshot);
    live=snapshot;
    guestCoins=0;guestPathCoin=false;lastHint=null;
    run={id:null,secret:null,shadowEnabled:Math.random()<chance,live:true,isReplay:true,isGuestReplay:true};
    api.shadowEnabled=run.shadowEnabled;
    window.refreshQuestCoinCounter?.({balance:guestCoins});
    return run;
  }
  async function begin(){
    await window.questMaintenanceReady;
    // Preview is deliberately account-free on the player side.
    // The draft is retrieved through the existing private Studio authorization.
    if(new URLSearchParams(location.search).has('preview_edition')){
      await loadActiveEdition();
      if(!api.previewMode)throw new Error('Could not load private preview');
      previewCoins=previewStartingCoins;previewPurchased=false;previewPathCoin=false;
      window.refreshQuestCoinCounter?.({balance:previewCoins});
      run={id:'preview',secret:'preview',shadowEnabled:true,live:true,isReplay:false};
      api.shadowEnabled=true;return run;
    }
    if(window.questMaintenanceOffline)throw new Error('The Quest is temporarily offline.');
    const {data:{user},error:authError}=await getClient().auth.getUser();
    if(authError && !/session missing/i.test(authError.message||'') && !(replayEditionId&&allowArchiveGuest))throw authError;
    if(replayEditionId){
      // Preserve the official replay path for eligible players. All other archive
      // visitors get an isolated, non-saving guest run (no anonymous signup).
      if(allowArchiveGuest){
        const eligible=user && !authError ? await listReplayEditions().then(editions=>editions.some(e=>e.edition_id===replayEditionId)).catch(err=>{console.warn('Saved replay eligibility unavailable; opening guest replay:',err.message);return false;}) : false;
        if(!eligible)return beginGuestReplay(replayEditionId);
      }
      if(!user)throw new Error('Choose your adventurer name first.');
      // Replay uses an explicit server-authorized published snapshot of the chosen edition.
      const {data,error}=await getClient().rpc('quest_begin_replay',{p_edition_id:replayEditionId});
      if(error)throw error;
      if(!data?.config?.nodes)throw new Error('Replay edition has no published story');
      live={edition_id:data.edition_id,release_version:data.release_version,config:data.config};
      window.applyLiveEdition?.(live);
      run={id:data.run_id,secret:data.run_secret,shadowEnabled:!!data.shadow_enabled,live:true,isReplay:true};
      api.shadowEnabled=run.shadowEnabled;
      coinBalance().catch(()=>{});
      return run;
    }
    if(!user)throw new Error('Choose your adventurer name first.');
    await loadActiveEdition();
    if(api.previewMode){run={id:'preview',secret:'preview',shadowEnabled:true,live:true,isReplay:false};api.shadowEnabled=true;return run;}
    const status=await loadStatus();
    if(status?.completed){
      restoreCompletedRun(status);
      throw new Error('This edition is already complete. Your prize is in your inventory.');
    }
    if(status?.blocked){
      restoreFailedRun(status);
      throw new Error(copied?'Your two-minute retry timer is still running.':'Visit the newsletter using the button before retrying.');
    }
    const {data,error}=await getClient().rpc(live?'quest_begin_live':'start_guest_quest');
    if(error)throw error;
    if(live && data.config){live={...live,config:data.config,release_version:data.release_version};window.applyLiveEdition?.(live);}
    run={id:data.run_id,secret:data.run_secret,shadowEnabled:!!data.shadow_enabled,live:!!live,isReplay:false,retryAfterNewsletter:status?.last_outcome==='perished'&&!!status?.link_copied};
    api.shadowEnabled=run.shadowEnabled;
    return run;
  }
  // Mirror the published-path checks locally for actionable errors. The server
  // remains authoritative and verifies every path independently.
  function validateLivePath(choices){
    const nodes=live?.config?.nodes;
    if(!nodes || !Array.isArray(choices))throw new Error('Published story data is not loaded.');
    let expected=live.config.start_node;
    let ending=null;
    for(let i=0;i<choices.length;i++){
      const step=choices[i];
      if(step.node!==expected){
        console.warn('[The Quest] Scene mismatch', {step:i+1,expected,received:step.node,path:choices});
        throw new Error(`Recorded path mismatch at step ${i+1}. Please restart this attempt.`);
      }
      const scene=nodes[expected];
      if(!scene)throw new Error(`Story scene is missing at step ${i+1}.`);
      const selected=(scene.choices||[]).find(choice=>choice.label===step.choice);
      if(!selected)throw new Error(`Recorded choice is missing at step ${i+1}. Please restart this attempt.`);
      if(selected.shadow && !run.shadowEnabled)throw new Error('Hidden route unavailable on this attempt.');
      const target=selected.target||'';
      if(target.startsWith('!'))ending=target.slice(1);
      else{
        expected=target;
        if(!nodes[expected])throw new Error(`Destination scene is missing at step ${i+1}.`);
        ending=nodes[expected].ending||null;
      }
      if(ending && i!==choices.length-1)throw new Error(`Recorded choices continue after the ending at step ${i+1}.`);
    }
    if(!ending)throw new Error('This attempt has not reached a valid ending.');
    return ending;
  }
  async function finish(choices){
    await window.questMaintenanceReady;
    if(window.questMaintenanceOffline)throw new Error('The Quest is temporarily offline.');
    if(!run)throw new Error('No active run');
    if(api.previewMode){
      const nodes=live.config.nodes;
      let current=live.config.start_node;
      let ending=null;
      for(let i=0;i<choices.length;i++){
        const step=choices[i];if(step.node!==current)throw new Error('Preview path is invalid');
        const choice=nodes[current]?.choices?.find(x=>x.label===step.choice);
        if(!choice)throw new Error('Preview choice missing');
        if(choice.target.startsWith('!'))ending=choice.target.slice(1);
        else{current=choice.target;ending=nodes[current]?.ending||null;}
        if(ending && i!==choices.length-1)throw new Error('Preview continued after ending');
      }
      if(!ending)throw new Error('Preview run has no ending');
      if(live.config.title==='Plum Blossom Prism'&&ending==='legendary'){if(previewCoins<1)throw new Error('PLUM_SLOT_NO_COIN: You need one Guild coin');previewCoins--;window.refreshQuestCoinCounter?.({balance:previewCoins});}
      if(ending==='perished' && !run?.isReplay){failedRun={id:'preview',secret:'preview',legacy:false};copied=false;retryDeadline=0;}
      return ending;
    }
    if(run?.isGuestReplay){
      const ending=validateLivePath(choices);
      if(live.config.title==='Plum Blossom Prism' && ending==='legendary'){
        if(guestCoins<1)throw new Error('PLUM_SLOT_NO_COIN: You need one Guild coin');
        guestCoins--;window.refreshQuestCoinCounter?.({balance:guestCoins});
      }
      // Never create a server run, claim a collectible, or change a retry timer.
      return ending;
    }
    if(run.live){validateLivePath(choices);}
    const {data,error}=await getClient().rpc(run.live?'quest_finish_live':'finish_guest_quest',{
      p_run:run.id,p_secret:run.secret,p_choices:choices
    });
    if(error)throw error;
    save({run_id:run.id,secret:run.secret,outcome:data.outcome,live:run.live});
    const claimed=await claimPending();
    if(!claimed)console.warn('Run completed; claim pending; it can be retried on next visit.');
    if(data.outcome==='perished' && !run?.isReplay){
      failedRun={id:run.id,secret:run.secret,legacy:!run.live};copied=false;retryDeadline=0;
    }else syncFailed(null);
    return data.outcome;
  }
  async function claimPending(){
    if(api.previewMode||run?.isGuestReplay)return null;
    const p=stored();if(!p)return null;
    const {data:{user}}=await getClient().auth.getUser();
    if(!user)return null;
    const {data,error}=await getClient().rpc(p.live?'quest_claim_live':'claim_guest_quest',{
      p_run:p.run_id,p_secret:p.secret
    });
    if(error){console.error('Claim pending:',error);return null;}
    // Coins are granted through verified email + saved runs, not story choices.
    coinBalance().catch(()=>{});
    forget();
    return data;
  }
  // Records a deliberate click on the newsletter-return link. This proves the
  // action was clicked, not that the player read the external newsletter.
  async function newsletterReturn(){
    if(!failedRun)throw new Error('No failed run available');
    if(api.previewMode){copied=true;retryDeadline=Date.now();refreshRetryUI();return {preview:true};}
    const functionName=failedRun.legacy?'quest_newsletter_return_legacy':'quest_newsletter_return_live';
    const {data,error}=await getClient().rpc(functionName,{
      p_run:failedRun.id,p_secret:failedRun.secret
    });
    if(error)throw error;
    copied=true;retryDeadline=new Date(data.retry_at).getTime();
    refreshRetryUI();return data;
  }
  function refreshRetryUI(){
    const panel=$('retry-panel'),clock=$('retry-clock'),btn=$('retry-button');
    if(!panel||!clock||!btn)return;
    let seconds=Math.ceil(retryRemaining()/1000);
    clock.textContent=copied?
      `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`:'02:00';
    if(btn.dataset.busy==='true'){btn.disabled=true;return;}
    btn.disabled=copied&&retryRemaining()>0;
    btn.textContent=!copied?'VISIT NEWSLETTER TO UNLOCK':seconds?'WAIT TO RETRY':'TRY AGAIN';
    const p=panel.querySelector('p');
    if(p)p.textContent=!copied?'Visit the newsletter using the button to begin the two-minute cooldown.':
      seconds?'The forest will reopen when your timer expires.':'Your next adventure is unlocked!';
  }
  async function renderInventory(body){
    const esc=s=>String(s||'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
    if(run?.isGuestReplay){body.innerHTML='<p>Guest replay results are not saved to inventory.</p>';return;}
    if(api.previewMode){body.innerHTML='<p>Studio preview only — no real inventory changes are made.</p>';return;}
    let items=[],notice='Saved permanently in your Supabase adventurer inventory.';
    try{
      await claimPending();
      const {data:{user}}=await getClient().auth.getUser();
      if(!user)notice='Choose a username to view your inventory.';
      else{
        const {data:rows,error:e}=await getClient().from('player_inventory').select('collectible_id').eq('player_id',user.id);
        if(e)throw e;
        const ids=(rows||[]).map(x=>x.collectible_id);
        if(ids.length){const {data:catalog,error:ce}=await getClient().from('collectibles').select('id,title,tier,image_path,edition_id').in('id',ids);
          if(ce)throw ce;items=catalog||[];}
        if(user.is_anonymous)notice='Items are saved to this browser’s anonymous player. Add email and password to retain them across devices.';
      }
    }catch(e){notice='Inventory could not load: '+e.message;}
    if(!body.isConnected||$('hub-modal')?.dataset.panel!=='inventory')return;
    const activeId=typeof ACTIVE_EDITION_ID==='string'?ACTIVE_EDITION_ID:'autumn-01';
    const activeTiers=['BASIC','MEDIUM','GOOD','RARE','LEGENDARY'];
    const active=items.filter(item=>item.edition_id===activeId);
    const other=items.filter(item=>item.edition_id!==activeId);
    const itemCard=item=>`<div class="inventory-tile unlocked"><span class="inventory-tier">${esc(item.tier)}</span><img src="${esc(artUrl(item.image_path))}" alt="${esc(item.title)}"><span class="inventory-label">${esc(item.title)}</span><small>${esc(item.edition_id)}</small></div>`;
    const tiles=activeTiers.map(tier=>{
      const item=active.find(x=>x.tier===tier);
      return item?itemCard(item):`<div class="inventory-tile locked"><span class="inventory-tier">${tier}</span><span class="inventory-lock">?</span><span class="inventory-label">Not collected</span></div>`;
    }).join('');
    body.innerHTML=`<p>${esc(uiCopy('inventory','heading','YOUR INVENTORY'))}</p><p class="mini-meta" id="inventory-coin-balance">🪙 Loading coin balance…</p><p class="mini-meta">Current edition: ${esc(activeId)}</p><div class="inventory-grid">${tiles}</div>${other.length?'<h3>Previous adventures</h3><div class="inventory-grid">'+other.map(itemCard).join('')+'</div>':''}<p class="mini-meta">${esc(notice)}</p>`;
    try{const wallet=await coinBalance();const label=$('inventory-coin-balance');if(label&&label.isConnected)label.textContent=`🪙 Guild coins: ${wallet.balance}`;}catch(e){const label=$('inventory-coin-balance');if(label&&label.isConnected)label.textContent='Coin balance unavailable.';}
  }
  setInterval(refreshRetryUI,1000);
})();
