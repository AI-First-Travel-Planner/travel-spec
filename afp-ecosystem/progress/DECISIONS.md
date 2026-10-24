# DECISIONS.md — afp-ecosystem · seed 23/10/2026

> Quyết định xuyên hệ đã chốt, mới nhất ở trên. Một dòng ≤ 300 ký tự; phân tích dài để ở ADR hoặc CR.
> Quyết định do chủ dự án chốt tại chỗ theo `00-authority.md` cũng ghi ở đây nếu chạm >1 hệ.

| Ngày | Quyết định | Người quyết | Nguồn | ADR / CR |
|---|---|---|---|---|
| 24/10/2026 | Chuẩn PRD chia theo tầng: PRD giai đoạn theo mẫu Nexlab `prd/PRD-GD-TEMPLATE.md`; PRD hệ theo DEV-PRD-1.1 (đầu ra skill gen-dev-prd); bỏ "Khung bắt buộc" cũ ở `prd/README.md`. Chuyển PRD-GD1 sang mẫu mới ngay (PR `(ecosystem)` riêng, giữ mọi mã và AC). Mã rủi ro `RISK-ATP-xx` | Sang | Phiên 24/10 | — |
| 24/10/2026 | Đồng bộ hồ sơ: BRD v0.8 (BRULE-ATP-09, 36, 42 làm rõ; thêm BRULE-ATP-43 → 49; §18 phương án hợp lệ ≥1 hoạt động có giờ/ngày; cột PRD §19a), SOW v0.4 (SOW-30, SOW-03, đóng Q-25 — không đổi phạm vi), PRD-GD1 v1.7 (áp phần "nên sửa" của phản biện, thêm OQ-27). F-GD1-39 (đồng ý 18+) và F-GD1-40 (báo phương án AI) chưa đưa vào BRD — chờ chủ dự án quyết có cần CR | Sang | `Docs-BA/` · `prd/PRD-GD1.md` | — |
| 23/10/2026 | PRD-GD1 v1.6: tài khoản chưa xác minh dùng đầy đủ; tỷ lệ phù hợp tính trên số phương án hiển thị; Data safety khai đủ nhà cung cấp, GĐ1 không analytics; Google trùng email đã xác minh thì gộp | Sang | `prd/PRD-GD1.md` | — |
| 23/10/2026 | PRD-GD1 v1.5: đối tượng 18+ có ô đồng ý khi đăng ký (F-GD1-39); nút báo phương án AI không phù hợp, Must (F-GD1-40); mật khẩu ≥8 ký tự, khoá 15' sau 5 lần sai; giao diện tiếng Việt; sửa từ hai thiết bị báo xung đột | Sang | `prd/PRD-GD1.md` | — |
| 23/10/2026 | PRD-GD1 v1.4: phương án hợp lệ cần ≥1 hoạt động có giờ mỗi ngày (bổ sung BRD §18 — cập nhật BRD v0.8); OBJ-ATP-02 tính trên 3 lần chạy đều đạt; ngày đi hôm nay bắt đầu từ giờ tạo tròn 30'; sửa tay/đổi ngân sách tính lại chi phí | Sang | `prd/PRD-GD1.md` | — |
| 23/10/2026 | PRD-GD1 v1.3: chi phí theo phòng/bữa/xe; xoá qua web = form + mã email, xử lý tay ≤7 ngày; liên kết email và tuyến đường do Backend xử lý; phần Backend F-07, 20–23 và F-08 lên S1, F-09 lên S0 | Sang | `prd/PRD-GD1.md` §8, §10 | — |
| 23/10/2026 | PRD-GD1 v1.2: OQ-08 thời lượng = nhà cung cấp + nhập tay có nguồn, ≥80%/điểm đến; OQ-24 danh mục 8 sở thích + 3 phong cách; OQ-26 chặn số điểm đến > số ngày; Q-25 sao lưu xoá trong 30 ngày | Sang | `prd/PRD-GD1.md` §10 | — |
| 23/10/2026 | PRD-GD1 v1.1: OQ-07 khung giờ 08:00–21:00; OQ-18 chi phí tính theo lựa chọn lưu trú/ăn uống xếp đầu; OQ-19 bằng tổng thì ít "chưa gồm" trước, dự phòng tròn lên 1.000 VND; OQ-21 hệ thống tự chia ngày, mỗi điểm đến ≥1 ngày | Sang | `prd/PRD-GD1.md` §10 | — |
| 23/10/2026 | PRD-GD1 v1.0 duyệt checkpoint: 38 feature chi tiết F-GD1-01…38; OQ-05 mọi thiết bị thấy chuyến đi đã lưu (máy chủ là nguồn dữ liệu); OQ-06 đổi thông tin chuyến đi giữ lịch trình cũ + cảnh báo lệch; OQ-11 không khôi phục tài khoản đã xoá. BRD nên làm rõ câu chữ BRULE-ATP-09, 36 và AC FR-ATP-09 ở bản kế | Sang | `prd/PRD-GD1.md` §10 | — |
| 23/10/2026 | Áp SpecFlow cấu trúc Ecosystem-mono: afp-ecosystem + afp-backend + afp-app + afp-design; trang web xoá tài khoản thuộc lane backend | Sang | Phiên dựng SpecFlow 23/10 | — |
| 23/10/2026 | Giữ 8 hard rule nguyên văn; thêm `00-authority.md` cho chủ dự án (treo hiệu lực có ghi vết) | Sang | Phiên dựng SpecFlow 23/10 | — |
| 23/10/2026 | Team thi công 4 người + agent AI | Sang | Phiên dựng SpecFlow 23/10 | — |
| 23/10/2026 | Lịch: GĐ1 23/10→12/11, GĐ2 13→19/11, GĐ3 20→26/11; công khai Google Play trước cổng M2 | Sang | Feature List v2.2 · Master Plan v1.2 | — |
