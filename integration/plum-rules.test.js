/* Run from repo root: node integration/plum-rules.test.js */
'use strict';
const assert=require('node:assert/strict');
const R=require('./plum-rules.js');
let count=0;
const test=(name,fn)=>{fn();console.log('PASS',name);count++;};
test('fresh state remains isolated on modification',()=>{
 const old=R.freshState(),next=R.enterRoom(old,'red');
 assert.deepEqual(old.visitedRooms,[]);assert.deepEqual(next.visitedRooms,['red']);
});
test('room revisits do not duplicate entries or reset memories',()=>{
 let s=R.enterRoom(R.freshState(),'red');
 s=R.visitMemory(s,'memory_fire');s=R.enterRoom(s,'blue');s=R.returnToRoom(s,'red');
 assert.deepEqual(s.visitedRooms,['red','blue']);
 assert.deepEqual(s.seenMemories,['memory_fire']);
});
test('Observe unlocks only after all three unique memories',()=>{
 let s=R.freshState();
 assert.equal(R.canObserve(s),false);
 s=R.visitMemory(s,'memory_fire');s=R.visitMemory(s,'memory_wisp');
 assert.equal(R.canObserve(s),false);
 s=R.visitMemory(s,'memory_wisp');assert.equal(s.seenMemories.length,2);
 s=R.visitMemory(s,'memory_basilisk');assert.equal(R.canObserve(s),true);
});
test('shadow choice is 20% and sticky within a run',()=>{
 let s=R.freshState(),a=R.rollShadow(s,'red_exit','hidden',0.19);
 assert.equal(a.visible,true);assert.equal(a.newRoll,true);
 const repeat=R.rollShadow(a.state,'red_exit','hidden',0.88);
 assert.equal(repeat.visible,true);assert.equal(repeat.newRoll,false);
 const b=R.rollShadow(repeat.state,'blue_solo','hidden',0.88);
 assert.equal(b.visible,false);assert.equal(b.newRoll,true);
});
test('coin pickup is idempotent',()=>{
 const one=R.pickPathCoin(R.freshState());
 const two=R.pickPathCoin(one.state);
 assert.equal(one.delta,1);assert.equal(two.delta,0);
});
test('Guild hint targets exactly one tier above official, NONE -> BASIC',()=>{
 const a=R.hintPurchase(R.freshState(),1,'NONE');
 assert.equal(a.targetTier,'BASIC');assert.equal(a.coinDelta,-1);
 const twice=R.hintPurchase(a.state,12,'NONE');
 assert.equal(twice.allowed,false);
 assert.equal(R.hintPurchase(R.freshState(),4,'LEGENDARY').reason,'MAX_TIER');
});
test('Legendary requires memories and sufficient funds, spends once',()=>{
 let s=R.freshState();
 assert.equal(R.legendaryPurchase(s,1).reason,'MISSING_MEMORIES');
 for(const m of R.MEMORIES)s=R.visitMemory(s,m);
 assert.equal(R.legendaryPurchase(s,0).reason,'NOT_ENOUGH_COINS');
 const a=R.legendaryPurchase(s,1);
 assert.equal(a.allowed,true);assert.equal(a.item,'spectral_will_o_wisp');assert.equal(a.coinDelta,-1);
 assert.equal(R.legendaryPurchase(a.state,10).reason,'ALREADY_CLAIMED');
});
test('nonfatal empty escape stays distinct from BAD',()=>{
 assert.equal(R.markEnding(R.freshState(),'EMPTY').ending,'EMPTY');
 assert.equal(R.markEnding(R.freshState(),'BAD').ending,'BAD');
});
console.log('All '+count+' Plum rules tests passed. Client tests only; server authorization still required.');
