/*
 * ปรับพื้นที่ไปรษณีย์ จังหวัดรหัส 203 (ราษฎรบุรี) — ใช้ข้อมูลชุดเดียวกับแผนที่รหัสไปรษณีย์
 * โหลดหลัง data.js + geo.js และก่อน app.js (ต้องทำก่อนสร้างแผนที่เสี่ยงน้ำท่วม)
 */
(() => {
  const province = DATA.find(p => p.areaCode === '203');
  if (!province) return;

  const oldMueang = province.entries.findIndex(e => e.zip === '20327');
  if (oldMueang < 0) return; // ปรับแล้ว/ไม่มีเขตนี้

  province.provName = 'ราษฎรบุรี';
  province.entries.splice(
    oldMueang, 1,
    { zip: '20327', name: 'เมืองราษฎรบุรี' },
    { zip: '20332', name: 'สลัมคลองเจ๋ง' },
    { zip: '20333', name: 'วรวงศ์' }
  );

  const right = [[1088,309.7],[1088,410],[1050.3,410],[1050.2,316.9]];
  const north = [[1050.2,316.9],[1050.2,379.9],[1010,379.9],[995,364.9],[985.1,350],[985.1,329.5]];
  const south = [[985,329.6],[985.1,350],[994.9,364.9],[1010.1,380],[1050.3,379.9],[1050.8,409.9],[967.9,409.8],[968.1,332.8],[984.9,329.5]];
  const toPolygon = pts => pts.map(([x, y]) => `${x},${y}`).join(' ');

  const old = DS[2];
  DS[2] = [old[0], toPolygon(north), toPolygon(right), toPolygon(south), ...old.slice(2)];

  // แผนที่รหัสไปรษณีย์ (ถ้ามี) ให้วาดใหม่ · หน้านี้สร้างแผนที่หลังจากไฟล์นี้อยู่แล้ว
  if (typeof rebuildBase === 'function') rebuildBase();

  try {
    const key = 'rn_seen', seen = JSON.parse(localStorage.getItem(key) || '[]');
    if (!seen.includes('rn-20327-v1')) { seen.push('rn-20327-v1'); localStorage.setItem(key, JSON.stringify(seen)); }
  } catch (_) {}
})();
