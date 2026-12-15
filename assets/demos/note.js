/* The LIAM prototype: record, retry, review, save. Every text is in the HTML, both languages. No microphone is used: the narration is text. */
(()=>{
  const el=document.getElementById('demo-record'); if(!el) return;
  const $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)], order=['session','rec','fail','form','ask','saved'], end='saved';
  const screens=$$('.pt-s'), steps=$$('.pt-st'), bars=$$('.pt-bar i'), say=$('[role=status]'), again=$('.pt-again'), hooks={};
  let now=order[0];
  const step=(n,fin)=>{ steps.forEach(s=>s.classList.toggle('on',+s.dataset.for===n)); bars.forEach((b,i)=>b.classList.toggle('on',i<n)); el.classList.toggle('end',!!fin); };
  const go=(to,quiet)=>{
    now=to; const name=({rec:'session',fail:'session'})[to]||to; screens.forEach(s=>{ const on=s.dataset.s===name; s.classList.toggle('on',on); s.inert=!on; if(on&&!quiet) s.scrollTop=0; });
    step(order.indexOf(to)+1,to===end); if(hooks[to]) hooks[to](); if(quiet) return;
    el.classList.add('live'); const f=$(`.pt-s[data-s="${name}"] [tabindex]`); if(f) f.focus({preventScroll:true});
    say.textContent=steps.find(s=>s.classList.contains('on')).querySelector('.pt-h').textContent;
  };
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  go(now,true);
  const mic=$('.nt-mic'), rec=$('.nt-rec'), fail=$('.nt-fail'), clock=$('.nt-rec time'), fields=$$('.nt-fd'), ms=$('.nt-ms'), n=$('.nt-n');
  let tick=0, s=0;
  const filled=f=>f.dataset.f==='1'?!!f.querySelector(':checked'):!!f.querySelector('textarea').value.trim();
  const count=()=>{ n.textContent=fields.filter(filled).length; fields.forEach(f=>{ if(filled(f)) f.classList.remove('miss'); }); if(!$('.nt-fd.miss')) ms.hidden=true; };
  const copied=(f,on)=>{ const b=f.querySelector('.nt-cp'); if(b){ b.children[0].classList.toggle('on',!on); b.children[1].classList.toggle('on',on); } };
  const dock=()=>{ el.dataset.at=now; mic.hidden=now!=='session'; rec.hidden=now!=='rec'; fail.hidden=now!=='fail'; clearInterval(tick);
    if(now==='rec'){ s=0; clock.textContent='0:00'; tick=setInterval(()=>{ s=Math.min(s+1,59); clock.textContent='0:'+String(s).padStart(2,'0'); },1000); }
    if(now==='saved') fill(); };
  const fill=()=>$$('[data-r]').forEach(d=>{ const f=fields[d.dataset.r-1]; d.textContent=d.dataset.r==='1'?[...f.querySelectorAll(':checked')].map(i=>i.parentElement.textContent.trim()).join(', '):f.querySelector('textarea').value.trim(); });
  const next=f=>{ const i=fields.slice(fields.indexOf(f)+1).find(x=>!filled(x)); if(i){ const b=$('[data-s="form"]'); b.scrollTop+=i.getBoundingClientRect().top-b.getBoundingClientRect().top-12; } };
  order.forEach(k=>hooks[k]=dock); dock();
  mic.addEventListener('click',()=>{ go('rec'); $('.nt-snd').focus({preventScroll:true}); });
  $('.nt-del').addEventListener('click',()=>{ go('session'); mic.focus({preventScroll:true}); });
  $('.nt-snd').addEventListener('click',()=>{ go('fail'); fail.focus({preventScroll:true}); });
  fail.addEventListener('click',()=>go('form'));
  fields.forEach(f=>{
    const b=f.querySelector('.nt-cp'), a=f.querySelector('textarea');
    if(b) b.addEventListener('click',()=>{ a.value=f.querySelector('.nt-sx').textContent.trim().replace(/^[“"]|[”"]$/g,''); copied(f,true); count(); setTimeout(()=>next(f),450); });
    f.addEventListener('input',()=>{ copied(f,false); count(); });
  });
  $('.nt-sv').addEventListener('click',()=>{ const miss=fields.filter(f=>!filled(f)); fields.forEach(f=>f.classList.toggle('miss',miss.includes(f)));
    if(miss.length){ ms.hidden=false; say.textContent=ms.textContent; const i=miss[0].querySelector('input,textarea'); i.focus({preventScroll:true}); const b=$('[data-s="form"]'); b.scrollTop+=miss[0].getBoundingClientRect().top-b.getBoundingClientRect().top-12; return; } go('ask'); });
  again.addEventListener('click',()=>{ $$('textarea').forEach(a=>a.value=''); $$('input').forEach(i=>i.checked=false); fields.forEach(f=>{ f.classList.remove('miss'); copied(f,false); }); count(); go('session'); });
  count();
})();
