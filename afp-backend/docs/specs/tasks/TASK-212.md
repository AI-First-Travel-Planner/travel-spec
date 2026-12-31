# TASK-212: Đi cùng nhau: thành viên, lời mời, mã tham gia
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~5h · **Session**: 1 phiên, chung với TASK-213
**Chain**: CH-212-collab (1/3)
**Dependencies**: TASK-068 (hộp thông báo), TASK-047 (chặn)
**Parallel**: no — cùng file `TripService`, `ErrorCode`, `ApiPaths` với TASK-213, 214

> Viết 31/12/2026. Bình chọn làm trước 31/12/2026. Hiệu lực khi PR CR-027 được duyệt.

## 1. Mục đích & Phạm vi
Ví dụ: Lan tạo chuyến Đà Nẵng, mời Minh bằng tên người dùng; Minh nhận lời ở Thông báo và vào chuyến. Tuấn nhập mã Lan gửi, Lan đồng ý thì Tuấn vào.

**In-scope:** `collab-api.md` v0.1 §2; ba loại thông báo `trip.*`; xoá tài khoản.

**Out-of-scope:** quyền trên lịch trình (TASK-213); nhóm chat (TASK-214); bình chọn, nhật ký thay đổi, chia tiền; phía App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-27 · FR-ATP-80, BRULE-ATP-83 | GĐ3, làm sớm theo CR-027 |
| RD PRD | FR-CD-45 · R-07.1 → R-07.4, R-07.7 · AC-TK-08.1 | |
| PRD hệ | FR-BE-68 | AC-BE-68.1 → 68.7 |
| Contract | `collab-api.md` v0.1, `notification-api.md` v0.3 | CASC-E-061 |
| Design (consumer) | RD-13, RD-05 | |

## 3. Yêu cầu chức năng
- **FR-T212-1 — Chủ chuyến giữ ở `trip.account_id`.** Bảng `trip_member` chỉ có thành viên khác và người chỉ có tên (Q-DB-05).
- **FR-T212-2 — Module `collab`** giữ lời mời, mã, yêu cầu. Module `trip` giữ thành viên và là nơi duy nhất trả lời "người này có vai trò gì".
- **FR-T212-3 — Khoá theo chuyến.** Mọi lần thêm người khoá dòng chuyến rồi mới đếm, nên không vượt 10 người khi nhiều người vào cùng lúc.
- **FR-T212-4 — Vào chuyến một lần.** Nhận lời, được duyệt, được mời cùng lúc ⇒ một dòng thành viên; yêu cầu còn lại của người đó với chuyến bị xoá cùng giao dịch; lời mời đã nhận giữ trạng thái `accepted` để nhận lại vẫn trả `200`, và bị xoá khi họ rời chuyến.
- **FR-T212-5 — Mã.** Sinh bằng bộ sinh ngẫu nhiên an toàn; duy nhất toàn hệ. Mỗi người tối đa 10 lần nhập trong 10 phút, đếm cả lần đúng.
- **FR-T212-5b — Link mời.** `GET /j/{code}` dùng khung trang của link chia sẻ (TASK-207), không tra mã, không log mã.
- **FR-T212-5c — Vai trò mặc định** khi được mời, được duyệt là Người xem.
- **FR-T212-6 — Thông báo** ghi sau khi giao dịch chính xong, hỏng thì giữ việc gốc như các loại đang có.
- **FR-T212-7 — Xoá tài khoản.** Trước khi xoá: mỗi chuyến của người đó có Người sửa ⇒ chuyển cho Người sửa vào sớm nhất.
- **FR-T212-8 — Log** chỉ id. Không log tên, mã, tên người dùng.

## 5. Giao diện tích hợp & Dữ liệu
Theo contract. Không gọi dịch vụ ngoài.

## 5b. Data model & Migration
`V57__trip_member.sql`:
- `trip_member`: `id`, `trip_id` (cascade), `account_id` (cascade, trống với người chỉ có tên), `name`, `role`, `joined_at`. Duy nhất `(trip_id, account_id)` và `(trip_id, lower(name))`.
- `trip_invitation`: `id`, `trip_id`, `invitee_id`, `inviter_id` (đều cascade), `role`, `status` (`pending` · `declined` · `accepted`), `created_at`, `expires_at`. Duy nhất `(trip_id, invitee_id)`.
- `trip_join_code`: `trip_id` khoá chính, `code` duy nhất, `expires_at`.
- `trip_join_request`: `id`, `trip_id`, `applicant_id`, `created_at`. Duy nhất `(trip_id, applicant_id)`.
- `trip_join_attempt`: `account_id`, `at`.
- `notification`: thêm ba loại, ba đích vào ràng buộc. Chống lặp 24 giờ đọc từ chính bảng này.
- `assistant_conversation`: chỉ mục cuộc được giữ đổi từ `trip_id` sang `(trip_id, account_id)`, để mỗi thành viên có cuộc La Cà riêng về chuyến.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Hai người cùng vào chỗ cuối | Một người vào, người kia `409 TRIP_MEMBER_LIMIT_REACHED` |
| Mời lại người đang được mời | `200`, gia hạn; thông báo tối đa một lần trong 24 giờ |
| Trưởng nhóm thu hồi đúng lúc người kia bấm nhận | Ai giữ khoá trước thì thắng; bên sau `404` |
| Nhận lời hai lần | `200` cả hai |
| Chuyển quyền khi đang tạo phương án | `409 PLANNER_JOB_ALREADY_RUNNING` |
| Trưởng nhóm xoá tài khoản, chỉ còn Người xem | Chuyến bị xoá |

## 7. Xử lý lỗi
Theo contract §4.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người được mời nhận lời THE SYSTEM SHALL thêm họ vào chuyến đúng vai trò, một lần.
- [ ] WHILE chưa nhận lời THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND` ở mọi đường của chuyến.
- [ ] IF chuyến đủ 10 người THEN THE SYSTEM SHALL từ chối thêm người, kể cả khi nhiều người vào cùng lúc.
- [ ] WHEN Trưởng nhóm đổi mã THE SYSTEM SHALL làm mã cũ hết tác dụng ngay.
- [ ] WHEN một người nhập mã quá 10 lần trong 10 phút THE SYSTEM SHALL trả `429` kèm `Retry-After`.
- [ ] WHEN Trưởng nhóm xoá tài khoản và chuyến có Người sửa THE SYSTEM SHALL giữ chuyến cho người đó.
- [ ] IF hai người chặn nhau THEN THE SYSTEM SHALL trả như không có người đó, không có mã đó.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CollabIT` | Mời bằng `accountId`, `username`; mời lại; không có; đã chặn; chính mình; đã ở trong chuyến | Đúng mã và trạng thái |
| TC-02 | Integration | Nhận, từ chối, lặp lại, hết hạn, đã thu hồi, không phải của mình | Đúng mã; một dòng thành viên |
| TC-03 | Integration | Mã: tạo, giữ, đổi, hết hạn, sai, chữ thường; quá 10 lần | Đúng mã; `429` |
| TC-04 | Integration | Xin vào, thu hồi, duyệt, từ chối; vừa được mời vừa xin | Vào một lần, không còn lời mời hay yêu cầu |
| TC-05 | Integration | Người chỉ có tên: thêm, trùng tên, bỏ | Đúng mã |
| TC-06 | Integration | Đổi vai trò, đưa ra, rời, chuyển quyền; từng việc với `editor`, `viewer`, người ngoài | `403` hoặc `404` đúng bảng quyền |
| TC-07 | Integration | Nhiều người nhận lời song song khi còn một chỗ | Đúng một người vào |
| TC-08 | Integration | Xoá tài khoản Trưởng nhóm: có Người sửa, chỉ có Người xem | Chuyển; xoá |
| TC-10 | Web `JoinLinkPageControllerTest` | Trang link mời: mở không đăng nhập, mã đúng dạng, sai dạng, không log mã | Đúng §3.8 |
| TC-09 | Integration | Thông báo: ba loại, chữ, đích, `available`, không lặp trong 24 giờ | Đúng contract |

Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-16

## 11. Giả định & Câu hỏi mở
CQ-CL-01 → 04 ở `collab-api.md` §7. Làm theo cột "Tạm".

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V57__trip_member.sql` — tạo mới
- `src/main/java/com/aitravelplanner/collab/{api,application,domain,persistence}/…` — tạo mới
- `src/main/java/com/aitravelplanner/trip/{application,domain,persistence}/…` — thêm phần thành viên
- `src/main/java/com/aitravelplanner/notification/{application,domain,persistence}/…` — ba loại mới
- `src/main/java/com/aitravelplanner/community/application/…` — tra người theo tên người dùng
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths,ErrorCode}.java` — sửa
- `src/test/java/com/aitravelplanner/collab/CollabIT.java` — tạo mới
- `docs/db/MIGRATIONS.md`, `.claude/rules/03-structure.md` — sửa
