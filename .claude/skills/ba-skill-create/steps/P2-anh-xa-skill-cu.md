# P2 — Bảng ánh xạ skill cũ (MIGRATE)

- Dùng: IN-04, IN-05
- Làm:
  1. Đọc hết `SKILL.md` cũ cùng mọi file trong thư mục skill (`references/`, `steps/`, template, script).
  2. Lập bảng ánh xạ: mỗi đoạn (mục, bảng, danh sách) của skill cũ một dòng → vị trí trong khung (Mục đích / Mode / IN / P / R / F / OUT / Checklist BA / Phạm vi / `references/`).
  3. Đoạn không gán được, hoặc vi phạm L-05 / L-06 của RULES.md → cột "Đề xuất bỏ / viết lại" kèm lý do (R-03).
  4. Thêm dòng bắt buộc **"Cách gọi"**: cũ (model-invoked / user-invoked) → mới, và mọi file trong `.cursor/skills/` và `.cursor/workflows/` nhắc tới `<name>`. Có file nào tự kích hoạt skill theo tên mà skill mới là user-invoked → "Đề xuất bỏ / viết lại": sửa file đó trỏ thẳng đường dẫn `.cursor/skills/<name>/SKILL.md`, hoặc giữ model-invoked.
  5. Rút phiếu ý tưởng 5 mục (name, Mục đích, Input chính, Output chính, Vị trí trong chuỗi) từ skill cũ; giữ `name` cũ.
  6. Tạo `.scratch/ba-skill-create/<name>/_state.md` (F-03), ghi phiếu ý tưởng và bảng ánh xạ, `input_documents` = mọi file đã đọc ở việc 1.
- Ra: phiếu ý tưởng và bảng ánh xạ trong `_state.md`.
- Xong khi: mọi đoạn của skill cũ có đúng một dòng trong bảng ánh xạ, bảng có dòng "Cách gọi" kèm danh sách file nhắc tới `<name>`, và cả 5 mục phiếu ý tưởng có giá trị.

Bước tiếp: đọc [P3-chon-dang.md](P3-chon-dang.md)
