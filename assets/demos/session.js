/* The Genial App demo of /genial/. Every text is in the HTML, both languages. Five steps: the home, the session, the policy,
   the form, and the home again with the session canceled. Nothing is sent anywhere. */
(()=>{
  const el=document.getElementById('demo-session'); if(!el) return;
  const $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)], order=['home','detail','notice','form'];
  const screens=$$('.ap-s'), steps=$$('.ap-st'), say=$('[role=status]'), toast=$('.ap-toast'), pick=$('.ap-pick'), sel=$('.ap-sel'), list=$('.ap-list'), err=$('.ap-err'), area=$('textarea');
  let now='home', reason=0;
  const off=()=>el.classList.contains('off');
  const step=n=>{ el.dataset.step=n; steps.forEach(s=>s.classList.toggle('on',+s.dataset.for===n)); };
  const open=o=>{ list.hidden=!o; sel.setAttribute('aria-expanded',o); };
  const go=(to,quiet)=>{
    now=to; open(false);
    screens.forEach(s=>{ const on=s.dataset.s===to; s.classList.toggle('on',on); s.inert=!on; s.classList.toggle('past',order.indexOf(s.dataset.s)<order.indexOf(to)); });
    step(off()?5:order.indexOf(to)+1);
    if(quiet) return;
    el.classList.add('live'); $(`.ap-s[data-s="${to}"] [tabindex="-1"]`).focus({preventScroll:true});
    say.textContent=steps.find(s=>s.classList.contains('on')).querySelector('.ap-h').textContent;
  };
  const choose=n=>{ reason=n; $$('.ap-cur > span').forEach(s=>s.classList.toggle('on',+s.dataset.for===n)); err.hidden=true; pick.classList.remove('bad'); };
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  $$('.ap-back').forEach(b=>b.addEventListener('click',()=>go(order[order.indexOf(now)-1])));
  sel.addEventListener('click',()=>{ open(list.hidden); if(!list.hidden) list.firstElementChild.focus({preventScroll:true}); });
  list.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ choose(+b.dataset.r); open(false); sel.focus({preventScroll:true}); }));
  pick.addEventListener('keydown',e=>{
    if(list.hidden) return; const all=[...list.children], i=all.indexOf(document.activeElement), n={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:all.length-1}[e.key];
    if(e.key==='Escape'){ open(false); sel.focus({preventScroll:true}); } else if(n!==undefined){ e.preventDefault(); all[(n+all.length)%all.length].focus({preventScroll:true}); }
  });
  el.addEventListener('click',e=>{ if(!list.hidden&&!pick.contains(e.target)) open(false); });
  $('.ap-btn.red').addEventListener('click',()=>{
    if(!reason){ err.hidden=false; pick.classList.add('bad'); say.textContent=err.textContent; sel.focus({preventScroll:true}); return; }
    el.classList.add('off'); toast.hidden=false; go('home'); say.textContent=toast.querySelector('span').textContent;
  });
  $('.ap-x').addEventListener('click',()=>{ toast.hidden=true; $('.ap-hi').focus({preventScroll:true}); });
  $('.ap-again').addEventListener('click',()=>{ el.classList.remove('off'); toast.hidden=true; area.value=''; choose(0); go('home'); });
  go('home',true);
})();
