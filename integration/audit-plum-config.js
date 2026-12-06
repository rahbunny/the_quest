/* Validate a Plum Blossom Prism edition JSON file before Studio import.
   Usage: node integration/audit-plum-config.js path/to/plum-blossom-template.json
   This audits CONTENT, not server authorization or publication safety. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const validate=(config)=>{
  const errors=[],warnings=[];
  if(!config||typeof config!=='object')return {errors:['Invalid config'],warnings};
  const nodes=config.nodes||{}, ids=new Set(Object.keys(nodes));
  if(ids.size<20)errors.push('Expected full four-path story (at least 20 nodes).');
  if(!ids.has(config.start_node))errors.push('Missing start node '+config.start_node);
  const endings=new Set(['perished','basic','medium','good','rare','legendary']);
  const special=new Set(['special__coin','special__hint','special__empty_escape']);
  let shadowCount=0;
  for(const [nodeId,node] of Object.entries(nodes)){
    if(!node.description)warnings.push(nodeId+': missing dialogue');
    if(!node.presentation?.background)warnings.push(nodeId+': missing approved background');
    if(!Array.isArray(node.choices)||!node.choices.length)warnings.push(nodeId+': no choices');
    for(const ch of node.choices||[]){
      const dest=String(ch.target||'');
      if(!ids.has(dest)&&!special.has(dest)&&!(dest.startsWith('!')&&endings.has(dest.slice(1))))errors.push(nodeId+': invalid destination '+dest);
      if(ch.shadow){
        shadowCount++;
        if(Math.abs(Number(ch.shadow_chance)-.2)>0.000001)warnings.push(nodeId+': shadow choice '+ch.label+' must have 20% chance');
      }
      if(ch.plum_requires==='all_three' && nodeId!=='hidden_memories' && nodeId!=='hidden_observe')
        warnings.push(nodeId+': confirm memory prerequisite on '+ch.label);
      if(ch.plum_action==='empty_escape' && dest==='!perished')errors.push(nodeId+': empty-handed escape cannot use BAD ending');
      if(ch.plum_action==='spectral_reward' && dest!=='!legendary')errors.push(nodeId+': spectral companion must be LEGENDARY');
      if(ch.plum_action==='@coin' && dest!=='special__coin')errors.push(nodeId+': coin pickup must use special action');
      if(ch.plum_action==='@hint' && dest!=='special__hint')errors.push(nodeId+': Guild hint must use special action');
    }
  }
  if(shadowCount<3)warnings.push('Expected multiple independent shadow entrances');
  const memory=nodes.hidden_memories;
  if(!memory)errors.push('Missing shared memory menu');
  else{
    const targets=new Set((memory.choices||[]).map(x=>x.target));
    for(const id of ['memory_fire','memory_wisp','memory_basilisk','hidden_observe'])if(!targets.has(id))errors.push('Hidden memory menu missing '+id);
  }
  const observe=nodes.hidden_observe;
  if(!observe)errors.push('Missing Observation Room');
  else{
    const acts=new Set((observe.choices||[]).map(x=>x.plum_action));
    for(const a of ['tablet_reward','spectral_reward','glass_observe_death'])if(!acts.has(a))errors.push('Observation Room missing '+a);
  }
  const memObserve=(nodes.hidden_memories?.choices||[]).find(c=>c.target==='hidden_observe');
  if(memObserve?.plum_requires!=='all_three')errors.push('Observe choice missing server-verified all_three prerequisite');
  const leg=(nodes.hidden_observe?.choices||[]).find(c=>c.plum_action==='spectral_reward');
  if(leg?.plum_requires!=='all_three')warnings.push('Legendary should explicitly require all three memories');
  if(config.plum_logic?.server_required!==true)errors.push('Must require server-authoritative mechanics');
  if(config.plum_logic?.unpublished!==true)errors.push('Template must remain unpublished');
  const paths=config.theme?.scenes||{};
  for(const p of Object.values(paths))if(typeof p==='string'&&!p.startsWith('assets/plum-blossom-prism/'))warnings.push('Review scene asset path '+p);
  const chars=config.theme?.characters||{};
  if(chars.traveler && !String(chars.traveler).includes('traveler'))errors.push('Traveler art path is not original Traveler asset');
  return {errors,warnings,stats:{nodes:ids.size,shadowChoices:shadowCount,endingTypes:Object.keys(config.rewards||{}).length}};
};
if(require.main===module){
  const file=process.argv[2];
  if(!file){console.error('Provide the Studio template JSON path.');process.exit(2);}
  const result=validate(JSON.parse(fs.readFileSync(path.resolve(file),'utf8')));
  console.log(JSON.stringify(result,null,2));
  process.exit(result.errors.length?1:0);
}
module.exports={validate};
