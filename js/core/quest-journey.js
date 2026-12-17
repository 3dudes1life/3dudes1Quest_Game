/* Shared route metadata; three adventures share one connected route. */
(() => {
  'use strict';
  const worlds=Object.freeze([
    {id:'socal',name:'Southern California',url:'index.html'},
    {id:'tahoe',name:'Lake Tahoe',url:'tahoe.html'},
    {id:'alaska',name:'Alaska',url:'alaska.html'}, {id:'hawaii',name:'Hawaii'}, {id:'costa-rica',name:'Costa Rica'}
  ].map(Object.freeze));
  const key='3dudes1quest_journey';
  const travelKey=key+':arrival', travelHash='#campaign-arrival';
  let departing=false, acknowledgeArrival;
  let completed=QuestRuntime.readSave(key)||{};
  // Migrate badges from existing campaign saves without rewriting those saves.
  if(QuestRuntime.readSave('3dudes1quest-save-109')?.state?.adventureComplete)completed.socal=true;
  if(QuestRuntime.readSave('3dudes1quest_tahoe_v250')?.bossDefeated)completed.tahoe=true;
  if(QuestRuntime.readSave('3dudes1quest_alaska_v340')?.bossDefeated)completed.alaska=true;
  function complete(id){QuestSurvival.complete(id);if(!worlds.some(w=>w.id===id&&w.url))return;completed[id]=true;const saved=QuestRuntime.writeSave(key,completed);render();return saved}
  function render(){
    document.querySelectorAll('.journeyRoute').forEach(el=>el.remove());
    const current=document.querySelector('[data-world]')?.dataset.world||(document.querySelector('#tahoeApp')?'tahoe':'socal');
    for(const panel of document.querySelectorAll('#journal,#pauseMenu,#titleScreen .card,#openingCard')){
      const route=document.createElement('ol');route.className='journeyRoute';route.setAttribute('aria-label','Five-world quest');
      for(const [i,world] of worlds.entries()){
        const item=document.createElement('li');if(world.id===current)item.setAttribute('aria-current','step');
        const label=document.createElement(world.url?'a':'span');label.textContent=`${i+1}. ${world.name}`;
        if(world.url)label.href=world.url;
        const status=document.createElement('small');status.textContent=(QuestSurvival.enabled()?QuestSurvival.state.completedWorlds.includes(world.id):completed[world.id])?'CLEARED':world.url?(world.id===current?'YOU ARE HERE':'PLAYABLE'):'COMING SOON';
        item.append(label,status);route.append(item);
      }
      panel.append(route);
    }
  }
  function next(id){const index=worlds.findIndex(w=>w.id===id);return index>=0?worlds[index+1]||null:null}
  // The handoff belongs to this tab. Durable progress remains in the existing world
  // checkpoints and Survival envelope; travel never creates or resets a campaign.
  function connect(id, button, {save, selected, status}) {
    button.addEventListener('click',()=>{
      const destination=next(id);
      if(departing||!destination?.url)return;
      // Save before awarding/recording travel, then confirm the arrival can be queued.
      if(!save()||!complete(id)){
        status.textContent='Travel paused. Keep this tab open and retry if saving is unavailable. If another tab saved, reload before continuing.';
        return;
      }
      const run=QuestSurvival.enabled()?QuestSurvival.state:null;
      try {
        sessionStorage.setItem(travelKey,JSON.stringify({from:id,to:destination.id,dude:selected(),run:run?.id??null,sequence:run?.sequence??null}));
      } catch (_) {
        status.textContent='Progress saved, but travel could not start. Keep this tab open and try Continue again.';
        return;
      }
      const url=new URL(destination.url,location.href);
      if(QuestSurvival.testing)url.searchParams.set('tester','1');
      if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))url.searchParams.set('qa','');
      url.hash=travelHash;
      departing=true;
      button.disabled=true;
      location.assign(url);
    });
    addEventListener('pageshow',event=>{
      if(event.persisted){departing=false;button.disabled=false}
    });
  }
  function arrive(id, {panel, ready, start, save, pause}) {
    if(location.hash!==travelHash)return false;
    let ticket;
    try {ticket=JSON.parse(sessionStorage.getItem(travelKey))} catch (_) {}
    if(ticket?.to!==id||next(ticket.from)?.id!==id||!Number.isInteger(ticket.dude)||ticket.dude<0||ticket.dude>2)return false;

    panel.dataset.campaignArrival='';
    const status=document.createElement('p');
    status.dataset.arrivalStatus='';
    status.setAttribute('role','status');
    status.textContent='Preparing your checkpoint…';
    const skip=document.createElement('button');
    skip.type='button';
    skip.id='skipArrival';
    skip.textContent='Skip introduction';
    panel.append(status,skip);

    const duration=2800;
    let timer, loaded=false, skipRequested=false, finished=false, focused=document.hasFocus();
    const events=new AbortController();
    const canStart=()=>!document.hidden&&focused&&document.hasFocus()&&
      (!(navigator.maxTouchPoints||matchMedia('(pointer: coarse)').matches)||innerWidth>=innerHeight);
    function clearTravel() {
      history.replaceState(history.state,'',location.pathname+location.search);
      try {sessionStorage.removeItem(travelKey)} catch (_) {}
    }
    function stop(message) {
      finished=true;
      events.abort();
      clearTimeout(timer);
      status.textContent=message;
      skip.textContent='Open standalone world';
      skip.onclick=()=>{clearTravel();location.reload()};
    }
    function enter() {
      if(finished||!loaded||!canStart())return;
      const run=QuestSurvival.enabled()?QuestSurvival.state:null;
      if((run?.id??null)!==ticket.run||(run&&(run.sequence!==ticket.sequence||!QuestSurvival.live()||!QuestSurvival.ownsSave()))){
        stop('This campaign changed in another session. Reload to retry or open the standalone world.');
        return;
      }
      finished=true;
      events.abort();
      clearTimeout(timer);
      start(ticket.dude);
      // Survival's enter() already saves a complete world and team envelope.
      if(run?QuestSurvival.ownsSave():save())clearTravel();
      else {
        acknowledgeArrival=clearTravel;
        pause('Arrival could not be saved. Keep this tab open to retry Save, or reload to retry arrival.');
      }
    }
    function schedule() {
      clearTimeout(timer);
      if(finished||!loaded)return;
      if(!canStart()){
        status.textContent='Return to the game in landscape to continue.';
        return;
      }
      status.textContent='Adventure begins shortly.';
      if(skipRequested)enter();
      else timer=setTimeout(enter,duration);
    }
    skip.onclick=()=>{skipRequested=true;schedule()};
    addEventListener('focus',()=>{focused=true;schedule()},{signal:events.signal});
    addEventListener('blur',()=>{focused=false;schedule()},{signal:events.signal});
    addEventListener('resize',schedule,{signal:events.signal});
    document.addEventListener('visibilitychange',schedule,{signal:events.signal});
    ready.then(ok=>{
      if(!ok){stop('Artwork could not load. Reconnect and reload to retry arrival.');return}
      loaded=true;
      schedule();
    }).catch(()=>stop('Artwork could not load. Reconnect and reload to retry arrival.'));
    return true;
  }
  function arrivalSaved() {
    const callback=acknowledgeArrival;
    acknowledgeArrival=null;
    callback?.();
  }
  window.QuestJourney=Object.freeze({worlds,complete,next,render,connect,arrive,arrivalSaved,departing:()=>departing});
  document.addEventListener('DOMContentLoaded',render);
})();
