// รีโหลดเองเมื่อเว็บมีเวอร์ชันใหม่ (ทำงานได้ใน iframe ของ socialft ด้วย)
(()=>{
  const files=[location.pathname,...[...document.querySelectorAll('script[src],link[rel=stylesheet]')]
    .map(e=>e.src||e.href).filter(u=>u.startsWith(location.origin))];
  const read=async cache=>(await Promise.all(files.map(async u=>{
    const r=await fetch(u,{cache}); if(!r.ok) throw 0; return r.text();
  }))).join('\n');
  let base=null, busy=false;
  const check=async()=>{
    if(busy||document.hidden) return; busy=true;
    try{
      if(base===null) base=await read('force-cache');   // ชุดที่หน้านี้ใช้อยู่
      const now=await read('no-cache');                 // ชุดล่าสุดบนเซิร์ฟเวอร์
      const typing=/INPUT|TEXTAREA/.test(document.activeElement?.tagName);
      const editing=typeof ED!=='undefined'&&ED.on;
      if(now!==base&&!typing&&!editing) location.reload();
    }catch(_){} finally{busy=false}
  };
  addEventListener('load',check);
  document.addEventListener('visibilitychange',check);
  setInterval(check,innerWidth<900?600000:60000);
})();
