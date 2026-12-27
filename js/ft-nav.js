// เมนูแบบ Fā Taek Social: กดแล้วสั่งงานปุ่มเดิมของแอป
(()=>{
  const nav=document.getElementById('ftnav'), el=id=>document.getElementById(id), body=document.body;
  const lyOn=()=>el('srow-layers').style.display!=='none';
  const page=()=>body.classList.contains('pz')?'zip':body.classList.contains('gop')?'go':lyOn()?'ly':!el('hc').hidden?'help':'map';
  const toMap=()=>{ if(window.lyClose&&lyOn()) el('ly-back').click(); el('hc').hidden=true; if(body.classList.contains('pz')||body.classList.contains('gop')) el('zmap').click(); };
  const sync=()=>{const p=page();nav.querySelectorAll('[data-ft]').forEach(b=>{const on=b.dataset.ft===p;b.classList.toggle('a',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')})};
  nav.addEventListener('click',e=>{
    const b=e.target.closest('[data-ft]'); if(!b) return;
    e.stopPropagation();
    const k=b.dataset.ft;
    if(k==='zip') el('av').click();
    else if(k==='go') el('lggo').click();
    else if(k==='help'){const h=el('hc').hidden;toMap();el('hc').hidden=!h}
    else { toMap(); if(k==='ly') el('lyb').click(); if(k==='share') el('shb').click(); }
    setTimeout(sync,50);
  });
  const mo=new MutationObserver(sync);
  [body,el('srow-layers'),el('hc')].forEach(n=>mo.observe(n,{attributes:true,attributeFilter:['class','style','hidden']}));
  sync();
})();
