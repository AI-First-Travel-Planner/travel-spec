# Checklist kiểm tra — A dùng ở P9 (máy tự kiểm), B dùng ở mục 3.2 (BA kiểm)

## A. Máy tự kiểm (P9)

Chạy trên OUT-01 và OUT-06, so với bản đồ BRD lập ở P2 và OUT-02 đã duyệt. Báo kết quả từng dòng: ✅ / ❌ + vị trí.

| # | Kiểm | Cách làm | Đạt khi |
|:--|:--|:--|:--|
| A1 | Từ cấm | Tìm không phân biệt hoa thường từng từ trong `terminology_banned` | Mọi lượt còn lại đều thuộc `technical_keep`, ngoại lệ trong constants, hoặc dòng "Giữ"/"Chờ căn cứ" của OUT-02 |
| A2 | Không mất ID | Liệt kê ID theo mẫu mã ở P2 trên OUT-01, so với danh sách của IN-01 | Mọi ID cũ còn nguyên, hoặc có "Withdrawn" + lý do; không ID nào bị đánh số lại |
| A3 | Mục lục và anchor | Với mỗi dòng Mục lục, tính slug theo F-02 và tìm heading tương ứng | 100% link Mục lục trỏ đúng heading |
| A4 | Change log | Dòng mới trong "Lịch sử thay đổi" có mã CR; `version` front matter = version dòng cuối | Khớp |
| A5 | Khớp kế hoạch | Mỗi dòng A và B "Đổi" của OUT-02 có trong OUT-01; diff IN-01 ↔ OUT-01 không có thay đổi ngoài OUT-02 (trừ front matter, Lịch sử thay đổi) | Không thiếu, không thừa |
| A6 | Mã nội bộ trong thân | Tìm mã CR / mã câu hỏi (`CR-`, `Q-`) trong thân BRD | Chỉ xuất hiện trong Lịch sử thay đổi (F-06) |
| A7 | Không sửa bản gốc | So IN-01 với trạng thái trước khi chạy | IN-01 không đổi (R-08) |
| A8 | Cập nhật ngược CR | Đọc bảng A/M/D và lịch sử thay đổi trong OUT-06 | Mọi dòng A/M/D có giá trị cột "Áp dụng vào BRD" khớp OUT-02; lịch sử thay đổi của CR có dòng mới |

Lỗi do P6–P8 → sửa và kiểm lại. Lỗi cần sửa ngoài OUT-02 → đưa vào "Phát hiện thêm", không sửa.

## B. BA kiểm soát chất lượng (in ở cuối OUT-07)

```markdown
### Checklist BA — trước khi chấp nhận BRD v[X.Y.Z]

- [ ] Đọc lại các câu đã đổi thuật ngữ ở mục Mục tiêu (BO), Business Rules, KPI: nghĩa nghiệp vụ không đổi.
- [ ] Tên use case / tính năng sau khi đổi vẫn đúng thứ khách hiểu.
- [ ] Các mục "Cần BA quyết" đã được quyết và ghi decision log.
- [ ] Mức version và "có cần ký lại" đúng với thực tế phạm vi.
- [ ] Đối chiếu ngẫu nhiên 3–5 dòng của kế hoạch với BRD mới.
- [ ] Bảng "Chờ căn cứ" đã có người và hạn trả lời trong QA Tracking.
- [ ] Đã giao các tài liệu hạ nguồn (OUT-08) cho người phụ trách.
```
