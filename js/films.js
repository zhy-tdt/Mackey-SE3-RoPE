(()=>{
const all=[...document.querySelectorAll('video')];
for(const v of all)v.addEventListener('play',()=>all.forEach(other=>{if(v!==other)other.pause()}));
for(const el of document.querySelectorAll('.film')){
 const v=el.querySelector('video'),rate=el.querySelector('select'),o=el.querySelector('output');
 const fps=({'film-cast':4,'film-handquery':12,'film-depth':10})[el.id]||16;
 const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
 function update(){o.textContent=time(v.currentTime)+(Number.isFinite(v.duration)?' / '+time(v.duration):'')}
 v.ontimeupdate=update;v.onloadedmetadata=update;rate.onchange=()=>v.defaultPlaybackRate=v.playbackRate=+rate.value;
 function seek(t,play){v.pause();const go=()=>{v.currentTime=Math.min(Math.max(0,t),v.duration-1/fps);if(play)v.play().catch(()=>{})};if(v.readyState)go();else{v.addEventListener('loadedmetadata',go,{once:true});v.load()}}
 el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>seek((Math.floor(v.currentTime*fps+.001)+Number(b.dataset.step))/fps,false));
 el.querySelectorAll('[data-seg]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.seg)*71/16,true));
}
})();