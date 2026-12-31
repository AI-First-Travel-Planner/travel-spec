---
version: v0.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# collab-api.md

> Contract cho **đi cùng nhau**: thành viên của chuyến, lời mời, mã tham gia, yêu cầu vào, vai trò, rời chuyến, chuyển quyền Trưởng nhóm.
> Phiếu: [CR-027](../cr/CR-027-di-cung-nhau-nhom-chat.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. `ProfileSummary`, chặn: [`community-api.md`](./community-api.md) §3.2, §1. Nhóm chat của chuyến: [`chat-api.md`](./chat-api.md) v0.3. Mã lỗi dùng chung: [`account-api.md`](./account-api.md) §4.1.
> Nguồn: BRD FR-ATP-80, 81, BRULE-ATP-80, 83; RD PRD FR-CD-45, R-07.1 → R-07.4, R-07.7; màn RD-13. Chuyển từ nháp `travel-connect/docs/rd-spec/api-contracts/collab.md` v0.1-draft; chỗ khác nháp ghi ở §1.4.
> Hiệu lực sau khi PR spec được duyệt và merge. **Không gọi AI.**

## 1. Phạm vi

### 1.1 Có trong v0.1

| Việc | Endpoint | Màn |
|---|---|---|
| Xem thành viên, lời mời, người xin vào | §2.1 | RD-13 |
| Mời bằng tên người dùng, thu hồi lời mời | §2.2, §2.3 | RD-13c |
| Mã tham gia, link mời, đổi mã | §2.4, §3.8 | RD-13d |
| Thêm người chưa có tài khoản | §2.5 | RD-13b |
| Đổi vai trò, đưa ra khỏi chuyến, rời chuyến, chuyển quyền | §2.6 → §2.9 | RD-13 |
| Lời mời của tôi, nhận, từ chối | §2.10, §2.11 | RD-05 |
| Xin vào bằng mã, thu hồi, duyệt | §2.12 → §2.14 | RD-13k, 13l |

### 1.2 Quyền theo vai trò

| Việc | `owner` Trưởng nhóm | `editor` Người sửa | `viewer` Người xem |
|---|---|---|---|
| Xem chuyến, lịch trình, bản đồ, thành viên; hỏi La Cà về chuyến; vào nhóm chat | ✔ | ✔ | ✔ |
| Sửa lịch trình: thêm, đổi giờ, xoá, ghim, ghi chú, ngân sách của hoạt động, nơi dự phòng, tối ưu | ✔ | ✔ | `403 TRIP_NOT_EDITOR` |
| Sửa thông tin chuyến, tạo và chọn phương án, chia sẻ, xoá chuyến | ✔ | `403 TRIP_NOT_OWNER` | `403 TRIP_NOT_OWNER` |
| Mời, mã tham gia, duyệt, thêm người chỉ có tên, đổi vai trò, đưa ra khỏi chuyến, chuyển quyền | ✔ | `403 TRIP_NOT_OWNER` | `403 TRIP_NOT_OWNER` |
| Rời chuyến | `409 TRIP_OWNER_CANNOT_LEAVE` | ✔ | ✔ |

- Không phải thành viên, hoặc chưa nhận lời mời ⇒ mọi đường của chuyến trả `404 TRIP_NOT_FOUND` như trước (BRULE-ATP-83).
- Vai trò mới có hiệu lực từ lời gọi kế tiếp.
- **Hai người cùng sửa:** dùng `version` của lịch trình đang có. Người lưu sau nhận `409 ITINERARY_VERSION_CONFLICT`, không ghi đè (BRULE-ATP-80, AC-CD-47.2).

### 1.3 Quy tắc chung

- Tối đa **10 thành viên**, tính cả Trưởng nhóm và người chỉ có tên (CQ-D05). Lời mời và yêu cầu đang chờ không giữ chỗ; kiểm lại lúc nhận và lúc duyệt.
- Lời mời và mã tham gia hết hạn sau **7 ngày** (CQ-D06). Yêu cầu vào không hết hạn.
- **Chặn:** hai người chặn nhau thì không mời được nhau, không xin vào được chuyến của nhau. Chặn sau khi đã cùng chuyến không đưa ai ra khỏi chuyến.
- Rời hoặc bị đưa ra ⇒ mất quyền xem ngay, ra khỏi nhóm chat, và kết quả đã lưu theo `Idempotency-Key` của người đó với chuyến này bị xoá.
- **Xoá tài khoản Trưởng nhóm:** chuyến có Người sửa thì chuyển cho Người sửa vào sớm nhất; không có thì chuyến bị xoá, cả nhóm mất chuyến (AC-TK-08.1). Bài chia sẻ của chuyến do Trưởng nhóm cũ tạo bị xoá theo tài khoản.
- `travelerCount` của chuyến không tự đổi theo số thành viên. App gọi `PATCH /trips/{tripId}` khi Trưởng nhóm bấm "Tính cho {m} người".

### 1.4 Khác nháp RD

| Nháp RD | v0.1 | Lý do |
|---|---|---|
| Người sửa cũng mời được, chờ Chủ chuyến duyệt | Chỉ Trưởng nhóm mời và lấy mã | Theo RD-13: nút thêm người chỉ có ở Trưởng nhóm. Thêm sau không phá bản cũ |
| Mã `K7M2-9QXA`, kèm `joinUrl` | Mã 6 ký tự, kèm `joinUrl` mang chính mã đó | Độ dài theo RD-13b, 13k |
| Mặc định Người sửa | Mặc định Người xem | Bình chốt 31/12: vào chuyến thì xem trước, Trưởng nhóm quyết ai được sửa |
| Mời bằng `username` | `accountId` hoặc `username` | Kết quả tìm người đã có `accountId`; người chưa đặt tên người dùng vẫn mời được |
| Lời mời trả `displayName` | Trả `ProfileSummary` | Đủ ảnh, tên người dùng để vẽ |
| Không có thu hồi lời mời, thu hồi yêu cầu | Có | RD-13 có hai nút này |
| Bình chọn, nhật ký thay đổi | Chưa có | Phiếu sau, thêm vào contract này |

## 2. Endpoint

Tiền tố `/api/app/v1/trip`, đều cần Bearer. `POST` có ghi *khoá* cần `Idempotency-Key`. Mọi đường có `{tripId}` có thể trả `404 TRIP_NOT_FOUND`; đường chỉ dành cho Trưởng nhóm có thể trả `403 TRIP_NOT_OWNER`.

### 2.1 `GET /trips/{tripId}/members` — thành viên

- **Ai gọi được:** mọi thành viên.
- **Response `200`:** `TripMembers` (§3.1). `members`: Trưởng nhóm đứng đầu, còn lại theo lúc vào. `invitations`, `joinRequests` chỉ có dữ liệu khi người gọi là Trưởng nhóm; người khác nhận `[]`.

### 2.2 `POST /trips/{tripId}/invitations` — mời · *khoá* · Trưởng nhóm

- **Request:** `{ "accountId": "…" }` hoặc `{ "username": "ha.tran" }`, đúng một trong hai; `role` `viewer` (mặc định) hoặc `editor`.
- **Response `201`:** `Invitation`. Đang có lời mời `pending` cho người đó ⇒ `200`, cùng lời mời, gia hạn 7 ngày, cập nhật `role`. Lời mời đã từ chối hoặc hết hạn ⇒ thay bằng lời mời mới, `201`.
- Người được mời đã gửi yêu cầu vào chuyến ⇒ vẫn tạo lời mời; vào chuyến bằng đường nào trước thì đường kia kết thúc.
- Thông báo `trip.invitation.received` tới người được mời, tối đa một lần trong 24 giờ cho mỗi chuyến.
- **Lỗi:** `404 TRIP_INVITEE_NOT_FOUND` (không có, đã chặn nhau) · `409 TRIP_MEMBER_ALREADY_EXISTS` (gồm cả chính mình) · `409 TRIP_MEMBER_LIMIT_REACHED` · `422 COMMON_VALIDATION_FAILED`.

### 2.3 `DELETE /trips/{tripId}/invitations/{invitationId}` — thu hồi lời mời · Trưởng nhóm

- **Response `200`:** `{ "id": "…" }`. Dùng cho cả "Thu hồi lời mời" và "Xoá khỏi danh sách". Không còn ⇒ `404 TRIP_INVITATION_NOT_FOUND`.

### 2.4 `POST /trips/{tripId}/join-code` — lấy mã · Trưởng nhóm

- **Request:** `{ "renew": false }`. `false` (mặc định): trả mã đang dùng, chưa có hoặc hết hạn thì tạo mã. `true`: tạo mã khác, mã cũ hết tác dụng. Không cần `Idempotency-Key`.
- **Response `200`:** `{ "code": "K7M29Q", "joinUrl": "https://…/j/K7M29Q", "expiresAt": "…" }`. App gửi `joinUrl` qua Zalo, tin nhắn; đổi mã thì link cũ cũng hết tác dụng.
- Mỗi chuyến một mã. Mã gồm 6 ký tự trong `23456789ABCDEFGHJKMNPQRSTUVWXYZ`.

### 2.5 `POST /trips/{tripId}/members` — thêm người chưa có tài khoản · *khoá* · Trưởng nhóm

- **Request:** `{ "name": "Bà ngoại" }`, 1–30 ký tự sau khi cắt khoảng trắng.
- **Response `201`:** `Member` với `role = named_only`.
- **Lỗi:** `409 TRIP_MEMBER_NAME_DUPLICATE` (trùng một người chỉ có tên khác, không phân biệt hoa thường) · `409 TRIP_MEMBER_LIMIT_REACHED` · `422 COMMON_VALIDATION_FAILED`.

### 2.6 `PATCH /trips/{tripId}/members/{memberId}` — đổi vai trò · Trưởng nhóm

- **Request:** `{ "role": "editor" | "viewer" }`. **Response `200`:** `Member`. Gọi lặp ⇒ như nhau.
- **Lỗi:** `404 TRIP_MEMBER_NOT_FOUND` · `409 TRIP_MEMBER_ROLE_FIXED` (Trưởng nhóm, người chỉ có tên) · `422 COMMON_VALIDATION_FAILED`.

### 2.7 `DELETE /trips/{tripId}/members/{memberId}` — đưa ra khỏi chuyến · Trưởng nhóm

- **Response `200`:** `{ "id": "…" }`. Gồm cả người chỉ có tên.
- **Lỗi:** `404 TRIP_MEMBER_NOT_FOUND` · `409 TRIP_MEMBER_ROLE_FIXED` (chính Trưởng nhóm).

### 2.8 `POST /trips/{tripId}/leave` — rời chuyến

- **Response `200`:** `{ "tripId": "…" }`. Gọi lại ⇒ `404 TRIP_NOT_FOUND`, App coi là đã rời.
- **Lỗi:** `409 TRIP_OWNER_CANNOT_LEAVE`: Trưởng nhóm chuyển quyền (§2.9) trước, hoặc xoá chuyến.

### 2.9 `POST /trips/{tripId}/ownership-transfer` — chuyển quyền Trưởng nhóm

- **Request:** `{ "memberId": "…" }`: Người sửa hoặc Người xem. **Response `200`:** `TripMembers` như người gọi thấy sau khi chuyển.
- Người cũ thành Người sửa. Phương án đang chờ chọn, lời mời, yêu cầu, mã giữ nguyên. Bài chia sẻ của chuyến về mức `private`, link cũ hết tác dụng; Trưởng nhóm mới tự chia sẻ lại nếu muốn. `Trip.version` tăng 1.
- **Lỗi:** `404 TRIP_MEMBER_NOT_FOUND` · `409 TRIP_MEMBER_ROLE_FIXED` (chính mình, người chỉ có tên) · `409 PLANNER_JOB_ALREADY_RUNNING` (đang tạo phương án).
- Gọi lại sau khi đã chuyển ⇒ `403 TRIP_NOT_OWNER`.

### 2.10 `GET /invitations` — lời mời của tôi

- **Query:** `limit` 1–50 (mặc định 20), `offset`.
- **Response `200`:** danh sách `MyInvitation` (§3.4) còn hạn, chưa trả lời, mới nhất trước, kèm `pagination`. Bỏ lời mời của người đã chặn nhau.

### 2.11 `POST /invitations/{invitationId}/accept`, `/decline` — nhận, từ chối

- **Response `200`:** `accept` ⇒ `{ "tripId": "…", "role": "viewer" }`. `decline` ⇒ `{ "id": "…" }`. Gọi lại cùng việc ⇒ `200` như cũ.
- **Lỗi:** `404 TRIP_INVITATION_NOT_FOUND` (không có, không phải của mình, đã thu hồi, đã trả lời theo hướng kia, người mời đã chặn nhau) · `410 TRIP_INVITATION_EXPIRED` · `409 TRIP_MEMBER_LIMIT_REACHED`.

### 2.12 `POST /join-requests` — xin vào bằng mã · *khoá*

- **Request:** `{ "code": "k7m29q" }`, không phân biệt hoa thường, bỏ khoảng trắng.
- **Response `201`:** `MyJoinRequest` (§3.5). Đang chờ rồi ⇒ `200`, cùng yêu cầu.
- Thông báo `trip.join_request.received` tới Trưởng nhóm, tối đa một lần trong 24 giờ cho mỗi người xin và chuyến.
- **Lỗi:** `404 TRIP_JOIN_CODE_INVALID` (không có, đã đổi, hết hạn, đã chặn nhau với Trưởng nhóm) · `409 TRIP_MEMBER_ALREADY_EXISTS` · `409 TRIP_MEMBER_LIMIT_REACHED` · `429 COMMON_RATE_LIMITED` (quá 10 lần nhập trong 10 phút, có `Retry-After`; không giữ làm kết quả của khoá).

### 2.13 `GET /join-requests`, `DELETE /join-requests/{requestId}` — yêu cầu của tôi

- `GET` ⇒ `200`: `MyJoinRequest[]` đang chờ, mới nhất trước, `limit`, `offset`, `pagination`.
- `DELETE` ⇒ `200` `{ "id": "…" }`: thu hồi. Không có, đã duyệt ⇒ `404 TRIP_JOIN_REQUEST_NOT_FOUND`.

### 2.14 `POST /trips/{tripId}/join-requests/{requestId}/approve`, `/reject` — duyệt · Trưởng nhóm

- **Request `approve`:** không cần thân, hoặc `{ "role": "editor" }`. Vắng `role` ⇒ `viewer`; đổi sau ở §2.6.
- **Response `200`:** `approve` ⇒ `Member`. `reject` ⇒ `{ "id": "…" }`. Người bị từ chối không nhận thông báo.
- `reject` xoá yêu cầu. App chờ hết thời gian "Hoàn tác" rồi mới gọi.
- **Lỗi:** `404 TRIP_JOIN_REQUEST_NOT_FOUND` · `409 TRIP_MEMBER_LIMIT_REACHED`.
- `approve` gửi `trip.join_request.approved` tới người xin.

## 3. Mô hình dữ liệu

Mọi khoá luôn có mặt, kể cả khi `null`.

### 3.1 `TripMembers`

| Field | Kiểu | Mô tả |
|---|---|---|
| `myRole` | `MemberRole` | Vai trò của người gọi |
| `members` | `Member[]` | |
| `invitations` | `Invitation[]` | `pending`, `declined`, `expired`; mới nhất trước |
| `joinRequests` | `JoinRequest[]` | Đang chờ; cũ nhất trước |
| `memberLimit` | integer | 10 |

### 3.2 `Member`

| Field | Kiểu | Mô tả |
|---|---|---|
| `id` | UUID | Dùng cho §2.6, §2.7, §2.9. Của Trưởng nhóm bằng `accountId`; đổi khi chuyển quyền |
| `role` | `MemberRole` | |
| `name` | string | Tên hiển thị; chưa đặt ⇒ "Một người dùng"; người chỉ có tên ⇒ tên đã nhập |
| `profile` | `ProfileSummary` \| null | `null` với người chỉ có tên |
| `isMe` | boolean | |
| `joinedAt` | ISO UTC | Trưởng nhóm: luôn là lúc tạo chuyến |

### 3.3 `Invitation`, `JoinRequest`

- `Invitation`: `{ id, invitee: ProfileSummary, role, status, createdAt, expiresAt }`; `status` ∈ `pending` · `declined` · `expired`. Nhận lời thì lời mời không còn trong danh sách.
- `JoinRequest`: `{ id, applicant: ProfileSummary, createdAt }`.

### 3.4 `MyInvitation`

`{ id, tripTitle, startDate, endDate, inviter: ProfileSummary, role, createdAt, expiresAt }`. `tripTitle`: tên các điểm đến nối bằng " · ". Chưa nhận lời thì không có gì khác về chuyến, kể cả `tripId`.

### 3.5 `MyJoinRequest`

`{ id, ownerName, createdAt }`. Chưa được đồng ý thì chỉ biết tên Trưởng nhóm (AC-CD-45.4).

### 3.6 Enum

| Enum | Giá trị |
|---|---|
| `MemberRole` | `owner` · `editor` · `viewer` · `named_only` |

### 3.7 Lưu trữ

| Dữ liệu | Giữ | Khi xoá tài khoản |
|---|---|---|
| Thành viên | Tới khi rời, bị đưa ra, hoặc xoá chuyến | Xoá |
| Lời mời | Tới khi nhận, thu hồi; đã từ chối hoặc hết hạn thì dọn sau 30 ngày | Xoá |
| Yêu cầu vào | Tới khi duyệt, từ chối, thu hồi | Xoá |
| Mã tham gia | 7 ngày hoặc tới khi đổi mã | Theo chuyến |
| Lần nhập mã | 10 phút | Xoá |

Tên người, mã tham gia không ghi log.

### 3.8 Link mời

- `joinUrl` mở `GET /j/{code}` trên máy chủ: trang web công khai, không cần đăng nhập, cùng khung với link chia sẻ (`community-api.md` §3.12). Trang có câu mời, mã, nút "Mở app", nút "Tải ứng dụng" khi máy chủ có địa chỉ tải. Không tra mã và không có thông tin chuyến, nên mã sai hay hết hạn ra cùng một trang.
- "Mở app" gọi `intent://j/{code}#Intent;scheme=travelconnect;package={ANDROID_PACKAGE};…;end`. Mã sai dạng ⇒ `intent://j#Intent;…`, chỉ mở app.
- App nhận `travelconnect://j/{code}`: chưa đăng nhập thì đăng nhập trước, rồi mở màn nhập mã đã điền sẵn và gọi §2.12. **Vào bằng link vẫn chờ Trưởng nhóm đồng ý.**

## 4. Mã lỗi

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `TRIP_NOT_OWNER` | 403 | Chỉ trưởng nhóm làm được việc này. | Only the trip owner can do this. |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được chuyến này, chưa sửa được. | You can view this trip but not edit it. |
| `TRIP_INVITEE_NOT_FOUND` | 404 | Không tìm thấy người này. Kiểm tra lại tên người dùng, hoặc mời bằng mã. | We couldn't find this person. |
| `TRIP_INVITATION_NOT_FOUND` | 404 | Lời mời này không còn. | This invitation is no longer available. |
| `TRIP_INVITATION_EXPIRED` | 410 | Lời mời đã hết hạn. | This invitation has expired. |
| `TRIP_JOIN_CODE_INVALID` | 404 | Không có chuyến nào dùng mã này. Kiểm tra lại giúp nhé. | No trip uses this code. |
| `TRIP_JOIN_REQUEST_NOT_FOUND` | 404 | Yêu cầu này không còn. | This request is no longer available. |
| `TRIP_MEMBER_ALREADY_EXISTS` | 409 | Người này đã ở trong chuyến. | This person is already in the trip. |
| `TRIP_MEMBER_LIMIT_REACHED` | 409 | Chuyến này đã đủ người. | This trip is full. |
| `TRIP_MEMBER_NAME_DUPLICATE` | 409 | Đã có người tên này. | Someone with this name is already added. |
| `TRIP_MEMBER_NOT_FOUND` | 404 | Không tìm thấy thành viên này. | Member not found. |
| `TRIP_MEMBER_ROLE_FIXED` | 409 | Không đổi được vai trò của người này. | This person's role can't be changed. |
| `TRIP_OWNER_CANNOT_LEAVE` | 409 | Bạn cần chuyển quyền trưởng nhóm trước khi rời, hoặc xoá chuyến. | Transfer ownership before leaving, or delete the trip. |

## 5. Mock

Không có dữ liệu mẫu riêng: `mock:user-a` tạo chuyến, mời `mock:user-b`, `mock:user-b` nhận.

| Đầu vào | Kết quả |
|---|---|
| `user-a` mời `user-b`; `user-b` mở chuyến khi chưa nhận | `404 TRIP_NOT_FOUND` |
| `user-b` nhận rồi mở chi tiết chuyến | `200`, `myRole = viewer` |
| `user-b` gọi `DELETE /trips/{tripId}` | `403 TRIP_NOT_OWNER` |
| `user-b` sửa lịch | `403 TRIP_NOT_EDITOR` |
| `user-a` đổi `user-b` thành `editor`; `user-b` sửa lịch | `200` |
| `user-a` gọi `/leave` | `409 TRIP_OWNER_CANNOT_LEAVE` |

## 6. Changelog

| Version | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 31/12/2026 | Tạo: 17 endpoint về thành viên, lời mời, mã, yêu cầu vào, vai trò, chuyển quyền. Nguồn: CR-027, TASK-212, TASK-213 | CASC-E-061 |

## 7. Câu hỏi mở

| Mã | Câu hỏi | Tạm |
|---|---|---|
| CQ-CL-01 | RD-13 chỉ vẽ "Trưởng nhóm" và "Thành viên"; RD PRD có Người sửa, Người xem. Giữ Người xem không | Có, và là mặc định (Bình chốt 31/12). App cần chỗ cho Trưởng nhóm cấp quyền sửa (§2.6), nếu không thì không ai ngoài Trưởng nhóm sửa được lịch |
| CQ-CL-02 | BRULE-ATP-80 ghi mọi thành viên sửa được lịch | Đổi: chỉ người được Trưởng nhóm cấp quyền sửa. BRD đã sửa 31/12/2026 |
| CQ-CL-03 | Người sửa có được mời người khác không | Không (theo RD-13) |
| CQ-CL-04 | Chuyển quyền thì bài chia sẻ cũ về riêng tư | Có, vì bài đứng tên Trưởng nhóm cũ |
