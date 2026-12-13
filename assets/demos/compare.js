/* Experiment and V2, same crop, one line between them. The range input does the work: drag, click or arrow keys.
   On a phone the two names become buttons and one screen fades into the other. */
(()=>{
  const el=document.getElementById('demo-compare'); if(!el) return;
  const range=el.querySelector('input'), names=[...el.querySelectorAll('.cmp-names b')], tabs=[...el.querySelectorAll('.cmp-tabs button')];
  const paint=()=>{
    const p=+range.value, left=Math.round(p);
    el.style.setProperty('--p',p+'%');
    range.setAttribute('aria-valuetext',`${names[0].textContent} ${left}%, ${names[1].textContent} ${100-left}%`);
  };
  range.addEventListener('input',paint);
  range.addEventListener('keydown',e=>{
    const by={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageDown:-25,PageUp:25}[e.key];
    if(!by||e.metaKey||e.ctrlKey||e.altKey) return;
    e.preventDefault(); range.value=+range.value+by; paint();
  });
  tabs.forEach(b=>b.addEventListener('click',()=>{ el.dataset.show=b.value; tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b))); }));
  document.addEventListener('langchange',paint);
  range.value=50; paint();
})();
