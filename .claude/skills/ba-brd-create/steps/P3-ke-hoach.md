# P3 — Lập kế hoạch thay đổi

- Dùng: bản đồ P2, IN-02 … IN-05, OUT-02
- Làm:
  1. Mỗi dòng A/M/D + mỗi rule của CR → các thay đổi cụ thể trên BRD: mục, nội dung hiện tại, đề xuất, căn cứ (R-01, R-11). Mã mới lấy theo R-03.
  2. Dòng thiếu căn cứ (câu hỏi chưa ✅) → mục C "Chờ căn cứ" (R-06).
  3. Thay đổi thuật ngữ → quét **từng lượt** xuất hiện, phân loại **Đổi / Giữ / Cần BA quyết** (R-02, R-04).
  4. Nguồn vênh nhau → mục D "Cần BA quyết" (R-05).
  5. Thấy chỗ khác có vẻ sai nhưng không có căn cứ → mục E "Phát hiện thêm, chưa sửa" (R-01, R-07).
  6. Ghi các mục A–E và Tóm tắt vào thân OUT-02 theo [change-plan-template.md](../references/change-plan-template.md).
- Ra: thân OUT-02.
- Xong khi: mọi dòng A/M/D và mọi rule của CR đã có ít nhất một thay đổi trong OUT-02 hoặc nằm trong mục C, và mọi lượt thuật ngữ đổi đã được phân loại.
- Cổng: kế hoạch rỗng → **nhánh không cần đổi**: ghi "Không cần đổi" vào OUT-02, báo BA, không tạo version, đọc [P8-cap-nhat-nguoc-cr.md](P8-cap-nhat-nguoc-cr.md) rồi [P10-bao-cao.md](P10-bao-cao.md).

Bước tiếp: đọc [P4-de-xuat-version.md](P4-de-xuat-version.md)
