# Page: Hỏi số người trước khi tạo lịch trình · `people-count-prompt`

| | |
|---|---|
| Feature | F-GD1-13 · FL-05 (Must · Luồng AI) |
| Mã BRD | FR-ATP-13 · BRULE-ATP-05, 37 · AC-F13.1 · AC-F24.4 |
| Vai trò | ND |
| Contract | ⏳ theo contract `trip-api.md` (sửa số người) và `itinerary-api.md` (yêu cầu tạo phương án) |
| Export | `../exports/screens/people-count-prompt.*` — chưa có |

## Mục đích
AC-F13.1: "khi bấm tạo lịch trình, App hỏi số người, có nút bỏ qua; bỏ qua thì mọi khoản theo đầu người ghi 'tạm tính 1 người'".

## Layout
Hộp thoại (`Dialog`):
1. Tiêu đề: "Chuyến đi có bao nhiêu người?"
2. Thân: "Số người dùng để ước tính chi phí lưu trú, ăn uống, vé tham quan. Bỏ qua thì các khoản này tạm tính 1 người."
3. `NumberStepper` 1–20, trống ban đầu.
4. Nút chính "Lưu và tạo lịch trình" (vô hiệu khi trống) · nút text "Bỏ qua".

Chỉ hiện khi chuyến đi **chưa có số người** và người dùng bấm tạo lịch trình (từ `trip-form`, `trip-detail`, hoặc tạo lại ở `itinerary`).

## Components Used
`Dialog` · `NumberStepper` · `Button`.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút chính đang xử lý | — |
| Rỗng | Stepper trống | — |
| Lỗi | Dưới stepper: "Số người từ 1 đến 20." · lỗi máy chủ: MSG-ERR trong hộp thoại | "Thử lại" |
| Mất mạng | MSG-NET trong hộp thoại | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Số người | 1–20, lưu vào chuyến đi | BRULE-ATP-26 · AC-F11.3 | ⏳ | Bỏ qua ⇒ tạm tính 1 người |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| Nhập số + "Lưu và tạo lịch trình" | Lưu số người vào chuyến đi → gửi yêu cầu tạo phương án → `plan-generating` |
| "Bỏ qua" | Gửi yêu cầu tạo phương án với số người trống → `plan-generating`; chi phí theo đầu người hiện "tạm tính 1 người" (AC-F24.4) |
| Chạm ngoài / Back | Đóng hộp thoại, **không** gửi yêu cầu tạo |

## Thông điệp (nguyên văn)
Ở Layout và States.

## Quy tắc nghiệp vụ
BRULE-ATP-05 (nhắc trước khi tính chi phí theo số người) · BRULE-ATP-37 (tạm tính 1 người, ghi rõ).

## Sự kiện / API (theo contract)
- Sửa số người của chuyến đi (khi nhập) · yêu cầu tạo phương án.

## AC hiển thị (WHO → ACTION → RESULT)
- ND → chuyến đi không có số người → bấm tạo lịch trình → thấy hộp thoại hỏi số người (AC-F13.1).
- ND → "Bỏ qua" → phương án vẫn được tạo; khoản theo đầu người ghi "tạm tính 1 người" (AC-F13.1, F24.4).
