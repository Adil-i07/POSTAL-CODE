/* หน้าแก้ไขข้อมูล (โหลดเมื่อเข้า #/edit) */
(function(){
const $=id=>document.getElementById(id);
const DS=[
 {k:'rain',t:'ปริมาณฝนสะสม 24 ชั่วโมง',c:[['zip','เขต','zip'],['mm','ฝนสะสม (มม.)','num']]},
 {k:'canal',t:'ระดับน้ำตามแนวคลอง',c:[['zip','เขต','zip'],['canal','คลอง','txt'],['level','ระดับน้ำ (ม.)','num'],['status','สถานะ',['ปกติ','เฝ้าระวัง','วิกฤต']]]},
 {k:'road',t:'น้ำท่วมขังผิวจราจร',c:[['zip','เขต','zip'],['road','ถนน / จุด','txt'],['depth','ความลึก (ซม.)','num']]},
 {k:'flood',t:'จุดน้ำท่วมขังปัจจุบัน',c:[['zip','เขต','zip'],['loc','ที่ตั้ง','txt'],['depth','ความลึก (ซม.)','num'],['trend','แนวโน้ม',['ระดับขึ้น','ทรงตัว','ระดับลดลง']]]},
 {k:'notice',t:'ประกาศ / แจ้งเตือน',c:[['level','ระดับ',['ข้อมูล','เฝ้าระวัง','เตือนภัย']],['text','ข้อความ','txt']]}];
let pw='',cur=0;const data={};
const say=(id,t,c)=>{const e=$(id);e.textContent=t;e.className='msg '+(c||'')};
const post=async o=>(await fetch(apiUrl(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({pw,...o})})).json();
const zipSel=v=>`<select data-c="zip"><option value="">— เลือกเขต —</option>${DATA.map(p=>`<optgroup label="จ.${p.n} ${esc(p.provName)}">${p.entries.map(e=>`<option value="${e.zip}"${e.zip===v?' selected':''}>${e.zip} ${esc(e.name)}</option>`).join('')}</optgroup>`).join('')}</select>`;
const cell=(c,v)=>{const k=c[0],ty=c[2];if(ty==='zip')return zipSel(v);
 if(Array.isArray(ty))return `<select data-c="${k}">${['',...ty].map(o=>`<option${o===v?' selected':''}>${o}</option>`).join('')}</select>`;
 return `<input data-c="${k}" ${ty==='num'?'type="number" step="any" min="0"':''} value="${esc(v)}">`};
function render(){const d=DS[cur];
 $('et').innerHTML=DS.map((x,i)=>`<button type="button" aria-pressed="${i==cur}" data-i="${i}">${x.t}</button>`).join('');
 $('eh').innerHTML='<tr>'+d.c.map(c=>`<th>${c[1]}</th>`).join('')+'<th></th></tr>';
 $('tb').innerHTML=(data[d.k]||[]).map((r,i)=>`<tr data-i="${i}">${d.c.map(c=>`<td>${cell(c,r[c[0]])}</td>`).join('')}<td><button class="btn g" type="button" data-del="1">ลบ</button></td></tr>`).join('')||`<tr><td colspan="${d.c.length+1}" class="e">ยังไม่มีข้อมูล กด “เพิ่มแถว”</td></tr>`;
 $('fa').hidden=d.k!=='rain';say('em','')}
$('et').onclick=e=>{const b=e.target.closest('button');if(b){cur=+b.dataset.i;render()}};
$('tb').oninput=$('tb').onchange=e=>{const t=e.target,tr=t.closest('tr');if(tr&&t.dataset.c)data[DS[cur].k][+tr.dataset.i][t.dataset.c]=t.value};
$('tb').onclick=e=>{if(e.target.dataset.del){data[DS[cur].k].splice(+e.target.closest('tr').dataset.i,1);render()}};
$('ad').onclick=()=>{(data[DS[cur].k]=data[DS[cur].k]||[]).push({});render()};
$('fa').onclick=()=>{const L=data.rain=data.rain||[],have=new Set(L.map(r=>r.zip));DATA.forEach(p=>p.entries.forEach(e=>{if(!have.has(e.zip))L.push({zip:e.zip,mm:''})}));render()};
$('sv').onclick=async()=>{const d=DS[cur],rows=(data[d.k]||[]).filter(r=>d.c.some(c=>String(r[c[0]]==null?'':r[c[0]]).trim()!==''));
 for(const r of rows)for(const c of d.c){const v=r[c[0]];if(c[2]==='zip'&&!v)return say('em','มีแถวที่ยังไม่ได้เลือกเขต','err');if(c[2]==='num'&&v!==''&&v!=null&&!(+v>=0))return say('em','ตัวเลขต้องเป็น 0 ขึ้นไป','err')}
 say('em','กำลังบันทึก…');
 try{const j=await post({action:'save',key:d.k,rows});if(!j.ok)throw new Error(j.error);data[d.k]=rows;render();await loadLive();say('em','บันทึกแล้ว '+new Date().toLocaleTimeString('th-TH'),'ok')}
 catch(x){say('em',x instanceof SyntaxError||x.message==='Failed to fetch'?'เชื่อมต่อ API ไม่ได้':x.message||'บันทึกไม่สำเร็จ','err')}};
$('lg').onsubmit=async e=>{e.preventDefault();const u=$('au').value.trim();$('au').value=u;
 if(u&&!/^https?:\/\//i.test(u)){$('apid').open=true;return say('lm','ที่อยู่ API ต้องขึ้นต้นด้วย https://','err')}
 if(u)try{localStorage.setItem('API_URL',u)}catch(x){}
 if(!apiUrl()){$('apid').open=true;return say('lm','ยังไม่ได้ตั้งค่าที่อยู่ API','err')}
 if(!$('pw').value)return say('lm','กรอกรหัสผ่าน','err');
 pw=$('pw').value;say('lm','กำลังตรวจสอบ…');
 try{const j=await post({action:'auth'});if(!j.ok)throw new Error(j.error||'เข้าสู่ระบบไม่สำเร็จ');await loadLive();DS.forEach(d=>data[d.k]=(LIVE[d.k]||[]).map(r=>({...r})));$('lg').hidden=true;$('ed').hidden=false;$('pw').value='';render()}
 catch(x){pw='';say('lm',x instanceof SyntaxError||x.message==='Failed to fetch'?'เชื่อมต่อ API ไม่ได้ ตรวจสอบที่อยู่และการ Deploy (Anyone)':x.message,'err')}};
$('lo').onclick=()=>{pw='';$('ed').hidden=true;$('lg').hidden=false;say('lm','')};
$('au').value=(apiUrl()||'').trim();if(!apiUrl())$('apid').open=true;

})();
