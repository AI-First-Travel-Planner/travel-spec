# TASK-176: RD-74: số chuyến sẽ xoá ở màn Xoá tài khoản

**Complexity**: XS (quy trình cỡ L theo rule 11: chạm xoá tài khoản) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~2h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-019 (blocks, đã vào `main`) — `TripManageRepository.fetchTrips`, `GET /trip/trips` · `trip-api.md` v0.5 §2.3 (contract, registry `impl`, backend đã chạy)
**Parallel**: no — đụng `test/privacy_delete_test.dart` với TASK-101, TASK-102, TASK-103, TASK-160 (`task-collision.sh` 30/12). Cả bốn phiếu đã vào `main`, nên hiện không phải chờ phiếu nào
**Trạng thái**: Từ 31/12/2026 cách đếm ở FR-T176-1, §5, TC-T176-1 (`limit=1`, `pagination.total`) thay bằng TASK-230 FR-T230-6: đọc hết các trang, chỉ đếm chuyến mình làm Trưởng nhóm. Sang duyệt phiếu 30/12/2026. `/task-review`: PASS (tự chấm lúc viết phiếu).

## 1. Mục đích & Phạm vi

Màn Xoá tài khoản có dòng nói sẽ xoá bao nhiêu chuyến đi. Dòng đó đang đếm danh sách giữ trong bộ nhớ của app, mà bản thật không ghi gì vào danh sách này, nên ai cũng chỉ thấy câu dự phòng "Mọi chuyến đi". Phiếu này lấy số chuyến từ máy chủ, để người dùng biết mình sắp mất bao nhiêu chuyến trước khi bấm xoá.

**Trong phạm vi**
1. Dòng chuyến đi ở mục "Dữ liệu bị xoá ngay" ghi "{n} chuyến đi" theo số của máy chủ.
2. Chưa có số thì giữ câu "Mọi chuyến đi". Việc xoá tài khoản không phụ thuộc vào số này.

**Ngoài phạm vi**
- Hai bước xác nhận, lời gọi xoá, xử lý lỗi khi xoá: giữ nguyên (BUG-008, TASK-015).
- Mục "Chuyển cho người đi cùng" và câu "Người đi cùng cũng mất chuyến đó" (phần còn lại của AC-TK-08.1): Backend chưa có chuyến đi nhóm, §11 A3.
- Xoá tài khoản trên web (WB-03).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-TK-08; AC-TK-08.1, phần "chuyến của người khác không đếm vào số bị xoá" |
| NFR | NFR-02, NFR-05, NFR-10 |
| Feature List v1.6 | F-08 (Must) |
| USERFLOW v1.2 | UF-13, R-13.4 |
| Design | `specs/afp-design/app/pages/rd-74-xoa-tai-khoan.md` (khung RD-74; sửa trong cùng PR với phiếu này) · export `specs/afp-design/app/exports/screens/rd-74-xoa-tai-khoan.png` |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/trip-api.md` v0.5 §2.3 · `registry.md` |
| Backend thật | `travel-backend` `cc1c870`: `TripService.list` đếm `countByAccountId`; `AccountDeletionService.delete` xoá tài khoản, chuyến đi mất theo khoá ngoại |
| ADR | ADR-E01 (Flutter), ADR-E07 (provider) |
| Consumer | Người dùng cuối (EU) |
| Chain | Không có |
| Phiếu trước | TASK-172 §11 A6 để việc này ra phiếu riêng · dashboard J41 |

## 3. Yêu cầu chức năng

- **FR-T176-1 — Số chuyến.** Mở màn thì app hỏi máy chủ tổng số chuyến của tài khoản. Có số từ 1 trở lên thì dòng chuyến đi ghi "{n} chuyến đi". Câu phụ "Cả lịch trình và phương án chờ chọn" giữ nguyên.
- **FR-T176-2 — Chưa có số.** Đang đọc, đọc lỗi, mất mạng, hoặc tài khoản chưa có chuyến nào thì dòng ghi "Mọi chuyến đi". Không có vòng xoay, câu lỗi hay nút thử lại riêng cho số này. Không ghi "0 chuyến đi".
- **FR-T176-3 — Không cản việc xoá.** Nút "Xoá tài khoản" bấm được ngay khi mở màn, dù số chuyến chưa về. Đọc số chuyến lỗi không chặn, không làm chậm và không đóng phiên.

## 4. Giao diện & Trạng thái

Page spec: `specs/afp-design/app/pages/rd-74-xoa-tai-khoan.md`. Không có chuỗi mới, không có component mới; dùng `L10n.deleteTripCount` và `L10n.deleteTripsRow` đang có.

| Trạng thái đọc số chuyến | Dòng chuyến đi | Phần còn lại của màn |
|---|---|---|
| Đang tải | "Mọi chuyến đi" | Đủ nội dung, hai nút bấm được |
| Có chuyến | "{n} chuyến đi" | Không đổi |
| Rỗng (0 chuyến) | "Mọi chuyến đi" | Không đổi |
| Lỗi máy chủ | "Mọi chuyến đi" | Không đổi, không có câu lỗi |
| Mất mạng | "Mọi chuyến đi" | Không đổi, không có câu mất mạng |

Số về thì chữ đổi tại chỗ, bố cục không nhảy. Câu lỗi và câu mất mạng đang có trên màn chỉ dành cho lời gọi xoá, giữ như cũ.

## 5. Giao diện tích hợp & Dữ liệu

### `GET /api/app/v1/trip/trips` (`trip-api.md` §2.3) — dùng lại client đang có

- Request: `limit` integer, optional, 1–50, app gửi `1` · `offset` integer, optional, ≥ 0, app gửi `0`. Không có body.
- Response `200`: `{ success, data: TripSummary[], pagination: { limit, offset, total } }`. Contract ghi "Chỉ chuyến đi của người gọi".

| Field dùng tới | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `pagination.total` | integer ≥ 0 | — | "{n} chuyến đi" |

Chỉ cần tổng nên gọi một lần với `limit=1`, không đọc hết các trang. Không dùng field nào của `data[]`.

`DELETE /api/app/v1/account/me` (`account-api.md` §2.9) đã nối, phiếu này không đổi.

## 5b. Data model & Migration

n/a: không lưu gì trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Số hiện ra là `pagination.total`, không phải số dòng của trang vừa đọc.
2. Không đọc `AppState.trips` ở màn này nữa. Máy chủ chưa trả lời thì không lấy số trong bộ nhớ thay vào.
3. Mỗi lần mở màn đọc lại một lần, không dùng số của lần mở trước hay danh sách Trang chủ đang giữ. Người dùng vừa xoá bớt chuyến rồi mở lại phải thấy số mới.
4. Trong một lần mở màn chỉ có một lời gọi. Thử lại việc xoá hay dọn dữ liệu sau khi xoá xong đều không gọi thêm; sau khi xoá thì phiên đã đóng, gọi nữa chỉ nhận `401`.
5. Số về muộn, lúc hộp thoại đang mở hoặc màn đã đóng, không gây lỗi và không ảnh hưởng việc xoá.
6. Số chỉ để người dùng tham khảo. Máy chủ tự xoá mọi chuyến của tài khoản tại lúc xoá, app không gửi số này lên.
7. Đọc số chuyến nhận `401` thì coi như chưa có số. Màn này không tự kết luận hết phiên.

## 7. Xử lý lỗi

Mọi lỗi của lời gọi đếm đều cho cùng một kết quả trên màn: dòng ghi "Mọi chuyến đi", không hiện câu của máy chủ.

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | "Mọi chuyến đi", không đóng phiên |
| `AUTH_TOKEN_EXPIRED` | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. | Session expired. Please sign in again. | Như trên |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. | "Mọi chuyến đi" |
| Quá giờ, sai hình dạng, mất mạng | — | — | — | "Mọi chuyến đi" |

Lỗi của lời gọi xoá giữ nguyên theo page spec, mục Trạng thái.

## 8. NFR liên quan

- NFR-05: người dùng thấy rõ dữ liệu sẽ mất trước khi xoá; hai bước xác nhận không đổi.
- NFR-02: không ghi log số chuyến kèm email hay mã tài khoản.
- NFR-10: đủ các trạng thái ở §4. Số chuyến là dữ liệu phụ nên lỗi và mất mạng dùng câu dự phòng của page spec, không có "Thử lại" riêng (§11 A5).
- Chữ 130% ở khung 360dp không tràn.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN người dùng mở màn Xoá tài khoản và máy chủ trả tổng số chuyến từ 1 trở lên THE SYSTEM SHALL ghi "{n} chuyến đi" với đúng số đó.
- AC-02: WHILE số chuyến chưa về THE SYSTEM SHALL ghi "Mọi chuyến đi" và vẫn cho bấm "Xoá tài khoản" và "Giữ tài khoản".
- AC-03: IF đọc số chuyến lỗi, mất mạng hoặc nhận `401` THEN THE SYSTEM SHALL ghi "Mọi chuyến đi", không hiện câu lỗi và không đóng phiên.
- AC-04: WHEN máy chủ trả tổng bằng 0 THE SYSTEM SHALL ghi "Mọi chuyến đi", không ghi "0 chuyến đi".
- AC-05: WHEN người dùng đóng màn rồi mở lại THE SYSTEM SHALL đọc lại số chuyến và không hiện số của lần mở trước.
- AC-06: WHEN người dùng xác nhận xoá trong lúc số chuyến chưa về THE SYSTEM SHALL gửi yêu cầu xoá ngay và hoàn tất như thường.
- AC-07: WHEN đã gửi yêu cầu xoá THE SYSTEM SHALL không gửi thêm lời gọi đếm chuyến nào từ màn này.

## 10. Test Cases

Viết test trước theo TDD. Dữ liệu giả chỉ ở `test/`.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-T176-1 | widget | Máy chủ trả một dòng, `total` 7 | Gọi đúng một lần với `limit=1`, `offset=0`; ghi "7 chuyến đi", không có "1 chuyến đi" | AC-01 |
| TC-T176-2 | widget | Lời gọi đếm đang chờ, sau đó trả `total` 7 | Lúc chờ: "Mọi chuyến đi", không có vòng xoay, hai nút bấm được · sau đó: "7 chuyến đi" | AC-02 |
| TC-T176-3 | widget | Lỗi 500 · mất mạng · `401` | Cả ba: "Mọi chuyến đi", không có câu lỗi, câu mất mạng hay "Thử lại"; `onSignOut` không được gọi | AC-03 |
| TC-T176-4 | widget | `total` 0 | "Mọi chuyến đi", không có "0 chuyến đi" | AC-04 |
| TC-T176-5 | widget | Bộ nhớ app có 3 chuyến: máy chủ trả 2 · máy chủ lỗi | "2 chuyến đi" · "Mọi chuyến đi"; cả hai không có "3 chuyến đi" | AC-01, 03 |
| TC-T176-6 | widget | Mở màn thấy 2, đóng, máy chủ còn 1, mở lại | Lúc chờ: "Mọi chuyến đi", không có "2 chuyến đi" · sau đó: "1 chuyến đi"; tổng cộng hai lần gọi | AC-05 |
| TC-T176-7 | widget | Bấm xoá và xác nhận khi lời gọi đếm còn chờ; xoá xong thì số mới về | Yêu cầu xoá gửi một lần, báo "Tài khoản của bạn đã được xoá."; số về muộn không ném lỗi | AC-06 |
| TC-T176-8 | widget | `total` 2; xoá lỗi 503, bấm "Thử lại" và xoá xong; làm mới (`invalidate`) `tripManageRepositoryProvider` khi màn còn mở | Lời gọi đếm vẫn là một lần; sau lỗi 503 dòng vẫn ghi "2 chuyến đi" | AC-07 |
| TC-T176-9 | widget | `total` 120, chữ 130%, khung 360×640 | "120 chuyến đi", không tràn | §8 |

**10.1 Test cũ phải sửa phần chuẩn bị, giữ nguyên giá trị mong đợi** (`test/privacy_delete_test.dart`)

| Test hiện có | Đang chuẩn bị | Đổi thành | Giá trị mong đợi |
|---|---|---|---|
| "74 a: nói rõ dữ liệu bị xoá và cảnh báo" | Thêm một chuyến vào `AppState.trips` | Máy chủ giả trả `total` 1 | Giữ nguyên `L10n.deleteTripCount(1)` |

Hàm dựng màn dùng chung của file nhận thêm nguồn chuyến giả. Các ca RD-74 còn lại giữ nguyên.

**Map TEST_PLAN:** SP-40 (thêm trong cùng PR với phiếu). Ca staging "GET /trip/trips không có token" ở `test/staging/trips_staging_test.dart` đã có, không sửa. Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

Không có câu hỏi chặn.

- **A1:** 0 chuyến thì ghi "Mọi chuyến đi", theo bản chạy thử (`specs/afp-design/app/prototype/man-74.js`) và mã hiện tại. Page spec trước đây không nêu trường hợp này, đã bổ sung.
- **A2:** gọi riêng với `limit=1` thay vì dùng `tripListControllerProvider` như RD-36. Nguồn đó đọc hết các trang và có thể đang giữ danh sách cũ của Trang chủ, trong khi màn này chỉ cần một con số mới.
- **A3:** phần chuyển chuyến của AC-TK-08.1 chưa phiếu nào nhận. Phần đó cần `GET /account/me/deletion-preview`, mới có ở bản nháp `docs/rd-spec/api-contracts/account.md` §2.13; contract đã ghim và Backend chưa có, chuyến đi nhóm cũng chưa có. Hiện mọi chuyến chỉ thuộc một tài khoản nên "{n} chuyến đi" là đúng. Khi Backend có chuyến nhóm, `total` có thể gồm cả chuyến của người khác, lúc đó màn phải đổi sang `deletion-preview`. PR code ghi việc này vào `BLOCKERS.md`.
- **A4:** `_MASTER-PLAN.md` ghi RD-74 là TASK-013. Phiếu đó chưa được viết; phần xoá đã làm ở BUG-008 và TASK-015, nên phiếu này lấy số mới.
- **A5:** NFR-10 đòi lỗi có "Thử lại". Page spec đã chọn câu dự phòng cho số chuyến; thêm một nút "Thử lại" ở đây dễ nhầm với "Thử lại" của việc xoá tài khoản. Muốn đọc lại thì mở lại màn.

## 12. Files to Create/Modify

- `lib/features/profile/state/account_trip_count.dart` — tạo mới (đọc tổng số chuyến, một lần mỗi lần mở màn)
- `lib/features/profile/presentation/account_delete_screen.dart` — sửa (dòng chuyến đi)
- `test/features/profile/presentation/account_delete_trip_count_test.dart` — tạo mới (TC-T176-1 → 9)
- `test/privacy_delete_test.dart` — sửa (§10.1)

Tổng 4 file. Journal, checklist, dashboard, BLOCKERS không tính.
