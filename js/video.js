(()=>{
const w=document.querySelector('#watch video');
for(const b of document.querySelectorAll('[data-t]')) b.onclick=()=>{w.currentTime=+b.dataset.t;w.play()};
document.querySelector('.btn-primary[href="#watch"]').onclick=()=>w.play();
const groups=[['006','124','220','035','163','053','074','198'],['0757','0655','0796','1077']];
const notes=['Ray-Mackey tracks the requested −2.36° turn and ends at −3.14°. UCPE ends at +2.66°.','Local MeRoPE has the lowest CamMC. The two write-once adapters finish within 0.11 points of each other.','UCPE scores better than Ray-Mackey on both estimators. Local MeRoPE has the lowest VGGT error.','Ray-Mackey improves on UCPE, while local MeRoPE scores best under VGGT.','All three turn in the requested direction. Compare the gap to the white curve near the end.','All three finish with positive yaw despite a negative target.','This small turn highlights the difference between final yaw and full-clip error.','All three miss the negative target. Ray-Mackey has lower VGGT error than UCPE but higher Pi3X error.',
'27.6 m · Ray-Mackey retains forward heading (6.2° VGGT, 7.8° Pi3X). Offline rescaling also restores UCPE structure in Figure 5.','162.9 m · Ray-Mackey reverses (169.2° VGGT, 167.2° Pi3X). UCPE has the lower Pi3X CamMC, 42.47 versus 77.57.','236.9 m · Street detail survives, but Ray-Mackey reverses direction (171.7° VGGT, 170.2° Pi3X).','251.8 m · Both VGGT direction errors exceed 130°. Ray-Mackey also reverses under Pi3X (133.7°).'];

for(const [g,key] of ['pan','drive'].entries()){
 const el=document.querySelector('#film-'+key),v=el.querySelector('video'),main=g?[0]:[0,3,1,4];
 const buttons=groups[g].map((id,i)=>{
 const b=document.createElement('button');b.textContent=(g?'Scene ':'#')+id;
 b.onclick=()=>select(i,true);return b});
 el.querySelector('.choices').replaceChildren(...main.map(i=>buttons[i]));
 el.querySelector('.others .jump').replaceChildren(...buttons.filter((_,i)=>!main.includes(i)));
 function select(i,play){
 const id=groups[g][i],src='media/'+(g?'':'p')+id;
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 el.querySelector('small').textContent=g?'nuScenes-mini · '+id+(i===0?' · Figure 5':' · Figure S2'):'PanShot · #'+id+(i===0?' · Figure 4a':'');
 el.querySelector('.case-note').textContent=notes[g*8+i];
 el.querySelector('a[download]').href=src+'.mp4';
 if(play){v.pause();v.poster=src+'.jpg';v.src=src+'.mp4';v.playbackRate=+el.querySelector('select').value;v.play().catch(()=>{})}
 }
 select(0,false);
}
})();