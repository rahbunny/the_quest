/* Rotunda presentation only. Existing renderer owns retry, replay, rewards and equipment. */
(()=>{'use strict';
const rooms=['share','guild','character','map'];
const root=()=>document.querySelector('.hub-forest');
const cfg=()=>typeof ACTIVE_STUDIO_CONFIG!=='undefined'&&ACTIVE_STUDIO_CONFIG?._studioRotunda?.enabled===true?ACTIVE_STUDIO_CONFIG._studioRotunda:null;
const safe=v=>typeof v==='string'&&/^(assets\/[\w.\/-]+|https:\/\/[^\s"'()<>]+)$/i.test(v)&&!v.split('/').includes('..');
// Keep the original continent, coast, and forest pixels. Only the connected
// violet water and its shore glow are recolored to match the current palette.
const sharedMap='assets/rotunda/world-map.png';
const referenceNight=[33,28,53], referenceLine=[108,96,131];
const rgb=hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16));
const clampChannel=x=>Math.max(0,Math.min(255,Math.round(x)));
let themedMapCache=null;
function recolorMapWater(pixels,w,h,night,line){
 const total=w*h, seen=new Uint8Array(total), queue=new Uint32Array(total);
 let head=0,tail=0;
 function visit(i){
  if(seen[i])return;seen[i]=1;
  const p=i*4,r=pixels[p],g=pixels[p+1],b=pixels[p+2];
  // Water and the purple shoreline are cooler than the land and pink trees.
  // Flooding only from the outer edge ensures isolated inland pixels stay intact.
  if(pixels[p+3]===0||b<=r+3||b<=g+4||r<g-10||b-r>60)return;
  queue[tail++]=i;
 }
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}
 for(let y=1;y<h-1;y++){visit(y*w);visit(y*w+w-1);}
 while(head<tail){
  const i=queue[head++],p=i*4,x=i%w;
  if(x>0)visit(i-1);if(x<w-1)visit(i+1);
  if(i>=w)visit(i-w);if(i<total-w)visit(i+w);
  // Blend the night-palette offset into the border-palette offset for brighter
  // shoreline pixels, retaining every original texture and brightness detail.
  const shade=Math.max(0,Math.min(1,((pixels[p]+pixels[p+1]+pixels[p+2])/3-51)/29));
  for(let c=0;c<3;c++){
   const delta=(night[c]-referenceNight[c])*(1-shade)+(line[c]-referenceLine[c])*shade;
   pixels[p+c]=clampChannel(pixels[p+c]+delta);
  }
 }
}
function setMapImage(img,custom){
 const source=safe(custom)?custom:sharedMap;
 if(source!==sharedMap){img.src=source;return;} // Studio-provided art is already edition-specific.
 const config=typeof ACTIVE_STUDIO_CONFIG!=='undefined'?ACTIVE_STUDIO_CONFIG:{};
 const id=typeof ACTIVE_EDITION_ID!=='undefined'?ACTIVE_EDITION_ID:'';
 const palette=window.QuestTheme?.resolve(config||{},id);
 if(!palette){img.src=source;return;}
 const key=palette.night.toLowerCase()+'/'+palette.line.toLowerCase();
 if(key==='#211c35/#6c6083'){img.src=source;return;} // The approved original Plum map.
 if(themedMapCache?.key===key){img.src=themedMapCache.url;return;}
 // Hide the untinted image until recoloring is ready, so no purple flashes on replay.
 img.style.visibility='hidden';
 img.addEventListener('load',()=>{
  try{
   const canvas=document.createElement('canvas');
   canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   if(!ctx||!canvas.width||!canvas.height)throw Error('Map canvas unavailable');
   ctx.drawImage(img,0,0);
   const data=ctx.getImageData(0,0,canvas.width,canvas.height);
   recolorMapWater(data.data,canvas.width,canvas.height,rgb(palette.night),rgb(palette.line));
   ctx.putImageData(data,0,0);
   const url=canvas.toDataURL('image/png');
   themedMapCache={key,url};
   img.addEventListener('load',()=>{img.style.visibility='';},{once:true});
   img.src=url;
  }catch(err){console.warn('[The Quest] Map theme unavailable:',err.message);img.style.visibility='';}
 },{once:true});
 img.addEventListener('error',()=>{img.style.visibility='';},{once:true});
 img.src=source;
}
function art(panel){
 const r=root();if(!r)return;
 const room=rooms.includes(panel)?panel:'guild';
 let pan=r.querySelector('.panorama');
 if(!pan){pan=document.createElement('div');pan.className='panorama';pan.setAttribute('aria-hidden','true');const track=document.createElement('div');track.className='panorama-track';const img=document.createElement('img');img.src='assets/rotunda/panorama.png';img.alt='';track.append(img);pan.append(track);r.prepend(pan)}
 const track=pan.querySelector('.panorama-track');
 track.style.setProperty('--pan-offset',(-25*rooms.indexOf(room))+'%');
 const isPlum=/plum/i.test(String(ACTIVE_EDITION_ID)+' '+String(ACTIVE_STUDIO_CONFIG?.title||''));
 const configured=cfg()?.rooms?.[room]?.background||ACTIVE_STUDIO_CONFIG?.theme?.hub_backgrounds?.[room];
 const mobile=window.matchMedia('(max-width:650px)').matches;
 // Guild artwork is the new shared default; explicit custom Studio art still wins.
 const oldGuild=room==='guild'&&/(?:guild[_-]hall\.(?:png|webp|jpg)|scene-castle\.png|rotunda\/panorama\.png)$/i.test(configured||'');
 const custom=safe(configured)&&!oldGuild?configured:room==='guild'?'assets/rotunda/guild-hall-counter.webp':!isPlum&&room!=='map'?(room==='share'?'assets/scene-forest-fork.png':'assets/scene-castle.png'):mobile&&room!=='map'?`assets/rotunda/mobile-${room}.webp`:'';
 const showLayer=room!=='map'&&safe(custom);
 track.hidden=showLayer||!isPlum;track.style.display=track.hidden?'none':'flex';
 let layer=pan.querySelector('.quest-custom-room-art');
 if(showLayer){if(!layer){layer=document.createElement('div');layer.className='quest-custom-room-art';pan.append(layer)}layer.style.backgroundImage=`url("${custom}")`;layer.hidden=false}else if(layer){layer.hidden=true;layer.style.removeProperty('background-image')}
}
const roomMedia=window.matchMedia('(max-width:650px)');
const reflow=()=>{const r=root();if(r?.classList.contains('rotunda-active'))art(r.dataset.room)};
if(roomMedia.addEventListener)roomMedia.addEventListener('change',reflow);else roomMedia.addListener?.(reflow);

if(typeof updateRotundaRoom==='function'){const orig=updateRotundaRoom;updateRotundaRoom=function(panel){const result=orig.apply(this,arguments);art(panel);return result;};}
if(typeof renderEditionMap==='function'){const orig=renderEditionMap;renderEditionMap=async function(body,opts={}){const result=await orig.apply(this,arguments);if(opts.isOpen&&!opts.isOpen())return result;const land=body.querySelector('.rotunda-map-landscape'),list=body.querySelector('.world-map');if(!land||!list)return result;const regions=[...list.querySelectorAll('.map-region')];const map=document.createElement('div');map.className='quest-map-art';const img=document.createElement('img');img.alt='Quest continent: Autumn forest northwest, Plum forest northeast, unexplored grasslands';const custom=cfg()?.rooms?.map?.background||ACTIVE_STUDIO_CONFIG?.theme?.hub_backgrounds?.map;setMapImage(img,custom);map.append(img);if(safe(custom)&&Array.isArray(cfg()?.regions)){for(const child of [...land.children]){if(child.style.position!=='absolute')continue;child.classList.add('quest-map-decoration');map.append(child)}}const remaining=[];for(const node of regions){const title=node.querySelector('strong')?.textContent||'';let pos=null;if(node.classList.contains('autumn')||/autumn/i.test(title))pos=[28,29];else if(node.classList.contains('plum')||/plum/i.test(title))pos=[75,30];if(node.classList.contains('locked')){node.remove();continue}if(!pos){remaining.push(node);continue}if(safe(custom)){const region=cfg()?.regions?.find(x=>x.label&&((/autumn/i.test(title)&&/autumn/i.test(x.label))||(/plum/i.test(title)&&/plum/i.test(x.label))));if(region){const x=Number(region.x)+Number(region.w)/2,y=Number(region.y)+Number(region.h)/2;if(Number.isFinite(x)&&Number.isFinite(y))pos=[Math.max(23,Math.min(77,x)),Math.max(15,Math.min(85,y))]}}Object.assign(node.style,{left:pos[0]+'%',top:pos[1]+'%'});if(/plum/i.test(title))node.querySelector('strong').textContent='Plum Forest';const current=node.querySelector('.current-edition-link');if(current)current.textContent='CURRENT ADVENTURE';if(!node.querySelector('button')){const note=document.createElement('div');note.className='quest-map-availability';note.textContent=node.querySelector('small')?.textContent||'Unavailable';node.append(note)}map.append(node)}const locked=document.createElement('div');locked.className='quest-map-locked';locked.textContent='UNEXPLORED · LOCKED';map.append(locked);land.replaceWith(map);list.className='quest-map-extra';if(!remaining.length)list.remove();return result;};}
if(typeof renderQuestCharacter==='function'){const orig=renderQuestCharacter;renderQuestCharacter=async function(body){const result=await orig.apply(this,arguments);if(document.getElementById('hub-modal')?.dataset.panel!=='character')return result;const stage=body.querySelector('.rotunda-character-stage'),cloaks=body.querySelector('#quest-cloak-options'),inv=body.querySelector('#quest-all-inventory');if(!stage||!cloaks||!inv)return result;const layout=document.createElement('div'),left=document.createElement('div'),right=document.createElement('div');layout.className='character-layout';left.className='character-left';right.className='shelf-scroll';const title=cloaks.previousElementSibling,shelfTitle=inv.previousElementSibling;stage.before(layout);layout.append(left,right);if(title)left.append(title);left.append(cloaks,stage);if(shelfTitle)right.append(shelfTitle);right.append(inv);
try{const account=await questAccount();if(!account)return result;const client=account.client;const [ed,owned]=await Promise.all([client.from('editions').select('id,title,status').order('published_at',{ascending:true}),client.from('player_inventory').select('collectible_id').eq('player_id',account.user.id)]);if(ed.error||owned.error)return result;const ids=(owned.data||[]).map(x=>x.collectible_id);let items=[];if(ids.length){const q=await client.from('collectibles').select('id,title,tier,image_path,edition_id').in('id',ids);if(q.error)return result;items=q.data||[]}if(!inv.isConnected||document.getElementById('hub-modal')?.dataset.panel!=='character')return result;const grid=document.createElement('div');grid.className='shelf-grid';const tiers=['BASIC','MEDIUM','GOOD','RARE','LEGENDARY'];for(const edition of (ed.data||[]).filter(e=>items.some(i=>i.edition_id===e.id))){const h=document.createElement('div');h.className='shelf-title';h.textContent=edition.title;grid.append(h);for(const item of items.filter(i=>i.edition_id===edition.id).sort((a,b)=>tiers.indexOf(a.tier)-tiers.indexOf(b.tier))){const cell=document.createElement('div');cell.className='inventory-tile unlocked';const rank=document.createElement('span');rank.className='inventory-tier';rank.textContent=item.tier;const im=document.createElement('img');im.src=artUrl(item.image_path);im.alt=item.title;const label=document.createElement('span');label.className='inventory-label';label.textContent=item.title;cell.append(rank,im,label);grid.append(cell)}}if(!grid.children.length){const note=document.createElement('p');note.className='shelf-title';note.textContent='Nothing collected yet.';grid.append(note)}inv.replaceChildren(grid)}catch(e){console.info('Inventory shelf layout unavailable; original inventory retained.',e.message)}return result;};}
})();
