# Giọng đọc VieNeu – Truyện cổ tích

Từ 13-12-2026 (CVCEC duyệt), 442 câu của 30 truyện trong `can-doc.tsv` (tệp `audio/tNN-….mp3`, danh sách người thu ở `AM-THANH.md`) đọc bằng **VieNeu-TTS v3 Turbo** (gói `vieneu` 3.8.7, Apache-2.0), thay giọng AI Elio/Kore (Google Gemini) cũ. Giọng tạm, dùng tới khi có giọng người thu.

- **Phân giọng** (`giong.tsv`, do `tools/phan_giong.py` ghi theo tên tệp):
  - giọng nam **Hải Đăng** – lời Trâu Con: mở đầu `tNN-mo-dau` (30), chen vào trang `tNN-pKK-tc` (23), thông điệp `tNN-thong-diep` (30);
  - giọng nữ **Ngọc Huyền** – tên truyện `tNN-p00`, lời truyện `tNN-pKK`, thẻ nhân vật `tNN-nvK` (cột `ly_do` ghi `nghi-ngo` vì giao diện gọi là "Trâu Con đọc"; CVCEC muốn Trâu Con đọc cả truyện thì đổi luật trong `tools/phan_giong.py`).
- **Robot:** `.github/workflows/giong-ai.yml` → `tools/giong_vieneu.py`, chạy trên GitHub Actions (CPU, không cần khoá API). Chạy khi sửa `chay.txt`, `can-doc.tsv`, `giong.tsv` hoặc `bo.txt`, hoặc bấm tay ở Actions → "Giọng đọc VieNeu" → Run workflow. Trang tự phát tệp có trong `audio/`, không cần bảng.
- **Video kể chuyện** (`video/*.mp4`): 30 video còn giọng Elio ghi sẵn, chưa dựng lại trong lượt 13-12-2026. Khi CVCEC đồng ý, dựng lại bằng `tools/dung-video.mjs` (công cụ tự chèn lời mở đầu, nhân vật, lời chen vào khi đã có tệp).
- **Sổ tệp đã tạo:** `vieneu.tsv` (giọng, mã chữ, độ dài, độ to). Câu sửa chữ hoặc đổi giọng thì robot tạo lại. Tệp có sẵn mà sổ chưa ghi (bản thu người thật đặt vào sau) thì giữ nguyên.
- **Nghe kỹ:** `vieneu-kiem-tra.tsv` liệt kê tệp quá ngắn/dài so với số tiếng hoặc nhỏ tiếng.
- **Đọc lại một câu:** xoá dòng của tệp đó trong `vieneu.tsv` (hoặc xoá tệp), rồi chạy robot.
- **Không tạo một câu (để người thu tay):** ghi đường dẫn tệp vào `bo.txt`, mỗi dòng một tệp.
- **Tiến độ:** `trang-thai.md`; nhật ký: `nhat-ky.txt`.
