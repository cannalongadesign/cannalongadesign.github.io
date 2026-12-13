/* The verdict demo of /safe-site-detector/. Every text is in the HTML (both languages), this only says which one shows.
   Idle, then five sources in sequence (350ms each), then the verdict. Skip, or picking a level, goes straight to it. */
(()=>{
  const el=document.getElementById('demo-verdict'); if(!el) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)'), STEP=350;
  const rows=[...el.querySelectorAll('.vd-rows li')], big=[...el.querySelectorAll('.vd-big svg')], radios=[...el.querySelectorAll('input[type=radio]')];
  const run=el.querySelector('.vd-run'), say=el.querySelector('[role=status]'), timers=[];
  const early=radios.find(r=>r.checked&&!r.defaultChecked);   /* picked while this file was still on its way */
  let level=3, state='idle';
  const show=(box,key)=>{ for(const v of box.children) v.classList.toggle('on',v.dataset.for.split(' ').includes(String(key))); };
  const shown=q=>el.querySelector(q+' > .on').textContent.trim();
  /* one row: what is being checked, or what was found. Level n means the first n shields passed; at 0 the first one failed and blocks the rest */
  const row=(li,i,found)=>{
    li.className=!found?'':i<level?'pass':level?'miss':i?'':'miss fail';
    show(li.querySelector('.vd-f'),found?level:'src'); show(li.querySelector('.vd-st'),found?level:'none');
  };
  const paint=()=>{
    const done=state==='done', key=done?level:state;
    el.dataset.state=state; el.dataset.level=level; el.style.setProperty('--i',level);
    big.forEach((s,i)=>s.classList.toggle('lit',done&&i<level));
    show(el.querySelector('.vd-t'),key); show(el.querySelector('.vd-p'),key); show(el.querySelector('.vd-n'),key); show(el.querySelector('.vd-b'),state);
  };
  const tell=()=>{ say.textContent=state==='done'?`${level}/5. ${shown('.vd-t')}. ${shown('.vd-p')}`:shown('.vd-t'); };
  const finish=()=>{ timers.splice(0).forEach(clearTimeout); state='done'; rows.forEach((li,i)=>row(li,i,true)); radios[level].checked=true; paint(); tell(); };
  const start=()=>{
    if(still.matches) return finish();
    state='busy'; rows.forEach((li,i)=>row(li,i,false)); paint(); tell();
    rows.forEach((li,i)=>{ timers.push(setTimeout(()=>li.classList.add('now'),i*STEP), setTimeout(()=>row(li,i,true),(i+1)*STEP)); });
    timers.push(setTimeout(finish,rows.length*STEP+60));
  };
  run.addEventListener('click',()=>state==='busy'?finish():start());
  el.addEventListener('keydown',e=>{ if(e.key==='Escape'&&state==='busy') finish(); });
  radios.forEach(r=>{ r.checked=false; r.addEventListener('change',()=>{ level=+r.value; finish(); }); });
  rows.forEach((li,i)=>row(li,i,false)); paint();
  if(early){ level=+early.value; finish(); }
})();
