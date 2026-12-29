(()=>{
  const q=s=>document.querySelector(s);
  const nav=q('.nav-menu'),menu=q('#navigation');
  function openNav(show){nav.setAttribute('aria-expanded',String(show));menu.classList.toggle('open',show)}
  nav.onclick=()=>openNav(!menu.classList.contains('open'));
  document.addEventListener('click',e=>{if(!nav.contains(e.target))openNav(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){openNav(false);nav.focus()}});
  const main=q('#watch video'),picker=q('.open-chapters'),list=q('#all-chapters');
  const points=[...document.querySelectorAll('[data-seek]')],buttons=[...document.querySelectorAll('#watch [data-t]')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(){const box=main.getBoundingClientRect();if(box.top<56||box.bottom>innerHeight)main.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})}
  points.forEach(button=>button.onclick=()=>{main.currentTime=+button.dataset.seek;main.play().catch(()=>{});reveal()});
  buttons.forEach(b=>b.addEventListener('click',reveal));
  picker.onclick=()=>{list.hidden=!list.hidden;picker.setAttribute('aria-expanded',String(!list.hidden))};
  function active(){
    const t=main.currentTime;
    const current=buttons.filter(b=>+b.dataset.t<=t).pop();
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===current&&t>0)));
    points.forEach(b=>b.setAttribute('aria-current',String(current?.dataset.t===b.dataset.seek&&t>0)));
  }
  main.addEventListener('timeupdate',active);
  const video=q('#film-dreamx video'),stage=q('.dream-stage'),tools=q('.dream-controls'),play=q('.dream-play'),seek=q('.dream-controls input'),views=[...document.querySelectorAll('[data-panel]')];
  function choose(index){
    views.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    tools.hidden=!index;video.controls=!index;stage.classList.toggle('single',!!index);
    stage.style.setProperty('--position',(-100*(index-1)/3)+'%');
  }
  let manual=false;
  const phone=matchMedia('(max-width:650px)');
  views.forEach((b,i)=>b.onclick=()=>{manual=true;choose(i)});
  choose(phone.matches?3:0);
  phone.addEventListener('change',()=>{if(!manual)choose(phone.matches?3:0)});
  function toggle(){if(video.paused)video.play().catch(()=>{});else video.pause()}
  play.onclick=toggle;
  video.addEventListener('click',()=>{if(!video.controls)toggle()});
  video.addEventListener('play',()=>play.textContent='Pause');
  video.addEventListener('pause',()=>play.textContent='Play');
  video.addEventListener('timeupdate',()=>seek.value=video.currentTime);
  seek.oninput=()=>{video.currentTime=Number(seek.value)};
  document.querySelectorAll('.table-wrap').forEach(el=>{el.tabIndex=0;el.setAttribute('aria-label','Scrollable comparison table')});
  if(reduce.matches&&q('#sphere-auto-btn').textContent.includes('Pause'))window.addEventListener('DOMContentLoaded',()=>q('#sphere-auto-btn').click());
})();
