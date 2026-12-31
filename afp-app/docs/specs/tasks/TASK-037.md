# TASK-037: RD-13 — Đi cùng nhau: thành viên, mời người, xin vào bằng mã, rời chuyến (dữ liệu giả)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-037-di-cung-nhau (1/3) — **TASK-037 thành viên, mời, xin vào, rời chuyến + repository giả nền** → TASK-038 bình chọn → TASK-039 hoạt động, hai người cùng sửa
**Dependencies**: TASK-041 (blocks) — nút "Gửi mã" mở bảng chia sẻ qua seam `lib/core/export/file_export_service.dart` (`share_plus` 13.3.1) do TASK-041 tạo; phiếu này thêm lớp chia sẻ chữ vào cùng file · TASK-026 (file) — cùng sửa `lib/features/trips/presentation/trips_screen.dart` (menu ba chấm RD-11) · các phiếu sóng 3a TASK-028 → TASK-044 (file) — cùng sửa `lib/core/di/data_overrides.dart`, `lib/core/l10n/arb/app_vi.arb` (+ 2 file sinh), `pubspec.yaml`, `test/fixtures_contract_test.dart`; mỗi phiếu thêm dòng riêng, làm sau thì rebase · `collab.md` v0.1-draft (contract, nháp, backend chưa có) — chạy bằng repository giả
**Parallel**: no — `task-collision.sh "Hoàn thiện"` (22/12) ra: `pubspec.yaml` (028, 029, 030, 031, 034, 035, 038, 039, 040, 041, 042, 043, 044) · `lib/core/di/data_overrides.dart` (028, 029, 030, 031, 034, 035, 038, 039, 040, 043) · `test/fixtures_contract_test.dart` (028, 029, 032, 034, 038, 039) · `lib/core/l10n/gen/app_localizations_vi.dart` (035, 036, 038, 039, 043, 044) · `lib/core/l10n/gen/app_localizations.dart` (035, 036, 038, 039, 043, 044) · `lib/core/l10n/arb/app_vi.arb` (035, 036, 038, 039, 043, 044) · `lib/features/trips/presentation/trips_screen.dart` (035, 041, 043) · `lib/core/export/file_export_service.dart` (041, 042, 044) · `lib/features/trip_collab/presentation/collab_screen.dart` (038, 039). Xếp lượt theo thứ tự phụ thuộc ở master plan sóng 3a
**Trạng thái**: **Không triển khai.** Thay bằng TASK-230 đến 234 (Sang chốt 31/12/2026), nối `collab-api` v0.1; mã ở travel-connect PR #369 còn mang số TASK-037. Bản cũ: Sang chốt 22/12: phiếu UI dữ liệu giả, chưa nối staging; package gật trong phiếu; viết xong commit luôn (ledger `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`).

## 1. Mục đích & Phạm vi

RD-13 chưa có trong app. Ở RD-11, mục "Rời chuyến đi" chỉ hiện snackbar "Rời chuyến sẽ làm ở màn Đi cùng nhau (RD-13)", mục "Nhập mã tham gia" bị tắt với dòng phụ "Sẽ làm ở màn Đi cùng nhau (RD-13)". Phiếu này:

- Dựng feature `trip_collab` theo khuôn master plan §2, với repository giả giữ trạng thái trong bộ nhớ. Đây là nền cho cả chain: TASK-038, TASK-039 thêm repository riêng của mình bên cạnh, dùng chung màn khung.
- Dựng màn RD-13 có hàng tab, tab **Thành viên** (khung RD-13): người xin vào, danh sách thành viên, mục "Đã mời", trạng thái chỉ có mình.
- Ba cách thêm người (RD-13b): thêm người chưa có tài khoản, mời bằng tên người dùng (RD-13c), mời bằng mã (RD-13d).
- Bấm một thành viên: tấm thông tin, đưa ra hoặc bỏ khỏi chuyến.
- Màn **Tham gia chuyến đi** (RD-13k) và bước chờ được đồng ý (RD-13l).
- Thay hai chỗ "sẽ làm ở RD-13" ở RD-11 bằng lối vào thật: rời chuyến có hộp hỏi, nhập mã mở RD-13k. Thêm mục "Thành viên" vào menu ba chấm RD-11 để mở RD-13.

**Ngoài phạm vi:**
- Tab Bình chọn (TASK-038), tab Hoạt động và dải báo hai người cùng sửa trên RD-63 (TASK-039).
- Tab "Quản lý" và màn RD-11d Quản lý chuyến đi: RD-11d chưa dựng (xem §11 Q3).
- Đổi vai trò RD-13n, 13o (AC-CD-45.6), duyệt lời mời do Người sửa gửi (contract §2.9), chuyển quyền Chủ chuyến (§2.18): chưa giao cho chain này (§11 Q7).
- Nhận hoặc từ chối lời mời ở Thông báo (RD-05h, AC-CD-45.8): thuộc phiếu Thông báo.
- Khối "Chi phí đang tính cho {n} người" / "Tính cho {m} người": cần `Trip.travelerCount` và `PATCH /trip/trips/{id}` của domain khác (§11 Q5).
- Tấm của một lời mời ("Nhắc lại", "Mời lại", "Thu hồi lời mời", "Xoá khỏi danh sách") và "Thu hồi yêu cầu" ở RD-13l: contract chưa có endpoint (§11 Q4).
- "Xem trang cá nhân" (RD-08 chưa dựng).
- Nối backend thật (`remote_collab_repository.dart`): backend chưa có bảng `trip_member`.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-CD-45 (`PRD.md:710`): AC-CD-45.1, 45.2, 45.3, 45.4, 45.5, 45.7. FR-CD-41 AC-CD-41.3 (Người sửa, Người xem có mục rời chuyến). R-07.1 → R-07.3, R-07.7 |
| Feature list v1.6 | F-45 (`FEATURE-LIST.md:223`), SCR-EU-13 (`FEATURE-LIST.md:90`) |
| Userflow v1.1 | UF-07 (`USERFLOW.md:306` → `329`): R-07.1, R-07.2, R-07.3 |
| Design | `specs/afp-design/app/pages/rd-13-di-cung-nhau.md`: "Đi vào và đi ra", "Bố cục" (phần đầu chung, tab Thành viên, các tấm, Tham gia chuyến đi), bảng Trạng thái, "Tiêu chí hiển thị", khung RD-13, 13b, 13c, 13d, 13k, 13l. Export `exports/screens/rd-13-di-cung-nhau.png`, `rd-13-di-cung-nhau@states.png`. Prototype `spikes/design/man-13.js` (`SCREEN.members`, `OVER.add13`, `guest13`, `user13`, `code13`, `one13`, `out13`, `SCREEN.join`). Lối vào: `rd-11-chuyen-di-cua-toi.md` (menu ba chấm; trạng thái "Hỏi rời"; dòng "Chuyến của {tên}") |
| Contract | `docs/rd-spec/api-contracts/collab.md` v0.1-draft §1.2, §2.1, §2.2, §2.3, §2.4, §2.5, §2.8, §2.11, §2.12, §3.1, §3.2, §4, §5 |
| Kiến trúc | Master plan §2 (khuôn dữ liệu giả → backend), `lib/core/mock/fixture_loader.dart`, `lib/core/mock/mock_scenario.dart`, `lib/core/result/`, `lib/core/widgets/async_state_view.dart` |
| Ledger | `docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md` |
| Chain | TASK-037: feature `trip_collab`, màn khung có tab, tab Thành viên, RD-13k, 13l, lối vào RD-11. TASK-038: `PollRepository`, tab Bình chọn, màn Bình chọn mới. TASK-039: `ActivityLogRepository`, tab Hoạt động, xung đột hai người cùng sửa ở `lib/core/shared/edit_conflict/`, dải báo RD-63 |

## 3. Yêu cầu chức năng

- **FR-T037-1 — Domain, DTO, repository giả (nền chain).**
  - `domain/trip_members.dart`: entity `TripMembers { members, invitations, joinRequests, selfMemberId }`, `Member { id, accountId?, displayName, role }`, `Invitation { id, inviteeName, role, status, expiresAt? }`, `JoinRequest { id, applicantName, requestedAt }`, `JoinCode { code, expiresAt }`, `JoinRequestSent { ownerDisplayName, alreadyPending }`. Enum `MemberRole { owner, editor, viewer, namedOnly, unknown }`, `InvitationStatus { awaitingOwnerApproval, pending, accepted, declined, rejected, expired, unknown }`.
  - `domain/collab_repository.dart`: `CollabRepository` trả `Future<Result<T>>`: `fetchMembers(tripId)`, `invite(tripId, username)`, `addNamedMember(tripId, displayName)`, `fetchJoinCode(tripId)`, `rotateJoinCode(tripId)`, `decideJoinRequest(tripId, requestId, {required bool approve})`, `removeMember(tripId, memberId)`, `leaveTrip(tripId)`, `requestJoin(code)`.
  - `data/dto/collab_dto.dart` (`freezed` + `json_serializable`): chỉ field ở §5; field lạ bỏ qua; enum lạ thành `unknown`, không lỗi. `data/collab_mapper.dart`: dto → entity.
  - `selfMemberId` không phải field contract: tầng data tính ra. Bản giả chọn thành viên đầu tiên có vai trò `selfRole` (tham số dựng, mặc định `owner`, như Bearer `mock:user-a` ở contract §5). Bản thật sau này so `accountId` với tài khoản đang đăng nhập.
  - `data/fake_collab_repository.dart`: đọc `collab/members` và `collab/join_code` qua `FixtureLoader`, đi qua cùng dto và mapper. Mọi `tripId` dùng bản sao riêng của chuyến mẫu (contract §5: 1 Chủ chuyến, 1 Người sửa, 1 người chỉ có tên, 1 lời mời, 1 người xin vào), giữ trạng thái trong bộ nhớ theo `tripId`. Đọc `mockScenarioProvider`: `empty` trả chuyến chỉ có mình; `error`, `offline` trả `scenarioFailure`. Hành vi giả theo §6 bảng "Bản giả".
  - `collabRepositoryProvider` (mặc định ném `UnimplementedError`) khai ở `state/members_controller.dart`, không tách `data/collab_repository_provider.dart` như khuôn master plan §2, để giữ trần 24 file; tách khi viết `remote_collab_repository.dart`.
  - `lib/core/di/data_overrides.dart`: `devOverridesWith` và `remoteOverridesWith` cùng trỏ `FakeCollabRepository(loader: FixtureLoader(rootBundle, …))`, comment `// chưa có backend`. Không override `fixtureLoaderProvider` dùng chung.
  - `pubspec.yaml`: thêm `assets/fixtures/collab/` vào `flutter.assets` (một lần cho cả chain).
- **FR-T037-2 — Màn RD-13, tab Thành viên.**
  - `presentation/collab_screen.dart`: `CollabScreen({tripId, title, hasItinerary, startDate, endDate, initialTab})`. Thanh trên: nút quay lại, tên chuyến (`title`; `null` thì "chưa xác định"). Hàng tab nhận danh sách tab theo `CollabTab { members, polls, activity }`; phiếu này chỉ đăng ký `members`. TASK-038, TASK-039 thêm tab của mình vào cùng file. Hàng tab chỉ hiện khi có từ hai tab trở lên.
  - `state/members_controller.dart`: `AsyncNotifier` theo `tripId`, chỉ biết `CollabRepository`; tải bằng `fetchMembers`, có hàm cho mọi thao tác ở FR-T037-3 → 5, sau thao tác thành công thì tải lại danh sách.
  - Tab Thành viên, từ trên xuống (đúng bố cục design page):
    - Người xin vào (chỉ khi mình là Chủ chuyến): mỗi người một khối, chữ cái đầu tên, "{tên} muốn tham gia chuyến đi", nút "Từ chối" và "Đồng ý".
    - Danh sách thành viên trong một khối: dòng đầu "Bạn" với vai trò "Trưởng nhóm" (Chủ chuyến) hoặc "Thành viên". Người khác: tên; dòng phụ "Trưởng nhóm" (Chủ chuyến), "Thành viên" (Người sửa, Người xem) hoặc "Chưa có tài khoản" (`named_only`). Không hiện "@{tên người dùng}" (§11 Q1).
    - Mục "Đã mời", dòng phụ "Chưa nhận lời thì chưa xem được lịch trình": tên và trạng thái "Chờ trả lời" (`pending`), "Đã từ chối" (`declined`), "Lời mời đã hết hạn" (`expired`). `awaiting_owner_approval`, `rejected`, `accepted`, `unknown` không hiện (§11 Q7). Dòng không bấm được (§11 Q4).
    - Chỉ có mình (không ai khác, không lời mời, không người xin vào): nhân vật chào, "Rủ thêm người đi cùng", "Mọi người cùng sửa lịch, bình chọn và chia tiền."
    - Nút nổi thêm người (chỉ Chủ chuyến), mở FR-T037-3.
  - "Đồng ý": gọi `decideJoinRequest(approve: true)`, snackbar "{tên} đã vào chuyến", người đó vào danh sách. "Từ chối": ẩn khối ngay, snackbar "Đã từ chối {tên}" kèm "Hoàn tác" 5 giây. Chạm "Hoàn tác" thì hiện lại khối, không gửi gì. Snackbar đóng mà không hoàn tác, hoặc rời màn trước đó, thì gửi `decideJoinRequest(approve: false)` (§6).
- **FR-T037-3 — Ba cách thêm người (RD-13b, 13c) và người chưa có tài khoản.**
  - Nút nổi mở menu ba mục, có nút đóng: "Người chưa có tài khoản", "Mời bằng tên người dùng", "Mời bằng mã".
  - Tấm "Thêm người chưa có tài khoản": câu phụ "Để chia tiền và tính số người. Người này không xem được chuyến đi.", ô "Tên" (tối đa 30 ký tự, bỏ khoảng trắng hai đầu), nút "Thêm" mờ khi ô trống. `409 TRIP_MEMBER_NAME_DUPLICATE`: snackbar "Đã có người tên này", giữ tấm và chữ đã gõ. Thành công: đóng tấm, người đó vào danh sách với dòng phụ "Chưa có tài khoản".
  - Tấm "Mời ai đi cùng?": ô tìm "Tên hoặc tên người dùng", tối đa 40 ký tự. Gõ thì hiện một dòng: tên là chữ đã gõ bỏ dấu "@" đầu, dòng phụ "@{chữ}", nút "Mời". Contract không có endpoint tìm người (§11 Q2), nên "Mời" gửi đúng chữ đó làm `username`. Kết quả: `201`/`200` thì dòng đổi nút thành chữ "Đã mời", mục "Đã mời" có thêm người; `404 TRIP_INVITEE_NOT_FOUND` thì thay dòng bằng "Không tìm thấy người này" và "Kiểm tra lại tên người dùng, hoặc mời bằng mã." (AC-CD-45.1); `409 TRIP_MEMBER_ALREADY_EXISTS` thì chữ "Đã tham gia"; `422 TRIP_MEMBER_LIMIT_REACHED` thì snackbar `messageVi`. Sửa chữ thì bỏ kết quả cũ.
- **FR-T037-4 — Mời bằng mã (RD-13d).**
  - Tấm "Mời bằng mã", câu phụ "Ai nhập mã này cũng cần bạn đồng ý mới vào được". Mở tấm gọi `fetchJoinCode`: đang tải có vòng chờ; lỗi, mất mạng có "Thử lại" trong tấm.
  - Mã cỡ lớn đúng như máy chủ trả; dưới mã "Mã còn hiệu lực tới {dd/MM/yyyy}" từ `expiresAt` (contract §2.3 quy tắc 4; khác chữ design, §11 A1).
  - "Sao chép": `Clipboard.setData` (Flutter `services`, không thêm package), snackbar "Đã sao chép mã" (AC-CD-45.3).
  - "Gửi mã": mở bảng chia sẻ của điện thoại với đúng chuỗi mã. Seam của TASK-041 chỉ chia sẻ tệp, nên phiếu này thêm vào `lib/core/export/file_export_service.dart` (file duy nhất import `share_plus`, rule 03 luật 4) một lớp riêng `TextShareService` với `Future<Result<void>> shareText(String text)`, bản thật `DeviceTextShareService` gọi `SharePlus.instance.share(ShareParams(text: …))`, và `textShareServiceProvider` mặc định trỏ bản thật. Lớp riêng để không phá các bản giả `FileExportService` trong test của TASK-041. Test thay bằng bản giả ghi nhận lời gọi. Lỗi: snackbar `stateErrorMessage`.
  - Nút chữ "Đổi mã khác": gọi `rotateJoinCode`, tấm hiện mã mới, snackbar "Mã cũ không dùng được nữa".
- **FR-T037-5 — Bấm một thành viên.** Chỉ Chủ chuyến bấm được dòng người khác (dòng có mũi tên). Tấm gồm tên; dòng phụ "Trưởng nhóm", "Thành viên" hoặc "Chưa có tài khoản"; người chưa có tài khoản có nút "Mời vào chuyến đi" (mở tấm "Mời ai đi cùng?"); nút đỏ "Đưa ra khỏi chuyến" (có tài khoản) hoặc "Bỏ khỏi chuyến" (chưa có tài khoản). Nút đỏ mở hộp thoại: "Đưa {tên} ra khỏi chuyến?" / "{tên} sẽ không xem và sửa được lịch trình nữa.", hoặc "Bỏ {tên}?" / "Tên này sẽ không còn trong chuyến đi."; nút "Huỷ" và "Đưa ra" hoặc "Bỏ" (đỏ). Xác nhận gọi `removeMember`; xong snackbar "Đã bỏ {tên} khỏi chuyến". `404 TRIP_MEMBER_NOT_FOUND` coi như đã bỏ (contract §2.12).
- **FR-T037-6 — Lối vào RD-11, xin vào bằng mã (RD-13k, 13l), rời chuyến.**
  - Menu ba chấm của một chuyến (`trips_screen.dart`, `_menu`): thêm mục "Thành viên" (chữ menu RD-63) cho mọi chuyến không ở trạng thái chờ duyệt, mở `CollabScreen(tripId: row.id, title: row.title, hasItinerary: scheduleStatus ∈ {saved, mismatch}, startDate, endDate)`. Quay về thì RD-11 đọc lại danh sách (`_push` đã có).
  - "Rời chuyến đi" (chuyến mình không phải Chủ chuyến): bỏ snackbar tạm, gọi `confirmLeaveTrip(context, ref, tripId, title)` của `members_sheets.dart`: hộp thoại "Rời chuyến {tên}?", "Bạn sẽ không xem và sửa được lịch trình nữa. Muốn vào lại thì cần được mời.", nút "Huỷ" và "Rời chuyến" (đỏ). Chỉ đọc `collabRepositoryProvider` sau khi người dùng xác nhận (test RD-11 cũ không override provider này vẫn mở được hộp thoại). Xác nhận gọi `leaveTrip`; `200` hoặc `404 TRIP_NOT_FOUND` thì snackbar "Đã rời chuyến đi." và đọc lại danh sách; `422 TRIP_OWNER_CANNOT_LEAVE` thì snackbar `messageVi`; mất mạng, 5xx thì snackbar `stateOfflineMessage` hoặc `stateErrorMessage`.
  - Tấm tạo chuyến: mục "Nhập mã tham gia" bật lại, bỏ dòng phụ "Sẽ làm ở…", mở `JoinTripScreen`.
  - `presentation/join_trip_screen.dart` (RD-13k): tiêu đề "Tham gia chuyến đi", câu "Nhập mã do người tạo chuyến gửi cho bạn.", một ô mã tự viết hoa, chỉ nhận `A–Z`, `0–9` và `-`, tối đa 32 ký tự, gợi ý "Mã chuyến đi"; nút biểu tượng "Dán mã" lấy chữ từ bộ nhớ tạm (`Clipboard.getData`) rồi lọc như khi gõ; dòng lỗi dưới ô; nút chân màn "Gửi yêu cầu" mờ khi ô dưới 4 ký tự (contract §2.4: 4–32), bận khi đang gửi.
  - Gửi `requestJoin(code)`. `201`: đóng màn, về RD-11, snackbar "Đã gửi yêu cầu tới {ownerDisplayName}" (AC-CD-45.4, RD-13l), RD-11 đọc lại danh sách. Dòng chờ "Chuyến của {tên}" / "Chờ {tên} đồng ý" là phần RD-11 đã có, đọc từ danh sách chuyến (§11 Q6). Lỗi hiện dưới ô theo §7. Sửa chữ trong ô thì xoá dòng lỗi.

## 4. Giao diện & Trạng thái

Màn: RD-13 tab Thành viên (khung RD-13), menu RD-13b, tấm RD-13c, RD-13d, màn Tham gia chuyến đi (RD-13k), bước chờ RD-13l. Design page `specs/afp-design/app/pages/rd-13-di-cung-nhau.md`; export `specs/afp-design/app/exports/screens/rd-13-di-cung-nhau.png` (RD-13) và `rd-13-di-cung-nhau@states.png` (RD-13, 13b, 13c, 13d, 13k, 13l); đối chiếu thêm prototype `spikes/design/man-13.js`. Component theo `MASTER.md`: `AppBar`, `Tabs`, `Avatar` (chữ cái đầu), `ListRow`, `Button`, `IconButton`, `BottomSheet`, `Dialog`, `Snackbar`, `TextField`, `SearchField`, `StateView`, `Mascot`. Phần MASTER chưa có (nút nổi và menu ba mục, ô nhập mã, khối hiện mã) dựng trong feature bằng token có sẵn, không chép mã màu từ ảnh (rule 08 luật 2).

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Đang `fetchMembers` | `AsyncStateView` → `StateView.loading` | Không |
| Lỗi | `ServerFailure`, `NetworkFailure`, `ApiFailure` khác | `StateView.failure` câu `stateErrorMessage` | "Thử lại" tải lại |
| Mất mạng | `OfflineFailure` | `StateView.failure` câu `stateOfflineMessage` | "Thử lại" |
| Không tìm thấy chuyến | `404 TRIP_NOT_FOUND` | Snackbar `tripNotFound`, đóng màn | Không |
| Rỗng (chỉ có mình) | Chỉ có "Bạn", không lời mời, không người xin vào | Nhân vật chào, "Rủ thêm người đi cùng", "Mọi người cùng sửa lịch, bình chọn và chia tiền." | Nút thêm người (Chủ chuyến) |
| Có người xin vào | `joinRequests` không rỗng, mình là Chủ chuyến | Khối xin vào trên đầu | "Đồng ý" · "Từ chối" (+ "Hoàn tác") |
| Không tìm thấy người | `404 TRIP_INVITEE_NOT_FOUND` | "Không tìm thấy người này", "Kiểm tra lại tên người dùng, hoặc mời bằng mã." | Sửa chữ |
| Trùng tên khi thêm | `409 TRIP_MEMBER_NAME_DUPLICATE` | Snackbar "Đã có người tên này" | Sửa tên |
| Đổi mã | `rotateJoinCode` thành công | Snackbar "Mã cũ không dùng được nữa" | Không |
| Đưa ra khỏi chuyến | Chạm nút đỏ | Hộp thoại theo FR-T037-5 | "Huỷ" · "Đưa ra"/"Bỏ"; xong "Đã bỏ {tên} khỏi chuyến" |
| Đang gửi thao tác | Bất kỳ lệnh ghi | Nút bận (`AppButton(busy: true)`), nút khác tắt | Không |
| Thao tác lỗi, mất mạng | Lệnh ghi trả `OfflineFailure`/5xx | Snackbar `stateOfflineMessage`/`stateErrorMessage`; danh sách giữ nguyên | Làm lại |
| Mã sai (RD-13k) | 404, 410, 409, `200` đã gửi | Dòng lỗi dưới ô theo §7 | Sửa mã |
| Đã gửi yêu cầu (RD-13l) | `201` | Về RD-11, snackbar "Đã gửi yêu cầu tới {tên}" | Không |

Màn RD-13k không tải dữ liệu khi mở, nên chỉ có trạng thái của lệnh gửi (đang gửi, lỗi, mất mạng) và không có trạng thái rỗng.

## 5. Giao diện tích hợp & Dữ liệu

Chưa có backend. Bảng dưới là endpoint của `collab.md` v0.1-draft mà `FakeCollabRepository` **mô phỏng**: cùng shape request, response, cùng mã lỗi. Bản thật sau này viết `remote_collab_repository.dart` dùng cùng dto, gửi `Idempotency-Key` cho mọi `POST` theo contract.

| Hàm repository | Endpoint mô phỏng | Request (field dùng tới) | Response dùng tới |
|---|---|---|---|
| `fetchMembers` | `GET /api/app/v1/trip/trips/{tripId}/members` (§2.1) | — | `TripMembers` (§3.1, §3.2) |
| `invite` | `POST …/trips/{tripId}/invitations` (§2.2) | `username` string ✔; `role` không gửi (máy chủ mặc định `editor`, AC-CD-45.2) | `201`/`200` `Invitation` |
| `fetchJoinCode` | `GET …/trips/{tripId}/join-code` (§2.3) | — | `code`, `expiresAt` |
| `rotateJoinCode` | `POST …/trips/{tripId}/join-code/rotate` (§2.3) | — | như trên |
| `requestJoin` | `POST /api/app/v1/trip/join-requests` (§2.4) | `code` string ✔, 4–32 ký tự | `201`/`200` `{ ownerDisplayName, status }` |
| `addNamedMember` | `POST …/trips/{tripId}/members/named` (§2.5) | `displayName` string ✔ | `201` `Member` |
| `decideJoinRequest` | `POST …/trips/{tripId}/join-requests/{requestId}/decision` (§2.8) | `decision` `approve`·`reject` ✔; `role` không gửi (mặc định `editor`) | `200` `Member` hoặc `{ id, status }` |
| `leaveTrip` | `DELETE …/trips/{tripId}/members/me` (§2.11) | — | `200 { tripId, leftAt }` |
| `removeMember` | `DELETE …/trips/{tripId}/members/{memberId}` (§2.12) | — | `200 { id, removedAt }` |

DTO đọc:

| Object | Field | Kiểu | Nullable | App dùng |
|---|---|---|---|---|
| `Member` | `id` | UUIDv7 | không | Khoá dòng, `removeMember` |
| | `accountId` | UUIDv7 | có | Bản thật dùng tính `selfMemberId` |
| | `displayName` | string | không | Tên, chữ cái đầu |
| | `role` | `owner`·`editor`·`viewer`·`named_only` | không | Dòng phụ, quyền nút |
| `Invitation` | `id`, `invitee.displayName`, `role`, `status`, `expiresAt` | | `expiresAt` có | Mục "Đã mời" |
| `JoinRequest` | `id`, `applicant.displayName`, `requestedAt` | | không | Khối xin vào |
| Mã | `code`, `expiresAt` | string, ISO UTC | không | Tấm "Mời bằng mã" |
| Yêu cầu đã gửi | `ownerDisplayName`, `status` | string, enum | không | Snackbar RD-13l |

Không đọc: `joinedAt`, `createdAt`, `joinUrl` (PRD AC-CD-45.3 không dùng App Links; §11 Q8), `id`, `tripId` của yêu cầu đã gửi, `leftAt`, `removedAt`.

Fixture (chép từ ví dụ contract, đi qua cùng dto):
- `assets/fixtures/collab/members.json`: envelope §2.1 nguyên văn (Lan `owner`, Minh `editor`, Bà ngoại `named_only`, lời mời Hà `pending`, Tuấn xin vào). Thêm một lời mời `expired` cùng shape để thử nhãn "Lời mời đã hết hạn".
- `assets/fixtures/collab/join_code.json`: envelope §2.3 nguyên văn (`K7M2-9QXA`).

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không CSDL, không migration. Trạng thái giả chỉ sống trong bộ nhớ của `FakeCollabRepository`; tắt app là mất. Không thêm package: `share_plus` do TASK-041 thêm và ghim, sao chép dùng `Clipboard` của Flutter. Chia sẻ chữ không ghi tệp, không cần quyền mới, không đổi Data safety.

## 6. Quy tắc nghiệp vụ & Biên

- **Quyền theo vai trò** (contract §1.2, design "chỉ trưởng nhóm"): nút thêm người, khối xin vào, bấm dòng người khác, đưa ra khỏi chuyến chỉ có khi `selfMemberId` là Chủ chuyến. Người sửa, Người xem chỉ xem danh sách. Máy chủ vẫn là nơi kiểm quyền; bản giả trả `403 TRIP_NOT_OWNER`/`TRIP_NOT_EDITOR` như contract nếu bị gọi sai vai.
- **Người chỉ có tên** (R-07.1): không có tài khoản, dòng phụ "Chưa có tài khoản", không có "Mời vào chuyến đi" để nâng lên tài khoản (CQ-D07: không gộp). Nút "Mời vào chuyến đi" chỉ mở tấm mời một tài khoản mới.
- **Lời mời** (R-07.2): mặc định Người sửa, hết hạn 7 ngày; app không tự đổi trạng thái, chỉ hiện `status` máy chủ trả.
- **Người xin vào chỉ biết tên người tạo chuyến** (R-07.3): RD-13k và snackbar RD-13l chỉ dùng `ownerDisplayName`.
- **Rời, bị bỏ** (R-07.7, AC-CD-45.7): mất quyền vào chuyến ngay; tên trong khoản chi do máy chủ giữ, app không làm gì thêm. Gọi lại nhận 404 thì coi như xong.
- **Từ chối có Hoàn tác:** contract không có endpoint hoàn tác quyết định, nên app hoãn gửi `reject` tới khi snackbar 5 giây đóng (thời lượng Hoàn tác theo PRD, `PRD.md:430`). Rời màn khi snackbar còn mở thì gửi ngay. Gửi lỗi thì khối hiện lại và snackbar lỗi.
- **Tên:** "Thêm" bỏ khoảng trắng hai đầu, ô tối đa 30 ký tự (design; contract cho 1–50, chờ OQ-28). So trùng do máy chủ làm (không phân biệt hoa thường).
- **Ô mã:** chuẩn hoá lúc gõ và lúc dán (viết hoa, bỏ ký tự ngoài `A–Z 0–9 -`); máy chủ không phân biệt hoa thường.
- **Giới hạn 10 thành viên** (CQ-D05) do máy chủ kiểm; app chỉ hiện `messageVi` của `TRIP_MEMBER_LIMIT_REACHED`.
- **Bản giả** (`FakeCollabRepository`, theo contract §5):

| Đầu vào | Kết quả giả |
|---|---|
| `fetchMembers` lần đầu của một `tripId` | Bản sao `members.json`; `selfMemberId` = thành viên đầu có vai `selfRole` |
| `invite` `khong.co` | `404 TRIP_INVITEE_NOT_FOUND` |
| `invite` `ha.tran` (đã có lời mời `pending`) | `200`, trả lời mời cũ |
| `invite` chữ trùng `displayName` của thành viên (không phân biệt hoa thường) | `409 TRIP_MEMBER_ALREADY_EXISTS` |
| `invite` khác, `selfRole = owner` | `201`, `status = pending`, `invitee.displayName` = chữ đã gửi |
| `invite` khác, `selfRole = editor` | `201`, `status = awaiting_owner_approval` (không hiện ở mục "Đã mời", §11 Q7) |
| `addNamedMember` trùng tên (bỏ khoảng trắng, không phân biệt hoa thường) | `409 TRIP_MEMBER_NAME_DUPLICATE` |
| Thêm khi đã đủ 10 thành viên | `422 TRIP_MEMBER_LIMIT_REACHED` |
| `rotateJoinCode` | Mã mới (đổi ký tự cuối theo lượt), `expiresAt` = bây giờ + 7 ngày; mã cũ vào danh sách đã thu hồi |
| `requestJoin` `K7M2-9QXA` lần đầu | `201`, `ownerDisplayName = "Lan"` |
| `requestJoin` `K7M2-9QXA` lần hai | `200`, cùng yêu cầu (`alreadyPending = true`) |
| `requestJoin` `OLD0-0000` hoặc mã đã thu hồi | `410 TRIP_JOIN_CODE_REVOKED` |
| `requestJoin` mã do `rotateJoinCode` cấp cho chuyến mình đang ở | `409 TRIP_MEMBER_ALREADY_EXISTS` |
| `requestJoin` mã khác | `404 TRIP_JOIN_CODE_INVALID` |
| `leaveTrip` khi `selfRole = owner` | `422 TRIP_OWNER_CANNOT_LEAVE` |
| `leaveTrip` lần hai · `removeMember` id không còn | `404 TRIP_NOT_FOUND` · `404 TRIP_MEMBER_NOT_FOUND` |
| `removeMember` chính Chủ chuyến | `422 TRIP_MEMBER_ROLE_INVALID` |
| `mockScenario = empty` · `error` · `offline` | Chỉ có "Bạn" · `ServerFailure` · `OfflineFailure` cho mọi hàm |

  Mã `K7M2-9QXA` vừa hiện ở tấm "Mời bằng mã" của chuyến mình (fixture §2.3) vừa là mã xin vào được ở §5 của contract. Bản giả giữ đúng hai ví dụ contract, chấp nhận chỗ chồng này.
- **Không log** `displayName`, `username`, mã chuyến (contract: PII, khoá vào chuyến; rule 04).

## 7. Xử lý lỗi

| error_code | HTTP | messageVi (contract §4) | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_INVITEE_NOT_FOUND` | 404 | Không tìm thấy người này. Kiểm tra lại tên người dùng, hoặc mời bằng mã. | We couldn't find this person. | Trạng thái trong tấm: "Không tìm thấy người này" + "Kiểm tra lại tên người dùng, hoặc mời bằng mã." |
| `TRIP_MEMBER_ALREADY_EXISTS` | 409 | Người này đã trong chuyến. | This person is already in the trip. | Tấm mời: chữ "Đã tham gia". RD-13k: "Bạn đã ở trong chuyến này." |
| `TRIP_MEMBER_NAME_DUPLICATE` | 409 | Đã có người tên này. | Someone with this name is already added. | Snackbar "Đã có người tên này" |
| `TRIP_MEMBER_LIMIT_REACHED` | 422 | Chuyến này đã đủ người. | This trip is full. | Snackbar (tấm) hoặc dòng lỗi (RD-13k) `messageVi` |
| `TRIP_MEMBER_NOT_FOUND` | 404 | Không tìm thấy thành viên này. | Member not found. | Coi như đã bỏ, tải lại danh sách |
| `TRIP_MEMBER_ROLE_INVALID` | 422 | Không đổi được vai trò này. | This role can't be changed. | Snackbar `messageVi` |
| `TRIP_OWNER_CANNOT_LEAVE` | 422 | Chủ chuyến cần chuyển quyền cho người khác trước khi rời. Nếu không còn ai, hãy xoá chuyến. | The owner must transfer ownership before leaving. … | Snackbar `messageVi` (RD-11 chỉ cho Chủ chuyến mục Xoá, nên ít gặp) |
| `TRIP_JOIN_CODE_INVALID` | 404 | Mã chưa đúng. | This code isn't valid. | Dòng lỗi "Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé." (chữ design) |
| `TRIP_JOIN_CODE_REVOKED` | 410 | Mã cũ không dùng được nữa. | This code no longer works. | Dòng lỗi "Mã cũ không dùng được nữa" |
| `TRIP_JOIN_REQUEST_NOT_FOUND`, `TRIP_JOIN_REQUEST_NOT_PENDING` | 404, 409 | Không tìm thấy yêu cầu. · Yêu cầu này đã được xử lý. | … | Snackbar `messageVi`, tải lại danh sách |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Tải danh sách: snackbar `tripNotFound`, đóng màn. Rời chuyến: coi như đã rời |
| `TRIP_NOT_OWNER`, `TRIP_NOT_EDITOR` | 403 | theo `trip.md` §4, `itinerary.md` §4 | | Snackbar `messageVi`, tải lại |
| `COMMON_RATE_LIMITED` | 429 | theo README §1.3 | | RD-13k: dòng lỗi `messageVi` |
| `COMMON_VALIDATION_FAILED` | 422 | theo README §1.3 | | Snackbar `stateErrorMessage` |
| Yêu cầu đã gửi trước đó | 200 | — | — | RD-13k: dòng lỗi "Bạn đã gửi yêu cầu, đang chờ {tên}." |
| Mất mạng | — | — | — | Tải: `StateView` mất mạng + "Thử lại". Lệnh ghi: snackbar `stateOfflineMessage`, giữ dữ liệu, giữ chữ đã gõ |
| 5xx, body lạ | 5xx | — | — | Tải: `StateView` lỗi + "Thử lại". Lệnh ghi: snackbar `stateErrorMessage` |

`messageEn` null thì dùng `messageVi`; không hiện chuỗi trống (rule 04).

## 8. NFR liên quan

- Rule 04: 4 trạng thái cho tab Thành viên; tấm "Mời bằng mã" có đang tải, lỗi, mất mạng; không log tên, tên người dùng, mã.
- Rule 04 Accessibility: vùng chạm ≥48dp (nút "Đồng ý", "Từ chối", nút nổi, "Dán mã"); cỡ chữ 130% không vỡ khối xin vào và khối hiện mã; nút biểu tượng có nhãn đọc màn hình ("Thêm người", "Dán mã", "Đóng").
- Rule 02: coverage dòng ≥70% toàn hệ. `FakeCollabRepository`, mapper, controller là mã mới nên có test riêng.
- Không có NFR hiệu năng cho dữ liệu giả; độ trễ giả của `FixtureLoader` chỉ để thấy trạng thái đang tải.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN người dùng chọn "Thành viên" trong menu một chuyến ở RD-11 THE SYSTEM SHALL mở RD-13 với tên chuyến trên thanh trên và tab Thành viên.
- AC-2: WHILE tải danh sách thành viên THE SYSTEM SHALL hiện trạng thái đang tải; IF tải lỗi hoặc mất mạng THEN THE SYSTEM SHALL hiện lỗi hoặc mất mạng kèm "Thử lại"; WHEN chuyến chỉ có mình THE SYSTEM SHALL hiện "Rủ thêm người đi cùng" và "Mọi người cùng sửa lịch, bình chọn và chia tiền."
- AC-3: WHEN Chủ chuyến mở tab Thành viên và có người xin vào THE SYSTEM SHALL hiện khối "{tên} muốn tham gia chuyến đi" trên đầu; WHEN chạm "Đồng ý" THE SYSTEM SHALL đưa người đó vào danh sách và báo "{tên} đã vào chuyến"; WHEN chạm "Từ chối" THE SYSTEM SHALL ẩn khối, báo "Đã từ chối {tên}" kèm "Hoàn tác", và chỉ gửi từ chối khi không hoàn tác.
- AC-4: WHEN người dùng mời một tên người dùng không có THE SYSTEM SHALL ghi "Không tìm thấy người này" và "Kiểm tra lại tên người dùng, hoặc mời bằng mã." (AC-CD-45.1); WHEN mời thành công THE SYSTEM SHALL hiện "Đã mời" và thêm người đó vào mục "Đã mời" với "Chờ trả lời".
- AC-5: WHEN người dùng thêm người chưa có tài khoản trùng tên đã có THE SYSTEM SHALL báo "Đã có người tên này" (AC-CD-45.5); WHEN tên chưa có THE SYSTEM SHALL thêm vào danh sách với "Chưa có tài khoản".
- AC-6: WHEN người dùng chạm "Sao chép" ở tấm "Mời bằng mã" THE SYSTEM SHALL chép mã vào bộ nhớ tạm và báo "Đã sao chép mã"; WHEN chạm "Gửi mã" THE SYSTEM SHALL mở bảng chia sẻ của điện thoại với mã; WHEN chạm "Đổi mã khác" THE SYSTEM SHALL hiện mã mới và báo "Mã cũ không dùng được nữa" (AC-CD-45.3).
- AC-7: WHEN Chủ chuyến xác nhận "Đưa ra" hoặc "Bỏ" một người THE SYSTEM SHALL bỏ người đó khỏi danh sách và báo "Đã bỏ {tên} khỏi chuyến".
- AC-8: WHILE ô mã ở RD-13k có dưới 4 ký tự THE SYSTEM SHALL làm mờ "Gửi yêu cầu"; WHEN máy chủ nhận yêu cầu THE SYSTEM SHALL về RD-11 và báo "Đã gửi yêu cầu tới {tên người tạo chuyến}" (AC-CD-45.4); IF mã không tồn tại, đã đổi, là chuyến mình đang ở hoặc đã gửi trước đó THEN THE SYSTEM SHALL hiện dưới ô đúng câu ở §7.
- AC-9: WHEN người không phải Chủ chuyến chọn "Rời chuyến đi" ở RD-11 THE SYSTEM SHALL hỏi "Rời chuyến {tên}?" (Huỷ · Rời chuyến); WHEN xác nhận và máy chủ nhận THE SYSTEM SHALL báo "Đã rời chuyến đi." và đọc lại danh sách chuyến (AC-CD-41.3, AC-CD-45.7).
- AC-10: WHILE người dùng là Người sửa hoặc Người xem THE SYSTEM SHALL không hiện nút thêm người, khối xin vào và nút đưa ra khỏi chuyến.

## 10. Test Cases

Test mới theo TDD (`test(TASK-037)` đỏ trước `feat(TASK-037)`, trừ khi `00-authority` §B). Không sửa giá trị kỳ vọng của test cũ (hard rule #3). Test cũ `test/itinerary_flow_test.dart:234` chạm "Rời chuyến đi" rồi kéo danh sách: nay chạm mở hộp thoại. Test đó đỏ thì dừng, hỏi Sang trước khi đổi bước dựng; không sửa kỳ vọng.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `members.json`, `join_code.json` qua dto + mapper (`test/fixtures_contract_test.dart`); thêm field lạ, `role` lạ, `status` lạ | 3 thành viên đúng vai, 2 lời mời, 1 người xin vào, mã `K7M2-9QXA`; field lạ bỏ qua; enum lạ thành `unknown`, không lỗi | — |
| TC-02 | `FakeCollabRepository` theo bảng "Bản giả" §6 (từng dòng) | Đúng `Ok`/`Err(ApiFailure code)` từng dòng; trạng thái giữ trong bộ nhớ theo `tripId` (thêm ở chuyến A không thấy ở chuyến B) | — |
| TC-03 | `FakeCollabRepository` với `mockScenario` `empty`, `error`, `offline` | Chỉ có "Bạn" · `Err(ServerFailure)` · `Err(OfflineFailure)` | — |
| TC-04 | `devOverrides`, `remoteOverrides` resolve `collabRepositoryProvider` | Đều là `FakeCollabRepository` | — |
| TC-05 | Widget RD-13 tab Thành viên: đang tải · lỗi + "Thử lại" · mất mạng + "Thử lại" · rỗng (`empty`) | Đủ 4 trạng thái; "Thử lại" gọi lại `fetchMembers`; rỗng có đúng hai câu design | SP-13 |
| TC-06 | Widget: Chủ chuyến thấy khối "Tuấn muốn tham gia chuyến đi" → "Đồng ý" | Tuấn vào danh sách; snackbar "Tuấn đã vào chuyến" | SP-13 |
| TC-07 | Widget: "Từ chối" → "Hoàn tác" · "Từ chối" rồi để snackbar đóng | Khối hiện lại, không có lệnh `reject` · đúng một lệnh `reject` | — |
| TC-08 | Widget: danh sách | Dòng đầu "Bạn" / "Trưởng nhóm"; "Minh" / "Thành viên"; "Bà ngoại" / "Chưa có tài khoản"; mục "Đã mời" có "Hà" / "Chờ trả lời" và một dòng "Lời mời đã hết hạn" | — |
| TC-09 | Widget: nút nổi → menu ba mục → "Người chưa có tài khoản" → gõ "Bà ngoại" → "Thêm" · gõ "Ông nội" → "Thêm" | Snackbar "Đã có người tên này", tấm còn · "Ông nội" vào danh sách, "Chưa có tài khoản" | SP-13 |
| TC-10 | Widget: "Mời bằng tên người dùng" → gõ "@khong.co" → "Mời" · gõ "quoc.huy" → "Mời" | "Không tìm thấy người này" + "Kiểm tra lại tên người dùng, hoặc mời bằng mã." · dòng đổi thành "Đã mời", mục "Đã mời" có thêm người | SP-13 |
| TC-11 | Widget: "Mời bằng mã" → "Sao chép" · "Gửi mã" · "Đổi mã khác" | Bộ nhớ tạm có `K7M2-9QXA`, snackbar "Đã sao chép mã" · seam chia sẻ giả nhận đúng chuỗi mã · mã đổi, snackbar "Mã cũ không dùng được nữa" | — |
| TC-12 | Widget: bấm "Minh" → "Đưa ra khỏi chuyến" → "Huỷ" · lại → "Đưa ra"; bấm "Bà ngoại" → "Bỏ khỏi chuyến" → "Bỏ" | Không đổi · Minh mất khỏi danh sách, "Đã bỏ Minh khỏi chuyến" · hộp thoại "Bỏ Bà ngoại?", xong "Đã bỏ Bà ngoại khỏi chuyến" | — |
| TC-13 | Widget: `selfRole = editor` | Không có nút nổi, khối xin vào, mũi tên ở dòng người khác; dòng "Bạn" ghi "Thành viên" | — |
| TC-14 | Widget RD-11 (`FakeTripManageRepository`, chuyến `myRole = editor`) → menu → "Rời chuyến đi" → "Rời chuyến" (`selfRole = editor`) · cùng thao tác với `offline` | Hộp thoại đúng chữ RD-11; snackbar "Đã rời chuyến đi.", danh sách được đọc lại · snackbar câu mất mạng | SP-13 |
| TC-15 | Widget RD-11 → nút "+" → "Nhập mã tham gia" → RD-13k: gõ "k7m2" · gõ "k7m2-9qxa" → "Gửi yêu cầu" | Ô hiện "K7M2", nút bật · về RD-11, snackbar "Đã gửi yêu cầu tới Lan" | SP-13 |
| TC-16 | Widget RD-13k: "abc" · "ZZZZ-ZZZZ" · "OLD0-0000" · "K7M2-9QXA" lần hai · "Dán mã" với bộ nhớ tạm "nt8q 2m!" | Nút mờ · "Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé." · "Mã cũ không dùng được nữa" · "Bạn đã gửi yêu cầu, đang chờ Lan." · ô hiện "NT8Q2M" | — |
| TC-17 | Widget: cỡ chữ 130% ở màn 360dp, tab Thành viên có khối xin vào và tấm "Mời bằng mã" | Không tràn (không có lỗi overflow) | — |
| TC-18 | UI máy thật: RD-13, 13b, 13c, 13d, 13k, 13l chụp `adb exec-out screencap -p` | Khớp export `rd-13-di-cung-nhau@states.png`, trừ các chỗ ghi ở §11 | — |

**Map TEST_PLAN:** SP-13 chưa có, đề xuất thêm (§11 Q9). Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 22/12):** phiếu UI dữ liệu giả, `remoteOverrides` tạm trỏ bản giả; package gật trong phiếu (phiếu này không thêm package, dùng `share_plus` qua seam của TASK-041); viết xong commit luôn.

**Cần Sang xác nhận khi duyệt (đề xuất đã ghi vào FR):**
- **A1 — chữ hạn mã:** design ghi "Dùng được trong 7 ngày", contract §2.3 quy tắc 4 ghi app hiện "Mã còn hiệu lực tới <ngày>" từ `expiresAt`. Mã tự đổi sau 7 ngày tính từ lúc tạo, nên "trong 7 ngày" sai từ ngày thứ hai. Đề xuất dùng câu của contract; không đồng ý thì đổi chuỗi ARB, không đổi gì khác.
- **A2 — độ dài mã:** design và prototype dùng mã 6 ký tự (ô `maxlength=6`, gợi ý "Mã 6 ký tự", nút bật khi đủ 6). Contract cho 4–32 ký tự, ví dụ `K7M2-9QXA` có dấu gạch. Đề xuất theo contract: ô nhận `A–Z 0–9 -`, tối đa 32, nút bật từ 4 ký tự, gợi ý "Mã chuyến đi" (nhãn đọc màn hình trong prototype). Design page ghi rõ "6 ký tự … chưa có nguồn BRD".
- **A3 — mục "Thành viên" ở menu RD-11:** design cho RD-13 mở từ RD-11d Quản lý chuyến đi (tab chung). RD-11d chưa dựng, mục "Quản lý chuyến đi" hiện mở RD-31. Đề xuất tạm thêm mục "Thành viên" (chữ menu RD-63) vào menu ba chấm RD-11; dựng RD-11d thì bỏ.

**Contract thiếu (không tự chế; ghi ESCALATION khi nối backend):**
- **Q1 — `username` của thành viên:** design hiện "@{tên người dùng}" dưới tên, `Member` (§3.1) không có field này. Màn hiện vai trò thay vào. Cũng không có ảnh đại diện: chỉ dùng chữ cái đầu.
- **Q2 — tìm người để mời:** RD-13c có danh sách kết quả theo tên hoặc tên người dùng, nhãn "Đã tham gia", "Đã mời". `collab.md` chỉ có `POST …/invitations` theo đúng `username`. `search.md` có kết quả loại người nhưng thuộc màn RD-04. Phiếu này hiện một dòng từ chữ đã gõ. Cần chốt: dùng tìm người của `search.md`, hay thêm endpoint tìm vào `collab.md`.
- **Q3 — tab "Quản lý":** design cho tab này về RD-11d; RD-11d chưa dựng nên tab chưa có.
- **Q4 — thao tác trên lời mời và yêu cầu đã gửi:** "Nhắc lại", "Mời lại", "Thu hồi lời mời", "Xoá khỏi danh sách" (tấm lời mời) và "Thu hồi yêu cầu" (RD-13l) chưa có endpoint. `Invitation` cũng không có `username` để "Mời lại". Dòng lời mời chưa bấm được.
- **Q5 — "Chi phí đang tính cho {n} người":** cần `Trip.travelerCount` (`GET /trip/trips/{id}`) và `PATCH` của feature `trip_create`. Rule 03 không cho feature import nhau; làm khi đưa chi tiết chuyến về `lib/core/shared/`.
- **Q6 — dòng chờ ở RD-11 (RD-13l):** dòng "Chuyến của {tên}" đọc từ danh sách chuyến (`trip-manage.md` §2.1, `membership.status = pending_approval`). RD-11 đọc staging, staging chưa có chuyến chung, nên sau khi gửi yêu cầu bằng bản giả, dòng chờ chưa hiện trên máy thật. Test dùng `FakeTripManageRepository` với `trips_pending.json`.
- **Q7 — phần FR-CD-45 chưa có phiếu:** đổi vai trò RD-13n, 13o (AC-CD-45.6); Chủ chuyến duyệt lời mời do Người sửa gửi (§2.9, `awaiting_owner_approval` chưa có chữ trên design); chuyển quyền Chủ chuyến (§2.18, chưa có màn). Chain này không làm. Cần phiếu riêng sau khi design vẽ phần duyệt lời mời.
- **Q8 — link mời:** PRD AC-CD-45.3 ghi không dùng App Links (OQ-23, 15/12); contract §2.3 quy tắc 3 ghi `joinUrl` là App Links (CQ-D13, 17/12). Phiếu này chỉ gửi mã, không gửi `joinUrl`. Cần Sang chốt bên nào đúng trước khi nối backend.
- **Q9 — TEST_PLAN:** chưa có smoke path cho RD-13. Đề xuất SP-13: "RD-11 → Thành viên → thêm người chưa có tài khoản, mời bằng tên người dùng, đồng ý người xin vào; Nhập mã tham gia → gửi yêu cầu; Rời chuyến".
- **Q10 — chặn tên trùng khi bỏ người có khoản chi:** design thay nút đỏ bằng "Đang có tên trong khoản chi nên chưa bỏ được." và thêm "Tên vẫn còn trong các khoản chi." vào hộp thoại. Contract §2.12 cho bỏ cả người đã có khoản chi (tên giữ ở khoản cũ) và không có field cho biết ai có khoản chi. Phiếu này theo contract, không hiện hai câu đó.

**Rủi ro:**
- Dep `TASK-041 (blocks)` chỉ vì nút "Gửi mã". Nếu TASK-041 làm muộn, có thể tách seam chia sẻ chữ khỏi TASK-041 thành phiếu nhỏ đi trước; việc này đổi phiếu khác nên để người điều phối quyết.
- Contract còn nháp: đổi shape thì chỉ sửa dto, fixture, mapper; state và UI không đổi (master plan §6).

## 12. Files to Create/Modify

- `lib/features/trip_collab/domain/trip_members.dart` — tạo mới
- `lib/features/trip_collab/domain/collab_repository.dart` — tạo mới
- `lib/features/trip_collab/data/dto/collab_dto.dart` — tạo mới
- `lib/features/trip_collab/data/dto/collab_dto.freezed.dart` — tạo mới
- `lib/features/trip_collab/data/dto/collab_dto.g.dart` — tạo mới
- `lib/features/trip_collab/data/collab_mapper.dart` — tạo mới
- `lib/features/trip_collab/data/fake_collab_repository.dart` — tạo mới
- `lib/features/trip_collab/state/members_controller.dart` — tạo mới (kèm `collabRepositoryProvider`)
- `lib/features/trip_collab/presentation/collab_screen.dart` — tạo mới
- `lib/features/trip_collab/presentation/members_sheets.dart` — tạo mới (menu thêm người, các tấm, hộp thoại đưa ra, `confirmLeaveTrip`)
- `lib/features/trip_collab/presentation/join_trip_screen.dart` — tạo mới
- `assets/fixtures/collab/members.json` — tạo mới
- `assets/fixtures/collab/join_code.json` — tạo mới
- `pubspec.yaml` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/export/file_export_service.dart` — sửa (thêm `TextShareService`, `DeviceTextShareService`, `textShareServiceProvider`)
- `lib/features/trips/presentation/trips_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/fixtures_contract_test.dart` — sửa
- `test/features/trip_collab/fake_collab_repository_test.dart` — tạo mới (TC-02 → TC-04)
- `test/features/trip_collab/collab_members_test.dart` — tạo mới (TC-05 → TC-13, TC-17)
- `test/features/trip_collab/collab_entry_test.dart` — tạo mới (TC-14 → TC-16)

Tổng 24 file, đúng trần. Hai file sinh của dto ra từ `dart run build_runner build`; hai file `gen/` ra từ `flutter gen-l10n`. Khoá ARB bỏ: `tripsLeavePlaceholder`, `tripsJoinByCodeSubtitle`. Khoá ARB mới tiền tố `collab…`, `join…` cho mọi chữ ở §3, §4, §7.
