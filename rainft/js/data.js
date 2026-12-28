/* ข้อมูลกลาง (รายชื่อจังหวัด/เขต จาก core.js · จุดน้ำท่วม · API) — ใช้ร่วมทุกหน้า */
const DATA = [
{district:1,provName:"นครราชธานี",areaCode:"101",entries:[{zip:"10101",name:"วังฯ"},{zip:"10102",name:"เวียง"},{zip:"10103",name:"คลัง"},{zip:"10104",name:"ประชาธิป"},{zip:"10105",name:"พรศรีแผ่นดิน"},{zip:"10106",name:"โรงพยาบาล"},{zip:"10107",name:"รถราง"},{zip:"10108",name:"ไฟฟ้าสถิต"},{zip:"10109",name:"รัฐสภาเก่า"}]},
{district:1,provName:"ราษฎรมณฑล",areaCode:"102",entries:[{zip:"10210",name:"บางแตงโม"},{zip:"10211",name:"บางแมวโต"},{zip:"10212",name:"มาลีวง"},{zip:"10213",name:"ยูเรนัส"},{zip:"10214",name:"สัมพันธไมต"},{zip:"10215",name:"พระอาทิตย์"},{zip:"10216",name:"วงรี"},{zip:"10217",name:"ตลาดวงรี"},{zip:"10218",name:"ผีเปรต"},{zip:"10219",name:"พันเก้าเล่า"},{zip:"10220",name:"เรือนจำ"},{zip:"10221",name:"ธนาคารกลาง"},{zip:"10222",name:"เสรีฝาแตก"},{zip:"10223",name:"ชาตินิยม"},{zip:"10224",name:"สังคมนิยม"},{zip:"10225",name:"อนุรักษ์นิยม"}]},
{district:2,provName:"สลัมคลองเจ๋ง",areaCode:"203",entries:[{zip:"20326",name:"กะสี"},{zip:"20327",name:"อำเภอเมือง"},{zip:"20328",name:"คลองเจ๋ง"},{zip:"20329",name:"ขอนแก้ว"},{zip:"20330",name:"ทะเลเปรี้ยว"},{zip:"20331",name:"กล้วยแตก"}]},
{district:2,provName:"เขาเจ๋ง",areaCode:"204",entries:[{zip:"20432",name:"บายาโดลิด"},{zip:"20433",name:"หลุมริม"},{zip:"20434",name:"ด้านขนาน"}]},
{district:2,provName:"ต้มยำไก่",areaCode:"205",entries:[{zip:"20535",name:"กลีเจ๋ง"},{zip:"20536",name:"กลีดำ"},{zip:"20537",name:"กลีโอ้ล"},{zip:"20538",name:"กลีเปรียว"},{zip:"20539",name:"กลีแดง"}]},
{district:2,provName:"โอ้ลลิ่ง",areaCode:"206",entries:[{zip:"20640",name:"หลอกูด"},{zip:"20641",name:"หลอ"},{zip:"20642",name:"โอ้ลซิ่ง"},{zip:"20643",name:"โอ้ลวิ่ง"}]},
{district:2,provName:"สุริยศรี",areaCode:"207",entries:[{zip:"20744",name:"เพชรรัตนบุรี"},{zip:"20745",name:"สถิตสุนทร"},{zip:"20746",name:"ศรีสาคร"}]},
{district:2,provName:"โยดก",areaCode:"208",entries:[{zip:"20847",name:"ไส้ติ่งแตก"},{zip:"20848",name:"สมองแตก"}]},
{district:2,provName:"กรุงเจ๋ง",areaCode:"209",entries:[{zip:"20949",name:"กรุงเจ๋ง"},{zip:"20950",name:"อาณานิคม"},{zip:"20951",name:"ส้มปอด"}]},
{district:3,provName:"งอ",areaCode:"310",entries:[{zip:"31052",name:"งอ"},{zip:"31053",name:"งอลวง"}]},
{district:3,provName:"พรศรี",areaCode:"311",entries:[{zip:"31154",name:"พระพร"},{zip:"31155",name:"ศรีบุแม่"},{zip:"31156",name:"มุมปาน"}]},
{district:3,provName:"ทม",areaCode:"312",entries:[{zip:"31257",name:"ทมตะวันตก"},{zip:"31258",name:"ทมตะวันออก"}]},
{district:3,provName:"ยากส์",areaCode:"313",entries:[{zip:"31359",name:"ยากส์ชิบหาย"},{zip:"31360",name:"เมืองกรุงเขา"}]},
{district:3,provName:"ประปาแตก",areaCode:"314",entries:[{zip:"31461",name:"ประปาแตก"}]}
];
DATA.forEach((p,i)=>p.n=i+1); // เลขจังหวัดตามลำดับ (ตรงกับหน้าเรดาร์)

const siteDate=()=>{const n=new Date(),y=n.getFullYear()+543,m=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'][n.getMonth()],w=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'][n.getDay()];
 return {short:`${n.getDate()}/${n.getMonth()+1}/${y%100}`,long:`วัน${w}ที่ ${n.getDate()} ${m} ${y}`}};
const RAIN_CLEAR_MIN = 13*60; // กลุ่มฝนสลายประมาณ 13:00 น.
const nowMin = () => {const d=new Date();return d.getHours()*60+d.getMinutes()};
const rainGone = () => nowMin() >= RAIN_CLEAR_MIN;

// จุดน้ำท่วมขัง (ข้อมูลฝาแตก) d = ความลึกสูงสุดช่วงฝนตก (ซม.)
const FLOOD = [
{z:"20327",loc:"ซอยกลางสลัม ใกล้ศูนย์อพยพ",d:62,up:1},
{z:"20327",loc:"ถนนใหญ่หน้าตลาดสลัม",d:45,up:1},
{z:"20329",loc:"แยกหลักเขต 49",d:40,up:1},
{z:"20328",loc:"สะพานข้ามคลองเจ๋ง",d:35,up:1},
{z:"20326",loc:"ถนนกะสี ขาเข้า",d:28,up:0},
{z:"20330",loc:"ถนนริมทะเลเปรี้ยว",d:22,up:0},
{z:"20331",loc:"ซอยกล้วยแตก 3",d:18,up:0},
{z:"20744",loc:"ถนนเลิกโง่ ช่วงตลาด",d:12,up:0},
{z:"10213",loc:"ถนนยูเรนัส ขาออก",d:15,up:0},
{z:"10216",loc:"ถนนวงรี หน้าตลาด",d:10,up:0},
{z:"20951",loc:"ถนนส้มปอด ใกล้ทางลอด",d:9,up:0},
{z:"20848",loc:"ซอยสมองแตก 2",d:8,up:0}
];
const provByZip = z => DATA.find(p=>p.areaCode===z.slice(0,3));
const distByZip = z => provByZip(z).entries.find(e=>e.zip===z);
// หลังกลุ่มฝนสลาย ระดับน้ำลดลงเหลือราว 60%
const floodNow = f => {const g=rainGone();const d=g?Math.round(f.d*.6):f.d;
  const st=d>=50?['ท่วมสูง','hi']:d>=30?['ท่วมขัง','mid']:d>=15?['ท่วมขังเล็กน้อย','lo']:['เฝ้าระวัง','w'];
  return {...f,depth:d,label:st[0],cls:st[1],trend:g?'ระดับลดลง':f.up?'ระดับขึ้น':'ทรงตัว',prov:provByZip(f.z),dist:distByZip(f.z)}};

// ===== ข้อมูลจาก Google Apps Script =====
// ใส่ URL (/exec) ของ Web app ที่นี่เพื่อให้ผู้เข้าชมทุกคนอ่านข้อมูลจริง (หรือตั้งผ่านหน้า #/edit เฉพาะเครื่องนี้)
const API_URL='https://script.google.com/macros/s/AKfycbwmJuCDEf5TBrfM5RlhYv6vZlU9uxsjIXwX_V6HhB0qFVxv3602V3rG8fWQEDwGIW80/exec';
const apiUrl=()=>{let u='';try{u=(localStorage.getItem('API_URL')||'').trim()}catch(e){}return u||API_URL};
const LIVE={ok:false,rain:[],canal:[],road:[],flood:[],notice:[],updated:{}};
async function loadLive(){const u=apiUrl();if(!u)return false;try{const r=await fetch(u+(u.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'}),j=await r.json();if(j&&j.ok){Object.assign(LIVE,j);LIVE.ok=true;return true}}catch(e){}return false}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function floodList(){return window.WL?WL.floodList():floodListBase()}
const lvl=d=>d>=50?['ท่วมสูง','hi']:d>=30?['ท่วมขัง','mid']:d>=15?['ท่วมขังเล็กน้อย','lo']:['เฝ้าระวัง','w'];
// จุดน้ำท่วมขัง: ใช้ข้อมูลจริงเมื่อเชื่อม API สำเร็จ ไม่เช่นนั้นใช้ข้อมูลตัวอย่าง
function floodListBase(){if(!LIVE.ok)return FLOOD.map(floodNow);
 return LIVE.flood.filter(r=>provByZip(r.zip||'')&&distByZip(r.zip)).map(r=>{const d=Math.max(0,Math.round(+r.depth)||0),s=lvl(d);return {z:r.zip,loc:r.loc,depth:d,label:s[0],cls:s[1],trend:r.trend||'ทรงตัว',prov:provByZip(r.zip),dist:distByZip(r.zip)}})}
