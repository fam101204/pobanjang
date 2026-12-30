'use strict';
// The same music trim applies on initial playback and live slider changes.
const shellGain=.245,defaultMix=Object.freeze({fx:50,bgm:45.5});
const musicGain=level=>(level/500)*.7;
// Load short original samples once. Unlock playback from a user gesture on mobile.
class BattleSound {
 constructor(){
   this.context=null;this.buffers={};this.ready={};this.epoch=0;this.voices=new Set();this.flight=null;
   this.fxLevel=defaultMix.fx;this.musicLevel=defaultMix.bgm;
   this.music=true;this.song=null;this.lastTrack=-Infinity;this.enabled=false;this.blocked=false;
   this.files=Object.fromEntries(['fire','earth','armor','track','air','bgm'].map(name=>[
     name,window.gameSamples?.[name]
       ? Promise.resolve(Uint8Array.from(atob(window.gameSamples[name]),c=>c.charCodeAt(0)).buffer)
       : fetch('audio/'+name+(name==='bgm'?'.mp3':'.wav')).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
   ]));
 }
 unlock(){
   if(!this.enabled)return;
   try{
     if(!this.context){
       const AudioEngine=window.AudioContext||window.webkitAudioContext;
       if(!AudioEngine)return;
       this.context=new AudioEngine();this.master=this.context.createGain();
       this.fxBus=this.context.createGain();this.fxBus.gain.value=this.fxLevel/defaultMix.fx;
       this.fxBus.connect(this.master);
       const limiter=this.context.createDynamicsCompressor();
       this.master.gain.value=.72;this.master.connect(limiter);limiter.connect(this.context.destination);
       for(const [name,file] of Object.entries(this.files)){
         this.ready[name]=file.then(bytes=>bytes&&this.context.decodeAudioData(bytes))
           .then(buffer=>{this.buffers[name]=buffer;if(name==='bgm')this.syncMusic()}).catch(()=>{});
       }
     }
     if(this.context.state!=='running')this.context.resume().then(()=>this.syncMusic()).catch(()=>{});
     this.syncMusic();
   }catch{}
 }
 // Personal levels are applied after network cues. Never transmit a player's volume.
 setLevels(fx,bgm){
   this.fxLevel=fx;this.musicLevel=bgm;
   if(!this.context)return;
   const scale=(param,value)=>{
     const now=this.context.currentTime;
     param.cancelScheduledValues(now);
     param.setTargetAtTime(value,now,.012);
   };
   if(this.fxBus)scale(this.fxBus.gain,fx/defaultMix.fx);
   if(this.song)scale(this.song.gain.gain,musicGain(bgm));
 }
 previewShot(){
   this.unlock();
   if(!this.fxLevel||!this.enabled)return;
   if(this.preview){try{this.preview.source.stop()}catch{}}
   this.preview=this.playLocal('fire',.79*shellGain,1,0,false,true);
 }
 // Separate the loop from short effects so dialogs and map loads never restart it.
 syncMusic(leave=false){
   const c=this.context;
   if(!this.enabled||!this.music||document.hidden||leave){
     if(this.song){this.song.source.stop();this.song.source.disconnect();this.song.gain.disconnect();this.song=null}
     return;
   }
   if(this.song||!c||!this.buffers.bgm)return;
   const source=c.createBufferSource(),gain=c.createGain();
   source.buffer=this.buffers.bgm;source.loop=true;gain.gain.value=musicGain(this.musicLevel);
   source.connect(gain);gain.connect(this.master);source.start();
   this.song={source,gain};
 }
 stop(){
   this.epoch++;
   for(const voice of this.voices){try{voice.source.stop()}catch{}}
   this.voices.clear();this.flight=null;this.lastTrack=-Infinity;
 }
 // Apply the mix before publishing the cue so guests replay the same level once.
 playShell(name,volume,rate=1,pan=0,loop=false){
   return this.play(name,volume*shellGain,rate,pan,loop);
 }
 play(name,volume,rate=1,pan=0,loop=false){
   if(!loop)this.onCue?.(name,volume,rate,pan);
   return this.playLocal(name,volume,rate,pan,loop);
 }
 playLocal(name,volume,rate=1,pan=0,loop=false,preview=false){
   if(!this.enabled||(this.blocked&&!preview)||document.hidden||!this.context)return null;
   if(!this.buffers[name]||this.context.state!=='running'){
     if(!loop&&this.ready[name]){
       const stamp=performance.now(),epoch=this.epoch;
       Promise.all([this.ready[name],this.context.resume()]).then(()=>{
         if(this.buffers[name]&&this.context.state==='running'&&epoch===this.epoch&&performance.now()-stamp<400)
           this.playLocal(name,volume,rate,pan,false,preview);
       }).catch(()=>{});
     }
     return null;
   }
   const c=this.context,source=c.createBufferSource(),gain=c.createGain();
   const stereo=c.createStereoPanner?c.createStereoPanner():null;
   source.buffer=this.buffers[name];source.loop=loop;source.playbackRate.value=rate;gain.gain.value=volume;
   source.connect(gain);
   if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(this.fxBus)}else gain.connect(this.fxBus);
   const voice={source,gain,stereo};this.voices.add(voice);
   source.onended=()=>{this.voices.delete(voice);source.disconnect();gain.disconnect();stereo?.disconnect()};
   source.start();return voice;
 }
 tracks(pan){
   const time=performance.now()/1000;if(time-this.lastTrack<.17)return;
   this.lastTrack=time;
   this.play('track',.196,.93+Math.random()*.13,pan);
 }
 airflow(shot,pan){
   if(!shot){if(this.flight){this.flight.source.stop();this.flight=null}return}
   if(!this.flight)this.flight=this.playShell('air',.018,1,pan,true);
   if(!this.flight)return;
   const now=this.context.currentTime,rise=Math.max(-1,Math.min(1,shot.vy/250));
   this.flight.source.playbackRate.setTargetAtTime(1.12-rise*.28,now,.09);
   this.flight.gain.gain.setTargetAtTime(shellGain*(.067+Math.max(0,rise)*.055),now,.08);
   this.flight.stereo?.pan.setTargetAtTime(pan,now,.08);
 }
}
