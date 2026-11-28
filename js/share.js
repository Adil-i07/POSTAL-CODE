// ===== Share / export (PNG, SVG, HTML table, HTML embed) =====
const ex=a=>String(a).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
function viewLink(embed){return baseUrl()+HX()+codeOf()+(pin?'&p='+pin.x+','+pin.y:'')+viewQ()+(embed?'&embed=1':'')}
function mapSvg(){try{heavy()}catch(_){}const r=R0(),c=svg.cloneNode(true),src=svg.querySelectorAll('*'),dst=c.querySelectorAll('*'),
 P=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','font-size','font-weight','font-style','font-family','text-anchor','dominant-baseline','paint-order','vector-effect'];
 src.forEach((e,i)=>{const d=dst[i],cs=getComputedStyle(e);let t='';P.forEach(p=>{const v=cs.getPropertyValue(p);if(v)t+=p+':'+v+';'});d.setAttribute('style',t);d.removeAttribute('class');d.removeAttribute('data-id')});
 const g=c.querySelector('#gh');if(g)g.innerHTML='';
 const k=vb.w/r.width,bg=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||'#f5f8f3',tx=getComputedStyle(document.documentElement).getPropertyValue('--gd').trim()||'#17301b';
 c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',Math.round(r.width));c.setAttribute('height',Math.round(r.height));c.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);c.removeAttribute('id');c.removeAttribute('style');
 c.insertAdjacentHTML('afterbegin',`<rect x="${vb.x}" y="${vb.y}" width="${vb.w}" height="${vb.h}" fill="${bg}"/>`);
 c.insertAdjacentHTML('beforeend',`<text x="${vb.x+vb.w-10*k}" y="${vb.y+vb.h-10*k}" font-size="${12*k}" font-family="system-ui,sans-serif" font-weight="700" text-anchor="end" fill="${tx}" fill-opacity=".7">postalcodeft.wasmer.app</text>`);
 return '<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(c)}
async function pngBlob(){const r=R0(),k=Math.min(2,3000/Math.max(r.width,r.height)),img=new Image(),u=URL.createObjectURL(new Blob([mapSvg()],{type:'image/svg+xml;charset=utf-8'}));
 await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=u});const cv=document.createElement('canvas');cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(u);return new Promise(res=>cv.toBlob(res,'image/png'))}
let DLC;async function save(name,data,mime){if(DLC===undefined){try{DLC=window.claude&&claude.use?await claude.use('downloads'):null}catch(_){DLC=null}}
 if(DLC){try{await DLC.save({filename:name,data})}catch(e){if(!e||e.code!=='declined')toast('Saving is unavailable here')}return}
 const b=data instanceof Blob?data:new Blob([data],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function tableHtml(){const L=ex(viewLink()),rows=DATA.map((p,i)=>{const r=REG[p.district-1];return p.entries.map(e=>`<tr${sel.i===i?' class="sel"':''}><td>${r.n} ${r.ab}</td><td>${esc(p.provName)}</td><td>${p.areaCode}</td><td>${esc(e.name)}</td><td class="z">${e.zip}</td></tr>`).join('')}).join(''),
 pl=PL.length?`<h2>Places</h2><table><thead><tr><th>Name</th><th>Type</th><th>Category</th><th>X</th><th>Y</th></tr></thead><tbody>${PL.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.kind==='road'?(RT[p.rt]||RT.local).n:p.kind==='nature'?(NT[p.nt]||{n:''}).n:'Place'}</td><td>${p.kind==='place'?catOf(p.cat)[1]:''}</td><td>${p.x}</td><td>${p.y}</td></tr>`).join('')}</tbody></table>`:'';
 return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Postal Codes</title><style>body{font:14px/1.5 system-ui,"Noto Sans Thai",sans-serif;background:#f5f8f3;color:#17301b;margin:0;padding:24px}table{border-collapse:collapse;width:100%;max-width:820px;background:#fff;border-radius:12px;overflow:hidden;margin-bottom:24px}th{background:#2f8a3b;color:#fff;text-align:left}td,th{padding:8px 12px;border-bottom:1px solid #e3ebe0}.z{font-variant-numeric:tabular-nums;font-weight:600}tr.sel td{background:#fff3bf}a{color:#2f8a3b}</style></head><body><h1>Postal Codes</h1><p><a href="${L}">Open on the map · postalcodeft.wasmer.app</a></p><table><thead><tr><th>Region</th><th>Province</th><th>Area code</th><th>District</th><th>Postal code</th></tr></thead><tbody>${rows}</tbody></table>${pl}</body></html>`}
const embedSnippet=()=>`<iframe src="${ex(viewLink(1))}" width="800" height="520" style="border:0;border-radius:16px;max-width:100%" loading="lazy" allowfullscreen title="Postal Code Map"></iframe>\n<p style="font:13px system-ui,sans-serif"><a href="${ex(viewLink())}">Open in Postal Code Map — postalcodeft.wasmer.app</a></p>`;
const embedPage=()=>`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>Map embed</title></head><body style="margin:24px;font-family:system-ui,sans-serif">${embedSnippet()}</body></html>`;
function openShare(){$('#sml').textContent=SITE;$('#shnat').hidden=!navigator.share;$('#shpc').hidden=!window.ClipboardItem;$('#sm').hidden=false}
$('#sm').onclick=async e=>{if(e.target.id==='sm'||e.target.closest('#smx')){$('#sm').hidden=true;return}const b=e.target.closest('[data-sa]');if(!b)return;const a=b.dataset.sa;
 if(a==='imgh'||a==='imgf'){mapImageHtml(a==='imgf');return}
 if(a==='link')copy(viewLink(),'Link copied');else if(a==='native')shareLink(viewLink());
 else if(a==='png'){toast('Rendering image…');try{save('map.png',await pngBlob(),'image/png')}catch(_){toast('PNG export failed')}}
 else if(a==='pngc'){try{await navigator.clipboard.write([new ClipboardItem({'image/png':pngBlob()})]);toast('Image copied')}catch(_){toast('Copy not supported here')}}
 else if(a==='svg')save('map.svg',mapSvg(),'image/svg+xml');
 else if(a==='tblc')copy(tableHtml(),'HTML table copied');else if(a==='tbld')save('postal-codes-table.html',tableHtml(),'text/html');
 else if(a==='embc')copy(embedSnippet(),'Embed code copied');else if(a==='embd')save('map-embed.html',embedPage(),'text/html')};
geo();setSt(DT.matches?1:0,1);requestAnimationFrame(()=>{sh.style.transition=''});route();panel();refit();go();
const TI=['<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>','<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>','<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>'],TN=['Appearance: Auto','Appearance: Light','Appearance: Dark'],TK=['auto','light','dark'];
let tm=0;try{tm=Math.max(0,TK.indexOf(localStorage.getItem('th')))}catch(_){}
function applyTh(){const r=document.documentElement;tm?r.setAttribute('data-theme',TK[tm]):r.removeAttribute('data-theme');const b=$('#tb');b.innerHTML=TI[tm]+'<span>'+TN[tm]+'</span>';b.title=TN[tm];b.setAttribute('aria-label',TN[TN[tm]]);try{localStorage.setItem('th',TK[tm])}catch(_){}}
$('#tb').onclick=()=>{tm=(tm+1)%3;applyTh();toast(TN[tm])};applyTh();

/* ===== รูปแผนที่ในไฟล์ HTML (ไว้ใช้กับที่อื่น) ===== */
const blobData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function svgPng(str,w,h){const img=new Image(),u=URL.createObjectURL(new Blob([str],{type:'image/svg+xml;charset=utf-8'}));
 await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=u});const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);URL.revokeObjectURL(u);
 return new Promise(res=>cv.toBlob(res,'image/png'))}
async function mapImageHtml(full){toast('กำลังสร้างรูปแผนที่…');
 const keep={x:vb.x,y:vb.y,w:vb.w,h:vb.h};let str,w,h;
 try{
  if(full){Object.assign(vb,FULL);str=mapSvg();w=2400;h=Math.round(w*FULL.h/FULL.w);
   str=str.replace(/<svg([^>]*?) width="[^"]*" height="[^"]*"/,`<svg$1 width="${w}" height="${h}"`).replace(/viewBox="[^"]*"/,`viewBox="${FULL.x} ${FULL.y} ${FULL.w} ${FULL.h}"`)}
  else{const r=R0(),k=Math.min(2,3000/Math.max(r.width,r.height));str=mapSvg();w=Math.round(r.width*k);h=Math.round(r.height*k)}
 }finally{if(full){Object.assign(vb,keep);try{upd()}catch(_){}try{reqR(1)}catch(_){}}}
 try{
  const png=await svgPng(str,w,h),url=await blobData(png),d=new Date(),ds=d.toISOString().slice(0,10),title=full?'แผนที่ทั้งหมด':'แผนที่มุมมองปัจจุบัน',lg=window.upLegendHtml?upLegendHtml():'',ln=viewLink();
  const html=`<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · ${ds}</title>
<style>*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:14px/1.5 system-ui,"Noto Sans Thai",sans-serif;background:#10161a;color:#eaf1ec;display:flex;flex-direction:column}
header{display:flex;gap:10px;align-items:center;padding:10px 14px;background:#182126;border-bottom:1px solid #263238;flex-wrap:wrap}header b{font-size:15px}header small{color:#9fb3a8}header .sp{flex:1}
button,a.b{height:34px;padding:0 12px;border-radius:10px;border:1px solid #33444c;background:#22303a;color:#eaf1ec;font:inherit;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
#vw{flex:1;overflow:hidden;position:relative;touch-action:none;cursor:grab}#vw img{position:absolute;left:0;top:0;transform-origin:0 0;user-select:none;-webkit-user-drag:none;max-width:none}
footer{padding:8px 14px;background:#182126;border-top:1px solid #263238;font-size:12.5px;color:#cfe0d6}footer a{color:#7fc8ff}</style></head><body>
<header><b>${esc(title)}</b><small>${ds}</small><span class="sp"></span><button id="zi">＋</button><button id="zo">－</button><button id="fit">พอดีจอ</button><a class="b" id="dl" download="map-${full?'full':'view'}-${ds}.png" href="${url}">ดาวน์โหลด PNG</a></header>
<div id="vw"><img id="im" src="${url}" width="${w}" height="${h}" alt="${esc(title)}"></div>
<footer>${lg}<div style="margin-top:6px">สร้างจาก <a href="${ex(ln)}" target="_blank" rel="noopener">${ex(ln)}</a></div></footer>
<script>(function(){var vw=document.getElementById('vw'),im=document.getElementById('im'),W=${w},H=${h},s=1,x=0,y=0;
function ap(){im.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'}
function fit(){var r=vw.getBoundingClientRect();s=Math.min(r.width/W,r.height/H);x=(r.width-W*s)/2;y=(r.height-H*s)/2;ap()}
function zm(f,cx,cy){var n=Math.max(.05,Math.min(8,s*f));f=n/s;x=cx-(cx-x)*f;y=cy-(cy-y)*f;s=n;ap()}
vw.addEventListener('wheel',function(e){e.preventDefault();var r=vw.getBoundingClientRect();zm(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
var P=new Map(),d0=0;vw.addEventListener('pointerdown',function(e){vw.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);d0=0});
vw.addEventListener('pointermove',function(e){if(!P.has(e.pointerId))return;var o=P.get(e.pointerId),n=[e.clientX,e.clientY];P.set(e.pointerId,n);
 if(P.size===1){x+=n[0]-o[0];y+=n[1]-o[1];ap()}else{var v=[...P.values()],d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);if(d0){var r=vw.getBoundingClientRect();zm(d/d0,(v[0][0]+v[1][0])/2-r.left,(v[0][1]+v[1][1])/2-r.top)}d0=d}});
['pointerup','pointercancel'].forEach(function(t){vw.addEventListener(t,function(e){P.delete(e.pointerId);d0=0})});
document.getElementById('zi').onclick=function(){var r=vw.getBoundingClientRect();zm(1.4,r.width/2,r.height/2)};
document.getElementById('zo').onclick=function(){var r=vw.getBoundingClientRect();zm(1/1.4,r.width/2,r.height/2)};
document.getElementById('fit').onclick=fit;vw.addEventListener('dblclick',fit);addEventListener('resize',fit);fit()})()<\/script></body></html>`;
  save(`map-${full?'full':'view'}-${ds}.html`,new Blob([html],{type:'text/html;charset=utf-8'}),'text/html');toast('บันทึกไฟล์ HTML แล้ว')
 }catch(e){console.error(e);toast('สร้างรูปแผนที่ไม่สำเร็จ')}}
