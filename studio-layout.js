/* Optional per-scene visual overrides; no changes to game decisions or rewards. */
(()=>{
 const saved=new Map();
 const set=(el,k,v)=>{if(!saved.has(el))saved.set(el,new Map());const m=saved.get(el);if(!m.has(k))m.set(k,[el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]);el.style.setProperty(k,v,'important');};
 function reset(){for(const [el,m] of saved){for(const [k,[v,p]] of m){if(v)el.style.setProperty(k,v,p);else el.style.removeProperty(k)}}saved.clear();}
 const num=(v,d,min=0,max=100)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function apply(node,artUrl){reset();if(!node)return;const scene=document.querySelector('#screen-question .game-scene');if(!scene)return;
 if(node._studioCustomBackground&&node.presentation?.background){const bg=document.getElementById('scene-backdrop');if(bg){const path=artUrl(node.presentation.background);bg.style.backgroundImage=`url(${JSON.stringify(path)})`;}}
 const layout=node._studioLayout;if(!layout||typeof layout!=='object')return;
 const actors=[...scene.querySelectorAll('.studio-creature[data-character]')];const traveler=scene.querySelector('#traveler');if(traveler)actors.push(traveler);
 for(const el of actors){const key=el===traveler?'traveler':el.dataset.character;if(!Object.hasOwn(layout,key))continue;const a=layout[key];if(!a||typeof a!=='object')continue;
 const w=num(a.w,15,1),h=num(a.h,29,1),x=num(a.x,20,0,100-w),y=num(a.y,60,0,100-h);
 for(const [k,v] of Object.entries({left:x+'%',top:y+'%',right:'auto',bottom:'auto',width:w+'%',height:h+'%','max-width':'none','max-height':'none',opacity:String(num(a.opacity,100)/100),'object-fit':'contain','object-position':'center bottom',transform:'none',transition:'none'}))set(el,k,v);
 const target=el===traveler?el.querySelector('.traveler-sprite')||el:el;
 if(['stationary','breathing','hovering'].includes(a.animation)||reduced()){set(el,'animation','none');set(target,'animation',reduced()||a.animation==='stationary'?'none':a.animation==='hovering'?'studioLayoutHover 4s steps(10,end) infinite':'studioLayoutBreath 5s steps(8,end) infinite');}
 // Keep the Wisp's harp next to her when her placement is explicitly edited.
 if(key==='wisp'){const harp=scene.querySelector('.plum-harp');if(harp){set(harp,'left',Math.max(0,x-w*.16)+'%');set(harp,'top',Math.min(95,y+h*.65)+'%');set(harp,'right','auto');set(harp,'bottom','auto');set(harp,'width',Math.max(2,w*.37)+'%');set(harp,'height',Math.max(3,h*.4)+'%');}}
 }
 }
 const css=document.createElement('style');css.textContent='@keyframes studioLayoutBreath{0%,100%{scale:1 1}50%{scale:1 1.025}}@keyframes studioLayoutHover{0%,100%{translate:0 0}50%{translate:0 -6px}}@media(prefers-reduced-motion:reduce){.game-scene .studio-creature,.game-scene .traveler,.game-scene .traveler-sprite{animation:none!important}}';document.head.append(css);
 window.questSceneLayout={apply,reset};
})();
