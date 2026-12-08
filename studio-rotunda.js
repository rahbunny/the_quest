/* Quest Studio 2.0 Phase 4: appearance only. No replay or reward authority. */
(()=>{
'use strict';
const rooms=['share','guild','character','map'];
const fallbackLabels={share:'SHARE',guild:'GUILD',character:'CHARACTER',map:'MAP'};
const data=()=>{const d=typeof ACTIVE_STUDIO_CONFIG!=='undefined'&&ACTIVE_STUDIO_CONFIG?._studioRotunda;return d?.enabled===true?d:null};
const safeArt=v=>typeof v==='string'&&/^(assets\/[\w.\/-]+|https:\/\/[^\s"'()<>]+)$/i.test(v)&&!v.split('/').includes('..')?v:'';
const num=(v,min,max,def)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):def;
const ordered=()=>{const d=data(), out=[];for(const b of d?.buttons||[]){if(rooms.includes(b.room)&&!out.includes(b.room))out.push(b.room)}return [...out,...rooms.filter(r=>!out.includes(r))]};
const label=r=>String(data()?.buttons?.find(b=>b.room===r)?.label||fallbackLabels[r]);
function applyNavigation(){const nav=document.querySelector('.hub-actions');if(nav){for(const r of ordered()){const b=nav.querySelector(`[data-hub-panel="${r}"]`);if(b){b.textContent=label(r);b.setAttribute('aria-label',label(r));nav.append(b)}}}}
function applyRoom(r){const d=data(),cfg=d?.rooms?.[r],root=document.querySelector('.hub-forest'),body=document.getElementById('hub-modal-body');if(root){if(cfg&&/^#[0-9a-f]{6}$/i.test(cfg.color||''))root.style.backgroundColor=cfg.color;else root.style.removeProperty('background-color')}
 if(!cfg||!body)return;const head=document.getElementById('hub-modal-heading');if(head&&cfg.title)head.textContent=String(cfg.title);body.querySelector('.studio-rotunda-intro')?.remove();if(cfg.text){const p=document.createElement('p');p.className='studio-rotunda-intro';p.textContent=String(cfg.text);body.before(p)}
}
function clearIntro(){document.querySelectorAll('.studio-rotunda-intro').forEach(e=>e.remove())}
function mapArt(body){const d=data();if(!d||!Array.isArray(d.regions))return;const land=body.querySelector('.rotunda-map-landscape');if(!land)return;land.replaceChildren();Object.assign(land.style,{display:'block',position:'relative',aspectRatio:'16 / 9',minHeight:'0',backgroundColor:/^#[0-9a-f]{6}$/i.test(d.rooms?.map?.color||'')?d.rooms.map.color:'var(--night)',backgroundImage:safeArt(d.rooms?.map?.background)?`url("${safeArt(d.rooms.map.background)}")`:'none',backgroundSize:'contain',backgroundPosition:'center',backgroundRepeat:'no-repeat'});
 for(const a of d.regions.slice(0,100)){const el=document.createElement('div');const w=num(a.w,5,100,40),h=num(a.h,5,100,30);Object.assign(el.style,{position:'absolute',left:num(a.x,0,100-w,0)+'%',top:num(a.y,0,100-h,0)+'%',width:w+'%',height:h+'%',display:'flex',alignItems:'center',justifyContent:'flex-end',flexDirection:'column',overflow:'hidden',backgroundColor:'var(--panel)',border:'1px solid var(--line)',boxSizing:'border-box'});const art=safeArt(a.art);if(art){const im=document.createElement('img');im.src=art;im.alt='';Object.assign(im.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',imageRendering:'pixelated'});el.append(im)}const text=document.createElement('strong');text.textContent=String(a.label||'');Object.assign(text.style,{position:'relative',padding:'3px',fontSize:'clamp(7px, 1.5vw, 12px)',textAlign:'center',color:'var(--qt-panel-ink)',background:'var(--panel)',width:'100%',overflowWrap:'anywhere'});el.append(text);land.append(el)}
}
if(typeof updateRotundaRoom==='function'){const original=updateRotundaRoom;updateRotundaRoom=function(panel){original(panel);applyNavigation();const nav=document.getElementById('rotunda-progress');if(!nav||!data())return;const buttons=[...nav.children];for(const r of ordered()){const b=buttons[rooms.indexOf(r)];if(b){b.textContent=label(r);b.style.width='auto';b.style.padding='0 7px';b.style.fontSize='9px';b.setAttribute('aria-label',label(r));nav.append(b)}}};}
if(typeof rotateRotunda==='function'){const original=rotateRotunda;rotateRotunda=function(delta){if(!data())return original(delta);const list=ordered();const current=document.getElementById('hub-modal')?.dataset.room||'guild';const i=list.indexOf(current);showHubPanel(list[(Math.max(0,i)+delta+list.length)%list.length])};}
if(typeof showHubPanel==='function'){const original=showHubPanel;showHubPanel=function(panel){clearIntro();const result=original(panel);applyNavigation();applyRoom(panel);return result};}
if(typeof renderEditionMap==='function'){const original=renderEditionMap;renderEditionMap=async function(body,opts){const result=await original(body,opts);if(!opts?.isOpen||opts.isOpen())mapArt(body);return result};}
})();
