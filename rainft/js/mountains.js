/* ภูเขาอ้างอิง (แทน 3D) — อ่านหมุด "ภูเขา" จากฐานข้อมูลแผนที่ แล้วสร้างตารางตัวคูณระบายน้ำ
   ใกล้ยอดเขา ×0.6 (ไหลลงเร็ว) → ค่อยๆ เป็น ×1.0 ที่ขอบรัศมี */
window.MTN=(function(){
 const GW=690,GH=375,MIN=.6,RAD={national:90,major:60,local:38,poi:24};
 const M={list:[],grid:null};
 M.load=items=>{const out=[];(items||[]).forEach(r=>{if(!r)return;const o={...r,...(r.meta||{})};
  if(/^(1|true|yes)$/i.test(String(o.deleted||'')))return;
  const nt=String(o.nt||'').toLowerCase(),kd=String(o.kind||'').toLowerCase(),pts=o.pts,
   hasPts=Array.isArray(pts)?pts.length>=2:(typeof pts==='string'&&pts.length>4),
   isM=/mountain|ภูเขา|^เขา$|hill|peak/.test(nt)||/mountain|ภูเขา|^เขา$|hill|peak/.test(kd)||(kd==='nature'&&!nt&&!hasPts);
  const x=+o.x,y=+o.y;if(!isM||!isFinite(x)||!isFinite(y))return;
  out.push({n:String(o.name||''),x,y,r:RAD[o.lvl]||RAD.major})});M.list=out;return out.length};
 M.build=(CID,prov)=>{const F=new Float32Array(GW*GH).fill(1);
  if(M.list.length){M.list.forEach(m=>{const x0=Math.max(0,((m.x-m.r)/2)|0),x1=Math.min(GW-1,Math.ceil((m.x+m.r)/2)),y0=Math.max(0,((m.y-m.r)/2)|0),y1=Math.min(GH-1,Math.ceil((m.y+m.r)/2));
   for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const d=Math.hypot(gx*2+1-m.x,gy*2+1-m.y);if(d>=m.r)continue;
    const t=1-d/m.r,f=1-(1-MIN)*t*t*(3-2*t),k=gy*GW+gx;if(f<F[k])F[k]=f}})}
  else if(CID&&prov&&prov.length){const s=new Set(prov);for(let k=0;k<F.length;k++){const c=CID[k];if(c>=0&&s.has(c>>6))F[k]=MIN}}
  M.grid=F;return F};
 M.at=(x,y)=>{const g=M.grid;if(!g)return 1;return g[Math.min(GH-1,Math.max(0,(y/2)|0))*GW+Math.min(GW-1,Math.max(0,(x/2)|0))]};
 M.near=(x,y)=>{let b=null,bd=1e9;M.list.forEach(m=>{const d=Math.hypot(x-m.x,y-m.y);if(d<m.r&&d<bd){bd=d;b=m}});return b};
 return M})();
