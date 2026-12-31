// 保留使用者的播放意願，背景暫停和手動關閉分開處理。
export function music(button,labels){
 let audio,context,filter,wanted=false,attempt=0,held=false;
 function update(){
  const on=wanted && !document.hidden && !audio?.paused;
  button.textContent=labels()[on?'mute':'snd'];
  button.setAttribute('aria-pressed',String(on));
 }
 function stop(){
  ++attempt;
  wanted=false;
  audio?.pause();
  update();
 }
 function init(){
  audio=new Audio('snd/song.mp3');
  audio.loop=true;
  const Context=window.AudioContext||window.webkitAudioContext;
  if(Context)try{
   context=new Context();
   filter=context.createBiquadFilter();
   filter.type='lowpass';
   filter.frequency.value=16000;
   const gain=context.createGain();
   gain.gain.value=.55;
   filter.connect(gain).connect(context.destination);
   context.createMediaElementSource(audio).connect(filter);
  }catch{
   context?.close().catch(()=>{});
   context=filter=null;
  }
  audio.addEventListener('error',stop);
  audio.addEventListener('pause',()=>{
   if(audio.paused && !document.hidden && !held && wanted)stop();
  });
 }
 async function play(){
  const id=++attempt;
  wanted=true;
  try{
   if(!audio)init();
   // iOS 需要在同一次點擊中呼叫兩者，不能先 await。
   await Promise.all([context?.resume(),audio.play()]);
   if(id===attempt)update();
  }catch(error){
   if(id!==attempt)return;
   stop();
   console.warn(error);
  }
 }
 function visibility(){
  if(!wanted)return;
  if(document.hidden){
   ++attempt;
   audio.pause();
   update();
  }else if(!held)play();
 }
 // 看作品時先停，回到深海再接著唱
 function hold(on){held=on;if(!wanted)return;if(on){++attempt;audio.pause()}else play()}
 button.onclick=()=>wanted?stop():play();
 document.addEventListener('visibilitychange',visibility);
 return {update,hold,depth(s,end){
  if(filter)filter.frequency.value=16000*Math.pow(.22,Math.min(1,s/4))*(1+end*3.5);
 }};
}
