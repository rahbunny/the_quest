/*
  AUTUMN ADVENTURE — branching adventure prototype
  The monthly adventure is data-driven: edit EDITION.nodes and EDITION.outcomes.
  The hidden shadow encounter is rolled once per run (10% by default).
  Add ?shadow=1 to the URL to force the rare encounter for testing only.
*/
let EDITION = {
  title: 'The Autumn Castle',
  shadowRouteChance: 0.10,
  nodes: {
    start: {
      location: 'THE FOREST FORK', title: 'Three paths beneath the leaves',
      description: 'The autumn forest parts before you. One trail is dim and overgrown, another glows in the afternoon light. Behind you, the road home is already fading.',
      answers: [
        { label: 'Take the shaded path', next: 'shaded_path' },
        { label: 'Follow the bright path', next: 'bright_path' },
        { label: 'Turn around and leave', ending: 'perished', deathScene: {title:'Homesick Already?',text:"Really? Homesick? It's been less than a minute... read Surah Mulk tn gang.",image:'assets/traveler-walk1.png',animation:'walk-away',duration:3500} }
      ]
    },
    shaded_path: {
      location: 'THE SHADED PATH', title: 'A figure among the trees',
      description: 'The light thins beneath the branches. Ahead, a gnoll stands in the path. You could approach, ignore him, or hurry toward the brighter trail.',
      answers: [
        { label: 'Approach the tree gnoll', next: 'tree_gnoll' },
        { label: 'Ignore him and keep walking', ending: 'perished' },
        { label: 'Dart away toward the bright path', next: 'bright_path' }
      ]
    },
    tree_gnoll: {
      location: 'THE GNOLL’S CLEARING', title: 'The gnoll blocks your way',
      description: 'The gnoll watches you carefully. He offers a riddle, but there may be another way past him. (Some encounters are rarer than others.)',
      answers: [
        { label: 'Answer his riddle', next: 'riddle_success' },
        { label: 'Give the wrong answer', ending: 'perished' }
      ],
      shadowAnswer: { label: 'Fight the gnoll', next: 'puppy_cave', shadowOnly: true }
    },
    riddle_success: {
      location: 'BEYOND THE CLEARING', title: 'The gnoll lets you pass',
      description: 'Your answer satisfies the gnoll. He steps aside, revealing three possible destinations. But the cave is not what it seems...',
      answers: [
        { label: 'Head toward the castle', next: 'castle' },
        { label: 'Follow the sound of water', next: 'river' },
        { label: 'Enter the cave', next: 'empty_cave' }
      ]
    },
    empty_cave: {
      location: 'THE EMPTY CAVE', title: 'Something stirs in the dark',
      description: 'The cave is empty. Before you can turn back, another gnoll emerges from the shadows and crushes you beneath its weight.',
      answers: [], ending: 'perished'
    },
    puppy_cave: {
      location: 'THE HIDDEN CAVE', title: 'A tiny chorus of whimpers',
      description: 'You overcome the gnoll and discover a hidden den. A litter of puppies huddles together in the warm straw. What will you do?',
      answers: [
        { label: 'Rescue the puppies and take them with you', ending: 'legendary' },
        { label: 'Leave them and continue onward', next: 'after_puppies' },
        { label: 'Kill the puppies', ending: 'perished' }
      ]
    },
    after_puppies: {
      location: 'OUTSIDE THE CAVE', title: 'The path continues',
      description: 'You leave the puppies undisturbed and step back into the autumn air. The castle rises to one side, while the river winds through the trees on the other.',
      answers: [
        { label: 'Continue toward the castle', next: 'castle' },
        { label: 'Make your way to the river', next: 'river' }
      ]
    },
    bright_path: {
      location: 'THE BRIGHT PATH', title: 'Sunlight through the canopy',
      description: 'The trees thin and golden light spills across the trail. You hear a river nearby and spot a strange plant growing beside the path.',
      answers: [
        { label: 'Dip your toes in the river', next: 'river' },
        { label: 'Drink from the strange plant', ending: 'perished' },
        { label: 'Bathe and follow the path onward', next: 'bathing' }
      ]
    },
    bathing: {
      location: 'THE CLEARING', title: 'A place to catch your breath',
      description: 'Refreshed, you reach a clearing where the castle road branches away from a dark stretch of forest.',
      answers: [
        { label: 'Head toward the castle', next: 'castle' },
        { label: 'Wander back into the forest', ending: 'perished' }
      ]
    },
    river: {
      location: 'THE RIVERBANK', title: 'The river’s offerings',
      description: 'Clear water runs over smooth stones. A glimmer catches your eye beneath the surface. Nearby, a fish struggles and a turtle has become caught on a hook.',
      answers: [
        { label: 'Reach for the shiny golden pebble', ending: 'basic' },
        { label: 'Kick away the fish', ending: 'perished' },
        { label: 'Help the hooked turtle', ending: 'medium' }
      ]
    },
    castle: {
      location: 'THE CASTLE', title: 'The castle doors stand open',
      description: 'You arrive at the castle. From within, you hear footsteps, clattering dishes, and the restless sounds of horses in the stables. Where will you go?',
      answers: [
        { label: 'Sneak into the throne room', ending: 'perished' },
        { label: 'Scout the stables', ending: 'rare' },
        { label: 'Raid the kitchen', ending: 'good' }
      ]
    }
  },
  outcomes: {
    perished: { tier: 'BAD', title: 'You have perished', item: 'No item collected', icon: '☠', description: 'The forest has claimed another adventurer. Share the newsletter with a friend and return for another attempt after the cooldown.' },
    basic: { tier: 'BASIC', title: 'Simple but sufficient', item: 'Golden Pebble', icon: '◆', description: 'A little treasure, found by keeping your eyes open. Simple, but sufficient.' },
    medium: { tier: 'MEDIUM', title: 'Well-deserved', item: 'Seashell', icon: '🐚', description: 'A kind choice brought you a well-earned keepsake from the river.' },
    good: { tier: 'GOOD', title: 'Interesting!', item: 'Cookies', icon: '✦', description: 'A sweet reward for a bold little castle raid.' },
    rare: { tier: 'RARE', title: 'Unique!', item: 'Horse', icon: '♞', description: 'You found the stables and earned a remarkable companion.' },
    legendary: { tier: 'LEGENDARY', title: 'Holy smokes', item: 'Puppies', icon: '♥', description: 'The secret shadow route led you to a litter of puppies. You rescued them and uncovered the legendary reward!' }
  }
};

// v1.5: Quest Studio public snapshots. Existing hard-coded Autumn stays as a
// fallback until an admin explicitly publishes their first edition.
let ACTIVE_EDITION_ID='autumn-01';
let ACTIVE_STUDIO_CONFIG=null;
function artUrl(path){
 if(!path)return '';
 const s=String(path);
 if(/^https:\/\//.test(s)||s.startsWith('assets/'))return s;
 return s;
}
function rewardArt(tier){
 return artUrl(ACTIVE_STUDIO_CONFIG?.rewards?.[tier]?.image||`assets/reward-${tier}.png`);
}
function uiCopy(section,key,fallback){
 return ACTIVE_STUDIO_CONFIG?.ui_text?.[section]?.[key] || fallback;
}
function applyLiveEdition(payload){
 if(!payload?.config?.nodes)return;
 const data=payload.config;
 ACTIVE_EDITION_ID=payload.edition_id;
 ACTIVE_STUDIO_CONFIG=data;
 document.body.classList.add('studio-live-edition');
 document.body.classList.toggle('plum-live-edition', /plum blossom prism/i.test(data.title||''));
 EDITION.title=data.title||EDITION.title;
 EDITION.shadowRouteChance=Number(data.appearance?.shadow_fight_chance??0.1);
 EDITION.nodes={};
 for(const [key,node] of Object.entries(data.nodes)){
  const answers=(node.choices||[]).filter(choice=>!choice.shadow).map(choice=>({
   label:choice.label,deathScene:choice.deathScene||null,...(choice.target?.startsWith('!')?{ending:choice.target.slice(1)}:{next:choice.target})
  }));
  const shadows=(node.choices||[]).filter(choice=>choice.shadow);
  EDITION.nodes[key]={location:node.location||key,title:node.title,description:node.description,
   answers,...(node.ending?{ending:node.ending,deathScene:node.deathScene||null}:{}),
   shadowAnswers:shadows.map(choice=>({label:choice.label,deathScene:choice.deathScene||null,...(choice.target.startsWith('!')?{ending:choice.target.slice(1)}:{next:choice.target})})),
   guild_encounter:!!node.guild_encounter,presentation:node.presentation||{}};
 }
 EDITION.outcomes={};
 for(const tier of ['perished','basic','medium','good','rare','legendary']){
  const old={perished:'☠',basic:'◆',medium:'🐚',good:'✦',rare:'♞',legendary:'♥'}[tier];
  EDITION.outcomes[tier]={tier:tier==='perished'?'BAD':tier.toUpperCase(),
   title:data.outcomes?.[tier]?.title||tier.toUpperCase(),
   item:data.rewards?.[tier]?.name||data.outcomes?.[tier]?.item||'No item collected',
   description:data.outcomes?.[tier]?.description||'',icon:old};
 }
 document.title=`${EDITION.title} — The Quest`;
 document.querySelector('.home-copy h1').textContent=EDITION.title;
 const sub=document.querySelector('.home-copy .intro');if(sub)sub.textContent=uiCopy('opening','subtitle',sub.textContent);
 const start=$('start-btn');if(start)start.textContent=uiCopy('opening','start_button','ENTER THE FOREST');
 const tip=document.querySelector('.question-panel .hint');if(tip)tip.textContent=uiCopy('questions','choice_hint',tip.textContent);
 const lantern=document.querySelector('#transition p');if(lantern)lantern.textContent=uiCopy('questions','lantern_transition',lantern.textContent);
 const fate=$('fate-cutscene');if(fate){const p=fate.querySelector('p'),h=fate.querySelector('h2');if(p)p.textContent=uiCopy('ending','cutscene_line_one',p.textContent);if(h)h.textContent=uiCopy('ending','cutscene_line_two',h.textContent);}
 const welcome=$('hub-main')?.querySelector('.hub-welcome .eyebrow');if(welcome)welcome.textContent=uiCopy('hub','welcome_eyebrow',welcome.textContent);
 const brand=document.querySelector('.brand span:last-child');if(brand)brand.textContent=uiCopy('opening','brand',brand.textContent);
 const eyebrow=document.querySelector('.home-copy .eyebrow');if(eyebrow)eyebrow.textContent=uiCopy('opening','eyebrow',eyebrow.textContent);
 const nameQuestion=document.querySelector('#username-prompt label');if(nameQuestion)nameQuestion.childNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE)n.textContent=uiCopy('opening','username_question',n.textContent);});
 const nameInput=$('adventurer-name');if(nameInput)nameInput.placeholder=uiCopy('opening','username_placeholder',nameInput.placeholder);
 const micro=document.querySelector('.home-copy > .microcopy:last-child');if(micro)micro.textContent=uiCopy('opening','opening_footer',micro.textContent);
 const buttons={share:'share_button',character:'inventory_button',guild:'guild_button',map:'map_button'};
 for(const [panel,key] of Object.entries(buttons)){const b=document.querySelector(`[data-hub-panel="${panel}"]`);if(b)b.textContent=uiCopy('hub',key,b.textContent);}
 const resultBtn=$('hub-open-menu');if(resultBtn)resultBtn.textContent=uiCopy('hub','result_button',resultBtn.textContent);
 const isPlumEdition=/plum blossom prism/i.test(data.title||'')||data.id==='plum-02'||ACTIVE_EDITION_ID==='plum-02';
 const displaySeason=isPlumEdition?'DECEMBER':(data.season||'EDITION').toUpperCase();
 const hubTitle=document.querySelector('.hub-header span');if(hubTitle)hubTitle.textContent=`${isPlumEdition?'DECEMBER':(data.season?.toUpperCase()||'QUEST')} · ${data.title}`;
 const label=document.querySelector('.edition-label');
 if(label){
  // Preserve #auth-header: auth.js uses it when a player signs in or starts anonymously.
  const seasonLabel=label.firstChild;
  const seasonText=$('season-label');if(seasonText)seasonText.textContent=/plum blossom prism/i.test(data.title||'')?'PLUM BLOSSOM':(data.season||'EDITION').toUpperCase();
  if(seasonLabel && seasonLabel.nodeType===Node.TEXT_NODE){
   seasonLabel.textContent=`${displaySeason} `;
  }
 }

 window.QuestTheme?.apply(data,ACTIVE_EDITION_ID);
 const characters=data.cast||{};const traveler=characters.traveler?.image||data.theme?.characters?.traveler;
 if(traveler){document.documentElement.style.setProperty('--studio-traveler',`url("${artUrl(traveler)}")`);
   if(traveler!=='assets/traveler-idle.png'){const actor=$('traveler');if(actor)actor.classList.add('studio-custom-traveler');
      document.documentElement.style.setProperty('--studio-traveler-action',`url("${artUrl(characters.traveler?.action_image||traveler)}")`);
      document.documentElement.style.setProperty('--studio-traveler-walk',`url("${artUrl(characters.traveler?.action_image||traveler)}")`);
      document.documentElement.style.setProperty('--studio-traveler-idle',`url("${artUrl(traveler)}")`);
   }
 }
 const art=data.theme?.scenes?.[data.start_node]||data.nodes[data.start_node]?.presentation?.background;
 if(art)document.documentElement.style.setProperty('--studio-home-backdrop',`url("${artUrl(art)}")`);
}
window.applyLiveEdition=applyLiveEdition;
const state = { nodeId: 'start', decisions: 0, user: null, outcome: null, startedAt: 0, completedAt: 0, shadowRouteAvailable: false, history: [], pendingDeathScene:null, squirrelVisible: false, squirrelSide: 'left' };
const $ = (id) => document.getElementById(id);
// Avoid recording the same decision twice during the animated scene transition.
let choiceInProgress = false;
let finishInProgress = false;
const screens = ['home','question','account','hub'];
function showScreen(name){ screens.forEach(s => $('screen-'+s).classList.toggle('active',s===name)); }
function transition(callback){
  const layer=$('transition');
  layer.classList.add('show');
  // Hold the lantern wipe for about one second longer than the first prototype.
  setTimeout(()=>{ callback(); setTimeout(()=>layer.classList.remove('show'),420); },2000);
}

function ensurePerishOverlay(){
  let overlay=$('perish-overlay');
  if(overlay) return overlay;
  overlay=document.createElement('div');
  overlay.id='perish-overlay';
  overlay.className='perish-overlay';
  overlay.innerHTML='<div class="perish-overlay-inner"><p>THE FOREST CLOSES IN</p><h2>YOU PERISHED</h2></div>';
  document.body.appendChild(overlay);
  return overlay;
}
async function playPerishScene(){
  const overlay=ensurePerishOverlay();
  const shell=document.querySelector('.game-shell');
  const questionScreen=$('screen-question');
  showScreen('question');
  if(questionScreen) questionScreen.classList.add('death-scene-active');
  shell?.classList.add('shake-death');
  overlay.classList.add('show');
  await new Promise(resolve=>setTimeout(resolve,1700));
  shell?.classList.remove('shake-death');
  if(questionScreen) questionScreen.classList.remove('death-scene-active');
  overlay.classList.remove('show');
}
// Optional personalized scene for the exact fatal choice. Runs only after the server
// has verified and saved the failed run; rewards and retry permissions are unchanged.
function validDeathArt(path){
  const raw=String(path||'').trim();
  if(!raw)return '';
  if(raw.startsWith('assets/') && !raw.includes('..') && !/[\\?#]/.test(raw))return raw;
  try{const u=new URL(raw);if(u.protocol==='https:')return u.href;}catch(_e){}
  return '';
}
async function playCustomDeathScene(data){
  if(!data || !(data.title||data.text||data.image))return;
  const style=['fade','walk-away','shake','fall','spin','flash','float'].includes(data.animation)?data.animation:'fade';
  const duration=Math.min(10000,Math.max(1200,Number(data.duration)||3500));
  let screen=$('custom-death-scene');
  if(!screen){
    screen=document.createElement('div'); screen.id='custom-death-scene';
    screen.className='custom-death-scene'; screen.setAttribute('role','status');
    screen.setAttribute('aria-live','polite');
    screen.innerHTML='<div class="death-story-stage"><p class="death-story-eyebrow">AN UNFORTUNATE CHOICE</p><div class="death-story-art-wrap"><img class="death-story-art" alt="Death scene character"></div><h2 class="death-story-title"></h2><p class="death-story-text"></p></div>';
    document.body.append(screen);
  }
  const title=screen.querySelector('.death-story-title');
  const message=screen.querySelector('.death-story-text');
  const img=screen.querySelector('.death-story-art');
  title.textContent=String(data.title||'An Unfortunate Choice');
  message.textContent=String(data.text||'');
  const src=validDeathArt(data.image)||'assets/traveler-idle.png';
  img.hidden=false;
  img.src=src;
  screen.dataset.animation=style;
  screen.classList.add('active');
  try{await new Promise(resolve=>setTimeout(resolve,duration));}
  finally{screen.classList.remove('active');screen.removeAttribute('data-animation');}
}
function ensureTravelerSprite(){
  const traveler = $('traveler');
  if(!traveler) return null;
  if(!traveler.querySelector('.traveler-sprite')){
    const sprite=document.createElement('div');
    sprite.className='traveler-sprite';
    sprite.setAttribute('aria-hidden','true');
    traveler.appendChild(sprite);
  }
  return traveler;
}
function renderStudioCharacters(scene){
 let layer=$('studio-scene-cast');
 if(!layer){layer=document.createElement('div');layer.id='studio-scene-cast';layer.className='studio-scene-cast';
   document.querySelector('#screen-question .game-scene').append(layer);}
 layer.replaceChildren();
 const ids=scene.characters||[];
 ids.forEach((key,index)=>{
  const ch=ACTIVE_STUDIO_CONFIG?.cast?.[key];if(!ch||!ch.image||key==='traveler')return;
  if(Math.random()>Number(ch.chance??1))return;
  const sprite=document.createElement('img');sprite.className='studio-creature creature-'+(ch.behavior||'idle');
  sprite.src=artUrl(ch.image);sprite.alt=ch.name||key;
  sprite.dataset.character=key;
  sprite.style.right=(9+index*18)+'%';
  if(ch.behavior==='menace')sprite.style.transform='scaleX(-1)';
  layer.append(sprite);
 });
}
async function startGame(){
  try{await window.adventureQuest.begin();}
  catch(err){alert('Cannot start the adventure right now: '+err.message);return false;}
  choiceInProgress=false; finishInProgress=false;
  state.nodeId=ACTIVE_STUDIO_CONFIG?.start_node||'start'; state.decisions=0; state.startedAt=Date.now(); state.completedAt=0; state.outcome=null; state.history=[]; state.pendingDeathScene=null; state.restoredCompletion=false;
  state.shadowRouteAvailable = window.adventureQuest.shadowEnabled;
  window.QuestAnalytics?.start(ACTIVE_EDITION_ID,window.adventureQuest.currentRelease?.(),window.adventureQuest.isReplayAttempt());
  if(window.adventureQuest.currentRun?.()?.retryAfterNewsletter)window.QuestAnalytics?.action('newsletter_retry');
  showNode();
  return true;
}
// Plum Blossom: colored doors are single-use within an attempt.
// Derive visits from the existing server-submitted history; never add fake decisions.
function plumDoorColor(nodeId){
  const m=/^(red|blue|purple)_(?:start|exit|weather|ask|true|solo|grab|why|hear|listen|truth)(?:_m[0-7])?$/.exec(String(nodeId||''));
  return m?m[1]:null;
}
function plumClosedDoor(answer){
  if(!/plum blossom prism/i.test(ACTIVE_STUDIO_CONFIG?.title||EDITION.title||''))return false;
  const target=plumDoorColor(answer?.next);
  if(!target || target===plumDoorColor(state.nodeId))return false;
  return state.history.some(step=>plumDoorColor(step.node)===target);
}
function plumVisibleChoices(node){
  const choices=[...(node.answers||[])];
  if(state.shadowRouteAvailable){if(Array.isArray(node.shadowAnswers))choices.push(...node.shadowAnswers);else if(node.shadowAnswer)choices.push(node.shadowAnswer);}
  return choices;
}
function plumDoorBlocked(answer){
  // Older immutable release snapshots may have no alternative exit from blue_solo.
  // Keep their original connection usable rather than strand an in-progress/replay run.
  return plumClosedDoor(answer)&&plumVisibleChoices(EDITION.nodes[state.nodeId]).some(a=>!plumClosedDoor(a));
}
function showPlumDoorNotice(){
  const answers=$('answers');if(!answers)return;
  let note=document.getElementById('plum-door-notice');
  if(!note){note=document.createElement('p');note.id='plum-door-notice';note.setAttribute('role','status');note.setAttribute('aria-live','polite');
    note.style.cssText='margin:8px 0;padding:9px 12px;border:1px solid currentColor;font-size:0.85em;line-height:1.5;text-align:center;';answers.appendChild(note);}
  note.textContent='“Doors do not open twice for the same Traveler.”';
}
function showNode(){
  window.questSceneLayout?.reset();
  ensureTravelerSprite();
  const node=EDITION.nodes[state.nodeId];
  if(!node){finish('perished');return;}
  $('question-kicker').textContent=`DECISION ${String(state.decisions+1).padStart(2,'0')}`;
  $('question-title').textContent=node.title;
  if(window.questRenderDialogue) window.questRenderDialogue($('question-description'),node.description,state.nodeId,/plum blossom prism/i.test(ACTIVE_STUDIO_CONFIG?.title||''));
  else $('question-description').textContent=node.description;
  $('scene-location').textContent=node.location;
  // Scenes are chosen by story node, not by fixed question number.
  const sceneThemes = {
    start:'fork', shaded_path:'shaded', tree_gnoll:'shaded', riddle_success:'shaded',
    bright_path:'bright', bathing:'bright', river:'river',
    empty_cave:'cave', puppy_cave:'cave', after_puppies:'bright', castle:'castle'
  };
  const theme = sceneThemes[state.nodeId] || 'fork';
  const presentation=node.presentation||{};
  $('scene-backdrop').className = 'scene-backdrop theme-' + theme;
  const customBackdrop=ACTIVE_STUDIO_CONFIG?(presentation.background||ACTIVE_STUDIO_CONFIG.theme?.scenes?.[state.nodeId]):null;
  $('scene-backdrop').style.backgroundImage=customBackdrop?`url("${artUrl(customBackdrop)}")`:'';
  if(window.plumAtmosphere) window.plumAtmosphere.scene(state.nodeId,presentation,customBackdrop);
  const forest = ['fork','shaded','bright'].includes(theme);
  const squirrel = $('scene-squirrel');
  state.squirrelVisible = forest && Math.random() < 0.55;
  state.squirrelSide = Math.random() < 0.5 ? 'left' : 'right';
  squirrel.classList.toggle('hidden', !state.squirrelVisible);
  squirrel.classList.toggle('from-right', state.squirrelVisible && state.squirrelSide === 'right');
  squirrel.classList.toggle('from-left', state.squirrelVisible && state.squirrelSide !== 'right');
  if(ACTIVE_STUDIO_CONFIG){
    squirrel.classList.add('hidden');
    $('scene-gnoll').classList.add('hidden');$('scene-puppies').classList.add('hidden');
    renderStudioCharacters(presentation);
  }else{
    $('scene-gnoll').classList.toggle('hidden',!['shaded_path','tree_gnoll','riddle_success','empty_cave'].includes(state.nodeId));
    $('scene-gnoll').classList.toggle('is-roaring', ['tree_gnoll','empty_cave'].includes(state.nodeId));
    $('scene-puppies').classList.toggle('hidden',state.nodeId !== 'puppy_cave');
  }
  renderEquippedCompanions();
  const pacingNodes = ['start','bright_path','bathing','after_puppies','riddle_success'];
  const pacing=ACTIVE_STUDIO_CONFIG?presentation.traveler_motion==='pacing':pacingNodes.includes(state.nodeId);
  $('traveler').classList.toggle('is-pacing', pacing);
  $('traveler').classList.toggle('is-thinking', !pacing);
  $('progress-label').textContent=`${state.decisions} DECISIONS`;
  $('progress-fill').style.width=`${Math.min(100, state.decisions*12)}%`;
  // Traveler remains visible in each scene; movement is handled by CSS.
  $('traveler').classList.remove('is-walking');
  if(window.questSceneLayout) window.questSceneLayout.apply(ACTIVE_STUDIO_CONFIG?.nodes?.[state.nodeId], artUrl);

  document.querySelectorAll('.guild-scene-note').forEach(el=>el.remove());
  const answers=$('answers'); answers.innerHTML='';
  const choices=plumVisibleChoices(node);
  choices.forEach((answer,i)=>{
    const button=document.createElement('button');
    button.className='answer-button answer-enter';
    button.style.animationDelay=`${220 + i*180}ms`;
    button.style.animationDuration='700ms';
    button.textContent=`${String.fromCharCode(65+i)}. ${answer.label}`;
    if(plumDoorBlocked(answer)){
      button.textContent+=' · CLOSED';
      button.style.opacity='0.72';
      button.title='This door has already been visited. Select to read why it is closed.';
    }
    button.addEventListener('click',()=>chooseAnswer(answer));
    answers.appendChild(button);
  });
  if(node.ending){state.pendingDeathScene=node.ending==='perished'?(node.deathScene||null):null;finish(node.ending);return;}
  showScreen('question');
  window.QuestAnalytics?.scene(state.nodeId,choices.filter(a=>!plumDoorBlocked(a)).map(a=>({label:a.label,target:a.ending?'!'+a.ending:a.next})));
  choiceInProgress=false; // Only the next visible scene can accept a decision.
  if(!document.body.classList.contains('plum-live-edition')) spawnRouteAmbience();
  renderHiddenCoinChoice();
  renderGuildSceneChoices(node);
}
function spawnRouteAmbience(){
  const layer=$('ambient-layer');
  if(!layer) return;
  // A leaf drifts through most scenes; a squirrel is a less frequent surprise.
  const leafDelay=450+Math.random()*900;
  setTimeout(()=>{
    if(!$('screen-question').classList.contains('active')) return;
    const leaf=document.createElement('span');
    leaf.className='ambient-leaf';
    leaf.textContent=Math.random()>.5?'◆':'✦';
    leaf.style.left=(8+Math.random()*76)+'%';
    leaf.style.animationDuration=(4+Math.random()*2)+'s';
    layer.appendChild(leaf);
    setTimeout(()=>leaf.remove(),6500);
  },leafDelay);
  if(false){ // replaced with a dedicated pixel-art squirrel in forest scenes
    setTimeout(()=>{
      if(!$('screen-question').classList.contains('active')) return;
      const squirrel=document.createElement('span');
      squirrel.className='ambient-squirrel';
      squirrel.textContent='🐿️';
      layer.appendChild(squirrel);
      setTimeout(()=>squirrel.remove(),4700);
    },1800+Math.random()*2400);
  }
}
// The Guild is an ordinary story scene with its own artwork, text and exits.
// The hint purchase is rendered as a choice on that scene, not a floating card.
function renderHiddenCoinChoice(){
  if(ACTIVE_STUDIO_CONFIG?.title!=='Plum Blossom Prism' || !/^hidden_start_m[0-7]$/.test(state.nodeId))return;
  const sceneId=state.nodeId, host=$('answers');
  const note=document.createElement('p');note.className='guild-scene-note';note.setAttribute('aria-live','polite');
  note.textContent='A golden coin glints on the floor.';host.after(note);
  const button=document.createElement('button');button.type='button';button.className='answer-button answer-enter';
  button.textContent=`${String.fromCharCode(65+host.querySelectorAll('.answer-button').length)}. Pick up the coin`;
  host.append(button);
  button.addEventListener('click',async()=>{
    if(choiceInProgress || finishInProgress || state.nodeId!==sceneId)return;
    choiceInProgress=true;
    const buttons=[...host.querySelectorAll('.answer-button')];buttons.forEach(b=>b.disabled=true);
    note.textContent='Checking your coin pouch…';
    let collected=false;
    try{
      const result=await window.adventureQuest.collectPathCoin(state.history);
      if(result.awarded)window.QuestAnalytics?.action('coin_collected');
      collected=!!(result.awarded||result.already_collected);
      note.textContent=result.awarded?`+1 ${result.guest?'guest':'Guild'} coin! Balance: ${result.balance}`:`You already collected this edition’s coin. Balance: ${result.balance}`;
      button.textContent='Coin collected';
    }catch(err){note.textContent='Could not collect coin: '+err.message;}
    finally{if(note.isConnected && state.nodeId===sceneId){choiceInProgress=false;buttons.forEach(b=>b.disabled=false);button.disabled=collected;}}
  });
}
async function renderGuildSceneChoices(node){
  const cfg=ACTIVE_STUDIO_CONFIG?.guild_coins;
  if(!node.guild_encounter || !cfg?.enabled)return;
  const sceneId=state.nodeId;
  const host=$('answers');
  const note=document.createElement('p');note.className='guild-scene-note';note.setAttribute('aria-live','polite');
  host.after(note);
  const removeOnLeave=()=>{if(note.isConnected && state.nodeId!==sceneId)note.remove();};
  const price=Math.max(1,Math.min(25,Number(cfg.price)||1));
  const intro=cfg.intro||'The Guild offers one clue toward the next rank.';
  if(window.adventureQuest?.isGuestReplay()){note.textContent='Guild hints require a saved adventurer rank.';return;}
  note.textContent=intro+' Checking your coin pouch…';
  try{
    const wallet=await window.adventureQuest.coinBalance();
    if(state.nodeId!==sceneId || !note.isConnected)return;
    window.refreshQuestCoinCounter?.(wallet);
    const balance=Number(wallet.balance)||0;
    const prior=window.adventureQuest.cachedGuildHint?.();
    if(prior){note.textContent=`${prior.target_tier} HINT: ${prior.hint}`;return;}
    if(balance<price){
      note.textContent=`${intro} Visit the Guild later when you have coins for a hint. (${balance}/${price} coins)`;
      return;
    }
    note.textContent=window.adventureQuest.previewMode?`${intro} Sandbox: ${balance} test coin(s). Buying spends only test coins.`:`${intro} You have ${balance} coin(s).`;
    const buy=document.createElement('button');buy.type='button';
    buy.className='answer-button answer-enter guild-buy-choice';
    buy.textContent=`${String.fromCharCode(65+host.querySelectorAll('.answer-button').length)}. Buy a hint for ${price} coin${price===1?'':'s'}`;
    host.append(buy);
    buy.addEventListener('click',async()=>{
      if(choiceInProgress || state.nodeId!==sceneId)return;
      choiceInProgress=true;const buttons=[...host.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);note.textContent='The Guild keeper considers your request…';
      try{
        const result=await window.adventureQuest.buyGuildHint(state.history);
        if(!result.already_purchased)window.QuestAnalytics?.action('hint_bought');
        if(state.nodeId!==sceneId)return;
        note.textContent=`${result.target_tier||'NEXT TIER'} HINT: ${result.hint||'No hint is available.'}`;
        buy.textContent='Hint revealed';
        window.refreshQuestCoinCounter?.({balance:result.balance});
      }catch(err){
        if(state.nodeId!==sceneId)return;
        note.textContent=err.message;
        buy.disabled=false;
      }finally{if(note.isConnected && state.nodeId===sceneId){choiceInProgress=false;buttons.forEach(b=>{if(b!==buy)b.disabled=false;});}}
    });
  }catch(err){if(state.nodeId===sceneId)note.textContent='Coin pouch unavailable: '+err.message;}
}
function chooseAnswer(answer){
  if(choiceInProgress || finishInProgress) return;
  if(plumDoorBlocked(answer)){window.QuestAnalytics?.blocked(state.nodeId,answer.label,answer.next);showPlumDoorNotice();return;}
  choiceInProgress=true;
  // Disable choices immediately, before the two-second lantern animation.
  document.querySelectorAll('#answers .answer-button').forEach(button=>{ button.disabled=true; });
  window.QuestAnalytics?.choice(state.nodeId,answer.label,answer.ending?'!'+answer.ending:answer.next);
  state.history.push({node:state.nodeId,choice:answer.label}); state.decisions++;
  if(answer.ending){state.pendingDeathScene=answer.ending==='perished'?(answer.deathScene||null):null;finish(answer.ending);return;}
  if(!answer.next || !EDITION.nodes[answer.next]){finish('perished');return;}
  $('traveler').classList.add('is-walking');
  transition(()=>{state.nodeId=answer.next;showNode();});
}
async function finish(outcome){
  if(finishInProgress) return;
  finishInProgress=true;
  choiceInProgress=true;
  try {
    const verified=await window.adventureQuest.finish(state.history);
    if(verified!==outcome) throw new Error('Server-verified outcome did not match the story.');
  }catch(err){
    window.QuestAnalytics?.rejected(state.nodeId,state.history.at(-1)?.choice,outcome==='legendary' && String(err.message).includes('PLUM_SLOT_NO_COIN'));
    if(outcome==='legendary' && String(err.message).includes('PLUM_SLOT_NO_COIN')){state.history.pop();state.decisions--;finishInProgress=false;choiceInProgress=false;showNode();alert('You need one Guild coin to use the slot. You can still choose the tablet or shatter the glass.');return;}
    console.error('[The Quest] Path verification rejected; no reward was saved.', {
      reason:err.message,
      path:state.history.map((step,index)=>({step:index+1,node:step.node,choice:step.choice}))
    });
    alert('Your result could not be verified and saved yet: '+err.message+'\n\nPlease return to the home screen and start a fresh attempt. No reward was saved.');
    return;
  }
  window.QuestAnalytics?.finish(outcome,state.history.at(-1));
  state.outcome=outcome; state.restoredCompletion=false; state.completedAt=Date.now();
  if(outcome==='perished'){
    const plumDeath=/plum blossom prism/i.test(ACTIVE_STUDIO_CONFIG?.title||EDITION.title||'');
    if(plumDeath){
      // Failed Plum runs show exactly one death scene, never the prize reveal.
      clearTimeout(state.fateTimer); clearTimeout(state.accountPromptTimer);
      const death=state.pendingDeathScene;
      if(death && (death.title||death.text||death.image)) await playCustomDeathScene(death);
      else await playPerishScene(); // Safe fallback for an unconfigured fatal choice.
      openHub(); // Existing hub selects Share / Retry for perished runs.
      return;
    }
    // Preserve the original sequence in other editions.
    await playCustomDeathScene(state.pendingDeathScene);
    await playPerishScene();
  }
  // No generic fate interlude. Successful runs retain the reward reveal.
  clearTimeout(state.fateTimer); clearTimeout(state.accountPromptTimer);
  $('fate-cutscene').classList.add('hidden');
  if(outcome==='perished'){openHub();return;}
  $('hub-main').classList.add('hidden');
  $('hub-modal').classList.add('hidden');
  document.querySelector('.hub-forest')?.classList.add('reward-reveal-active');
  showRewardPreview();
  showScreen('hub');
  state.accountPromptTimer=setTimeout(()=>openHub(),5000);
}
function showRewardPreview(){
  const out=EDITION.outcomes[state.outcome];
  $('preview-art').src=rewardArt(state.outcome);
  $('preview-art').alt=out.item;
  $('preview-tier').textContent=out.tier;
  $('preview-title').textContent=out.title;
  $('preview-card').classList.remove('hidden');
}
function showAccount(){
  $('preview-card').classList.add('hidden');
  if(window.adventureQuest?.previewMode||window.adventureQuest?.isGuestReplay()){openHub();return;}
  state.user=window.adventureAuth?.profileUser || state.user;
  if(window.adventureAuth?.anonymous && window.adventureAuth?.openAccount){
    window.adventureAuth.openAccount('upgrade','hub');return;
  }
  if(window.adventureAuth?.authenticated){openHub();return;}
  if(window.adventureAuth?.openAccount){window.adventureAuth.openAccount('login','hub');return;}
  showScreen('account');
}
// Authentication form handling is implemented in auth.js.
function openHub(){
  document.querySelector('.hub-forest')?.classList.remove('reward-reveal-active');
  const out=EDITION.outcomes[state.outcome];
  $('hub-main').classList.remove('hidden');
  $('hub-modal').classList.remove('hidden');
  $('preview-card').classList.add('hidden');
  $('fate-cutscene').classList.add('hidden');
  $('hub-name').textContent=state.user?.username||'Traveler';
  $('hub-reward-name').textContent=out.item;
  $('hub-tier').textContent=out.tier;
  const held=$('hub-held-item');
  held.src=rewardArt(state.outcome);
  held.alt=state.outcome==='perished'?'No collectible earned':`Carrying ${out.item}`;
  held.classList.toggle('hidden',state.outcome==='perished');
  $('hub-modal-heading').textContent=out.title;
  $('hub-modal-body').innerHTML='';
  showScreen('hub');
  initializeRotunda();
  showHubPanel(state.outcome==='perished'||window.adventureQuest?.isGuestReplay()?'share':'guild');
  
  // Show a retry hint only after a BAD ending.
  const shareButton = document.querySelector(
    '[data-hub-panel="share"]'
  );

  if (shareButton) {
    shareButton.classList.toggle(
      'show-retry-hint',
      state.outcome === 'perished' && !window.adventureQuest?.isReplayAttempt()
    );
  }

  window.adventureQuest?.refreshRetryUI();
}
// Phase 3A: share the actual item from this result without changing the saved first win.
const QUEST_SHARE_URL='https://rahbunny.github.io/thequest/';
function questShareText(item, tier, tries){
  const result=tier==='BAD'?'I perished':`I got the ${tier} tier item (${item})`;
  const triesText=Number.isSafeInteger(tries)&&tries>0?` in ${tries} ${tries===1?'try':'tries'}`:'';
  return `Check out this month's GT MSA newsletter game! ${result}${triesText}, good luck beating that! ${QUEST_SHARE_URL}`;
}
async function questShareFirstWinAttempts(){
  // Read the original win from the same Guild RPC used by the public leaderboard.
  // Never substitute decisions, replay-count or a made-up number for attempts.
  if(window.adventureQuest?.previewMode||window.adventureQuest?.isGuestReplay())return null;
  try{
    const client=window.getAdventureClient?.();if(!client)return null;
    // Private account-specific count, independent of leaderboard rank or moderation.
    const direct=await client.rpc('quest_my_first_win_attempts',{p_edition_id:ACTIVE_EDITION_ID});
    if(!direct.error){const n=Number(direct.data);return Number.isSafeInteger(n)&&n>0?n:null;}
    const known=['BASIC','MEDIUM','GOOD','RARE','LEGENDARY'];
    const tier=known.includes(EDITION.outcomes[state.outcome]?.tier)?EDITION.outcomes[state.outcome].tier:'BASIC';
    const lookup=async guild=>client.rpc('quest_public_guild',{p_edition_id:ACTIVE_EDITION_ID,p_tier:guild,p_limit:100});
    let {data,error}=await lookup(tier);if(error)throw error;
    if(data?.your_guild && data.your_guild!==tier){({data,error}=await lookup(data.your_guild));if(error)throw error;}
    const self=(data?.members||[]).find(m=>m.is_you);
    const count=Number(self?.attempts);
    return Number.isSafeInteger(count)&&count>0?count:null;
  }catch(err){console.info('[The Quest] Official share attempts unavailable:',err.message);return null;}
}
function questDrawShareCard(item,tier,tries,imageUrl){
  return new Promise(async(resolve,reject)=>{
    try{
      const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1050;
      const p=window.QuestTheme.resolve(ACTIVE_STUDIO_CONFIG||{},ACTIVE_EDITION_ID);const read=window.QuestTheme.readable;
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas not supported');
      ctx.fillStyle=p.night;ctx.fillRect(0,0,900,1050);
      ctx.strokeStyle=p.line;ctx.lineWidth=8;ctx.strokeRect(24,24,852,1002);
      ctx.textAlign='center';ctx.fillStyle=read(p.gold,p.night);ctx.font='bold 38px sans-serif';
      ctx.fillText('THE QUEST',450,110);
      const title=String(EDITION.title||'The Quest');
      ctx.font='bold 40px sans-serif';ctx.fillStyle=read(p.ink,p.night);
      const words=title.split(/\s+/);let line='',lines=[];
      for(const word of words){const test=(line?line+' ':'')+word;
        if(ctx.measureText(test).width>780&&line){lines.push(line);line=word;}else line=test;}
      if(line)lines.push(line);
      lines.slice(0,3).forEach((l,i)=>ctx.fillText(l,450,185+i*52));
      const img=new Image();img.crossOrigin='anonymous';
      let imageReady=false;
      if(imageUrl){
        imageReady=await new Promise(ok=>{
          const timer=setTimeout(()=>ok(false),4000);
          img.onload=()=>{clearTimeout(timer);ok(true);};img.onerror=()=>{clearTimeout(timer);ok(false);};
          img.src=imageUrl;
        });
      }
      ctx.fillStyle=p.panel;ctx.fillRect(190,340,520,425);
      if(imageReady){const scale=Math.min(480/img.width,385/img.height);
        const w=img.width*scale,h=img.height*scale;
        ctx.imageSmoothingEnabled=false;ctx.drawImage(img,450-w/2,552-h/2,w,h);
      }else{
        ctx.fillStyle=read(p.gold,p.panel);ctx.font='bold 110px sans-serif';ctx.fillText(tier==='BAD'?'☠':'✦',450,580);
      }
      ctx.fillStyle=read(p.gold,p.night);ctx.font='bold 42px sans-serif';ctx.fillText(tier+' TIER',450,815);
      ctx.fillStyle=read(p.ink,p.night);ctx.font='bold 33px sans-serif';
      const short=String(item).length>38?String(item).slice(0,35)+'…':item;
      ctx.fillText(short,450,875);
      ctx.font='29px sans-serif';
      if(Number.isSafeInteger(tries)&&tries>0)ctx.fillText(`${tries} ${tries===1?'TRY':'TRIES'}`,450,927);
      ctx.font='24px sans-serif';ctx.fillText('rahbunny.github.io/thequest',450,985);
      canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not create share image')),'image/png');
    }catch(err){reject(err);}
  });
}
async function questShareNative(text,item,tier,tries,art){
  if(!navigator.share)throw Error('Sharing to apps is not available in this browser. You can save the reward image instead.');
  const payload={title:`${EDITION.title} — The Quest`,text,url:QUEST_SHARE_URL};
  try{
    const blob=await questDrawShareCard(item,tier,tries,art);
    const file=new File([blob],'the-quest-reward.png',{type:'image/png'});
    if(navigator.canShare?.({files:[file]}))payload.files=[file];
  }catch(err){console.info('[The Quest] Sharing text without image:',err.message);}
  await navigator.share(payload);
}
// Retry visibility repair 2026-12-05: server-verified first-win eligibility.
function showHubPanel(panel){
  
  // Hide the retry hint after the player opens Share.
  if (panel === 'share') {
    document.querySelector(
      '[data-hub-panel="share"]'
    )?.classList.remove('show-retry-hint');
  }

  const body=$('hub-modal-body');
  const out=EDITION.outcomes[state.outcome];
  $('hub-modal').classList.remove('hidden');
  $('hub-modal').dataset.panel=panel;
  window.QuestAnalytics?.hub(ACTIVE_EDITION_ID,window.adventureQuest?.currentRelease?.(),window.adventureQuest?.isReplayAttempt?.(),panel);
  updateRotundaRoom(panel);
  const heading={reward:uiCopy('hub','result_heading','QUEST COMPLETE'),share:'SHARE / RETRY',inventory:uiCopy('inventory','heading','YOUR INVENTORY'),character:'CHARACTER & INVENTORY',guild:uiCopy('guild','heading','THE GUILD HALL'),map:uiCopy('map','heading','WORLD MAP')};
  $('hub-modal-heading').textContent=heading[panel]||'QUEST COMPLETE';
  if(panel==='reward'){
    body.innerHTML=`<div class="hub-reward-display"><img src="${escapeHtml(rewardArt(state.outcome))}" alt="${escapeHtml(out.item)}"><p class="result-tier">${escapeHtml(out.tier)}</p><h3>${escapeHtml(out.title)}</h3><p>${escapeHtml(out.description)}</p><p class="mini-meta">${state.restoredCompletion?`${escapeHtml(EDITION.title)} completed · Your reward is saved.`:`${state.decisions} decisions · ${formatDuration(state.completedAt-state.startedAt)}`}</p>${window.adventureQuest?.isGuestReplay()?'<p class="mini-meta">Guest replay · Rewards are not saved.</p>':window.adventureQuest?.currentReplayEdition() && state.outcome!=='perished'?'<p class="mini-meta">Replay reward saved to inventory if new. Your original Guild rank stays the same.</p>':''}<button class="secondary-button" id="replay-current-edition" type="button">REPLAY THIS EDITION</button><p id="replay-start-error" class="mini-meta" aria-live="polite"></p></div>`;
    if(window.adventureQuest?.lastCoinEarned?.awarded){window.adventureQuest.lastCoinEarned=null;}
    $('replay-current-edition').addEventListener('click',()=>beginEditionReplay(ACTIVE_EDITION_ID));
  } else if(panel==='share'){
    const failed=state.outcome==='perished';
    const replayLoss=failed && !!window.adventureQuest?.isReplayAttempt();
    const guestReplay=window.adventureQuest?.isGuestReplay();
    const firstLoss=failed && !replayLoss;
    // A replay loss is always immediately replayable. Only an original, pre-win loss requires newsletter cooldown.
    const art=failed?'':rewardArt(state.outcome);
    const item=failed?'No item':out.item;
    let officialTries=null;
    body.innerHTML=`
      <p id="quest-retry-intro">${guestReplay?'Guest replay · Results are not saved to inventory or the Guild.':failed?'Checking your retry options…':escapeHtml(uiCopy('sharing','share_description','Share your adventure and invite a friend to explore the forest.'))}</p>
      <div id="quest-retry-actions" class="quest-retry-actions" aria-live="polite">
        ${failed?`<div id="retry-panel" class="retry-panel" style="display:none"><p>Visit the newsletter and come back after 2 minutes to try again.</p><strong id="retry-clock">02:00</strong><button id="retry-button" type="button" class="secondary-button" disabled>TRY AGAIN</button></div>`:''}
        <div id="quest-replay-actions" style="display:${failed?'none':'block'}"><button type="button" class="secondary-button" id="replay-after-loss">REPLAY THIS EDITION</button><p class="mini-meta" id="replay-start-error" aria-live="polite"></p></div>
      </div>
      <div class="quest-share-card">
        <p class="quest-share-edition">${escapeHtml(EDITION.title)}</p>
        ${!failed?`<img class="quest-share-art" src="${escapeHtml(art)}" alt="${escapeHtml(item)}">`:'<div class="quest-share-no-item" aria-hidden="true">☠</div>'}
        <strong>${escapeHtml(out.tier)} TIER</strong>
        <span>${escapeHtml(item)}</span>
        <p id="quest-share-tries" class="mini-meta">${guestReplay?'Guest replay — no saved attempts':window.adventureQuest?.previewMode?'Preview only — no saved attempts':'Checking saved attempt count…'}</p>
      </div>
      <p id="quest-share-copy" class="quest-share-copy"></p>
      <div class="quest-share-options">
        <button type="button" class="pixel-button" id="quest-native-share">SHARE</button>
        <button type="button" class="secondary-button" id="quest-save-card">SAVE REWARD IMAGE</button>
      </div>
      <p id="quest-share-feedback" class="mini-meta" role="status" aria-live="polite"></p>
      <p id="copy-share-status" class="mini-meta" aria-live="polite"></p>
    `;
    const info=body.querySelector('#quest-share-tries');
    const copy=body.querySelector('#quest-share-copy');
    const feedback=body.querySelector('#quest-share-feedback');
    const update=()=>{const message=questShareText(item,out.tier,officialTries);copy.textContent=message;return message;};
    update();
    const shareButtons=[body.querySelector('#quest-native-share'),body.querySelector('#quest-save-card')];
    shareButtons.forEach(b=>b.disabled=true);
    questShareFirstWinAttempts().then(value=>{
      if($('hub-modal')?.dataset.panel!=='share' || !info.isConnected)return;
      officialTries=value;
      info.textContent=value?`Official first-win result: ${value} ${value===1?'try':'tries'}`:
        (guestReplay?'Guest replay — no saved attempts':window.adventureQuest?.previewMode?'Preview: attempts are not saved':'');
      info.hidden=!value&&!window.adventureQuest?.previewMode&&!guestReplay;
      update();
    }).finally(()=>shareButtons.forEach(b=>b.disabled=false));
    body.querySelector('#quest-native-share').addEventListener('click',async()=>{
      window.QuestAnalytics?.action('share_click');
      try{await questShareNative(update(),item,out.tier,officialTries,art);window.QuestAnalytics?.action('share_resolved');feedback.textContent='Share menu opened.';}
      catch(err){window.QuestAnalytics?.action(err.name==='AbortError'?'share_cancel':'share_error');feedback.textContent=err.name==='AbortError'?'Sharing canceled.':err.message;}
    });
    body.querySelector('#quest-save-card').addEventListener('click',async()=>{
      try{
        const blob=await questDrawShareCard(item,out.tier,officialTries,art);
        const url=URL.createObjectURL(blob);
        const link=document.createElement('a');link.href=url;link.download='the-quest-reward.png';document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1200);
        window.QuestAnalytics?.action('image_download');
        feedback.textContent='Reward image prepared.';
      }catch(err){feedback.textContent='Image could not be saved: '+err.message;}
    });
    // Successful results have already earned an item, so replay is always available.
    // Keep the action in Share/Retry as well as the Map: the Rotunda can open
    // directly to Guild Hall and visitors may swipe here later.
    if(!failed){
      body.querySelector('#replay-after-loss').addEventListener('click',()=>beginEditionReplay(ACTIVE_EDITION_ID));
    }
    // Failed results require an authoritative first-win check. Never confuse a
    // failed replay with a first attempt that needs the newsletter cooldown.
    if(failed){
      const retryPanel=body.querySelector('#retry-panel');
      const replayActions=body.querySelector('#quest-replay-actions');
      const intro=body.querySelector('#quest-retry-intro');
      const retryButton=body.querySelector('#retry-button');
      const errorText=body.querySelector('#copy-share-status');
      let mode=null;
      const chooseMode=alreadyWon=>{
        if(!intro.isConnected || $('hub-modal')?.dataset.panel!=='share')return;
        mode=alreadyWon?'replay':'first';
        retryPanel.style.display=alreadyWon?'none':'flex';
        replayActions.style.display=alreadyWon?'block':'none';
        // Newsletter isn't a prerequisite for a replay after the first win.
        intro.textContent=alreadyWon
          ?(guestReplay?'Guest replay · Try again immediately. No rewards are saved.':'You can replay immediately—no cooldown.')
          :'Visit the newsletter and come back after 2 minutes to try again.';
        if(!alreadyWon){window.adventureQuest?.refreshRetryUI();if(!window.adventureQuest?.hasReturnedToNewsletter())window.QuestAnalytics?.action('newsletter_offer');}
      };
      retryButton.addEventListener('click',async()=>{
        if(mode!=='first'||retryButton.dataset.busy==='true')return;
        const api=window.adventureQuest;
        if(!api.hasReturnedToNewsletter()){
          retryButton.dataset.busy='true';retryButton.disabled=true;
          retryButton.textContent='OPENING NEWSLETTER…';errorText.textContent='';
          try{
            window.QuestAnalytics?.action('newsletter_click');
            await api.newsletterReturn();
            window.QuestAnalytics?.action('newsletter_unlock');
            await window.QuestAnalytics?.beforeExit();
            window.location.assign('https://gtmsa.substack.com/?utm_campaign=pub&utm_medium=web');
          }catch(err){
            errorText.textContent='Could not unlock retry yet: '+(err.message||String(err));
          }finally{
            delete retryButton.dataset.busy;api.refreshRetryUI();
          }
          return;
        }
        if(api.retryRemaining()>0)return;
        $('hub-modal').classList.add('hidden');
        showScreen('home');
        transition(startGame);
      });
      body.querySelector('#replay-after-loss').addEventListener('click',()=>{
        if(mode==='replay')beginEditionReplay(ACTIVE_EDITION_ID);
      });
      // The server-owned list of replayable editions is derived from the original
      // win. In particular it remains correct across reloads and failed replays.
      if(replayLoss)chooseMode(true);
      else window.adventureQuest.listReplayEditions().then(editions=>{
        const hasWin=editions.some(e=>e.edition_id===ACTIVE_EDITION_ID);
        chooseMode(hasWin);
      }).catch(err=>{
        console.warn('[The Quest] Could not check first win; using current-run fallback:',err);
        chooseMode(replayLoss);
        if(errorText?.isConnected)errorText.textContent='Could not verify replay eligibility. If retry is unavailable, refresh or sign in again.';
      });
    }
  } else if(panel==='inventory'){
    body.innerHTML='<p>Loading your saved collectibles…</p>';
    window.adventureQuest.renderInventory(body);
  } else if(panel==='character'){
    renderQuestCharacter(body);
  } else if(panel==='guild'){
    body.innerHTML=`<p class="mini-meta">Loading live Guild members…</p>`;
    loadPublicGuild(body);
  } else if(panel==='map'){
    renderEditionMap(body, {isOpen:()=>!$('hub-modal').classList.contains('hidden') && $('hub-modal').dataset.panel==='map'});

  }
}
// Edition navigation uses the same database catalog in the opening screen and Rotunda.
// Archived stories are open for non-saving guest play; official replays remain server-authorized.
function returnToPublishedEdition(){
  // A clean reload discards the replay snapshot and requests the current public release.
  window.location.assign(new URL('./', window.location.href).href);
}
async function renderEditionMap(body, {isOpen=()=>true, fromHome=false}={}){
  const intro=escapeHtml(uiCopy('map','intro','Explore the worlds of The Quest.'));
  body.innerHTML=`<p>${intro}</p><p class="mini-meta">Loading worlds…</p>`;
  try{
    const client=window.getAdventureClient?.();
    if(!client)throw Error('Supabase is unavailable.');
    const result=await client.from('editions').select('id,title,season,status').order('published_at',{ascending:true});
    if(result.error)throw result.error;
    const editions=result.data||[];
    let replayList=[], replayWarning='';
    try{
      const {data,error}=await client.auth.getUser();
      if(error && !/session missing|auth session missing/i.test(error.message||''))throw error;
      if(data?.user)replayList=await window.adventureQuest.listReplayEditions();
    }catch(err){replayWarning='Saved replay eligibility could not be checked. Past editions are still available for guest play.';}
    if(!isOpen())return;
    const unlocked=new Set(replayList.map(e=>e.edition_id));
    const active=editions.find(e=>e.status==='active');
    const regions=editions.map(e=>{
      const discovered=['active','archived'].includes(e.status);
      const archived=e.status==='archived';
      const canReplay=archived || (discovered && unlocked.has(e.id));
      const current=e.status==='active';
      const label=current?'CURRENT EDITION':archived?(unlocked.has(e.id)?'PAST EDITION · SAVED REPLAY':'PAST EDITION · GUEST REPLAY'):'COMING SOON';
      const currentButton=current?'<button type="button" class="secondary-button current-edition-link">'+(fromHome?'BACK TO CURRENT ADVENTURE':'RETURN TO CURRENT ADVENTURE')+'</button>':'';
      const replayButton=canReplay?`<button type="button" class="secondary-button replay-region" data-replay-id="${escapeHtml(e.id)}" data-archive="${archived}">REPLAY</button>`:'';
      return `<div class="map-region ${discovered?escapeHtml(e.season)+' discovered':'locked'}"><span>${discovered?'🗺️':'🔒'}</span><strong>${escapeHtml(e.title)}</strong><small>${label}</small>${currentButton}${replayButton}</div>`;
    }).join('');
    const plumPublished=editions.some(e=>/plum blossom prism/i.test(e.title)&&['active','archived'].includes(e.status));
    body.innerHTML=`<p>${intro}</p><div class="rotunda-map-landscape" aria-hidden="true"><div class="rotunda-autumn-land"><span>🍂</span><strong>THE AUTUMN CASTLE</strong></div><div class="rotunda-plum-land"><span>🌸 ${plumPublished?'✧':'🔒'}</span><strong>PLUM BLOSSOM PRISM</strong></div><div class="rotunda-future-land">✦ MORE REALMS AWAIT ✦</div></div><div class="world-map">${regions}</div>${!active?'<p class="mini-meta">No active Studio edition is listed. The existing website fallback remains available.</p>':''}<p class="mini-meta">${escapeHtml(replayWarning)}</p><p class="mini-meta" aria-live="polite" data-map-error></p>`;
    body.querySelectorAll('.current-edition-link').forEach(btn=>btn.addEventListener('click',()=>{
      if(fromHome && active?.id===ACTIVE_EDITION_ID){$('home-world-map').close();return;}
      returnToPublishedEdition();
    }));
    body.querySelectorAll('.replay-region').forEach(btn=>btn.addEventListener('click',()=>{
      if(fromHome)$('home-world-map').close();
      beginEditionReplay(btn.dataset.replayId,btn.dataset.archive==='true');
    }));
  }catch(err){if(isOpen())body.innerHTML=`<p>World map unavailable: ${escapeHtml(err.message)}</p>`;}
}
const homeMapDialog=$('home-world-map');
const homeMapButton=$('home-map-btn');
if(homeMapDialog && homeMapButton){
  if(new URLSearchParams(location.search).has('preview_edition'))homeMapButton.hidden=true;
  homeMapButton.addEventListener('click',()=>{
    homeMapDialog.showModal();
    renderEditionMap($('home-map-content'),{fromHome:true,isOpen:()=>homeMapDialog.open});
  });
  $('home-map-close').addEventListener('click',()=>homeMapDialog.close());
}
let replayStarting=false;
async function beginEditionReplay(editionId,archive=false){
  if(replayStarting || !editionId)return;
  const api=window.adventureQuest;
  const previous=api.currentReplayEdition();
  const guestRepeat=api.isGuestReplay() && previous===editionId;
  const btns=document.querySelectorAll('#hub-modal-body button, #home-map-content button, #start-btn');
  replayStarting=true;
  const previousDisabled=[...btns].map(btn=>btn.disabled);
  btns.forEach(btn=>btn.disabled=true);
  api.selectReplayEdition(editionId,archive||guestRepeat);
  transition(async()=>{
    try{
      if(await startGame())$('hub-modal').classList.add('hidden');
      else if(previous)api.selectReplayEdition(previous,api.isGuestReplay());
      else api.clearReplayEdition();
    }finally{replayStarting=false;btns.forEach((btn,i)=>{btn.disabled=previousDisabled[i];});}
  });
}

// Guild data comes from an authenticated, read-only, moderated Supabase function.
// Fetch the top five first; each Load More action requests five additional records.
// The player rank is the rank for THEIR saved guild, regardless of the selected tab.
let guildRequestCounter=0;
const GUILD_PAGE_SIZE=5;
const GUILD_MAX_RESULTS=100; // The existing quest_public_guild RPC caps p_limit at 100.
async function loadPublicGuild(container, tier, limit=GUILD_PAGE_SIZE){
  const request=++guildRequestCounter;
  const knownTiers=['LEGENDARY','RARE','GOOD','MEDIUM','BASIC'];
  const selected=knownTiers.includes(tier)?tier:(knownTiers.includes(EDITION.outcomes[state.outcome]?.tier)?EDITION.outcomes[state.outcome].tier:'BASIC');
  const requestedLimit=Math.min(GUILD_MAX_RESULTS,Math.max(GUILD_PAGE_SIZE,limit));
  try{
    const client=window.getAdventureClient?.();
    if(!client)throw new Error('Supabase is not connected');
    const {data,error}=await client.rpc('quest_public_guild', {
      p_edition_id:ACTIVE_EDITION_ID,p_tier:selected,p_limit:requestedLimit
    });
    if(error)throw error;
    if(request!==guildRequestCounter || $('hub-modal').dataset.panel!=='guild')return;
    const guilds=Array.isArray(data?.guilds)?data.guilds:[];
    const members=Array.isArray(data?.members)?data.members:[];
    const ownTier=knownTiers.includes(data?.your_guild)?data.your_guild:null;
    const ownRank=Number(data?.your_rank)||null;
    const ownName=String(state.user?.username||'Traveler');
    const ownGuildMeta=guilds.find(g=>g.tier===ownTier);
    const selectedGuildMeta=guilds.find(g=>g.tier===selected);
    const selectedCount=Math.max(0,Number(selectedGuildMeta?.members)||0);
    const hasMore=members.length<selectedCount && members.length<GUILD_MAX_RESULTS;
    const guildButtons=guilds.map(g=>`<button type="button" class="guild-tier-button ${g.tier===selected?'selected':''}" data-guild-tier="${escapeHtml(g.tier)}" aria-pressed="${g.tier===selected}">${escapeHtml(g.tier)} <span>${Number(g.members)||0}</span></button>`).join('');
    const displayRows=members.map(m=>`<div class="guild-member-row ${m.is_you?'your-guild':''}" role="row">
      <span class="guild-rank">#${Number(m.rank)||'—'}</span>
      <span class="guild-name">${escapeHtml(m.username||'Adventurer')}${m.is_you?' <small>(you)</small>':''}</span>
      <span>${m.duration_ms==null?'—':formatDuration(m.duration_ms)}</span>
      <span>${Number(m.attempts)||0}</span>
    </div>`).join('');
    const rankText=ownTier&&ownRank?`You're #${ownRank} in the ${ownTier} Guild`:'Complete an adventure to earn a Guild rank.';
    container.innerHTML=`<div class="guild-your-standing"><div><strong>Your standing</strong><p>${escapeHtml(rankText)}</p></div>${ownTier&&ownRank?'<button type="button" id="guild-share-rank" class="secondary-button">SHARE MY RANK</button>':''}</div>
      <p id="guild-share-feedback" class="mini-meta" role="status" aria-live="polite"></p>
      <p class="mini-meta">Choose a Guild to view its fastest adventurers.</p>
      <div class="guild-tier-options">${guildButtons}</div>
      <div class="guild-member-grid" role="table" aria-label="${escapeHtml(selected)} Guild rankings">
        <div class="guild-member-row guild-member-header" role="row"><span>Rank</span><span>Adventurer</span><span>Time</span><span>Attempts</span></div>
        ${displayRows || '<p class="guild-empty">No visible members in this guild yet.</p>'}
      </div>
      <div class="guild-pagination"><p class="mini-meta">Showing ${members.length} of ${selectedCount} ${escapeHtml(selected)} Guild members.${selectedCount>GUILD_MAX_RESULTS?' First 100 ranks available.':''}</p>
        ${hasMore?'<button type="button" class="secondary-button" id="guild-load-more">LOAD MORE</button>':''}
      </div>`;
    container.querySelectorAll('[data-guild-tier]').forEach(button=>button.addEventListener('click',()=>{
      container.innerHTML='<p class="mini-meta">Loading Guild members…</p>';
      loadPublicGuild(container,button.dataset.guildTier,GUILD_PAGE_SIZE);
    }));
    container.querySelector('#guild-load-more')?.addEventListener('click',()=>{
      const button=container.querySelector('#guild-load-more');
      button.disabled=true;
      button.textContent='LOADING…';
      loadPublicGuild(container,selected,requestedLimit+GUILD_PAGE_SIZE);
    });
    container.querySelector('#guild-share-rank')?.addEventListener('click',async()=>{
      window.QuestAnalytics?.action('rank_share_click');
      const feedback=container.querySelector('#guild-share-feedback');
      const url=location.origin+location.pathname;
      // Only share public information, never email addresses or account IDs.
      const shareText=`I'm #${ownRank} in the ${ownTier} Guild in The Autumn Castle! Join The Quest: ${url}`;
      try{
        await navigator.clipboard.writeText(shareText);
        window.QuestAnalytics?.action('rank_copy');
        feedback.textContent='Your Guild rank and adventure link were copied!';
      }catch(err){
        // A text field fallback lets the player copy manually when clipboard APIs are blocked.
        feedback.textContent='Copy your rank message below:';
        const field=document.createElement('textarea');
        field.className='guild-share-fallback';
        field.readOnly=true;
        field.value=shareText;
        field.setAttribute('aria-label','Guild rank message to copy');
        feedback.appendChild(field);
        field.focus();field.select();
      }
    });
  }catch(err){
    if(request!==guildRequestCounter || $('hub-modal').dataset.panel!=='guild')return;
    const message=String(err?.message||err);
    container.innerHTML=`<p>Could not load the Guild Hall.</p><p class="mini-meta">${escapeHtml(message)}</p><button type="button" class="secondary-button" id="guild-retry">RETRY</button>`;
    container.querySelector('#guild-retry')?.addEventListener('click',()=>loadPublicGuild(container,selected,requestedLimit));
  }
}

// Prevent native form submission from refreshing the page when Enter is pressed.
const usernamePrompt=$('username-prompt');
if(usernamePrompt) usernamePrompt.addEventListener('submit',event=>{
  event.preventDefault();
  $('start-btn')?.click();
});

// v1.1.1: restore missing start button event registration.
$('start-btn').addEventListener('click', async () => {
  const button=$('start-btn');
  if(button.disabled)return;
  button.disabled=true;
  try {
    if(new URLSearchParams(location.search).has('preview_edition')){
      window.adventureQuest.clearReplayEdition();
      transition(startGame);
      return;
    }
    if(window.adventureQuest.isReplayAttempt()){returnToPublishedEdition();return;}
    await window.adventureAuth.ensureAdventurer();
    window.adventureQuest.clearReplayEdition();
    const status=await window.adventureQuest.loadStatus();
    if(status?.completed){window.adventureQuest.restoreCompletedRun(status);return;}
    if(status?.blocked){window.adventureQuest.restoreFailedRun(status);return;}
    transition(startGame);
  }catch(err){if(!err?.inlineHandled)alert('Cannot enter the forest: '+err.message);}
  finally{button.disabled=false;}
});
// Phase 3B + 4: Swipeable Rotunda and account-saved Traveler appearance.
const ROTUNDA_ROOMS=['share','guild','character','map'];
const QUEST_CLOAK_COLORS={dark_blue:'#263d63',black:'#161b26',light_blue:'#78b4d5'};
const QUEST_DEFAULT_LOADOUT={cloak_color:'dark_blue',equipped_item_id:null,equipped_pet_id:null};
let questLoadout={...QUEST_DEFAULT_LOADOUT};
let questLoadoutInitialized=false;
let rotundaSwipeStart=null;
function updateRotundaRoom(panel){
 const root=$('hub-forest')||document.querySelector('.hub-forest');
 const el=$('hub-modal');if(!el)return;
 const room=ROTUNDA_ROOMS.includes(panel)?panel:'guild';
 el.dataset.room=room;
 if(root){root.classList.add('rotunda-active');root.dataset.room=room;
  const background=ACTIVE_STUDIO_CONFIG?.theme?.hub_backgrounds?.[room];
  const safe=/^(assets\/[\w.\-/]+|https:\/\/[^"'()<>\s]+)$/i.test(String(background||''));
  root.style.setProperty('--rotunda-background',safe?`url("${background}")`:'none');
 }
 const nav=$('rotunda-progress');if(!nav)return;
 nav.innerHTML='';
 ROTUNDA_ROOMS.forEach((r,i)=>{
  const b=document.createElement('button');b.type='button';b.className='rotunda-dot'+(r===room?' active':'');
  b.textContent=['Share','Guild','Items','Map'][i];b.setAttribute('aria-label',r==='character'?'Character and inventory':r);
  b.setAttribute('aria-current',r===room?'page':'false');b.addEventListener('click',()=>showHubPanel(r));nav.appendChild(b);
 });
}
function rotateRotunda(delta){
 const room=$('hub-modal')?.dataset.room||'guild';
 const index=ROTUNDA_ROOMS.indexOf(room);
 showHubPanel(ROTUNDA_ROOMS[(index+delta+ROTUNDA_ROOMS.length)%ROTUNDA_ROOMS.length]);
}
function initializeRotunda(){
 document.querySelector('.hub-forest')?.classList.add('rotunda-active');
 if(questLoadoutInitialized)return;
 questLoadoutInitialized=true;
 $('rotunda-prev')?.addEventListener('click',()=>rotateRotunda(-1));
 $('rotunda-next')?.addEventListener('click',()=>rotateRotunda(1));
 const modal=$('hub-modal');
 if(modal){
  modal.addEventListener('touchstart',e=>{if(e.touches.length===1)rotundaSwipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  modal.addEventListener('touchend',e=>{if(!rotundaSwipeStart||!e.changedTouches.length)return;
   const dx=e.changedTouches[0].clientX-rotundaSwipeStart.x,dy=e.changedTouches[0].clientY-rotundaSwipeStart.y;
   rotundaSwipeStart=null;if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.5)rotateRotunda(dx<0?1:-1);
  },{passive:true});
 }
 loadQuestAppearance().catch(err=>console.info('Traveler appearance:',err.message));
}
function questSaveLoadoutLocally(){
 try{sessionStorage.setItem('quest_preview_loadout',JSON.stringify(questLoadout));}catch(_e){}
}
async function questAccount(){
 if(window.adventureQuest?.previewMode||window.adventureQuest?.isGuestReplay())return null;
 const client=window.getAdventureClient?.();if(!client)return null;
 const {data:{user}}=await client.auth.getUser();return user?{client,user}:null;
}
async function loadQuestAppearance(){
 questLoadout={...QUEST_DEFAULT_LOADOUT};questCompanionArt=questPetArt=null;
 const account=await questAccount();
 if(account){
  const {data,error}=await account.client.from('traveler_loadouts').select('cloak_color,equipped_item_id,equipped_pet_id').eq('user_id',account.user.id).maybeSingle();
  if(error){console.info('Appearance unavailable until SQL installed:',error.message);}else if(data){questLoadout={...QUEST_DEFAULT_LOADOUT,...data};}
 }else{
  try{questLoadout={...QUEST_DEFAULT_LOADOUT,...JSON.parse(sessionStorage.getItem('quest_preview_loadout')||'{}')};}catch(_e){}
 }
 refreshTravelerAppearance();
}
async function saveQuestAppearance(){
 refreshTravelerAppearance();questSaveLoadoutLocally();
 const account=await questAccount();if(!account)return;
 const {error}=await account.client.from('traveler_loadouts').upsert({user_id:account.user.id,...questLoadout},{onConflict:'user_id'});
 if(error)throw error;
}
function refreshTravelerAppearance(){
 const color=QUEST_CLOAK_COLORS[questLoadout.cloak_color]||QUEST_CLOAK_COLORS.dark_blue;
 document.documentElement.style.setProperty('--traveler-cloak-color',color);
 document.body.dataset.travelerCloak=questLoadout.cloak_color;
 // Palette-swapped copies of the ORIGINAL seven-frame Traveler. Preserve the
 // existing intro, pacing, idle, peek and walking poses for every cloak color.
 const cloakAssetPrefix={dark_blue:'dark-blue',black:'black',light_blue:'light-blue'}[questLoadout.cloak_color]||'dark-blue';
 for(const frame of ['idle','peek','wave','walk1','walk2','walk3','walk4']){
   document.documentElement.style.setProperty(`--quest-traveler-${frame}`,`url("assets/traveler-${cloakAssetPrefix}-${frame}.png")`);
 }
 document.documentElement.style.setProperty('--quest-cloak-sprite',`url("assets/traveler-${cloakAssetPrefix}-idle.png")`);
 // Do not add geometric overlays: the original fabric pixels are recolored directly.
 document.querySelectorAll('.traveler-cloak-overlay').forEach(el=>el.remove());
 renderEquippedCompanions();
}
let questCompanionArt=null;
let questPetArt=null;
async function lookupQuestEquippedArt(){
 const account=await questAccount();if(!account)return;
 const ids=[questLoadout.equipped_item_id,questLoadout.equipped_pet_id].filter(Boolean);if(!ids.length){questCompanionArt=questPetArt=null;renderEquippedCompanions();return;}
 const {data,error}=await account.client.from('collectibles').select('id,title,image_path').in('id',ids);
 if(error)throw error;
 questCompanionArt=data?.find(x=>x.id===questLoadout.equipped_item_id)?.image_path||null;
 questPetArt=data?.find(x=>x.id===questLoadout.equipped_pet_id)?.image_path||null;
 renderEquippedCompanions();
 const preview=document.querySelector('.rotunda-character-item');
 if(preview)preview.innerHTML=[questCompanionArt,questPetArt].filter(Boolean).map(src=>`<img src="${escapeHtml(artUrl(src))}" alt="Equipped companion">`).join('');
}
function renderEquippedCompanions(){
 const holders=[...document.querySelectorAll('#traveler, .traveler-home-journey, .hub-traveler')];
 for(const holder of holders){
  for(const key of ['item','pet']){
   let el=holder.querySelector(`.quest-equipped-${key}`);
   const art=key==='pet'?questPetArt:questCompanionArt;
   if(!art){el?.remove();continue;}
   if(!el){el=document.createElement('img');el.className=`quest-equipped-${key} quest-equipped-companion`;el.alt=key==='pet'?'Equipped pet':'Equipped collectible';holder.appendChild(el);}
   const src=artUrl(art);if(el.getAttribute('src')!==src)el.src=src;
  }
 }
}
async function renderQuestCharacter(body){
 if(window.adventureQuest?.isGuestReplay()){body.innerHTML='<p>Guest replay rewards are not saved. Return to the current adventure to use your saved character and inventory.</p>';return;}
 body.innerHTML=`<p>Choose your Traveler’s cloak, then equip one saved collectible to accompany you through every scene.</p><div class="rotunda-character-stage"><div class="rotunda-character-avatar" role="img" aria-label="Your selected hooded Traveler"></div><div class="rotunda-character-item" aria-hidden="true"></div></div><h3>Cloak color</h3><div id="quest-cloak-options" class="rotunda-cloak-options"></div><h3>Equip an item</h3><div id="quest-equip-items" class="rotunda-equipment">Loading your inventory…</div><h3>Pets <span class="rotunda-lock-label">🔒</span></h3><div id="quest-equip-pets" class="rotunda-equipment"><p class="mini-meta">Pets are locked for now, but can be found within the forest… if you’re lucky.</p></div><p class="mini-meta" id="quest-loadout-status" role="status" aria-live="polite"></p><h3>All saved collectibles</h3><div id="quest-all-inventory"></div>`;
 const cloakBox=body.querySelector('#quest-cloak-options');
 const drawCloaks=()=>{
  cloakBox.innerHTML='';
  for(const [id,label] of [['dark_blue','Dark Blue'],['black','Black'],['light_blue','Light Blue']]){
   const b=document.createElement('button');b.type='button';b.className='rotunda-cloak-choice'+(questLoadout.cloak_color===id?' selected':'');
   b.innerHTML=`<span class="rotunda-cloak-swatch" style="background:${QUEST_CLOAK_COLORS[id]}"></span>${label}`;
   b.addEventListener('click',async()=>{questLoadout.cloak_color=id;drawCloaks();
    try{await saveQuestAppearance();}catch(err){setQuestLoadoutStatus(err.message);}
   });cloakBox.appendChild(b);
  }
 };
 drawCloaks();
 const account=await questAccount();
 let collectibles=[];
 try{
  if(account){
   const {data:owned,error}=await account.client.from('player_inventory').select('collectible_id').eq('player_id',account.user.id);if(error)throw error;
   const ids=(owned||[]).map(x=>x.collectible_id);if(ids.length){
    const {data,error:ce}=await account.client.from('collectibles').select('id,title,tier,image_path,edition_id').in('id',ids);if(ce)throw ce;collectibles=data||[];
   }
  }
  if(body.isConnected&&$('hub-modal')?.dataset.panel==='character'){
   const items=collectibles.filter(x=>!(/pupp/i.test(x.title||'')));
   const pets=collectibles.filter(x=>/pupp/i.test(x.title||''));
   const petLock=body.querySelector('.rotunda-lock-label');if(petLock)petLock.textContent=pets.length?'🔓':'🔒';
   drawQuestEquipment(body.querySelector('#quest-equip-items'),items,'equipped_item_id','No collectibles saved yet.');
   drawQuestEquipment(body.querySelector('#quest-equip-pets'),pets,'equipped_pet_id','🔒 Pets are locked for now, but can be found within the forest… if you’re lucky.');
   const collection=body.querySelector('#quest-all-inventory');
   collection.innerHTML='<div class="inventory-grid">'+(collectibles.map(x=>`<div class="inventory-tile unlocked"><span class="inventory-tier">${escapeHtml(x.tier)}</span><img src="${escapeHtml(artUrl(x.image_path))}" alt="${escapeHtml(x.title)}"><span class="inventory-label">${escapeHtml(x.title)}</span></div>`).join('')||'<p>Nothing collected yet.</p>')+'</div>';
   lookupQuestEquippedArt().catch(()=>{});
  }
 }catch(err){setQuestLoadoutStatus('Could not load inventory: '+err.message);}
}
function setQuestLoadoutStatus(message){const el=$('quest-loadout-status');if(el)el.textContent=message;}
function drawQuestEquipment(host,items,field,empty){
 if(!host)return;host.innerHTML='';
 if(!items.length){host.textContent=empty;return;}
 const emptyBtn=document.createElement('button');emptyBtn.type='button';emptyBtn.className='rotunda-equipment-choice';emptyBtn.textContent='Unequip';
 emptyBtn.addEventListener('click',()=>chooseQuestEquipment(field,null));host.appendChild(emptyBtn);
 for(const item of items){
  const b=document.createElement('button');b.type='button';b.className='rotunda-equipment-choice';
  const img=document.createElement('img');img.src=artUrl(item.image_path);img.alt='';b.appendChild(img);
  const text=document.createElement('span');text.textContent=item.title;b.appendChild(text);
  if(questLoadout[field]===item.id)b.classList.add('selected');
  b.addEventListener('click',()=>chooseQuestEquipment(field,item.id));host.appendChild(b);
 }
}
async function chooseQuestEquipment(field,id){
 questLoadout[field]=id;setQuestLoadoutStatus('Saving Traveler appearance…');
 try{await saveQuestAppearance();await lookupQuestEquippedArt();setQuestLoadoutStatus('Traveler appearance saved.');
  if($('hub-modal')?.dataset.panel==='character')showHubPanel('character');
 }catch(err){setQuestLoadoutStatus('Could not save equipment: '+err.message);}
}
window.addEventListener('keydown',e=>{
 if(!$('screen-hub')?.classList.contains('active')||!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();rotateRotunda(e.key==='ArrowRight'?1:-1);
});

$('hub-close').addEventListener('click',()=> $('hub-modal').classList.add('hidden'));
$('hub-open-menu').addEventListener('click',()=>showHubPanel(state.outcome==='perished'?'share':'guild'));
document.querySelectorAll('[data-hub-panel]').forEach(btn=>btn.addEventListener('click',()=>showHubPanel(btn.dataset.hubPanel)));
function formatDuration(ms){
  const s=Math.max(0,Math.floor(ms/1000));
  return `${Math.floor(s/60)}m ${String(s%60).padStart(2,'0')}s`;
}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
