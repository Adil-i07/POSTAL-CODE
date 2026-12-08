/* แชร์/ส่งออกแผนที่เสี่ยงน้ำท่วม (ลิงก์มุมมอง · PNG · SVG) — ดัดแปลงจาก share.js ของแผนที่รหัสไปรษณีย์ */
(function(){
 const $=id=>document.getElementById(id),R=window.RISK;if(!R||!$('rzs'))return;
 const P=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','font-size','font-weight','font-style','font-family','text-anchor','dominant-baseline','paint-order','vector-effect'];
 const ea=a=>String(a).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 let tt;const toast=m=>{let t=$('rtoast');if(!t){t=document.createElement('div');t.id='rtoast';t.className='rtoast';$('rmap').appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,1800)};
 const q=n=>Math.round(n*10)/10;
 function link(){const v=R.vb(),p=R.pin(),u=new URL(location.href);u.search='';u.hash='#/';
  u.searchParams.set('x',q(v.x));u.searchParams.set('y',q(v.y));u.searchParams.set('w',q(v.w));if(p)u.searchParams.set('p',q(p.x)+','+q(p.y));return u.toString()}
 window.riskView=()=>{const s=new URLSearchParams(location.search),x=+s.get('x'),y=+s.get('y'),w=+s.get('w');
  if(s.has('x')&&s.has('y')&&s.has('w')&&isFinite(x+y+w)&&w>20&&w<3000)R.view(x,y,w);
  const p=(s.get('p')||'').split(',').map(Number);if(p.length===2&&isFinite(p[0]+p[1]))R.pick(p[0],p[1]);const fp=s.get('fp');if(fp&&R.selFlood)R.selFlood(fp)};
 function mapSvg(){const svg=R.svg,r=R.rect(),c=svg.cloneNode(true),src=svg.querySelectorAll('*'),dst=c.querySelectorAll('*');
  src.forEach((e,i)=>{const d=dst[i],cs=getComputedStyle(e);let t='';P.forEach(p=>{const v=cs.getPropertyValue(p);if(v)t+=p+':'+v+';'});d.setAttribute('style',t);d.removeAttribute('class')});
  const v=R.vb(),k=v.w/r.width,L=R.legend;
  c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',Math.round(r.width));c.setAttribute('height',Math.round(r.height));
  c.setAttribute('viewBox',`${v.x} ${v.y} ${v.w} ${v.h}`);c.removeAttribute('id');c.removeAttribute('style');c.removeAttribute('class');
  let lg='';L.n.forEach((n,i)=>{const y=v.y+v.h-(14+(3-i)*18)*k;lg+=`<rect x="${v.x+10*k}" y="${y-8*k}" width="${12*k}" height="${12*k}" rx="${2*k}" fill="${L.h[i]}" stroke="#555" stroke-width="${.6*k}"/><text x="${v.x+28*k}" y="${y-2*k}" font-size="${12*k}" font-family="SaoChingcha,system-ui,sans-serif" text-anchor="start" fill="#1d3412">${ea(n)}</text>`});
  c.insertAdjacentHTML('beforeend',lg+`<text x="${v.x+v.w-10*k}" y="${v.y+v.h-10*k}" font-size="${12*k}" font-family="SaoChingcha,system-ui,sans-serif" font-weight="700" text-anchor="end" fill="#1d3412" fill-opacity=".7">สำนักการระบายน้ำ · พื้นที่เสี่ยงน้ำท่วม</text>`);
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(c)}
 async function png(){const r=R.rect(),k=Math.min(2,3000/Math.max(r.width,r.height)),img=new Image(),u=URL.createObjectURL(new Blob([mapSvg()],{type:'image/svg+xml;charset=utf-8'}));
  await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=u});const cv=document.createElement('canvas');cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k);
  cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);return new Promise(res=>cv.toBlob(res,'image/png'))}
 function save(name,data,mime){const b=data instanceof Blob?data:new Blob([data],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
 async function copy(t){try{await navigator.clipboard.writeText(t);toast('คัดลอกลิงก์แล้ว')}catch(_){prompt('คัดลอกลิงก์',t)}}
 let menu=null;const close=()=>{if(menu){menu.remove();menu=null}};
 $('rzs').onclick=e=>{e.stopPropagation();if(menu)return close();menu=document.createElement('div');menu.className='rshare';
  menu.innerHTML='<button data-a="link">คัดลอกลิงก์มุมมองนี้</button>'+(navigator.share?'<button data-a="native">แชร์…</button>':'')+'<button data-a="png">บันทึกรูป PNG</button><button data-a="svg">บันทึกไฟล์ SVG</button>';
  menu.onclick=async ev=>{const a=ev.target.dataset.a;if(!a)return;close();
   if(a==='link')copy(link());else if(a==='native')try{await navigator.share({title:document.title,url:link()})}catch(_){}
   else if(a==='svg')save('flood-risk-map.svg',mapSvg(),'image/svg+xml');
   else{toast('กำลังสร้างรูป…');try{save('flood-risk-map.png',await png(),'image/png')}catch(_){toast('บันทึก PNG ไม่สำเร็จ')}}};
  $('rmap').appendChild(menu)};
 document.addEventListener('click',e=>{if(menu&&!e.target.closest('.rshare'))close()});
})();
