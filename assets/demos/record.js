/* The LIAM demo of /liam/. Every text is in the HTML, both languages. Four lines of narration, one field suggested by each;
   a field counts only after the reader accepts or edits it, and only the reader can press "Sign record". */
(()=>{
  const el=document.getElementById('demo-record'); if(!el) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)'), STEP=1150, LAG=500, timers=[];
  const play=el.querySelector('.rc-play'), sign=el.querySelector('.rc-sign'), count=el.querySelector('.rc-n'), say=el.querySelector('[role=status]');
  const show=(box,key)=>{ for(const v of box.children) v.classList.toggle('on',v.dataset.for.split(' ').includes(key)); };
  const rows=[...el.querySelectorAll('.rc-row')].map(li=>{ const q=s=>li.querySelector(s);
    return {li, f:q('.rc-f'), name:q('.rc-top b'), tag:q('.rc-tag'), said:q('.rc-v [data-i18n]'), own:q('.rc-own'), area:q('textarea'), a:q('.rc-a'), b:q('.rc-b'), s:'sug', back:'sug'}; });
  let state='idle';
  const done=()=>rows.filter(r=>r.s==='rev').length;
  const total=()=>{ const n=done(); count.firstElementChild.textContent=n; sign.disabled=n<rows.length||state==='signed'; return count.textContent.trim(); };
  const set=(r,s)=>{
    r.s=s; r.f.dataset.s=s; show(r.tag,s);
    r.a.hidden=s==='rev'; show(r.a.firstElementChild,s==='edit'?'edit':'sug'); show(r.b.firstElementChild,s==='edit'?'edit':'sug');
    r.area.hidden=s!=='edit'; r.said.hidden=!!r.own.textContent; r.own.hidden=!r.own.textContent;
  };
  const stage=s=>{ state=s; el.dataset.state=s; show(play.firstElementChild,s==='signed'?'done':s); show(sign.firstElementChild,s==='signed'?'signed':'open'); total(); };
  const heard=(r,on)=>r.li.classList.toggle('on',on);
  const finish=()=>{ timers.splice(0).forEach(clearTimeout); rows.forEach(r=>{ heard(r,true); if(r.s==='none') set(r,'sug'); }); stage('done'); say.textContent=`${rows[0].tag.querySelector('[data-for~=sug]').textContent}: ${rows.map(r=>r.name.textContent).join(', ')}. ${total()}`; };
  const reset=()=>{ timers.splice(0).forEach(clearTimeout); rows.forEach(r=>{ heard(r,false); r.own.textContent=''; set(r,'none'); }); };
  const start=()=>{
    reset(); if(still.matches) return finish();
    stage('busy'); say.textContent='';
    rows.forEach((r,i)=>timers.push(setTimeout(()=>heard(r,true),150+i*STEP), setTimeout(()=>set(r,'sug'),150+i*STEP+LAG)));
    timers.push(setTimeout(finish,150+rows.length*STEP-200));
  };
  play.addEventListener('click',()=>state==='busy'?finish():start());
  el.addEventListener('keydown',e=>{ if(e.key==='Escape'&&state==='busy') finish(); });
  rows.forEach(r=>{
    const review=()=>{ set(r,'rev'); r.b.focus({preventScroll:true}); say.textContent=`${r.name.textContent}: ${r.tag.querySelector('.on').textContent}. ${total()}`; };
    const save=()=>{ const t=r.area.value.trim(); if(!t) return r.area.focus(); r.own.textContent=t===r.said.textContent.trim()?'':t; review(); };
    const cancel=()=>{ set(r,r.back); total(); r.b.focus({preventScroll:true}); };
    r.a.addEventListener('click',()=>r.s==='edit'?save():review());
    r.b.addEventListener('click',()=>{
      if(r.s==='edit') return cancel();
      r.back=r.s; r.seed=r.said.textContent.trim(); r.area.value=r.own.textContent||r.seed; set(r,'edit'); total();
      r.area.focus({preventScroll:true}); r.area.setSelectionRange(r.area.value.length,r.area.value.length);
    });
    r.area.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.stopPropagation(); cancel(); } if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)) save(); });
  });
  sign.addEventListener('click',()=>{ stage('signed'); play.focus({preventScroll:true}); say.textContent=sign.querySelector('.on').textContent; });
  /* a suggestion still untouched in the open editor follows the language */
  document.addEventListener('langchange',()=>rows.forEach(r=>{ if(r.s==='edit'&&r.area.value.trim()===r.seed){ r.seed=r.said.textContent.trim(); r.area.value=r.seed; } }));
  reset(); stage('idle');
})();
