# Page: So sánh phương án · `plan-compare`

| | |
|---|---|
| Feature | F-GD1-16 (Must · Luồng AI) · F-GD1-15 (thứ tự) · F-GD1-17 (Should · Hoàn thiện App) · F-GD1-24 · F-GD1-40 (Must · Must còn lại) · F-GD1-30 · FL-07, FL-08, FL-13 |
| Mã BRD | SR-ATP-20 · FR-ATP-26 · BRULE-ATP-01, 10, 11, 17, 18, 37, 51 · AC-F16.1–F16.5 · AC-F15.6–F15.11 · AC-F17.1, F17.3 · AC-F14.1 · AC-F40.1–F40.3 · AC-F30.2 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — danh sách phương án chờ chọn, chọn phương án, báo phương án |
| Export | `../exports/screens/plan-compare.*` — chưa có |

## Mục đích
Xem 1–3 phương án của cùng chuyến đi **theo thứ tự xếp hạng của máy chủ**, so sánh chi phí ước tính, mở chi tiết, chọn một, hoặc báo phương án không phù hợp.

## Layout
1. `AppBar`: "Chọn phương án" · phụ đề tên điểm đến + ngày.
2. Banner (chế độ tạo lại — đã có lịch trình): "Lịch trình hiện tại vẫn được giữ. Nó chỉ bị thay khi bạn chọn một phương án mới." (AC-F30.2)
3. Dòng số lượng:
   - 3 phương án: "AI đề xuất 3 phương án theo ba nhịp đi." ⟨Δ 27/12 CR-015, chờ Sang duyệt⟩
   - 1–2 phương án hợp lệ: "Chỉ có {n} phương án hợp lệ cho chuyến đi này." (AC-F14.1 — không tạo phương án giả)
   - Chỉ có phương án thay thế: banner warning MSG-ALT-ONLY.
4. Ngân sách tham chiếu: "Ngân sách của bạn: {số tiền}".
5. Danh sách dọc `PlanCard` (không carousel, để đọc được ở cỡ chữ 130%).
6. Chân màn: MSG-ESTIMATE.

**`PlanCard`**
- Tiêu đề là tên nhịp theo `pace`: "Khám phá nhiều", "Vừa phải", "Thong thả"; `null` hoặc giá trị lạ thì "Phương án {rank}" ⟨Δ 27/12 CR-015⟩. **Không** gắn huy hiệu "tốt nhất" hay "gần ngân sách nhất" (MASTER M2).
- Phương án thay thế: chip warning "Phương án thay thế" + `ViolationList` rút gọn (tối đa 3 dòng + "Xem tất cả {k} vi phạm") — mỗi dòng: tên hoạt động · loại vi phạm ("ngoài giờ mở cửa" / "trùng giờ") (AC-F16.3, F17.3).
- `CostSummary`: "Tổng chi phí ước tính" + số tiền (`type.money`) + `EstimateTag`; trạng thái ngân sách: "Trong ngân sách", "Phần đã tính nằm trong ngân sách" khi còn khoản chưa có giá, **hoặc** "Vượt ngân sách {số tiền vượt}" (icon cảnh báo) (AC-F16.2, F24.3); nhãn "ước tính chưa đủ" + dòng "chưa gồm: {các khoản}" nếu có (BRULE-ATP-37); "tạm tính 1 người" nếu thiếu số người.
- Tóm tắt (hiển thị nếu contract có): "{N} ngày · {a} hoạt động có giờ · {b} gợi ý chưa xếp giờ".
- Nút "Xem chi tiết" (secondary) → `plan-detail` · nút "Chọn phương án này" (primary).
- `ReportPlanButton` dạng text có icon cờ: "Báo phương án không phù hợp"; đã báo ⇒ "Đã báo" (vô hiệu) (AC-F40.3).

## Components Used
`AppBar` · `Banner` · `PlanCard` · `CostSummary` · `MissingDataLabel` · `EstimateTag` · `ViolationList` · `ReportPlanButton` · `Button` · `Dialog` · `Snackbar` · `StateView`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Skeleton 3 `PlanCard` | — |
| Rỗng | Không còn phương án chờ chọn (đã chọn ở thiết bị khác / chuyến đi đã đổi): "Chuyến đi này không còn phương án chờ chọn." | "Về chuyến đi" |
| Lỗi | ST-ERROR; lỗi khi chọn: snackbar "Chưa lưu được lựa chọn. Chưa có phương án nào thành lịch trình." | "Thử lại" |
| Mất mạng | ST-OFFLINE | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Danh sách phương án | 1–3, đúng thứ tự máy chủ; app **không** tự sắp lại | AC-F16.1 · BRULE-ATP-17, 51 | ⏳ | Trạng thái Rỗng |
| Loại phương án | hợp lệ · thay thế | AC-F16.3 | ⏳ | Coi là hợp lệ |
| Vi phạm | Danh sách (hoạt động, loại vi phạm) | AC-F17.3 | ⏳ | Ẩn |
| Tổng chi phí ước tính | VND số nguyên, tổng các khoản đã biết | AC-F24.1, F24.5 | ⏳ | "chưa xác định" |
| Số tiền vượt | > 0 khi vượt | BRULE-ATP-11 | ⏳ | "Trong ngân sách" |
| Nhãn ước tính chưa đủ, danh sách chưa gồm | | BRULE-ATP-37 | ⏳ | Ẩn |
| Cờ tạm tính số người | | AC-F24.4 | ⏳ | Ẩn |
| Đã báo | Phương án này đã được tài khoản báo | AC-F40.3 | ⏳ | Chưa báo |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Xem chi tiết" | → `plan-detail` của phương án đó |
| "Chọn phương án này" | Hộp thoại MSG-SELECT (chế độ tạo lại: MSG-SELECT-REPLACE) → "Chọn" ⇒ chỉ phương án này thành lịch trình, các phương án khác không được lưu → `itinerary` + snackbar "Đã thêm vào Chuyến đi của tôi." ⟨Δ 29/12 BUG-036⟩ (AC-F16.4, F26.1) |
| "Báo phương án không phù hợp" | → `plan-report` (bottom sheet) |
| Quay lại / rời màn không chọn | Không lưu lịch trình; phương án chờ chọn giữ trên máy chủ (AC-F16.5) |
| Chạm dòng vi phạm | → `plan-detail`, cuộn tới hoạt động liên quan |

## Thông điệp (nguyên văn)
| Mã | Chữ |
|---|---|
| MSG-ALT-ONLY | "Không có phương án nào đáp ứng đủ giờ mở cửa và không trùng giờ. Đây là phương án gần nhất, kèm các vi phạm để bạn tự cân nhắc." |
| MSG-SELECT | Tiêu đề "Chọn phương án {thứ hạng}?" · thân "Phương án này sẽ thành lịch trình của chuyến đi. Các phương án còn lại sẽ không được lưu." · nút "Chọn" / "Xem lại" |
| MSG-SELECT-REPLACE | Tiêu đề "Thay lịch trình hiện tại?" · thân "Lịch trình hiện tại sẽ được thay bằng phương án {thứ hạng}. Các phương án còn lại sẽ không được lưu." · nút "Thay lịch trình" / "Xem lại" |
| MSG-SELECT-ALT (thêm vào thân khi chọn phương án thay thế) | "Các hoạt động vi phạm vẫn giữ cảnh báo trong lịch trình." |
| — | "Đã thêm vào Chuyến đi của tôi." ⟨Δ 29/12 BUG-036⟩ · "Chuyến đi này không còn phương án chờ chọn." |

## Quy tắc nghiệp vụ
BRULE-ATP-17, 51 (nhịp đi và thứ tự do máy chủ — AC-F15.6 → F15.11 kiểm ở Backend; app chỉ giữ đúng thứ tự) · BRULE-ATP-18 · BRULE-ATP-10 · BRULE-ATP-37 (nêu khoản chưa có giá) · BRULE-ATP-01 (báo phương án không đổi gì — AC-F40.2) · lifecycle "chọn phương án thay thế: hoạt động vi phạm giữ cảnh báo" (PRD §9).

## Sự kiện / API (theo contract)
- Lấy phương án chờ chọn của chuyến đi · chọn phương án (idempotency; trả lịch trình đã lưu) · báo phương án (xem `plan-report`).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → mở chuyến đi có 3 phương án → thấy 3 thẻ đúng thứ tự xếp hạng (AC-F16.1).
- ND, ngân sách 10.000.000 đ → thẻ 1 "Khám phá nhiều" tổng 10.500.000 đ "Vượt ngân sách 500.000 đ", thẻ 3 "Thong thả" tổng 7.000.000 đ "Trong ngân sách" (AC-F15.8, F15.10, F16.2).
- ND → phương án có vé chưa có giá → thẻ có "ước tính chưa đủ" và "chưa gồm: vé tham quan" (AC-F24.1).
- ND → chỉ có 2 phương án hợp lệ → thấy đúng 2 thẻ và câu "Chỉ có 2 phương án hợp lệ…" (AC-F14.1).
- ND → không có phương án hợp lệ → 1 thẻ "Phương án thay thế" kèm vi phạm (AC-F16.3, F17.1).
- ND → chọn phương án 2 → mở lại chuyến đi chỉ thấy phương án 2 là lịch trình (AC-F26.1).
