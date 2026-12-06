/* Plum Blossom Prism rules — isolated, side-effect-free draft.
   NOT authorization: Supabase RPCs must validate balances, run ownership and shadow rolls.
   No changes to the Autumn Castle runtime occur by importing this file. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.PlumRules=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
  'use strict';
  const MEMORIES=['memory_fire','memory_wisp','memory_basilisk'];
  const TIERS=['NONE','BASIC','MEDIUM','GOOD','RARE','LEGENDARY'];
  const VALID_ROUTES=new Set(['red','blue','purple','hidden']);
  const SHADOW_RATE=0.20;
  function freshState(){
    return {visitedRooms:[],seenMemories:[],shadowRolls:{},pickedPathCoin:false,
      hintBought:false,coinsSpentOnLegendary:false,ending:null};
  }
  function normalize(data){
    const s=data&&typeof data==='object'?data:{};
    return {
      visitedRooms:[...new Set((s.visitedRooms||[]).filter(x=>VALID_ROUTES.has(x)))],
      seenMemories:[...new Set((s.seenMemories||[]).filter(x=>MEMORIES.includes(x)))],
      shadowRolls:{...(s.shadowRolls||{})},
      pickedPathCoin:!!s.pickedPathCoin,hintBought:!!s.hintBought,
      coinsSpentOnLegendary:!!s.coinsSpentOnLegendary,
      ending:s.ending||null
    };
  }
  function enterRoom(state,room){
    if(!VALID_ROUTES.has(room))throw Error('Unknown room');
    const s=normalize(state);if(!s.visitedRooms.includes(room))s.visitedRooms.push(room);return s;
  }
  function returnToRoom(state,room){return enterRoom(state,room);}
  function visitMemory(state,memory){
    if(!MEMORIES.includes(memory))throw Error('Unknown memory');
    const s=normalize(state);
    if(!s.seenMemories.includes(memory))s.seenMemories.push(memory);
    return s;
  }
  function canObserve(state){return MEMORIES.every(m=>normalize(state).seenMemories.includes(m));}
  function shadowKey(nodeId,choiceId){
    if(!/^[a-z0-9_-]+$/i.test(nodeId)||!/^[a-z0-9_-]+$/i.test(choiceId))throw Error('Invalid shadow choice id');
    return nodeId+':'+choiceId;
  }
  function rollShadow(state,nodeId,choiceId,random){
    const s=normalize(state),key=shadowKey(nodeId,choiceId);
    if(Object.prototype.hasOwnProperty.call(s.shadowRolls,key))return {state:s,visible:!!s.shadowRolls[key],newRoll:false};
    if(typeof random!=='number'||random<0||random>=1)throw Error('Expected random float in [0,1)');
    s.shadowRolls[key]=random<SHADOW_RATE;
    return {state:s,visible:s.shadowRolls[key],newRoll:true};
  }
  function pickPathCoin(state){
    const s=normalize(state);
    if(s.pickedPathCoin)return {state:s,delta:0,alreadyCollected:true};
    s.pickedPathCoin=true;return {state:s,delta:1,alreadyCollected:false};
  }
  function nextTier(tier){
    const i=TIERS.indexOf(String(tier||'NONE').toUpperCase());
    return i<0||i>=TIERS.length-1?null:TIERS[i+1];
  }
  function hintPurchase(state,balance,officialTier,price=1){
    const s=normalize(state),target=nextTier(officialTier);
    if(!target)return {state:s,allowed:false,reason:'MAX_TIER'};
    if(s.hintBought)return {state:s,allowed:false,reason:'ALREADY_PURCHASED'};
    if(!Number.isInteger(balance)||balance<price||!Number.isInteger(price)||price<1)return {state:s,allowed:false,reason:'NOT_ENOUGH_COINS'};
    s.hintBought=true;
    return {state:s,allowed:true,coinDelta:-price,targetTier:target};
  }
  function legendaryPurchase(state,balance){
    const s=normalize(state);
    if(!canObserve(s))return {state:s,allowed:false,reason:'MISSING_MEMORIES'};
    if(s.coinsSpentOnLegendary)return {state:s,allowed:false,reason:'ALREADY_CLAIMED'};
    if(!Number.isInteger(balance)||balance<1)return {state:s,allowed:false,reason:'NOT_ENOUGH_COINS'};
    s.coinsSpentOnLegendary=true;
    return {state:s,allowed:true,coinDelta:-1,item:'spectral_will_o_wisp'};
  }
  function markEnding(state,ending){
    const valid=['BAD','BASIC','MEDIUM','GOOD','RARE','LEGENDARY','EMPTY'];
    if(!valid.includes(ending))throw Error('Invalid ending');
    const s=normalize(state);s.ending=ending;return s;
  }
  return Object.freeze({MEMORIES,TIERS,SHADOW_RATE,freshState,normalize,enterRoom,returnToRoom,
    visitMemory,canObserve,shadowKey,rollShadow,pickPathCoin,nextTier,
    hintPurchase,legendaryPurchase,markEnding});
});
