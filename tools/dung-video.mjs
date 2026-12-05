// Dựng video kể chuyện 2D cho Truyện cổ tích (thí điểm 04-12-2026).
//
//   node tools/dung-video.mjs 18 19 23        dựng các truyện Ngày 18, 19, 23
//   node tools/dung-video.mjs --tat-ca        dựng mọi truyện đã có phụ đề tiếng Anh (tools/video/en/tNN.json)
//   node tools/dung-video.mjs 18 --den 12     dựng thử 12 giây đầu (không ghi danh sách)
//
// Cần: Node 18+, Playwright (Chromium) và ffmpeg/ffprobe trong PATH.
//   PLAYWRIGHT=/đường/dẫn/playwright   nếu Playwright không cài trong kho (mặc định thử import('playwright') rồi /opt/node22/…)
//   MAU_CHUNG=/đường/dẫn/mau-chung     để lấy cvcec-chung.css và phông trên máy (bản mới có v1/phong/; không có thì tải từ mau.cvcec.org).
//                                      Công cụ dừng nếu phông Nunito, Baloo 2, Andika không nạp được.
//
// Cách làm (CVCEC duyệt 04-12-2026, video.md):
// - Hình: tools/video/khung.html vẽ cảnh 2D (tranh của truyện trong art.js, nền trời – mây – đồi như banner),
//   Trâu Con là ảnh PNG chính thức trong assets/ (chỉ dịch chuyển, phóng đều, xoay ≤ 2,2°), phụ đề tiếng Việt trên thẻ trắng.
//   Playwright chụp 24 khung/giây theo thời gian giả lập, ffmpeg ghép thành H.264 1280×720.
// - Tiếng: tệp giọng có sẵn trong audio/ (tên truyện, từng trang, thông điệp). Lời Trâu Con (tNN-mo-dau, tNN-pKK-tc)
//   và thẻ nhân vật (tNN-nvK) chỉ chèn khi tệp đã có; chưa có thì lời chen vào chỉ hiện chữ, phần mở đầu và nhân vật bỏ qua.
//   Robot giong-ai tạo dần các tệp này (giong-ai/can-doc.tsv); có tệp rồi thì chạy lại lệnh này. KHÔNG dùng giọng máy.
// - Nhạc nền: tổng hợp bằng mã ngay trong tệp này (ngũ cung Sol–La–Si–Rê–Mi, tiếng đàn tranh gảy, sáo, mõ), nhỏ hơn giọng ~16 dB khi có lời.
// - Ra: video/tNN.mp4, video/tNN.jpg (ảnh bìa), video/tNN.vi.vtt, video/tNN.en.vtt và video/danh-sach.js (window.VIDEO_TRUYEN).
//   Mỗi tệp phải dưới 25 MB (quy tắc 10).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RA = path.join(GOC, 'video');
const FPS = 24, W = 1280, H = 720, SR = 44100;
const pad = (n) => String(n).padStart(2, '0');
const nfc = (s) => String(s == null ? '' : s).normalize('NFC').replace(/\s+/g, ' ').trim();
const plain = (s) => s.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1');
const cauNhanVat = (c) => nfc(`${c[0]}. ${c[2]}`); // giống tools/am-thanh.mjs và nút loa trong app.js

/* ── tham số ── */
const thamSo = process.argv.slice(2);
let den = null; const ids = [];
for (let i = 0; i < thamSo.length; i++) {
  if (thamSo[i] === '--den') den = +thamSo[++i];
  else if (thamSo[i] === '--tat-ca') fs.readdirSync(path.join(GOC, 'tools/video/en')).forEach((f) => { const m = f.match(/^t(\d\d)\.json$/); if (m) ids.push(+m[1]); });
  else if (/^\d+$/.test(thamSo[i])) ids.push(+thamSo[i]);
}
if (!ids.length) { console.log('Cách dùng: node tools/dung-video.mjs 18 19 23  |  --tat-ca  |  18 --den 12'); process.exit(1); }

/* ── dữ liệu truyện ── */
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['truyen-01-10.js', 'truyen-11-20.js', 'truyen-21-30.js']) vm.runInContext(fs.readFileSync(path.join(GOC, f), 'utf8'), ctx);
const TRUYEN = Object.fromEntries(ctx.window.TRUYEN.map((t) => [t.id, t]));

/* ── âm thanh ── */
const coTep = (f) => fs.existsSync(path.join(GOC, f)) && fs.statSync(path.join(GOC, f)).size > 1000;
function thoiLuong(f) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(GOC, f)], { encoding: 'utf8' });
  const d = parseFloat(r.stdout); if (!(d > 0)) throw new Error('Không đọc được thời lượng ' + f); return d;
}
function giaiMa(f) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(GOC, f), '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error('ffmpeg không giải mã được ' + f);
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength / 4);
}
// chia câu, rồi chia khoảng thời gian theo số chữ của mỗi câu
const chiaCau = (s) => (nfc(s).match(/[^.!?…]+[.!?…]+["”»]?|[^.!?…]+$/g) || [s]).map((x) => x.trim()).filter(Boolean);
function rai(cauList, bd, kt, bdHien, ktHien) {
  const tong = cauList.reduce((a, c) => a + c.length + 8, 0) || 1; let x = bd; const out = [];
  cauList.forEach((c, i) => { const d = ((c.length + 8) / tong) * (kt - bd); out.push({ bd: i === 0 ? bdHien : x, kt: i === cauList.length - 1 ? ktHien : x + d, chu: c }); x += d; });
  return out;
}

/* ── kịch bản: các đoạn (cảnh, phụ đề, giọng) ── */
function kichBan(t, en) {
  const id = pad(t.id), doan = [], giong = [], thieu = [];
  let gio = 0;
  const them = (o) => { doan.push(o); gio = o.kt; return o; };
  const amThanh = (tep, luc) => { const d = thoiLuong(tep); giong.push({ tep, luc }); return d; };
  // 1. mở đầu: tên truyện
  { const bd = gio, luc = bd + 1.0, d = amThanh(`audio/t${id}-p00.mp3`, luc), kt = Math.max(bd + 4.5, luc + d + 1.2);
    them({ loai: 'mo', bd, kt, canh: t.cover, trau: 'wave', nhan: 'Truyện cổ tích', chuTo: true, cau: [{ bd, kt, chu: nfc(t.title) }], en: [{ bd, kt, chu: en.title || '' }] }); }
  // 2. lời mở đầu của Trâu Con (chỉ khi đã có tệp)
  const fHook = `audio/t${id}-mo-dau.mp3`;
  if (t.hook && coTep(fHook)) { const bd = gio, luc = bd + 0.4, d = amThanh(fHook, luc), kt = luc + d + 0.8;
    them({ loai: 'loi', bd, kt, trau: 'wave', trauNoi: true, cau: rai(chiaCau(t.hook), luc, luc + d, bd, kt), en: rai(chiaCau(en.hook || ''), luc, luc + d, bd, kt) }); }
  else if (t.hook) thieu.push(fHook);
  // 3. nhân vật (chỉ khi đủ tệp của mọi thẻ)
  const fNv = t.chars.map((_, i) => `audio/t${id}-nv${i + 1}.mp3`);
  if (fNv.every(coTep)) t.chars.forEach((c, i) => { const bd = gio, luc = bd + 0.5, d = amThanh(fNv[i], luc), kt = luc + d + 0.8;
    them({ loai: 'nhan-vat', bd, kt, hinh: c[1], ten: c[0], trau: 'listening', nhan: 'Nhân vật', cau: [{ bd, kt, chu: cauNhanVat(c) }], en: [{ bd, kt, chu: (en.chars || [])[i] || '' }] }); });
  else thieu.push(...fNv.filter((f) => !coTep(f)));
  // 4. từng trang truyện
  t.pages.forEach((p, i) => {
    const k = i + 1, f = `audio/t${id}-p${pad(k)}.mp3`, bd = gio, luc = bd + 0.6;
    if (!coTep(f)) throw new Error('Thiếu tệp giọng ' + f + ' – chưa dựng được video truyện này.');
    const d = amThanh(f, luc), kt = luc + d + 0.8;
    them({ loai: 'trang', bd, kt, canh: p[1], trau: 'reading', nhan: nfc(p[0]), trang: `Trang ${k}/${t.pages.length}`,
      cau: rai(chiaCau(plain(p[2])), luc, luc + d, bd, kt), en: rai(chiaCau((en.pages || [])[i] || ''), luc, luc + d, bd, kt) });
    if (p[3]) { // lời Trâu Con chen vào
      const fTc = `audio/t${id}-p${pad(k)}-tc.mp3`, enTc = (en.asides || {})[k] || '', bd2 = gio;
      let kt2, luc2 = bd2 + 0.3, d2 = 0;
      if (coTep(fTc)) { d2 = amThanh(fTc, luc2); kt2 = luc2 + d2 + 0.7; } else { thieu.push(fTc); kt2 = bd2 + 4.2; d2 = kt2 - bd2 - 0.6; }
      them({ loai: 'loi', bd: bd2, kt: kt2, trau: 'cheer', trauNoi: true, nhan: nfc(p[0]), trang: `Trang ${k}/${t.pages.length}`, cau: [{ bd: bd2, kt: kt2, chu: nfc(p[3]) }], en: [{ bd: bd2, kt: kt2, chu: enTc }] });
    }
  });
  // 5. thông điệp
  { const f = `audio/t${id}-thong-diep.mp3`, bd = gio, luc = bd + 0.6, d = amThanh(f, luc), kt = luc + d + 1.2;
    them({ loai: 'thong-diep', bd, kt, caDao: t.saying ? nfc(t.saying[0]) : '', giai: t.saying ? nfc(t.saying[1] || '') : '', trau: 'thumbs-up', nhan: 'Thông điệp',
      cau: rai(chiaCau(t.msg), luc, luc + d, bd, kt), en: rai(chiaCau(en.msg || t.msgEn || ''), luc, luc + d, bd, kt) }); }
  // 6. màn kết
  { const bd = gio, kt = bd + 6.5; them({ loai: 'ket', bd, kt, trau: 'cheer', cau: [], en: [{ bd: bd + 0.5, kt, chu: 'Music: composed by CVCEC · Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026' }] }); }
  return { doan, giong, thieu, tong: gio };
}

/* ── nhạc nền tự soạn ── */
function soanNhac(giay, hat) {
  const n = Math.ceil(giay * SR), out = new Float32Array(n);
  let s = hat >>> 0; const ngauNhien = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const NGU_CUNG = [196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.26]; // Sol La Si Rê Mi (hai quãng tám)
  const nhip = 60 / 76; // 76 nhịp/phút, chậm vui
  // đàn tranh: dây gảy (Karplus–Strong), tắt dần
  const gay = (bd, f, dai, to) => {
    const i0 = Math.floor(bd * SR), N = Math.max(2, Math.round(SR / f)), buf = new Float32Array(N);
    for (let k = 0; k < N; k++) buf[k] = ngauNhien() * 2 - 1;
    const len = Math.min(n - i0, Math.floor(dai * SR)); let j = 0;
    for (let k = 0; k < len; k++) { const a = buf[j], b = buf[(j + 1) % N]; buf[j] = 0.4985 * (a + b); out[i0 + k] += a * to * Math.min(1, (len - k) / (0.05 * SR)); j = (j + 1) % N; }
  };
  // sáo trúc: sóng sin có rung nhẹ, lên xuống mềm
  const sao = (bd, f, dai, to) => {
    const i0 = Math.floor(bd * SR), len = Math.min(n - i0, Math.floor(dai * SR)); let ph = 0;
    for (let k = 0; k < len; k++) { const tt = k / SR, env = Math.min(1, tt / 0.25) * Math.min(1, (dai - tt) / 0.4), vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * tt) * Math.min(1, tt / 0.5);
      ph += (2 * Math.PI * f * vib) / SR; out[i0 + k] += to * env * (Math.sin(ph) + 0.18 * Math.sin(2 * ph)); }
  };
  // mõ: tiếng gõ gỗ ngắn
  const mo = (bd, to) => { const i0 = Math.floor(bd * SR), len = Math.min(n - i0, Math.floor(0.09 * SR)); for (let k = 0; k < len; k++) { const tt = k / SR; out[i0 + k] += to * Math.exp(-tt * 55) * Math.sin(2 * Math.PI * 820 * tt); } };
  let vt = 6; // vị trí giai điệu trong NGU_CUNG
  for (let o = 0, gio = 0.4; gio < giay - 1; o++) {
    const o8 = o % 8;
    // trầm: Sol ở phách 1, Rê ở phách 3
    if (o % 4 === 0) gay(gio, o % 8 === 0 ? 98.0 : 146.83, 2.6, 0.32);
    if (o % 2 === 0) mo(gio, o % 4 === 0 ? 0.10 : 0.06);
    // giai điệu đàn tranh: đi từng bậc, cuối câu (phách 8) về Sol hoặc Rê
    const nghi = o8 !== 7 && ngauNhien() < 0.18;
    if (!nghi) {
      if (o8 === 7) vt = ngauNhien() < 0.6 ? 5 : 3; else { vt += Math.round((ngauNhien() - 0.5) * 3.2); vt = Math.max(3, Math.min(9, vt)); }
      gay(gio, NGU_CUNG[vt], 1.8, 0.42);
      if (ngauNhien() < 0.3 && o8 !== 7) gay(gio + nhip / 2, NGU_CUNG[Math.max(3, Math.min(9, vt + (ngauNhien() < 0.5 ? 1 : -1)))], 1.2, 0.3); // nốt luyến
    }
    // sáo: nốt dài mỗi 4 phách, thấp hơn giai điệu
    if (o % 4 === 0) sao(gio, NGU_CUNG[[0, 1, 3, 2][(o / 4) % 4]] * 2, nhip * 3.8, 0.10);
    gio += nhip;
  }
  let dinh = 0; for (let k = 0; k < n; k++) dinh = Math.max(dinh, Math.abs(out[k]));
  if (dinh > 0) for (let k = 0; k < n; k++) out[k] /= dinh;
  return out;
}

function tronTieng(kb, giay) {
  const n = Math.ceil(giay * SR), giongTr = new Float32Array(n), coLoi = new Uint8Array(n);
  for (const g of kb.giong) {
    const pcm = giaiMa(g.tep), i0 = Math.floor(g.luc * SR);
    for (let k = 0; k < pcm.length && i0 + k < n; k++) { giongTr[i0 + k] += pcm[k]; }
    const a = Math.max(0, i0 - Math.floor(0.3 * SR)), b = Math.min(n, i0 + pcm.length + Math.floor(0.3 * SR));
    for (let k = a; k < b; k++) coLoi[k] = 1;
  }
  const nhac = soanNhac(giay, 1000 + kb.id * 7);
  // nhạc: 0,30 khi không có lời, 0,05 khi có lời (thấp hơn ~16 dB); đổi mượt trong 0,4 giây; vào/ra dần
  const out = new Float32Array(n); let g = 0.3; const buoc = 1 / (0.4 * SR);
  for (let k = 0; k < n; k++) {
    const dich = coLoi[k] ? 0.05 : 0.3; g += Math.max(-buoc, Math.min(buoc, dich - g));
    const vao = Math.min(1, k / (1.0 * SR)), ra = Math.min(1, (n - k) / (2.5 * SR));
    out[k] = giongTr[k] * 0.95 + nhac[k] * g * vao * ra;
  }
  let dinh = 0; for (let k = 0; k < n; k++) dinh = Math.max(dinh, Math.abs(out[k]));
  const he = dinh > 0.97 ? 0.97 / dinh : 1;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let k = 0; k < n; k++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(out[k] * he * 32767))), 44 + k * 2);
  return buf;
}

/* ── phụ đề .vtt ── */
const tg = (x) => { x = Math.max(0, x); const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), s = x % 60; return `${pad(h)}:${pad(m)}:${s.toFixed(3).padStart(6, '0')}`; };
const vtt = (cues) => 'WEBVTT\n\n' + cues.filter((c) => c.chu).map((c, i) => `${i + 1}\n${tg(c.bd)} --> ${tg(c.kt - 0.04)}\n${c.chu}\n`).join('\n');

/* ── Playwright ── */
async function napPlaywright() {
  const thu = [process.env.PLAYWRIGHT, 'playwright', '/opt/node22/lib/node_modules/playwright'].filter(Boolean);
  const req = createRequire(import.meta.url);
  for (const p of thu) { try { return req(p); } catch (e) { /* thử tiếp */ } }
  throw new Error('Chưa có Playwright. Cài: npm i -D playwright && npx playwright install chromium (hoặc đặt PLAYWRIGHT=…)');
}
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
async function moKhung(browser) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    let goc = null;
    if (u.hostname === 'kho.local') goc = GOC; else if (u.hostname === 'mau.cvcec.org' && process.env.MAU_CHUNG) goc = process.env.MAU_CHUNG;
    if (!goc) return u.hostname === 'mau.cvcec.org' ? route.continue() : route.fulfill({ status: 404, body: '' });
    const f = path.join(goc, decodeURIComponent(u.pathname));
    if (!f.startsWith(goc) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  page.on('pageerror', (e) => console.warn('  lỗi trang dựng:', String(e)));
  await page.goto('http://kho.local/tools/video/khung.html');
  return page;
}

async function dung(browser, id) {
  const t = TRUYEN[id]; if (!t) throw new Error('Không có truyện Ngày ' + id);
  const fEn = path.join(GOC, `tools/video/en/t${pad(id)}.json`);
  const en = fs.existsSync(fEn) ? JSON.parse(fs.readFileSync(fEn, 'utf8')) : (console.warn(`  Chưa có ${path.relative(GOC, fEn)}: phụ đề tiếng Anh chỉ có tên và thông điệp.`), { title: '', msg: t.msgEn });
  const kb = kichBan(t, en); kb.id = id;
  const giay = den ? Math.min(den, kb.tong) : kb.tong;
  console.log(`Ngày ${id} – ${t.title}: ${kb.tong.toFixed(1)} giây, ${kb.doan.length} đoạn${kb.thieu.length ? `; chờ ${kb.thieu.length} tệp giọng Trâu Con` : ''}`);
  fs.mkdirSync(RA, { recursive: true });
  const ten = den ? `t${pad(id)}-thu` : `t${pad(id)}`;
  const tam = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'dung-video-'));
  const wav = path.join(tam, 'tieng.wav');
  fs.writeFileSync(wav, tronTieng(kb, giay));

  const page = await moKhung(browser);
  await page.evaluate((k) => { window.KB = k; }, { truyen: { id: t.id, title: t.title, cast: t.cast || {} }, doan: kb.doan.map(({ en: _e, ...d }) => d), tong: kb.tong });
  await page.evaluate(() => window.chuanBi());
  // phông của bộ mẫu (Nunito, Baloo 2, Andika) phải nạp thật; thiếu thì dừng, không dựng bằng phông dự phòng
  const phong = await page.evaluate(async () => {
    const can = [['800 40px "Baloo 2"'], ['700 34px "Andika"'], ['800 24px "Nunito"'], ['700 20px "Nunito"']];
    await Promise.all(can.map(([f]) => document.fonts.load(f, 'Sự tích Trâu Con').catch(() => null)));
    await document.fonts.ready;
    const da = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
    return ['Baloo 2', 'Andika', 'Nunito'].filter((x) => !da.has(x));
  });
  if (phong.length) throw new Error(`Chưa nạp được phông bộ mẫu: ${phong.join(', ')}. Đặt MAU_CHUNG=/đường/dẫn/mau-chung (bản có v1/phong/) rồi chạy lại.`);
  const san = await page.$('#san');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', String(FPS * 4),
    '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-shortest', '-movflags', '+faststart', path.join(RA, ten + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const xong = new Promise((ok, loi) => ff.on('close', (c) => (c === 0 ? ok() : loi(new Error('ffmpeg lỗi ' + c)))));
  const tongKhung = Math.ceil(giay * FPS);
  for (let k = 0; k < tongKhung; k++) {
    await page.evaluate((g) => window.ve(g), k / FPS);
    const anh = await san.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(anh)) await new Promise((ok) => ff.stdin.once('drain', ok));
    if (k % (FPS * 10) === 0) process.stdout.write(`  ${Math.round((k / tongKhung) * 100)}%\r`);
  }
  ff.stdin.end(); await xong;
  // ảnh bìa: giữa đoạn mở đầu
  const moDau = kb.doan[0];
  await page.evaluate((g) => window.ve(g), Math.min(moDau.kt - 0.3, moDau.bd + 2.2));
  await san.screenshot({ type: 'jpeg', quality: 82, path: path.join(RA, ten + '.jpg') });
  await page.close();
  fs.rmSync(tam, { recursive: true, force: true });
  // phụ đề
  fs.writeFileSync(path.join(RA, ten + '.vi.vtt'), vtt(kb.doan.flatMap((d) => d.cau)));
  fs.writeFileSync(path.join(RA, ten + '.en.vtt'), vtt(kb.doan.flatMap((d) => d.en || [])));
  const mb = fs.statSync(path.join(RA, ten + '.mp4')).size / 1048576;
  console.log(`  → video/${ten}.mp4  ${mb.toFixed(1)} MB`);
  if (mb >= 25) throw new Error(`video/${ten}.mp4 nặng ${mb.toFixed(1)} MB, vượt 25 MB (quy tắc 10): tăng crf hoặc giảm kích thước.`);
  return { id, ten, giay: Math.round(kb.tong), mb, thieu: kb.thieu };
}

function ghiDanhSach(kq) {
  const f = path.join(RA, 'danh-sach.js');
  let ds = {};
  if (fs.existsSync(f)) { const m = fs.readFileSync(f, 'utf8').match(/window\.VIDEO_TRUYEN = (\{[\s\S]*\});/); if (m) ds = JSON.parse(m[1]); }
  for (const r of kq) {
    const v = Date.now().toString(36).slice(-6);
    ds[r.id] = { mp4: `video/${r.ten}.mp4?v=${v}`, poster: `video/${r.ten}.jpg?v=${v}`, vi: `video/${r.ten}.vi.vtt?v=${v}`, en: `video/${r.ten}.en.vtt?v=${v}`, giay: r.giay, mb: +r.mb.toFixed(1), choGiong: r.thieu.map((x) => path.basename(x)) };
  }
  const sx = Object.fromEntries(Object.keys(ds).sort((a, b) => a - b).map((k) => [k, ds[k]]));
  fs.writeFileSync(f, `/* Video kể chuyện – tạo bằng tools/dung-video.mjs, đừng sửa tay.
   choGiong: tệp giọng Trâu Con chưa có (lời mở đầu, thẻ nhân vật, lời chen vào); có tệp rồi thì chạy lại công cụ. */
window.VIDEO_TRUYEN = ${JSON.stringify(sx, null, 1)};
`);
}

const pw = await napPlaywright();
const browser = await pw.chromium.launch();
const kq = [];
try { for (const id of ids) kq.push(await dung(browser, id)); }
finally { await browser.close(); }
if (!den) ghiDanhSach(kq);
console.log('Xong.');
