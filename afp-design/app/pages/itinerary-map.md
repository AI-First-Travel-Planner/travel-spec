# Page: Bản đồ lịch trình · `itinerary-map`

| | |
|---|---|
| Feature | F-GD1-31 · F-GD1-32 · FL-17 (Must · Must còn lại) `[AT-RISK — INT-03]` |
| Mã BRD | BR-ATP-40 · FR-ATP-40, 41 · AC-F31.1, F31.2, F31.3 · AC-F32.1–F32.4 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — toạ độ địa điểm, đường vẽ tuyến theo đoạn (Backend lấy cùng lần gọi chặng — AC-F32.4); bản đồ nền hiển thị phía App (PRD §8.3) |
| Export | `../exports/screens/itinerary-map.*` — chưa có |

## Mục đích
Xem các địa điểm của lịch trình trên bản đồ theo đúng thứ tự, tuyến đường giữa các địa điểm liên tiếp; địa điểm thiếu toạ độ liệt kê riêng.

## Layout
1. Tab cấp màn của `itinerary`: Lịch trình · **Bản đồ**.
2. Chip chọn ngày ở trên: "Tất cả" · "Ngày 1" … "Ngày N".
3. `MapView` chiếm phần lớn màn:
   - `MapPin` đánh số theo thứ tự trong ngày (vd "1", "2"…; chế độ "Tất cả": "N1·1", màu theo ngày `color.map.day.n` + số — không dựa màu một mình).
   - `RouteSegment` cho đoạn có tuyến (AC-F32.1). Đoạn không có tuyến: **không vẽ gì** (không đường thẳng, không nét đứt — AC-F32.2, MASTER M3).
4. Sheet kéo lên ở đáy, gồm:
   - Danh sách đoạn theo thứ tự: "1 → 2 · {phương tiện} · {thời gian} · {khoảng cách}" (từ chặng, trường thiếu "chưa xác định"); đoạn không có tuyến: "1 → 2 · Không có dữ liệu tuyến đường".
   - Mục "Không định vị được ({k})": tên địa điểm + thứ tự trong lịch trình (AC-F31.1).
5. Chạm ghim: thẻ nhỏ (số thứ tự · tên · giờ) + "Xem chi tiết" → `place-detail`.

Loại địa điểm hiện trên bản đồ (hoạt động, lưu trú, ăn uống): Chờ quyết (DQ-08).

## Components Used
`MapView` · `MapPin` · `RouteSegment` · `UnlocatedList` · `BottomSheet` · chip ngày · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Khung bản đồ xám + vòng tải; danh sách đoạn skeleton | — |
| Rỗng | Không địa điểm nào có toạ độ: "Chưa có địa điểm nào định vị được trên bản đồ." + danh sách "Không định vị được" | "Xem dạng danh sách" → tab Lịch trình |
| Lỗi | Dịch vụ bản đồ lỗi: "Không tải được bản đồ. Lịch trình vẫn xem được dạng danh sách." (AC-F31.3) | "Thử lại" · "Xem dạng danh sách" |
| Mất mạng | ST-OFFLINE (bản đồ offline ngoài GĐ1) | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Ghim | Địa điểm có toạ độ, theo thứ tự lịch trình | AC-F31.1, F31.2 | ⏳ | Vào "Không định vị được" |
| Tuyến từng đoạn | Đường vẽ do Backend trả, cùng lần gọi với thời gian, khoảng cách chặng | AC-F32.4 | ⏳ | "Không có dữ liệu tuyến đường", không vẽ |
| Thời gian, khoảng cách đoạn | Từ chặng | AC-F20.2 | ⏳ | "chưa xác định" |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Chọn chip ngày | Lọc ghim và đoạn theo ngày |
| Chạm ghim → "Xem chi tiết" | → `place-detail` |
| Chạm tên ở "Không định vị được" | → `place-detail` |
| Tab "Lịch trình" / "Xem dạng danh sách" | → `itinerary` |

## Thông điệp (nguyên văn)
| Tình huống | Chữ |
|---|---|
| Đoạn thiếu tuyến | "Không có dữ liệu tuyến đường" |
| Mục thiếu toạ độ | Tiêu đề "Không định vị được ({k})" |
| Lỗi bản đồ | "Không tải được bản đồ. Lịch trình vẫn xem được dạng danh sách." |
| Không có toạ độ nào | "Chưa có địa điểm nào định vị được trên bản đồ." |

## Quy tắc nghiệp vụ
FR-ATP-41 (không vẽ tuyến giả) · AC-F32.3 (một đoạn thiếu tuyến, các đoạn khác vẫn hiện) · AC-F32.4 (App không giữ khoá dịch vụ tuyến đường).

## Sự kiện / API (theo contract)
- Lấy toạ độ và đường vẽ tuyến của lịch trình (một lần, theo ngày hoặc toàn bộ). Bản đồ nền: SDK/nhà cung cấp chốt ở ADR-E05.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → lịch trình 4 địa điểm có toạ độ, 1 thiếu → thấy 4 ghim đánh số đúng thứ tự, địa điểm còn lại ở "Không định vị được" (AC-F31.1).
- ND → đoạn 2 → 3 không có tuyến → không có đường giữa ghim 2 và 3, danh sách ghi "Không có dữ liệu tuyến đường"; đoạn 1 → 2, 3 → 4 vẫn có tuyến (AC-F32.2, F32.3).
- ND → dịch vụ bản đồ lỗi → thấy thông báo, chuyển được sang danh sách (AC-F31.3).
