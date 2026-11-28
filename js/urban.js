/* ================= Urban Plan · ผังเมืองปัจจุบัน =================
 * แถบควบคุมอยู่ในแผงล่างเดิม (#hd) · แสดงไอคอน และข้อความเฉพาะโหมดที่กด
 * โหมด: โซนการใช้ที่ดิน · ความหนาแน่น · เสี่ยงน้ำท่วม · การไหลของน้ำ
 * คำนวณจากข้อมูลบนแผนที่: สถานที่ (Map Places) + ถนน + แม่น้ำ/คลอง/พื้นที่น้ำ/ภูเขา + ความสูง/พื้นผิวภูมิประเทศ
 * พื้นที่ว่าง (นอกเขตแผ่นดิน) = ทะเล
 */
(function(){
const NAME={zone:'โซนการใช้ที่ดิน',dens:'ความหนาแน่น',flood:'เสี่ยงน้ำท่วม',flow:'การไหลของน้ำ'};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const ramp=(st,t)=>{t=Math.max(0,Math.min(1,t));const n=st.length-1,x=t*n,i=Math.min(n-1,Math.floor(x)),f=x-i,a=st[i],b=st[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]};
/* ----- สีโซน ----- */
const ZN=[['res','ที่อยู่อาศัย','#ffb347'],['com','พาณิชยกรรม','#ef5350'],['inst','สถาบัน/ราชการ','#4a90e2'],['rec','สวน/ธรรมชาติ','#5cc46a'],
 ['agri','พื้นที่ว่าง/เกษตร','#dcefc4'],['beach','ชายหาด','#f3e3b3'],['mtn','ภูเขา','#9a8c7a'],['snow','ภูเขาหิมะ','#f4f8ff'],['water','แหล่งน้ำ','#5aa9e6'],['sea','ทะเล','#2b6cb0']];
const ZI={};ZN.forEach((z,i)=>ZI[z[0]]=i);
const DEN=[['ว่างมาก',.08,'#f2f7e6'],['ต่ำ',.25,'#fee391'],['ปานกลาง',.5,'#fec44f'],['สูง',.8,'#fb6a4a'],['สูงมาก',9,'#a50f15']];
const DRAMP=['#f2f7e6','#fee391','#fec44f','#fb6a4a','#a50f15'].map(hex);
const FLD=[['ปลอดภัย',.18,'#7bd88f'],['ต่ำ',.32,'#d4e86a'],['ปานกลาง',.5,'#ffd23f'],['สูง',.72,'#fb8c3a'],['สูงมาก',9,'#e0242b']];
const FRAMP=['#7bd88f','#d4e86a','#ffd23f','#fb8c3a','#e0242b'].map(hex);
const FLW=[['นิ่ง / น้ำขัง',.05,'#d6ecff'],['ไหลช้า',.22,'#6ec5e9'],['ปานกลาง',.5,'#3ba99c'],['เร็ว',.8,'#f2a33a'],['เร็วมาก',9,'#d7263d']];
const WRAMP=['#d6ecff','#6ec5e9','#3ba99c','#f2a33a','#d7263d'].map(hex);
const cls=(L,v)=>{for(let i=0;i<L.length;i++)if(v<L[i][1])return i;return L.length-1};
const DIRS=['ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ','เหนือ','ตะวันออกเฉียงเหนือ'];
const $q=s=>document.querySelector(s);
let mode='',F=null,IMG={},sig='',busy=0,rT=0;
try{mode=localStorage.getItem('up_mode')||''}catch(_){}
const tp=()=>window.tpAPI;
const sigNow=()=>PL.length+':'+lastChg;
/* ---------- ประมวลผลสนามข้อมูล ---------- */
function blur(a,NX,NY,r){const t=new Float32Array(a.length),w=2*r+1;
 for(let y=0;y<NY;y++){let s=0;const o=y*NX;for(let x=-r;x<=r;x++)s+=a[o+Math.max(0,Math.min(NX-1,x))];for(let x=0;x<NX;x++){t[o+x]=s/w;s+=a[o+Math.min(NX-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
 for(let x=0;x<NX;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.max(0,Math.min(NY-1,y))*NX+x];for(let y=0;y<NY;y++){a[y*NX+x]=s/w;s+=t[Math.min(NY-1,y+r+1)*NX+x]-t[Math.max(0,y-r)*NX+x]}}}
const pct=(arr,p)=>{if(!arr.length)return 1;arr.sort((a,b)=>a-b);return arr[Math.min(arr.length-1,Math.floor(arr.length*p))]||1};
function build(){const A=tp(),{NX,NY,GS,LM,DC,HV,VX}=A,N=NX*NY;
 const elev=new Float32Array(N),surf=new Uint8Array(N);
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const c=y*NX+x,i=y*VX+x;elev[c]=(HV[i]+HV[i+1]+HV[i+VX]+HV[i+VX+1])/1020;surf[c]=LM[c]?A.cellSurf(c):0}
 const mk=()=>{const cv=document.createElement('canvas');cv.width=NX;cv.height=NY;const g=cv.getContext('2d',{willReadFrequently:true});g.setTransform(1/GS,0,0,1/GS,0,0);g.fillStyle=g.strokeStyle='#000';return g};
 const gw=mk(),gm=mk();gw.lineCap=gw.lineJoin='round';
 for(const p of PL){if(p.kind!=='nature')continue;const P=p.pts||[];
  try{if(p.nt==='river'||p.nt==='canal'){if(P.length>1){gw.lineWidth=(p.nt==='river'?2.6:1.8)*GS*(p.size||1);gw.stroke(new Path2D(pathD(P,p.curve)))}}
  else if(p.nt==='bay'){if(P.length>2)gw.fill(new Path2D(pathC(P,p.curve)))}
  else if(p.nt==='mountain'){if(P.length>2)gm.fill(new Path2D(pathC(P,p.curve)));else{gm.beginPath();gm.arc(p.x,p.y,14,0,7);gm.fill()}}}catch(_){}}
 const wd=gw.getImageData(0,0,NX,NY).data,md=gm.getImageData(0,0,NX,NY).data,water=new Uint8Array(N),mt=new Uint8Array(N);
 for(let c=0;c<N;c++){if(!LM[c])continue;if(wd[c*4+3]>90||surf[c]===1)water[c]=1;if(md[c*4+3]>90)mt[c]=1}
 /* ระยะถึงแหล่งน้ำ (chamfer) */
 const dw=new Float32Array(N),INF=1e9;for(let c=0;c<N;c++)dw[c]=water[c]?0:INF;
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const c=y*NX+x;let d=dw[c];if(x>0)d=Math.min(d,dw[c-1]+1);if(y>0){d=Math.min(d,dw[c-NX]+1);if(x>0)d=Math.min(d,dw[c-NX-1]+1.414);if(x<NX-1)d=Math.min(d,dw[c-NX+1]+1.414)}dw[c]=d}
 for(let y=NY-1;y>=0;y--)for(let x=NX-1;x>=0;x--){const c=y*NX+x;let d=dw[c];if(x<NX-1)d=Math.min(d,dw[c+1]+1);if(y<NY-1){d=Math.min(d,dw[c+NX]+1);if(x<NX-1)d=Math.min(d,dw[c+NX+1]+1.414);if(x>0)d=Math.min(d,dw[c+NX-1]+1.414)}dw[c]=d}
 const wdist=new Float32Array(N);for(let c=0;c<N;c++)wdist[c]=Math.min(dw[c]*GS,DC[c]<255?DC[c]*GS*1.35:INF);
 /* ความหนาแน่น + กลุ่มการใช้ที่ดิน */
 const gD=new Float32Array(N),gR=new Float32Array(N),gC=new Float32Array(N),gI=new Float32Array(N),gE=new Float32Array(N),G={res:gR,com:gC,inst:gI,rec:gE};
 const add=(a,x,y,w)=>{const cx=Math.min(NX-1,Math.max(0,(x/GS)|0)),cy=Math.min(NY-1,Math.max(0,(y/GS)|0));a[cy*NX+cx]+=w};
 for(const p of PL){if(p.kind==='place'&&isFinite(p.x)&&isFinite(p.y)){const k=(LV[p.lvl]||LV.local).k,nm=p.name||'',cat=p.cat,sub=p.sub;let g;
   if(/^(ชุมชน|หมู่บ้าน|บ้าน|คอนโด|แฟลต)/.test(nm))g='res';else if(cat==='nature'||(cat==='entertainment'&&(sub==='park'||sub==='zoo')))g='rec';
   else if(['government','education','health','worship','culture'].includes(cat))g='inst';else if(['food','shopping','finance','automotive','lodging','entertainment'].includes(cat))g='com';else g='res';
   const w=g==='res'&&cat==='other'?k*.6:k;add(G[g],p.x,p.y,w);add(gD,p.x,p.y,w)}
  else if(p.kind==='road'&&p.pts&&p.pts.length>1){const k=(RT[p.rt]||RT.local).k*.22;for(let i=0;i<p.pts.length-1;i++){const a=p.pts[i],b=p.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/GS));for(let j=0;j<=n;j++)add(gD,a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,k/ Math.max(1,n/4))}}}
 [gD,gR,gC,gI,gE].forEach(a=>{blur(a,NX,NY,6);blur(a,NX,NY,6)});
 const vals=[];for(let c=0;c<N;c+=3)if(LM[c]&&gD[c]>1e-4)vals.push(gD[c]);const p95=pct(vals,.95);
 /* โซน */
 const zone=new Uint8Array(N),thr=p95*.045;
 for(let c=0;c<N;c++){if(!LM[c]){zone[c]=ZI.sea;continue}if(water[c]){zone[c]=ZI.water;continue}
  const T=gR[c]+gC[c]+gI[c]+gE[c],s=surf[c];
  if((mt[c]||s===6||s===5)&&T<p95*.35){zone[c]=s===5?ZI.snow:ZI.mtn;continue}
  if(T<thr){zone[c]=(s===2||s===3)?ZI.beach:ZI.agri;continue}
  let b='res',bv=gR[c];if(gC[c]>bv){b='com';bv=gC[c]}if(gI[c]>bv){b='inst';bv=gI[c]}if(gE[c]>bv){b='rec';bv=gE[c]}zone[c]=ZI[b]}
 /* การไหลของน้ำ */
 const es=Float32Array.from(elev);blur(es,NX,NY,1);const slp=new Float32Array(N),vn=new Float32Array(N),ux=new Float32Array(N),uy=new Float32Array(N),raw=new Float32Array(N),vv=[];
 for(let y=1;y<NY-1;y++)for(let x=1;x<NX-1;x++){const c=y*NX+x;if(!LM[c])continue;const gx=(es[c+1]-es[c-1])/2,gy=(es[c+NX]-es[c-NX])/2,sl=Math.hypot(gx,gy);
  const m=surf[c]===5?.3:(mt[c]||surf[c]===6)?1.6:(surf[c]===2||surf[c]===3)?.7:1;slp[c]=sl;raw[c]=sl*m;if(sl>1e-6){ux[c]=-gx/sl;uy[c]=-gy/sl}if(!water[c])vv.push(raw[c])}
 const pv=pct(vv,.95)||1e-3;for(let c=0;c<N;c++)vn[c]=Math.min(1.5,raw[c]/pv);
 /* เสี่ยงน้ำท่วม: ใกล้แม่น้ำ/คลอง/อ่างเก็บน้ำ/ทะเล = ระบายน้ำได้ → ปลอดภัย · พื้นโล่งราบต่ำที่อยู่ห่างจากแหล่งน้ำมาก = น้ำขัง/ระบายไม่ทัน → เสี่ยง */
 const sv=[];for(let c=0;c<N;c+=2)if(LM[c]&&!water[c])sv.push(slp[c]);const sp95=pct(sv,.95)||1e-3;
 const ev=[];for(let c=0;c<N;c+=3)if(LM[c]&&!water[c])ev.push(elev[c]);ev.sort((a,b)=>a-b);const e10=ev[Math.floor(ev.length*.1)]||0,e60=ev[Math.floor(ev.length*.6)]||.3,span=Math.max(.05,e60-e10);
 const risk=new Float32Array(N);
 for(let c=0;c<N;c++){if(!LM[c]||water[c])continue;const far=1-Math.exp(-Math.min(wdist[c],1e5)/70),low=Math.max(0,Math.min(1,1-(elev[c]-e10)/span)),flat=Math.max(0,1-slp[c]/(sp95*.35));
  let r=(.55*far+.25*low+.2*flat)*(.2+.8*far);if(mt[c]||surf[c]===5||surf[c]===6)r*=.25;risk[c]=Math.max(0,Math.min(1,r))}
 return{NX,NY,GS,N,LM,elev,surf,water,mt,wdist,gD,p95,zone,risk,vn,ux,uy,gR,gC,gI,gE,sig:sigNow()}}
/* ---------- สร้างรูปพื้นผิว ---------- */
function paint(m){const f=F,{NX,NY,N}=f,id=new ImageData(NX,NY),d=id.data;
 for(let c=0;c<N;c++){let r,g,b,a;
  if(!f.LM[c]){[r,g,b]=hex('#2b6cb0');a=m==='zone'?150:120}
  else if(f.water[c]){[r,g,b]=hex('#5aa9e6');a=215}
  else if(m==='zone'){const z=f.zone[c],col=hex(ZN[z][2]);[r,g,b]=col;const k=ZN[z][0];
   if(k==='res'||k==='com'||k==='inst'||k==='rec'){const dn=Math.min(1.2,f.gD[c]/f.p95);const t=.55+.4*Math.min(1,dn);a=Math.round(255*t);if(k==='res'){const q=ramp([hex('#ffe36e'),hex('#ffb347'),hex('#b86a2b')],Math.min(1,dn));[r,g,b]=q}}
   else a=k==='agri'?120:k==='beach'?170:200}
  else if(m==='dens'){const dn=Math.min(1.4,f.gD[c]/f.p95);[r,g,b]=ramp(DRAMP,Math.min(1,dn/1.0));a=dn<.04?70:215}
  else if(m==='flood'){[r,g,b]=ramp(FRAMP,f.risk[c]);a=215}
  else{const v=f.vn[c];[r,g,b]=ramp(WRAMP,Math.min(1,v));if(f.surf[c]===5){[r,g,b]=hex('#e4f0fb')}a=215}
  const i=c*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a}
 const c1=document.createElement('canvas');c1.width=NX;c1.height=NY;c1.getContext('2d').putImageData(id,0,0);
 const c2=document.createElement('canvas');c2.width=NX*2;c2.height=NY*2;const g2=c2.getContext('2d');g2.imageSmoothingEnabled=true;g2.imageSmoothingQuality='high';g2.drawImage(c1,0,0,c2.width,c2.height);
 return c2.toDataURL('image/png')}
/* ---------- แสดงบนแผนที่ 2D ---------- */
window.upHtml=function(s){
 if(!mode||!F||!IMG[mode])return'';
 if(F.sig!==sigNow()&&!busy){clearTimeout(rT);rT=setTimeout(()=>{if(mode)recompute(true)},700)}
 let h=`<image id="upimg" href="${IMG[mode]}" x="0" y="0" width="${F.NX*F.GS}" height="${F.NY*F.GS}" preserveAspectRatio="none" opacity=".9"/>`;
 return h};
window.upArrows=function(s){
 if(mode!=='flow'||!F)return'';const f=F,r=R0(),vh=vb.w*r.height/r.width,sp=Math.max(f.GS*5,40/s),x1=Math.min(vb.x+vb.w,f.NX*f.GS),y1=Math.min(vb.y+vh,f.NY*f.GS),P=['','','','',''];let n=0;
 for(let y=Math.max(0,Math.floor(vb.y/sp)*sp)+sp/2;y<y1&&n<900;y+=sp)for(let x=Math.max(0,Math.floor(vb.x/sp)*sp)+sp/2;x<x1&&n<900;x+=sp){
  const cx=(x/f.GS)|0,cy=(y/f.GS)|0,c=cy*f.NX+cx;if(cx<0||cy<0||cx>=f.NX||cy>=f.NY||!f.LM[c]||f.water[c])continue;const v=f.vn[c];if(v<.04||(f.ux[c]===0&&f.uy[c]===0))continue;
  const k=cls(FLW,v),L=(7+15*Math.min(1,v))/s,dx=f.ux[c],dy=f.uy[c],ex=x+dx*L,ey=y+dy*L,hx=-dx*4.2/s,hy=-dy*4.2/s,px=-dy*2.6/s,py=dx*2.6/s;
  P[k]+=`M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}M${(ex+hx+px).toFixed(1)} ${(ey+hy+py).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${(ex+hx-px).toFixed(1)} ${(ey+hy-py).toFixed(1)}`;n++}
 let o='';P.forEach((d,i)=>{if(d)o+=`<path d="${d}" stroke="${i<=1?'#12507a':i===2?'#0b5d52':i===3?'#9a5b00':'#8f1020'}" stroke-width="${1.7/s}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`});
 return`<g id="upar" pointer-events="none" opacity=".9">${o}</g>`};
/* ---------- สั่งงาน ---------- */
function recompute(quiet){if(busy)return;busy=1;const run=()=>{try{F=build();IMG={};if(mode)IMG[mode]=paint(mode)}catch(e){console.error(e);toast('คำนวณผังเมืองไม่สำเร็จ')}busy=0;drawPl();legend()};quiet?run():(toast('กำลังคำนวณผังเมือง…'),setTimeout(run,30))}
function setMode(m){
 if(!m){mode='';try{localStorage.setItem('up_mode','')}catch(_){}drawPl();legend();return}
 const A=tp();if(!A){toast('ยังไม่พร้อม');return}
 const go=()=>{mode=m;try{localStorage.setItem('up_mode',m)}catch(_){}
  if(!F||F.sig!==sigNow())recompute();else{if(!IMG[m])IMG[m]=paint(m);drawPl();legend()}};
 if(A.ready())go();else A.ensure(go,'กำลังเตรียมข้อมูลผังเมือง…')}
function legend(){const p=$q('#upp');if(!p)return;p.querySelectorAll('[data-um]').forEach(b=>b.classList.toggle('a',b.dataset.um===mode));
 const L=$q('#upl'),sw=(c,t)=>`<div class="upr"><i style="background:${c}"></i><span>${t}</span></div>`;let h='';
 if(mode==='zone')h=ZN.map(z=>sw(z[2],z[1])).join('');
 else if(mode==='dens')h=DEN.map(z=>sw(z[2],z[0])).join('');
 else if(mode==='flood')h=FLD.map(z=>sw(z[2],z[0])).join('')+sw('#5aa9e6','แหล่งน้ำ')+sw('#2b6cb0','ทะเล');
 else if(mode==='flow')h=FLW.map(z=>sw(z[2],z[0])).join('')+sw('#e4f0fb','หิมะ (ไหลช้า)')+sw('#5aa9e6','แหล่งน้ำ');
 L.innerHTML=h;relayout()}
function relayout(){try{geo();setSt(typeof st==='number'?st:0,1)}catch(_){}}
window.upLegendHtml=()=>{if(!mode)return'';const L=$q('#upl');return`<div style="margin-top:12px"><b>${NAME[mode]}</b>${L?L.innerHTML.replace(/<i style="background:([^"]+)"><\/i>/g,'<span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:$1;margin-right:6px;vertical-align:middle"></span>').replace(/<div class="upr">/g,'<div style="margin:3px 0;font-size:13px">'):''}</div>`};
window.upIsOn=()=>!!mode;
window.upToggle=()=>{const p=$q('#upp');if(!p)return;if(!p.hidden&&mode){close();return}p.hidden=false;relayout();setMode(mode||'zone')};
function close(){const p=$q('#upp');if(p)p.hidden=true;$q('#upi').hidden=true;setMode('');relayout()}
/* ---------- แผงควบคุม + การ์ดข้อมูลแต่ละจุด ---------- */
const panel=document.createElement('div');panel.id='upp';panel.hidden=true;
panel.innerHTML='<div id="upl" class="upl"></div><div class="upb"><button data-um="zone" title="โซนการใช้ที่ดิน"><span class="ic">🗺️</span><span class="tx">โซนการใช้ที่ดิน</span></button><button data-um="dens" title="ความหนาแน่น"><span class="ic">👥</span><span class="tx">ความหนาแน่น</span></button><button data-um="flood" title="เสี่ยงน้ำท่วม"><span class="ic">🌊</span><span class="tx">เสี่ยงน้ำท่วม</span></button><button data-um="flow" title="การไหลของน้ำ"><span class="ic">💧</span><span class="tx">การไหลของน้ำ</span></button><button id="upx" title="ปิด">✕</button></div>';
(document.getElementById('hd')||document.body).appendChild(panel);

const card=document.createElement('div');card.id='upi';card.hidden=true;document.body.appendChild(card);
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='upx')close();else if(b.dataset.um)setMode(b.dataset.um)});
card.addEventListener('click',e=>{if(e.target.closest('button'))card.hidden=true});
function info(w){if(!F)return;const f=F,cx=(w[0]/f.GS)|0,cy=(w[1]/f.GS)|0;if(cx<0||cy<0||cx>=f.NX||cy>=f.NY)return;const c=cy*f.NX+cx;let h;
 if(!f.LM[c]){h=`<b>ทะเล</b><small>พื้นที่ว่างนอกแผ่นดิน</small>`}
 else{const z=ZN[f.zone[c]],dn=Math.min(1.5,f.gD[c]/f.p95),dc=DEN[cls(DEN,dn)],rk=FLD[cls(FLD,f.risk[c])],v=f.vn[c],fc=FLW[cls(FLW,v)],ang=Math.atan2(f.uy[c],f.ux[c]),dir=(f.ux[c]||f.uy[c])?DIRS[((Math.round(ang/(Math.PI/4))%8)+8)%8]:'—';
  const dist=f.water[c]?'อยู่ในแหล่งน้ำ':f.wdist[c]>=1e8?'ไม่มีแหล่งน้ำใกล้':'ห่างแหล่งน้ำ ~ '+Math.round(f.wdist[c])+' หน่วย';
  const snow=f.surf[c]===5?' · พื้นที่หิมะ (ไหลช้า)':(f.mt[c]||f.surf[c]===6)?' · ภูเขา/หินชัน (ไหลเร็ว)':'';
  const dot=c=>`<i class="upd" style="background:${c}"></i>`;
  h=`<b>${dot(z[2])}${z[1]}</b><div class="upg"><span>ความหนาแน่น</span><em>${dot(dc[2])}${dc[0]}</em><span>เสี่ยงน้ำท่วม</span><em>${f.water[c]?'—':dot(rk[2])+rk[0]}</em><span>แหล่งน้ำ/ที่ระบายน้ำ</span><em>${dist}</em><span>การไหลของน้ำ</span><em>${f.water[c]?'ตามร่องน้ำ':dot(fc[2])+fc[0]+(v>.05?' → '+dir:'')}${snow}</em><span>ความสูงสัมพัทธ์</span><em>${Math.round(f.elev[c]*100)}%</em></div>`}
 card.innerHTML=h+'<button aria-label="ปิด">✕</button>';card.hidden=false}
let tap=null;
svg.addEventListener('pointerdown',e=>{tap={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}},true);
svg.addEventListener('pointerup',e=>{if(!mode||!tap||tap.id!==e.pointerId)return;const t=tap;tap=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>7||performance.now()-t.t>450)return;if(e.target.closest&&(e.target.closest('[data-id]')||e.target.closest('.hd')))return;info(wpos(e.clientX,e.clientY))});
if(mode)setTimeout(()=>{const p=$q('#upp');p.hidden=false;const m=mode;mode='';setMode(m)},1500);
})();
