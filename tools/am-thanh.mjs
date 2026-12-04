// Tạo AM-THANH.md: danh sách câu cần ghi âm cho từng truyện, và bổ sung câu còn thiếu vào giong-ai/can-doc.tsv
// (robot giong-ai đọc dần; dòng đã có trong can-doc.tsv giữ nguyên thứ tự, câu mới thêm ở cuối).
// Chạy: node tools/am-thanh.mjs
// Tên tệp: tNN-p00 tên truyện · tNN-pKK trang KK · tNN-thong-diep thông điệp
//          tNN-mo-dau lời mở đầu của Trâu Con (phần Nhân vật, video) · tNN-nvK thẻ nhân vật K (tên + giới thiệu)
//          tNN-pKK-tc lời Trâu Con chen vào ở trang KK (thêm 04-12-2026)
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['truyen-01-10.js', 'truyen-11-20.js', 'truyen-21-30.js']) vm.runInContext(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx);
const plain = (s) => s.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1');
const pad = (n) => String(n).padStart(2, '0');
const sach = (s) => String(s).normalize('NFC').replace(/\s+/g, ' ').trim();
// Câu đọc của thẻ nhân vật (app.js dùng cùng công thức): "Tên. Lời giới thiệu."
export const cauNhanVat = (c) => sach(`${c[0]}. ${c[2]}`);
const dong = []; // [tep, chu, nhom, cach]
let out = '# Danh sách ghi âm — Trâu Con Kể Chuyện\n\nĐặt file .mp3 vào thư mục `audio/`, đúng tên ở cột đầu. Trang sẽ tự dùng file ghi âm; trang nào chưa có file thì dùng giọng đọc có sẵn của máy.\n\nTừ 04-12-2026 có thêm lời Trâu Con (mở đầu, chen vào trang) và thẻ nhân vật: dùng ở nút loa của thẻ nhân vật và trong video kể chuyện (`tools/dung-video.mjs` tự chèn khi tệp đã có).\n\n';
for (const t of ctx.window.TRUYEN.sort((a, b) => a.id - b.id)) {
  const id = pad(t.id), nhom = `Ngày ${t.id}: ${t.title}`;
  const them = (tep, chu, cach) => { out += `| ${tep} | ${sach(chu).replace(/\|/g, '/')} |\n`; dong.push([`audio/${tep}`, sach(chu), nhom, cach]); };
  out += `## ${nhom}\n\n| File | Lời đọc |\n|---|---|\n`;
  them(`t${id}-p00.mp3`, t.title, 'truyen');
  t.pages.forEach((p, i) => them(`t${id}-p${pad(i + 1)}.mp3`, plain(p[2]), 'truyen'));
  them(`t${id}-thong-diep.mp3`, t.msg, 'truyen');
  if (t.hook) them(`t${id}-mo-dau.mp3`, t.hook, '');
  t.chars.forEach((c, i) => them(`t${id}-nv${i + 1}.mp3`, cauNhanVat(c), ''));
  t.pages.forEach((p, i) => { if (p[3]) them(`t${id}-p${pad(i + 1)}-tc.mp3`, p[3], ''); });
  out += '\n';
}
fs.writeFileSync(new URL('../AM-THANH.md', import.meta.url), out);
// can-doc.tsv: giữ dòng cũ, thêm dòng mới
const tsv = new URL('../giong-ai/can-doc.tsv', import.meta.url);
const cu = fs.readFileSync(tsv, 'utf8').replace(/\n+$/, '').split('\n');
const daCo = new Set(cu.slice(1).map((l) => l.split('\t')[0]));
const moi = dong.filter((d) => !daCo.has(d[0]));
if (moi.length) fs.writeFileSync(tsv, cu.concat(moi.map((d) => d.join('\t'))).join('\n') + '\n');
console.log(`Đã tạo AM-THANH.md (${dong.length} câu); thêm ${moi.length} câu mới vào giong-ai/can-doc.tsv`);
