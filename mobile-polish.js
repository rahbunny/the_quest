/* Mobile navigation polish: wrap existing presentation entry points only. */
(()=>{'use strict';
const mobile=()=>window.matchMedia('(max-width:650px)').matches;
function toTop(){
  if(!mobile())return;
  window.scrollTo({top:0,left:0,behavior:'instant'});
  const shell=document.querySelector('.game-shell');if(shell)shell.scrollTop=0;
}
// showScreen is called by showNode even when the question screen is already active.
// This also covers transition callbacks and ending animations, without touching answer handling.
if(typeof showScreen==='function'){
  const original=showScreen;
  showScreen=function(name){const result=original.apply(this,arguments);if(name==='question')toTop();return result;};
}
if(typeof updateRotundaRoom==='function'){
  const original=updateRotundaRoom;
  updateRotundaRoom=function(panel){
    const result=original.apply(this,arguments);
    const img=document.querySelector('.panorama-track img');
    if(img&&!img.getAttribute('src')?.includes('mobile-polish-1'))img.src='assets/rotunda/panorama.png?v=mobile-polish-1';
    const modal=document.getElementById('hub-modal');if(modal&&mobile()){modal.scrollTop=0;toTop();}
    return result;
  };
}
})();
