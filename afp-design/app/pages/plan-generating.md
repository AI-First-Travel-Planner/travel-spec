# Page: Đang tạo phương án · `plan-generating`

| | |
|---|---|
| Feature | F-GD1-14 · FL-07 (Must · Luồng AI) `[AT-RISK — INT-01, INT-02]` · F-GD1-30 · FL-20 (Could · Hoàn thiện) |
| Mã BRD | FR-ATP-20 · NFR-ATP-11 · BRULE-ATP-01, 10 · R-04 · AC-F14.1, F14.4, F14.6, F14.8 · AC-F30.3 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — yêu cầu tạo phương án (`202` + `jobId` mặc định, `_conventions.md` §6), trạng thái lượt tạo |
| Export | `../exports/screens/plan-generating.*` — chưa có |

## Mục đích
Cho người dùng biết hệ thống đang tạo tối đa 3 phương án (p95 < 60 giây), không khoá app, và báo rõ khi lỗi hoặc không có phương án.

## Layout
1. `AppBar`: tên các điểm đến · nút quay lại (rời màn, **không** huỷ lượt tạo).
2. `GeneratingProgress`: tiến trình không xác định + tiêu đề "AI đang tạo phương án cho chuyến đi của bạn".
3. Chữ phụ: "Thường mất dưới một phút. Bạn có thể rời màn này; chuyến đi sẽ hiện \"Đang tạo\" cho tới khi xong."
4. Sau 30 giây (đề xuất, chờ OQ-22) thêm: "Chuyến đi dài hoặc nhiều điểm đến có thể cần lâu hơn."
5. Nút text "Về danh sách chuyến đi".
6. Chế độ tạo lại (F-GD1-30): thêm dòng "Lịch trình hiện tại được giữ nguyên cho tới khi bạn chọn phương án mới."

**Không có nút "Huỷ"** — DX-03 chốt không làm ở GĐ1 (18/12/2026, DQ-01).

## Components Used
`AppBar` · `GeneratingProgress` · `Button` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Bố cục trên | — |
| Rỗng (xong, 0 phương án) | MSG-PLAN-NONE; trạng thái chuyến đi về "Chưa có lịch trình" (lifecycle §9) | "Sửa chuyến đi" → `trip-form` · "Thử lại" |
| Lỗi (dịch vụ AI lỗi / quá ngưỡng chờ) | MSG-PLAN-FAIL; lịch trình đã lưu (nếu có) giữ nguyên (AC-F14.4, F30.3) | "Thử lại" · "Về chuyến đi" |
| Mất mạng | ST-OFFLINE: lượt tạo vẫn chạy trên máy chủ; khi có mạng, mở lại chuyến đi để xem kết quả | "Thử lại" (hỏi lại trạng thái) |

Ngưỡng dừng chờ và số lần thử lại phía máy chủ: Chờ quyết (OQ-22).

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Trạng thái lượt tạo | đang chạy · xong (n phương án, 0–3) · lỗi | AC-F14.1, F14.4 | ⏳ | Coi như đang chạy, hỏi lại |
| Có lịch trình hiện tại | Chế độ tạo lại | AC-F30.2 | ⏳ | Không hiện dòng 6 |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Xong, ≥1 phương án | Tự chuyển `plan-compare` |
| Quay lại / "Về danh sách chuyến đi" | → màn trước / `trip-list`; lượt tạo tiếp tục; thẻ chuyến đi hiện "Đang tạo" (AC-F14.8) |
| Mở lại chuyến đi khi đang tạo | Về màn này với trạng thái hiện tại, **không** gửi yêu cầu mới (AC-F14.8) |
| Bấm tạo lại khi lượt trước chưa xong (từ màn khác) | Không sinh lượt mới; mở màn này (AC-F14.6, R-04) |
| "Thử lại" sau lỗi / 0 phương án | Gửi yêu cầu tạo mới (idempotency key mới) |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-PLAN-FAIL | "Chưa tạo được phương án do dịch vụ AI đang gặp lỗi. Thông tin chuyến đi và lịch trình đã lưu của bạn vẫn còn nguyên." |
| MSG-PLAN-NONE | "Chưa tạo được phương án nào cho chuyến đi này. Bạn có thể sửa thông tin chuyến đi rồi tạo lại." |
| Chữ chờ | Ở Layout |

## Quy tắc nghiệp vụ
BRULE-ATP-01 · BRULE-ATP-10 (tối đa 3, không tạo phương án giả) · R-04 · SOW §9.1 (lỗi AI: báo người dùng, giữ lịch trình đã lưu) · NFR-ATP-11. Kênh nhận kết quả khi đã rời màn: Chờ quyết (DQ-19).

## Sự kiện / API (theo contract)
- Yêu cầu tạo phương án (có `Idempotency-Key`) · hỏi trạng thái lượt tạo theo `jobId` hoặc nhận đẩy — chốt ở `itinerary-api.md` sau ADR-E03.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → bấm tạo lịch trình → thấy màn đang tạo; ≤60 giây (p95) chuyển `plan-compare` (NFR-ATP-11).
- ND → đóng app khi đang tạo, mở lại chuyến đi → thấy "Đang tạo" hoặc phương án chờ chọn, không phải gửi lại (AC-F14.8).
- ND → dịch vụ AI lỗi → thấy MSG-PLAN-FAIL; lịch trình đã lưu không đổi (AC-F14.4).
