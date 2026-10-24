# P2 — Phiếu ý tưởng (CREATE)

- Dùng: IN-03, IN-05
- Làm:
  1. Điền phiếu ý tưởng 5 mục từ lời BA (R-01):
     - **name** theo L-01 của RULES.md (R-06);
     - **Mục đích**: skill biến cái gì thành cái gì;
     - **Input chính**: tài liệu BA đưa vào, mỗi tài liệu một dòng;
     - **Output chính**: tài liệu skill làm ra, mỗi tài liệu một dòng;
     - **Vị trí trong chuỗi**: chạy sau / trước skill nào trong IN-05 (không thuộc chuỗi → ghi "độc lập").
  2. Mục nào BA chưa nói → hỏi gộp trong một lượt.
  3. Tạo `.scratch/ba-skill-create/<name>/_state.md` (F-03), ghi phiếu ý tưởng, `input_documents` = các file BA đưa.
- Ra: phiếu ý tưởng trong `_state.md`.
- Xong khi: cả 5 mục có giá trị từ lời BA và `name` khác mọi skill trong IN-05.

Bước tiếp: đọc [P3-chon-dang.md](P3-chon-dang.md)
