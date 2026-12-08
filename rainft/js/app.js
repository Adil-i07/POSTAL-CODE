/* หน้าหลัก · จุดน้ำท่วม · ตัวสลับหน้า (แผนที่/แก้ไขโหลดเมื่อใช้งานเท่านั้น) */
(function(){
const $=id=>document.getElementById(id);
const TABS=[
 {id:'tab-11',t:'ปริมาณฝนสะสม 24 ชั่วโมง',c:['ฝนสะสม 24 ชม. (มม.)','อัปเดตล่าสุด']},
 {id:'tab-21',t:'ระดับน้ำตามแนวคลอง',c:['คลอง','ระดับน้ำ (ม.)']},
 {id:'tab-31',t:'น้ำท่วมขังผิวจราจร',c:['ถนน','ความลึก (ซม.)']}];
let cur=TABS[0].id,ready=0;
const KEYMAP={'tab-11':'rain','tab-21':'canal','tab-31':'road'},pd=n=>String(n).padStart(2,'0');
const fmtT=s=>{const d=new Date(s);return isNaN(d)?'—':`${pd(d.getDate())}/${pd(d.getMonth()+1)} ${pd(d.getHours())}:${pd(d.getMinutes())} น.`};
function rowsFor(id,e){const k=KEYMAP[id],L=(LIVE[k]||[]).filter(r=>r.zip===e.zip),dash='<td class="e">—</td>',nm=`<td>${e.zip} ${esc(e.name)}</td>`;
 if(!L.length)return `<tr>${nm}${dash}${dash}</tr>`;const up=LIVE.updated&&LIVE.updated[k]?fmtT(LIVE.updated[k]):'—';
 return L.map((r,i)=>{const n=i?'<td></td>':nm;if(k==='rain')return `<tr>${n}<td>${esc(r.mm)}</td><td>${up}</td></tr>`;if(k==='canal')return `<tr>${n}<td>${esc(r.canal)}</td><td>${esc(r.level)}${r.status?`<span class="st">${esc(r.status)}</span>`:''}</td></tr>`;return `<tr>${n}<td>${esc(r.road)}</td><td>${esc(r.depth)}</td></tr>`}).join('')}
function build(){const f=$('pv').value;
 $('panes').innerHTML=TABS.map(x=>`<section class="pane" id="${x.id}" aria-label="${x.t}"><h2>${x.t}</h2>`+DATA.filter(p=>!f||p.areaCode===f).map(p=>
 `<div class="prv"><h3>จังหวัด ${p.n} ${p.provName} <small>รหัส ${p.areaCode} · ${p.entries.length} เขต</small></h3><div class="wrap"><table><thead><tr><th>เขต</th>${x.c.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>`+
 p.entries.map(e=>rowsFor(x.id,e)).join('')+`</tbody></table></div></div>`).join('')+`</section>`).join('')}
function show(id){if(id)cur=id;
 document.querySelectorAll('#v-home .pane').forEach(p=>p.classList.toggle('on',p.id===cur));
 document.querySelectorAll('#tabs a').forEach(a=>a.setAttribute('aria-selected',a.dataset.id===cur))}
window.homeRender=function(tab){const g=rainGone();
 $('date').textContent=siteDate().long;
 $('rain').textContent=g?'กลุ่มฝนสลายตัวแล้ว (ประมาณ 13:00 น.)':'กลุ่มฝนยังอยู่ที่จังหวัด 3 '+DATA[2].provName+' คาดสลายตัวประมาณ 13:00 น.';
 const F=floodList(),cnt={};F.forEach(f=>cnt[f.prov.n]=(cnt[f.prov.n]||0)+1);const tp=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
 $('fl').innerHTML=F.length?`${F.length} จุด · จังหวัด ${tp[0]} ${esc(DATA[tp[0]-1].provName)} มากที่สุด (${tp[1]} จุด) <a href="#/flood">ดูรายละเอียด</a>`:'ยังไม่มีจุดน้ำท่วมขัง';
 const nts=(LIVE.notice||[]).filter(n=>n.text);
 if(nts.length)$('al').innerHTML=nts.map(n=>`<span class="nt">${n.level?`<span class="st">${esc(n.level)}</span> `:''}${esc(n.text)}</span>`).join('');else $('al').textContent=g?'น้ำท่วมขัง เขต 20327 '+distByZip('20327').name+' รอการระบาย':'เตือนภัยน้ำท่วม เขต 20327 '+distByZip('20327').name+' เตรียมอพยพขึ้นที่สูง';
 if(!ready){ready=1;
  $('tabs').innerHTML=TABS.map(x=>`<a href="#/Home/${x.id}" role="tab" data-id="${x.id}">${x.t}</a>`).join('');
  $('pv').innerHTML='<option value="">ทุกจังหวัด</option>'+DATA.map(p=>`<option value="${p.areaCode}">จ.${p.n} ${p.provName}</option>`).join('');
  $('pv').onchange=()=>{build();show()}}
 build();$('nt').textContent=LIVE.ok?'ข้อมูลจากสำนักการระบายน้ำ':'ยังไม่ได้เชื่อมต่อฐานข้อมูล';
 show(TABS.some(x=>x.id===tab)?tab:null)};

})();
(function(){

const $=id=>document.getElementById(id);let sel=null;
function draw(){
  const all=floodList(),g=rainGone(),by={};if(!all.length){$('stamp').textContent=siteDate().long;$('sum').textContent='ขณะนี้ยังไม่มีจุดน้ำท่วมขัง';$('bars').innerHTML='';$('list').innerHTML='';$('lt').textContent='';$('clr').hidden=true;return}
  all.forEach(f=>(by[f.prov.n]=by[f.prov.n]||{p:f.prov,c:0}).c++);
  const rows=Object.values(by).sort((a,b)=>b.c-a.c),top=rows[0],max=top.c;
  const t=new Date();$('stamp').textContent=`${siteDate().long} · ข้อมูล ณ ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')} น.`;
  $('sum').innerHTML=`ขณะนี้มีน้ำท่วมขัง <b>${all.length} จุด</b> ส่วนใหญ่อยู่ที่จังหวัด ${top.p.n} ${top.p.provName} (${top.c} จุด) `+(g?'กลุ่มฝนสลายตัวแล้ว ระดับน้ำกำลังลดลง':'กลุ่มฝนยังอยู่ในพื้นที่ คาดสลายตัวราว 13:00 น.');
  $('bars').innerHTML=rows.map(r=>`<li><button aria-pressed="${sel===r.p.n}" data-n="${r.p.n}"><span>จ.${r.p.n} ${r.p.provName}</span><i style="width:${r.c/max*100}%"></i><em>${r.c} จุด</em></button></li>`).join('');
  const shown=(sel?all.filter(f=>f.prov.n===sel):all).sort((a,b)=>b.depth-a.depth);
  $('lt').textContent=sel?`จังหวัด ${sel} ${DATA[sel-1].provName} (${shown.length} จุด)`:'ทุกจุด เรียงตามความลึก';$('clr').hidden=!sel;
  $('list').innerHTML=shown.map(f=>`<li class="${f.cls}"><div><h3>${esc(f.loc)}</h3><p>เขต ${f.dist.zip} ${f.dist.name} · จ.${f.prov.n} ${f.prov.provName}</p></div>
  <div class="dep"><span class="t"><i style="width:${Math.min(100,f.depth/70*100)}%"></i></span><b>${f.depth} ซม.</b></div><p><span class="tag">${esc(f.label)}</span> · ${f.trend}${f.rep&&!f.rep.sent?' · <span class="st">รอส่ง</span>':''} <button class="wlb" type="button" data-wl-rep="${esc(f.id)}">📝 รายงานระดับน้ำ</button> <a class="wlb" href="${WL.rainUrl({x:f.px,y:f.py,w:120,pin:[f.px,f.py],fp:f.id,hash:'#/'})}">ดูบนแผนที่</a></p></li>`).join('');
  document.querySelectorAll('#bars button').forEach(b=>b.onclick=()=>{sel=sel==+b.dataset.n?null:+b.dataset.n;draw()});
}
$('clr').onclick=()=>{sel=null;draw()};window.floodRender=draw;

})();
(function(){
const LOGO="./sFT.svg",T={risk:'พื้นที่เสี่ยงน้ำท่วม | สำนักการระบายน้ำ',home:'สำนักการระบายน้ำ | Drainage and Sewerage Department',flood:'จุดน้ำท่วมขังปัจจุบัน | สำนักการระบายน้ำ',world:'แผนที่โลก | สำนักการระบายน้ำ',edit:'แก้ไขข้อมูล | สำนักการระบายน้ำ'};
document.querySelectorAll('img.logo').forEach(i=>i.src=LOGO);
const hdr=c=>`<header class="top"><a class="brand" href="#/Home"><img class="logo" alt="" src="${LOGO}" width="44" height="44"><span><b>สำนักการระบายน้ำ</b><small>Drainage and Sewerage Department</small></span></a><nav aria-label="เมนูหลัก"><a href="#/Home"${c=='home'?' aria-current="page"':''}>หน้าหลัก</a><a href="#/"${c=='risk'?' aria-current="page"':''}>พื้นที่เสี่ยงน้ำท่วม</a><a href="#/flood"${c=='flood'?' aria-current="page"':''}>จุดน้ำท่วม</a><a href="${window.WL?WL.root:'../'}" data-main="1">แผนที่โลก</a></nav></header>`;
const GROUPS={risk:['js/water-fallback.js','js/mountains.js','js/risk-map.js','js/share.js'],edit:['js/editor.js']},LZ={};
const load=src=>new Promise(ok=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{console.warn('โหลดไม่สำเร็จ',src);ok()};document.body.appendChild(s)});
const lazy=g=>LZ[g]||(LZ[g]=GROUPS[g].reduce((p,f)=>p.then(()=>load(f)),Promise.resolve()));
let name='',tab=null,lastName='';
function route(){
 const seg=location.hash.replace(/^#\/?/,'').split('/'),r=seg[0].toLowerCase();
 if(r==='world'){location.replace(window.WL?WL.root:'../');return}
 name=r==='flood'?'flood':r==='edit'?'edit':(r==='home'||/^tab-/.test(r))?'home':'risk';
 tab=/^tab-/.test(r)?r:(seg[1]&&/^tab-/.test(seg[1])?seg[1]:null);
 ['risk','home','flood','edit'].forEach(n=>document.getElementById('v-'+n).hidden=n!==name);
 document.body.className='s';document.title=T[name];
 document.querySelector('#v-'+name+' .hd').innerHTML=hdr(name);if(name==='risk')lazy('risk').then(()=>{if(name==='risk')riskShow()});else{if(name==='edit')lazy('edit');refresh()}
 if(name!==lastName)scrollTo(0,0);lastName=name}
function refresh(){if(name==='home')homeRender(tab);if(name==='flood')floodRender();if(name==='risk'&&window.riskRefresh)riskRefresh()}
addEventListener('hashchange',route);document.addEventListener('wl:update',()=>refresh());setInterval(()=>loadLive().then(refresh),60000);route();loadLive().then(refresh);
})();
