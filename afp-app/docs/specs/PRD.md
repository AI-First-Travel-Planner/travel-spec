# PRD — afp-app · v0.1 (khung) · 23/10/2026

> PRD hệ — **7 mục cố định** theo SpecFlow. Viết sau khi `PRD-GD1.md` merge. Trích mã BRD, ghi phần **tầng app**.
> GĐ2, GĐ3 nối thêm ở cuối file dạng `# PHẦN GĐn — Δ` — không sửa phần GĐ trước.

## 1. Overview & Goals
<!-- App Android; mục tiêu GĐ1: luồng tạo chuyến đi → chờ AI → so sánh ≤3 phương án → lưu → sửa → bản đồ; phát hành Google Play -->

## 2. Users & Personas
<!-- Du khách lập chuyến đi; người dùng mới (FL-36); người thử closed testing -->

## 3. User Stories
<!-- US-AP-NN, mỗi US trace ≥1 F-GD1-xx -->

## 4. Functional Requirements

| FR-AP | Tên | F-GD1 | FL | Mã BRD | Feature (rule 03) | Design page | Contract |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

<!-- Feature app GĐ1 (ECOSYSTEM-PRD §2, cột App ●): FL-01, 02, 03, 04, 05, 07, 15, 16, 17, 18, 30, 31, 34, 36
     Cột App ○ (hiển thị dữ liệu backend): FL-08 → 13, 20 -->

### 4.x FR-APP — nền app
<!-- Phiên đăng nhập, xử lý lỗi mạng, cập nhật bắt buộc, l10n, xoá tài khoản trong app, quyền -->

## 5. Non-Functional Requirements

| NFR | Ngưỡng | Cách đo | Nguồn |
|---|---|---|---|
| NFR-AP-01 Thao tác thường | p95 < 2s (gồm mạng) | | NFR-ATP-10 |
| NFR-AP-02 Chờ AI | Có tiến trình, rời màn được, ≤ 60s; không có nút huỷ (DX-03, 18/12/2026) | | NFR-ATP-11 |
| NFR-AP-03 Bảo mật | Token ở kho bảo mật OS; không log dữ liệu cá nhân | Review + test | NFR-ATP-01, 03 |
| NFR-AP-04 Accessibility | Vùng chạm ≥48dp; cỡ chữ 130% không vỡ | Ảnh chụp | — |
| NFR-AP-05 Google Play | targetSdk theo yêu cầu hiện hành; Data safety đúng | Checklist RELEASE | TR-ATP-01, 04, 05, 06 |

## 6. Out of Scope (GĐ1)
<!-- iOS; đặt chỗ/thanh toán (FL-30 chỉ liên kết tĩnh); offline (GĐ2); GPS (GĐ3) … -->

## 7. Open Questions & Assumptions
