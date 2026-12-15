/* The Pick & Pack prototype: board, QR code, signature, order. Every text is in the HTML, both languages. The signature never leaves the page. */
(()=>{
  const el=document.getElementById('demo-order'); if(!el) return;
  const $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)], order=['board','qr','sign','done'], end='done';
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
  const board=$('[data-s="board"]'), pad=$('.pu-sign'), cv=$('canvas'), err=$('.pu-err'), g=cv.getContext('2d');
  let drawn=false, last=null;
  const aim=()=>{ const c=$('.pu-card.pt-hit').parentElement; board.scrollLeft=c.offsetLeft-Math.max(18,(board.clientWidth-c.offsetWidth)/2); };
  const clear=()=>{ g.clearRect(0,0,cv.width,cv.height); drawn=false; pad.classList.remove('has'); };
  const pen=()=>{ g.lineWidth=cv.width/pad.clientWidth*2.2; g.lineCap=g.lineJoin='round'; g.strokeStyle='#14140f'; };
  const at=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]; };
  const has=()=>{ drawn=true; err.hidden=true; pad.classList.add('has'); };
  pad.addEventListener('pointerdown',e=>{ if(e.button) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); pen(); last=at(e); });
  pad.addEventListener('pointermove',e=>{ if(!last) return; const p=at(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last=p; has(); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>pad.addEventListener(n,()=>{ last=null; }));
  $('.pu-clr').addEventListener('click',clear);
  $('.pu-smp').addEventListener('click',()=>{ clear(); pen(); g.stroke(new Path2D('M300 62C240 40 232 150 262 196 290 226 306 120 282 92 340 80 330 170 352 168 378 164 372 112 392 112 404 130 392 170 412 168 432 160 440 60 452 44 446 110 440 150 446 172 458 130 474 108 486 118 494 140 486 172 506 168 530 160 540 112 520 116 506 140 516 178 548 164 566 150 566 116 578 114 584 136 570 166 590 168 606 120 622 110 632 120 636 150 626 172 648 166 664 120 682 110 690 122 692 160 712 172 760 150')); has(); });
  $('.pu-btn').addEventListener('click',()=>{ if(!drawn){ err.hidden=false; say.textContent=err.textContent; return; } $('.pu-img').src=cv.toDataURL(); go('done'); });
  again.addEventListener('click',()=>{ clear(); err.hidden=true; go('board'); });
  hooks.board=aim; aim(); addEventListener('resize',()=>{ if(now==='board') aim(); });
})();
