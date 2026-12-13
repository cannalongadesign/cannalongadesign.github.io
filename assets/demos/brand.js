/* The Compass demo. The three components only read semantic variables; this changes data-brand, the CSS swaps the layer below,
   and the panel marks the tokens whose value changed. */
(()=>{
  const el=document.getElementById('demo-brand'); if(!el) return;
  const radios=[...el.querySelectorAll('input[name=br]')], rows=[...el.querySelectorAll('.br-rows > div')], say=el.querySelector('[role=status]');
  const value=(r,b)=>[...r.querySelectorAll('dd > span')].find(v=>v.dataset.for.split(' ').includes(b));
  const early=radios.find(r=>r.checked&&!r.defaultChecked);   /* picked while this file was still on its way */
  let now='a';
  const paint=b=>rows.forEach(r=>r.querySelectorAll('dd > span').forEach(v=>v.classList.toggle('on',v===value(r,b))));
  radios.forEach(i=>{ i.checked=i.value===now; i.addEventListener('change',()=>{
    const b=i.value, changed=rows.filter(r=>value(r,b)!==value(r,now));
    rows.forEach(r=>r.classList.toggle('new',changed.includes(r)));
    now=b; el.dataset.brand=b; paint(b);
    say.textContent=`${i.nextElementSibling.textContent}. ${changed.map(r=>r.querySelector('dt').textContent+': '+value(r,b).textContent.trim()).join(', ')}`;
  }); });
  paint(now);
  if(early){ early.checked=true; early.dispatchEvent(new Event('change')); }
})();
