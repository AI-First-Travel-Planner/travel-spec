# architecture.md — afp-backend · v0.1 (khung) · 23/10/2026

> Điền sau ADR-E02, E03, E04, E06, E07. Quyết định chỉ của backend ghi ADR-BE-xx ở §6.

## 1. Stack
<!-- Tóm tắt từ ADR-E02; bản ghim chi tiết ở .claude/rules/02-tech-stack.md -->

## 2. Module và luồng phụ thuộc
<!-- Từ rule 03; sơ đồ module → integrations → dịch vụ ngoài -->

## 3. Luồng chính: tạo lịch trình
<!-- Sequence: nhận chuyến đi → phân tích (FL-06) → lấy dữ liệu (FL-14, 35) → AI sinh ứng viên (FL-07) → bộ kiểm ràng buộc tất định → chi phí (FL-13) → xếp hạng (BRULE-ATP-17) → ≤3 phương án; xử lý chạy lâu (_conventions §6) -->

## 4. Data model
<!-- Thực thể: User, Profile, Trip, TripDestination, Itinerary, ItineraryDay, Activity, Place, OpeningHours, PriceInfo, DeletionRequest… (chốt khi viết task) -->

## 5. Tích hợp ngoài (mock-first, ADR-E07)

| Dịch vụ | Adapter | Mock (magic value) | Bật thật bằng |
|---|---|---|---|
| | | | |

## 6. ADR-BE

| ADR | Quyết định | Status |
|---|---|---|
| | | |

## 7. Cascade dependencies
<!-- Contract provide; consumer afp-app; trang web -->

## 8. Môi trường và triển khai
<!-- dev / staging / prod; URL; nơi đặt trang web xoá tài khoản + chính sách -->
