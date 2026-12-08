/* ================= WL · ระบบน้ำที่ใช้ร่วมกันระหว่างแผนที่หลัก (/) และ /rainft =================
 * - อ่านจุดน้ำท่วมขังจาก API เดียวกัน (สำนักการระบายน้ำ) · ตำแหน่งจุดเดียวกันทั้งสองหน้า (WL.pos)
 * - รายงานระดับน้ำ ขัง / ท่วม / อื่นๆ : ส่ง POST {action:'report'} ไป API · ถ้าส่งไม่ได้เก็บไว้ในเครื่องแล้วลองส่งใหม่เอง
 *   และแสดงทันทีทั้งสองหน้า (localStorage ชุดเดียวกัน)
 * - ลิงก์สองทาง: WL.mainUrl() → แผนที่หลัก · WL.rainUrl() → /rainft
 * ต้องโหลดหลัง DATA/OUT/DS (core.js ของแผนที่หลัก หรือ data.js+geo.js ของ rainft)
 */
(function(){
const SRC=(document.currentScript&&document.currentScript.src)||'';
const ROOT=SRC?SRC.replace(/js\/waterlink\.js.*$/,''):'/';
const API_DEFAULT='https://script.google.com/macros/s/AKfycbwmJuCDEf5TBrfM5RlhYv6vZlU9uxsjIXwX_V6HhB0qFVxv3602V3rG8fWQEDwGIW80/exec';
const WL=window.WL={root:ROOT,mainUrl:(o)=>ROOT+hashMain(o),rainUrl:(o)=>ROOT+'rainft/'+qRain(o)};
const q=n=>Math.round(n*10)/10,esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
WL.esc=esc;
function hashMain(o){o=o||{};let h='#/map/';if(isFinite(o.w)&&isFinite(o.x)&&isFinite(o.y))h+='&v='+q(o.x)+','+q(o.y)+','+q(o.w);if(o.pin&&isFinite(o.pin[0]+o.pin[1]))h+='&p='+q(o.pin[0])+','+q(o.pin[1]);if(o.up)h+='&up='+o.up;return h}
function qRain(o){o=o||{};const s=[];if(isFinite(o.w)&&isFinite(o.x)&&isFinite(o.y)){s.push('x='+q(o.x-o.w/2),'y='+q(o.y-o.w*.27),'w='+q(o.w))}if(o.pin&&isFinite(o.pin[0]+o.pin[1]))s.push('p='+q(o.pin[0])+','+q(o.pin[1]));if(o.fp)s.push('fp='+encodeURIComponent(o.fp));return(s.length?'?'+s.join('&'):'')+(o.hash||'#/')}
/* ---------- API ---------- */
WL.api=()=>{let u='';try{u=(localStorage.getItem('API_URL')||'').trim()}catch(_){}return u||API_DEFAULT};
let OWN={ok:false,flood:[],updated:{}};
WL.live=()=>typeof LIVE!=='undefined'?LIVE:OWN;
WL.fetchLive=async()=>{if(typeof LIVE!=='undefined'&&typeof loadLive==='function')return loadLive();const u=WL.api();if(!u)return false;
 try{const r=await fetch(u+(u.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'}),j=await r.json();if(j&&j.ok){OWN=Object.assign(OWN,j);OWN.ok=true;return true}}catch(_){}return false};
/* ---------- จังหวัด/เขต/พิกัด ---------- */
const provByZip=z=>DATA.find(p=>p.areaCode===String(z).slice(0,3));
const distByZip=z=>{const p=provByZip(z);return p&&p.entries.find(e=>e.zip===z)};
const pipP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
const polyOf=s=>String(s).trim().split(/\s+/).map(t=>t.split(',').map(Number));
function cellPoly(c){return Array.isArray(c)?[[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]]:polyOf(c)}
WL.where=(x,y)=>{try{for(let i=0;i<DATA.length;i++){const O=OUT[i];if(!O||!O.some(s=>pipP(polyOf(s),x,y)))continue;const cells=DS[i]||[];let j=cells.findIndex(c=>pipP(cellPoly(c),x,y));if(j<0||!DATA[i].entries[j])j=-1;
   const e=j>=0?DATA[i].entries[j]:null;return{i,j,prov:DATA[i],dist:e,zip:e?e.zip:null}}}catch(_){}return null};
const cen=P=>{let x=0,y=0;P.forEach(p=>{x+=p[0];y+=p[1]});return[x/P.length,y/P.length]};
function distCenter(z){const p=provByZip(z);if(!p)return[690,375];const i=DATA.indexOf(p),j=p.entries.findIndex(e=>e.zip===z),c=(DS[i]||[])[j];
 if(c)return cen(cellPoly(c));const O=OUT[i];return O&&O[0]?cen(polyOf(O[0])):[690,375]}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
WL.id=f=>f.z+'|'+f.loc;
WL.pos=f=>{if(isFinite(f.x)&&isFinite(f.y)&&f.x!==''&&f.y!=='')return[+f.x,+f.y];const c=distCenter(f.z),h=hash(WL.id(f)),a=(h%360)*Math.PI/180,r=3+(h>>9)%7;return[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]};
/* ---------- ระดับน้ำ ---------- */
const lvl=d=>d>=50?['ท่วมสูง','hi']:d>=30?['ท่วมขัง','mid']:d>=15?['ท่วมขังเล็กน้อย','lo']:['เฝ้าระวัง','w'];
WL.lvl=lvl;WL.LC={hi:'#d92b2b',mid:'#e8590c',lo:'#e0a800',w:'#1c7ed6'};
const rainGone=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()>=13*60};
const DEMO=[["20327","ซอยกลางสลัม ใกล้ศูนย์อพยพ",62,1],["20327","ถนนใหญ่หน้าตลาดสลัม",45,1],["20329","แยกหลักเขต 49",40,1],["20328","สะพานข้ามคลองเจ๋ง",35,1],["20326","ถนนกะสี ขาเข้า",28,0],["20330","ถนนริมทะเลเปรี้ยว",22,0],["20331","ซอยกล้วยแตก 3",18,0],["20744","ถนนเลิกโง่ ช่วงตลาด",12,0],["10213","ถนนยูเรนัส ขาออก",15,0],["10216","ถนนวงรี หน้าตลาด",10,0],["20951","ถนนส้มปอด ใกล้ทางลอด",9,0],["20848","ซอยสมองแตก 2",8,0]];
function baseList(){const L=WL.live();
 if(typeof floodListBase==='function')return floodListBase();           /* rainft: ใช้ตัวเดิมของหน้านั้น */
 if(L.ok)return(L.flood||[]).filter(r=>provByZip(r.zip||'')&&distByZip(r.zip)).map(r=>{const d=Math.max(0,Math.round(+r.depth)||0),s=lvl(d);return{z:r.zip,loc:r.loc,depth:d,label:s[0],cls:s[1],trend:r.trend||'ทรงตัว',prov:provByZip(r.zip),dist:distByZip(r.zip),x:r.x,y:r.y}});
 const g=rainGone();return DEMO.map(a=>{const d=g?Math.round(a[2]*.6):a[2],s=lvl(d);return{z:a[0],loc:a[1],depth:d,label:s[0],cls:s[1],trend:g?'ระดับลดลง':a[3]?'ระดับขึ้น':'ทรงตัว',prov:provByZip(a[0]),dist:distByZip(a[0])}}).filter(f=>f.prov&&f.dist)}
/* ---------- รายงานของผู้ใช้ (เก็บในเครื่อง ใช้ร่วมกันทุกหน้า) ---------- */
const RK='wl_reports',TTL=6*3600e3;
const readR=()=>{try{return(JSON.parse(localStorage.getItem(RK)||'[]')||[]).filter(r=>r&&Date.now()-r.ts<TTL)}catch(_){return[]}};
const writeR=a=>{try{localStorage.setItem(RK,JSON.stringify(a.slice(-100)))}catch(_){}};
WL.reports=readR;
WL.floodList=()=>{const out=baseList().map(f=>({...f})),R=readR();
 R.forEach(r=>{const id=r.z+'|'+r.loc,f=out.find(a=>WL.id(a)===id),oth=r.kind==='อื่นๆ',d=Math.max(0,Math.round(+r.depth)||0),s=oth&&!d?['อื่นๆ','w']:lvl(d);
  const lab=oth?('อื่นๆ'+(r.note?' · '+r.note:'')):(r.kind+' · '+s[0]);
  if(f){f.trend=d>f.depth?'ระดับขึ้น':d<f.depth?'ระดับลดลง':'ทรงตัว';f.depth=d;f.label=lab;f.cls=s[1];f.rep=r;if(isFinite(r.x))f.x=r.x,f.y=r.y}
  else if(provByZip(r.z)&&distByZip(r.z))out.push({z:r.z,loc:r.loc,depth:d,label:lab,cls:s[1],trend:'รายงานใหม่',prov:provByZip(r.z),dist:distByZip(r.z),x:r.x,y:r.y,rep:r})});
 out.forEach(f=>{const p=WL.pos(f);f.id=WL.id(f);f.px=p[0];f.py=p[1]});return out};
async function postRep(r){const u=WL.api();if(!u)return{ok:false,error:'no-api'};
 try{const res=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'report',row:{rid:r.rid,ts:r.ts,zip:r.z,loc:r.loc,x:r.x,y:r.y,kind:r.kind,depth:r.depth,note:r.note}})}),j=await res.json();
  return j&&j.ok?{ok:true}:{ok:false,error:(j&&j.error)||'server'}}catch(_){return{ok:false,error:'network'}}}
function emit(){try{document.dispatchEvent(new CustomEvent('wl:update'))}catch(_){}}
WL.report=async o=>{const r={rid:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ts:Date.now(),z:o.z,loc:o.loc,x:o.x,y:o.y,kind:o.kind,depth:o.depth,note:o.note||'',sent:false};
 const a=readR();a.push(r);writeR(a);emit();const s=await postRep(r);
 if(s.ok){const b=readR(),k=b.find(x=>x.rid===r.rid);if(k){k.sent=true;writeR(b)}WL.fetchLive().then(emit)}
 emit();return{ok:s.ok,queued:!s.ok,error:s.error,rid:r.rid}};
async function flush(){const a=readR().filter(r=>!r.sent);for(const r of a){const s=await postRep(r);if(s.ok){const b=readR(),k=b.find(x=>x.rid===r.rid);if(k){k.sent=true;writeR(b)}}else if(s.error==='network')break}if(a.length)emit()}
setInterval(()=>{if(!document.hidden)flush()},60000);addEventListener('online',flush);setTimeout(flush,4000);
/* ---------- UI ---------- */
const css=document.createElement('style');css.textContent=`
.wl-ov{position:fixed;inset:0;z-index:100000;display:grid;place-items:end center;background:rgba(0,0,0,.42);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
@media(min-width:640px){.wl-ov{place-items:center}}
.wl-ov[hidden]{display:none}
.wl-c{width:min(100vw,440px);max-height:92vh;overflow:auto;background:var(--paper,var(--bg,#fff));color:var(--tx,var(--fg,#1d2b16));border:1px solid var(--bd,var(--ln,#ccd8c4));border-radius:22px 22px 0 0;box-shadow:0 12px 40px rgba(0,0,0,.3);padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));display:grid;gap:10px;font-family:inherit}
@media(min-width:640px){.wl-c{border-radius:22px}}
.wl-c b.t{font-size:17px}.wl-c small,.wl-c .m{color:var(--mut,#5b6b52);font-size:12.5px}
.wl-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.wl-seg button,.wl-chips button,.wl-st button,.wl-b button,.wl-bt{font:inherit;cursor:pointer;border:1px solid var(--bd,var(--ln,#ccd8c4));background:var(--row,var(--bg2,#eef5e8));color:inherit;border-radius:14px}
.wl-seg button{height:56px;display:grid;place-items:center;font-weight:700;font-size:13.5px;line-height:1.2;padding:4px}.wl-seg button i{font-style:normal;font-size:20px}
.wl-seg button[aria-pressed=true]{background:var(--ac,var(--dk,#2f8f3f));border-color:var(--ac,var(--dk,#2f8f3f));color:#fff}
.wl-dep{display:flex;gap:8px;align-items:center}.wl-dep input,.wl-c textarea{font:inherit;color:inherit;background:var(--row,var(--bg2,#eef5e8));border:1px solid var(--bd,var(--ln,#ccd8c4));border-radius:12px;padding:8px 10px;width:100%}
.wl-dep input{text-align:center;font-size:20px;font-weight:700}.wl-st button{width:44px;height:44px;font-size:20px;flex:0 0 44px}
.wl-chips{display:flex;gap:6px;flex-wrap:wrap}.wl-chips button{padding:5px 12px;font-size:13px}.wl-chips button[aria-pressed=true]{outline:2px solid var(--ac,var(--dk,#2f8f3f))}
.wl-lv{font-weight:700}
.wl-b{display:flex;gap:8px;margin-top:2px}.wl-b button{flex:1;height:46px;font-weight:700}.wl-b .p{background:var(--ac,var(--dk,#2f8f3f));border-color:var(--ac,var(--dk,#2f8f3f));color:#fff}.wl-b button:disabled{opacity:.55}
.wl-card{display:grid;gap:6px}.wl-card .h{display:flex;gap:8px;align-items:center}.wl-card .dot{flex:0 0 12px;height:12px;border-radius:50%}
.wl-card .g{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;font-size:12.5px}.wl-card .g span{color:var(--mut,#5b6b52)}.wl-card .g em{font-style:normal;font-weight:600}
.wl-act{display:flex;gap:6px;flex-wrap:wrap}.wl-act .wl-bt,.wl-act a{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px;font-weight:700;font-size:13px;text-decoration:none;color:inherit}
.wl-act .wl-bt.p{background:var(--ac,var(--dk,#2f8f3f));border-color:var(--ac,var(--dk,#2f8f3f));color:#fff}
.wl-act a{border:1px solid var(--bd,var(--ln,#ccd8c4));background:var(--row,var(--bg2,#eef5e8));border-radius:14px}
.wl-tag{display:inline-block;font-size:11.5px;padding:1px 8px;border-radius:999px;background:var(--row,var(--bg2,#eef5e8));border:1px solid var(--bd,var(--ln,#ccd8c4));margin-left:6px}
.wl-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100001;background:#1d2b16;color:#fff;border-radius:16px;padding:8px 16px;font-size:14px;max-width:90vw;text-align:center}`;
document.head.appendChild(css);
let tT;WL.toast=m=>{let t=document.getElementById('wl-toast');if(!t){t=document.createElement('div');t.id='wl-toast';t.className='wl-toast';document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,2600)};
WL.card=(f,o)=>{o=o||{};const c=WL.LC[f.cls]||WL.LC.w,rep=f.rep,ago=rep?Math.max(0,Math.round((Date.now()-rep.ts)/60000)):0;
 return`<div class="wl-card"><div class="h"><i class="dot" style="background:${c}"></i><b>${esc(f.loc)}</b></div>
 <div class="g"><span>เขต</span><em>${esc(f.dist?f.dist.zip+' '+f.dist.name:'')} · จ.${f.prov?f.prov.n:''} ${esc(f.prov?f.prov.provName:'')}</em><span>ระดับน้ำ</span><em style="color:${c}">${f.depth} ซม. · ${esc(f.label)}</em><span>แนวโน้ม</span><em>${esc(f.trend||'ทรงตัว')}</em>${rep?`<span>รายงาน</span><em>${esc(rep.kind)} · ${ago} นาทีที่แล้ว${rep.sent?'':'<span class="wl-tag">รอส่ง</span>'}</em>`:''}</div>
 <div class="wl-act"><button class="wl-bt p" type="button" data-wl-rep="${esc(f.id||WL.id(f))}">📝 รายงานระดับน้ำ</button>${o.links===false?'':`<a href="${WL.rainUrl({x:f.px,y:f.py,w:120,pin:[f.px,f.py],fp:f.id,hash:'#/'})}" data-wl-link="rain">💧 ระบบน้ำ</a><a href="${WL.mainUrl({x:f.px,y:f.py,w:120,pin:[f.px,f.py],up:'flood'})}" data-wl-link="main">🗺️ แผนที่หลัก</a>`}</div></div>`};
let ov=null;
WL.closeReport=()=>{if(ov){ov.remove();ov=null}};
WL.openReport=target=>{WL.closeReport();
 const f=typeof target==='string'?WL.floodList().find(a=>a.id===target):target;if(!f){WL.toast('ไม่พบจุดนี้');return}
 let kind=(f.depth||0)>=30?'ท่วม':'ขัง',depth=f.depth>0?f.depth:'',note='';
 ov=document.createElement('div');ov.className='wl-ov';
 const where=f.dist?`เขต ${f.dist.zip} ${f.dist.name} · จ.${f.prov.n} ${f.prov.provName}`:'';
 const render=()=>{const d=+depth||0,s=kind==='อื่นๆ'&&!d?['อื่นๆ','w']:lvl(d);
  ov.innerHTML=`<div class="wl-c" role="dialog" aria-label="รายงานระดับน้ำ"><b class="t">รายงานระดับน้ำ</b><div><b>${esc(f.loc)}</b><br><small>${esc(where)}</small></div>
  <div class="wl-seg"><button type="button" data-k="ขัง" aria-pressed="${kind==='ขัง'}"><span><i>💧</i><br>น้ำขัง</span></button><button type="button" data-k="ท่วม" aria-pressed="${kind==='ท่วม'}"><span><i>🌊</i><br>น้ำท่วม</span></button><button type="button" data-k="อื่นๆ" aria-pressed="${kind==='อื่นๆ'}"><span><i>📝</i><br>อื่นๆ</span></button></div>
  <div><small>ระดับน้ำ (ซม.)${kind==='อื่นๆ'?' · ไม่บังคับ':''}</small><div class="wl-dep wl-st"><button type="button" data-st="-5" aria-label="ลด">−</button><input id="wl-d" type="number" inputmode="numeric" min="0" max="300" step="1" value="${depth}" placeholder="0"><button type="button" data-st="5" aria-label="เพิ่ม">＋</button></div>
  <div class="wl-chips" style="margin-top:6px">${[5,10,15,20,30,40,50,70,100].map(n=>`<button type="button" data-n="${n}" aria-pressed="${d===n}">${n}</button>`).join('')}</div>
  <div class="m" style="margin-top:6px">ระดับ: <span class="wl-lv" style="color:${WL.LC[s[1]]}">${d||kind==='อื่นๆ'?esc(s[0]):'—'}</span></div></div>
  <div><small>${kind==='อื่นๆ'?'รายละเอียด (เช่น ท่อตัน ถนนลื่น ไฟฟ้าดับ)':'หมายเหตุ (ไม่บังคับ)'}</small><textarea id="wl-n" rows="2" maxlength="140" placeholder="${kind==='อื่นๆ'?'พิมพ์สิ่งที่พบ…':'เช่น รถเล็กผ่านไม่ได้'}">${esc(note)}</textarea></div>
  <div class="wl-b"><button type="button" data-x="1">ยกเลิก</button><button type="button" class="p" data-go="1" id="wl-go">ส่งรายงาน</button></div>
  <small>รายงานจะแสดงทันทีบนแผนที่หลักและระบบน้ำ และส่งไปยังสำนักการระบายน้ำ</small></div>`};
 render();document.body.appendChild(ov);
 ov.addEventListener('click',async e=>{if(e.target===ov){WL.closeReport();return}const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){note=ov.querySelector('#wl-n').value;kind=b.dataset.k;render()}
  else if(b.dataset.n){note=ov.querySelector('#wl-n').value;depth=+b.dataset.n;render()}
  else if(b.dataset.st){note=ov.querySelector('#wl-n').value;depth=Math.max(0,Math.min(300,(+ov.querySelector('#wl-d').value||0)+(+b.dataset.st)));render()}
  else if(b.dataset.x)WL.closeReport();
  else if(b.dataset.go){const d=Math.round(+ov.querySelector('#wl-d').value||0),n=ov.querySelector('#wl-n').value.trim();
   if(kind!=='อื่นๆ'&&!(d>0))return WL.toast('กรอกระดับน้ำ (ซม.)');if(d>300)return WL.toast('ระดับน้ำต้องไม่เกิน 300 ซม.');if(kind==='อื่นๆ'&&!n&&!d)return WL.toast('พิมพ์รายละเอียด');
   b.disabled=true;b.textContent='กำลังส่ง…';const p=WL.pos(f),r=await WL.report({z:f.z,loc:f.loc,x:f.x!==undefined&&isFinite(f.x)?f.x:p[0],y:f.y!==undefined&&isFinite(f.y)?f.y:p[1],kind,depth:d,note:n});
   WL.closeReport();WL.toast(r.ok?'ส่งรายงานแล้ว ขอบคุณครับ':'บันทึกในเครื่องแล้ว จะส่งให้อัตโนมัติเมื่อเชื่อมต่อได้')}});
 ov.addEventListener('input',e=>{if(e.target.id==='wl-d'){depth=e.target.value;note=ov.querySelector('#wl-n').value;const d=+depth||0,s=lvl(d),el=ov.querySelector('.wl-lv');if(el){el.textContent=d?s[0]:'—';el.style.color=WL.LC[s[1]]}ov.querySelectorAll('[data-n]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.n===d)))}})};
/* รายงานที่ตำแหน่งใหม่ (แตะบริเวณที่ยังไม่มีจุด) */
WL.openReportAt=(x,y)=>{const w=WL.where(x,y);if(!w||!w.zip){WL.toast('จุดนี้อยู่นอกเขตแผนที่');return}WL.openReport({z:w.zip,loc:'จุดที่รายงานใหม่ ('+Math.round(x)+','+Math.round(y)+')',x,y,depth:0,dist:w.dist,prov:w.prov,id:w.zip+'|จุดที่รายงานใหม่ ('+Math.round(x)+','+Math.round(y)+')'})};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-wl-rep],[data-wl-at]');if(!t)return;e.preventDefault();e.stopPropagation();if(t.dataset.wlRep)WL.openReport(t.dataset.wlRep);else{const p=t.dataset.wlAt.split(',').map(Number);WL.openReportAt(p[0],p[1])}},true);
})();
