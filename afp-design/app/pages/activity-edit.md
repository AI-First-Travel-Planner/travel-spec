# Page: Sửa hoạt động · `activity-edit`

| | |
|---|---|
| Feature | F-GD1-28 · FL-16 (Must · Must còn lại) · F-GD1-29 (Could · Hoàn thiện) |
| Mã BRD | BRULE-ATP-12, 35, 39 · AC-F28.1–F28.5 · AC-F29.1, F29.3 |
| Vai trò | ND |
| Contract | ⏳ theo contract `itinerary-api.md` (chưa có) — đổi giờ, đưa gợi ý vào lịch, đánh dấu cố định |
| Export | `../exports/screens/activity-edit.*` — chưa có |

## Mục đích
Đổi giờ một hoạt động; đưa địa điểm từ "Gợi ý chưa xếp giờ" vào lịch có giờ bằng cách nhập thời lượng; bật/tắt "Cố định".

## Layout
`BottomSheet`, hai biến thể:

**A. Sửa hoạt động có giờ**
1. Tiêu đề: tên địa điểm · "Ngày {n}".
2. Giờ mở cửa (nếu có) hoặc "Chưa có giờ mở cửa".
3. `TimeField` "Giờ bắt đầu" · `TimeField` "Giờ kết thúc".
4. Công tắc "Cố định" + chữ phụ "AI sẽ không di chuyển hoặc xoá hoạt động này khi tạo lại lịch trình." (F-GD1-29; ẩn nếu Could bị lùi).
5. Nút chính "Lưu" · nút text "Huỷ".

**B. Đưa gợi ý chưa xếp giờ vào lịch**
1. Tiêu đề: tên địa điểm · câu "Địa điểm này chưa có thời lượng tham quan. Nhập thời lượng để đưa vào lịch."
2. Chọn "Ngày" (các ngày của lịch trình) · `TimeField` "Giờ bắt đầu" · trường "Thời lượng" (giờ, phút) — **bắt buộc** · "Giờ kết thúc" tự tính = giờ bắt đầu + thời lượng (chỉ đọc).
3. Nút chính "Đưa vào lịch".

## Components Used
`BottomSheet` · `TimeField` · trường thời lượng · công tắc · `Button` · `Snackbar`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút chính đang xử lý | — |
| Rỗng | Biến thể B: thời lượng trống | — |
| Lỗi | Lỗi tại trường (bảng thông điệp) · lỗi máy chủ: MSG-SAVE-FAIL trong sheet | "Thử lại" |
| Mất mạng | MSG-NET trong sheet | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Giờ bắt đầu, kết thúc | `HH:mm` giờ địa phương; bắt đầu **không sau** kết thúc (bằng nhau: Chờ quyết DQ-13) | BRULE-ATP-35 · AC-F28.4 | ⏳ | Lỗi bắt buộc |
| Thời lượng (B) | Bắt buộc, > 0; người dùng nhập — không phải hệ thống ước tính | BRULE-ATP-19, 39 · AC-F28.5 | ⏳ | Lỗi |
| Giờ mở cửa | Hiển thị tham khảo | BRULE-ATP-13 | ⏳ | "Chưa có giờ mở cửa" |
| Cố định | Bật/tắt | AC-F29.1, F29.2 | ⏳ | Tắt |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Lưu" hợp lệ | Lưu → đóng sheet; trên `itinerary-edit` hiện cảnh báo nếu chồng giờ / ngoài giờ mở cửa (không chặn — AC-F28.2, F28.3) |
| "Lưu" khi bắt đầu sau kết thúc | Chặn, lỗi dưới "Giờ kết thúc" (AC-F28.4) |
| "Đưa vào lịch" hợp lệ | Địa điểm thành hoạt động có giờ, rời "Gợi ý chưa xếp giờ" (AC-F28.5) |
| Bật "Cố định" | Lưu cờ; dòng hoạt động hiện "Cố định" |
| "Huỷ" / vuốt đóng | Không lưu |

## Thông điệp (nguyên văn)
| Tình huống | Chữ | Vị trí |
|---|---|---|
| Giờ trống | "Chọn giờ bắt đầu." / "Chọn giờ kết thúc." | Dưới trường |
| Bắt đầu sau kết thúc | "Giờ bắt đầu không được sau giờ kết thúc." | Dưới giờ kết thúc |
| Thời lượng trống / ≤ 0 | "Nhập thời lượng tham quan." | Dưới thời lượng |

## Quy tắc nghiệp vụ
BRULE-ATP-35 · BRULE-ATP-39 · BRULE-ATP-12 · AC-F29.3 (người dùng tự sửa hoạt động cố định được).

## Sự kiện / API (theo contract)
- Đổi giờ hoạt động · đưa gợi ý vào lịch (ngày, giờ bắt đầu, thời lượng) · đặt cờ cố định — đều kèm phiên bản lịch trình (ST-CONFLICT).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → đặt bắt đầu 15:00, kết thúc 14:00 → không lưu được, thấy lỗi (AC-F28.4).
- ND → đưa gợi ý chưa xếp giờ vào ngày 2, 09:00, thời lượng 1 giờ 30 phút → thành hoạt động 09:00–10:30 (AC-F28.5).
- ND → bật "Cố định" → tạo lại lịch trình → hoạt động giữ nguyên ngày, giờ, địa điểm (AC-F29.1).
