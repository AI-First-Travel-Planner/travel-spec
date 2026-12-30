# CR-022 · Ghi chú, ngân sách riêng, nơi dự phòng của hoạt động

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Đã chốt. Câu 1 và câu 2: Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026.** Contract v0.21 và bốn phiếu đi kèm soạn sẵn theo đề xuất A của hai câu đó. Bình chốt câu 3, câu 4 ngày 30/12/2026.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 30/12/2026 |
| **Người yêu cầu** | Sang, travel-backend issue 114 (23/12/2026) |
| **Sức ép thời gian** | Chưa có hạn. Không merge code trước buổi demo 31/12 vì merge là staging tự deploy |
| **Nấc vào** (`WORKFLOW.md` §8) | L3: đổi API contract |
| **Hệ bị chạm** | afp-backend · afp-app (RD-57) · ecosystem (contract) |
| **Contract đổi?** | có: `itinerary-api.md` v0.20 → v0.21, chỉ thêm |
| **Feature / mã liên quan** | FR-LT-28 (AC-LT-28.1, 28.2) · FR-LT-25 (AC-LT-25.3) · CQ-IT-03 · FR-BE-66 |

## 1. Cần gì

Ở màn chi tiết hoạt động (RD-57), người dùng ghi chú, đặt số tiền dự kiến và chọn một nơi dự phòng. Trời mưa thì đổi sang nơi dự phòng bằng một lần bấm. Các giá trị này còn sau khi hoàn tác xoá, và sau khi tạo lại lịch nếu nơi đó còn trong lịch mới.

## 2. Vì sao

Issue viết khi contract còn v0.11. Từ đó đến nay:

- **PRD RD v0.9 (Sang chốt 23/12)** bỏ `version` từng hoạt động và hoàn tác do Backend giữ: mỗi lần sửa gửi `version` của lịch, hoàn tác là lưu lại bản trước.
- **App TASK-120 (merge 27/12)** đã đổi giờ, chuyển ngày, xoá, hoàn tác bằng `PUT …/activities`, và cố định bằng `PATCH`.
- **CR-019** đã thêm `Place.origin` và `unscheduledSuggestions[].id`.

Phần còn thiếu là ghi chú, ngân sách riêng, nơi dự phòng, và câu hỏi thứ tự trong ngày.

### Đối chiếu với issue

| Mục trong issue | Hiện trạng | CR này |
|---|---|---|
| `Place.origin`, `unscheduledSuggestions[].id`, ngày trống | Đã có | — |
| `note`, `budgetVnd`, `backup` | Chưa có | **Làm** |
| `durationMinutes`, `kind`, `suggestedStartTime` | App tự tính | Không thêm |
| `version` từng hoạt động | Trái quyết định 23/12 | Không thêm |
| `position`, `PUT …/days/{date}/order` | Chưa có | Câu 2 |
| `PATCH …/activities/{id}` | Chỉ nhận `isPinned` | **Mở rộng** |
| `POST …/backup-swap` | Chưa có | **Làm** |
| `DELETE …/activities/{id}`, `POST …/undo` | App đã làm bằng `PUT` | Câu 1 |
| `GET /place/trips/{tripId}/places` | App dùng `/place/destinations/{id}/places` | Câu 1 |

**Không thêm lẻ `kind`.** App coi `kind` vắng là dạng dữ liệu cũ và chỉ khi đó mới tự tính thời lượng. Gửi `kind` mà không gửi `durationMinutes` thì App hiện "chưa biết thời lượng" cho mọi hoạt động.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Bình (Backend TL): chốt câu 3, 4 và chọn A cho câu 1, 2 ngày 30/12/2026 |
| **Người đối trọng** | Sang: chưa xác nhận câu 1, 2 |
| **Ảnh hưởng contract / cascade** | CASC-E-054, chỉ thêm. App đang chạy không hỏng |
| **Ảnh hưởng dữ liệu người dùng** | Ghi chú có thể chứa thông tin cá nhân: không gửi AI, không chia sẻ, không ghi nhật ký |

## 4. Phương án

### Câu 1. Phạm vi — **Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026**

| | Nội dung | Được | Mất |
|---|---|---|---|
| **A** (đề xuất) | Chỉ làm phần còn thiếu | Bốn phiếu nhỏ; App không phải sửa phần đã nối | Khác danh sách route trong issue |
| **B** | Đủ sáu route và `version` từng hoạt động | Đúng nguyên văn issue | Trái quyết định 23/12; hai đường ghi song song; App nối lại TASK-120 |

### Câu 2. Thứ tự trong ngày (CQ-IT-03) — **Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026**

| | Nội dung | Được | Mất |
|---|---|---|---|
| **A** (đề xuất) | Theo giờ như hiện nay, App tiếp tục ẩn hai nút đổi thứ tự | Không tốn công | Phải sửa AC-LT-25.3 |
| **B** | Thứ tự riêng, giữ nguyên giờ | Đúng ý chốt 17/12 | Lịch có thể hiện 14:00 trước 09:00; phải sửa chặng, bản đồ, cảnh báo, tối ưu, La Cà, tạo lại lịch. Cần một CR riêng |

### Câu 3. Ngân sách của một hoạt động — **đã chốt: Bình, 30/12/2026**

Là tiền **cả nhóm**. So được với "Đã chi" hiện cạnh nó, vốn là tổng tiền.

### Câu 4. Tạo lại lịch mà nơi có ghi chú không còn — **đã chốt: Bình, 30/12/2026**

Ghi chú mất, **App báo trước** khi người dùng chọn phương án. Nơi đã ghim giữ nguyên ghi chú.

### Tự chọn, nêu để Sang và Bình thấy

- Mỗi hoạt động một nơi dự phòng, cùng loại và cùng điểm đến.
- Trần ngân sách 10 tỷ đồng, trần ghi chú 500 ký tự.
- `PATCH` không tính là sửa tay; đổi sang dự phòng thì có.
- Nơi dự phòng không còn trong dữ liệu thì trả `backup = null`, không làm hỏng cả lịch.

## 5. Kết cục

| | |
|---|---|
| **Phương án chọn** | Câu 1, câu 2: A (Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026). Câu 3: cả nhóm. Câu 4: mất, App báo trước |
| **Chốt thêm** | Bình, 31/12/2026: mỗi hoạt động một ghi chú và một nơi dự phòng, chưa làm "Chuyển vào dự phòng" (thiết kế RD-57 vẽ danh sách, cần Sang sửa); tổng của chuyến chia sẻ có bật "Chi phí" gồm ngân sách riêng |
| **Người quyết · ngày** | Bình · 30/12/2026 (cả bốn câu); Sang xác nhận câu 1, 2, Bình báo lại 31/12/2026 |
| **Đã ghi DECISIONS** | 31/12/2026 |

### Nếu Sang không đồng ý, chọn B

| Câu | Phải viết lại |
|---|---|
| 1B | `itinerary-api.md` §2.8, §2.9, §2.13 và thêm bốn route; §3.4; TASK-189, TASK-191; CASC-E-054; FR-BE-66. Dùng lại được: cột dữ liệu, riêng tư, TASK-190, TASK-192 |
| 2B | Không phần nào ở đây bỏ đi. Thêm một CR riêng cho thứ tự |

### Delta hồ sơ

| Nơi | Sửa gì |
|---|---|
| `itinerary-api.md` v0.21 | §2.6, §2.8, §2.9, §2.13 (mới), §3.4, §3.8, §3.11, §3.15 (mới), §4.1, §5, §6, §7 |
| `registry.md` | Dòng `PATCH`; thêm dòng `backup-swap` |
| `CASCADE-ALERTS.md` | CASC-E-054 |
| `afp-backend/docs/specs/PRD.md` v2.25 | FR-BE-66; AC-BE-41.3 |
| `afp-backend/docs/specs/data-model.md` | Ba cột của `itinerary_activity` |
| Phiếu Backend | TASK-189 → 192 |
| App | Nối ba tấm của RD-57; gửi ba giá trị khi hoàn tác xoá; "Dự kiến" khi chưa đặt ngân sách lấy giá vé nhân số người; báo trước khi chọn phương án |
| PRD RD | AC-LT-25.3, vì câu 2 chọn A. File của Sang, không sửa ở đây |
