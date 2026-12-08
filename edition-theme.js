/* Edition palette: one source, reset on every edition application. */
(function(root){
const defaults={ink:'#f5e9cf',muted:'#b8aa91',panel:'#222832',gold:'#e8b86c',moss:'#687c55',line:'#56606a',night:'#171b22',rust:'#c46b3c'};
const plum={ink:'#f5e9ef',muted:'#cbb5ce',panel:'#29233a',gold:'#e8b86c',moss:'#827ca8',line:'#6c6083',night:'#211c35',rust:'#c78eae'};
const valid=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
function lum(c){const a=c.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function contrast(a,b){let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function readable(f,b){return contrast(f,b)>=4.5?f:contrast('#ffffff',b)>contrast('#000000',b)?'#ffffff':'#000000'}
function resolve(config={},id=''){const isPlum=/plum/i.test(id+' '+(config.title||''));const p={...(isPlum?plum:defaults)};for(const k of Object.keys(p)){if(valid(config.theme?.palette?.[k]))p[k]=config.theme.palette[k]};return p}
function apply(config={},id=''){const p=resolve(config,id),s=document.documentElement.style;for(const [k,v] of Object.entries(p))s.setProperty('--'+k,v);for(const [k,b,f] of [['panel-ink','panel','ink'],['night-ink','night','ink'],['panel-muted','panel','muted'],['night-muted','night','muted'],['primary-ink','rust','ink'],['secondary-ink','moss','ink'],['highlight-ink','panel','gold'],['night-highlight','night','gold']])s.setProperty('--qt-'+k,readable(p[f],p[b]));document.documentElement.dataset.questEdition=id||'autumn-01';return p}
root.QuestTheme={resolve,apply,readable,contrast};if(typeof document!=='undefined')apply();
})(typeof window==='undefined'?globalThis:window);
