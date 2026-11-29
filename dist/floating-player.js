const preferenceKey='sub-webamp-preference';
const volumeKey='sub-webamp-volume';
const music={player:null,ready:false,blocked:false,manualPaused:false,opened:false,hasGesture:false,userInteracted:false,volume:32,progress:null,startedAt:0,confirmedAt:0,timer:0,widget:null,playButton:null,status:null,engine:null};

function readStored(key,fallback){try{return localStorage.getItem(key)??fallback}catch{return fallback}}
function saveStored(key,value){try{localStorage.setItem(key,value)}catch{/* The player still works for this visit. */}}
function statusFromEngine(){try{return music.player?.getPlayerMediaStatus?.()||music.player?.getMediaStatus?.()||'STOPPED'}catch{return 'STOPPED'}}
function seekingPosition(){
  const input=music.engine?.querySelector('input[title="Seeking Bar"]');
  if(!input)return null;
  const value=Number(input.value),range=Number(input.max)-Number(input.min);
  return Number.isFinite(value)&&range>0?{value,range}:null;
}
function paint(message){
  const status=statusFromEngine();
  let playing=music.ready&&status==='PLAYING'&&!music.blocked&&music.confirmedAt>0;
  if(music.blocked)playing=false;
  music.widget.dataset.playing=String(playing);
  music.playButton.disabled=!music.ready;
  music.widget.querySelectorAll('[data-track-step]').forEach(button=>button.disabled=!music.ready);
  music.widget.querySelector('[data-music-volume]').disabled=!music.ready;
  music.playButton.setAttribute('aria-label',playing?'Pause Late Shift':'Play Late Shift');
  music.playButton.innerHTML=playing?'<span aria-hidden="true">Ⅱ</span>':'<span aria-hidden="true">▶</span>';
  music.status.textContent=message||(music.blocked?'Tap play to start the music':playing?'Playing · Late Shift':music.ready?'Late Shift · ready':'Loading Webamp');
  music.widget.querySelector('[data-music-toggle]').setAttribute('aria-label',music.opened?'Close music controls':'Open music controls');
}
function confirmUserChoice(state){music.manualPaused=state==='paused';saveStored(preferenceKey,state)}
function pause({manual=true}={}){
  if(manual)confirmUserChoice('paused');music.blocked=false;music.progress=null;
  try{if(statusFromEngine()==='PLAYING')music.player.pause()}catch{}
  paint('Paused · Late Shift');
}
function play({manual=false,gesture=false}={}){
  if(!music.ready)return;
  if(manual){confirmUserChoice('playing');music.manualPaused=false}
  if(music.manualPaused&&!manual)return;
  music.blocked=false;music.startedAt=performance.now();music.confirmedAt=0;music.progress=seekingPosition();
  try{if(statusFromEngine()==='CLOSED')music.player.reopen();music.player.play()}catch(error){music.blocked=true;paint('Playback could not start · press play to retry');return}
  paint(gesture?'Starting · Late Shift':'Trying to start · Late Shift');
}
function togglePlayback(){if(!music.ready)return;if(statusFromEngine()==='PLAYING'&&!music.blocked&&music.confirmedAt>0)pause();else play({manual:true,gesture:true})}
function loadScript(){
  if(typeof window.Webamp==='function')return Promise.resolve();
  if(window.__portfolioWebampScript)return window.__portfolioWebampScript;
  window.__portfolioWebampScript=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./vendor/webamp/webamp.bundle.min.js',import.meta.url).href;script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error('Webamp could not be loaded'));document.head.append(script)});
  return window.__portfolioWebampScript;
}
async function initializeEngine(){
  try{
    await loadScript();
    if(typeof window.Webamp!=='function'||!window.Webamp.browserIsSupported())throw new Error('This browser does not support Webamp.');
    music.player=new window.Webamp({
      initialTracks:[{url:new URL('./assets/music/late-shift.mp3',import.meta.url).href,metaData:{artist:'5u8han Radio',title:'Late Shift'},duration:48}],
      enableHotkeys:false,enableMediaSession:true,zIndex:1,
      windowLayout:{main:{position:{left:0,top:0}},equalizer:{position:{left:0,top:116}},playlist:{position:{left:0,top:232},size:{extraWidth:0,extraHeight:0}}}
    });
    await music.player.renderInto(music.engine);
    music.player.setVolume(music.volume);
    if(!music.player.isRepeatEnabled())music.player.toggleRepeat();
    music.ready=true;
    if(music.manualPaused)paint('Paused · Late Shift');
    else play({gesture:false});
    if(music.player.onClose)music.player.onClose(()=>{music.blocked=false;paint('Player ready · Late Shift')});
  }catch(error){
    music.ready=false;music.status.textContent='Webamp is unavailable in this browser';
    music.widget.dataset.playing='false';music.widget.classList.add('is-unavailable');
    console.warn('Webamp could not initialize.',error);
  }
}
function syncPlayback(){
  if(!music.ready||document.hidden)return;
  const state=statusFromEngine();
  if(state!=='PLAYING'){if(music.manualPaused){music.progress=null;paint('Paused · Late Shift')}else if(!music.blocked){if(music.startedAt&&performance.now()-music.startedAt>8000){music.blocked=true;paint('Tap play to start the music')}else{music.progress=null;paint()}}return}
  const now=performance.now(),position=seekingPosition(),previous=music.progress;
  if(position&&previous){let delta=position.value-previous.value;if(delta<0)delta+=position.range;if(delta>0&&delta<position.range*.12)music.confirmedAt=now}
  music.progress=position;
  if(music.confirmedAt){music.blocked=false;paint('Playing · Late Shift')}
  else if(now-music.startedAt>8000){music.blocked=true;try{music.player.pause()}catch{}paint('Tap play to start the music')}
  else paint('Starting · Late Shift');
}
function setOpen(open){
  music.opened=open;music.widget.dataset.open=String(open);
  const toggle=music.widget.querySelector('[data-music-toggle]'),panel=music.widget.querySelector('[data-music-panel]');
  const returnFocus=panel.contains(document.activeElement);
  toggle.setAttribute('aria-expanded',String(open));panel.setAttribute('aria-hidden',String(!open));panel.inert=!open;
  if(open)music.widget.querySelector('[data-music-play]').focus({preventScroll:true});else if(returnFocus)toggle.focus({preventScroll:true});
}

export function mountFloatingPlayer(){
  if(document.querySelector('#floating-music'))return;
  music.manualPaused=readStored(preferenceKey,'auto')==='paused';
  const storedVolume=Number(readStored(volumeKey,'32'));music.volume=Number.isFinite(storedVolume)?Math.max(0,Math.min(100,storedVolume)):32;
  music.engine=document.createElement('div');music.engine.id='webamp-engine';music.engine.className='webamp-engine';music.engine.setAttribute('aria-hidden','true');music.engine.inert=true;document.body.append(music.engine);
  const widget=document.createElement('aside');widget.id='floating-music';widget.className='floating-music';widget.dataset.open='false';widget.dataset.playing='false';widget.setAttribute('aria-label','Floating music player');
  widget.innerHTML=`<button class="music-orb" type="button" data-music-toggle aria-expanded="false" aria-controls="music-panel" aria-label="Open music controls"><span class="music-glyph" aria-hidden="true">♫</span><span class="music-equalizer" aria-hidden="true"><i></i><i></i><i></i></span></button><div class="music-panel" id="music-panel" data-music-panel aria-hidden="true" inert><div class="music-panel-heading"><span class="music-brand-mark" aria-hidden="true">♫</span><div><p>5U8HAN RADIO</p><strong>Late Shift</strong><small>Original synth loop</small></div><button type="button" class="music-collapse" data-music-close aria-label="Close music controls">×</button></div><div class="music-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="music-transport"><button type="button" data-track-step="previous" aria-label="Previous track" disabled>◀|</button><button type="button" data-music-play aria-label="Play Late Shift" disabled><span aria-hidden="true">▶</span></button><button type="button" data-track-step="next" aria-label="Next track" disabled>|▶</button><label class="music-volume"><span aria-hidden="true">◖</span><span class="sr-only">Volume</span><input type="range" min="0" max="100" value="${music.volume}" data-music-volume aria-label="Volume" disabled></label></div><p class="music-playback-status" data-music-status role="status" aria-live="polite">Loading Webamp</p></div>`;
  document.body.append(widget);music.widget=widget;music.playButton=widget.querySelector('[data-music-play]');music.status=widget.querySelector('[data-music-status]');
  widget.querySelector('[data-music-toggle]').addEventListener('click',()=>setOpen(!music.opened));
  widget.querySelector('[data-music-close]').addEventListener('click',()=>setOpen(false));
  music.playButton.addEventListener('click',togglePlayback);
  widget.querySelectorAll('[data-track-step]').forEach(button=>button.addEventListener('click',()=>{if(!music.ready)return;confirmUserChoice('playing');music.manualPaused=false;music.blocked=false;try{music.player[button.dataset.trackStep==='previous'?'previousTrack':'nextTrack']();music.startedAt=performance.now();music.confirmedAt=0;music.progress=seekingPosition();paint('Starting · Late Shift')}catch{paint('Track controls are unavailable')}}));
  widget.querySelector('[data-music-volume]').addEventListener('input',event=>{music.volume=Number(event.target.value);saveStored(volumeKey,String(music.volume));music.player?.setVolume(music.volume)});
  document.addEventListener('pointerdown',event=>{if(music.opened&&!widget.contains(event.target))setOpen(false)});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&music.opened)setOpen(false)});
  const unlock=()=>{music.userInteracted=true;if(!music.ready)return;if(music.manualPaused){music.hasGesture=true;return}if(music.hasGesture)return;music.hasGesture=true;if(statusFromEngine()!=='PLAYING')play({gesture:true})};
  document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{capture:true});
  music.timer=window.setInterval(syncPlayback,500);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&music.ready&&!music.manualPaused)syncPlayback()});
  paint();initializeEngine().then(()=>{if(music.userInteracted&&!music.manualPaused&&music.blocked)play({gesture:true})});
}
