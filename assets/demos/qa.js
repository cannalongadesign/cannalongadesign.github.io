/* The simulation of /ai/qa-design/. Every text is in the HTML, both languages. Paste two links, watch the checks run, then
   read the three files. Nothing is sent anywhere: the screen being compared is made up. */
(()=>{
  const el=document.getElementById('demo-qa'); if(!el) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)'), STEP=680, timers=[], $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)];
  const show=(box,key)=>{ for(const v of box.children) v.classList.toggle('on',v.dataset.for===key); };
  const say=$('[role=status]'), links=$$('.qd-link'), go=$('.qd-go'), rows=$$('.qd-rows li'), tabs=$$('[role=tab]'), panels=$$('.qd-panel'), issues=$$('.qd-i'), report=panels[0];
  const stage=s=>{ el.classList.add('met'); el.dataset.state=s; };
  const focus=s=>$(`.qd-s[data-s="${s}"] .qd-h`).focus({preventScroll:true});
  const top=()=>{ if(el.getBoundingClientRect().top<90) el.scrollIntoView({block:'start',behavior:still.matches?'instant':'smooth'}); };   /* the screens have different heights: start each one from its title */

  /* 1. the two links */
  const pasted=li=>li.classList.contains('ok');
  const link=(li,on)=>{ li.classList.toggle('ok',on); li.querySelectorAll('.qd-x').forEach(x=>show(x,on?'yes':'no')); const b=li.querySelector('button'); on?b.setAttribute('aria-disabled','true'):b.removeAttribute('aria-disabled'); };
  const ready=()=>{ const all=links.every(pasted); go.disabled=!all; show($('.qd-hint'),all?'yes':'no'); return all; };
  links.forEach(li=>li.querySelector('button').addEventListener('click',()=>{ if(pasted(li)) return;
    link(li,true); say.textContent=`${li.querySelector('b').textContent}: ${li.querySelector('.qd-url').textContent}`;
    if(ready()) go.focus({preventScroll:true}); }));

  /* 2. the checks */
  const clear=()=>timers.splice(0).forEach(clearTimeout);
  const finish=()=>{ clear(); rows.forEach(r=>r.className='ok'); pick(0); stage('done'); focus('done'); top(); say.textContent=''; };
  const start=()=>{
    if(still.matches) return finish();
    rows.forEach(r=>r.className=''); const bar=$('.qd-bar'); bar.style.setProperty('--p',0); stage('busy'); focus('busy'); top();
    rows.forEach((r,i)=>timers.push(setTimeout(()=>{ r.className='now'; bar.style.setProperty('--p',(i+1)/rows.length); },120+i*STEP), setTimeout(()=>{ r.className='ok'; },120+(i+1)*STEP-60)));
    timers.push(setTimeout(finish,120+rows.length*STEP+550));
  };
  go.addEventListener('click',start);
  $('.qd-skip:not(.qd-again)').addEventListener('click',finish);
  el.addEventListener('keydown',e=>{ if(e.key==='Escape'&&el.dataset.state==='busy') finish(); });

  /* 3. the files */
  function pick(i,move){ tabs.forEach((t,k)=>{ const on=k===i; t.setAttribute('aria-selected',on); t.tabIndex=on?0:-1; panels[k].classList.toggle('on',on); }); if(move) tabs[i].focus({preventScroll:true}); }
  tabs.forEach((t,i)=>{ t.addEventListener('click',()=>pick(i));
    t.addEventListener('keydown',e=>{ const n={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key]; if(n===undefined) return; e.preventDefault(); pick(n,true); }); });
  issues.forEach(b=>b.addEventListener('click',()=>{ report.dataset.sel=b.dataset.n; issues.forEach(x=>x.setAttribute('aria-pressed',x===b)); }));
  const copy=$('.qd-copy'); let back;
  copy.addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText($('.qd-md').textContent); }catch(e){ return; }
    const x=copy.firstElementChild; show(x,'yes'); say.textContent=x.querySelector('.on').textContent; clearTimeout(back); back=setTimeout(()=>{ show(x,'no'); say.textContent=''; },1500); });

  $('.qd-again').addEventListener('click',()=>{ clear(); links.forEach(li=>link(li,false)); ready(); issues[0].click(); stage('idle'); links[0].querySelector('button').focus({preventScroll:true}); top(); });
})();
