# architecture.md — afp-app · v0.1 (khung) · 23/10/2026

> Điền sau ADR-E01, E05, E06. Quyết định chỉ của app ghi ADR-AP-xx ở §6.

## 1. Stack
<!-- Tóm tắt ADR-E01; bản ghim ở .claude/rules/02-tech-stack.md -->

## 2. Kiến trúc app
<!-- Feature-first (rule 03); sơ đồ presentation → state → domain → data → core/network -->

## 3. Luồng dữ liệu chính
<!-- Tạo chuyến đi → gọi tạo lịch trình (chạy lâu: _conventions §6) → hiện ≤3 phương án → chọn → lưu -->

## 4. Điều hướng và deep link
<!-- Danh sách route; deep link (nếu có) -->

## 5. l10n và design
<!-- Ngôn ngữ giao diện; token từ afp-design/app/MASTER.md -->

## 6. ADR-AP

| ADR | Quyết định | Status |
|---|---|---|
| ADR-AP-01 | Bảng feature ở `travel-connect` `.claude/rules/03-structure.md` thêm các thư mục đã có (`trips`, `trip_export`, `explore`, `post`, `people`, `shared_trip`, `place`, `notifications`) và sáu thư mục mới (`search`, `event`, `checkin`, `contribution`, `explore_map`, `chat`), mỗi nhóm màn một thư mục. Luật lớp không đổi. Phương án bỏ: gộp cả sáu vào `explore`, vì một thư mục ôm quá nhiều màn và các phiếu đụng file nhau | Accepted · Sang chốt 27/12/2026 |

## 7. Cascade dependencies
<!-- Contract consume + version pin -->

## 8. Kế hoạch phát hành
<!-- Track: internal → closed testing → production (nộp sau đủ 14 ngày closed testing). Chi tiết RELEASE-GOOGLE-PLAY.md -->
