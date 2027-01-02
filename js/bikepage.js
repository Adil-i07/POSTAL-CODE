/* หน้ารถทีบ (#bike): เลเยอร์ จุดจอด ค่าเช่า */
(()=>{
const MORE='https://socialft.lovable.app/post/723b22e5-aaac-4f48-8617-723f0ff7548a';
/* [ชื่อแพ็ก, นาที, เจ๋ง] · 1 เจ๋ง = 20 บาท · เกินเวลา ทุก 30 นาที +1 เจ๋ง */
const PK=[['30 นาที',30,1],['1 ชั่วโมง',60,2],['5 ชั่วโมง',300,4],['24 ชั่วโมง',1440,8]];
const money=j=>`${j} เจ๋ง (${j*20} บาท)`;
const st_={pk:1,h:1,m:0};
const cost=()=>{const p=PK[st_.pk],over=Math.max(0,st_.h*60+st_.m-p[1]),n=Math.ceil(over/30);return`รวม <b>${money(p[2]+n)}</b>${n?` · เกินเวลา ${over} นาที +${money(n)}`:' · ไม่เกินเวลา'}`};
const css=document.createElement('style');
css.textContent=`[data-v="bike"],[data-lya="tile:bike"]{color:#ea580c!important;border-color:#ea580c!important}
.bkp{padding:0 6px 12px}.bkp h2{color:#ea580c}.bkp h3{margin:14px 0 6px;color:#ea580c;font-size:15px}
.bkp button,.bkp a.b{border:1px solid #ea580c;background:transparent;color:#ea580c;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer;text-decoration:none;display:inline-block;margin:0 6px 6px 0}
.bkp button.f{background:#ea580c;color:#fff}.bkp .pk{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #f9731644}
.bkp .sp{display:block;width:100%;text-align:left;border-radius:12px;height:auto!important;min-height:48px;line-height:1.35;overflow:visible}.bkp input,.bkp select{width:100%;box-sizing:border-box;padding:7px;font:inherit;border:1px solid #f97316;border-radius:8px;background:transparent;color:inherit}
.bkp .r{display:flex;gap:6px;margin-bottom:6px}.bkp .r label{flex:1;font-size:12px}`;
document.head.appendChild(css);
const html=()=>{const ed=ED.on&&ED.auth,L=PL.filter(p=>p.cat==='bikepark');
return`<div class="bkp"><h2>🚲 รถทีบ</h2><button data-bk="layer" class="${window.BIKEV?'f':''}">เลเยอร์บนแผนที่: ${window.BIKEV?'เปิด':'ปิด'}</button><button data-bk="close">ปิดหน้านี้</button>
<h3>จุดจอดรถทีบ (${L.length})</h3>${L.map(p=>`<button class="sp" data-bk="go" data-id="${p.id}"><b>${esc(p.name)}</b><br><small>${p.cap?'จุได้ '+p.cap+' คัน':'ยังไม่ระบุจำนวน'}</small></button>`).join('')||'<p>ยังไม่มีจุดจอด</p>'}
<p style="color:var(--mut);font-size:13px">${ed?'เพิ่มจุด: แตะแผนที่เพื่อปักหมุด แล้วกดเพิ่มสถานที่ · แก้ชื่อ/จำนวนคัน: กดที่จุดจอด':'เพิ่มหรือแก้จุดจอดได้ในโหมดแก้ไข (#edit)'}</p>
<h3>ค่าเช่า</h3>${PK.map(p=>`<div class="pk"><span>${p[0]}</span><b>${money(p[2])}</b></div>`).join('')}
<p style="font-size:13px">เกินเวลาที่เลือก คิดเพิ่มทุก 30 นาที (เศษนับเป็น 30 นาที) = ${money(1)}</p>
<h3>คำนวณค่าเช่า</h3><div class="r"><label>แพ็กที่เลือก<select id="bkpk">${PK.map((p,i)=>`<option value="${i}"${i===st_.pk?' selected':''}>${p[0]}</option>`).join('')}</select></label></div>
<div class="r"><label>ใช้จริง (ชั่วโมง)<input id="bkh" type="number" min="0" value="${st_.h}"></label><label>นาที<input id="bkm" type="number" min="0" value="${st_.m}"></label></div><div id="bkout">${cost()}</div>
<p><a class="b" href="${MORE}" target="_blank" rel="noopener">ดูเพิ่มเติม ↗</a></p></div>`};
const B=$('#body'),_p=panel;
panel=function(){const r=_p.apply(this,arguments);if(window.BPG&&!FORM&&!qi.value.trim()&&!(window.BR&&BR.sel()))B.innerHTML=html();return r};
window.bikeOpen=()=>{window.BPG=true;window.BIKEV=true;FORM=null;setSt(Math.max(st,1));panel();window.bikeLegend&&bikeLegend();drawPl()};
const off=()=>{window.BPG=false};
for(const n of ['lyOpen','goEnter','select']){const f=window[n];if(f)window[n]=function(){off();return f.apply(this,arguments)}}
B.addEventListener('click',e=>{const t=e.target.closest('[data-bk]');if(!t)return;e.stopPropagation();const a=t.dataset.bk;
 if(a==='go')return showPlace(t.dataset.id);
 if(a==='layer')window.BIKEV=!window.BIKEV;else{off();window.BIKEV=false}
 window.bikeLegend&&bikeLegend();panel();drawPl()});
B.addEventListener('input',e=>{if(!['bkpk','bkh','bkm'].includes(e.target.id))return;st_.pk=+$('#bkpk').value;st_.h=Math.max(0,+$('#bkh').value||0);st_.m=Math.max(0,+$('#bkm').value||0);$('#bkout').innerHTML=cost()});
const byHash=()=>{if(/^#\/?(map\/?)?bike\b/i.test(location.hash))bikeOpen();else if(window.BPG){off();panel()}};
addEventListener('hashchange',byHash);if(/bike/i.test(location.hash))setTimeout(byHash,600);
})();
