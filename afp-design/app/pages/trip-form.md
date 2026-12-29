# Page: Tạo / sửa chuyến đi · `trip-form`

| | |
|---|---|
| Feature | F-GD1-10 (Must · Nền → Luồng AI) · F-GD1-11 (Must · Luồng AI) · F-GD1-27 sửa (Must · Must còn lại) · FL-04, FL-05, FL-15 |
| Mã BRD | FR-ATP-10, 11 · BRULE-ATP-03, 08, 24, 25, 26, 27, 43, 48 · R-05 · AC-F10.1–F10.8 · AC-F11.1–F11.4 · AC-F27.2, F27.4 · AC-F28.8 · AC-F33.5 |
| Vai trò | ND |
| Contract | ⏳ theo contract `trip-api.md` (chưa có) — tạo chuyến đi, sửa chuyến đi, danh mục 6 điểm đến |
| Export | `../exports/screens/trip-form.*` — chưa có |

## Mục đích
Nhập thông tin bắt buộc (điểm đến, ngày đi, ngày về, tổng ngân sách) và tuỳ chọn (giờ đi, giờ về, số người, sở thích, phương tiện). Cùng màn cho chế độ **tạo** và **sửa**.

## Layout
`AppBar`: "Tạo chuyến đi" / "Sửa chuyến đi" + quay lại. Nội dung cuộn, nút chính cố định đáy.

**Khối 1 — Thông tin bắt buộc**
1. **Điểm đến** — `ChipGroup` chọn nhiều có thứ tự, 6 chip: Hà Nội · Đà Nẵng · Hội An · Đà Lạt · TP.HCM · Vũng Tàu. Chip đã chọn hiện số thứ tự (1, 2, …) theo thứ tự bấm; dưới nhóm có danh sách đã chọn với nút "Lên" / "Xuống" / bỏ để đổi thứ tự. Chữ phụ: "Chọn 1 đến 5 điểm đến."
2. **Ngày đi** · **Ngày về** — `DateField`; sau khi đủ hai ngày hiện "{N} ngày" ngay dưới.
3. **Tổng ngân sách** — `MoneyField`, hậu tố "đ".

**Khối 2 — Thông tin tuỳ chọn** (tiêu đề "Không bắt buộc"; chữ phụ: "Để trống thì dùng Hồ sơ du lịch của bạn, hoặc hệ thống tự xử lý.")
4. **Giờ đi** · **Giờ về** — `TimeField`, có nút xoá giá trị.
5. **Số người** — `NumberStepper` 1–20, mặc định trống.
6. **Sở thích** — `ChipGroup` chọn nhiều: ẩm thực · thiên nhiên · biển · văn hoá – lịch sử · mua sắm · vui chơi giải trí · chụp ảnh · nghỉ dưỡng.
7. **Phương tiện mong muốn** — `ChipGroup` hai nhóm: *Liên tỉnh*: máy bay · tàu hoả · xe khách · ô tô cá nhân; *Nội thành*: đi bộ · xe máy · taxi hoặc xe công nghệ · ô tô cá nhân. Số lựa chọn: Chờ quyết (DQ-06).

Form **không** điền sẵn giá trị từ Hồ sơ du lịch (giá trị nhập ở chuyến đi thắng hồ sơ — BRULE-ATP-27; điền sẵn sẽ biến giá trị hồ sơ thành giá trị chuyến đi).

**Nút chính đáy**
- Chế độ tạo: "Lưu và tạo lịch trình" + nút text "Chỉ lưu chuyến đi".
- Chế độ sửa: "Lưu thay đổi".

**Banner cảnh báo (chỉ chế độ sửa)**
- Chuyến đi đã có lịch trình, người dùng vừa đổi ngày / điểm đến / thứ tự điểm đến: banner warning MSG-TRIP-MISMATCH-PREVIEW hiện trước khi lưu (AC-F27.4, F33.5).
- Chuyến đi đang tạo hoặc có phương án chờ chọn, người dùng đổi ngày / điểm đến / ngân sách / số người: hộp thoại MSG-TRIP-DISCARD-PLANS khi bấm lưu (lifecycle PRD §9).

## Components Used
`AppBar` · `ChipGroup` · `DateField` · `TimeField` · `MoneyField` · `NumberStepper` · `Button` · `Banner` (warning) · `Dialog` · `Snackbar` · ST-CONFLICT.

## States
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Chế độ sửa: skeleton form; danh mục điểm đến tải từ máy chủ — skeleton 6 chip. Nút chính đang xử lý khi gửi | — |
| Rỗng | Chế độ tạo: form trống | — |
| Lỗi | Lỗi tại trường (bảng thông điệp) · lỗi máy chủ: snackbar MSG-ERR · không tải được danh mục điểm đến: ST-ERROR trong khối điểm đến | "Thử lại" |
| Mất mạng | Snackbar MSG-NET; giữ dữ liệu đang nhập trên màn | "Thử lại" |

## Data Bindings
| Vùng | Dữ liệu · ràng buộc | Nguồn | Field contract | Khi `null` |
|---|---|---|---|---|
| Điểm đến | Bắt buộc; 1–5; chỉ trong 6 điểm đến lúc ra mắt; có thứ tự; số điểm đến ≤ số ngày lịch | BRULE-ATP-08, 24, 43 · R-05 · AC-F10.5, F10.6, F10.8 | ⏳ | Lỗi |
| Ngày đi | Bắt buộc; không trước hôm nay | BRULE-ATP-25 · AC-F10.4 | ⏳ | Lỗi |
| Ngày về | Bắt buộc; không trước ngày đi; tổng ≤ 14 ngày lịch; đi về trong ngày = 1 ngày | BRULE-ATP-24, 25 · AC-F10.2–F10.4 | ⏳ | Lỗi |
| Số ngày | Tính tại app để hiển thị = ngày về − ngày đi + 1 | BRULE-ATP-03 | — | Ẩn |
| Tổng ngân sách | Bắt buộc; VND số nguyên > 0, không trần | BRULE-ATP-26 · AC-F10.5 | ⏳ | Lỗi |
| Giờ đi / giờ về | Tuỳ chọn; `HH:mm` giờ địa phương; ràng buộc thêm: Chờ quyết (DQ-07) | AC-F11.1 · AC-F14.7 | ⏳ | Để trống (khung 08:00–21:00 do máy chủ áp; 07:00–22:00 khi máy chủ bật lịch trải cả ngày, CR-016) |
| Số người | Tuỳ chọn; 1–20 | BRULE-ATP-26 · AC-F11.3 | ⏳ | Để trống (hỏi lại khi tạo lịch trình — `people-count-prompt`) |
| Sở thích | Tuỳ chọn; 8 giá trị | AC-F07.6 | ⏳ | Dùng hồ sơ / địa điểm phổ biến (máy chủ) |
| Phương tiện | Tuỳ chọn; danh sách BRULE-ATP-32 | AC-F07.6 | ⏳ | Dùng phương tiện yêu thích trong hồ sơ (máy chủ) |

## Hành động và điều hướng
| Hành động | Kết quả |
|---|---|
| "Lưu và tạo lịch trình" hợp lệ | Tạo chuyến đi → nếu số người trống: `people-count-prompt`; nếu có: gửi yêu cầu tạo phương án → `plan-generating` (AC-F10.1, F13.1) |
| "Chỉ lưu chuyến đi" hợp lệ | Tạo chuyến đi → `trip-detail` (trạng thái "Chưa có lịch trình") |
| Lưu khi có lỗi | Không gửi; lỗi dưới từng trường sai; cuộn và focus trường lỗi đầu (AC-F10.2–F10.5, F10.8) |
| "Lưu thay đổi" (sửa) hợp lệ | Lưu → quay về màn trước; snackbar MSG-SAVED (AC-F27.2) |
| … chuyến đi đã có lịch trình + đổi ngày / điểm đến / thứ tự | Lưu thông tin mới; lịch trình cũ giữ nguyên, gắn cảnh báo lệch (AC-F27.4, F33.5) |
| … đổi ngân sách hoặc số người khi đã có lịch trình | Hoạt động giữ nguyên; chi phí ước tính và số tiền vượt tính lại (AC-F28.8) |
| … đang tạo / có phương án chờ chọn + đổi ngày, điểm đến, ngân sách, số người | Hộp thoại MSG-TRIP-DISCARD-PLANS: "Lưu và bỏ phương án" → lượt tạo bị huỷ, phương án chờ chọn bị bỏ, trạng thái "Chưa có lịch trình"; "Không lưu" → giữ nguyên |
| Máy chủ báo dữ liệu đã đổi ở thiết bị khác | ST-CONFLICT (NFR-GD1-06) |
| Quay lại khi đã nhập | Hộp thoại "Bỏ thông tin vừa nhập?" — "Bỏ" / "Ở lại". Không lưu nháp (MASTER P6) |

## Thông điệp (nguyên văn)
| Tình huống | Chữ | Vị trí |
|---|---|---|
| Chưa chọn điểm đến | "Chọn ít nhất 1 điểm đến." | Dưới nhóm điểm đến |
| Hơn 5 điểm đến | "Chọn tối đa 5 điểm đến." | Dưới nhóm điểm đến (AC-F10.5) |
| Điểm đến nhiều hơn số ngày | "Số điểm đến không được nhiều hơn số ngày của chuyến đi ({N} ngày)." | Dưới nhóm điểm đến (AC-F10.8) |
| Ngày đi trống | "Chọn ngày đi." | Dưới ngày đi |
| Ngày đi trước hôm nay | "Ngày đi không được trước hôm nay." | Dưới ngày đi (AC-F10.4) |
| Ngày về trống | "Chọn ngày về." | Dưới ngày về (AC-F10.2) |
| Ngày về trước ngày đi | "Ngày về không được trước ngày đi." | Dưới ngày về (AC-F10.4) |
| Quá 14 ngày | "Chuyến đi tối đa 14 ngày, tính cả ngày đi và ngày về." | Dưới ngày về (AC-F10.3) |
| Ngân sách trống | "Nhập tổng ngân sách." | Dưới ngân sách |
| Ngân sách ≤ 0 | "Tổng ngân sách phải lớn hơn 0 đ." | Dưới ngân sách (AC-F10.5) |
| Số người ngoài 1–20 | "Số người từ 1 đến 20." | Dưới số người (AC-F11.3) |
| MSG-TRIP-MISMATCH-PREVIEW | "Chuyến đi đã có lịch trình. Lịch trình hiện tại được giữ nguyên nhưng sẽ không khớp thông tin mới; bạn có thể tạo lại lịch trình sau." | Banner |
| MSG-TRIP-DISCARD-PLANS | Tiêu đề "Bỏ phương án đang có?" · thân "Đổi ngày, điểm đến, ngân sách hoặc số người sẽ dừng lượt tạo đang chạy và bỏ các phương án chờ chọn." · nút "Lưu và bỏ phương án" / "Không lưu" | Hộp thoại |

## Quy tắc nghiệp vụ
BRULE-ATP-24, 25, 26, 43 · R-05 · BRULE-ATP-27 (chuyến đi thắng hồ sơ — AC-F11.4) · BRULE-ATP-44 (hệ thống tự chia ngày giữa điểm đến, không có giao diện chia ngày — AC-F10.7; MASTER M6) · BRULE-ATP-48 · BRULE-ATP-01 (không tự sửa lịch trình) · R-04 (gửi lại không tạo trùng chuyến đi).

## Sự kiện / API (theo contract)
- Lấy danh mục 6 điểm đến · tạo chuyến đi (idempotency) · sửa chuyến đi (kèm phiên bản để phát hiện xung đột) · yêu cầu tạo phương án (xem `plan-generating`). Lỗi tại trường máy chủ trả theo mã lỗi contract, app hiện đúng chữ bảng trên (DQ-12).

## AC hiển thị (WHO → ACTION → RESULT)
- ND → chọn Đà Nẵng, Hội An, 01/12 → 03/12, ngân sách hợp lệ → lưu → chuyến đi 2 điểm đến, "3 ngày" (AC-F10.1).
- ND → bỏ trống ngày về → lưu → lỗi dưới ngày về, không tạo (AC-F10.2).
- ND → 01/12 → 15/12 → lưu → lỗi quá 14 ngày (AC-F10.3).
- ND → 3 điểm đến, 2 ngày → lưu → lỗi dưới điểm đến (AC-F10.8).
- ND → bỏ trống mọi trường tuỳ chọn → lưu → chuyến đi vẫn tạo (AC-F11.2).
- ND → sửa ngày khi đã có lịch trình → lưu → lịch trình cũ còn, có cảnh báo lệch (AC-F27.4).
