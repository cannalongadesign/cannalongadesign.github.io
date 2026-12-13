/* The Pick & Pack demo: one order card, five steps and two exceptions. Every text is in the HTML, both languages. */
(()=>{
  const el=document.getElementById('demo-order'); if(!el) return;
  const radios=[...el.querySelectorAll('input[name=od]')], stacks=[...el.querySelectorAll('.od-card .od-s')], say=el.querySelector('[role=status]');
  const set=(i,tell)=>{
    el.dataset.state=i.value; el.style.setProperty('--t',i.dataset.t); i.checked=true;
    radios.forEach((r,n)=>r.parentElement.classList.toggle('past',n<+i.dataset.at));
    stacks.forEach(s=>{ for(const v of s.children) v.classList.toggle('on',v.dataset.for.split(' ').includes(i.value)); });
    if(tell) say.textContent=stacks.map(s=>s.querySelector('.on')).filter(Boolean).map(v=>v.textContent.trim().replace(/\.$/,'')).filter(Boolean).join('. ');
  };
  radios.forEach(r=>r.addEventListener('change',()=>set(r,true)));
  set(radios[0]);
})();
