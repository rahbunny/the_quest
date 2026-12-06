/* Visual-only renderer. Does not change story snapshots or database calls. */
(()=>{
 const base='assets/plum-blossom-prism/';
 const rand=(a,b)=>a+Math.random()*(b-a);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const effects=new Map();
 const lights={red:[[15,42,'rgba(255,121,87,.92)']],blue:[[15,42,'rgba(176,219,255,.92)']],purple:[[15,42,'rgba(204,164,255,.86)']],obs:[[15,42,'rgba(248,236,199,.82)']],guild:[[20,35,'rgba(245,221,164,.85)'],[76,35,'rgba(245,221,164,.75)']]};
 function setup(host,kind){
  if(!host)return;
  let e=effects.get(host);
  if(!e){const c=document.createElement('canvas');c.className='plum-fx';c.setAttribute('aria-hidden','true');host.append(c);e={c,ctx:c.getContext('2d')};effects.set(host,e);}
  if(e.kind!==kind){Object.assign(e,{kind,clouds:[],blossoms:[],nextFog:0,nextPetal:0});}
 }
 function scene(id,presentation,custom){
  const host=document.querySelector('#screen-question .game-scene');if(!host)return;
  host.querySelectorAll('.plum-glows,.plum-harp').forEach(x=>x.remove());
  if(!document.body.classList.contains('plum-live-edition')){delete host.dataset.plumKind;delete host.dataset.plumMemory;return;}
  const cast=presentation.characters||[];
  const memory=/^memory_/.test(id);
  let memoryCast='';
  if(memory){if(cast.includes('fire'))memoryCast='fire'; else if(cast.includes('wisp'))memoryCast='wisp'; else if(cast.includes('basilisk'))memoryCast='basilisk';}
  let kind='outdoor', bg=custom;
  if(/^hidden_/.test(id)){kind='obs';bg=base+'backgrounds/observation_v3.png';}
  else if(/^guild_/.test(id)){kind='guild';}
  else if(!memory){
   if(cast.includes('fire'))kind='red';else if(cast.includes('wisp'))kind='blue';else if(cast.includes('basilisk'))kind='purple';
   if(['red','blue','purple'].includes(kind))bg=base+'backgrounds/cell_'+kind+'.png';
  }
  host.dataset.plumKind=kind;
  if(memory) host.dataset.plumMemory='true'; else delete host.dataset.plumMemory;
  document.getElementById('scene-backdrop').style.backgroundImage=`url("${bg||base+'backgrounds/homepage.png'}")`;
  const glows=document.createElement('div');glows.className='plum-glows';glows.setAttribute('aria-hidden','true');
  for(const [x,y,color] of lights[kind]||[]){const l=document.createElement('span');l.className='plum-glow';l.style.cssText=`left:${x}%;top:${y}%;--glow:${color};--period:${rand(1.6,3.1)}s;--delay:-${rand(0,2)}s`;glows.append(l);}host.append(glows);
  if(cast.includes('wisp')){const harp=document.createElement('img');harp.className='plum-harp';harp.src=base+'characters/harp-prop.png';harp.alt='';host.append(harp);}
  setup(host,kind);const e=effects.get(host);Object.assign(e,{clouds:[],blossoms:[],nextFog:0,nextPetal:0,memory,memoryCast});
 }
 function drawBlossom(ctx,x,y,s,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle='rgba(235,171,202,.88)';for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.beginPath();ctx.ellipse(0,-s*.55,s*.36,s*.58,0,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.fillStyle='rgba(214,127,176,.58)';ctx.beginPath();ctx.ellipse(0,0,s*.25,s*.25,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(246,231,188,.9)';ctx.fillRect(0,0,1,1);ctx.restore();}

 function drawPixel(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
 function drawMemoryFire(ctx,w,h,t){const baseX=w*.73,baseY=h*.54;const flick=Math.sin(t*.006)*1.5;const flames=[[ -18,-12,6,12,'rgba(255,111,73,.82)'],[ 0,-22,7,15,'rgba(255,166,73,.78)'],[ 19,-10,6,12,'rgba(255,111,73,.82)'],[-2,8,6,10,'rgba(255,140,70,.68)']];
  for(const f of flames){const [dx,dy,fw,fh,col]=f;drawPixel(ctx,baseX+dx,baseY+dy+flick,fw,fh,col);drawPixel(ctx,baseX+dx+2,baseY+dy-4+flick,fw-2,fh-4,'rgba(255,216,126,.55)');}}
 function drawMemoryWispCritters(ctx,w,h,t){const pts=[[.67,.49,1.3,.8],[.79,.46,1,.5],[.83,.57,1.1,-.6],[.7,.61,.9,-.7]];for(const [px,py,s,ph] of pts){const bob=Math.sin(t*.003+ph)*1.5;const x=w*px,y=h*py+bob;drawPixel(ctx,x,y,3*s,3*s,'rgba(166,215,255,.85)');drawPixel(ctx,x+1*s,y-1,1,1,'rgba(238,249,255,.95)');drawPixel(ctx,x+4*s,y+1*s,1,1,'rgba(117,181,245,.9)');}}
 function drawMemoryPrism(ctx,w,h,t){const cx=w*.74, cy=h*.52;const pulse=(Math.sin(t*.0035)+1)/2;ctx.save();ctx.strokeStyle=`rgba(199,181,255,${0.35+pulse*.18})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-18,cy+24);ctx.lineTo(cx,cy-24);ctx.lineTo(cx+25,cy+18);ctx.lineTo(cx-18,cy+24);ctx.stroke();ctx.strokeStyle='rgba(124,206,255,.45)';ctx.beginPath();ctx.moveTo(cx-3,cy-4);ctx.lineTo(cx+20,cy+14);ctx.stroke();ctx.restore();}
 let last=0;
 function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;const plum=document.body.classList.contains('plum-live-edition');if(plum)setup(document.querySelector('.scene-home'),'outdoor');
  for(const [host,e] of effects){if(!plum||reduced.matches||document.hidden||!host.closest('.screen')?.classList.contains('active'))continue;
   const {c,ctx}=e;if(!ctx)continue;const w=Math.max(1,Math.round(c.clientWidth/4)),h=Math.max(1,Math.round(c.clientHeight/4));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}ctx.clearRect(0,0,w,h);
   e.nextFog-=dt;e.nextPetal-=dt;
   if(e.nextFog<=0){if(e.kind!=='guild')e.clouds.push({x:-.65,y:rand(.63,.82),v:rand(.03,.05),alpha:rand(.07,.13),len:rand(.35,.5)});e.nextFog=rand(12,22);}
   if(e.nextPetal<=0){if(e.kind==='outdoor')e.blossoms.push({x:rand(.03,.97),y:-.06,v:rand(.024,.042),drift:rand(.004,.01),phase:rand(0,6.28),rot:rand(0,6.28),spin:rand(-.42,.42),size:rand(1.45,2.4)*Math.min(1,c.clientWidth/800)});e.nextPetal=c.clientWidth<=650?rand(3.8,6.5):rand(2.1,4.2);}
   for(const f of e.clouds){f.x+=dt*f.v;ctx.fillStyle=`rgba(193,187,216,${f.alpha})`;const x=Math.floor(f.x*w),y=Math.floor(f.y*h),ww=Math.floor(w*f.len);ctx.fillRect(x,y,ww,Math.max(1,Math.floor(h*.028)));ctx.fillRect(x+Math.floor(ww*.1),y-2,Math.floor(ww*.72),2);ctx.fillRect(x+Math.floor(ww*.18),y+Math.floor(h*.028),Math.floor(ww*.78),2);}
   e.clouds=e.clouds.filter(f=>f.x<1.1);
   for(const p of e.blossoms){p.y+=dt*p.v;p.phase+=dt*1.02;p.rot+=dt*p.spin;p.x+=Math.sin(p.phase)*p.drift*dt*8;drawBlossom(ctx,Math.round(p.x*w),Math.round(p.y*h),p.size,Math.sin(p.phase)*.18+p.rot*.06);}
   e.blossoms=e.blossoms.filter(p=>p.y<1.08&&p.x>-.08&&p.x<1.08);
   if(e.memory){if(e.memoryCast==='fire')drawMemoryFire(ctx,w,h,t);else if(e.memoryCast==='wisp')drawMemoryWispCritters(ctx,w,h,t);else if(e.memoryCast==='basilisk')drawMemoryPrism(ctx,w,h,t);}
  }requestAnimationFrame(frame);
 }
 window.plumAtmosphere={scene};requestAnimationFrame(frame);
})();
