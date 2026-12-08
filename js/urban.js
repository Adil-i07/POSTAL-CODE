/* ================= Urban Plan · ผังเมืองปัจจุบัน =================
 * แถบควบคุมอยู่ในแผงล่างเดิม (#hd) · แสดงไอคอน และข้อความเฉพาะโหมดที่กด
 * โหมด: โซนการใช้ที่ดิน · ความหนาแน่น · เสี่ยงน้ำท่วม · การไหลของน้ำ
 * คำนวณจากข้อมูลบนแผนที่: สถานที่ (Map Places) + ถนน + แม่น้ำ/คลอง/พื้นที่น้ำ/ภูเขา + ความสูง/พื้นผิวภูมิประเทศ
 * พื้นที่ว่าง (นอกเขตแผ่นดิน) = ทะเล
 */
(function(){
const NAME={zone:'โซนการใช้ที่ดิน',dens:'ความหนาแน่น',flood:'เสี่ยงน้ำท่วม',flow:'การไหลของน้ำ'};
const RAINM=m=>m==='flood'||m==='flow';
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const ramp=(st,t)=>{t=Math.max(0,Math.min(1,t));const n=st.length-1,x=t*n,i=Math.min(n-1,Math.floor(x)),f=x-i,a=st[i],b=st[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]};
/* ----- สีโซน ----- */
const ZN=[['res','ที่อยู่อาศัย','#ffb347'],['com','พาณิชยกรรม','#ef5350'],['inst','สถาบัน/ราชการ','#4a90e2'],['rec','สวน/ธรรมชาติ','#5cc46a'],
 ['agri','พื้นที่ว่าง/เกษตร','#dcefc4'],['beach','ชายหาด','#f3e3b3'],['mtn','ภูเขา','#9a8c7a'],['snow','ภูเขาหิมะ','#f4f8ff'],['water','แหล่งน้ำ','#5aa9e6'],['sea','ทะเล','#2b6cb0']];
const ZI={};ZN.forEach((z,i)=>ZI[z[0]]=i);
const DEN=[['ว่างมาก',.08,'#f2f7e6'],['ต่ำ',.25,'#fee391'],['ปานกลาง',.5,'#fec44f'],['สูง',.8,'#fb6a4a'],['สูงมาก',9,'#a50f15']];
const DRAMP=['#f2f7e6','#fee391','#fec44f','#fb6a4a','#a50f15'].map(hex);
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
 return{NX,NY,GS,N,LM,elev,surf,water,mt,wdist,gD,p95,zone,gR,gC,gI,gE,sig:sigNow()}}
/* ---------- สร้างรูปพื้นผิว ---------- */
function paint(m){const f=F,{NX,NY,N}=f,id=new ImageData(NX,NY),d=id.data;
 for(let c=0;c<N;c++){let r,g,b,a;
  if(!f.LM[c]){[r,g,b]=hex('#2b6cb0');a=m==='zone'?150:120}
  else if(f.water[c]){[r,g,b]=hex('#5aa9e6');a=215}
  else if(m==='zone'){const z=f.zone[c],col=hex(ZN[z][2]);[r,g,b]=col;const k=ZN[z][0];
   if(k==='res'||k==='com'||k==='inst'||k==='rec'){const dn=Math.min(1.2,f.gD[c]/f.p95);const t=.55+.4*Math.min(1,dn);a=Math.round(255*t);if(k==='res'){const q=ramp([hex('#ffe36e'),hex('#ffb347'),hex('#b86a2b')],Math.min(1,dn));[r,g,b]=q}}
   else a=k==='agri'?120:k==='beach'?170:200}
  else if(m==='dens'){const dn=Math.min(1.4,f.gD[c]/f.p95);[r,g,b]=ramp(DRAMP,Math.min(1,dn/1.0));a=dn<.04?70:215}
  else{r=g=b=0;a=0}
  const i=c*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a}
 const c1=document.createElement('canvas');c1.width=NX;c1.height=NY;c1.getContext('2d').putImageData(id,0,0);
 const c2=document.createElement('canvas');c2.width=NX*2;c2.height=NY*2;const g2=c2.getContext('2d');g2.imageSmoothingEnabled=true;g2.imageSmoothingQuality='high';g2.drawImage(c1,0,0,c2.width,c2.height);
 return c2.toDataURL('image/png')}
/* ====================== โมเดลน้ำ (เหมือนระบบ /rainft) ======================
 * ระยะห่างจากทางน้ำ (คลอง/แม่น้ำ/อ่าว + ทะเลรอบนอก) × ปัจจัยภูเขา/อากาศหนาว → 4 ระดับ
 * ภูเขา ×0.6 (ระบายเร็ว) · หนาว 0..-5°C ×1.3 · -5..-30°C ×1.8 (ระบายช้า) · เกณฑ์ 5/15/40 กม. × ตัวคูณ
 */
const RW=1380,RH=750,GW=690,GH=375,BT=[5,15,40];
const LVN2=['ใกล้ทางน้ำ · ระบายเร็ว','ปานกลาง · เฝ้าระวัง','ไกลทางน้ำ · ระบายช้า','ไกลมาก · ระบายช้ามาก'];
const LVH2=['#75C94A','#ffe066','#ffa94d','#f0605d'];
const LVC2=[[117,201,74,150],[255,224,102,185],[255,150,60,200],[235,80,80,210]];
const FLWC=[['ไหลเร็ว (ภูเขา)','#0b5cad',[11,92,173,205],'#06306a',1.3],['ค่อนข้างเร็ว','#4aa3e8',[74,163,232,170],'#0d4f94',1.1],['ปกติ','#b9e3f6',[185,227,246,110],'#2a6f94',1],['ช้า (หนาว)','#c3b5ee',[195,181,238,190],'#5e4fa8',.8],['ช้ามาก (หนาวจัด)','#ece6ff',[236,230,255,215],'#7b6bbd',.6]];
const flowCls=pf=>pf<=.75?0:pf<.97?1:pf<1.05?2:pf<=1.35?3:4;
const COLD={12:[-30,-5],9:[-5,0],11:[-30,-5]},MPROV=[3,6,10,12],RAD={national:90,major:60,local:38,poi:24},MINF=.6;
const cf=i=>{const c=COLD[i];return c?(c[1]<=-5?1.8:1.3):1};
const WTN={canal:'คลอง',river:'แม่น้ำ',bay:'อ่าว/พื้นน้ำ'},FC={hi:'#c92a2a',mid:'#d9480f',lo:'#c79100',w:'#1c7ed6'};
let RS=1,RON={canal:1,river:1,bay:1},RTERR=1,RFL=1,R=null,RC=null;
const parse=s=>String(s).trim().split(/\s+/).map(t=>t.split(',').map(Number));
const pipP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
let KMR=0;const kmr=()=>{if(KMR)return KMR;let A=0;Object.keys(OUT).filter(k=>k!=='0').forEach(k=>OUT[k].forEach(p=>{const v=parse(p);let t=0;v.forEach((q,n)=>{const w=v[(n+1)%v.length];t+=q[0]*w[1]-w[0]*q[1]});A+=Math.abs(t)/2}));return KMR=Math.sqrt(25678/A)};
const km=v=>v<10?(Math.round(v*10)/10).toLocaleString('th'):Math.round(v).toLocaleString('th');
function rainWater(){const L=[];PL.forEach(p=>{if(p.kind==='nature'&&(p.nt==='river'||p.nt==='canal'||p.nt==='bay')&&p.pts&&p.pts.length>=2){const P=p.pts.map(q=>[+q[0],+q[1]]).filter(q=>isFinite(q[0]+q[1]));if(P.length>=2)L.push({n:p.name||'',t:p.nt,p:P})}});
 if(!L.length&&typeof WBK!=='undefined')return WBK.map(w=>({n:w.n,t:w.t,p:w.p}));return L}
function rainMtn(){const L=[];PL.forEach(p=>{if(p.kind==='nature'&&p.nt==='mountain'){let x=+p.x,y=+p.y;if(!isFinite(x+y)&&p.pts&&p.pts.length){x=p.pts.reduce((a,q)=>a+q[0],0)/p.pts.length;y=p.pts.reduce((a,q)=>a+q[1],0)/p.pts.length}if(isFinite(x+y))L.push({n:p.name||'',x,y,r:RAD[p.lvl]||RAD.major})}});return L}
function provGrid(){const polys=[];for(let i=0;i<14;i++)(OUT[i]||[]).forEach(s=>{const P=parse(s);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;P.forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});polys.push({i,P,x0,y0,x1,y1})});
 const g=new Int8Array(GW*GH).fill(-1);for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*2+1,y=gy*2+1;for(const p of polys){if(x<p.x0||x>p.x1||y<p.y0||y>p.y1)continue;if(pipP(p.P,x,y)){g[gy*GW+gx]=p.i;break}}}return g}
function mtnGrid(prov,list){const F=new Float32Array(GW*GH).fill(1);
 if(list.length)list.forEach(m=>{const x0=Math.max(0,((m.x-m.r)/2)|0),x1=Math.min(GW-1,Math.ceil((m.x+m.r)/2)),y0=Math.max(0,((m.y-m.r)/2)|0),y1=Math.min(GH-1,Math.ceil((m.y+m.r)/2));
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const d=Math.hypot(gx*2+1-m.x,gy*2+1-m.y);if(d>=m.r)continue;const t=1-d/m.r,f=1-(1-MINF)*t*t*(3-2*t),k=gy*GW+gx;if(f<F[k])F[k]=f}});
 else for(let k=0;k<F.length;k++)if(prov[k]>=0&&MPROV.includes(prov[k]))F[k]=MINF;return F}
function edt(f,w,h){const n=Math.max(w,h),t=new Float64Array(n),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+2);
 const run=len=>{let k=0;v[0]=0;z[0]=-1e30;z[1]=1e30;for(let q=1;q<len;q++){let s=((t[q]+q*q)-(t[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((t[q]+q*q)-(t[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=1e30}
  k=0;for(let q=0;q<len;q++){while(z[k+1]<q)k++;const dx=q-v[k];d[q]=dx*dx+t[v[k]]}};
 for(let x=0;x<w;x++){for(let y=0;y<h;y++)t[y]=f[y*w+x];run(h);for(let y=0;y<h;y++)f[y*w+x]=d[y]}
 for(let y=0;y<h;y++){for(let x=0;x<w;x++)t[x]=f[y*w+x];run(w);for(let x=0;x<w;x++)f[y*w+x]=d[x]}}
const rsig=()=>PL.length+':'+lastChg+':'+(RON.canal?1:0)+(RON.river?1:0)+(RON.bay?1:0);
function buildRain(){const WATER=rainWater(),cv=document.createElement('canvas');cv.width=RW;cv.height=RH;const g=cv.getContext('2d',{willReadFrequently:true});
 g.fillStyle='#000';g.fillRect(0,0,RW,RH);g.fillStyle='#fff';
 for(let i=0;i<14;i++)(OUT[i]||[]).forEach(s=>{const P=parse(s);g.beginPath();P.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()});
 g.fillStyle='#000';g.strokeStyle='#000';g.lineWidth=1.4;g.lineJoin='round';g.lineCap='round';
 WATER.forEach(w=>{if(!RON[w.t])return;g.beginPath();w.p.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(w.t==='bay'&&w.p.length>2){g.closePath();g.fill()}g.stroke()});
 const a=g.getImageData(0,0,RW,RH).data,N=RW*RH,f=new Float64Array(N);for(let k=0;k<N;k++)f[k]=a[k*4]<128?0:1e12;edt(f,RW,RH);
 const D=new Float32Array(N);for(let k=0;k<N;k++)D[k]=Math.sqrt(f[k]);
 if(!RC)RC=provGrid();const ml=rainMtn(),mf=mtnGrid(RC,ml);
 return{D,WATER,prov:RC,mf,ml,sig:rsig(),img:{}}}
const dAt=(x,y)=>{const D=R.D;x=Math.min(RW-1.001,Math.max(0,x-.5));y=Math.min(RH-1.001,Math.max(0,y-.5));const x0=x|0,y0=y|0,fx=x-x0,fy=y-y0,i=y0*RW+x0;return(D[i]*(1-fx)+D[i+1]*fx)*(1-fy)+(D[i+RW]*(1-fx)+D[i+RW+1]*fx)*fy};
const cellOf=(x,y)=>Math.min(GH-1,Math.max(0,(y/2)|0))*GW+Math.min(GW-1,Math.max(0,(x/2)|0));
const pfAt=(x,y)=>{if(!R||!RTERR)return 1;const g=cellOf(x,y),p=R.prov[g];return R.mf[g]*(p>=0?cf(p):1)};
const lvlOf=(d,f)=>{const k=d*kmr()*(f||1);return k<=BT[0]*RS?0:k<=BT[1]*RS?1:k<=BT[2]*RS?2:3};
function paintRain(m){const id=new ImageData(RW,RH),d=id.data,{D,prov,mf}=R,K=kmr(),t0=BT[0]*RS,t1=BT[1]*RS,t2=BT[2]*RS;
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const g=(y>>1)*GW+(x>>1),p=prov[g];if(p<0)continue;const f=RTERR?mf[g]*cf(p):1,k=y*RW+x;let c;
  if(m==='flood'){const q=D[k]*K*f;c=LVC2[q<=t0?0:q<=t1?1:q<=t2?2:3]}else c=FLWC[flowCls(f)][2];
  const i=k*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=c[3]}
 const cv=document.createElement('canvas');cv.width=RW;cv.height=RH;cv.getContext('2d').putImageData(id,0,0);return cv.toDataURL('image/png')}
const rimg=m=>{const key=m+'|'+RS+'|'+RTERR;return R.img[key]||(R.img[key]=paintRain(m))};
function ensureRain(cb,quiet){if(R&&R.sig===rsig()){cb();return}if(busy)return;busy=1;const run=()=>{try{R=buildRain()}catch(e){console.error(e);toast('คำนวณไม่สำเร็จ')}busy=0;cb()};quiet?run():(toast('กำลังคำนวณพื้นที่เสี่ยง…'),setTimeout(run,30))}
function nearestW(x,y){const p=R.prov[cellOf(x,y)];if(p<0)return{d:0,w:{n:'ทะเล (นอกพื้นที่แผนที่)',t:'bay'},sea:1};let best=null;
 const segD=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let t=L?((px-a[0])*dx+(py-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)};
 R.WATER.forEach(w=>{if(!RON[w.t])return;let d=1e9;const P=w.p,cl=w.t==='bay'&&P.length>2;if(cl&&pipP(P,x,y))d=0;else{for(let i=0;i<P.length-1;i++)d=Math.min(d,segD(x,y,P[i],P[i+1]));if(cl)d=Math.min(d,segD(x,y,P[P.length-1],P[0]))}if(!best||d<best.d)best={d,w}});return best}
/* ---------- แสดงบนแผนที่ 2D ---------- */
window.upHtml=function(s){
 if(!mode)return'';
 if(RAINM(mode)){if(!R)return'';if(R.sig!==rsig()&&!busy){clearTimeout(rT);rT=setTimeout(()=>{if(RAINM(mode))ensureRain(()=>drawPl(),true)},700)}
  return`<image id="upimg" href="${rimg(mode)}" x="0" y="0" width="${RW}" height="${RH}" preserveAspectRatio="none"/>`}
 if(!F||!IMG[mode])return'';
 if(F.sig!==sigNow()&&!busy){clearTimeout(rT);rT=setTimeout(()=>{if(mode&&!RAINM(mode))recompute(true)},700)}
 return`<image id="upimg" href="${IMG[mode]}" x="0" y="0" width="${F.NX*F.GS}" height="${F.NY*F.GS}" preserveAspectRatio="none" opacity=".9"/>`};
const fpList=()=>{try{return window.WL?WL.floodList():[]}catch(_){return[]}};
window.upArrows=function(s){
 if(!RAINM(mode)||!R)return'';let o='';
 if(mode==='flow'){const r=R0(),vh=vb.w*r.height/r.width,sp=Math.max(24,44/s),x1=Math.min(vb.x+vb.w,RW),y1=Math.min(vb.y+vh,RH),P=['','','','',''];let n=0;
  for(let y=Math.max(0,Math.floor(vb.y/sp)*sp)+sp/2;y<y1&&n<900;y+=sp)for(let x=Math.max(0,Math.floor(vb.x/sp)*sp)+sp/2;x<x1&&n<900;x+=sp){
   const g=cellOf(x,y);if(R.prov[g]<0)continue;const d=dAt(x,y);if(d<2.5)continue;const gx=dAt(x+3,y)-dAt(x-3,y),gy=dAt(x,y+3)-dAt(x,y-3),mg=Math.hypot(gx,gy);if(mg<1)continue;
   const k=flowCls(pfAt(x,y)),L=(9+9*FLWC[k][4])/s,dx=-gx/mg,dy=-gy/mg,ex=x+dx*L,ey=y+dy*L,hx=-dx*4.2/s,hy=-dy*4.2/s,px=-dy*2.6/s,py=dx*2.6/s;
   P[k]+=`M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}M${(ex+hx+px).toFixed(1)} ${(ey+hy+py).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${(ex+hx-px).toFixed(1)} ${(ey+hy-py).toFixed(1)}`;n++}
  P.forEach((d,i)=>{if(d)o+=`<path d="${d}" stroke="${FLWC[i][3]}" stroke-width="${1.7/s}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`});o=`<g pointer-events="none" opacity=".92">${o}</g>`}
 if(RFL){const k=1/s;fpList().forEach(f=>{if(!isFinite(f.px))return;const c=FC[f.cls]||FC.w;
  o+=`<g data-fp="${WL.esc(f.id)}" transform="translate(${f.px} ${f.py}) scale(${k})" style="cursor:pointer">${f.cls==='hi'?`<circle r="12" fill="none" stroke="${FC.hi}" stroke-width="2"><animate attributeName="r" values="11;26;11" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1.8s" repeatCount="indefinite"/></circle>`:''}<circle r="12" fill="${c}" stroke="#fff" stroke-width="2"/><text y="4" text-anchor="middle" style="fill:#fff;stroke:none;font-size:10px;font-weight:700;pointer-events:none">${f.depth}</text>${f.rep?'<circle cx="9" cy="-9" r="3.5" fill="#fff" stroke="#1d3412" stroke-width="1"/>':''}</g>`})}
 return`<g id="upar">${o}</g>`};
/* ---------- สั่งงาน ---------- */
function recompute(quiet){if(busy)return;busy=1;const run=()=>{try{F=build();IMG={};if(mode&&!RAINM(mode))IMG[mode]=paint(mode)}catch(e){console.error(e);toast('คำนวณผังเมืองไม่สำเร็จ')}busy=0;drawPl();legend()};quiet?run():(toast('กำลังคำนวณผังเมือง…'),setTimeout(run,30))}
let fpT=0;const loadFp=()=>{if(!window.WL||!RAINM(mode))return;WL.fetchLive().then(()=>{if(RAINM(mode)){drawPl();legend()}})};
function setMode(m){
 if(!m){mode='';try{localStorage.setItem('up_mode','')}catch(_){}clearInterval(fpT);drawPl();legend();return}
 if(RAINM(m)){mode=m;try{localStorage.setItem('up_mode',m)}catch(_){}ensureRain(()=>{drawPl();legend()});loadFp();clearInterval(fpT);fpT=setInterval(()=>{if(!document.hidden)loadFp()},60000);return}
 clearInterval(fpT);const A=tp();if(!A){toast('ยังไม่พร้อม');return}
 const go=()=>{mode=m;try{localStorage.setItem('up_mode',m)}catch(_){}if(!F||F.sig!==sigNow())recompute();else{if(!IMG[m])IMG[m]=paint(m);drawPl();legend()}};
 if(A.ready())go();else A.ensure(go,'กำลังเตรียมข้อมูลผังเมือง…')}
const chip=(k,t,on)=>`<button class="upc" type="button" data-uc="${k}" aria-pressed="${!!on}">${t}</button>`;
function legend(){const p=$q('#upp');if(!p)return;p.querySelectorAll('[data-um]').forEach(b=>b.classList.toggle('a',b.dataset.um===mode));
 const L=$q('#upl'),sw=(c,t)=>`<div class="upr"><i style="background:${c}"></i><span>${t}</span></div>`;let h='';
 if(mode==='zone')h=ZN.map(z=>sw(z[2],z[1])).join('');
 else if(mode==='dens')h=DEN.map(z=>sw(z[2],z[0])).join('');
 else if(RAINM(mode)){const n=fpList().length;
  h=['canal','river','bay'].map(k=>chip(k,WTN[k],RON[k])).join('')+chip('terr','⛰️ ภูเขา/หนาว',RTERR)+chip('fl','💧 น้ำท่วมขัง '+n+' จุด',RFL)+(mode==='flood'?LVN2.map((t,i)=>sw(LVH2[i],t)).join(''):FLWC.map(z=>sw(z[1],z[0])).join(''))}
 L.innerHTML=h;const ss=$q('#ups'),w=$q('#upw');if(ss)ss.hidden=mode!=='flood';if(w)w.hidden=!RAINM(mode);relayout()}
function relayout(){try{geo();setSt(typeof st==='number'?st:0,1)}catch(_){}}
window.upLegendHtml=()=>{if(!mode)return'';const L=$q('#upl');if(!L)return'';let h='';L.querySelectorAll('.upr').forEach(r=>{const c=r.querySelector('i').style.background,t=r.querySelector('span').textContent;h+=`<div style="margin:3px 0;font-size:13px"><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${c};margin-right:6px;vertical-align:middle"></span>${t}</div>`});return`<div style="margin-top:12px"><b>${NAME[mode]}</b>${h}</div>`};
window.upIsOn=()=>!!mode;
window.upToggle=()=>{const p=$q('#upp');if(!p)return;if(!p.hidden&&mode){close();return}p.hidden=false;relayout();setMode(mode||'zone')};
function close(){const p=$q('#upp');if(p)p.hidden=true;$q('#upi').hidden=true;setMode('');relayout()}
/* ---------- แถบควบคุมในแผงล่างเดิม + การ์ดข้อมูลแต่ละจุด ---------- */
const panel=document.createElement('div');panel.id='upp';panel.hidden=true;
panel.innerHTML='<div id="upl" class="upl"></div><div id="ups" class="ups" hidden><label>เกณฑ์ระยะ <b id="upsv">×1.0</b><input id="upsl" type="range" min="50" max="200" step="10" value="100"></label><small>เลื่อนซ้าย = เข้มงวดขึ้น (ถือว่าไกลเร็วขึ้น)</small></div><div class="upb"><button data-um="zone" title="โซนการใช้ที่ดิน"><span class="ic">🗺️</span><span class="tx">โซนการใช้ที่ดิน</span></button><button data-um="dens" title="ความหนาแน่น"><span class="ic">👥</span><span class="tx">ความหนาแน่น</span></button><button data-um="flood" title="เสี่ยงน้ำท่วม"><span class="ic">🌊</span><span class="tx">เสี่ยงน้ำท่วม</span></button><button data-um="flow" title="การไหลของน้ำ"><span class="ic">💧</span><span class="tx">การไหลของน้ำ</span></button><a id="upw" class="upw" href="rainft/" title="ระบบน้ำทั้งหมด (rainft)" hidden>🌧️</a><button id="upx" title="ปิด">✕</button></div>';
(document.getElementById('hd')||document.body).appendChild(panel);
const card=document.createElement('div');card.id='upi';card.hidden=true;document.body.appendChild(card);
panel.addEventListener('click',e=>{
 const u=e.target.closest('[data-uc]');if(u){const k=u.dataset.uc;
  if(k==='canal'||k==='river'||k==='bay'){RON[k]=RON[k]?0:1;if(!RON.canal&&!RON.river&&!RON.bay)RON[k]=1;R=null;ensureRain(()=>{drawPl();legend()})}
  else if(k==='terr'){RTERR=RTERR?0:1;drawPl();legend()}else if(k==='fl'){RFL=RFL?0:1;drawPl();legend()}return}
 if(e.target.closest('#upw')){const a=$q('#upw'),r=R0();a.href=WL.rainUrl({x:vb.x+vb.w/2,y:vb.y+vb.w*r.height/r.width/2,w:vb.w});return}
 const b=e.target.closest('button');if(!b)return;if(b.id==='upx')close();else if(b.dataset.um)setMode(b.dataset.um)});
let slT=0;panel.addEventListener('input',e=>{if(e.target.id!=='upsl')return;RS=e.target.value/100;$q('#upsv').textContent='×'+RS.toFixed(1);clearTimeout(slT);slT=setTimeout(()=>{if(mode==='flood'&&R)drawPl()},60)});
card.addEventListener('click',e=>{if(e.target.closest('button[data-x]'))card.hidden=true});
const showCard=h=>{card.innerHTML=h+'<button data-x="1" aria-label="ปิด">✕</button>';card.hidden=false};
function openFlood(id){const f=fpList().find(a=>a.id===id);if(!f)return;showCard(WL.card(f))}
function rainInfo(w){if(!R)return;const x=w[0],y=w[1];if(x<0||y<0||x>=RW||y>=RH)return;const g=cellOf(x,y),p=R.prov[g],wa=window.whereAt?whereAt(x,y):null,rep=Math.round(x)+','+Math.round(y);
 const act=`<div class="wl-act"><button class="wl-bt p" type="button" data-wl-at="${rep}">📝 รายงานน้ำที่จุดนี้</button><a href="${WL.rainUrl({x,y,w:120,pin:[x,y]})}">💧 ระบบน้ำ</a></div>`;
 if(p<0){showCard('<b>ทะเล</b><small>พื้นที่ว่างนอกแผ่นดิน · แหล่งน้ำรอบนอก</small>');return}
 const n=nearestW(x,y),d=n?n.d:null,pf=pfAt(x,y),where=wa?(wa[1]==null?DATA[wa[0]].provName:DATA[wa[0]].entries[wa[1]].name+' · '+DATA[wa[0]].provName):'';
 const pfTxt=pf<1?'ใกล้ภูเขา · ระบายเร็วขึ้น':pf>1?'อากาศหนาว · ระบายช้าลง':'ปกติ',dot=c=>`<i class="upd" style="background:${c}"></i>`;
 if(mode==='flood'){const l=d==null?-1:lvlOf(d,pf);
  showCard(`<b>${l<0?'ไม่มีทางน้ำที่เปิดใช้งาน':dot(LVH2[l])+LVN2[l]}</b><div class="upg"><span>พื้นที่</span><em>${where}</em><span>ใกล้ทางน้ำ</span><em>${n?(n.w.n||WTN[n.w.t]||'ทางน้ำ')+' · ห่าง ~'+km(d*kmr())+' กม.':'—'}</em><span>ภูเขา/อากาศ</span><em>${pfTxt}${pf!==1?' (×'+pf.toFixed(2)+')':''}</em></div>${act}`)}
 else{const k=flowCls(pf),gx=dAt(x+3,y)-dAt(x-3,y),gy=dAt(x,y+3)-dAt(x,y-3),mg=Math.hypot(gx,gy),dirs=['ตะวันออก','ตะวันออกเฉียงใต้','ใต้','ตะวันตกเฉียงใต้','ตะวันตก','ตะวันตกเฉียงเหนือ','เหนือ','ตะวันออกเฉียงเหนือ'],dn=mg<1?'—':dirs[((Math.round(Math.atan2(-gy,-gx)/(Math.PI/4))%8)+8)%8];
  showCard(`<b>${dot(FLWC[k][1])}${FLWC[k][0]}</b><div class="upg"><span>พื้นที่</span><em>${where}</em><span>น้ำไหลไปทาง</span><em>${dn}${n&&mg>=1?' สู่ '+(n.w.n||WTN[n.w.t]||'ทางน้ำ'):''}</em><span>ห่างทางน้ำ</span><em>~${km((d||0)*kmr())} กม.</em><span>ภูเขา/อากาศ</span><em>${pfTxt}${pf!==1?' (×'+pf.toFixed(2)+')':''}</em></div>${act}`)}}
function info(w){if(RAINM(mode))return rainInfo(w);if(!F)return;const f=F,cx=(w[0]/f.GS)|0,cy=(w[1]/f.GS)|0;if(cx<0||cy<0||cx>=f.NX||cy>=f.NY)return;const c=cy*f.NX+cx;let h;
 if(!f.LM[c]){h='<b>ทะเล</b><small>พื้นที่ว่างนอกแผ่นดิน</small>'}
 else{const z=ZN[f.zone[c]],dn=Math.min(1.5,f.gD[c]/f.p95),dc=DEN[cls(DEN,dn)],dot=c=>`<i class="upd" style="background:${c}"></i>`;
  h=`<b>${dot(z[2])}${z[1]}</b><div class="upg"><span>ความหนาแน่น</span><em>${dot(dc[2])}${dc[0]}</em><span>ความสูงสัมพัทธ์</span><em>${Math.round(f.elev[c]*100)}%</em></div>`}
 showCard(h)}
let tap=null;
svg.addEventListener('pointerdown',e=>{tap={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}},true);
svg.addEventListener('pointerup',e=>{if(!mode||!tap||tap.id!==e.pointerId)return;const t=tap;tap=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>7||performance.now()-t.t>450)return;if(e.target.closest&&(e.target.closest('[data-id]')||e.target.closest('[data-fp]')||e.target.closest('.hd')))return;info(wpos(e.clientX,e.clientY))});
/* แตะจุดน้ำท่วมขัง → การ์ด + ปุ่มรายงาน (ไม่ให้แผนที่เลือกเขตซ้อน) */
svg.addEventListener('click',e=>{if(!RAINM(mode))return;const m=e.target.closest&&e.target.closest('[data-fp]');if(!m)return;let dg=false;try{dg=drag}catch(_){}if(dg)return;e.stopImmediatePropagation();e.preventDefault();openFlood(m.getAttribute('data-fp'))},true);
document.addEventListener('wl:update',()=>{if(RAINM(mode)){drawPl();legend()}});
/* เปิดจากลิงก์ (เช่นมาจาก /rainft): ...&up=flood */
try{const q=(location.hash.match(/[#&]up=(zone|dens|flood|flow)/)||[])[1];if(q){mode=q}}catch(_){}
if(mode)setTimeout(()=>{const p=$q('#upp');p.hidden=false;const m=mode;mode='';setMode(m)},1500);
})();
