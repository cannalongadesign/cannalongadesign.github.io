/* The Detector prototype: type a site, five layers, the verdict. Every text is in the HTML, both languages.
   Nothing is sent or checked: a typed address always gets a sample store, so no real site ever receives a verdict here. */
(()=>{
  const el=document.getElementById('demo-verdict'); if(!el) return;
  const $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)], order=['home','load','res'], end='res';
  const screens=$$('.pt-s'), steps=$$('.pt-st'), bars=$$('.pt-bar i'), say=$('[role=status]'), again=$('.pt-again'), hooks={};
  let now=order[0];
  const step=(n,fin)=>{ steps.forEach(s=>s.classList.toggle('on',+s.dataset.for===n)); bars.forEach((b,i)=>b.classList.toggle('on',i<n)); el.classList.toggle('end',!!fin); };
  const go=(to,quiet)=>{
    now=to; const name=to; screens.forEach(s=>{ const on=s.dataset.s===name; s.classList.toggle('on',on); s.inert=!on; if(on&&!quiet) s.scrollTop=0; });
    step(order.indexOf(to)+1,to===end); if(hooks[to]) hooks[to](); if(quiet) return;
    el.classList.add('live'); const f=$(`.pt-s[data-s="${name}"] [tabindex]`); if(f) f.focus({preventScroll:true});
    say.textContent=steps.find(s=>s.classList.contains('on')).querySelector('.pt-h').textContent;
  };
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  go(now,true);
  const form=$('.dt-form'), input=$('.dt-form input'), bad=$('.dt-bad'), typ=$('.dt-typ'), sam=$('.dt-sam'), layers=$$('.dt-load li'), name=$('.dt-now'), tabs=$$('.dt-cat button'), STEP=750;
  const still=matchMedia('(prefers-reduced-motion: reduce)'), timers=[], HINT={en:'e.g. www.store.com',pt:'ex: www.loja.com.br'};
  let level=3, typed='';
  const show=(box,k)=>{ for(const v of box.children) v.classList.toggle('on',v.dataset.for.split(' ').includes(String(k))); };
  const store=l=>$$('.dt-ad [data-for]').find(a=>a.dataset.for.includes(l)).textContent.trim();
  const stop=()=>timers.splice(0).forEach(clearTimeout);
  const layer=(li,s)=>{ li.dataset.s=s; show(li.querySelector('.dt-v'),s); };
  const open=i=>tabs.forEach((b,n)=>{ const on=n===i; b.setAttribute('aria-expanded',on); b.nextElementSibling.hidden=!on; });
  const result=()=>{
    stop(); el.dataset.level=level; $$('.dt-res .dt-v').forEach(v=>show(v,level)); $('.dt-sc b').textContent=level;
    $$('.dt-sc .dt-sh').forEach((s,i)=>{ s.classList.toggle('lit',i<level); s.style.setProperty('--i',i); });
    tabs.forEach((b,i)=>{ b.parentElement.classList.toggle('ok',i<level); b.querySelector('.dt-sh').classList.toggle('lit',i<level); });
    typ.hidden=!typed; sam.hidden=!!typed; $$('.dt-typ b').forEach(b=>b.textContent=typed);
    $$('.dt-pan li').forEach(l=>l.classList.toggle('yes',l.dataset.ok.includes(level)));
    $$('.dt-n1').forEach(n=>n.textContent=n.closest('.dt-pan').querySelectorAll('.yes').length);
    show(name,level); open(Math.min(level,4)); go('res'); say.textContent=$('.dt-ver .on').textContent+'. '+$('.dt-say .on').textContent;
  };
  const run=(l,text)=>{
    level=l; typed=text||''; bad.hidden=true; show(name,'h'); stop(); if(still.matches) return result();
    layers.forEach(li=>layer(li,'w')); el.style.setProperty('--p',0); go('load');
    layers.forEach((li,i)=>{ timers.push(setTimeout(()=>{ layer(li,'r'); el.style.setProperty('--p',(i+1)*20); },150+i*STEP), setTimeout(()=>layer(li,'d'),150+(i+1)*STEP-60)); });
    timers.push(setTimeout(result,150+layers.length*STEP+350));
  };
  const home=()=>{ stop(); input.value=''; typed=''; bad.hidden=true; show(name,'h'); go('home'); };
  form.addEventListener('submit',e=>{ e.preventDefault(); const v=input.value.trim().replace(/^https?:\/\//i,'').replace(/[/?#].*$/,'');
    if(!/^[^\s.]+(\.[^\s.]+)+$/.test(v)){ bad.hidden=false; say.textContent=bad.textContent; input.focus({preventScroll:true}); return; }
    const own=[1,3,5].find(l=>store(l)===v.toLowerCase()); own?run(own):run(3,v); });
  input.addEventListener('input',()=>{ bad.hidden=true; });
  $$('.dt-sm button').forEach(b=>b.addEventListener('click',()=>{ input.value=store(b.dataset.l); run(+b.dataset.l); }));
  $('.dt-skip').addEventListener('click',result); $('.dt-back').addEventListener('click',()=>{ home(); input.focus({preventScroll:true}); }); again.addEventListener('click',home);
  tabs.forEach((b,i)=>b.addEventListener('click',()=>open(i)));
  $$('.dt-seg button').forEach(b=>b.addEventListener('click',()=>{ const d=+b.dataset.d, on=now==='res'; level=on?(level+d+6)%6:d>0?0:5; typed=''; result(); b.focus({preventScroll:true}); }));
  const lang=()=>{ input.placeholder=document.documentElement.lang.startsWith('pt')?HINT.pt:HINT.en; $$('.dt-typ b').forEach(b=>b.textContent=typed); };
  document.addEventListener('langchange',lang); lang(); layers.forEach(li=>layer(li,'w'));
})();
