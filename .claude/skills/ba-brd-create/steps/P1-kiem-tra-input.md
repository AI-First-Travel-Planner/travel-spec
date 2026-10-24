# P1 — Kiểm tra input và chạy tiếp

- Dùng: IN-01 … IN-08, OUT-02 nếu đã có (F-07)
- Làm:
  1. Tìm OUT-02 của CR trong IN-02 theo đường dẫn F-07. Có và `steps_completed` chưa có P10 → chạy tiếp theo khối Trạng thái (SKILL.md mục 2.1), bỏ qua các việc còn lại của bước này.
  2. Kiểm từng dòng bảng INPUT theo cột "Hợp lệ khi".
  3. So phiên bản BRD mà CR / Draft / QA nhắc tới với `version` của IN-01 (R-13). Lệch → cổng bên dưới, xong cổng mới sang việc 4.
  4. Chốt mode: CR phát sinh module độc lập và BA xác nhận cần BRD riêng → CREATE; còn lại → UPDATE.
  5. Tạo OUT-02 theo F-07: frontmatter `mode`, `target_version` (để trống), `input_documents` = các IN đạt, `steps_completed`; bảng đầu điền dòng BRD đầu vào, CR, phiên bản CR phân tích.
- Ra: danh sách input đạt / thiếu, OUT-02 (khung).
- Xong khi: mọi dòng IN-01 … IN-08 đã đánh dấu đạt hoặc thiếu, phiên bản BRD trong CR / Draft / QA đã so với IN-01, và OUT-02 đã tạo.
- Cổng: thiếu input "Dừng" → dừng. Lệch phiên bản → R-00 — trình "Áp CR vào [IN-01 vX] dù CR phân tích trên [vY]?": **D** áp vào IN-01; **S** BA chỉ file BRD khác làm IN-01, kiểm lại từ việc 2; **H** dừng.

Bước tiếp: UPDATE → đọc [P2-ban-do-brd.md](P2-ban-do-brd.md); CREATE → chạy `gen-brd` theo bảng Mode, rồi đọc [P7-kiem-soat-phien-ban.md](P7-kiem-soat-phien-ban.md)
