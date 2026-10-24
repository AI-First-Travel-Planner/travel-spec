# P1 — Kiểm tra input và chạy tiếp

- Dùng: IN-01 … IN-06
- Làm:
  1. Tìm `.scratch/ba-skill-create/*/_state.md` có `steps_completed` chưa có P8. Có → hỏi BA chạy tiếp skill đó hay bắt đầu skill mới; chạy tiếp → làm theo khối Trạng thái ở SKILL.md mục 2.1, bỏ qua các việc còn lại của bước này.
  2. Chốt mode: BA chỉ ra một skill `.cursor/skills/<name>/` đang có → MIGRATE; còn lại → CREATE.
  3. Kiểm từng dòng bảng INPUT theo cột "Hợp lệ khi" với mode đã chốt.
- Ra: mode, danh sách input đạt / thiếu.
- Xong khi: mode đã chốt và mọi dòng IN áp dụng cho mode đó đã đánh dấu đạt hoặc thiếu.
- Cổng: thiếu input "Dừng" → dừng, báo BA input nào thiếu.

Bước tiếp: CREATE → đọc [P2-y-tuong.md](P2-y-tuong.md); MIGRATE → đọc [P2-anh-xa-skill-cu.md](P2-anh-xa-skill-cu.md)
