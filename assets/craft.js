/* v44 craft: shared micro-interactions. Vanilla, no dependencies, respects reduced motion. */
(()=>{
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang=()=>document.documentElement.lang==='pt-BR'?'pt':'en';
  const T={en:{copy:'Copy',copied:'Copied ✓',sr:'Copied to the clipboard',play:'Play',pause:'Pause'},pt:{copy:'Copiar',copied:'Copiado ✓',sr:'Copiado para a área de transferência',play:'Reproduzir',pause:'Pausar'}};
  const t=k=>T[lang()][k];

  /* 1. case index: the section being read is marked, from scroll position (robust to fast scrolls and 0-height anchors) */
  const links=[...document.querySelectorAll('.index a[href^="#"]')];
  if(links.length){
    const items=links.map(a=>({a,el:document.querySelector(a.getAttribute('href'))})).filter(x=>x.el);
    const spy=()=>{ const line=window.innerHeight*0.3; let cur=null;
      for(const x of items){ if(x.el.getBoundingClientRect().top<=line) cur=x; }
      items.forEach(x=>{ const on=x===cur; x.a.classList.toggle('active',on); if(on) x.a.setAttribute('aria-current','location'); else x.a.removeAttribute('aria-current'); }); };
    addEventListener('scroll',spy,{passive:true});   /* a handful of rects per event: cheap enough to run directly, and it never waits on a frame */
    addEventListener('resize',spy); spy();
  }

  /* 2. copy anything marked data-copy-text, with the same brief feedback as the email button */
  const live=document.createElement('p'); live.className='sr-only'; live.setAttribute('aria-live','polite'); document.body.appendChild(live);
  const copy=async text=>{ try{ await navigator.clipboard.writeText(text); return true; }catch(e){
    const ta=document.createElement('textarea'); ta.value=text; ta.style.cssText='position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    let ok=false; try{ ok=document.execCommand('copy'); }catch(_){} ta.remove(); return ok; } };
  const arm=el=>{ el.classList.add('copyable'); el.setAttribute('role','button'); el.tabIndex=0; el.title=t('copy');
    const go=async()=>{ if(await copy(el.dataset.copyText)){ el.classList.add('copied'); el.dataset.copiedLabel=t('copied'); live.textContent=t('sr');
      clearTimeout(el._t); el._t=setTimeout(()=>{ el.classList.remove('copied'); live.textContent=''; },1800); } };
    el.addEventListener('click',go); el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } }); };
  /* colophon: hex values and token names */
  document.querySelectorAll('.sys-swatches .hex, .sys-swatches code, .sys-space code').forEach(el=>{ if(!el.dataset.copyText) el.dataset.copyText=el.textContent.trim(); arm(el); });
  document.querySelectorAll('[data-copy-text]:not(.copyable)').forEach(arm);

  /* 3. product demos as video: autoplay muted loop, paused off screen and under reduced motion, with a small play/pause */
  document.querySelectorAll('video.demo-video').forEach(v=>{
    v.muted=true; v.loop=true; v.playsInline=true;
    const wrap=v.closest('.demo')||v.parentElement;
    const b=document.createElement('button'); b.type='button'; b.className='demo-toggle';
    const paint=()=>{ const p=v.paused; b.setAttribute('aria-label',p?t('play'):t('pause')); b.dataset.state=p?'paused':'playing'; };
    b.addEventListener('click',()=>{ v.dataset.user=v.paused?'play':'pause'; v.paused?v.play():v.pause(); });
    v.addEventListener('play',paint); v.addEventListener('pause',paint); wrap.appendChild(b); paint();
    if(reduce){ v.removeAttribute('autoplay'); v.pause(); return; }
    if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>{ if(v.dataset.user==='pause') return; e.isIntersecting?v.play().catch(()=>{}):v.pause(); }),{threshold:.35}).observe(v);
  });
})();
