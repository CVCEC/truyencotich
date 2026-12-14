/* Trâu Con Kể Chuyện — ứng dụng (không cần thư viện ngoài)
   Trang: #trang-dau · #ba-muoi-ngay · #so-tu · #t01 … #t30 (thêm -doc, -xep… để mở thẳng một phần)
   Song ngữ (29-11-2026): ngôn ngữ giao diện do bộ mẫu quyết định (TTV.ngonNgu(): "vi" | "en").
   Chế độ English: mọi lời hướng dẫn, nút, thông báo là tiếng Anh; lời truyện, từ cần nhớ, câu hỏi về truyện giữ tiếng Việt (lang="vi"). */
(function () {
  'use strict';
  const ART = window.ART;
  const ALL = (window.TRUYEN || []).slice().sort((a, b) => a.id - b.id);
  const byId = Object.fromEntries(ALL.map((t) => [t.id, t]));
  const app = document.getElementById('app');
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const IMG = (n) => `assets/trau-${n}.png`;

  /* ── ngôn ngữ: bộ mẫu chưa nạp (defer) thì đọc khoá của bộ mẫu (chỉ đọc, không ghi) ── */
  const EN = () => {
    if (window.TTV && TTV.ngonNgu) return TTV.ngonNgu() === 'en';
    try { return localStorage.getItem('ttv-ngon-ngu') === 'en'; } catch (e) { return false; }
  };
  const T = (vi, en) => (EN() ? en : vi);
  const VI = (html, tag = 'span') => `<${tag} lang="vi">${html}</${tag}>`; // nội dung bài học luôn tiếng Việt

  const GENRE = { 'Cổ tích': '', 'Truyền thuyết': 'tt', 'Ngụ ngôn': 'nn', 'Truyện cười': 'nn' };
  const GENRE_EN = { 'Cổ tích': 'Folk tale', 'Truyền thuyết': 'Legend', 'Ngụ ngôn': 'Fable', 'Truyện cười': 'Funny story' };
  const genreName = (g) => (EN() ? GENRE_EN[g] || g : g);
  // [mã, nhãn tiếng Việt, tiêu đề tiếng Anh, nhãn tab tiếng Anh ngắn]
  const STEPS = [
    ['nv', 'Nhân vật', 'Meet the characters', 'Characters'], ['doc', 'Đọc truyện', 'Read the flip book', 'Read'], ['td', 'Thông điệp', 'The message', 'Message'], ['xep', 'Xếp tranh', 'Put the pictures in order', 'Order'],
    ['do', 'Đố từ', 'Word quiz', 'Word quiz'], ['dien', 'Điền từ', 'Fill in the gap', 'Fill in'], ['th', 'Tình huống', 'What would you do?', 'Situations'], ['sn', 'Suy ngẫm', 'Think and write', 'Reflect']
  ];
  const stepName = (s) => T(s[1], s[3]);
  const STAR = ['doc', 'xep', 'do', 'dien', 'th', 'sn'];

  /* ── lưu tiến độ trên máy (khoá traucon-kc:… giữ nguyên) ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('traucon-kc:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('traucon-kc:' + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  // S.en (khoá traucon-kc:en) được giữ nguyên để không mất dữ liệu cũ; từ 29-11-2026 lời tiếng Anh theo TTV.ngonNgu().
  const S = { prog: store.get('prog', {}), words: store.get('words', {}), notes: store.get('notes', {}), sound: store.get('sound', true), en: store.get('en', false) };
  const save = () => { ['prog', 'words', 'notes', 'sound', 'en'].forEach((k) => store.set(k, S[k])); updateTop(); };
  const starsOf = (id) => STAR.filter((k) => S.prog[id] && S.prog[id][k]).length;
  const isDone = (id) => starsOf(id) === STAR.length;
  const totalStars = () => ALL.reduce((a, t) => a + starsOf(t.id), 0);
  /* ── học thử (khách chưa đăng nhập): cổng báo chế độ qua bộ mẫu chung; bài thử là Ngày 1 (mã "t01") ── */
  const BAI_THU = 1;
  const laHocThu = () => !!(window.TTV && window.TTV.cheDoHoc && window.TTV.cheDoHoc() === 'thu');
  // Trả false khi khách mở truyện khác bài thử: bộ mẫu tự hiện màn "Bạn đã học thử xong một bài!"
  const choPhep = (id) => !(window.TTV && window.TTV.choPhepBai) || window.TTV.choPhepBai('t' + pad(id));
  const todayStory = () => (laHocThu() ? byId[BAI_THU] : null) || ALL.find((t) => !isDone(t.id)) || ALL[ALL.length - 1];
  function award(t, k) {
    const p = (S.prog[t.id] = S.prog[t.id] || {});
    if (p[k]) return false;
    p[k] = 1; save(); sfx.win();
    if (isDone(t.id)) { confetti(70); toast(T(`Các bạn đã hoàn thành Ngày ${t.id}! Giỏi quá!`, `You finished Day ${t.id}! Well done!`)); } else { confetti(28); toast(T('Các bạn được thêm một ngôi sao!', 'You earned a star!')); }
    document.querySelectorAll('.steps a').forEach((a) => { if (S.prog[t.id][a.dataset.k]) a.classList.add('done'); });
    const hs = document.getElementById('head-stars'); if (hs) hs.innerHTML = starRow(starsOf(t.id));
    return true;
  }

  /* ── biểu tượng ── */
  const ICON = {
    star: (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#F2BE4A' : '#ECE4D6'}" stroke="${on ? '#B07A22' : '#CFC3AE'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    redo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
    slow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16.5c1-4.5 4.5-7.5 8.5-7.5s6.5 2.7 7 6h1.8a1.7 1.7 0 0 1 0 3.4H4.2A1.2 1.2 0 0 1 3 16.5z" fill="currentColor"/><circle cx="20.2" cy="11.6" r="1.8" fill="currentColor"/><path d="M7 18.5v2M15 18.5v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    film: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/></svg>'
  };
  const starRow = (n) => `<span class="stars" role="img" aria-label="${T(`${n} trên ${STAR.length} ngôi sao`, `${n} of ${STAR.length} stars`)}">${STAR.map((_, i) => ICON.star(i < n)).join('')}</span>`;
  const genreTag = (t) => `<span class="tag ${GENRE[t.genre] || ''}">${esc(genreName(t.genre))}</span>`;
  const TRAU_ALT = () => T('Trâu Con', 'Little Buffalo');
  /* Bong bóng lời Trâu Con. vi, en là HTML. Chế độ English: chỉ hiện "en".
     giuVi = true (lời giới thiệu truyện): vẫn hiện câu tiếng Việt, kèm lời giải thích tiếng Anh. */
  const trau = (pose, vi, en, big, giuVi) => {
    let body;
    if (!EN()) body = `<p>${vi}</p>`;
    else if (giuVi) body = `<p lang="vi">${vi}</p>${en ? `<p class="en">${en}</p>` : ''}`;
    else body = en ? `<p>${en}</p>` : `<p lang="vi">${vi}</p>`;
    return `<div class="trau-say${big ? ' big' : ''}"><img src="${IMG(pose)}" alt="${TRAU_ALT()}"><div class="bub">${body}</div></div>`;
  };

  /* ── lời Trâu Con (luôn xưng "mình", gọi "các bạn") ── */
  const SAY = {
    ok: ['Đúng rồi! Giỏi quá!', 'Đúng rồi! Mình biết các bạn làm được mà!', 'Đúng rồi! Các bạn nhớ truyện giỏi ghê!', 'Đúng rồi! Mình vui quá đi!'],
    bad: ['Thử lại nhé! Mình tin các bạn!', 'Thử lại nhé! Các bạn nghĩ thêm chút nữa.', 'Thử lại nhé! Các bạn đọc lại thật chậm rồi chọn.']
  };
  const SAY_EN = {
    ok: ['Correct! Well done!', 'Correct! I knew you could do it!', 'Correct! You remember the story so well!', 'Correct! That makes me so happy!'],
    bad: ['Try again! I believe in you!', 'Try again! Think a little more.', 'Try again! Read it again slowly, then choose.']
  };

  /* ── âm thanh nhỏ ── */
  let actx;
  function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09, vol = 0.16) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + 0.01;
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * gap); g.gain.exponentialRampToValueAtTime(vol, t0 + i * gap + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * gap + dur);
        o.connect(g); g.connect(actx.destination); o.start(t0 + i * gap); o.stop(t0 + i * gap + dur + 0.05);
      });
    } catch (e) { /* không có âm thanh */ }
  }
  const sfx = { ok: () => tone([660, 880]), bad: () => tone([240, 190], 0.2, 'triangle'), flip: () => tone([420, 560], 0.07, 'triangle', 0.05, 0.08), win: () => tone([523, 659, 784, 1047], 0.2, 'sine', 0.12), pop: () => tone([720, 960], 0.08, 'sine', 0.06, 0.12) };

  /* ── đọc to: ưu tiên file ghi âm (giọng VieNeu tạm hoặc bản thu người thật) trong audio/, chưa có thì giọng tiếng Việt của máy (ngoại lệ tạm thời của kho này).
        Từ 17-11-2026 đi qua bộ mẫu: TTV.phat({ tep, chu }) phát tệp, tệp lỗi thì bộ mẫu đọc "chu" bằng giọng máy.
        Trang không gọi speechSynthesis trực tiếp; dừng đọc bằng TTV.giong.dung(). Lời đọc luôn là tiếng Việt. ── */
  let player = null;
  const missing = new Set(); // tệp đã biết là chưa có: lần chạm sau đọc thẳng bằng giọng máy (iPad chặn đọc khi trễ sau cú chạm)
  const ttvPhat = (muc) => { const M = window.TTV; if (!M) return null; if (M.phat) return M.phat(muc); return M.giong && M.giong.phat ? M.giong.phat(muc) : null; };
  const CHUA_DOC = () => T('Trâu Con chưa đọc to được. Các bạn đọc to cùng bố mẹ nhé!', 'Little Buffalo can\'t read aloud right now. Try reading it aloud with a grown-up or a friend!');
  function stopSpeak() {
    try { if (player) { player.pause(); player = null; } } catch (e) { /* bỏ qua */ }
    try { if (window.TTV && TTV.giong && TTV.giong.dung) TTV.giong.dung(); } catch (e) { /* bỏ qua */ }
  }
  function speak(text, file) {
    docDung();
    stopSpeak();
    const tep = file && !missing.has(file) ? file : '';
    if (tep) { // dò xem tệp có không, để ghi nhớ tệp thiếu
      const thu = new Audio(); thu.preload = 'metadata';
      thu.addEventListener('error', () => missing.add(tep), { once: true });
      thu.src = tep;
    }
    if (ttvPhat(tep ? { tep, chu: text } : { chu: text })) return;
    // bộ mẫu chưa nạp: chỉ phát được tệp ghi âm
    if (!tep) { toast(CHUA_DOC()); return; }
    const a = new Audio(tep); player = a;
    let baoLoi = false;
    const loi = () => { if (baoLoi) return; baoLoi = true; missing.add(tep); if (player === a) toast(CHUA_DOC()); };
    a.addEventListener('error', loi, { once: true });
    a.play().catch(loi);
  }

  /* ── ghi kết quả học lên cổng (bộ mẫu gửi; không tạo khoá localStorage mới). Mỗi phần có sao là một hoạt động. ── */
  let batDauPhan = Date.now();
  const saoTheoTiLe = (d, m) => { const r = m ? d / m : 0; return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0; };
  /* Kết quả từng câu (từ 26-11-2026): cau = [{ ma, tu, dung, mang, loi }], tối đa 40 câu.
     "tu" luôn là từ/câu ĐÍCH lấy từ dữ liệu truyện, không bao giờ là chữ học sinh gõ. Bộ mẫu cũ bỏ qua trường này. */
  const tuDich = (s) => { s = String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim(); return s.length > 30 ? s.slice(0, 29).trim() + '…' : s; };
  const doanLoi = (dapAn, chon, macDinh) => { let l = null; try { l = window.TTV && TTV.loaiLoi ? TTV.loaiLoi(dapAn, chon) : null; } catch (e) { /* bỏ qua */ } return l || macDinh; };
  function ghiKQ(t, k, diem, toiDa, cau) {
    try {
      if (!window.TTV || !TTV.ghiKetQua) return;
      const kq = { bai: 't' + pad(t.id), hoatDong: k, soTroChoi: STAR.length, diem, diemToiDa: toiDa, sao: saoTheoTiLe(diem, toiDa), thoiGianGiay: Math.round((Date.now() - batDauPhan) / 1000) };
      if (cau && cau.length) kq.cau = cau.slice(0, 40);
      TTV.ghiKetQua(kq);
    } catch (e) { /* bỏ qua */ }
  }

  /* ── Nghe cả truyện (CVCEC 04-12-2026): tự đọc lần lượt tên truyện và từng trang, tô sáng đoạn đang đọc, tự lật và cuộn.
        Tạm dừng / Tiếp tục; "Đọc chậm": tệp giọng phát playbackRate 0.8 giữ cao độ (preservesPitch),
        trang chưa có tệp thì bộ mẫu đọc bằng giọng máy với tốc độ thấp: TTV.phat({ chu }, { toc }).
        Chỉ bắt đầu khi người học bấm nút (một thẻ <audio> dùng lại cho cả truyện, để iPad cho phát tiếp).
        Tốc độ đọc chỉ nhớ trong lúc mở trang (không thêm khoá localStorage). ── */
  const TOC_CHAM = 0.8, TOC_MAY = 0.85, TOC_MAY_CHAM = 0.62;
  const doc = { on: false, paused: false, t: null, p: 0, am: null, may: false, token: 0, cham: false };
  const docFile = (t, p) => (p === 0 ? `audio/t${pad(t.id)}-p00.mp3` : audioFile(t, p));
  const docChu = (t, p) => (p === 0 ? t.title : plain(t.pages[p - 1][2]));
  const datToc = (a) => { if (!a) return; const r = doc.cham ? TOC_CHAM : 1; try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) { /* bỏ qua */ } try { a.defaultPlaybackRate = r; a.playbackRate = r; } catch (e) { /* bỏ qua */ } };
  function docDung() {
    if (!doc.on) return;
    doc.on = false; doc.paused = false; doc.token++;
    try { if (doc.am) doc.am.pause(); } catch (e) { /* bỏ qua */ }
    if (doc.may) { doc.may = false; try { if (window.TTV && TTV.giong && TTV.giong.dung) TTV.giong.dung(); } catch (e) { /* bỏ qua */ } }
    document.querySelectorAll('.dang-doc').forEach((x) => x.classList.remove('dang-doc'));
    veNutDoc();
  }
  function docBatDau(t) {
    stopSpeak();
    if (!doc.am) { doc.am = new Audio(); doc.am.preload = 'auto'; }
    // mở khoá phát trên iPad ngay trong cú chạm (thẻ <audio> này dùng lại cho mọi trang)
    try { doc.am.muted = true; const pr = doc.am.play(); if (pr && pr.catch) pr.catch(() => {}); doc.am.pause(); doc.am.muted = false; } catch (e) { /* bỏ qua */ }
    doc.on = true; doc.paused = false; doc.t = t;
    const p = cur.page >= 1 && cur.page <= t.pages.length ? cur.page : 0;
    docTrang(t, p);
  }
  function docTrang(t, p) {
    if (!doc.on || doc.t !== t || !cur || cur.t !== t) return docDung();
    const tk = ++doc.token;
    doc.p = p;
    if (p > t.pages.length) { doc.on = false; veNutDoc(); turn(t, lastPage(t), true); return; }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const daDung = cur.page === p;
    if (!daDung) turn(t, p, true);
    toDoan();
    veNutDoc();
    setTimeout(() => { if (tk === doc.token && doc.on && !doc.paused) docPhat(t, p, tk); }, daDung || reduce ? 120 : 760);
  }
  function docPhat(t, p, tk) {
    const tiep = () => { if (tk !== doc.token || !doc.on || doc.paused) return; setTimeout(() => { if (tk === doc.token && doc.on && !doc.paused) docTrang(t, p + 1); }, 450); };
    const may = () => {
      if (tk !== doc.token) return;
      const M = window.TTV;
      if (!M || !(M.phat || (M.giong && M.giong.doc))) { toast(CHUA_DOC()); docDung(); return; }
      doc.may = true;
      const opt = { toc: doc.cham ? TOC_MAY_CHAM : TOC_MAY };
      const pr = M.phat ? M.phat({ chu: docChu(t, p) }, opt) : M.giong.doc(docChu(t, p), opt);
      Promise.resolve(pr).then((ok) => { if (tk !== doc.token) return; doc.may = false; if (ok === false) { toast(CHUA_DOC()); docDung(); } else tiep(); });
    };
    const f = docFile(t, p);
    if (missing.has(f)) { may(); return; }
    const a = doc.am;
    a.onended = () => { if (tk === doc.token) tiep(); };
    a.onerror = () => { if (tk !== doc.token) return; missing.add(f); may(); };
    a.src = f; datToc(a);
    const pr = a.play();
    if (pr && pr.catch) pr.catch((e) => { if (tk !== doc.token || (e && e.name === 'AbortError')) return; missing.add(f); may(); });
  }
  function docTamDung() {
    if (!doc.on) return;
    if (!doc.paused) {
      doc.paused = true;
      if (doc.may) { doc.may = false; doc.token++; try { TTV.giong.dung(); } catch (e) { /* bỏ qua */ } } // giọng máy: tiếp tục thì đọc lại trang này
      else { try { doc.am.pause(); } catch (e) { /* bỏ qua */ } }
    } else {
      doc.paused = false;
      const a = doc.am, f = docFile(doc.t, doc.p);
      if (a && a.src && a.src.endsWith(f) && a.ended) docTrang(doc.t, doc.p + 1); // dừng đúng lúc chuyển trang
      else if (a && a.src && a.src.endsWith(f) && a.currentTime > 0 && !missing.has(f)) { datToc(a); const pr = a.play(); if (pr && pr.catch) pr.catch(() => docTrang(doc.t, doc.p)); }
      else docTrang(doc.t, doc.p);
    }
    veNutDoc();
  }
  function toDoan() {
    document.querySelectorAll('.dang-doc').forEach((x) => x.classList.remove('dang-doc'));
    if (!doc.on) return;
    const s = document.querySelector('#book .sheet:not(.leave):not(.enter)');
    const el = s && (s.querySelector('.story-text') || s.querySelector('h2'));
    if (!el) return;
    el.classList.add('dang-doc');
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - 20) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  const nutDocHtml = () => {
    const lbl = !doc.on ? T('Nghe cả truyện', 'Listen to the whole story') : doc.paused ? T('Tiếp tục', 'Resume') : T('Tạm dừng', 'Pause');
    return `${doc.on && !doc.paused ? ICON.pause : ICON.play}<span>${lbl}</span>`;
  };
  function veNutDoc() {
    const b = document.querySelector('[data-act="doc-ca"]');
    if (b) { b.innerHTML = nutDocHtml(); b.setAttribute('aria-pressed', doc.on && !doc.paused ? 'true' : 'false'); b.classList.toggle('primary', !doc.on || doc.paused); }
    const c = document.querySelector('[data-act="doc-cham"]');
    if (c) c.setAttribute('aria-pressed', doc.cham ? 'true' : 'false');
  }

  /* ── Video kể chuyện (thí điểm 04-12-2026): video/danh-sach.js (window.VIDEO_TRUYEN, tạo bằng tools/dung-video.mjs).
        Nút chỉ hiện khi truyện có video. Không tự phát, không nút tải về; phụ đề .vtt tiếng Việt và tiếng Anh. ── */
  const videoOf = (t) => (window.VIDEO_TRUYEN || {})[t.id] || null;
  const nutVideo = (t, cls = '') => (videoOf(t) ? `<button type="button" class="btn ${cls} nut-video" data-act="xem-video">${ICON.film}<span>${T('Xem video kể chuyện', 'Watch the story video')}</span></button>` : '');
  let videoMo = null;
  function moVideo(t, nut) {
    const v = videoOf(t); if (!v) return;
    docDung(); stopSpeak(); closePop();
    dongVideo();
    const en = EN();
    const hop = document.createElement('div');
    hop.className = 'video-pop'; hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-modal', 'true'); hop.setAttribute('aria-labelledby', 'video-tieu-de');
    hop.innerHTML = `<div class="video-hop">
        <div class="video-dau"><h2 id="video-tieu-de"><span>${T('Video kể chuyện', 'Story video')} · </span><span lang="vi">${esc(t.title)}</span></h2>
          <button type="button" class="video-x" data-act="dong-video" aria-label="${T('Đóng video', 'Close video')}">×</button></div>
        <video controls playsinline preload="metadata" controlsList="nodownload noplaybackrate" disablePictureInPicture disableRemotePlayback poster="${esc(v.poster)}">
          <source src="${esc(v.mp4)}" type="video/mp4">
          <track kind="subtitles" srclang="vi" label="Tiếng Việt" src="${esc(v.vi)}">
          <track kind="subtitles" srclang="en" label="English" src="${esc(v.en)}"${en ? ' default' : ''}>
        </video>
        <p class="video-chu">${T('Phụ đề tiếng Việt có sẵn trong video. Bấm CC để xem phụ đề tiếng Anh.', 'Vietnamese subtitles are in the picture. English subtitles are on (CC button).')}</p>
      </div>`;
    document.body.appendChild(hop);
    const vid = hop.querySelector('video');
    vid.addEventListener('contextmenu', (e) => e.preventDefault());
    // EN: bật sẵn phụ đề tiếng Anh; VI: phụ đề đã nằm trong hình nên tắt track
    const datTrack = () => { try { [...vid.textTracks].forEach((tr) => { tr.mode = en && tr.language === 'en' ? 'showing' : 'disabled'; }); } catch (e) { /* bỏ qua */ } };
    datTrack(); vid.addEventListener('loadedmetadata', datTrack, { once: true });
    hop.addEventListener('click', (e) => { if (e.target === hop) dongVideo(); });
    videoMo = { hop, nut };
    hop.querySelector('.video-x').focus();
  }
  function dongVideo() {
    if (!videoMo) return;
    const { hop, nut } = videoMo; videoMo = null;
    try { hop.querySelector('video').pause(); } catch (e) { /* bỏ qua */ }
    hop.remove();
    if (nut && document.body.contains(nut)) nut.focus();
  }

  let toastT;
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200); }
  function confetti(n = 36) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['var(--straw)', 'var(--leaf)', 'var(--peach)', 'var(--g-tt)', '#7FB3D9', '#F6D36B'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = rand(cols); c.style.animationDelay = Math.random() * 0.4 + 's'; c.style.animationDuration = 1.2 + Math.random() * 0.9 + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 2600);
    }
  }

  /* ── chữ trong truyện: [[từ]] hoặc [[Từ|từ]] là từ cần nhớ ── */
  const MARK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  const keyOf = (t, surface, key) => { const k = key || surface; return t.words[k] ? k : (t.words[k.toLowerCase()] ? k.toLowerCase() : k); };
  const plain = (s) => s.replace(MARK, (_, a) => a);
  const marked = (t, s) => esc(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<button type="button" class="w" data-w="${esc(keyOf(t, a, b))}" aria-expanded="false">${a}</button>`);
  const pageWords = (t, s) => { const out = []; s.replace(MARK, (_, a, b) => { const k = keyOf(t, a, b); if (!out.includes(k)) out.push(k); }); return out; };
  const sentences = (s) => (s.match(/[^.!?…]+[.!?…]+["”»]?|[^.!?…]+$/g) || [s]).map((x) => x.trim()).filter(Boolean);
  const audioFile = (t, p) => `audio/t${pad(t.id)}-p${pad(p)}.mp3`;
  const castOf = (t) => t.cast || {};

  /* ── chữ cố định trong index.html: data-t (chữ), data-t-title, data-t-aria ── */
  const STR = {
    'nav-label': ['Mục chính', 'Main menu'],
    'nav-home': ['Trang đầu', 'Home'],
    'nav-30': ['30 ngày kể chuyện', '30 days of stories'],
    'nav-words': ['Sổ từ của em', 'My word book'],
    'stars-title': ['Ngôi sao các bạn đã có', 'Stars you have earned'],
    'terms-title': ['Lưu ý về sử dụng tài liệu', 'Terms of use'],
    'foot-back': ['‹ Về Trường Tiếng Việt Của Em', '‹ Back to Trường Tiếng Việt Của Em'],
    'foot-terms': ['Lưu ý về sử dụng tài liệu', 'Terms of use'],
    'doc-title': ['Trâu Con Kể Chuyện', 'Little Buffalo Tells Stories · Vietnamese folk tales']
  };
  function paintStatic() {
    const en = EN(), i = en ? 1 : 0;
    document.documentElement.lang = en ? 'en' : 'vi';
    document.body.classList.toggle('show-en', en);
    document.body.classList.toggle('lang-en', en);
    document.title = STR['doc-title'][i];
    document.querySelectorAll('[data-t]').forEach((el) => { const s = STR[el.dataset.t]; if (s) el.textContent = s[i]; });
    document.querySelectorAll('[data-t-title]').forEach((el) => { const s = STR[el.dataset.tTitle]; if (s) el.title = s[i]; });
    document.querySelectorAll('[data-t-aria]').forEach((el) => { const s = STR[el.dataset.tAria]; if (s) el.setAttribute('aria-label', s[i]); });
  }

  /* ── thanh trên ── */
  function updateTop() {
    document.getElementById('star-count').textContent = totalStars();
    const sb = document.getElementById('sound-btn'); sb.innerHTML = S.sound ? ICON.sound : ICON.mute;
    const lb = S.sound ? T('Tắt tiếng', 'Sound off') : T('Bật tiếng', 'Sound on'); sb.setAttribute('aria-label', lb); sb.title = lb;
    // Một nút ngôn ngữ: bật/tắt English qua bộ mẫu. Ngoài khung cổng, thanh của bộ mẫu đã có VI/EN thì ẩn nút này.
    const eb = document.getElementById('en-btn');
    eb.setAttribute('aria-pressed', EN() ? 'true' : 'false');
    eb.title = T('Chuyển sang tiếng Anh (English)', 'Switch back to Vietnamese (Tiếng Việt)');
    eb.hidden = !(window.TTV && TTV.datNgonNgu) || !!document.querySelector('.ttv-thanh-ngon-ngu');
  }

  /* ════════ TRANG ĐẦU ════════ */
  let filter = 'all';
  function viewHome(scrollToGrid) {
    const td = todayStory(), done = ALL.filter((t) => isDone(t.id)).length;
    app.innerHTML = `
      <section class="ct-bn bn2d" data-ttv-banner="truyen-co-tich" aria-labelledby="ct-tieu-de">
        <div class="bn2d-tranh" aria-hidden="true"><svg class="bn2d-nen" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" focusable="false"><rect class="bn-troi" width="1200" height="400"/><circle class="bn-mt" cx="640" cy="80" r="44"/><g class="bn-may bn-may-troi"><rect x="90" y="58" width="150" height="38" rx="19"/><circle cx="140" cy="58" r="28"/><circle cx="188" cy="64" r="20"/><rect x="760" y="44" width="120" height="30" rx="15"/><circle cx="800" cy="44" r="21"/><circle cx="838" cy="50" r="15"/><rect x="1040" y="118" width="96" height="24" rx="12"/><circle cx="1072" cy="118" r="15"/></g><path class="bn-doi1" d="M0 316 Q160 268 330 298 T660 290 T980 296 T1200 282 V400 H0Z"/><path class="bn-doi2" d="M0 350 Q210 314 430 338 T850 332 T1200 326 V400 H0Z"/><path class="bn-doi3" d="M0 384 Q300 362 600 378 T1200 370 V400 H0Z"/></svg><div class="bn2d-cd"><svg class="bn2d-cd-svg" viewBox="0 0 560 400" focusable="false"><ellipse class="bn-doi1" cx="290" cy="376" rx="250" ry="24"/><g transform="translate(6 214)"><rect class="ct-tuong" x="18" y="52" width="104" height="74"/><rect class="ct-cot" x="30" y="58" width="10" height="68"/><rect class="ct-cot" x="100" y="58" width="10" height="68"/><rect class="ct-cot" x="65" y="58" width="10" height="68"/><path class="bn-chinh-dam" d="M-6 58 Q-8 40 6 44 L30 16 H110 L134 44 Q148 40 146 58Z"/><path class="bn-chinh" d="M20 30 L36 10 H104 L120 30Z"/><path class="bn-net ct-dao" d="M-2 50 Q-10 38 2 34 M142 50 Q150 38 138 34"/></g><g transform="translate(-24 0)"><path class="ct-go" d="M470 372 C476 320 478 268 472 214 L496 214 C494 268 498 320 508 372Z"/><path class="bn-net ct-canh" d="M482 250 L446 214 M488 236 L526 198"/><g class="ct-la"><circle cx="440" cy="168" r="46"/><circle cx="492" cy="128" r="54"/><circle cx="540" cy="170" r="44"/><circle cx="488" cy="196" r="40"/></g><g class="bn-doi3"><circle cx="474" cy="112" r="20"/><circle cx="526" cy="150" r="16"/><circle cx="446" cy="160" r="14"/></g><g class="ct-khe"><path d="M444 196 l7 8 -7 18 -7 -18z"/><path d="M500 206 l7 8 -7 18 -7 -18z"/><path d="M530 186 l6 7 -6 16 -6 -16z"/><path d="M470 158 l6 7 -6 16 -6 -16z"/><path d="M516 134 l6 7 -6 16 -6 -16z"/></g></g><path class="bn-net ct-xoay" d="M352 300 C330 250 380 236 350 200 C320 166 280 186 262 146"/><g class="bn-goc-nhat"><rect x="300" y="226" width="96" height="30" rx="15"/><circle cx="332" cy="226" r="20"/><circle cx="364" cy="230" r="14"/><rect x="236" y="164" width="84" height="26" rx="13"/><circle cx="264" cy="164" r="17"/></g><path class="bn-sao" d="M222 62 A44 44 0 1 0 266 128 A34 34 0 1 1 222 62Z"/><g class="bn-sao bn-dong ct-lap"><path d="M318 110 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><path d="M412 196 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M262 226 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/></g><g transform="translate(352 340) scale(1.22) translate(-352 -340)"><path class="bn-goc-dam" d="M262 318 Q312 300 352 316 Q392 300 442 318 L442 362 Q392 346 352 362 Q312 346 262 362Z"/><path class="bn-trang" d="M270 308 Q312 290 350 306 L350 352 Q312 336 270 352Z"/><path class="bn-rom" d="M354 306 Q392 290 434 308 L434 352 Q392 336 354 352Z"/><path class="bn-net ct-dong" d="M284 318 Q310 308 336 316 M284 332 Q310 322 336 330 M368 316 Q394 308 420 318 M368 330 Q394 322 420 332"/></g></svg><img class="bn2d-trau" src="${IMG('reading')}" alt="" width="283" height="334" draggable="false"></div></div>
        <div class="bn2d-chu">
          <p class="eyebrow bn-nhan-nho">Trường Tiếng Việt Của Em · ${T('Kho truyện cổ tích', 'Vietnamese folk tales')}</p>
          <h1 id="ct-tieu-de">${T('Trâu Con <span>Kể Chuyện</span>', 'Little Buffalo <span>Tells Stories</span>')}</h1>
          <p class="lead bn-phu">${T('Chào các bạn! Mình là Trâu Con. Mỗi ngày mình kể cho các bạn nghe một câu chuyện cổ tích Việt Nam nhé!', 'Hi! I\'m Little Buffalo (Trâu Con). Every day I tell you one Vietnamese folk tale, then we play and think about it together. The stories are in Vietnamese; the instructions are in English.')}</p>
          <div class="row">
            <a class="btn primary today-btn" href="#t${pad(td.id)}"><span><small>${T(`Truyện hôm nay · Ngày ${td.id}`, `Today's story · Day ${td.id}`)}</small>${VI(esc(td.title))}</span>${ICON.right}</a>
            <a class="ttv-nut-phu ttv-nut-nho so-tay" href="https://vietclass.cvcec.org/guide-book/#goc-cotich" data-ttv-so-tay="cotich">${T('Sổ tay hướng dẫn', 'Guide book')}</a>
          </div>
          <div class="progress"><div class="bar" role="progressbar" aria-label="${T('Số truyện đã xong', 'Stories finished')}" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${done}"><i style="width:${(done / ALL.length) * 100}%"></i></div><b>${done}/${ALL.length} ${T('truyện', 'stories')}</b><span class="muted">· ${totalStars()} ${T('sao', 'stars')}</span></div>
        </div>
      </section>
      <section class="section" id="luoi">
        <div class="section-head"><h2>${T('30 ngày kể chuyện', '30 days of stories')}</h2><p class="muted">${T('Mỗi truyện có 6 ngôi sao: đọc truyện, xếp tranh, đố từ, điền từ, tình huống, suy ngẫm.', 'Each story has 6 stars: read the story, order the pictures, word quiz, fill in the gap, situations, reflect.')}</p></div>
        <div class="filters" role="group" aria-label="${T('Lọc theo loại truyện', 'Filter by type of story')}">
          ${[['all', 'Tất cả', 'All'], ['Cổ tích', 'Cổ tích', 'Folk tales'], ['Truyền thuyết', 'Truyền thuyết', 'Legends'], ['Ngụ ngôn', 'Ngụ ngôn', 'Fables']].map(([k, l, le]) => `<button type="button" data-act="filter" data-k="${k}" aria-pressed="${filter === k}">${T(l, le)}</button>`).join('')}
        </div>
        <div class="grid" style="margin-top:16px">${ALL.filter((t) => filter === 'all' || t.genre === filter).map((t) => card(t, td)).join('')}</div>
      </section>`;
    if (window.TTV && window.TTV.trangTriCanh) window.TTV.trangTriCanh();
    // Banner ảnh Trâu Con (CVCEC 14-12-2026): trang đầu vẽ lại mỗi lần đổi ngôn ngữ, nên gọi lại bộ mẫu chèn ảnh.
    if (window.TTV && window.TTV.veBannerAnh) window.TTV.veBannerAnh();
    if (scrollToGrid) document.getElementById('luoi').scrollIntoView();
  }
  function card(t, td) {
    return `<a class="story-card${t.id === td.id ? ' today' : ''}" href="#t${pad(t.id)}">
      <div class="pic">${ART.scene(t.cover, castOf(t))}</div>
      <span class="day-badge">${t.id === td.id ? T('Hôm nay · ', 'Today · ') : ''}${T('Ngày', 'Day')} ${t.id}</span>${isDone(t.id) ? `<span class="done-badge">${T('Đã xong', 'Done')}</span>` : ''}
      <div class="body"><h3 lang="vi">${esc(t.title)}</h3><div class="meta">${genreTag(t)}${starRow(starsOf(t.id))}</div>${laHocThu() ? (t.id === BAI_THU ? `<span class="tag thu">${T('Học thử', 'Free trial')}</span>` : `<span class="tag khoa">${T('Đăng nhập để học', 'Sign in to learn')}</span>`) : ''}</div></a>`;
  }

  /* ════════ SỔ TỪ ════════ */
  function viewNotebook() {
    const mine = ALL.flatMap((t) => Object.keys(t.words).filter((w) => S.words[t.id + '|' + w]).map((w) => [t, w]));
    app.innerHTML = `
      <div class="section-head"><h1 style="font-size:var(--step-3)">${T('Sổ từ của em', 'My word book')}</h1></div>
      ${trau('reading', mine.length ? `Các bạn đã nhớ được <b>${mine.length}</b> từ rồi! Chạm vào từ để nghe đọc nhé.` : 'Sổ từ còn trống. Khi đọc truyện, các bạn chạm vào chữ tô màu vàng rồi bấm “Mình nhớ rồi” để cất từ vào đây nhé!', mine.length ? `You have saved <b>${mine.length}</b> words! Tap a word to hear it.` : 'Your word book is empty. While reading a story, tap a yellow word, then press “I know it” to save it here.')}
      <div class="notebook" style="margin-top:18px">${mine.map(([t, w]) => `<button type="button" class="note" data-act="say-word" data-t="${t.id}" data-w="${esc(w)}" style="text-align:left"><b lang="vi">${esc(w)}</b><p lang="vi">${esc(t.words[w][0])}</p><p class="en" lang="en">${esc(t.words[w][1])}</p><small>${T('Ngày', 'Day')} ${t.id} · ${VI(esc(t.title))}</small></button>`).join('')}</div>
      <div class="section"><a class="btn" href="#ba-muoi-ngay">${ICON.left} ${T('Về 30 ngày kể chuyện', 'Back to 30 days of stories')}</a></div>`;
  }

  /* Hướng dẫn cho bố mẹ, thầy cô: chuyển sang Sổ tay hướng dẫn của cổng (CVCEC duyệt 30-11-2026) */

  /* ════════ TRANG TRUYỆN ════════ */
  let cur = null;   // { t, step, page, redraw, … }
  const storyHead = (t) => `<div class="story-head">
        <a class="btn small ghost back" href="#ba-muoi-ngay" aria-label="${T('Về 30 ngày kể chuyện', 'Back to 30 days of stories')}">${ICON.left}</a>
        <div class="row"><span class="tag day">${T('Ngày', 'Day')} ${t.id}</span>${genreTag(t)}<span id="head-stars">${starRow(starsOf(t.id))}</span></div>
        <h1 lang="vi">${esc(t.title)}</h1>
      </div>`;
  const stepsNav = (t, step) => `<nav class="steps" aria-label="${T('Các phần của truyện', 'Parts of the story')}">${STEPS.map((s, i) => `<a href="#t${pad(t.id)}-${s[0]}" data-k="${s[0]}" class="${S.prog[t.id] && S.prog[t.id][s[0]] ? 'done' : ''}" ${s[0] === step ? 'aria-current="step"' : ''}><span class="n">${i + 1}</span>${stepName(s)}</a>`).join('')}</nav>`;
  const panelFoot = (t, si) => `<div class="panel-foot">
        ${si > 0 ? `<a class="btn ghost" href="#t${pad(t.id)}-${STEPS[si - 1][0]}">${ICON.left} ${stepName(STEPS[si - 1])}</a>` : '<span></span>'}
        ${si < STEPS.length - 1 ? `<a class="btn primary" href="#t${pad(t.id)}-${STEPS[si + 1][0]}">${stepName(STEPS[si + 1])} ${ICON.right}</a>` : (t.id < ALL.length ? `<a class="btn primary" href="#t${pad(t.id + 1)}">${T('Ngày', 'Day')} ${t.id + 1}: ${VI(esc(byId[t.id + 1].title))} ${ICON.right}</a>` : '')}
      </div>`;
  function viewStory(t, step) {
    if (!STEPS.find((s) => s[0] === step)) step = 'nv';
    const changing = !cur || cur.t !== t;
    cur = { t, step, page: changing ? 0 : cur.page, redraw: null };
    const si = STEPS.findIndex((s) => s[0] === step);
    app.innerHTML = `${storyHead(t)}${stepsNav(t, step)}<section class="panel" id="panel"></section>${panelFoot(t, si)}`;
    const cs = document.querySelector('.steps a[aria-current]'); if (cs && cs.scrollIntoView) cs.scrollIntoView({ block: 'nearest', inline: 'center' });
    const el = document.getElementById('panel');
    const fn = ({ nv: pCharacters, doc: pRead, td: pMessage, xep: pOrder, do: pWordQuiz, dien: pFill, th: pSituation, sn: pReflect })[step];
    cur.redraw = () => fn(t, el); // phần nào có trạng thái (trò chơi) thì tự đặt lại cur.redraw
    fn(t, el);
  }
  // Đổi ngôn ngữ khi đang ở trang truyện: vẽ lại đầu trang, tab, chân và phần đang mở mà không mất lượt chơi
  function redrawStory() {
    const t = cur.t, si = STEPS.findIndex((s) => s[0] === cur.step);
    const swap = (sel, html) => { const o = app.querySelector(sel); if (o) o.outerHTML = html; };
    swap('.story-head', storyHead(t)); swap('.steps', stepsNav(t, cur.step)); swap('.panel-foot', panelFoot(t, si));
    if (cur.redraw) cur.redraw();
  }
  // Tiêu đề phần. sub: lời hướng dẫn ngắn, chỉ hiện ở chế độ English (tiếng Việt: tiêu đề đã đủ).
  const head = (vi, en, sub) => `<div class="panel-head"><div><h2>${T(vi, en)}</h2>${EN() && sub ? `<p class="sub">${sub}</p>` : ''}</div></div>`;

  /* 1 · nhân vật */
  function pCharacters(t, el) {
    el.innerHTML = `${head('Gặp gỡ nhân vật', 'Meet the characters', 'Here is a short introduction (in Vietnamese) and the people and animals in the story.')}
      <div class="cover-big"><div class="pic">${ART.scene(t.cover, castOf(t))}</div>
        <div>${trau('wave', esc(t.hook), t.en ? esc(t.en) : '', true, true)}${videoOf(t) ? `<div class="row" style="margin-top:12px">${nutVideo(t, 'primary')}</div>` : ''}</div></div>
      <div class="chars">${t.chars.map(([name, tok, desc, trait], i) => `<div class="char"><div class="face">${ART.portrait(tok, castOf(t))}</div><div lang="vi"><h3>${esc(name)}</h3><p>${esc(desc)}</p>${trait ? `<span class="trait">${esc(trait)}</span>` : ''}</div><button type="button" class="nv-loa" data-act="say-char" data-i="${i}" aria-label="${T('Nghe giới thiệu: ', 'Listen: ')}${esc(name)}" title="${T('Nghe giới thiệu', 'Listen')}">${ICON.sound}</button></div>`).join('')}</div>`;
    fitPortraits(el);
  }
  function fitPortraits(el) {
    el.querySelectorAll('svg.fit').forEach((svg) => {
      try { const b = svg.querySelector('g').getBBox(); const pd = 8, sz = Math.max(b.width, b.height) + pd * 2; svg.setAttribute('viewBox', `${b.x + b.width / 2 - sz / 2} ${b.y + b.height / 2 - sz / 2} ${sz} ${sz}`); } catch (e) { /* giữ khung cũ */ }
    });
  }

  /* 2 · sách lật */
  function pRead(t, el) {
    batDauPhan = Date.now();
    el.innerHTML = `${head('Đọc truyện', 'Read the story', 'Tap a yellow word to see its meaning. Swipe or use the arrows to turn the page.')}
      <div class="book-wrap"><div class="book" id="book"></div>
        <div class="book-ctrl">
          <button class="btn" data-act="prev" aria-label="${T('Trang trước', 'Previous page')}">${ICON.left}</button>
          <div class="dots" id="dots"></div>
          <button class="btn primary" data-act="next" aria-label="${T('Trang sau', 'Next page')}">${ICON.right}</button>
        </div>
        <div class="mid-tools"><button class="btn small" data-act="read-page">${ICON.sound} ${T('Nghe đọc trang này', 'Listen to this page')}</button>
          <button class="btn small${!doc.on || doc.paused ? ' primary' : ''}" data-act="doc-ca" aria-pressed="${doc.on && !doc.paused}">${nutDocHtml()}</button>
          <button class="btn small doc-cham" data-act="doc-cham" aria-pressed="${doc.cham}">${ICON.slow}<span>${T('Đọc chậm', 'Read slowly')}</span></button>
          ${nutVideo(t, 'small')}</div>
      </div>`;
    const book = document.getElementById('book');
    book.innerHTML = sheet(t, cur.page);
    drawDots(t);
    let x0 = null, y0 = null;
    book.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    book.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(t, cur.page + (dx < 0 ? 1 : -1)); x0 = null; });
  }
  const lastPage = (t) => t.pages.length + 1;
  function sheet(t, p, cls = '') {
    const n = t.pages.length;
    if (p === 0) return `<article class="sheet cover ${cls}"><div class="inner"><div class="pic">${ART.scene(t.cover, castOf(t))}</div>
      <div><p class="eyebrow">${T('Ngày', 'Day')} ${t.id} · ${esc(genreName(t.genre))}</p><h2 lang="vi"${doc.on && doc.t === t && doc.p === 0 ? ' class="dang-doc"' : ''}>${esc(t.title)}</h2>${trau('reading', 'Các bạn ngồi thật ngoan nhé, mình bắt đầu kể đây!', 'Get comfy — the story is starting!')}<div class="row" style="margin-top:14px"><button class="btn primary" data-act="next">${T('Mở sách', 'Open the book')} ${ICON.right}</button></div></div></div></article>`;
    if (p > n) return `<article class="sheet cover end ${cls}"><div class="inner"><img src="${IMG('cheer')}" alt="${T('Trâu Con vui mừng', 'Little Buffalo cheering')}">
      <div><h2>${T('Hết truyện rồi!', 'The end!')}</h2><p style="margin-top:8px;font-size:var(--step-1)">${T(`Các bạn đã đọc xong <b>${esc(t.title)}</b>. Các bạn nhớ được bao nhiêu từ tô vàng nào?`, `You have finished reading <b lang="vi">${esc(t.title)}</b>. How many of the yellow words do you remember?`)}</p>
      <div class="word-chips" style="margin-top:12px">${Object.keys(t.words).map((w) => chip(t, w)).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="btn" data-act="goto-page" data-p="1">${ICON.redo} ${T('Đọc lại', 'Read again')}</button><a class="btn primary" href="#t${pad(t.id)}-td">${stepName(STEPS[2])} ${ICON.right}</a></div></div></div></article>`;
    const [cap, sc, text, aside] = t.pages[p - 1];
    const ws = pageWords(t, text);
    return `<article class="sheet ${cls}"><div class="pic">${ART.scene(sc, castOf(t))}</div>
      <div class="txt"><h3 class="cap" lang="vi">${esc(cap)}</h3><p class="story-text${doc.on && doc.t === t && doc.p === p ? ' dang-doc' : ''}" lang="vi">${marked(t, text)}</p>
        ${aside ? `<div class="aside"><img src="${IMG('peeking')}" alt=""><p class="bub" lang="vi">${esc(aside)}</p></div>` : ''}
        ${ws.length ? `<div class="word-chips"><span class="lbl">${T('Từ cần nhớ:', 'Words to remember:')}</span>${ws.map((w) => chip(t, w)).join('')}</div>` : ''}
        <div class="pno"><span>${T('Trang', 'Page')} ${p}/${n}</span></div></div>
      ${p < n + 1 ? `<button class="corner" data-act="next" aria-label="${T('Lật trang', 'Turn the page')}"></button>` : ''}</article>`;
  }
  const chip = (t, w) => `<button type="button" class="wchip w-open${S.words[t.id + '|' + w] ? ' got' : ''}" data-w="${esc(w)}" lang="vi">${S.words[t.id + '|' + w] ? ICON.check : ''}${esc(w)}</button>`;
  /* điện thoại (≤ 560px): chấm trang chỉ để xem tiến độ (lật bằng nút mũi tên hoặc vuốt), nên vẽ bằng <span>, ẩn với trình đọc màn hình
     (số trang đã có ở "Trang p/n"); màn rộng: chấm là nút 44×44 để nhảy trang. */
  const dotsHep = window.matchMedia ? window.matchMedia('(max-width: 560px)') : null;
  let dotsT = null;
  function drawDots(t) {
    const d = document.getElementById('dots'); if (!d) return;
    dotsT = t;
    const seen = (S.prog[t.id] && S.prog[t.id].seen) || 0;
    const hep = !!(dotsHep && dotsHep.matches);
    if (hep) d.setAttribute('aria-hidden', 'true'); else d.removeAttribute('aria-hidden');
    d.innerHTML = Array.from({ length: lastPage(t) + 1 }, (_, i) => hep
      ? `<span class="${[i <= seen ? 'seen' : '', i === cur.page ? 'cur' : ''].join(' ').trim()}"></span>`
      : `<button data-act="goto-page" data-p="${i}" aria-label="${i === 0 ? T('Bìa', 'Cover') : i > t.pages.length ? T('Trang cuối', 'Last page') : T('Trang ', 'Page ') + i}" ${i === cur.page ? 'aria-current="true"' : ''} class="${i <= seen ? 'seen' : ''}"></button>`).join('');
    const prev = document.querySelector('[data-act="prev"]'), next = document.querySelector('.book-ctrl [data-act="next"]');
    if (prev) prev.disabled = cur.page === 0; if (next) next.disabled = cur.page >= lastPage(t);
  }
  if (dotsHep) {
    const veLaiDots = () => { if (dotsT && cur && document.getElementById('dots')) drawDots(dotsT); };
    if (dotsHep.addEventListener) dotsHep.addEventListener('change', veLaiDots); else if (dotsHep.addListener) dotsHep.addListener(veLaiDots);
  }
  let turning = false;
  function turn(t, to, tuDoc) {
    if (!tuDoc) docDung(); // người học tự lật trang: dừng "Nghe cả truyện"
    to = Math.max(0, Math.min(lastPage(t), to));
    if (to === cur.page) return;
    if (turning) { if (!tuDoc) return; turning = false; } // tự đọc: không chờ hiệu ứng lật của trang trước
    const book = document.getElementById('book'); if (!book) return;
    closePop(); stopSpeak(); sfx.flip();
    const from = cur.page, dir = to > from ? 1 : -1; cur.page = to;
    const p = S.prog[t.id] = S.prog[t.id] || {};
    if ((p.seen || 0) < to) { p.seen = to; save(); }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { book.innerHTML = sheet(t, to); }
    else {
      turning = true;
      if (dir > 0) { book.innerHTML = sheet(t, to) + sheet(t, from, 'leave'); }
      else { book.innerHTML = sheet(t, from) + sheet(t, to, 'enter'); }
      const ov = book.querySelector('.leave, .enter');
      const done = () => { turning = false; const b = document.getElementById('book'); if (b) { b.innerHTML = sheet(t, cur.page); if (doc.on) toDoan(); } };
      ov.addEventListener('animationend', done, { once: true }); setTimeout(() => { if (turning) done(); }, 900);
    }
    drawDots(t);
    if (to === t.pages.length) { award(t, 'doc'); if (!cur.daGhiDoc) { cur.daGhiDoc = true; ghiKQ(t, 'doc', t.pages.length, t.pages.length); } }
    const top = book.getBoundingClientRect().top; if (top < 70) window.scrollBy({ top: top - 80, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* 3 · thông điệp */
  function pMessage(t, el) {
    el.innerHTML = `${head('Thông điệp của câu chuyện', 'The message of the story', 'What the story teaches us. The message and the saying are in Vietnamese, with an English explanation.')}
      <div class="message"><img src="${IMG('thumbs-up')}" alt="${T('Trâu Con giơ ngón tay cái', 'Little Buffalo giving a thumbs up')}">
        <div><p class="eyebrow">${T('Câu chuyện muốn nói với chúng mình', 'What the story tells us')}</p><p class="big" lang="vi">${esc(t.msg)}</p>${t.msgEn ? `<p class="en" lang="en">${esc(t.msgEn)}</p>` : ''}
          ${t.saying ? `<div class="saying"><p class="muted" style="font-weight:800">${T('Ông bà ta có câu:', 'A Vietnamese saying:')}</p><b lang="vi">${esc(t.saying[0])}</b><p lang="vi">${esc(t.saying[1] || '')}</p></div>` : ''}
          <div class="row" style="margin-top:14px"><button class="btn small" data-act="say-msg">${ICON.sound} ${T('Nghe đọc', 'Listen')}</button></div></div></div>
      <div style="margin-top:18px">${trau('thinking', 'Các bạn có đồng ý với lời nhắn này không? Hãy kể cho bố mẹ nghe một lần các bạn đã làm giống như vậy nhé!', 'Do you agree with this message? Tell your family or a friend about a time you did something like this.')}</div>`;
  }

  /* 4 · xếp tranh rồi kể lại */
  function orderIdx(t) {
    if (t.order) return t.order.map((i) => i - 1);
    const n = t.pages.length, k = n >= 8 ? 5 : 4;
    return Array.from({ length: k }, (_, i) => Math.round((i * (n - 1)) / (k - 1)));
  }
  function pOrder(t, el) {
    batDauPhan = Date.now();
    const idx = orderIdx(t), n = idx.length;
    const st = { slots: Array(n).fill(null), tray: shuffle(idx.map((_, i) => i)), lan: 0, dungLanDau: 0 };
    if (st.tray.every((v, i) => v === i)) st.tray.reverse();
    const pc = (i, extra = '') => { const pg = t.pages[idx[i]]; return `<button type="button" class="pcard" data-i="${i}" ${extra}><span class="pic">${ART.scene(pg[1], castOf(t))}</span><span class="c" lang="vi">${esc(pg[0])}</span></button>`; };
    let msgFn = null; // lời nhắn hiện tại (hàm, để vẽ lại đúng ngôn ngữ)
    function draw(m) {
      msgFn = m || null;
      el.innerHTML = `${head('Xếp tranh theo thứ tự', 'Put the pictures in order', 'Tap the pictures in the order they happen in the story.')}
        ${msgFn ? msgFn() : trau('thinking', 'Chuyện gì xảy ra trước? Các bạn chạm vào tranh theo đúng thứ tự câu chuyện nhé. Chạm vào tranh đã xếp để lấy ra.', 'What happened first? Tap the pictures in the order of the story. Tap a placed picture to take it back.')}
        <div class="slots n${n}" style="--n:${n};margin-top:16px">${st.slots.map((v, s) => `<div class="slot" data-s="${s}"><span class="num">${s + 1}</span>${v == null ? '' : pc(v, `data-from="${s}"`)}</div>`).join('')}</div>
        <div class="tray n${n}" style="--n:${n}">${st.tray.map((v) => (v == null ? '<span></span>' : pc(v))).join('')}</div>`;
    }
    cur.redraw = () => draw(msgFn);
    draw();
    el.onclick = (e) => {
      const b = e.target.closest('.pcard'); if (!b || st.xong) return;
      const i = +b.dataset.i;
      if (b.dataset.from != null) { const s = +b.dataset.from; st.slots[s] = null; st.tray[st.tray.indexOf(null)] = i; sfx.pop(); draw(); return; }
      const s = st.slots.indexOf(null); if (s < 0) return;
      st.slots[s] = i; st.tray[st.tray.indexOf(i)] = null; sfx.pop(); draw();
      if (st.slots.every((v) => v != null)) check();
    };
    function check() {
      const wrong = st.slots.map((v, s) => (v === s ? -1 : s)).filter((s) => s >= 0);
      if (st.lan++ === 0) { // điểm: số tranh đúng chỗ ở lần xếp đầu
        st.dungLanDau = n - wrong.length;
        st.cau = idx.map((pi, s) => { const d = st.slots[s] === s; const c = { ma: 'p' + pad(pi + 1), tu: tuDich(t.pages[pi][0]), dung: d, mang: 'doc-hieu' }; if (!d) c.loi = 'trat-tu'; return c; });
      }
      el.querySelectorAll('.slot').forEach((sl, s) => sl.classList.add(wrong.includes(s) ? 'no' : 'ok'));
      if (!wrong.length) { st.xong = true; sfx.ok(); setTimeout(() => retell(), 700); return; }
      sfx.bad();
      const k = wrong.length;
      setTimeout(() => { wrong.forEach((s) => { const v = st.slots[s]; st.slots[s] = null; st.tray[st.tray.indexOf(null)] = v; }); draw(() => trau('thinking', `Có ${k} tranh chưa đúng chỗ, mình đã lấy ra rồi. Các bạn thử lại nhé!`, `${k} ${k === 1 ? 'picture is' : 'pictures are'} not in the right place yet. I took ${k === 1 ? 'it' : 'them'} out — try again!`)); }, 1100);
    }
    function retell() {
      if (!document.body.contains(el) || !cur || cur.t !== t || cur.step !== 'xep') return;
      award(t, 'xep'); ghiKQ(t, 'xep', st.dungLanDau, n, st.cau);
      el.onclick = null;
      cur.redraw = drawRetell;
      drawRetell();
    }
    function drawRetell() {
      el.innerHTML = `${head('Bây giờ, các bạn kể lại nhé!', 'Now retell the story!', 'Use the pictures to tell the story in your own words, in Vietnamese if you can.')}
        ${trau('cheer', 'Đúng hết rồi! Bây giờ các bạn nhìn tranh và kể lại câu chuyện bằng lời của mình cho bố mẹ hoặc bạn bè nghe nhé. Quên thì chạm vào tranh để xem gợi ý!', 'All correct! Now look at the pictures and tell the story in your own words to your family or friends. If you forget, tap a picture to see a hint.')}
        <div class="retell" style="margin-top:16px">${idx.map((pi, i) => `<button type="button" class="pcard" data-act="hint"><span class="pic">${ART.scene(t.pages[pi][1], castOf(t))}</span><span class="c">${i + 1}. ${VI(esc(t.pages[pi][0]))}</span><span class="hint" lang="vi">${esc(sentences(plain(t.pages[pi][2]))[0])}</span></button>`).join('')}</div>
        <div class="row" style="margin-top:16px"><button class="btn" data-act="redo-order">${ICON.redo} ${T('Xếp lại', 'Play again')}</button></div>`;
    }
  }

  /* trò chơi chọn đáp án dùng chung (đúng mới đi tiếp, có đếm lần đúng ngay) */
  function runQuiz(el, rounds, o) {
    batDauPhan = Date.now();
    let r = 0, first = 0, tried = false, solved = false, wrongPicks = [], fbBad = null;
    const cau = []; // kết quả lần chọn đầu của từng câu
    const R_ = () => rounds[r];
    function draw() {
      if (r >= rounds.length) { o.onDone(first, rounds.length, cau); return; }
      const R = R_();
      el.innerHTML = `${o.head()}<div class="quiz"><div class="top-line"><span>${T('Câu', 'Question')} ${r + 1}/${rounds.length}</span><span class="pips" aria-hidden="true">${rounds.map((_, i) => `<i class="${i < r ? 'done' : i === r ? 'now' : ''}"></i>`).join('')}</span></div>
        <div class="q">${R.q()}</div>${R.qen && R.qen() ? `<p class="en" lang="en" style="margin-top:6px">${R.qen()}</p>` : ''}
        <div class="opts${o.words ? ' words' : ''}" lang="vi">${R.opts.map((x, i) => `<button type="button" class="opt${wrongPicks.includes(i) ? ' no' : ''}${solved && i === R.ans ? ' ok' : ''}" data-i="${i}">${esc(x)}</button>`).join('')}</div>
        <div id="qfb" aria-live="polite"></div></div>`;
      if (solved) showOk(); else if (fbBad) el.querySelector('#qfb').innerHTML = fbBad();
      el.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => pick(b)));
    }
    function showOk() {
      const R = R_(), fb = el.querySelector('#qfb');
      if (R.fill) { const bl = el.querySelector('.blank'); if (bl) bl.textContent = R.fill; }
      const why = R.why ? esc(R.why) : '';
      fb.innerHTML = `<div class="explain">${trau('cheer', `${rand(SAY.ok)}${why ? ' ' + why : ''}`, `${rand(SAY_EN.ok)}${why ? ` <span lang="vi">${why}</span>` : ''}`)}<div class="row end" style="margin-top:8px">${R.say ? `<button class="btn small" data-act="speak" data-text="${esc(R.say)}">${ICON.sound} ${T('Nghe', 'Listen')}</button>` : ''}<button class="btn primary small" id="qnext">${r + 1 < rounds.length ? T('Câu tiếp', 'Next question') : T('Xong', 'Finish')} ${ICON.right}</button></div></div>`;
      el.querySelector('#qnext').addEventListener('click', () => { r++; tried = false; solved = false; wrongPicks = []; fbBad = null; draw(); });
    }
    function pick(b) {
      const R = R_(), i = +b.dataset.i;
      if (solved || b.classList.contains('ok') || el.querySelector('.opt.ok')) return;
      if (!tried && R.tu) { const c = { ma: R.ma, tu: tuDich(R.tu), dung: i === R.ans, mang: R.mang }; if (!c.dung) c.loi = R.loi ? R.loi(R.opts[i]) : 'khac'; if (!c.ma) delete c.ma; cau.push(c); }
      if (i === R.ans) {
        b.classList.add('ok'); sfx.ok(); if (!tried) first++;
        solved = true; fbBad = null; showOk();
      } else {
        b.classList.add('no'); sfx.bad(); tried = true; if (!wrongPicks.includes(i)) wrongPicks.push(i);
        const viBad = rand(SAY.bad), enBad = rand(SAY_EN.bad);
        fbBad = () => { const h = R.hint ? R.hint() : null; return `<div style="margin-top:14px">${trau('thinking', viBad + (h ? ` <span class="muted">Gợi ý: ${h}</span>` : ''), enBad + (h ? ` <span class="muted">Hint: ${h}</span>` : ''))}</div>`; };
        el.querySelector('#qfb').innerHTML = fbBad();
      }
    }
    cur.redraw = () => draw();
    draw();
  }
  function doneBox(t, k, first, total, vi, en) {
    return `<div class="done-box"><img src="${IMG('cheer')}" alt="${T('Trâu Con vui mừng', 'Little Buffalo cheering')}"><h2>${T(vi, en)}</h2><p class="muted" style="margin-top:6px">${T('Đúng ngay lần đầu', 'Right on the first try')}: <b>${first}/${total}</b></p>
      <div class="row"><button class="btn" data-act="redo" data-k="${k}">${ICON.redo} ${T('Chơi lại', 'Play again')}</button>${nextLink(t, k)}</div></div>`;
  }
  // xong một trò: hiện hộp chúc mừng, đổi ngôn ngữ thì vẽ lại hộp này
  const showDone = (el, t, k, f, n, vi, en) => { const d = () => { el.innerHTML = doneBox(t, k, f, n, vi, en); }; if (cur) cur.redraw = d; d(); };
  const nextLink = (t, k) => { const i = STEPS.findIndex((s) => s[0] === k); return i < STEPS.length - 1 ? `<a class="btn primary" href="#t${pad(t.id)}-${STEPS[i + 1][0]}">${stepName(STEPS[i + 1])} ${ICON.right}</a>` : ''; };
  function otherWords(t, not, n) {
    let pool = Object.keys(t.words).filter((w) => w !== not);
    if (pool.length < n) pool = pool.concat(shuffle(ALL.filter((x) => x !== t).flatMap((x) => Object.keys(x.words))).filter((w) => w !== not && !pool.includes(w)).slice(0, n - pool.length));
    return shuffle(pool).slice(0, n);
  }
  const enOf = (t, w) => { if (t.words[w]) return t.words[w][1]; const x = ALL.find((s) => s.words[w]); return x ? x.words[w][1] : ''; };

  /* 5 · đố từ (ôn thẻ từ trước, rồi đố) */
  function pWordQuiz(t, el, skipCards) {
    const keys = Object.keys(t.words);
    if (!skipCards) {
      el.innerHTML = `${head('Đố từ', 'Word quiz', 'First, review the word cards.')}
        ${trau('peeking', 'Trước khi đố, các bạn ôn lại các từ cần nhớ nhé. Chạm vào thẻ để lật xem nghĩa!', 'Before the quiz, let\'s review the words to remember. Tap each card to flip it and see the meaning.')}
        <div class="flash" style="margin-top:16px">${keys.map((w) => `<button type="button" class="fcard" data-act="flipcard"><span class="in"><span class="f" lang="vi">${esc(w)}</span><span class="b"><span lang="vi">${esc(t.words[w][0])}</span><br><i class="muted" lang="en">${esc(t.words[w][1])}</i></span></span></button>`).join('')}</div>
        <div class="row"><button class="btn primary" data-act="start-wq">${T('Bắt đầu đố từ', 'Start the quiz')} ${ICON.right}</button></div>`;
      return;
    }
    const rounds = shuffle(keys).slice(0, Math.min(6, keys.length)).map((w) => {
      const opts = shuffle([w, ...otherWords(t, w, 3)]);
      const mean = `<span lang="vi" style="color:var(--wood-d)">“${esc(t.words[w][0])}”</span>`;
      return { q: () => T(`Từ nào có nghĩa là: ${mean}?`, `Which word means ${mean}?`), qen: () => (EN() ? esc(t.words[w][1]) : ''), hint: () => esc(t.words[w][1]), opts, ans: opts.indexOf(w), say: w,
        tu: w, mang: 'tu-vung', loi: (chon) => doanLoi(w, chon, 'nghia') };
    });
    runQuiz(el, rounds, { words: true, head: () => head('Đố từ', 'Word quiz', 'Which Vietnamese word matches the meaning?') + trau('thinking', 'Mình đọc nghĩa, các bạn tìm từ đúng nhé!', 'I show the meaning — you find the right word!'), onDone: (f, n, cau) => { award(t, 'do'); ghiKQ(t, 'do', f, n, cau); showDone(el, t, 'do', f, n, 'Các bạn nhớ từ giỏi quá!', 'You remember the words so well!'); } });
  }

  /* 6 · điền từ: câu lấy từ chính trang truyện, chỗ trống là từ cần nhớ */
  function fillRounds(t) {
    const cands = {};
    t.pages.forEach((pg) => sentences(pg[2]).forEach((s) => {
      const ms = [...s.matchAll(MARK)];
      const words = plain(s).split(/\s+/).length;
      const score = ms.length * 10 + (words < 6 ? 5 : 0);
      ms.forEach((m) => { const k = keyOf(t, m[1], m[2]); if (!cands[k] || score < cands[k].score) cands[k] = { s, m, score }; });
    }));
    return shuffle(Object.keys(cands)).slice(0, 5).map((k) => {
      const { s, m } = cands[k];
      let before = plain(s.slice(0, m.index)), after = plain(s.slice(m.index + m[0].length));
      const full = before + m[1] + after, op = (full.match(/“/g) || []).length, cl = (full.match(/”/g) || []).length;
      if (cl > op) after = after.replace(/”(?=[^”]*$)/, '');
      if (op > cl) { if (before.includes('“')) before = before.replace('“', ''); else after = after.replace('“', ''); }
      const opts = shuffle([k, ...otherWords(t, k, 3)]);
      const qHtml = `<span lang="vi">${esc(before)}<span class="blank">______</span>${esc(after)}</span>`;
      return { q: () => qHtml, opts, ans: opts.indexOf(k), fill: m[1], hint: () => (t.words[k] ? esc(EN() ? t.words[k][1] : t.words[k][0]) : ''), say: before + m[1] + after,
        tu: k, mang: 'tu-vung', loi: (chon) => doanLoi(k, chon, 'nghia') };
    });
  }
  function pFill(t, el) {
    runQuiz(el, fillRounds(t), { words: true, head: () => head('Điền từ vào chỗ trống', 'Fill in the gap', 'Choose the missing word.') + trau('listening', 'Câu này đang thiếu một từ. Các bạn chọn từ đúng để điền vào chỗ trống nhé!', 'This sentence from the story is missing a word. Choose the right word to fill the gap!'), onDone: (f, n, cau) => { award(t, 'dien'); ghiKQ(t, 'dien', f, n, cau); showDone(el, t, 'dien', f, n, 'Điền đúng hết rồi!', 'All the gaps are filled!'); } });
  }

  /* 7 · tình huống (câu hỏi, lựa chọn, lời giải thích là nội dung bài: giữ tiếng Việt) */
  function pSituation(t, el) {
    const rounds = t.quiz.map(([q, opts, ans, why], qi) => { const order = shuffle(opts.map((_, i) => i)); return { q: () => `<span lang="vi">${esc(q)}</span>`, opts: order.map((i) => opts[i]), ans: order.indexOf(ans), why, ma: 'q' + (qi + 1), tu: q, mang: 'doc-hieu', loi: () => 'khac' }; });
    runQuiz(el, rounds, { head: () => head('Câu đố tình huống', 'What would you do?', 'Questions about what happens in the story. The questions are in Vietnamese — read slowly, or tap a word you know.') + trau('thinking', 'Các bạn đọc kỹ rồi chọn câu trả lời nhé. Không có gì phải vội!', 'Read carefully, then choose an answer. No need to hurry!'), onDone: (f, n, cau) => { award(t, 'th'); ghiKQ(t, 'th', f, n, cau); showDone(el, t, 'th', f, n, 'Các bạn suy nghĩ thật giỏi!', 'Great thinking!'); } });
  }

  /* 8 · suy ngẫm (câu hỏi và câu mở đầu là tiếng Việt để luyện viết; cảm xúc lưu bằng nhãn tiếng Việt như cũ) */
  const FEEL = [['😊', 'Vui', 'Happy'], ['😮', 'Bất ngờ', 'Surprised'], ['😢', 'Buồn', 'Sad'], ['🤔', 'Suy nghĩ', 'Thoughtful'], ['🥰', 'Xúc động', 'Touched']];
  const feelName = (vi) => { const f = FEEL.find((x) => x[1] === vi); return f ? T(f[1], f[2]) : vi; };
  const STARTERS = ['Mình nghĩ rằng…', 'Mình thích nhất là…, vì…', 'Nếu mình là…, mình sẽ…', 'Câu chuyện dạy mình…'];
  function pReflect(t, el) {
    batDauPhan = Date.now();
    const nt = S.notes[t.id] = S.notes[t.id] || { feel: null, a: t.think.map(() => '') };
    el.innerHTML = `${head('Suy ngẫm', 'Reflect', 'Think and write a few sentences. The questions are in Vietnamese; the sentence starters help you begin.')}
      ${trau('reading', 'Các bạn viết vài câu về điều mình nghĩ nhé. Viết ngắn thôi cũng được, mình rất muốn đọc! Bố mẹ có thể viết giúp khi các bạn kể.', 'Write a few sentences about what you think. Short is fine — I really want to read it! A grown-up can write for you while you speak.')}
      <div class="card" style="margin-top:16px"><p style="font-weight:900;font-size:1.15rem">${T('Câu chuyện làm các bạn thấy thế nào?', 'How did the story make you feel?')}</p>
        <div class="feel" style="margin-top:10px">${FEEL.map(([e, l]) => `<button type="button" data-act="feel" data-f="${l}" aria-pressed="${nt.feel === l}"><span aria-hidden="true">${e}</span>${feelName(l)}</button>`).join('')}</div>
        <div class="think">${t.think.map((q, i) => `<div><label for="tk${i}">${i + 1}. ${VI(esc(q))}</label><textarea id="tk${i}" data-i="${i}" lang="vi" placeholder="${T('Các bạn viết ở đây…', 'Write here (in Vietnamese if you can)…')}">${esc(nt.a[i] || '')}</textarea>
          <div class="starters" lang="vi" role="group" aria-label="${T('Câu mở đầu gợi ý', 'Sentence starters')}">${STARTERS.map((s) => `<button type="button" data-act="starter" data-i="${i}">${esc(s)}</button>`).join('')}</div></div>`).join('')}</div>
        <div class="row" style="margin-top:18px"><button class="btn primary" data-act="save-think">${ICON.check} ${T('Mình viết xong rồi!', 'I\'m done writing!')}</button><button class="btn" data-act="copy-think">${T('Sao chép để gửi thầy cô', 'Copy to send to my teacher')}</button></div>
        <div id="sn-fb" aria-live="polite"></div></div>`;
    el.querySelectorAll('textarea').forEach((ta) => ta.addEventListener('input', () => { nt.a[+ta.dataset.i] = ta.value; save(); }));
    if (cur && cur.snFb) { const f = cur.snFb; el.querySelector('#sn-fb').innerHTML = f(); }
  }
  function thinkText(t) {
    const nt = S.notes[t.id] || { a: [] };
    return `${T('Trâu Con Kể Chuyện', 'Little Buffalo Tells Stories')} · ${T('Ngày', 'Day')} ${t.id}: ${t.title}\n${T('Cảm xúc', 'Feeling')}: ${nt.feel ? feelName(nt.feel) : '…'}\n` + t.think.map((q, i) => `${i + 1}. ${q}\n${(nt.a[i] || '').trim() || '…'}`).join('\n');
  }

  /* ── bong bóng nghĩa của từ ── */
  const pop = document.getElementById('pop');
  let popFor = null;
  const keepLabel = (got) => (got ? ICON.check + ' ' + T('Đã nhớ', 'Saved') : ICON.heart + ' ' + T('Mình nhớ rồi', 'I know it'));
  function openPop(btn, t, w) {
    const d = t.words[w]; if (!d) return;
    closePop(); popFor = btn; btn.setAttribute('aria-expanded', 'true');
    const got = S.words[t.id + '|' + w];
    pop.setAttribute('aria-label', T('Nghĩa của từ', 'Word meaning'));
    pop.innerHTML = `<button class="x" data-act="close-pop" aria-label="${T('Đóng', 'Close')}">×</button><p class="w-big" lang="vi">${esc(w)}</p><p class="mean" lang="vi">${esc(d[0])}</p><p class="en" lang="en">${esc(d[1])}</p>
      <div class="row"><button class="btn small" data-act="say-word" data-t="${t.id}" data-w="${esc(w)}">${ICON.sound} ${T('Nghe', 'Listen')}</button><button class="btn small ${got ? 'green' : 'primary'}" data-act="keep-word" data-t="${t.id}" data-w="${esc(w)}">${keepLabel(got)}</button></div>`;
    pop.hidden = false;
    const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = Math.min(Math.max(12, r.left + r.width / 2 - pw / 2), innerWidth - pw - 12);
    let top = r.bottom + 10; if (top + ph > innerHeight - 12) top = Math.max(12, r.top - ph - 10);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    sfx.pop();
  }
  function closePop() { pop.hidden = true; if (popFor) popFor.setAttribute('aria-expanded', 'false'); popFor = null; }
  window.addEventListener('scroll', () => { if (!pop.hidden) closePop(); }, { passive: true });

  /* ── bấm ── */
  document.addEventListener('click', (e) => {
    const w = e.target.closest('.w, .w-open');
    if (w && cur) { e.preventDefault(); if (popFor === w) closePop(); else openPop(w, cur.t, w.dataset.w); return; }
    if (!pop.hidden && !e.target.closest('#pop')) closePop();
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, t = cur && cur.t;
    switch (act) {
      case 'sound': S.sound = !S.sound; save(); if (!S.sound) stopSpeak(); break;
      case 'en': if (window.TTV && TTV.datNgonNgu) TTV.datNgonNgu(EN() ? 'vi' : 'en'); break; // bộ mẫu phát "ttv-ngon-ngu" → vẽ lại
      case 'filter': filter = b.dataset.k; viewHome(); document.getElementById('luoi').scrollIntoView(); break;
      case 'next': if (t) turn(t, cur.page + 1); break;
      case 'prev': if (t) turn(t, cur.page - 1); break;
      case 'goto-page': if (t) turn(t, +b.dataset.p); break;
      case 'doc-ca': if (t) { if (doc.on && doc.t === t) docTamDung(); else docBatDau(t); } break;
      case 'doc-cham': doc.cham = !doc.cham; if (doc.am && doc.on && !doc.may) datToc(doc.am); veNutDoc(); toast(doc.cham ? T('Trâu Con sẽ đọc chậm hơn.', 'Little Buffalo will read more slowly.') : T('Trâu Con đọc tốc độ thường.', 'Normal reading speed.')); break;
      case 'say-char': if (t) { const c = t.chars[+b.dataset.i]; if (c) speak(`${c[0]}. ${c[2]}`, `audio/t${pad(t.id)}-nv${+b.dataset.i + 1}.mp3`); } break;
      case 'xem-video': if (t) moVideo(t, b); break;
      case 'dong-video': dongVideo(); break;
      case 'read-page': if (t) { const p = cur.page; if (p >= 1 && p <= t.pages.length) speak(plain(t.pages[p - 1][2]), audioFile(t, p)); else if (p === 0) speak(t.title, `audio/t${pad(t.id)}-p00.mp3`); } break;
      case 'say-msg': if (t) speak(t.msg, `audio/t${pad(t.id)}-thong-diep.mp3`); break;
      case 'speak': speak(b.dataset.text); break;
      case 'say-word': speak(b.dataset.w); break;
      case 'keep-word': { const k = b.dataset.t + '|' + b.dataset.w; S.words[k] = S.words[k] ? 0 : 1; if (!S.words[k]) delete S.words[k]; save(); sfx.ok();
        b.className = 'btn small ' + (S.words[k] ? 'green' : 'primary'); b.innerHTML = keepLabel(S.words[k]);
        document.querySelectorAll(`.wchip[data-w="${CSS.escape(b.dataset.w)}"]`).forEach((c) => { c.classList.toggle('got', !!S.words[k]); c.innerHTML = (S.words[k] ? ICON.check : '') + esc(b.dataset.w); });
        if (S.words[k]) toast(T('Đã cất vào Sổ từ của em!', 'Saved to My word book!')); break; }
      case 'close-pop': closePop(); break;
      case 'hint': b.classList.toggle('open'); break;
      case 'redo-order': pOrder(t, document.getElementById('panel')); break;
      case 'flipcard': b.classList.toggle('flip'); sfx.flip(); break;
      case 'start-wq': pWordQuiz(t, document.getElementById('panel'), true); break;
      case 'redo': { const k = b.dataset.k, el = document.getElementById('panel'); if (k === 'do') pWordQuiz(t, el, true); if (k === 'dien') pFill(t, el); if (k === 'th') pSituation(t, el); break; }
      case 'feel': { const nt = S.notes[t.id]; nt.feel = b.dataset.f; save(); b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); sfx.pop(); break; }
      case 'starter': { const ta = document.getElementById('tk' + b.dataset.i); const s = b.textContent.replace('…', ' '); ta.value = (ta.value.trim() ? ta.value.trim() + ' ' : '') + s; ta.focus(); ta.dispatchEvent(new Event('input')); break; }
      case 'save-think': {
        const nt = S.notes[t.id], fb = document.getElementById('sn-fb');
        const ok = nt.a.filter((x) => (x || '').trim().split(/\s+/).filter(Boolean).length >= 3).length;
        if (!nt.feel || ok < t.think.length) {
          sfx.bad(); const noFeel = !nt.feel;
          cur.snFb = () => `<div style="margin-top:14px">${trau('thinking', noFeel ? 'Các bạn chọn một cảm xúc trước nhé!' : 'Các bạn viết mỗi câu ít nhất vài chữ nhé. Bấm vào câu gợi ý để bắt đầu dễ hơn!', noFeel ? 'Please choose a feeling first!' : 'Write at least a few words for each question. Tap a sentence starter to begin more easily!')}</div>`;
          fb.innerHTML = cur.snFb(); break;
        }
        award(t, 'sn'); ghiKQ(t, 'sn', ok, t.think.length);
        cur.snFb = () => `<div class="done-box" style="margin-top:16px"><img src="${IMG('wave')}" alt="${T('Trâu Con vẫy tay', 'Little Buffalo waving')}"><h2>${T('Cảm ơn các bạn đã chia sẻ!', 'Thank you for sharing!')}</h2><p class="muted" style="margin-top:6px">${isDone(t.id) ? T(`Các bạn đã hoàn thành Ngày ${t.id}. Hẹn gặp lại các bạn ở câu chuyện ngày mai nhé!`, `You have finished Day ${t.id}. See you in tomorrow's story!`) : T('Các bạn xem lại các phần còn thiếu sao nhé.', 'Have a look at the parts that still need a star.')}</p><div class="row">${t.id < ALL.length ? `<a class="btn primary" href="#t${pad(t.id + 1)}">${T('Ngày', 'Day')} ${t.id + 1}: ${VI(esc(byId[t.id + 1].title))} ${ICON.right}</a>` : `<a class="btn primary" href="#ba-muoi-ngay">${T('Về 30 ngày kể chuyện', 'Back to 30 days of stories')}</a>`}</div></div>`;
        fb.innerHTML = cur.snFb();
        break; }
      case 'copy-think': { const txt = thinkText(t); const ok = () => toast(T('Đã sao chép! Các bạn dán vào tin nhắn gửi thầy cô nhé.', 'Copied! Paste it into a message to your teacher.')), no = () => toast(T('Máy chưa cho sao chép. Bố mẹ chụp màn hình gửi thầy cô nhé.', 'This device does not allow copying. Take a screenshot to send to your teacher instead.')); try { navigator.clipboard.writeText(txt).then(ok, no); } catch (err) { no(); } break; }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closePop(); dongVideo(); }
    if (videoMo) return;
    if (!cur || cur.step !== 'doc' || /TEXTAREA|INPUT/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') turn(cur.t, cur.page + 1);
    if (e.key === 'ArrowLeft') turn(cur.t, cur.page - 1);
  });

  /* ── chỉ xem: hạn chế lưu ảnh, kéo thả, lưu trang và in trang ── */
  const guarded = 'img, svg, video, .pic, .face, .pcard, .story-card, .sheet, .fcard';
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest(guarded)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.closest && e.target.closest(guarded)) e.preventDefault(); });
  const noDrag = () => document.querySelectorAll('img:not([draggable])').forEach((i) => i.setAttribute('draggable', 'false'));
  new MutationObserver(noDrag).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['s', 'p'].includes((e.key || '').toLowerCase())) { e.preventDefault(); toast(T('Trang này chỉ để xem trực tuyến.', 'This site is for online viewing only.')); }
  });

  /* ── điều hướng ── */
  function route(giuCuon) {
    closePop(); docDung(); dongVideo(); stopSpeak();
    const h = location.hash.replace('#', '');
    const m = h.match(/^t(\d{2})(?:-([a-z]+))?$/);
    /* bộ mẫu chung: màn đọc truyện và màn chơi dùng nền kem trơn; màn chào dùng cảnh trời – mây – ruộng */
    if (m && byId[+m[1]]) document.body.setAttribute('data-ttv-nen', 'don-gian'); else document.body.removeAttribute('data-ttv-nen');
    document.querySelectorAll('.nav a').forEach((a) => a.removeAttribute('aria-current'));
    const mark = (r) => { const a = document.querySelector(`.nav a[data-r="${r}"]`); if (a) a.setAttribute('aria-current', 'page'); };
    if (m && byId[+m[1]]) { mark('ba-muoi-ngay'); if (!choPhep(+m[1])) return; viewStory(byId[+m[1]], m[2] || 'nv'); window.scrollTo(0, 0); return; }
    cur = null;
    if (h === 'so-tu') { mark('so-tu'); viewNotebook(); }
    else if (h === 'ba-muoi-ngay') { mark('ba-muoi-ngay'); viewHome(!giuCuon); return; }
    else if (h === 'dieu-khoan') { mark('trang-dau'); viewHome(); if (!giuCuon) document.getElementById('dieu-khoan').scrollIntoView(); return; }
    else { mark('trang-dau'); viewHome(); }
    if (!giuCuon) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => route());
  // Cổng trả lời chế độ học sau khi trang đã vẽ: kiểm tra lại truyện đang mở, vẽ lại danh sách (nhãn học thử)
  document.addEventListener('ttv-che-do', () => {
    const m = location.hash.replace('#', '').match(/^t(\d{2})(?:-([a-z]+))?$/);
    if (m && byId[+m[1]]) choPhep(+m[1]);
    else route();
  });

  /* ── đổi ngôn ngữ: vẽ lại màn đang mở, giữ vị trí cuộn và lượt chơi ── */
  let ngonNguDaVe = EN();
  function doiNgonNgu(batBuoc) {
    paintStatic(); updateTop();
    const en = EN();
    if (!batBuoc && en === ngonNguDaVe) return;
    ngonNguDaVe = en;
    closePop();
    const y = window.scrollY;
    if (cur && document.getElementById('panel')) redrawStory();
    else route(true);
    window.scrollTo(0, y);
  }
  document.addEventListener('ttv-ngon-ngu', () => doiNgonNgu(true));
  // Bộ mẫu nạp sau (defer): khi TTV sẵn sàng, cập nhật nút và vẽ lại nếu ngôn ngữ khác lúc vẽ đầu
  document.addEventListener('DOMContentLoaded', () => doiNgonNgu(false));
  window.addEventListener('load', () => doiNgonNgu(false));

  paintStatic();
  updateTop();
  route();
})();
