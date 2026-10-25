# Page: Thứ tự điểm đến · `destination-order`

| | |
|---|---|
| Feature | F-GD1-33 · FL-18 (Should · Hoàn thiện) `[AT-RISK — INT-01, INT-03]` |
| Mã BRD | FR-ATP-45 · BRULE-ATP-01, 48 · AC-F33.1–F33.5 |
| Vai trò | ND |
| Contract | ⏳ theo contract `trip-api.md` / `itinerary-api.md` (chưa có) — đề xuất thứ tự, sửa thứ tự điểm đến |
| Export | `../exports/screens/destination-order.*` — chưa có |

## Mục đích
Với chuyến đi ≥2 điểm đến: hiện thứ tự AI đề xuất (tổng thời gian di chuyển không dài hơn thứ tự người dùng nhập) và cho người dùng chọn hoặc tự sửa thứ tự.

> **Thời điểm hệ thống đề xuất thứ tự chưa có trong nguồn** — Chờ quyết (DQ-09). Spec tạm đặt màn riêng mở từ menu `trip-detail` / `itinerary`.

## Layout
1. `AppBar` "Thứ tự điểm đến".
2. Hai thẻ so sánh:
   - **Thứ tự hiện tại** — danh sách đánh số + "Tổng thời gian di chuyển: {thời lượng}" (`EstimateTag`).
   - **AI đề xuất** — danh sách đánh số + tổng thời gian di chuyển (`EstimateTag`). Nếu trùng thứ tự hiện tại: "Thứ tự hiện tại đã là thứ tự AI đề xuất."
3. Khối "Tự sắp xếp": danh sách điểm đến có tay kéo và nút "Lên" / "Xuống".
4. Nút chính "Dùng thứ tự này" (áp cho thẻ đang chọn hoặc danh sách tự sắp).
5. Banner warning (chỉ khi chuyến đi đã có lịch trình): MSG-ORDER-MISMATCH.

## Components Used
`AppBar` · thẻ chọn một (radio card) · danh sách kéo thả có nút thay thế · `EstimateTag` · `Banner` · `Button` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton hai thẻ | — |
| Rỗng | Không áp dụng (màn chỉ mở khi ≥2 điểm đến) | — |
| Lỗi | Không lấy được đề xuất: thẻ "AI đề xuất" hiện "Chưa có đề xuất thứ tự." ; vẫn cho tự sắp xếp | "Thử lại" |
| Mất mạng | ST-OFFLINE | "Thử lại" |

Thiếu dữ liệu thời gian di chuyển giữa các điểm đến: cách xử lý Chờ quyết (OQ-12) — tạm hiện tổng thời gian là "chưa xác định".

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Thứ tự hiện tại | Danh sách điểm đến của chuyến đi | Entity Chuyến đi | ⏳ | — |
| Thứ tự đề xuất | Tổng thời gian ≤ thứ tự người dùng nhập | AC-F33.1 | ⏳ | "Chưa có đề xuất thứ tự." |
| Tổng thời gian di chuyển | Từ nguồn ngoài, nhãn ước tính | NFR-ATP-05 | ⏳ | "chưa xác định" (OQ-12) |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Dùng thứ tự này" — chưa có lịch trình | Lưu thứ tự mới; lịch trình tạo sau theo thứ tự này (AC-F33.2) → quay lại; snackbar MSG-SAVED |
| … đã có lịch trình | Lưu thứ tự; lịch trình cũ giữ nguyên + cảnh báo lệch; theo thứ tự mới khi tạo lại (AC-F33.5) |
| Quay lại không lưu | Không đổi gì |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-ORDER-MISMATCH | "Chuyến đi đã có lịch trình. Đổi thứ tự sẽ không sửa lịch trình hiện tại; lịch trình theo thứ tự mới khi bạn tạo lại." |
| — | "Thứ tự hiện tại đã là thứ tự AI đề xuất." · "Chưa có đề xuất thứ tự." |

## Quy tắc nghiệp vụ
BRULE-ATP-01 · BRULE-ATP-48 · AC-F33.3 (1 điểm đến: không có bước này).

## Sự kiện / API (theo contract)
- Lấy thứ tự đề xuất + tổng thời gian · lưu thứ tự điểm đến (kèm phiên bản — ST-CONFLICT).

## AC hiển thị (WHO → ACTION → RESULT)
- ND chuyến 3 điểm đến → mở màn → thấy thứ tự đề xuất có tổng thời gian không dài hơn thứ tự đã nhập (AC-F33.1).
- ND → chọn thứ tự khác, lưu khi chưa có lịch trình → lịch trình tạo sau theo thứ tự mới (AC-F33.2).
- ND → đổi thứ tự khi đã có lịch trình → lịch trình cũ còn, có cảnh báo lệch (AC-F33.5).
