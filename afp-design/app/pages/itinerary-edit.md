# Page: Chỉnh sửa lịch trình · `itinerary-edit`

| | |
|---|---|
| Feature | F-GD1-28 · FL-16 (Must · Must còn lại) · F-GD1-29 (Could · Hoàn thiện) |
| Mã BRD | FR-ATP-30, 35 · BRULE-ATP-01, 12, 35, 39 · R-03 · AC-F28.1–F28.9 · AC-F29.1, F29.3 · NFR-GD1-06 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — thêm, xoá, đổi thứ tự, đổi giờ hoạt động; đánh dấu cố định; phiên bản lịch trình |
| Export | `../exports/screens/itinerary-edit.*` — chưa có |

## Mục đích
Người dùng thêm, xoá, đổi thứ tự, đổi giờ hoạt động; đưa địa điểm từ "Gợi ý chưa xếp giờ" vào lịch có giờ; đánh dấu cố định. Cảnh báo không chặn; chỉ chặn giờ bắt đầu sau giờ kết thúc.

## Layout
Chế độ sửa của `itinerary` (cùng `DayTabs`):
1. `AppBar`: "Sửa lịch trình" · trạng thái lưu nhỏ (MSG-SAVING / MSG-SAVED) · nút "Xong".
2. Mỗi `ActivityRow` ở chế độ sửa: tay kéo (đổi thứ tự trong ngày) · nút "Lên"/"Xuống" (thay thế kéo thả) · chạm dòng → `activity-edit` · nút xoá (icon thùng rác, nhãn "Xoá hoạt động").
3. Cảnh báo tại dòng (icon + chữ, không chặn):
   - "Trùng giờ với {tên hoạt động}" (AC-F28.2).
   - "Ngoài giờ mở cửa ({giờ mở cửa})" (AC-F28.3).
   - "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi".
   Cảnh báo tự hết khi hết chồng giờ / về trong giờ mở cửa.
4. Cuối mỗi ngày: nút "Thêm hoạt động" → `activity-add`.
5. `UnscheduledList` ở chế độ sửa: mỗi mục có nút "Đưa vào lịch" → `activity-edit` (bắt buộc nhập thời lượng — AC-F28.5).
6. `CostSummary` gọn ở đáy — cập nhật sau mỗi lần lưu (AC-F28.8).

## Components Used
`AppBar` · `ActivityRow` (chế độ sửa) · `UnscheduledList` · `CostSummary` · `Button` · `Dialog` · `Snackbar` · `ConflictDialog`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Như `itinerary`; mỗi thao tác: trạng thái "Đang lưu…" ở thanh trên | — |
| Rỗng | Ngày không còn hoạt động: "Ngày này chưa có hoạt động." | "Thêm hoạt động" |
| Lỗi | Lưu lỗi: snackbar MSG-SAVE-FAIL; thay đổi vừa làm **hoàn lại** trên màn để khớp máy chủ | "Thử lại" (gửi lại thao tác) |
| Mất mạng | Snackbar MSG-NET; thao tác không được áp (không sửa offline — MASTER P6) | "Thử lại" |
| Xung đột | ST-CONFLICT: bản trên máy chủ mới hơn (sửa từ thiết bị khác) — không ghi đè (AC-F28.9) | "Tải lại" ⇒ tải lịch trình mới nhất, giữ chế độ sửa |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Hoạt động | Ngày, giờ bắt đầu, giờ kết thúc, địa điểm, cờ cố định, cờ đã sửa tay, cảnh báo | Entity Hoạt động | ⏳ | — |
| Cảnh báo | chồng giờ · ngoài giờ mở cửa · thiếu giờ mở cửa — do máy chủ tính sau khi lưu | BRULE-ATP-35 | ⏳ | Không cảnh báo |
| Phiên bản lịch trình | Gửi kèm mọi thao tác sửa | AC-F28.9 | ⏳ | — |
| Chi phí | Tính lại sau sửa | AC-F28.8 | ⏳ | |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Kéo thả / "Lên" "Xuống" | Đổi thứ tự trong ngày → lưu; giờ các hoạt động khác **không** tự đổi (AC-F28.6) |
| Chạm hoạt động | → `activity-edit` |
| Xoá hoạt động | Hộp thoại "Xoá hoạt động {tên}?" — "Xoá" / "Huỷ" → lưu (không tự xếp lại phần còn lại — AC-F28.6) |
| "Thêm hoạt động" | → `activity-add` |
| "Đưa vào lịch" (gợi ý chưa xếp giờ) | → `activity-edit` với trường thời lượng bắt buộc (AC-F28.5) |
| "Xong" / quay lại | → `itinerary`; mọi thao tác đã lưu từng bước, không còn gì chờ lưu |

## Thông điệp (nguyên văn)
| Tình huống | Chữ |
|---|---|
| Chồng giờ | "Trùng giờ với {tên hoạt động}" |
| Ngoài giờ mở cửa | "Ngoài giờ mở cửa ({giờ mở cửa})" |
| Thiếu giờ mở cửa | "Chưa có giờ mở cửa — hãy kiểm tra trước khi đi" |
| Xoá | "Xoá hoạt động {tên}?" · nút "Xoá" / "Huỷ" |
| Chung | MSG-SAVING · MSG-SAVED · MSG-SAVE-FAIL · MSG-CONFLICT (MASTER §6) |

## Quy tắc nghiệp vụ
BRULE-ATP-35 (cảnh báo, không chặn; bắt đầu sau kết thúc ⇒ chặn — xem `activity-edit`) · BRULE-ATP-39 · BRULE-ATP-01 (sửa tay không đổi phần khác) · BRULE-ATP-12 + AC-F29.3 (người dùng vẫn sửa được hoạt động cố định; cố định chỉ ràng buộc AI) · R-03 · NFR-GD1-06.

## Sự kiện / API (theo contract)
- Mỗi thao tác (thêm, xoá, đổi thứ tự, đổi giờ, đánh dấu cố định) gửi kèm phiên bản lịch trình; máy chủ trả lịch trình mới (cảnh báo, chi phí tính lại) hoặc mã xung đột.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → đổi giờ một hoạt động, đóng và mở lại → giờ mới còn (AC-F28.1).
- ND → đổi giờ trùng hoạt động khác → lưu được, thấy "Trùng giờ với …" (AC-F28.2).
- ND → xếp ngoài giờ mở cửa → lưu được, thấy cảnh báo (AC-F28.3).
- ND → sửa trên thiết bị B khi A đã lưu bản mới hơn → thấy MSG-CONFLICT, không ghi đè (AC-F28.9).
- ND → xoá một hoạt động → các hoạt động khác giữ nguyên giờ (AC-F28.6).
