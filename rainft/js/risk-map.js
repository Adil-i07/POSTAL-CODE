/* แผนที่พื้นที่เสี่ยงน้ำท่วม — ใช้ geo.js, mountains.js, water-fallback.js */
(function(){
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
const bb=a=>{let p=a.join(' ').split(/[ ,]/).map(Number),xs=[],ys=[];p.forEach((v,i)=>(i%2?ys:xs).push(v));const x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}};
/* OUT / DS / LP มาจาก js/geo.js (+ js/area-updates.js) */
const PB=DATA.map((_,i)=>bb(OUT[i]));
const C=DATA.map((p,i)=>DS[i].map(s=>{
 if(typeof s=='string'){const b=bb([s]),v=s.split(' ').map(q=>q.split(',').map(Number));
  return{poly:s,...b,cx:v.reduce((a,q)=>a+q[0],0)/v.length,cy:v.reduce((a,q)=>a+q[1],0)/v.length,lw:b.w*.8}}
 const b=PB[i],x0=Math.max(s[0],b.x),y0=Math.max(s[1],b.y),x1=Math.min(s[2],b.x+b.w),y1=Math.min(s[3],b.y+b.h);
 return{r:s,x:x0,y:y0,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2,lw:x1-x0}}));
C[12][0].cx=1175;C[12][0].cy=128;C[12][0].lw=110;
const AREA=Object.keys(OUT).filter(k=>k!='0').reduce((a,k)=>a+OUT[k].reduce((b,p)=>{const v=p.split(' ').map(q=>q.split(',').map(Number));let t=0;v.forEach((q,n)=>{const w=v[(n+1)%v.length];t+=q[0]*w[1]-w[0]*q[1]});return b+Math.abs(t)/2},0),0),KM=Math.sqrt(25678/AREA);
const pip=(s,x,y)=>{const v=s.split(' ').map(q=>q.split(',').map(Number));let c=false;for(let i=0,j=v.length-1;i<v.length;j=i++)if((v[i][1]>y)!=(v[j][1]>y)&&x<(v[j][0]-v[i][0])*(y-v[i][1])/(v[j][1]-v[i][1])+v[i][0])c=!c;return c};
function whereAt(x,y){for(const i of[0,1,2,3,4,5,6,7,8,9,10,11,12,13]){if(!OUT[i].some(s=>pip(s,x,y)))continue;const j=C[i].findIndex(c=>c.poly?pip(c.poly,x,y):(x>=c.r[0]&&x<=c.r[2]&&y>=c.r[1]&&y<=c.r[3]));return[i,j<0?null:j]}return null}
const W=1380,HT=750,INF=1e12;
const PLACES_API='https://script.google.com/macros/s/AKfycbxK8Dhu68g7uIqEnF9rVV-6alcExBWOEROCQM3tMpQTATIMQctfFkYGFtkQwA_KsPrX1w/exec';
const CSV_FILE='Untitled spreadsheet - places.csv';
const WT={canal:{n:'คลอง',c:'#3e9bd8',w:2.4},river:{n:'แม่น้ำ',c:'#2379b8',w:4.2},bay:{n:'อ่าว/พื้นน้ำ',c:'#6ec1f2',w:2}};
const LVN=['ใกล้ทางน้ำ · ระบายเร็ว','ปานกลาง · เฝ้าระวัง','ไกลทางน้ำ · ระบายช้า','ไกลมาก · ระบายช้ามาก'];
const LVH=['#75C94A','#ffe066','#ffa94d','#f0605d'];
const LVC=[[117,201,74,150],[255,224,102,185],[255,150,60,200],[235,80,80,210]];
const BT=[5,15,40];
const on={canal:1,river:1,bay:1};
let WATER=[],SRC='ข้อมูลสำรองในหน้า',S=1,D=null,hasW=false,showFlood=1,inited=false,SEL=null,P=null;
let CID=null,CNT=null,SUM=null,NUM=null,MX=null,PW=[];
const GW=690,GH=375;
const km=v=>v<10?(Math.round(v*10)/10).toLocaleString('th'):Math.round(v).toLocaleString('th');
const pct=v=>isFinite(v)?(v*100).toFixed(v>=.1?0:1)+'%':'–';
const th=()=>BT.map(v=>v*S);
const lvl=(d,f)=>{const k=d*KM*(f||1),t=th();return k<=t[0]?0:k<=t[1]?1:k<=t[2]?2:3};
/* ภูมิประเทศ/อากาศ: ภูเขาอ้างอิงจากหมุด "ภูเขา" ในฐานข้อมูลแผนที่ (js/mountains.js)
   ใกล้หมุด ×0.6 (น้ำไหลลงเร็ว) แล้วค่อยๆ กลับเป็น ×1.0 ตามรัศมี · ถ้ายังไม่มีหมุดจะใช้ค่าเริ่มต้นรายจังหวัด */
const COLD={12:[-30,-5],9:[-5,0],11:[-30,-5]},MPROV=[3,6,10,12];
const cf=i=>{const c=COLD[i];return c?(c[1]<=-5?1.8:1.3):1};
let useTerr=1;
const buildMF=()=>MTN.build(CID,MPROV);
const pfAt=(x,y,i)=>useTerr?MTN.at(x,y)*(i==null?1:cf(i)):1;
const mIn=i=>MTN.list.filter(m=>{const w=whereAt(m.x,m.y);return w&&w[0]===i});
const hasM=i=>MTN.list.length?mIn(i).length>0:MPROV.includes(i);
const terrList=()=>DATA.map((_,i)=>i).filter(i=>hasM(i)||COLD[i]);
const srcTxt=()=>'แหล่งข้อมูลทางน้ำ: '+SRC+' · '+WATER.length+' รายการ · ภูเขา: '+(MTN.list.length?MTN.list.length+' แห่งจากฐานข้อมูลแผนที่':'ใช้ค่าเริ่มต้นรายจังหวัด');
const RV=()=>{try{window.riskView&&window.riskView()}catch(_){}};
const terrHtml=i=>{const m=hasM(i),c=COLD[i];if(!m&&!c)return'';const ns=MTN.list.length?mIn(i).map(x=>x.n).filter(Boolean):[];
 return`<div class="tgs">${m?`<span class="tg">⛰️ ${ns.length?esc(ns.join(', '))+' · ':''}มีภูเขา · น้ำไหลลงเร็ว</span>`:''}${c?`<span class="tg">❄️ อากาศหนาว ${c[1]} ถึง ${c[0]}°C · ดินเยือกแข็ง ระบายช้า</span>`:''}</div>`};
const rng=l=>{const t=th().map(km);return l==0?`ไม่เกิน ${t[0]} กม.`:l==1?`${t[0]}–${t[1]} กม.`:l==2?`${t[1]}–${t[2]} กม.`:`เกิน ${t[2]} กม.`};

/* ---------- ข้อมูลทางน้ำ ---------- */
const normNt=v=>{v=String(v||'').toLowerCase();return /river|แม่น/.test(v)?'river':/canal|คลอง|ลำ/.test(v)?'canal':/bay|อ่าว|พื้นน้ำ|water|lake|sea|ทะเล|บึง|อ่าง/.test(v)?'bay':''};
function fromItems(items){try{MTN.load(items)}catch(_){}const out=[];(items||[]).forEach(r=>{if(!r)return;const o={...r,...(r.meta||{})};if(/^(1|true|yes)$/i.test(String(o.deleted||'')))return;
 const t=normNt(o.nt)||normNt(o.kind);if(!t)return;let p=o.pts;if(typeof p==='string'){try{p=JSON.parse(p)}catch(_){p=null}}
 if(!Array.isArray(p))return;p=p.map(q=>[+q[0],+q[1]]).filter(q=>isFinite(q[0])&&isFinite(q[1]));if(p.length<2)return;out.push({n:String(o.name||''),t,p})});return out}
function parseCSV(t){t=String(t).replace(/^\uFEFF/,'');const R=[];let r=[],c='',q=0;for(let i=0;i<t.length;i++){const ch=t[i];
 if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=0}else c+=ch}else if(ch==='"')q=1;else if(ch===','){r.push(c);c=''}
 else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';R.push(r);r=[]}else c+=ch}
 if(c!==''||r.length){r.push(c);R.push(r)}return R.filter(x=>x.some(v=>String(v).trim()!==''))}
function fromCsv(t){const R=parseCSV(t);if(R.length<2)return[];const H=R[0].map(h=>String(h).trim().toLowerCase());const items=[];
 R.slice(1).forEach(r=>{const g=k=>{const i=H.indexOf(k);return i<0?'':String(r[i]==null?'':r[i]).trim()};let meta={};let mj=g('meta')||String(r[H.length-1]||'').trim();
  if(!mj){const last=r.find(v=>String(v).trim().charAt(0)==='{');mj=last||''}
  if(mj){try{const o=JSON.parse(mj);if(o&&typeof o==='object')meta=o}catch(_){}}
  items.push({kind:g('kind'),name:g('name'),pts:g('pts'),deleted:g('deleted'),meta})});return fromItems(items)}
async function loadWater(){
 try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),9000);const r=await fetch(PLACES_API+'?action=list&rev=0',{cache:'no-store',signal:ac.signal});clearTimeout(tm);const j=await r.json();
  if(j&&j.ok&&Array.isArray(j.items)){const w=fromItems(j.items);if(w.length){applyWater(w,'API ฐานข้อมูลแผนที่');return}}}catch(_){}
 try{const r=await fetch(encodeURI(CSV_FILE),{cache:'no-store'});if(r.ok){const w=fromCsv(await r.text());if(w.length){applyWater(w,'ไฟล์สำรอง '+CSV_FILE);return}}}catch(_){}
}
function applyWater(w,src){WATER=w;SRC=src;if(inited){rebuild();drawWater();panel();$('rsrc').textContent=srcTxt()}}
WATER=WBK.map(w=>({n:w.n,t:w.t,p:w.p}));

/* ---------- ระยะห่างถึงทางน้ำ (Euclidean distance transform) ---------- */
function edt(f,w,h){const n=Math.max(w,h),t=new Float64Array(n),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+2);
 const run=len=>{let k=0;v[0]=0;z[0]=-1e30;z[1]=1e30;for(let q=1;q<len;q++){let s=((t[q]+q*q)-(t[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);
  while(s<=z[k]){k--;s=((t[q]+q*q)-(t[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=1e30}
  k=0;for(let q=0;q<len;q++){while(z[k+1]<q)k++;const dx=q-v[k];d[q]=dx*dx+t[v[k]]}};
 for(let x=0;x<w;x++){for(let y=0;y<h;y++)t[y]=f[y*w+x];run(h);for(let y=0;y<h;y++)f[y*w+x]=d[y]}
 for(let y=0;y<h;y++){for(let x=0;x<w;x++)t[x]=f[y*w+x];run(w);for(let x=0;x<w;x++)f[y*w+x]=d[x]}}
function buildField(){
  const cv=document.createElement('canvas');
  cv.width=W; cv.height=HT;
  const g=cv.getContext('2d',{willReadFrequently:true});
  
  // 1. เทพื้นหลังด้วยสีดำทั้งหมด (แปลว่า นอกแผ่นดิน หรือ "ทะเลรอบนอก" คือแหล่งน้ำระยะทาง 0)
  g.fillStyle='#000';
  g.fillRect(0, 0, W, HT);
  
  // 2. วาดแผ่นดินทุกจังหวัด (OUT) ทับด้วยสีขาว (แปลว่าเป็นพื้นดินที่ต้องคำนวณระยะห่าง)
  g.fillStyle='#fff';
  for(let i=0; i<=13; i++) {
    OUT[i].forEach(s => {
      g.beginPath();
      const pts = s.split(' ').map(q => q.split(',').map(Number));
      pts.forEach((q, idx) => idx ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
      g.closePath();
      g.fill();
    });
  }
  
  // 3. วาดแม่น้ำ/คลอง/อ่าวที่เปิดใช้งาน (WATER) ทับด้วยสีดำ (แปลว่าเป็นแหล่งน้ำระยะทาง 0)
  g.fillStyle='#000';
  g.strokeStyle='#000';
  g.lineWidth=1.4; g.lineJoin='round'; g.lineCap='round';
  WATER.forEach(w=>{
    if(!on[w.t]) return;
    g.beginPath();
    w.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));
    if(w.t==='bay'&&w.p.length>2){ g.closePath(); g.fill(); }
    g.stroke();
  });

  const N = W * HT, f = new Float64Array(N);
  const a = g.getImageData(0, 0, W, HT).data;
  
  // ถ้าพิกเซลเป็นสีดำ แปลว่าเป็นทะเลหรือแหล่งน้ำ (ระยะทาง = 0 -> แสดงสีเขียว)
  for(let k=0; k<N; k++) {
    f[k] = (a[k*4] < 128) ? 0 : INF;
  }
  
  edt(f, W, HT);
  D = new Float32Array(N);
  for(let k=0; k<N; k++) {
    D[k] = Math.sqrt(f[k]);
  }
  hasW = true;
}
const dAt=(x,y)=>{x=Math.min(W-1.001,Math.max(0,x-.5));y=Math.min(HT-1.001,Math.max(0,y-.5));const x0=x|0,y0=y|0,fx=x-x0,fy=y-y0,i=y0*W+x0;
 return(D[i]*(1-fx)+D[i+1]*fx)*(1-fy)+(D[i+W]*(1-fx)+D[i+W+1]*fx)*fy};
/* หาทางน้ำที่ใกล้ที่สุดของจุดหนึ่ง */
function segD(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let t=L?((px-a[0])*dx+(py-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!=(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
function nearest(x,y){
 const w=whereAt(x,y);
 if(!w){return {d:0,w:{n:'ทะเล (นอกพื้นที่แผนที่)',t:'bay',p:[[x,y]]}};}
 let best=null;WATER.forEach(w=>{if(!on[w.t])return;let d=1e9;const p=w.p,cl=w.t==='bay'&&p.length>2;
 if(cl&&inPoly(p,x,y))d=0;else{for(let i=0;i<p.length-1;i++)d=Math.min(d,segD(x,y,p[i],p[i+1]));if(cl)d=Math.min(d,segD(x,y,p[p.length-1],p[0]))}
 if(!best||d<best.d)best={d,w}});return best}

/* ---------- สถิติรายเขต ---------- */
function buildIds(){CID=new Int16Array(GW*GH).fill(-1);for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const w=whereAt(gx*2+1,gy*2+1);if(w)CID[gy*GW+gx]=w[0]*64+(w[1]==null?63:w[1])}}
function markProvWater(){
  PW = DATA.map(() => 1); // ให้ทุกจังหวัดถือว่ามีระบบน้ำ (เชื่อมต่อกับทะเลรอบนอกได้)
  const nd = $('rnd'), lc = $('rland');
  if(nd){
    const poly = on2 => DATA.map((_, i) => (!!PW[i]) === on2 ? OUT[i].map(s => `<polygon points="${s}"/>`).join('') : '').join('');
    nd.innerHTML = poly(false);
    lc.innerHTML = poly(true);
  }
}
function stats(){
  const n = 14 * 64;
  CNT = new Float64Array(n * 4);
  SUM = new Float64Array(n);
  NUM = new Float64Array(n);
  MX = new Float64Array(n);
  
  for(let gy = 0; gy < GH; gy++){
    for(let gx = 0; gx < GW; gx++){
      const id = CID[gy * GW + gx];
      if(id < 0) continue; // ข้ามเฉพาะนอกแผนที่จริงๆ แต่ถ้าอยู่ในโซนจังหวัด ให้คำนวณปกติ
      
      const wx = gx * 2 + 1, wy = gy * 2 + 1;
      const d = D[Math.min(HT - 1, wy) * W + Math.min(W - 1, wx)];
      const provIdx = id >> 6;
      const kmv = d * KM;
      
      CNT[id * 4 + lvl(d, pfAt(wx, wy, provIdx))]++;
      SUM[id] += kmv;
      NUM[id]++;
      if(kmv > MX[id]) MX[id] = kmv;
    }
  }
}
function agg(i,j){const a={c:[0,0,0,0],n:0,s:0,mx:0};const add=id=>{for(let l=0;l<4;l++)a.c[l]+=CNT[id*4+l];a.n+=NUM[id];a.s+=SUM[id];if(MX[id]>a.mx)a.mx=MX[id]};
 if(i==null){for(let id=0;id<14*64;id++)add(id)}else if(j==null){for(let jj=0;jj<64;jj++)add(i*64+jj)}else add(i*64+j);a.mean=a.n?a.s/a.n:0;return a}
const AREA_CELL=4*KM*KM;

/* ---------- แผนที่ SVG ---------- */
const svg=$('rsvg'),cv=document.createElement('canvas'),cx=cv.getContext('2d');
let vb={x:0,y:0,w:W,h:HT},FM=[],anim=0,idle=0,lq=0;
const rect=()=>svg.getBoundingClientRect();
const wpos=(px,py)=>{const r=rect();return[vb.x+(px-r.left)/r.width*vb.w,vb.y+(py-r.top)/r.height*vb.h]};
function setVB(){const r=rect();if(!r.width)return;vb.h=vb.w*r.height/r.width;svg.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);svg.classList.toggle('zm',vb.w<740);lite();clearTimeout(idle);idle=setTimeout(paint,110)}
function lite(){if(lq)return;lq=1;requestAnimationFrame(()=>{lq=0;labels();markers();pin();terrSyms()})}
function fitAll(){const r=rect();vb.w=Math.max(W*1.04,HT*1.04*r.width/r.height);vb.x=W/2-vb.w/2;vb.y=HT/2-(vb.w*r.height/r.width)/2;setVB()}
function zoomAt(f,px,py){const r=rect(),wx=vb.x+(px-r.left)/r.width*vb.w,wy=vb.y+(py-r.top)/r.height*vb.h,nw=Math.min(W*1.6,Math.max(50,vb.w*f)),g=nw/vb.w;
 vb.x=wx-(wx-vb.x)*g;vb.y=wy-(wy-vb.y)*g;vb.w=nw;setVB()}
function fitBox(b,pad){cancelAnimationFrame(anim);const r=rect(),ra=r.height/r.width,w=Math.max(120,b.w*pad,b.h*pad/ra),
 T={x:b.x+b.w/2,y:b.y+b.h/2},S0={x:vb.x+vb.w/2,y:vb.y+vb.h/2},w0=vb.w,t0=performance.now();
 (function f(t){let e=Math.min(1,(t-t0)/450);e=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;const ww=w0*Math.pow(w/w0,e),cx0=S0.x+(T.x-S0.x)*e,cy0=S0.y+(T.y-S0.y)*e;
  vb.w=ww;vb.x=cx0-ww/2;vb.y=cy0-ww*ra/2;setVB();if(e<1)anim=requestAnimationFrame(f)})(t0)}

function paint(){if(!D||!inited)return;const r=rect();if(!r.width)return;const ex=vb.w*.3,ey=vb.h*.3;
 const x0=Math.max(0,vb.x-ex),y0=Math.max(0,vb.y-ey),x1=Math.min(W,vb.x+vb.w+ex),y1=Math.min(HT,vb.y+vb.h+ey),img=$('rimg');
 if(x1<=x0||y1<=y0||!hasW){img.removeAttribute('href');return}
 const ppu=r.width/vb.w,cw=Math.max(60,Math.min(900,Math.round((x1-x0)*ppu*.8))),ch=Math.max(40,Math.round(cw*(y1-y0)/(x1-x0)));
 cv.width=cw;cv.height=ch;const id=cx.createImageData(cw,ch),px=id.data,sx=(x1-x0)/cw,sy=(y1-y0)/ch;
 for(let j=0;j<ch;j++){const wy=y0+(j+.5)*sy;for(let i=0;i<cw;i++){const wx=x0+(i+.5)*sx,cid=CID[Math.min(GH-1,wy>>1)*GW+Math.min(GW-1,wx>>1)],c=LVC[lvl(dAt(wx,wy),cid<0?1:pfAt(wx,wy,cid>>6))],q=(j*cw+i)*4;px[q]=c[0];px[q+1]=c[1];px[q+2]=c[2];px[q+3]=c[3]}}
 cx.putImageData(id,0,0);img.setAttribute('x',x0);img.setAttribute('y',y0);img.setAttribute('width',x1-x0);img.setAttribute('height',y1-y0);img.setAttribute('href',cv.toDataURL())}

function drawWater(){let b='',h='',l='';WATER.forEach(w=>{const off=!on[w.t],st=WT[w.t],pts=w.p.map(q=>q.join(',')).join(' '),da=off?' stroke-dasharray="4 4"':'';
 if(w.t==='bay'&&w.p.length>2)b+=`<polygon points="${pts}" fill="${st.c}" fill-opacity="${off?.2:.9}" stroke="${off?'#7fa6c2':'#2379b8'}" stroke-width="1.2" vector-effect="non-scaling-stroke"${da}/>`;
 else{if(!off)h+=`<polyline points="${pts}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${st.w+2.4}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  l+=`<polyline points="${pts}" fill="none" stroke="${off?'#7fa6c2':st.c}" stroke-opacity="${off?.5:1}" stroke-width="${off?1.6:st.w}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"${da}/>`}});
 $('rwa').innerHTML=b+h+l}
function labels(){const r=rect(),s=r.width/vb.w,o=[];const E=(t,x,y,fs,cl)=>o.push(`<text${cl?` class="${cl}"`:''} x="${x}" y="${y}" font-size="${fs}" stroke-width="${3/s}">${esc(t)}</text>`);
 const showD=vb.w<520;
 DATA.forEach((p,i)=>{const b=PB[i];if(vb.x>b.x+b.w||vb.x+vb.w<b.x||vb.y>b.y+b.h||vb.y+vb.h<b.y)return;
  if(showD||(SEL&&SEL.i===i&&vb.w<900)){C[i].forEach((c,j)=>{if(c.cx<vb.x||c.cx>vb.x+vb.w||c.cy<vb.y||c.cy>vb.y+vb.h)return;const t=p.entries[j].name,fs=Math.min(11.5/s,c.lw*1.2/(t.length*.6));if(fs*s>=6)E(t,c.cx,c.cy,fs)})}
  else{const fs=(i>1?13:11)/s,w=p.provName.length*.6*fs;if(w<=b.w*1.05){const l=LP[i]||[b.x+b.w/2,b.y+b.h/2];E(p.provName,l[0],l[1],fs)}}});
 if(vb.w<520)WATER.forEach(w=>{if(!on[w.t]||!w.n)return;const m=w.p[w.p.length>>1];if(m[0]<vb.x||m[0]>vb.x+vb.w||m[1]<vb.y||m[1]>vb.y+vb.h)return;E(w.n,m[0],m[1]-9/s,10.5/s,'wl')});
 $('rlb').innerHTML=o.join('')}
function refreshFlood(){FM=[];if(typeof floodList!=='function')return;floodList().forEach(f=>{if(isFinite(f.px)&&isFinite(f.py))FM.push({id:f.id,x:f.px,y:f.py,depth:f.depth,cls:f.cls,rep:!!f.rep})})}
let FPS=null;
function selFlood(id){const f=(typeof floodList==='function'?floodList():[]).find(a=>a.id===id);if(!f)return;FPS=id;pick(f.px,f.py,1)}
const FC={hi:'#c92a2a',mid:'#d9480f',lo:'#c79100',w:'#1c7ed6'};
function markers(){const g=$('rfl');if(!showFlood||!FM.length){g.innerHTML='';return}const k=vb.w/rect().width;
 g.innerHTML=FM.map(m=>`<g data-fp="${esc(m.id)}" transform="translate(${m.x} ${m.y}) scale(${k})">${m.cls==='hi'?`<circle r="12" fill="none" stroke="${FC.hi}" stroke-width="2"><animate attributeName="r" values="11;26;11" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1.8s" repeatCount="indefinite"/></circle>`:''}<circle r="11" fill="${FC[m.cls]||FC.w}" stroke="#fff" stroke-width="2"/><text y="1" style="fill:#fff;stroke:none;font-size:10px;font-weight:700">${m.depth}</text>${m.rep?'<circle cx="8" cy="-8" r="3.5" fill="#fff" stroke="#1d3412" stroke-width="1"/>':''}</g>`).join('')}
function terrSyms(){const g=$('rtr'),k=vb.w/rect().width,ins=(x,y)=>x>=vb.x&&x<=vb.x+vb.w&&y>=vb.y&&y<=vb.y+vb.h;let h='';
 const MS='<path d="M-11 7L-3 -7L1 0L5 -6L11 7Z" fill="#8d6e63" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3 -7L-5.5 -2L-3 -3L-1 -2Z M5 -6L3.2 -2.5L5 -3.2L6.8 -2.5Z" fill="#fff"/>';
 if(MTN.list.length)MTN.list.forEach(m=>{if(!ins(m.x,m.y))return;
  h+=(useTerr?`<circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="#8d6e63" fill-opacity=".09" stroke="#8d6e63" stroke-opacity=".35" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`:'')+`<g transform="translate(${m.x} ${m.y}) scale(${k})">${MS}${m.n&&vb.w<700?`<text y="19" style="font-size:11px;stroke-width:3px">${esc(m.n)}</text>`:''}</g>`});
 else MPROV.forEach(i=>C[i].forEach(c=>{if(ins(c.cx,c.cy))h+=`<g transform="translate(${c.cx} ${c.cy+17*k}) scale(${k})">${MS}</g>`}));
 Object.keys(COLD).forEach(i=>C[i].forEach(c=>{if(ins(c.cx,c.cy))h+=`<g transform="translate(${c.cx} ${c.cy+17*k}) scale(${k})"><text y="1" style="font-size:14px;fill:#1c7ed6;stroke:#fff;stroke-width:2px">❄</text></g>`}));
 g.innerHTML=h}
function pin(){const g=$('rpin');if(!P){g.innerHTML='';return}const k=vb.w/rect().width;
 g.innerHTML=`<g transform="translate(${P.x} ${P.y}) scale(${k})"><path d="M0 0C-8-10-12-16-12-22a12 12 0 1 1 24 0c0 6-4 12-12 22z" fill="#1d3412" stroke="#fff" stroke-width="2"/><circle cy="-22" r="4.5" fill="#fff"/></g>`}
function hiSel(){const g=$('rsel');if(!SEL){g.innerHTML='';return}let h='';
 if(SEL.j==null)h=OUT[SEL.i].map(s=>`<polygon points="${s}"/>`).join('');else{const c=C[SEL.i][SEL.j];h=c.poly?`<polygon points="${c.poly}"/>`:`<rect x="${c.r[0]}" y="${c.r[1]}" width="${c.r[2]-c.r[0]}" height="${c.r[3]-c.r[1]}"${SEL.i>1?` clip-path="url(#rk${SEL.i})"`:''}/>`}
 g.innerHTML=h}

/* ---------- แผงข้อมูลด้านข้าง ---------- */
const rows=a=>LVN.map((n,l)=>`<div class="lv"><i class="sw" style="background:${LVH[l]}"></i><span><b>${n}</b><small>${rng(l)} · ${a.n?Math.round(a.c[l]*AREA_CELL).toLocaleString('th'):0} ตร.กม.</small></span><em>${a.n?pct(a.c[l]/a.n):'–'}</em></div>`).join('');
const stack=a=>`<div class="stack" role="img" aria-label="สัดส่วนพื้นที่ตามระดับความเสี่ยง">${a.c.map((v,l)=>`<span style="flex:${v};background:${LVH[l]}"></span>`).join('')}</div>`;
const risky=a=>a.n?(a.c[2]+a.c[3])/a.n:0;
function probeHtml(){if(!P)return'';const pf=pfAt(P.x,P.y,P.i),nm=(MTN.near(P.x,P.y)||{}).n,lv=P.d==null?-1:lvl(P.d,pf);
 const where=P.i==null?'นอกพื้นที่แผนที่ (ทะเล)':(P.j==null?DATA[P.i].provName:DATA[P.i].entries[P.j].name+' · '+DATA[P.i].provName);
 return`<div class="pc"><b>📍 จุดที่เลือก</b><small>${esc(where)}</small>`+(P.d==null?`<p>ไม่มีทางน้ำที่เปิดใช้งาน</p>`:
  `<p>ห่างจาก <b>${esc(P.w.n||'ทางน้ำไม่มีชื่อ')}</b> (${WT[P.w.t].n}) ประมาณ <b>${km(P.d*KM)} กม.</b></p><p><i class="sw" style="background:${LVH[lv]}"></i> ${LVN[lv]}</p>${pf!==1?`<small>${nm?'ใกล้'+esc(nm)+' · ':''}ปรับตามภูเขา/อากาศหนาวของพื้นที่ (×${pf.toFixed(2)})</small>`:''}`)+`</div>`}
  function panel(){const B=$('rpanel');if(!B||!CNT)return;let h=probeHtml();
 if(window.WL){if(FPS){const f=(typeof floodList==='function'?floodList():[]).find(a=>a.id===FPS);if(f)h=`<div class="pc">${WL.card(f,{links:false})}<div class="wl-act" style="margin-top:6px"><a href="${WL.mainUrl({x:f.px,y:f.py,w:120,pin:[f.px,f.py],up:'flood'})}">🗺️ ดูบนแผนที่หลัก</a></div></div>`+h}
  else if(P)h+=`<div class="wl-act" style="margin:-4px 0 10px"><button class="wl-bt p" type="button" data-wl-at="${Math.round(P.x)},${Math.round(P.y)}">📝 รายงานน้ำที่จุดนี้</button><a href="${WL.mainUrl({x:P.x,y:P.y,w:120,pin:[P.x,P.y],up:'flood'})}">🗺️ ดูบนแผนที่หลัก</a></div>`}
 if(!hasW){B.innerHTML=h+`<div class="pc warn"><b>ยังไม่ได้เลือกทางน้ำ</b><p>เปิดอย่างน้อยหนึ่งประเภทด้านบนแผนที่ (คลอง / แม่น้ำ / อ่าว-พื้นน้ำ) เพื่อคำนวณพื้นที่เสี่ยง</p></div>`;return}
 const fl=typeof floodList==='function'?floodList():[];
 if(!SEL){const a=agg(null,null);
  const rank=[];DATA.forEach((p,i)=>p.entries.forEach((e,j)=>{if(!PW[i])return;const b=agg(i,j);if(b.n)rank.push({i,j,e,p,b,r:risky(b)})}));rank.sort((x,y)=>y.r-x.r||y.b.mean-x.b.mean);
  const nod=DATA.map((p,i)=>PW[i]?'':'จ.'+p.n).filter(Boolean);
  h+=`<h2>พื้นที่เสี่ยงน้ำท่วม</h2><p class="mut">ประเมินจากระยะห่างของแต่ละจุดถึงคลอง แม่น้ำ หรืออ่าว/พื้นน้ำที่ใกล้ที่สุด ยิ่งอยู่ไกลทางน้ำ น้ำยิ่งระบายออกช้า</p>${stack(a)}${rows(a)}
  <p class="mut sm">รวมทั้งแผนที่ประมาณ ${Math.round(a.n*AREA_CELL).toLocaleString('th')} ตร.กม. · เฉลี่ยห่างทางน้ำ ${km(a.mean)} กม.</p>
  ${nod.length?`<p class="mut sm">ลายเส้นเทา = ${nod.join(' ')} ยังไม่มีข้อมูลคลอง/อ่าว จึงยังไม่ประเมินและไม่นับในสัดส่วนด้านบน</p>`:''}
  <h3>ภูมิประเทศและอากาศ</h3>${terrList().map(i=>`<p class="sm"><b>จ.${DATA[i].n} ${esc(DATA[i].provName)}</b>${terrHtml(i)}</p>`).join('')||'<p class="mut sm">ยังไม่มีข้อมูลภูเขา</p>'}<p class="mut sm">${useTerr?'ปรับการประเมิน: ใกล้หมุดภูเขา ×0.6 (ระบายเร็วขึ้น) แล้วค่อยๆ กลับเป็น ×1.0 ตามรัศมีของภูเขา · หนาว 0 ถึง -5°C ×1.3 · หนาว -5 ถึง -30°C ×1.8 (ระบายช้าลง) คูณกับระยะห่างทางน้ำ':'ปิดการปรับตามภูมิประเทศ/อากาศอยู่'}</p>
  <p class="fnote">💧 น้ำท่วมขังตอนนี้ ${fl.length} จุด · <a href="#/flood">ดูรายละเอียด</a></p>
  <h3>เขตที่เสี่ยงสูงสุด</h3><div class="rank">${rank.slice(0,8).map((x,n)=>`<button data-i="${x.i}" data-j="${x.j}"><span class="no">${n+1}</span><span><b>${esc(x.e.name)}</b><small>จ.${x.p.n} ${esc(x.p.provName)} · ห่างทางน้ำเฉลี่ย ${km(x.b.mean)} กม.</small></span><em>${pct(x.r)}</em></button>`).join('')}</div>`}
 else{const a=agg(SEL.i,SEL.j),p=DATA[SEL.i],e=SEL.j==null?null:p.entries[SEL.j];
  h+=`<button class="bk" data-back="1">← ภาพรวมทั้งหมด</button><h2>${esc(e?e.name:'จังหวัด '+p.n+' '+p.provName)}</h2>${terrHtml(SEL.i)}<p class="mut">${e?`เขต ${e.zip} · จ.${p.n} ${esc(p.provName)}`:`รหัส ${p.areaCode} · ${p.entries.length} เขต`}</p>`;
  if(!PW[SEL.i])h+=`<div class="pc warn"><b>ยังไม่มีข้อมูลทางน้ำในจังหวัดนี้</b><p>จึงยังไม่ประเมินพื้นที่เสี่ยง เพิ่มข้อมูลคลอง/อ่าวของจังหวัดนี้ในแผนที่เพื่อให้คำนวณได้</p></div>`;
  h+=!PW[SEL.i]?'':a.n?`${stack(a)}${rows(a)}<p class="mut sm">ห่างทางน้ำเฉลี่ย ${km(a.mean)} กม. · ไกลสุด ${km(a.mx)} กม. · พื้นที่ ${Math.round(a.n*AREA_CELL).toLocaleString('th')} ตร.กม.</p>`:'<p class="mut">ไม่มีข้อมูลพื้นที่</p>';
  const ff=fl.filter(f=>f.prov===p&&(e?f.z===e.zip:true));
  h+=`<h3>น้ำท่วมขังตอนนี้</h3>`+(ff.length?`<ul class="fl">${ff.map(f=>`<li class="${f.cls}"><b>${esc(f.loc)}</b><small>${e?'':'เขต '+f.z+' · '}${f.depth} ซม. · ${esc(f.label)}</small><button class="wlb" type="button" data-wl-rep="${esc(f.id)}">📝 รายงาน</button></li>`).join('')}</ul>`:'<p class="mut">ยังไม่มีจุดน้ำท่วมขัง</p>')}
 B.innerHTML=h}
function rebuild(){buildMF();buildField();markProvWater();stats();paint();refreshFlood();markers();if(P){const n=nearest(P.x,P.y);P.d=n?n.d:null;P.w=n?n.w:null}$('rhint').hidden=true;drawChips();panel()}
function select(i,j,zoom){SEL=i==null?null:{i,j};hiSel();panel();lite();if(zoom&&i!=null)fitBox(j==null?PB[i]:C[i][j],j==null?1.35:3);if(i==null&&zoom)fitAll()}
function pick(x,y,keep){if(!keep)FPS=null;const w=whereAt(x,y),n=nearest(x,y);P={x,y,i:w?w[0]:null,j:w?w[1]:null,d:n?n.d:null,w:n?n.w:null};
 if(w){SEL={i:w[0],j:w[1]==null?null:w[1]}}else SEL=null;hiSel();pin();panel();$('rhint').hidden=true}
function drawChips(){$('rchips').innerHTML=['canal','river','bay'].map(k=>`<button data-k="${k}" aria-pressed="${!!on[k]}">${WT[k].n}</button>`).join('')+`<button data-k="terr" aria-pressed="${!!useTerr}">ภูเขา/อากาศหนาว</button><button data-k="flood" aria-pressed="${!!showFlood}">น้ำท่วมขังตอนนี้</button>`}

/* ---------- เริ่มต้น ---------- */
function init(){inited=true;
 const defs=`<defs>${DATA.map((_,i)=>i>1?`<clipPath id="rk${i}">${OUT[i].map(s=>`<polygon points="${s}"/>`).join('')}</clipPath>`:'').join('')}<clipPath id="rland"></clipPath><pattern id="rhatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#e6e8df"/><rect width="3" height="8" fill="#cfd4c4"/></pattern></defs>`;
 let land='',cells='',ol='';
 [1,0,2,3,4,5,6,7,8,9,10,11,12,13].forEach(i=>{land+=OUT[i].map(s=>`<polygon class="land" points="${s}"/>`).join('');
  cells+=C[i].map(c=>c.poly?`<polygon class="rc" points="${c.poly}"/>`:`<rect class="rc" x="${c.r[0]}" y="${c.r[1]}" width="${c.r[2]-c.r[0]}" height="${c.r[3]-c.r[1]}"${i>1?` clip-path="url(#rk${i})"`:''}/>`).join('');
  ol+=OUT[i].map(s=>`<polygon class="ro" points="${s}"/>`).join('')});
 svg.innerHTML=defs+`<rect class="sea" x="-3000" y="-3000" width="7000" height="7000"/><g>${land}</g><g clip-path="url(#rland)"><image id="rimg" preserveAspectRatio="none"/></g><g id="rnd"></g><g>${cells}</g><g id="rwa"></g><g>${ol}</g><g id="rsel"></g><g id="rtr"></g><g id="rfl"></g><g id="rlb"></g><g id="rpin"></g>`;
 buildIds();buildMF();buildField();markProvWater();stats();drawWater();drawChips();refreshFlood();fitAll();RV();paint();panel();
 /* เหตุการณ์ */
 const ptr=new Map();let drag=false,pd=null;
 svg.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);drag=false;pd=[e.clientX,e.clientY];cancelAnimationFrame(anim)});
 svg.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId),n=[e.clientX,e.clientY],r=rect();
  if(ptr.size===1){if(!drag&&Math.hypot(n[0]-pd[0],n[1]-pd[1])<5)return;if(!drag)try{svg.setPointerCapture(e.pointerId)}catch(_){}drag=true;vb.x-=(n[0]-o[0])/r.width*vb.w;vb.y-=(n[1]-o[1])/r.width*vb.w;ptr.set(e.pointerId,n);setVB()}
  else{const d=a=>Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),d0=d([...ptr.values()]);ptr.set(e.pointerId,n);const ps=[...ptr.values()];zoomAt(d0/d(ps),(ps[0][0]+ps[1][0])/2,(ps[0][1]+ps[1][1])/2);drag=true}});
 const up=e=>{const tap=!drag&&ptr.size===1&&ptr.has(e.pointerId)&&e.type==='pointerup';ptr.delete(e.pointerId);if(tap){const fp=e.target.closest&&e.target.closest('[data-fp]');if(fp)selFlood(fp.getAttribute('data-fp'));else{const w=wpos(e.clientX,e.clientY);pick(w[0],w[1])}}};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);zoomAt(Math.exp(e.deltaY*.0018),e.clientX,e.clientY)},{passive:false});
 const zc=f=>{const r=rect();cancelAnimationFrame(anim);zoomAt(f,r.left+r.width/2,r.top+r.height/2)};
 $('rzi').onclick=()=>zc(1/1.6);$('rzo').onclick=()=>zc(1.6);$('rzr').onclick=()=>{P=null;pin();select(null,null,true)};
 $('rchips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
  if(k==='terr'){useTerr=useTerr?0:1;stats();paint();drawChips();lite();panel();return}
  if(k==='flood'){showFlood=showFlood?0:1;drawChips();markers();return}on[k]=on[k]?0:1;drawWater();rebuild()};
 $('rpanel').onclick=e=>{if(e.target.closest('[data-back]')){P=null;pin();select(null,null,true);return}const b=e.target.closest('[data-i]');if(b){P=null;pin();select(+b.dataset.i,+b.dataset.j,true)}};
 let st=0;$('rsl').oninput=e=>{S=(+e.target.value)/100;$('rsv').textContent='×'+S.toFixed(1);clearTimeout(st);st=setTimeout(()=>{stats();paint();if(P&&P.d!=null)P.d=P.d;panel()},60)};
 addEventListener('resize',()=>{if(!$('v-risk').hidden)setVB()});
 loadWater()}
window.RISK={svg,rect,pick,selFlood,vb:()=>({x:vb.x,y:vb.y,w:vb.w,h:vb.h}),pin:()=>P?{x:P.x,y:P.y}:null,view(x,y,w){vb.x=x;vb.y=y;vb.w=w;setVB()},legend:{h:LVH,n:LVN}};
window.riskShow=function(){if(!inited){init()}else{setVB();refreshFlood();markers();panel()}$('rsrc').textContent=srcTxt()};
const _aw=applyWater;
document.addEventListener('wl:update',()=>{if(inited){refreshFlood();markers();panel()}});
window.riskRefresh=function(){if(!inited)return;refreshFlood();markers();panel();$('rsrc').textContent=srcTxt()};
})();
