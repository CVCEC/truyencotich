# Trâu Con Kể Chuyện

Kho truyện cổ tích Việt Nam của **Trường Tiếng Việt Của Em** (CVCEC). Giai đoạn thí điểm: **30 ngày, 30 câu chuyện**, mỗi ngày một truyện, Trâu Con dẫn dắt từ đầu đến cuối.

Mỗi truyện có 8 phần:

1. **Nhân vật**: tranh bìa, lời mở đầu của Trâu Con, thẻ giới thiệu từng nhân vật.
2. **Đọc truyện**: sách lật từng trang (vuốt, bấm mũi tên hoặc chạm góc trang). Từ cần nhớ được tô vàng; chạm vào để xem nghĩa tiếng Việt, nghĩa tiếng Anh, nghe đọc và cất vào **Sổ từ của em**.
3. **Thông điệp**: lời nhắn nhủ của truyện và câu tục ngữ, ca dao liên quan.
4. **Xếp tranh**: xếp tranh đúng thứ tự, sau đó nhìn tranh kể lại truyện (chạm tranh để xem gợi ý).
5. **Đố từ**: lật thẻ ôn từ, rồi đọc nghĩa chọn từ đúng.
6. **Điền từ**: câu lấy từ chính trang truyện, chọn từ cần nhớ điền vào chỗ trống.
7. **Tình huống**: câu hỏi trắc nghiệm về truyện và “nếu là em, em sẽ làm gì?”.
8. **Suy ngẫm**: chọn cảm xúc, viết câu trả lời (có câu gợi ý để bắt đầu), nút sao chép để gửi thầy cô.

Nút **EN** ở góc trên hiện lời giải thích tiếng Anh ngắn ở mọi phần.

## Các file

| File | Dùng để |
|---|---|
| `index.html` | Trang chính |
| `truyen-01-10.js`, `truyen-11-20.js`, `truyen-21-30.js` | **Nội dung 30 truyện**. Sửa lời truyện, từ vựng, câu hỏi ở đây (cách viết có ghi ở đầu file `truyen-01-10.js`) |
| `art.js` | Tranh minh hoạ SVG theo màu thương hiệu (cùng bộ hình với Kho Báu Lời Ông Bà) và “câu tả cảnh” để vẽ tranh từng trang |
| `app.js` | Phần chạy trang, sách lật và trò chơi |
| `style.css` | Giao diện riêng của trang. Màu và phông trỏ sang biến `--ttv-*` của bộ mẫu chung |
| `CLAUDE.md` | Nội quy chung của các trang Trường Tiếng Việt Của Em (chép từ CVCEC/mau-chung) |
| `assets/` | Hình Trâu Con chính thức (không vẽ lại, không kéo giãn) |
| `audio/` | Tệp giọng đọc (giọng tạm VieNeu-TTS từ 13-12-2026, hoặc bản thu người thật) |
| `robots.txt` | Chặn công cụ AI thu thập dữ liệu và chặn Google đưa ảnh lên kết quả tìm kiếm |
| `AM-THANH.md` | Danh sách câu cần ghi âm và tên file tương ứng |
| `tools/am-thanh.mjs` | Tạo lại `AM-THANH.md` sau khi sửa truyện và thêm câu mới vào `giong-ai/can-doc.tsv`: `node tools/am-thanh.mjs` |
| `video/` | Video kể chuyện 2D (`tNN.mp4`, ảnh bìa `.jpg`, phụ đề `.vi.vtt`/`.en.vtt`) và `danh-sach.js` |
| `tools/dung-video.mjs`, `tools/video/` | Công cụ dựng video kể chuyện (trang dựng hình `khung.html`, phụ đề tiếng Anh `en/tNN.json`) |

## Đưa lên GitHub Pages

1. Tạo repo mới trong tổ chức CVCEC trên GitHub `truyencotich`.
2. Tải **toàn bộ** các file và thư mục `assets`, `audio`, `tools` lên nhánh `main`.
3. Vào **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, thư mục `/ (root)`.
4. Ở mục **Custom domain**, điền tên miền phụ `truyencotich.cvcec.org` (file `CNAME` đã có sẵn tên này), bấm Save, rồi bật **Enforce HTTPS**.
5. Tại nơi quản lý tên miền cvcec.org (Nhân Hòa), thêm bản ghi **CNAME**: `truyencotich` → `cvcec.github.io`.
6. Trang được nhúng trong cổng https://vietclass.cvcec.org (góc học `cotich`).

## Bộ mẫu chung "Làng Trâu Con"

`index.html` nạp bộ mẫu chung của trường:

```html
<link rel="stylesheet" href="https://mau.cvcec.org/v1/cvcec-chung.css">
<script src="https://mau.cvcec.org/v1/cvcec-chung.js" defer></script>
```

- Bộ mẫu tự chèn thanh trên cùng (logo, các góc học, nút VI/EN) khi mở trang riêng, và dòng bản quyền “Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026” ở cuối trang. Khi nằm trong khung của cổng vietclass.cvcec.org thì không có thanh trên cùng.
- Màu nhấn của trang là màu góc học `cotich` (tím: gốc / đậm / nhạt) lấy từ `TTV_DANH_SACH` trong bộ mẫu. Biến màu cũ trong `style.css` (`--ink`, `--straw`, `--wood-d`…) trỏ sang biến `--ttv-*`.
- Màn chào dùng cảnh trời – mây – ruộng (`.ttv-canh`); màn đọc truyện và màn chơi dùng nền kem trơn (`data-ttv-nen="don-gian"`).
- Lời truyện và chữ tập đọc dùng phông Andika (`--ttv-phong-tap-doc`).

## Giọng đọc (giọng tạm VieNeu-TTS, hoặc bản thu giọng người thật)

Từ 13-12-2026 (CVCEC duyệt) tệp giọng là giọng tạm **VieNeu-TTS** (gói `vieneu` 3.8.7, Apache-2.0), thay giọng AI Elio/Kore (Google Gemini) cũ: lời Trâu Con (mở đầu `tNN-mo-dau`, chen vào trang `tNN-pKK-tc`, thông điệp) đọc bằng giọng nam **Hải Đăng**; tên truyện, lời truyện từng trang, thẻ nhân vật đọc bằng giọng nữ **Ngọc Huyền** (bảng `giong-ai/giong.tsv`, luật ở `tools/phan_giong.py`); tạm dùng tới khi có giọng người thu. Robot `giong-ai/` (GitHub Actions, `tools/giong_vieneu.py`, không cần khoá API) đọc mọi câu trong `giong-ai/can-doc.tsv` và lưu vào `audio/` (tiến độ: `giong-ai/trang-thai.md`). Muốn thay bằng bản thu người thật: đặt tệp đúng tên đè lên tệp AI và xoá dòng của tệp trong `giong-ai/vieneu.tsv` (hoặc ghi vào `giong-ai/bo.txt`); robot không ghi đè tệp mà sổ chưa ghi.

### Ngoại lệ tạm thời: vẫn giữ giọng máy (speechSynthesis)

Nội quy chung (`CLAUDE.md`, quy tắc 7) yêu cầu chỉ dùng tệp giọng chuẩn của trường, không dùng giọng máy của thiết bị. Riêng trang này **tạm thời** vẫn giữ giọng máy làm phương án dự phòng, vì:

- Đọc to là phần chính của truyện: các bạn nhỏ đang tập đọc cần nghe lời truyện. Bỏ giọng máy khi chưa có đủ tệp ghi âm thì nút “Nghe đọc” sẽ không đọc được gì.
- Robot tạo 442 tệp trong `audio/`; trang nào chưa có tệp (hoặc câu mới) thì vẫn cần giọng máy.

Cách nút đọc to đang chạy (trong `app.js`, hàm `speak`; từ 17-11-2026 đi qua bộ mẫu `TTV.phat({ tep, chu })`, trang không gọi speechSynthesis trực tiếp):

1. Ưu tiên phát tệp giọng trong `audio/` (ví dụ `audio/t01-p03.mp3`, `audio/t01-thong-diep.mp3`): truyền `tep` và `chu`.
2. Chưa có tệp đó thì bộ mẫu đọc `chu` bằng giọng tiếng Việt có sẵn trên máy. Máy không có giọng tiếng Việt thì bộ mẫu hiện hướng dẫn cài giọng. Từ vựng và câu trong trò chơi (không có tệp) chỉ truyền `chu`.

Đây là **ngoại lệ tạm thời**. Khi đã ghi âm đủ các câu trong `AM-THANH.md`, sẽ bỏ phần giọng máy cho đúng nội quy.

### Cách thêm tệp ghi âm

1. Mở `AM-THANH.md`: mỗi dòng là một tệp cần ghi, cột đầu là **tên tệp**, cột sau là **lời đọc**. Ví dụ `t01-p03.mp3` là trang 3 của Ngày 1, `t01-p00.mp3` là tên truyện, `t01-thong-diep.mp3` là thông điệp.
2. Ghi âm, lưu thành `.mp3` (mỗi tệp dưới 25 MB), đặt tên **đúng** như trong `AM-THANH.md`.
3. Đặt tệp vào thư mục `audio/` rồi đưa lên GitHub. Không cần sửa code: trang nào có tệp sẽ tự phát tệp đó.
4. Sửa lời truyện xong thì chạy lại `node tools/am-thanh.mjs` để cập nhật `AM-THANH.md`.

## Loa thẻ nhân vật, Nghe cả truyện (CVCEC 04-12-2026)

- Mỗi thẻ nhân vật (phần 1) có nút loa 48px: đọc "Tên. Lời giới thiệu." – phát `audio/tNN-nvK.mp3` nếu có, chưa có thì bộ mẫu đọc bằng giọng máy qua `TTV.phat({ tep, chu })`.
- Phần Đọc truyện có nút **Nghe cả truyện**: Trâu Con đọc tên truyện rồi lần lượt từng trang, tự lật trang, tô sáng đoạn đang đọc và cuộn tới đó. Bấm lại để **Tạm dừng** / **Tiếp tục**; người học tự lật trang hoặc rời phần này thì dừng. Chỉ bắt đầu khi người học bấm.
- Nút **Đọc chậm**: tệp giọng phát `playbackRate` 0,8 giữ cao độ (`preservesPitch`); trang chưa có tệp thì giọng máy đọc với `toc` 0,62 qua `TTV.phat({ chu }, { toc })`. Tốc độ chỉ nhớ trong lúc mở trang (không thêm khoá localStorage).
- Câu mới cần thu âm (152 câu: 30 lời mở đầu `tNN-mo-dau`, 99 thẻ nhân vật `tNN-nvK`, 23 lời Trâu Con chen vào `tNN-pKK-tc`) đã có trong `AM-THANH.md` và cuối `giong-ai/can-doc.tsv`; từ 13-12-2026 robot VieNeu tạo (Hải Đăng cho mở đầu và lời chen vào, Ngọc Huyền cho thẻ nhân vật).

## Video kể chuyện 2D (thí điểm 04-12-2026; đủ 30 truyện từ 05-12-2026)

- Thí điểm 04-12-2026: Ngày 18, 19, 23. CVCEC đồng ý ngày 05-12-2026 làm cho mọi truyện: nay đủ 30 truyện (Ngày 1–30), phụ đề tiếng Anh ở `tools/video/en/t01.json` … `t30.json` (dịch sát lời truyện, giữ tên riêng tiếng Việt; CVCEC soát lại trước khi công bố rộng).
- Trang truyện có nút **Xem video kể chuyện** (phần Nhân vật và phần Đọc truyện) chỉ khi truyện có trong `video/danh-sach.js`. Video mở trong khung trên trang, không tự phát, không có nút tải về; phụ đề tiếng Việt nằm trong hình, phụ đề tiếng Anh là track `.en.vtt` (bật sẵn ở chế độ English).
- Hình: cảnh 2D của chính truyện (`art.js`) trên nền trời – mây – đồi như banner; Trâu Con là ảnh PNG chính thức (chỉ dịch chuyển, phóng đều, xoay nhẹ). Tiếng: tệp giọng có sẵn trong `audio/` (tên truyện, các trang, thông điệp); nhạc nền tổng hợp bằng mã trong công cụ (ngũ cung, đàn tranh, sáo, mõ), ghi "Nhạc: CVCEC tự soạn" ở màn kết. Không dùng giọng máy.
- Lời Trâu Con (mở đầu, chen vào) và thẻ nhân vật chưa có tệp giọng: video hiện lời chen vào bằng chữ, chưa có đoạn mở đầu và đoạn nhân vật. Có tệp rồi thì dựng lại, công cụ tự chèn. (CVCEC duyệt 152 câu này ngày 05-12-2026; lần chạy robot Gemini đầu tiên dừng vì hết tiền trả trước; từ 13-12-2026 robot VieNeu tạo các tệp này. 30 video hiện có vẫn mang giọng Elio ghi sẵn, chưa dựng lại – CVCEC quyết khi nào dựng.)

### Dựng thêm hoặc dựng lại

1. Viết phụ đề tiếng Anh `tools/video/en/tNN.json` (chép một tệp có sẵn; `pages` dịch từng trang theo đúng thứ tự, `asides` theo số trang).
2. Chạy (cần Node, Playwright có Chromium, ffmpeg): `node tools/dung-video.mjs 5 7 12` hoặc `node tools/dung-video.mjs --tat-ca`. Đặt `MAU_CHUNG=/đường/dẫn/mau-chung` (bản mau-chung mới, có `v1/phong/`) để dùng phông của bộ mẫu trên máy; công cụ dừng và báo lỗi nếu phông Nunito, Baloo 2, Andika không nạp được (không dựng bằng phông dự phòng). Dựng thử 12 giây: `node tools/dung-video.mjs 5 --den 12`.
3. Công cụ ghi `video/tNN.*` và cập nhật `video/danh-sach.js` (kèm `?v=` mới); báo lỗi nếu tệp từ 25 MB trở lên. Mỗi video khoảng 2 phút, vài MB.

## Thêm truyện mới

Chép một khối `T({ … })` trong file truyện, đổi `id`, rồi sửa nội dung. Trong lời truyện, viết từ cần nhớ trong ngoặc kép vuông: `[[từ]]`, và thêm nghĩa của từ đó vào `words`. Phần Điền từ và Đố từ tự lấy từ đó ra, không cần viết thêm câu hỏi.

## Học thử (khách chưa đăng nhập)

Góc học chỉ mở trong khung của cổng https://vietclass.cvcec.org (bộ mẫu chung lo phần này). Khách chưa đăng nhập được **học thử truyện Ngày 1 “Sự tích con trâu”** (mã bài `t01`), đủ cả 8 phần. Khách vẫn xem được Trang đầu, danh sách 30 ngày, Sổ từ, phần Bố mẹ/thầy cô và Điều khoản.

- Bài học thử của góc khai ở cổng, trong `chung/gioi-thieu-goc.js` (kho CVCEC/cong-truong-tieng-viet), mục `cotich.thu` (`baiThu: "t01"`).
- `app.js` gọi `TTV.choPhepBai("tNN")` trước khi mở một truyện. Khách mở truyện khác (kể cả gõ thẳng `#t14`) thì bộ mẫu hiện màn “Bạn đã học thử xong một bài!” có nút Đăng nhập, Đăng ký.
- Khi biết đang học thử (sự kiện `ttv-che-do`), lưới truyện ghi “Học thử” ở Ngày 1, “Đăng nhập để học” ở Ngày 2–30; nút “Truyện hôm nay” trỏ về Ngày 1. Người đã đăng nhập không thấy gì khác.

## Tiến độ của học sinh

Ghi kết quả lên cổng (từ 17-11-2026): xong một phần có sao thì gọi `TTV.ghiKetQua` với `bai` = `t01` … `t30`, `hoatDong` = `doc` | `xep` | `do` | `dien` | `th` | `sn`, `soTroChoi` = 6. Không thêm khoá localStorage mới.

### Kết quả từng câu (từ 26-11-2026)

Cùng lần gọi `TTV.ghiKetQua`, bốn trò có câu hỏi gửi thêm `cau: [{ ma, tu, dung, mang, loi }]` (tối đa 40). `dung` = đúng ngay lần chọn/xếp đầu; `tu` luôn lấy từ dữ liệu truyện (tối đa 30 ký tự), không bao giờ là chữ học sinh viết.

| Trò | `ma` | `tu` | `mang` | `loi` khi sai |
|---|---|---|---|---|
| `xep` Xếp tranh | `p01`… (số trang) | tiêu đề trang | `doc-hieu` | `trat-tu` |
| `do` Đố từ | (bỏ trống, lấy từ `tu`) | từ cần nhớ | `tu-vung` | `TTV.loaiLoi(đáp án, từ đã chọn)` nếu có, không thì `nghia` |
| `dien` Điền từ | (bỏ trống) | từ cần điền | `tu-vung` | như Đố từ |
| `th` Tình huống | `q1`… (thứ tự trong `quiz`) | câu hỏi | `doc-hieu` | `khac` |

`doc` (đọc sách lật) và `sn` (suy ngẫm – bài viết tự do của học sinh, chỉ lưu trên máy) không có câu chấm đúng/sai nên không gửi `cau`. Bộ mẫu cũ bỏ qua trường này.

Ngôi sao, Sổ từ và bài suy ngẫm được lưu trên trình duyệt của từng máy (không cần đăng nhập). Đổi máy hoặc xoá dữ liệu trình duyệt thì bắt đầu lại.

## Chỉ xem trực tuyến (bảo vệ nội dung)

Giống trang Triển lãm Em học tiếng Việt:

- Mọi tranh truyện đều có dòng chữ chìm “© CVCEC · Trường Tiếng Việt Của Em · Chỉ xem, không sao chép”.
- Chặn nhấn chuột phải và nhấn giữ để lưu ảnh trên tranh, chặn kéo thả ảnh, chặn phím Ctrl/Cmd+S và Ctrl/Cmd+P. Nếu in, trang chỉ ra một dòng báo “chỉ để xem trực tuyến”.
- Không có nút tải về. (Nút “Sao chép để gửi thầy cô” chỉ sao chép bài suy ngẫm do chính học sinh viết.)
- `robots.txt` và thẻ `meta robots`: yêu cầu Google không đưa ảnh lên kết quả tìm kiếm hình ảnh, chặn các công cụ AI thu thập dữ liệu.
- Khung “Lưu ý về sử dụng tài liệu · Terms of use” (tiếng Việt và tiếng Anh) ở cuối mọi trang, đường dẫn thẳng: `#dieu-khoan`.

Các biện pháp này làm việc sao chép khó hơn với người dùng thông thường, nhưng không thể chặn tuyệt đối (ví dụ chụp màn hình). Chữ chìm giúp tranh luôn mang tên CVCEC nếu bị chụp lại.

## Về nội dung

Các truyện cổ tích, truyền thuyết và ngụ ngôn dân gian Việt Nam được Trường Tiếng Việt Của Em kể lại bằng lời mới, ngắn gọn cho trẻ 5–12 tuổi. Một số chi tiết đáng sợ trong bản gốc được kể nhẹ nhàng hơn (ví dụ: kết truyện Tấm Cám, Cây khế, Thạch Sanh, Chú Cuội).

Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026
