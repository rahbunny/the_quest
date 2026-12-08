/* Optional per-scene visual overrides; no changes to game decisions or rewards. */
(()=>{
 const saved=new Map();
 const set=(el,k,v)=>{if(!saved.has(el))saved.set(el,new Map());const m=saved.get(el);if(!m.has(k))m.set(k,[el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]);el.style.setProperty(k,v,'important');};
 function reset(){document.querySelectorAll('#screen-question .game-scene').forEach(el=>{delete el.dataset.studioFall;el.querySelectorAll('.studio-fall').forEach(e=>e.remove())});document.querySelectorAll('.studio-extra-prop').forEach(e=>e.remove());for(const [el,m] of saved){for(const [k,[v,p]] of m){if(v)el.style.setProperty(k,v,p);else el.style.removeProperty(k)}}saved.clear();}
 const num=(v,d,min=0,max=100)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function apply(node,artUrl){reset();if(!node)return;const scene=document.querySelector('#screen-question .game-scene');if(!scene)return;
 falling(scene,node._studioFallEffect);
 if(node._studioCustomBackground&&node.presentation?.background){const bg=document.getElementById('scene-backdrop');if(bg){const path=artUrl(node.presentation.background);bg.style.backgroundImage=`url(${JSON.stringify(path)})`;}}
 const layout=node._studioLayout||{};
 const actors=[...scene.querySelectorAll('.studio-creature[data-character]')];const traveler=scene.querySelector('#traveler');if(traveler)actors.push(traveler);const builtHarp=scene.querySelector('.plum-harp');if(builtHarp)actors.push(builtHarp);
 for(const el of actors){const key=el===traveler?'traveler':el===builtHarp?'harp':el.dataset.character;if(!Object.hasOwn(layout,key))continue;const a=layout[key];if(!a||typeof a!=='object')continue;
 const w=num(a.w,15,1),h=num(a.h,29,1),x=num(a.x,20,0,100-w),y=num(a.y,60,0,100-h);
 for(const [k,v] of Object.entries({left:x+'%',top:y+'%',right:'auto',bottom:'auto',width:w+'%',height:h+'%','max-width':'none','max-height':'none',opacity:String(num(a.opacity,100)/100),'object-fit':'contain','object-position':'center bottom',transform:a.flipX?'scaleX(-1)':'none',transition:'none'}))set(el,k,v);
 const target=el===traveler?el.querySelector('.traveler-sprite')||el:el;
 if(['stationary','breathing','hovering'].includes(a.animation)||reduced()){set(el,'animation','none');set(target,'animation',reduced()||a.animation==='stationary'?'none':a.animation==='hovering'?'studioLayoutHover 4s steps(10,end) infinite':'studioLayoutBreath 5s steps(8,end) infinite');}
 // Keep the Wisp's harp next to her when her placement is explicitly edited.
 if(key==='wisp'&&!layout.harp){const harp=scene.querySelector('.plum-harp');if(harp){set(harp,'left',Math.max(0,x-w*.16)+'%');set(harp,'top',Math.min(95,y+h*.65)+'%');set(harp,'right','auto');set(harp,'bottom','auto');set(harp,'width',Math.max(2,w*.37)+'%');set(harp,'height',Math.max(3,h*.4)+'%');}}
 }
 for(const a of Array.isArray(node._studioProps)?node._studioProps:[]){if(!a||typeof a.image!=='string'||!(/^(assets\/|https:\/\/)/.test(a.image)))continue;const im=document.createElement('img');im.className='studio-extra-prop';im.src=artUrl(a.image);im.alt='';im.setAttribute('aria-hidden','true');const w=num(a.w,16,1),h=num(a.h,25,1);Object.assign(im.style,{position:'absolute',left:num(a.x,50,0,100-w)+'%',top:num(a.y,55,0,100-h)+'%',width:w+'%',height:h+'%',opacity:String(num(a.opacity,100)/100),zIndex:String(Math.round(num(a.z,6,0,20))),objectFit:'contain',transform:a.flipX?'scaleX(-1)':'none',imageRendering:'pixelated',pointerEvents:'none',animation:reduced()?'none':a.animation==='hovering'?'studioLayoutHover 4s steps(10,end) infinite':a.animation==='breathing'?'studioLayoutBreath 5s steps(8,end) infinite':'none'});scene.append(im);}
 }
 const css=document.createElement('style');css.textContent='@keyframes studioLayoutBreath{0%,100%{scale:1 1}50%{scale:1 1.025}}@keyframes studioLayoutHover{0%,100%{translate:0 0}50%{translate:0 -6px}}@media(prefers-reduced-motion:reduce){.game-scene .studio-creature,.game-scene .traveler,.game-scene .traveler-sprite{animation:none!important}}';document.head.append(css);
 function falling(host,mode){
  host.querySelectorAll('.studio-fall').forEach(e=>e.remove());delete host.dataset.studioFall;
  if(!['none','blossoms','leaves'].includes(mode))return;host.dataset.studioFall=mode;
  if(mode==='none'||reduced())return;
  const layer=document.createElement('div');layer.className='studio-fall';layer.setAttribute('aria-hidden','true');
  for(let i=0;i<8;i++){const p=document.createElement('span');p.className='studio-fall-particle '+(mode==='leaves'?'studio-fall-leaf':'studio-fall-blossom');p.style.cssText=`left:${(i*37+9)%93}%;--duration:${13+i%4*3}s;--delay:-${i*2.7}s;--drift:${i%2?26:-22}px;--fall-color:${mode==='leaves'?['#b98b48','#a26745','#c1a15d'][i%3]:'#d99abc'}`;layer.append(p)}host.append(layer);
 }
 const fxCSS=document.createElement('style');fxCSS.textContent=`.studio-fall{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:8}.studio-fall-particle{position:absolute;top:0;width:9px;height:9px;background:var(--fall-color);opacity:.8;animation:studioFall var(--duration) linear var(--delay) infinite;image-rendering:pixelated}.studio-fall-blossom{clip-path:polygon(33% 0,66% 0,66% 33%,100% 33%,100% 66%,66% 66%,66% 100%,33% 100%,33% 66%,0 66%,0 33%,33% 33%)}.studio-fall-leaf{width:8px;height:12px;clip-path:polygon(50% 0,75% 0,75% 20%,100% 20%,100% 60%,75% 60%,75% 80%,50% 80%,50% 100%,25% 100%,25% 80%,0 80%,0 40%,25% 40%,25% 20%,50% 20%)}@keyframes studioFall{0%{top:-6%;transform:translateX(0) rotate(0)}50%{transform:translateX(var(--drift)) rotate(100deg)}100%{top:106%;transform:translateX(0) rotate(240deg)}}@media(max-width:650px){.studio-fall-particle{width:6px;height:6px}.studio-fall-leaf{height:9px}.studio-fall-particle:nth-child(n+6){display:none}}@media(prefers-reduced-motion:reduce){.studio-fall{display:none}}`;document.head.append(fxCSS);
 window.questSceneLayout={apply,reset,falling};
})();
