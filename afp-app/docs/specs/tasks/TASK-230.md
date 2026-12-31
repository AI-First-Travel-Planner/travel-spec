# TASK-230: Vai trò trong chuyến, ẩn nút theo vai trò, rời chuyến

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì vượt 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-230-di-cung-nhau (1/5) — **TASK-230 vai trò trong chuyến, rời chuyến** → TASK-231 thành viên của chuyến (RD-13) → TASK-232 mời và duyệt người vào → TASK-233 tham gia bằng mã, lời mời của tôi → TASK-234 nhóm trò chuyện của chuyến
**Dependencies**: `collab-api.md` v0.1 (contract, đã ký, staging có route từ 31/12/2026) — quyền theo vai trò, rời chuyến · `trip-api.md` v0.7 (contract, đã ký) — `myRole`, `memberCount` có từ v0.6 · TASK-163, TASK-172, TASK-176 (blocks, đã vào `main`) — màn RD-11d, thẻ chuyến ở RD-36, số chuyến ở RD-74
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: mã của cả chuỗi nằm ở một nhánh, vào `main` cùng lúc, nên năm phiếu cùng sửa kho `lib/core/shared/trip_members/` và RD-11, RD-11d, RD-63 (TASK-231, 232, 233, 234). Ngoài chuỗi: TASK-226 (`lib/core/di/data_overrides.dart`, `lib/features/itinerary/presentation/itinerary_screen.dart`, `lib/features/itinerary/presentation/activity_detail_screen.dart`), TASK-227, TASK-228 (`lib/features/itinerary/presentation/itinerary_screen.dart`), TASK-229 (`lib/features/itinerary/presentation/itinerary_screen.dart`, `lib/features/itinerary/presentation/day_plan_view.dart`), TASK-034, TASK-039, TASK-040, TASK-107, TASK-181 (lịch trình), TASK-035, TASK-038, TASK-162, TASK-164, TASK-224 (`lib/core/di/data_overrides.dart`), TASK-223 (`test/features/trips/presentation/trip_manage_screen_test.dart`). Ba file l10n trùng với mọi phiếu thêm chữ chưa xong; PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt 31/12/2026: năm phiếu theo luồng, cho vượt trần file và số màn của một phiếu, viết khớp với mã đã có (journal `2026-12-31-phieu-di-cung-nhau-rd-13.md`). Cả chuỗi thay TASK-037. Mã đã có ở nhánh `app/feat/noi-di-cung-nhau-rd-13`, đối chiếu ở commit `f45b5c95`; commit và chú thích trong mã mang số TASK-037. Mã ở travel-connect PR #369. `/task-review`: chưa chạy, Sang chốt 31/12/2026 mở PR luôn. Chờ Sang duyệt.

## 1. Mục đích & Phạm vi

Từ 31/12/2026 máy chủ trả cả chuyến của người khác mà mình là thành viên, còn app vẫn coi mọi chuyến là của mình. Người được mời sẽ thấy nút sửa, chia sẻ, xoá rồi bị máy chủ từ chối. Phiếu này cho app đọc vai trò, chỉ hiện việc người dùng được làm, và cho rời chuyến.

**Trong phạm vi**
- Đọc vai trò và số thành viên của chuyến ở danh sách và chi tiết chuyến.
- Hiện hoặc ẩn nút theo vai trò ở RD-11, RD-11d, RD-63 và các màn mở từ lịch: RD-57, RD-64, La Cà của chuyến (RD-28), chọn phương án (RD-62).
- Rời chuyến ở RD-11 và RD-11d.
- Ba chỗ đang tính nhầm chuyến của người khác là của mình: số chuyến sẽ xoá ở RD-74, mức ai xem được ở RD-36, câu báo cả nhóm trong hộp xoá chuyến.

**Ngoài phạm vi**
- Màn Thành viên và các mục mở màn đó ở RD-11d, RD-63: TASK-231.
- Ẩn nút theo vai trò ở tab Chi tiêu (RD-22): TASK-228.
- "Chuyển cho người đi cùng" và câu "Người đi cùng cũng mất chuyến đó" ở RD-74: chờ máy chủ (B-41).
- Thông tin chuyến (RD-31) dạng chỉ đọc cho người không phải Trưởng nhóm: §11 A3.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-CD-45: AC-CD-45.7 phần rời chuyến · FR-CD-41: AC-CD-41.2 phần "cả nhóm mất chuyến", AC-CD-41.3 · AC-AI-22.7, AC-AI-23.7 · AC-TK-08.1 phần "chuyến của người khác không đếm vào số bị xoá" · R-07.4, R-07.7, R-10.4 |
| Feature List | F-45 · F-41 · F-08 |
| Userflow | UF-07, UF-10, UF-13 |
| CR | CR-027 |
| Design | `specs/afp-design/app/pages/rd-11-chuyen-di-cua-toi.md` khung RD-11c, RD-11d · `rd-63-lich-tung-ngay-tuy-chinh.md` mục "Theo vai trò" (sửa cùng PR phiếu) · `rd-57-chi-tiet-hoat-dong.md`, `rd-64-chi-phi-uoc-tinh.md`, `rd-74-xoa-tai-khoan.md`, `rd-36-trang-ca-nhan.md` · export `rd-11-chuyen-di-cua-toi@states.png`, `rd-63-lich-tung-ngay-tuy-chinh.png` |
| Contract | `afp-ecosystem/api-contracts/collab-api.md` v0.1 §1.2, §2.8, §3.6, §4 · `trip-api.md` v0.7 §2.3, §2.4, §3.4, §3.5 |
| ADR | ADR-E07 · ADR-AP-01 |
| NFR | NFR-02 · rule 04 |
| Consumer | Người dùng cuối (EU): Trưởng nhóm, Người sửa, Người xem |
| Chain | TASK-231 dùng bảng quyền và kho của phiếu này, thêm rời chuyến ngay trong RD-13 · TASK-232, 233 thêm route vào cùng kho · TASK-234 thêm mục Trò chuyện ở RD-11d |

## 3. Yêu cầu chức năng

- **FR-T230-1 — Đọc vai trò.** Danh sách chuyến và chi tiết chuyến đọc `myRole`, `memberCount`. Quyền suy từ vai trò ở một chỗ dùng chung, `lib/core/shared/trip_members/domain/trip_access.dart`; các màn hỏi ở đó, không tự so vai trò.
- **FR-T230-2 — Danh sách và quản lý chuyến.** RD-11 và RD-11d chỉ hiện việc vai trò đó được làm (§4). "Quản lý chuyến đi" có ở mọi vai trò.
- **FR-T230-3 — Lịch trình và các màn mở từ lịch.** RD-63, RD-57, RD-64 và La Cà của chuyến ẩn nút sửa theo vai trò (§4). Chuyến còn phương án chờ chọn thì chỉ Trưởng nhóm vào RD-62, người khác xem lịch.
- **FR-T230-4 — Chưa rõ vai trò thì chỉ xem.** Mở lịch từ nơi chưa biết vai trò mà chưa đọc được chuyến thì không hiện nút sửa; đọc được thì theo vai trò thật.
- **FR-T230-5 — Rời chuyến.** Người sửa, Người xem rời được chuyến ở RD-11 và RD-11d, có hỏi trước.
- **FR-T230-6 — Chỉ tính chuyến mình làm Trưởng nhóm.** Số chuyến ở RD-74 và nút đổi mức xem ở RD-36 bỏ qua chuyến của người khác. Hộp xoá chuyến báo số người khác trong nhóm.

## 4. Giao diện & Trạng thái

**Theo vai trò** (`collab-api` §1.2):

| Màn | Việc | Trưởng nhóm | Người sửa | Người xem, chưa rõ |
|---|---|---|---|---|
| RD-11 menu ba chấm | "Quản lý chuyến đi" | Có | Có | Có |
| RD-11d | "Nhìn lại chuyến đi", "Xuất lịch trình" (khi đã có lịch) | Có | Có | Có |
| RD-11, RD-11d | "Chia sẻ chuyến đi" | Có | Không | Không |
| RD-11, RD-11d | Dòng cuối | "Xoá chuyến đi" | "Rời chuyến đi" | "Rời chuyến đi" |
| RD-11d | "Điểm đến và ngày đi" | Có | Không | Không |
| RD-63 | Nút cộng, thêm ngày, menu của ngày, "Tối ưu", "Nhờ La Cà xếp lại", "Thêm mô tả", thêm hoạt động và bỏ ngày ở ngày trống, đổi quán, đổi chỗ ở | Có | Có | Không |
| RD-63 menu chuyến | "Chia sẻ chuyến đi" | Có | Không | Không |
| RD-63 menu chuyến | "Chi phí ước tính", "Xuất lịch trình", "Quản lý chuyến đi" | Có | Có | Có |
| RD-63 chưa có lịch | Nút "Thông tin chuyến" | Có | Không | Không |
| RD-57 | Menu hoạt động, đổi ngày, giờ, thời lượng, cố định, ghi chú, dự phòng, ngân sách | Có | Có | Không |
| RD-64 | Lối sửa ngân sách, số người | Có | Không | Không |
| RD-28 của chuyến | Hỏi La Cà | Có | Có | Có |
| RD-28 của chuyến | Áp đề xuất vào lịch | Có | Có | Không |
| RD-62 | Mở để chọn phương án | Có | Không, vào RD-63 | Không, vào RD-63 |
| RD-36 | Nhãn và nút ai xem được chuyến | Có | Không | Không |

- Người xem vẫn chạm một nơi để xem chi tiết hoạt động. RD-57 của họ hiện ghi chú, dự phòng, ngân sách khi đã có giá trị, không có nút sửa.
- Chuyến chưa có lịch mở từ danh sách: Trưởng nhóm vào RD-31, người khác vào RD-63 ở trạng thái chưa có lịch.

**Hộp rời chuyến:** "Rời chuyến {tên}?", "Bạn sẽ không xem và sửa được lịch trình nữa. Muốn vào lại thì cần được mời.", nút "Huỷ" và "Rời chuyến" (đỏ). Không có tên thì ghi "chưa xác định".

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải danh sách, chi tiết chuyến | Như RD-11, RD-11d, RD-63 hiện có | Không |
| Danh sách rỗng | "Bạn chưa có chuyến đi nào" như hiện có | Như hiện có |
| Đang gửi rời chuyến ở RD-11d | Dòng có vòng chờ, các dòng khác khoá, chưa quay lại được | Bấm lại không gửi lần hai |
| Rời xong | Chuyến biến khỏi RD-11, báo "Đã rời chuyến đi."; RD-11d đóng, lịch trình của chuyến đó cũng đóng | Không |
| Rời lỗi | Báo theo §7, chuyến còn nguyên | Bấm lại |
| Mất mạng | Danh sách, lịch: như hiện có. Rời chuyến: câu mất mạng chung | Bấm lại |

**RD-74:** "{n} chuyến đi" với n là số chuyến mình làm Trưởng nhóm. Đang đếm, đếm lỗi hoặc bằng 0 thì ghi "Mọi chuyến đi".

**Hộp xoá chuyến:** nhóm có người khác thì thêm "Cả nhóm {n} người khác cũng sẽ mất chuyến đi này.".

Vùng chạm từ 48dp; chữ 130% ở khung 360dp không tràn.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip`. Mọi lời gọi có `Authorization: Bearer`. Phản hồi bọc `{ success, data }`.

**`GET /trips`** (§2.3) và **`GET /trips/{tripId}`** (§2.4) đã có trong app. Phần đọc thêm:

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `myRole` | `owner` · `editor` · `viewer` | — | Quyền ở §4. Vắng (máy chủ cũ) là Trưởng nhóm; giá trị lạ là chưa rõ, chỉ xem |
| `memberCount` | integer ≥ 1 | — | Hộp xoá: số người khác là `memberCount − 1`. Vắng thì coi là 0 người khác |

RD-74 đọc hết các trang của `GET /trips` (`limit=50`, `offset` tăng tới khi đủ `pagination.total`) rồi đếm chuyến có vai trò Trưởng nhóm. Máy chủ không lọc theo vai trò và `total` gồm cả chuyến của người khác.

**`POST /trips/{tripId}/leave`** (`collab-api` §2.8). Không có thân, không cần `Idempotency-Key`. `200`: `{ success, data: { tripId } }`; app không đọc `data`. Gọi lại sau khi đã rời nhận `404 TRIP_NOT_FOUND`, app coi là đã rời.

## 5b. Data model & Migration

Không áp dụng: không lưu gì trên máy, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. **Máy chủ là nơi chặn thật.** App ẩn nút để người dùng không bấm vào việc sẽ bị từ chối, không thay việc kiểm quyền.
2. **Vắng `myRole`** là máy chủ cũ, khi đó mọi chuyến đều của người gọi: coi là Trưởng nhóm. **Giá trị lạ** thì chỉ xem, và có "Rời chuyến đi".
3. **Mở lịch từ thông báo, lời mời, La Cà** phải đọc chuyến mới biết vai trò. Đang đọc hoặc đọc lỗi thì chỉ xem; mở lại màn thì đọc lại. Mở từ danh sách chuyến thì vai trò đã biết, đọc lại lỗi vẫn giữ.
4. **Vai trò đổi trong lúc dùng:** quay về từ màn làm đổi vai trò thì đọc lại chuyến. Đổi từ máy khác thì biết ở lần đọc kế tiếp, hoặc khi máy chủ trả `403`.
5. **"Tối ưu" ẩn với Người xem** dù máy chủ vẫn cho xem thử, vì áp dụng kết quả sẽ bị từ chối.
6. **Rời chuyến:** chỉ gửi khi đã đồng ý ở hộp hỏi. Khoản chi đã ghi ở lại chuyến (R-07.7).
7. **Trưởng nhóm không rời được** khi chưa chuyển quyền, nên không thấy "Rời chuyến đi". Chuyển quyền ở TASK-231.
8. **RD-74:** việc xoá tài khoản không chờ số đếm này.
9. **La Cà mở từ Trò chuyện** mà đọc chuyến lỗi thì đề xuất vẫn có nút đồng ý; máy chủ từ chối nếu không có quyền.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_OWNER_CANNOT_LEAVE` | 409 | Bạn cần chuyển quyền trưởng nhóm trước khi rời, hoặc xoá chuyến. | Transfer ownership before leaving, or delete the trip. | Báo câu của máy chủ, đọc lại chuyến: các dòng theo vai trò mới |
| `TRIP_NOT_FOUND` khi rời | 404 | Không tìm thấy chuyến đi. | Trip not found. | Coi là đã rời |
| `TRIP_NOT_FOUND` khi mở lịch | 404 | Không tìm thấy chuyến đi. | Trip not found. | Như RD-63 hiện có |
| `TRIP_NOT_OWNER` | 403 | Chỉ trưởng nhóm làm được việc này. | Only the trip owner can do this. | Báo câu của máy chủ ở nơi vừa bấm, giữ dữ liệu đang xem |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được chuyến này, chưa sửa được. | You can view this trip but not edit it. | Như dòng trên |
| Mất mạng, 5xx khi rời | — | — | — | Câu chung của app, chuyến còn nguyên |
| Hết phiên | 401 | — | — | Theo luồng hết phiên sẵn có |

`messageEn` trống thì dùng `messageVi`.

## 8. NFR liên quan

- NFR-02: không ghi log tên chuyến, vai trò của người khác.
- Rule 04: đủ bốn trạng thái, vùng chạm từ 48dp, chữ 130%.
- Coverage: phần mã của phiếu từ 70% dòng; phần xoá tài khoản từ 85%. Đo ở CI.

## 9. Acceptance Criteria (EARS)

- **AC-T230-1** WHEN máy chủ trả `myRole` THE SYSTEM SHALL dùng vai trò đó cho mọi màn ở §4; IF vắng `myRole` THEN THE SYSTEM SHALL coi là Trưởng nhóm; IF giá trị lạ THEN THE SYSTEM SHALL chỉ cho xem.
- **AC-T230-2** WHILE người dùng không phải Trưởng nhóm THE SYSTEM SHALL không hiện chia sẻ, xoá chuyến, "Điểm đến và ngày đi" ở RD-11, RD-11d và hiện "Rời chuyến đi" (AC-CD-41.3).
- **AC-T230-3** WHILE người dùng là Người xem hoặc chưa rõ vai trò THE SYSTEM SHALL không hiện nút sửa nào của §4 ở RD-63 và RD-57; WHILE là Người sửa THE SYSTEM SHALL hiện đủ nút sửa lịch, không có chia sẻ.
- **AC-T230-4** WHILE người dùng không phải Trưởng nhóm THE SYSTEM SHALL không có lối sửa thông tin chuyến ở RD-63, RD-64 (AC-AI-23.7) và không mở RD-62 để chọn phương án (AC-AI-22.7).
- **AC-T230-5** WHEN Người xem hỏi La Cà về chuyến THE SYSTEM SHALL trả lời như thường và không cho áp đề xuất vào lịch.
- **AC-T230-6** IF mở lịch từ nơi chưa biết vai trò mà chưa đọc được chuyến THEN THE SYSTEM SHALL hiện lịch ở chế độ chỉ xem.
- **AC-T230-7** WHEN bấm "Rời chuyến đi" THE SYSTEM SHALL hỏi trước; WHEN đồng ý THE SYSTEM SHALL gửi một lần, bỏ chuyến khỏi danh sách và báo "Đã rời chuyến đi." (AC-CD-45.7); IF lỗi THEN THE SYSTEM SHALL giữ chuyến và báo theo §7.
- **AC-T230-8** WHEN mở RD-74 THE SYSTEM SHALL đếm đủ mọi trang và chỉ đếm chuyến mình làm Trưởng nhóm (AC-TK-08.1); IF kết quả bằng 0 hoặc lỗi THEN THE SYSTEM SHALL ghi "Mọi chuyến đi".
- **AC-T230-9** WHILE người dùng không phải Trưởng nhóm của một chuyến THE SYSTEM SHALL không hiện nhãn và nút ai xem được của chuyến đó ở RD-36.
- **AC-T230-10** WHEN Trưởng nhóm xoá chuyến có người khác THE SYSTEM SHALL ghi số người khác cũng mất chuyến (AC-CD-41.2).

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | Test trên nhánh |
|---|---|---|---|---|
| TC-01 | Bảng quyền: `owner`, `editor`, `viewer`, `named_only`, giá trị lạ, vắng | Đúng §5; vắng là Trưởng nhóm, lạ chỉ xem | 1 | `trip_access_test.dart` |
| TC-02 | Danh sách: `myRole` là `viewer`, `co_owner`; `memberCount` 3 | Người xem, 3 người; `co_owner` là chưa rõ; cả hai không xoá được | 1, 2 | `trip_summary_mapper_test.dart` |
| TC-03 | Chi tiết chuyến: vắng `myRole`, `viewer`, `guide` | Trưởng nhóm; Người xem; chưa rõ | 1 | `trip_detail_dto_test.dart` |
| TC-04 | Menu ở RD-11 với Trưởng nhóm, máy chủ cũ, Người sửa, Người xem, chưa rõ | Đúng §4 | 2 | `trips_collab_test.dart` |
| TC-05 | RD-11d với Người sửa, Người xem | Không có "Điểm đến và ngày đi", chia sẻ, xoá; có "Xuất lịch trình" | 2 | `trips_collab_test.dart` |
| TC-06 | RD-63 với Người xem, chưa rõ; xem ngày trống | Không có nút cộng, thêm ngày, menu của ngày, "Tối ưu", "Nhờ La Cà xếp lại", "Thêm mô tả"; ngày trống không có thêm, bỏ ngày; menu còn chi phí, xuất, quản lý | 3 | `itinerary_role_test.dart` |
| TC-07 | RD-63 với Trưởng nhóm, máy chủ cũ, Người sửa | Đủ sáu nút ở TC-06; "Chia sẻ chuyến đi" không có ở Người sửa | 3 | `itinerary_role_test.dart` |
| TC-08 | RD-57 với Người xem, Người sửa | Người xem: không menu, không công tắc cố định, chạm giờ không mở gì. Người sửa: đủ | 3 | `itinerary_role_test.dart` |
| TC-09 | RD-64 với ba vai trò; RD-63 chưa có lịch với Trưởng nhóm, Người sửa; mở chuyến chưa có lịch từ danh sách | Lối sửa chỉ có ở Trưởng nhóm; Trưởng nhóm vào RD-31, người khác vào RD-63 | 4 | `itinerary_role_test.dart` |
| TC-10 | Chuyến có phương án chờ: Người sửa mở từ RD-11; Người sửa, Người xem chạm thông báo phương án cũ | Vào RD-63, không đọc phương án | 4 | `trips_collab_test.dart`, `trips_screen_reopen_options_test.dart` |
| TC-11 | La Cà của chuyến với Người sửa, Người xem | Chỉ Người sửa áp được đề xuất | 5 | `itinerary_role_test.dart` |
| TC-12 | Đọc chuyến lỗi khi mở theo mã chuyến, mở từ La Cà, mở từ danh sách | Hai lối đầu chỉ xem; lối cuối giữ nút sửa | 6 | `itinerary_role_test.dart` |
| TC-13 | RD-11: rời chuyến, bấm Huỷ; làm lại, đồng ý | Huỷ thì không gửi; đồng ý thì gửi `leave`, chuyến biến mất, "Đã rời chuyến đi." | 7 | `trips_collab_test.dart` |
| TC-14 | RD-11d: rời, bấm lại lúc đang gửi | Gửi một lần, màn đóng, báo ở nơi mở | 7 | `trips_collab_test.dart` |
| TC-15 | Rời gặp mất mạng; gặp `TRIP_OWNER_CANNOT_LEAVE` | Chuyến còn nguyên; câu của máy chủ, RD-11d đổi sang "Xoá chuyến đi" | 7 | `trips_collab_test.dart` |
| TC-16 | Kho: gọi `leave`, gọi lại nhận 404, nhận lỗi khác | Đường đúng; 404 `TRIP_NOT_FOUND` là xong; lỗi khác giữ nguyên | 7 | `remote_trip_members_repository_test.dart` |
| TC-17 | RD-74: 52 chuyến của mình và 3 chuyến của người khác; chỉ có chuyến của người khác | Đọc `offset` 0 và 50, ghi "52 chuyến đi"; "Mọi chuyến đi" | 8 | `account_delete_trip_count_test.dart` |
| TC-18 | RD-36: một chuyến của mình, một chuyến Người xem, xem khung và xem lưới | Chỉ chuyến của mình có nút, nhãn mức xem | 9 | `me_screen_trips_test.dart` |
| TC-19 | Hộp xoá: `memberCount` 4; vắng `memberCount` | 3 người khác; 0 | 10 | `remote_trip_manage_repository_test.dart` |

- **Ca cũ đổi theo AC-T230-2:** `trip_manage_screen_test.dart` TC-15 đang chờ câu tạm "Rời chuyến sẽ làm ở màn Đi cùng nhau (RD-13)". Nay hỏi "Rời chuyến Đà Nẵng?".
- **Ca cũ đổi theo AC-T230-8:** `account_delete_trip_count_test.dart` TC-T176-1 đang chờ một lời gọi `limit` 1. Nay là `limit` 50, vì `total` của máy chủ gồm cả chuyến của người khác (B-41). Số hiện ra ở các ca cũ giữ nguyên.
- `trips_screen_today_test.dart` nằm cùng nhánh nhưng không thuộc phiếu: "Sắp đi", "Đã đi" mỗi chữ hai lần theo mẫu vé mới (Sang chốt 31/12/2026 ở BUG-060).
- `cost_estimate_screen_test.dart`, `trip_info_edit_remote_test.dart`, `itinerary_flow_test.dart` chỉ gắn thêm cổng giả, kỳ vọng giữ nguyên.
- **Smoke:** SP-73, SP-74 trong `TEST_PLAN.md`.
- Không có AI mới nên không cần eval case.

## 11. Giả định & Câu hỏi mở

- **A1 (Sang chốt 31/12/2026).** Năm phiếu theo luồng, cho vượt trần: phiếu này có 1 route mới, 47 file, và chạm nhiều hơn hai màn vì ẩn nút phải làm cùng lúc ở mọi nơi. Tách ra thì có lúc người được mời vẫn thấy nút bị từ chối.
- **A2 (B-11).** Vai trò và kho thành viên đặt ở `lib/core/shared/trip_members/`, để RD-22 và các màn khác dùng chung. ADR-AP-01 và rule 03 thêm thư mục `trip_collab` cho hai màn của RD-13. Sang duyệt phiếu là chốt B-11.
- **A3.** AC-AI-23.7 ghi Thông tin chuyến "chỉ đọc" với Người sửa, Người xem. App chưa có dạng chỉ đọc của RD-31 nên ẩn lối vào; ngày đi, điểm đến vẫn thấy ở lịch trình.
- **A4.** Tên vai trò theo contract và BRD: "Trưởng nhóm", "Người sửa", "Người xem". PRD, Feature List, Userflow đang ghi "Chủ chuyến". Câu lỗi của máy chủ hiện nguyên văn nên app theo contract; ba tài liệu kia sửa sau.
- **A5.** RD-74 đổi nguồn đếm của TASK-176 (FR-T176-1, TC-T176-1). Dòng Trạng thái của TASK-176 ghi chuyển sang phiếu này.
- **A6.** TASK-228 dự định đọc vai trò riêng ở `lib/core/shared/trip_expense/`. Khi làm phiếu đó thì dùng `trip_access.dart` của phiếu này.
- Không còn câu hỏi mở.

## 12. Files to Create/Modify

- `lib/core/shared/trip_members/domain/trip_access.dart` — tạo mới (bảng quyền theo vai trò)
- `lib/core/shared/trip_members/domain/trip_members_repository.dart` — tạo mới (phần rời chuyến)
- `lib/core/shared/trip_members/data/trip_members_api.dart` — tạo mới
- `lib/core/shared/trip_members/data/remote_trip_members_repository.dart` — tạo mới
- `lib/core/shared/trip_members/state/trip_members_providers.dart` — tạo mới
- `lib/core/shared/trip_members/presentation/trip_member_actions.dart` — tạo mới (hộp rời chuyến)
- `lib/core/di/data_overrides.dart` — sửa (gắn kho thật)
- `lib/core/shared/trip_list/domain/trip_manage.dart` — sửa (vai trò, quyền xoá)
- `lib/core/shared/trip_list/data/dto/staging_trip_dto.dart` — sửa
- `lib/core/shared/trip_list/data/dto/staging_trip_dto.freezed.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_list/data/dto/staging_trip_dto.g.dart` — sửa (sinh tự động)
- `lib/core/shared/trip_list/data/trip_summary_mapper.dart` — sửa
- `lib/core/shared/trip_list/data/remote_trip_manage_repository.dart` — sửa (số người khác ở hộp xoá)
- `lib/features/trips/presentation/trips_screen.dart` — sửa
- `lib/features/trips/presentation/trip_manage_screen.dart` — sửa
- `lib/features/trips/presentation/reopen_options_screen.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/features/itinerary/presentation/activity_detail_screen.dart` — sửa
- `lib/features/itinerary/presentation/cost_estimate_screen.dart` — sửa
- `lib/app/trip_assistant_screen.dart` — sửa (La Cà của chuyến)
- `lib/features/trip_create/domain/trip_detail.dart` — sửa
- `lib/features/trip_create/data/dto/trip_detail_dto.dart` — sửa
- `lib/features/trip_create/data/dto/trip_detail_dto.freezed.dart` — sửa (sinh tự động)
- `lib/features/trip_create/data/dto/trip_detail_dto.g.dart` — sửa (sinh tự động)
- `lib/features/trip_create/presentation/home_screen.dart` — sửa (màn mở từ danh sách chuyến)
- `lib/features/profile/state/account_trip_count.dart` — sửa
- `lib/features/profile/presentation/me_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh tự động)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh tự động)
- `test/support/fake_trip_members_repository.dart` — tạo mới
- `test/core/di/data_overrides_test.dart` — sửa
- `test/core/shared/trip_members/trip_access_test.dart` — tạo mới
- `test/core/shared/trip_members/remote_trip_members_repository_test.dart` — tạo mới
- `test/core/shared/trip_list/trip_summary_mapper_test.dart` — sửa
- `test/core/shared/trip_list/remote_trip_manage_repository_test.dart` — sửa
- `test/features/trips/presentation/trips_collab_test.dart` — tạo mới
- `test/features/trips/presentation/trip_manage_screen_test.dart` — sửa (TC-15 cũ)
- `test/features/trips/presentation/trips_screen_reopen_options_test.dart` — sửa
- `test/features/itinerary/presentation/itinerary_role_test.dart` — tạo mới
- `test/features/itinerary/presentation/cost_estimate_screen_test.dart` — sửa (gắn cổng giả)
- `test/features/trip_create/trip_detail_dto_test.dart` — sửa
- `test/features/trip_create/trip_info_edit_remote_test.dart` — sửa (gắn cổng giả)
- `test/features/profile/presentation/account_delete_trip_count_test.dart` — sửa
- `test/features/profile/presentation/me_screen_trips_test.dart` — sửa
- `test/itinerary_flow_test.dart` — sửa (gắn cổng giả)

Tổng 47 file, trong đó 6 file sinh tự động.

Dashboard (`scripts/dashboard/data.mjs`), `docs/progress/CHECKLIST-TINH-NANG.md` và `docs/progress/BLOCKERS.md` (B-11, B-41) sửa cùng PR theo rule 13, không tính vào số file trên.
