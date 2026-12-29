# OPEN-QUESTIONS TRACKER — afp-ecosystem · 23/10/2026

> Câu hỏi **nghiệp vụ** dùng mã `Q-NN` và sống ở BRD §17 — không chép sang đây, chỉ liệt kê cái đang chặn.
> Câu hỏi **kỹ thuật / vận hành** dùng mã `OQ-NN` và sống ở đây. Mã bền vững suốt dự án.

## Đang chặn (từ Master Plan v1.2 §5 và Feature List v2.2 §6)

| ID | Việc | Chặn | Chủ | Cần xong trước |
|---|---|---|---|---|
| OQ-01 | Chọn nhà cung cấp AI, bản đồ, dữ liệu địa điểm, email (ADR-E03…E06) | G3 (nhóm Luồng AI) | P1 + P2 | Dựng tích hợp thật |
| OQ-02 | Tài khoản Google Play + ≥12 người thử đã mời | Mở closed testing | P1 + P3 | Mở closed testing |
| OQ-03 | Dữ liệu mẫu 1 điểm đến cho walking skeleton | Luồng AI tạo lịch trình | P4 | Nhóm Luồng AI |
| OQ-04 | Nguồn đủ giờ mở cửa, thời lượng, giá cho 6 điểm đến | FL-07, 13, 14, 33 | P2 + P4 | Nộp production |
| Q-19 | Nghị định hướng dẫn Luật 91/2025/QH15 | FL-31, chính sách quyền riêng tư, FL-23, 25 | P1 | Nộp production |
| Q-07, Q-08, Q-09, Q-30 | Vị trí nền · tiêu chí vi phạm · xung đột nhóm · ngưỡng tương đồng | PRD-GD3 | P1 | Bắt đầu GĐ3 |

## Từ PRD-GD1 v0.1 (chi tiết + FR bị chặn: `prd/PRD-GD1.md` §14 — trước v2.0 là §10)

| ID | Việc (tóm tắt) | Chặn | Chủ | Cần xong trước |
|---|---|---|---|---|
| OQ-15 | Bộ đo p95 + môi trường demo | NFR-ATP-10, 11 | Bình | Nhóm Hoàn thiện |
| OQ-16 | Audit trail · RPO/RTO · giới hạn tải | cắt ngang | Bình | Nhóm Must còn lại |
| OQ-20 | Thời hạn liên kết xác minh / đặt lại mật khẩu | F-GD1-02, 05 | Bình | Nhóm Must còn lại |
| OQ-22 | Ngưỡng dừng chờ AI + số lần thử lại | F-GD1-14, 30 | Bình | Nhóm Luồng AI |
| OQ-27 | Thời gian nhà cung cấp AI, email lưu dữ liệu đã gửi; nêu ở màn xoá và chính sách | F-GD1-08, 36 | Bình + Sang | Nhóm Hoàn thiện |
| OQ-28 | Chỉ số đối nghịch (counter metric) của GĐ1: chỉ số, ngưỡng, cách đo — nguồn chưa nêu, phát sinh khi chuyển PRD-GD1 sang mẫu PRD giai đoạn (v2.0) | PRD-GD1 §4 (không chặn feature) | Sang | Chờ chủ dự án đặt |

Thời điểm cần xong lấy theo nhóm việc dùng tới feature (`PRD-GD1.md` §13); chủ dự án chỉnh khi duyệt.

## Đã đóng

| ID | Kết luận | Ngày | Nguồn |
|---|---|---|---|
| OQ-12 | Thứ tự điểm đến theo phương tiện liên tỉnh người dùng chọn; thiếu thời gian cho phương tiện đó ⇒ `insufficient_data`, giữ thứ tự nhập, không thay phương tiện khác | 09/12/2026 | Bình chốt · Sang duyệt — ADR-E05 sửa 09/12/2026 lần 2, `route-api.md` v0.2 |
| OQ-05 | Đăng nhập trên mọi thiết bị đều thấy chuyến đi đã lưu; "không đồng bộ nhiều thiết bị" = không đồng bộ offline/thời gian thực | 23/10/2026 | Sang — checkpoint PRD-GD1 |
| OQ-06 | Đổi ngày, điểm đến hoặc thứ tự khi đã có lịch trình: giữ lịch trình cũ + cảnh báo lệch, gợi ý tạo lại | 23/10/2026 | Sang — checkpoint PRD-GD1 |
| OQ-09 | Tài khoản chưa xác minh dùng đầy đủ, có nhắc; chưa xác minh không đặt lại mật khẩu được | 23/10/2026 | Sang — PRD-GD1 v1.6 |
| OQ-13 | Tỷ lệ phù hợp trên số phương án hiển thị; chuyến không sở thích xét địa điểm phổ biến; ≤4/20 chuyến không sở thích | 23/10/2026 | Sang — PRD-GD1 v1.6 |
| OQ-17 | Data safety khai đủ (gồm dữ liệu gửi AI, bản đồ, email, nhật ký lỗi); GĐ1 không thu analytics | 23/10/2026 | Sang — PRD-GD1 v1.6 |
| OQ-23 | Google trùng email đã xác minh ⇒ gộp; chưa xác minh ⇒ đăng nhập mật khẩu trước | 23/10/2026 | Sang — PRD-GD1 v1.6 |
| OQ-14 | Mật khẩu ≥8 ký tự, khoá 15' sau 5 lần sai; giao diện tiếng Việt | 23/10/2026 | Sang — PRD-GD1 v1.5 |
| OQ-25 | Sửa từ hai thiết bị: báo xung đột, tải lại, không ghi đè | 23/10/2026 | Sang — PRD-GD1 v1.5 |
| OQ-10 | Xoá qua web: form + mã xác minh gửi email (cả tài khoản Google), xử lý thủ công ≤7 ngày | 23/10/2026 | Sang — PRD-GD1 v1.3 |
| OQ-08 | Thời lượng: nhà cung cấp + nhập tay bổ sung có ghi nguồn "nhập tay"; ≥80% điểm tham quan mỗi điểm đến trước khi nộp production | 23/10/2026 | Sang — PRD-GD1 v1.2 |
| OQ-24 | Sở thích: ẩm thực, thiên nhiên, biển, văn hoá – lịch sử, mua sắm, vui chơi giải trí, chụp ảnh, nghỉ dưỡng · phong cách: tiết kiệm, cân bằng, thoải mái · mức phù hợp = số sở thích khớp nhãn | 23/10/2026 | Sang — PRD-GD1 v1.2 |
| OQ-26 | Số điểm đến > số ngày lịch: chặn khi tạo chuyến đi | 23/10/2026 | Sang — PRD-GD1 v1.2 |
| Q-25 | Bản sao lưu và nhật ký xoá trong tối đa 30 ngày sau khi xoá tài khoản | 23/10/2026 | Sang — PRD-GD1 v1.2 |
| OQ-07 | Khung 08:00–21:00 giờ địa phương; cắt theo giờ đi/giờ về nếu có; ngày đi là hôm nay thì từ giờ tạo làm tròn lên mốc 30 phút (BRULE-ATP-45); tạo sau 20:00 thì ngày 1 chỉ có gợi ý chưa xếp giờ. CR-016 (29/12/2026) thêm luật khung 07:00–22:00 khi bật chế độ lịch trải cả ngày | 23/10/2026 | Sang — PRD-GD1 v1.1 |
| OQ-18 | Tổng chi phí tính theo lựa chọn lưu trú/ăn uống xếp đầu, ghi "tính theo lựa chọn 1" | 23/10/2026 | Sang — PRD-GD1 v1.1 |
| OQ-19 | Bằng tổng: ít khoản "chưa gồm" trước, rồi thứ tự sinh; dự phòng làm tròn lên 1.000 VND | 23/10/2026 | Sang — PRD-GD1 v1.1 |
| OQ-21 | Hệ thống tự chia số ngày giữa các điểm đến, mỗi điểm đến ≥1 ngày, người dùng sửa sau | 23/10/2026 | Sang — PRD-GD1 v1.1 |
| OQ-11 | Tài khoản đã xoá không khôi phục theo yêu cầu; bản sao lưu chỉ để phục hồi sự cố tới hết chu kỳ Q-25 | 23/10/2026 | Sang — checkpoint PRD-GD1 |
