/* Shared interactions for every page. Vanilla, no dependencies. States are CSS transitions, so any of them can be
   interrupted half way; with reduced motion the final state is simply there. */
(()=>{
  const still=window.matchMedia('(prefers-reduced-motion: reduce)'), reduce=still.matches, root=document.documentElement;
  const lang=()=>document.documentElement.lang==='pt-BR'?'pt':'en';
  const T={en:{copy:'Copy',copied:'Copied',sr:'Copied to the clipboard',play:'Play',pause:'Pause'},pt:{copy:'Copiar',copied:'Copiado',sr:'Copiado para a área de transferência',play:'Reproduzir',pause:'Pausar'}};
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
      clearTimeout(el._t); el._t=setTimeout(()=>{ el.classList.remove('copied'); live.textContent=''; },1500); } };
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

  /* 4. EN / PT: the thumb slides, the text crossfades in 120ms, and what the reader was looking at stays in place.
     The two languages have different lengths, so instead of reserving blank paper the scroll is re-anchored. */
  const anchor=()=>{ if(scrollY<8) return null;
    const x=innerWidth/2, main=document.querySelector('main')||document.body;
    for(const f of [.35,.5,.2,.7]){ const el=document.elementsFromPoint(x,innerHeight*f).find(e=>main.contains(e)&&e!==main&&e.matches('h1,h2,h3,h4,p,li,dt,dd,figure,img,blockquote,figcaption,table,[data-i18n]')); if(el) return {el,top:el.getBoundingClientRect().top}; }
    return null; };
  let swaps=0;
  const swapLang=lang=>{
    if(lang===window.currentLang()) return;
    try{ sessionStorage.setItem('site-lang',lang); }catch(e){}
    const at=anchor();
    const run=()=>{ window.applyLang(); if(at&&at.el.isConnected) scrollBy({top:at.el.getBoundingClientRect().top-at.top,behavior:'instant'}); };
    root.classList.add('lang-live');
    if(still.matches||!document.startViewTransition){ run(); return; }
    const n=++swaps; root.classList.add('lang-swap');
    const vt=document.startViewTransition(run);
    vt.ready.catch(()=>{}); vt.finished.catch(()=>{}).then(()=>{ if(n===swaps) root.classList.remove('lang-swap'); });
  };
  if(window.applyLang) document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('.lang button,.lang-toggle button'); if(!b||!b.dataset.lang) return;
    e.stopPropagation(); swapLang(b.dataset.lang);
  },true);

  /* 5. home: one pill slides to the section being read. It is a single element moved with transform, and it starts
     from wherever it is on screen, so a fast scroll redirects it instead of queueing */
  const pill=document.getElementById('navPill');
  if(pill){
    const links=[...pill.querySelectorAll('a[href^="#"]')], secs=links.map(a=>document.querySelector(a.getAttribute('href')));
    const ind=document.createElement('span'); ind.className='nav-ind'; ind.setAttribute('aria-hidden','true'); pill.prepend(ind); pill.classList.add('has-ind');
    let cur=-1, w=0, lock=-1, lockT;
    const place=move=>{
      const a=links[cur]; if(!a||!a.offsetWidth){ ind.classList.remove('on'); return; }
      const x=a.offsetLeft, y=a.offsetTop, was=ind.classList.contains('on'), from=was&&move&&!still.matches?ind.getBoundingClientRect():null;
      ind.style.transition='none'; w=a.offsetWidth; ind.style.width=w+'px'; ind.style.height=a.offsetHeight+'px';
      if(from){ const p=pill.getBoundingClientRect(); ind.style.transform=`translate(${from.left-p.left-pill.clientLeft}px,${y}px) scaleX(${from.width/w})`; ind.getBoundingClientRect(); ind.style.transition=''; }
      ind.style.transform=`translate(${x}px,${y}px)`;
      if(!from) ind.getBoundingClientRect();
      ind.style.transition=''; ind.classList.add('on');
    };
    const mark=i=>{ if(i===cur) return; cur=i;
      links.forEach((l,k)=>{ l.classList.toggle('active',k===i); if(k===i) l.setAttribute('aria-current','location'); else l.removeAttribute('aria-current'); });
      place(true); };
    const read=()=>{ if(lock>=0) return;
      let i=-1; const line=innerHeight*.45; secs.forEach((s,k)=>{ if(s&&s.getBoundingClientRect().top<=line) i=k; });
      if(scrollY>8&&innerHeight+scrollY>=root.scrollHeight-4) i=secs.length-1;
      mark(i); };
    const free=()=>{ clearTimeout(lockT); if(lock<0) return; lock=-1; read(); };
    links.forEach((a,i)=>a.addEventListener('click',()=>{ lock=i; mark(i); clearTimeout(lockT); lockT=setTimeout(free,1200); }));   /* going there: do not light every section on the way */
    ['wheel','touchmove'].forEach(t=>addEventListener(t,()=>{ if(lock>=0) free(); },{passive:true}));
    addEventListener('scroll',read,{passive:true}); addEventListener('scrollend',free); read();
    if('ResizeObserver' in window) new ResizeObserver(()=>place(false)).observe(pill);
    document.addEventListener('langchange',()=>place(false));
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>place(false));
  }

  /* 6. contact: it grows out of the button that was pressed (a sheet on phones). Esc, the scrim and the ✕ close it
     and focus goes back to that button. Closing half way through opening just turns around */
  const modal=document.getElementById('contactModal');
  if(modal){
    const card=modal.querySelector('.modal-card,.contact-modal-card'), x=modal.querySelector('.modal-close,.contact-modal-close'), h=card.querySelector('h3');
    modal.setAttribute('role','dialog'); modal.setAttribute('aria-modal','true'); modal.setAttribute('aria-hidden','true');
    if(h){ if(!h.id) h.id='contactModalTitle'; modal.setAttribute('aria-labelledby',h.id); }
    card.tabIndex=-1;
    let opener=null, closing;
    const can=()=>[...card.querySelectorAll('a[href],button:not([disabled])')].filter(e=>e.offsetWidth);
    const keys=e=>{
      if(e.key==='Escape'){ e.preventDefault(); close(); return; }
      if(e.key!=='Tab') return;
      const f=can(), first=f[0], last=f[f.length-1], on=document.activeElement;
      if(e.shiftKey&&(on===first||on===card)){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey&&(on===last||!card.contains(on))){ e.preventDefault(); first.focus(); }
    };
    const open=from=>{
      clearTimeout(closing); opener=from;
      const bar=innerWidth-root.clientWidth;
      modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
      document.body.classList.add('modal-open'); document.body.style.overflow='hidden'; if(bar>0) document.body.style.paddingRight=bar+'px';
      const r=from.getBoundingClientRect();
      card.style.transformOrigin=`${r.left+r.width/2-card.offsetLeft}px ${r.top+r.height/2-card.offsetTop}px`;
      card.getBoundingClientRect(); modal.classList.add('show');
      card.focus({preventScroll:true}); document.addEventListener('keydown',keys);
    };
    const close=()=>{
      if(!modal.classList.contains('show')) return;
      modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); document.removeEventListener('keydown',keys);
      if(opener&&opener.isConnected) opener.focus({preventScroll:true});
      const end=()=>{ modal.classList.remove('open'); document.body.classList.remove('modal-open'); document.body.style.overflow=document.body.style.paddingRight=''; };
      clearTimeout(closing); if(still.matches) end(); else closing=setTimeout(end,280);
    };
    document.querySelectorAll('[data-contact-trigger]').forEach(el=>el.addEventListener('click',e=>{ if(e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault(); open(el); }));
    x.addEventListener('click',close);
    modal.addEventListener('click',e=>{ if(e.target===modal) close(); });
  }

  /* 7. the email button: copy becomes a check for 1.5s, said once to screen readers */
  document.querySelectorAll('.copy-btn').forEach(b=>{
    const say=document.getElementById('copyStatus')||live; let back;
    b.addEventListener('click',async()=>{ if(!await copy(b.dataset.copy)) return;
      const d=window.I18N_CURRENT||{}; b.classList.add('done'); say.textContent=''; say.textContent=d['contact.copied.sr']||t('sr');
      clearTimeout(back); back=setTimeout(()=>{ b.classList.remove('done'); say.textContent=''; },1500); });
  });

  /* 8. images below the fold: their own dominant color holds the place, then they arrive in 200ms. Width and height
     are in the markup, so nothing moves. Eager images are left alone: the first screen should not wait for a fade */
  if(!reduce&&Element.prototype.animate) document.querySelectorAll('img[loading="lazy"][data-ph]').forEach(im=>{
    if(im.complete||im.closest('.px,.gx,.ba,.gf')) return;
    const box=im.parentElement, r=im.getBoundingClientRect(), p=box.getBoundingClientRect();
    const held=Math.abs(r.width-p.width)<6&&Math.abs(r.height-p.height)<6&&!box.style.backgroundColor; if(held) box.style.backgroundColor=im.dataset.ph;
    const done=()=>{ if(held) setTimeout(()=>{ box.style.backgroundColor=''; },220); };
    im.addEventListener('load',()=>{ im.animate([{opacity:0},{}],{duration:200,easing:'linear'}); done(); },{once:true}); im.addEventListener('error',done,{once:true});
  });

  /* 9. live demos load only when the reader gets near one; without JavaScript the page shows their final state */
  const demos=document.querySelectorAll('[data-demo]');
  if(demos.length){
    const asked=new Set(), load=f=>{ const n=f.dataset.demo; if(asked.has(n)) return; asked.add(n);
      const s=document.createElement('script'); s.src=`/assets/demos/${n}.js?v=64`; document.head.appendChild(s); };
    if('IntersectionObserver' in window){ const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ io.unobserve(e.target); load(e.target); } }),{rootMargin:'300px 0px'}); demos.forEach(d=>io.observe(d)); }
    else demos.forEach(load);
    /* opened from a direct link: the fonts can still move the page, so line the demo up again once, unless the reader already scrolled */
    const goal=location.hash&&[...demos].find(d=>d.id===location.hash.slice(1));
    if(goal){ let moved=false; ['wheel','touchstart','keydown','pointerdown'].forEach(t=>addEventListener(t,()=>{ moved=true; },{once:true,passive:true}));
      const land=()=>{ if(!moved) goal.scrollIntoView({behavior:'instant',block:'start'}); };
      Promise.all([document.fonts?document.fonts.ready:0,new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}))]).then(()=>{ land(); setTimeout(land,400); }); }
  }

  document.querySelectorAll('a.card').forEach(a=>a.addEventListener('pointerenter',()=>a.classList.add('met'),{once:true}));
  addEventListener('touchstart',()=>{},{passive:true});   /* iOS only applies :active when the page listens for touches */
})();
