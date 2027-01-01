# TASK-187: RD-03 tìm bạn bè theo tên người dùng ở Cộng đồng

**Complexity**: S (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file; 1 màn mới, 1 màn sửa, 1 endpoint đọc mới, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-135 (blocks, đã vào `main`) — RD-03 Trò chuyện · TASK-111 (blocks, đã vào `main`) — `PeopleApi`, `PersonProfileDto`, RD-08 · TASK-016 (blocks, đã vào `main`) — `UsernameRule` · `community-api.md` v0.2 §2.1, §3.1 (contract, backend đã chạy)
**Parallel**: no — `task-collision.sh` ngày 30/12/2026: phiếu chưa có mã trong `main` đụng file là TASK-162 và TASK-164 (`community_repository.dart`, `mock_community_repository.dart`, `app_vi.arb` và 2 tệp sinh; TASK-164 thêm `sample_overrides_test.dart`), TASK-165, 184, 185, 186, 035 đến 039, 043, 044, 107 (`app_vi.arb` và 2 tệp sinh). Các phiếu này sửa phần khác của file; PR vào sau thì gộp `main` và sinh lại l10n
**Trạng thái**: Sang giao việc và duyệt mockup ngày 30/12/2026, cho sửa bốn ca test cũ (§11 A5). Soát phiếu ngày 30/12/2026: PASS. Quy trình cỡ L (rule 11).
**Thay đổi** ⟨Δ 01/01 TASK-187⟩: màn Tìm bạn bè chuyển sang `GET /api/app/v1/community/profiles/search` (`community-api.md` v0.5), tìm theo một phần tên, ra nhiều người. Sang giao nối ngày 31/12/2026. Tiêu chí và ca kiểm đang dùng ở travel-connect `docs/progress/journal/2027-01-01-task-187-tim-theo-mot-phan-ten.md`; màn ở `rd-03-tro-chuyen.md`. Những chỗ dưới đây hết hiệu lực với màn này, giữ lại để tra:
- §1 "Ngoài phạm vi", dòng tìm theo tên hiển thị hoặc một phần tên; §11 A2; §11 A3 phần máy chủ trả hồ sơ rút gọn (nay không trả người đã chặn nhau); §11 A4 (tối thiểu nay là 2 ký tự).
- FR-T187-3 (tên ô, "@", 30 ký tự, câu báo ký tự sai, tối thiểu 3 ký tự), FR-T187-4 (một dòng, "Đây là bạn", "Đang theo dõi bạn"), FR-T187-6 phần mở Trang cá nhân; AC-T187-2, 3 và 5 phần tương ứng.
- §4: ba dòng Chưa tìm, ký tự sai, dưới 3 ký tự; dòng Đang tải (nay từ 2 ký tự, không kiểm ký tự); tên ô khi trình đọc màn hình đọc. §5: route và bảng field.
- §6 mục 1 phần tên nằm trong đường dẫn: nay là tham số `q`, vẫn không ghi log. §6 mục 4: nay theo chặn, bỏ chặn, không theo `hideRevision`.
- §7 dòng `COMMUNITY_PROFILE_NOT_FOUND`: không thấy ai nay là `200` với danh sách trống; mọi lỗi đều vào trạng thái Lỗi, Mất mạng.
- §10: TC-T187-10, 11, 12, 14, 15, 16, 19, 20, 21, 22 đổi kỳ vọng; thêm TC-T187-23 đến 33.
- Còn hiệu lực: route `by-username` và TC-T187-1 đến 3, nay phục vụ tấm mời ở RD-13 (TASK-232).

## 1. Mục đích & Phạm vi

App chưa có cách tìm một người thật. Nút Tìm ở Khám phá (RD-04) chạy dữ liệu mẫu ở dev, staging và là màn chờ ở prod, vì máy chủ chưa có API tìm tổng hợp. Máy chủ đã tra được một người theo **đúng nguyên** tên người dùng.

Phiếu thêm icon bạn bè ở màn Cộng đồng (RD-03), mở màn "Tìm bạn bè". Người dùng gõ tên người dùng, thấy người đó hiện thành một dòng, chạm vào thì mở trang người khác (RD-08) để theo dõi hoặc nhắn tin. Bản dev, staging, prod đều hỏi máy chủ thật.

Cùng lúc sửa thanh trên của RD-03 theo mockup Sang duyệt: ô tìm tin nhắn luôn hiện dưới tiêu đề, bỏ thẻ "Tin nhắn".

**Ngoài phạm vi:**
- Tìm theo tên hiển thị hoặc một phần tên, gợi ý nhiều người: máy chủ chưa hỗ trợ (§11 A2).
- "Nhắn tin" ở RD-08: giữ màn chờ đang có, chờ API trò chuyện (B-27).
- RD-04, RD-02, RD-36, RD-08: không đổi.
- Lưu lịch sử tìm, gợi ý người quen, tìm từ danh bạ: không có trong PRD.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-69 (Theo dõi) · R-12.4 (tên người dùng duy nhất) · R-12.1 và AC-KP-65.4 (đã chặn thì không ra trong kết quả). Chỗ đặt và cách hiện: Sang chốt 30/12/2026 (§11 A1) |
| Feature List | F-69 · F-72, F-73 (màn RD-03) |
| Userflow | UF-12 |
| Design | `specs/afp-design/app/pages/rd-03-tro-chuyen.md` (Bố cục, "Tìm bạn bè", khung RD-03o) · mockup `travel-connect/spikes/design/rd-03-tim-ban-be.html` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.2 §2.1, §3.1, §4 (signed). Không đổi |
| ADR | ADR-E07 (repository đổi bằng override) |
| NFR | NFR-02 · NFR-10 · NFR-12 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T187-1 — Thanh trên RD-03.** Tiêu đề, icon "Tìm bạn bè", icon "Nhắn tin mới". Ngay dưới là ô "Tìm tên hoặc tin nhắn" luôn hiện, thay icon kính lúp; chạm vào mở màn tìm tin nhắn đang có. Dưới ô là ba thẻ "Tất cả", "Chưa đọc", "Nhóm". Tin nhắn riêng nằm trong "Tất cả".
- **FR-T187-2 — Bản chưa có trò chuyện.** Mục Cộng đồng vẫn là màn chờ RD-03, thêm icon "Tìm bạn bè" ở thanh trên. Màn chờ của "Nhắn tin" (RD-08) không có icon này.
- **FR-T187-3 — Gõ tên.** Màn "Tìm bạn bè" có ô "Tên người dùng" với "@" phía trước, con trỏ nằm sẵn, tối đa 30 ký tự. "@" và khoảng trắng ở đầu bị bỏ ngay khi gõ hoặc dán, trước khi tính 30 ký tự. Lúc tìm thì dùng `UsernameRule.normalize`: bỏ khoảng trắng hai đầu, chữ hoa thành chữ thường. Dừng gõ 400 ms thì tự tìm; phím Tìm trên bàn phím thì tìm ngay. Tên có ký tự sai thì báo ngay dưới ô; tên dưới 3 ký tự chỉ báo khi bấm phím Tìm. Cả hai không hỏi máy chủ.
- **FR-T187-4 — Kết quả.** Thấy thì hiện một dòng: ảnh đại diện (chưa có ảnh thì chữ tắt của tên), tên, "@tên người dùng". Thêm một dòng nói rõ quan hệ, chọn một theo thứ tự: "Đây là bạn", "Đang theo dõi", "Đang theo dõi bạn". Hồ sơ riêng tư vẫn tìm được, vì contract cho mọi người thấy ảnh, tên và tên người dùng.
- **FR-T187-5 — Không thấy.** Tên không có, người đã xoá tài khoản, người đã chặn mình và người mình đã chặn đều hiện cùng một câu, để không lộ ai đã chặn ai.
- **FR-T187-6 — Mở trang.** Chạm cả dòng thì mở RD-08 của người đó; là chính mình thì mở Trang cá nhân. Quay lại thì còn nguyên chữ và kết quả; vừa theo dõi hoặc vừa chặn ở RD-08 thì dòng đổi theo.

## 4. Giao diện & Trạng thái

Theo `rd-03-tro-chuyen.md` và mockup. Màn "Tìm bạn bè":

| Trạng thái | Hiển thị |
|---|---|
| Chưa tìm (trống, hoặc đang gõ dưới 3 ký tự) | La Cà, "Tìm bạn bè", "Gõ đủ tên người dùng của bạn mình, như hoai_an. Chưa tìm được theo tên hiển thị." |
| Tên có ký tự sai | Ô viền đỏ; dưới ô có icon cảnh báo (`AppIcons.warning` có sẵn) và "Chỉ dùng chữ cái không dấu, số và dấu gạch dưới"; phần Chưa tìm vẫn ở dưới |
| Bấm phím Tìm khi dưới 3 ký tự | Như trên, câu "Cần ít nhất 3 ký tự". Ô trống thì không báo |
| Đang tải, từ lúc tên trong ô hợp lệ và đủ 3 ký tự, gồm cả 400 ms chờ | Khung xương đúng hình một dòng người; 300 ms đầu để trống theo cách chung của `StateView.loading` để khỏi nháy |
| Thấy | Dòng người (FR-T187-4) |
| Rỗng | La Cà, "Không tìm thấy người này", "Kiểm tra lại tên người dùng rồi tìm lại." |
| Lỗi, mất mạng | `StateView.failure`, "Thử lại" tìm lại đúng tên trong ô; chữ còn nguyên |

- Nút "Xoá chữ đang tìm" ở cuối ô, chỉ hiện khi có chữ; chạm thì về Chưa tìm, con trỏ còn trong ô.
- Đổi chữ là bỏ ngay kết quả cũ, chuyển sang trạng thái của chữ mới. Chỉ đổi hoa thường hoặc khoảng trắng cuối thì giữ kết quả.
- Chạm dòng người thì ẩn bàn phím; quay lại không tự bật bàn phím.
- Tên và "@tên người dùng" dài thì cắt bằng dấu ba chấm. Cỡ chữ 130% ở khung 360 không tràn, kể cả khi mở bàn phím. Vùng chạm ít nhất 48.
- Trình đọc màn hình: ô tìm ở RD-03 đọc "Tìm trong trò chuyện"; ô gõ đọc "Tên người dùng"; dòng người đọc gộp tên, tên người dùng, quan hệ; câu báo dưới ô và câu không thấy được đọc lên khi hiện ra.
- Chuỗi mới qua `app_vi.arb`. Chuỗi riêng của thẻ "Tin nhắn" (`chatTabDirect`, `chatEmptyDirect`, `chatEmptyDirectBody`) bỏ đi vì không còn chỗ dùng.

## 5. Giao diện tích hợp & Dữ liệu

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/profiles/by-username/{username}` | Path `username`: string, bắt buộc, 3–30 ký tự `a-z`, `0-9`, `_`, không có `@` | `{ success, data: Profile }` |

`Profile` (§3.1), đọc bằng `PersonProfileDto` sẵn có. `PeopleRepository.findByUsername` trả `Result<PersonProfile?>`, `Ok(null)` là không thấy. Phần dùng:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `accountId` | uuid | — | Mở RD-08 |
| `displayName` | string | ✔ | Tên; trống thì "Người dùng" |
| `username` | string | ✔ | "@…" |
| `avatar` | `MediaRef` | ✔ | Ảnh đại diện 56dp, lấy `thumbUrl`; RD-08 vẫn lấy `url` như cũ |
| `isMe` | boolean | — | "Đây là bạn", mở Trang cá nhân |
| `isFollowing`, `isFollowedBy` | boolean | — | Dòng quan hệ |
| `isBlocked` | boolean | — | Mình đã chặn: coi như không thấy |

Đã đối chiếu mã backend `travel-backend` `origin/main` `3d649f0` và `/v3/api-docs` của staging ngày 30/12/2026: đổi chữ hoa thành thường; tên sai quy tắc, không có, hoặc người đó chặn mình đều trả 404; người mình đã chặn trả hồ sơ rút gọn có `isBlocked = true`; chưa có route nào tìm người theo tên hiển thị hoặc một phần tên.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Chữ gõ và kết quả chỉ sống khi màn đang mở.

## 6. Quy tắc nghiệp vụ & Biên

1. Tên người dùng là PII: app không ghi vào log của mình, không lưu lịch sử. Route đặt tên trong đường dẫn theo contract đã ký, như `usernames/{username}/availability` app đang gọi. Bảng xem log chỉ có ở bản dev, staging.
2. Kết quả của lượt tìm cũ về sau khi đã đổi chữ, đóng màn hoặc hết phiên thì bỏ. Hết phiên thì chữ trong ô cũng xoá.
3. Đang tìm hoặc đã thấy đúng người đó thì phím Tìm không gửi thêm lượt nữa. Đang ở "Không thấy" hoặc Lỗi thì phím Tìm hỏi lại.
4. Thao tác theo dõi, chặn trong phiên đè lên `isFollowing`, `isBlocked` máy chủ trả. Vừa chặn hoặc bỏ chặn xong (`hideRevision` đổi) mà màn đang ở Thấy hoặc Không thấy thì tìm lại đúng tên đó, vì chặn bỏ theo dõi cả hai chiều (AC-KP-69.2).

## 7. Xử lý lỗi

| Mã (HTTP) · messageVi · messageEn | Khi nào | UX |
|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Tên không có, đã xoá tài khoản, hoặc người đó chặn mình | Trạng thái Rỗng ở §4 |
| `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED` · câu theo `account-api.md` §4.1 | Hết phiên | Theo cách chung của `ApiClient` |
| Mọi lỗi khác: mất mạng, hết thời gian chờ, 5xx, 4xx còn lại (429, 422, 404 mang mã khác), sai hình dạng dữ liệu | | Trạng thái Lỗi, Mất mạng ở §4, không báo "Không tìm thấy" |

## 8. NFR liên quan

NFR-02 (không log tên, tên người dùng, URL ảnh) · NFR-10 (đủ bốn trạng thái) · NFR-12 (chuỗi qua tệp ngôn ngữ).

## 9. Acceptance Criteria (EARS)

- **AC-T187-1** — WHEN người dùng mở Cộng đồng, THE SYSTEM SHALL hiện ô tìm tin nhắn trên ba thẻ "Tất cả", "Chưa đọc", "Nhóm" và icon "Tìm bạn bè"; bản chưa có trò chuyện hiện icon này trên màn chờ.
- **AC-T187-2** — WHEN người dùng dừng gõ 400 ms hoặc bấm phím Tìm với một tên người dùng có thật, THE SYSTEM SHALL hiện đúng người đó từ máy chủ, không phân biệt chữ hoa, kể cả khi hồ sơ riêng tư.
- **AC-T187-3** — IF tên sai quy tắc, THEN THE SYSTEM SHALL không gọi máy chủ và báo dưới ô theo §4.
- **AC-T187-4** — IF tên không có, người đó đã chặn người dùng, hoặc người dùng đã chặn người đó, THEN THE SYSTEM SHALL hiện cùng một câu "Không tìm thấy người này".
- **AC-T187-5** — WHEN người dùng chạm dòng kết quả, THE SYSTEM SHALL mở RD-08 của người đó, hoặc Trang cá nhân nếu là chính mình; quay lại thì dòng khớp thao tác vừa làm.
- **AC-T187-6** — IF đọc lỗi hoặc mất mạng, THEN THE SYSTEM SHALL hiện trạng thái tương ứng có "Thử lại", giữ chữ đã gõ, không hiện "Không tìm thấy người này" và không hiện tên mẫu.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T187-1 | Repository: tìm `binh_ng`, máy chủ trả hồ sơ riêng tư, `isFollowedBy` true | Gọi `GET /api/app/v1/community/profiles/by-username/binh_ng`; đúng `accountId`, tên, tên người dùng, cờ; ảnh là `thumbUrl` |
| TC-T187-2 | Repository: 404 `COMMUNITY_PROFILE_NOT_FOUND`; hồ sơ `isBlocked` true | Cả hai trả "không thấy" (`Ok(null)`) |
| TC-T187-3 | Repository: 404 mang mã khác; 500; mất mạng; `data` sai hình dạng | Trả lỗi, không trả "không thấy" |
| TC-T187-4 | Controller: gõ `an_1`, `an_12`, `an_123` cách nhau 100 ms | Máy chủ chỉ nhận `an_123`, sau 400 ms |
| TC-T187-5 | Controller: `an_1` chưa về thì tìm `binh_2`; `binh_2` về trước, `an_1` về sau | Chỉ còn kết quả của `binh_2` |
| TC-T187-6 | Controller: đang chờ 400 ms, đang tìm thì hết phiên. Widget: có kết quả thì hết phiên | Về Chưa tìm, không gửi tên đang chờ, kết quả cũ về sau bị bỏ; chữ trong ô cũng xoá |
| TC-T187-7 | Controller: phím Tìm khi đang chờ 400 ms; bấm lần nữa khi đang tìm và khi đã có kết quả; đổi thành chữ hoa, thêm khoảng trắng cuối | Tìm ngay, tổng cộng một lượt gọi, kết quả giữ nguyên. Đang ở "Không thấy" hoặc Lỗi thì phím Tìm gọi thêm một lượt |
| TC-T187-8 | Widget RD-03: mở màn | Ô tìm nằm dưới tiêu đề, trên hàng thẻ; đúng ba thẻ; chạm ô mở màn tìm tin nhắn; chạm icon bạn bè thì navigator nhận `openFindPerson` |
| TC-T187-9 | Bản chưa gắn trò chuyện: mở Cộng đồng; mở "Nhắn tin" từ RD-08 | Màn chờ RD-03 có icon "Tìm bạn bè", chạm thì mở màn "Tìm bạn bè"; màn chờ của "Nhắn tin" không có icon |
| TC-T187-10 | Widget: mở "Tìm bạn bè" | Ô có con trỏ, có câu hướng dẫn, không có nút xoá chữ; máy chủ chưa bị gọi |
| TC-T187-11 | Widget: dán ` @Binh_NG`; dán "@" kèm tên đủ 30 ký tự | Máy chủ nhận `binh_ng`, hiện tên và "@binh_ng"; lần sau nhận đủ 30 ký tự |
| TC-T187-12 | Widget: gõ `Bình`; gõ `hoai an`; gõ `ab`; `ab` rồi phím Tìm; ô trống rồi phím Tìm | Câu ký tự sai (hai lần đầu); không báo; câu ít nhất 3 ký tự; không báo. Máy chủ không bị gọi |
| TC-T187-13 | Widget: tìm tên không có; tìm người mình đã chặn | Cùng câu "Không tìm thấy người này", "Kiểm tra lại tên người dùng rồi tìm lại." |
| TC-T187-14 | Widget: người lạ; người đang theo dõi mình; người mình đang theo dõi (kể cả khi họ cũng theo dõi mình); chính mình | Không có dòng quan hệ; "Đang theo dõi bạn"; "Đang theo dõi"; "Đây là bạn" |
| TC-T187-15 | Widget: chạm dòng của người khác; chạm dòng của mình | Navigator nhận `openPerson` đúng `accountId`; nhận `openPerson` với `isMe`; ô không còn con trỏ |
| TC-T187-16 | Widget: có kết quả rồi theo dõi người đó ở nơi khác; rồi chặn; người đang theo dõi mình, chặn rồi bỏ chặn | Dòng thành "Đang theo dõi"; rồi thành "Không tìm thấy người này"; dòng hiện lại, không còn "Đang theo dõi bạn" |
| TC-T187-17 | Widget: đang tìm; lỗi máy chủ; mất mạng rồi "Thử lại" được | Khung xương; đúng `StateView`; chữ trong ô còn nguyên; thử lại ra kết quả, không có "Không tìm thấy người này" |
| TC-T187-18 | Widget: có kết quả rồi gõ thêm một chữ; chạm "Xoá chữ đang tìm" | Kết quả mất ngay, hiện Đang tải; về Chưa tìm, ô trống, con trỏ còn trong ô |
| TC-T187-19 | Widget: khung 360, cỡ chữ 130%, sáng và tối, bàn phím mở, tên dài; các trạng thái Chưa tìm, câu báo, Thấy, Rỗng | Không lỗi tràn khung; vùng chạm ít nhất 48 |
| TC-T187-20 | Trình đọc màn hình | Ô đọc "Tên người dùng"; dòng đọc "{tên}, @{tên người dùng}, {quan hệ}"; câu không thấy và câu báo dưới ô là vùng tự đọc |
| TC-T187-21 | Staging, không token | Lỗi chưa đăng nhập |
| TC-T187-22 | Staging, có `STAGING_ID_TOKEN`: tìm tên của chính mình; tìm tên không có | `isMe` true, đúng `accountId`; "không thấy". Tài khoản thử chưa đặt tên người dùng thì bỏ qua phần đầu và ghi lý do |

Smoke: SP-50 (TEST_PLAN), hai tài khoản trên staging.

## 11. Giả định & Câu hỏi mở

- A1 (Sang chốt 30/12/2026): đặt ở màn Cộng đồng (RD-03), icon bạn bè tách riêng; ô tìm tin nhắn nằm trên hàng thẻ; bỏ thẻ "Tin nhắn"; kết quả "ra như facebook", chạm vào thì mở trang người khác để theo dõi hoặc nhắn tin; cả ba bản chạy thật. PRD FR-KP-69 chưa có tiêu chí cho việc tìm theo tên người dùng; phiếu bám lời chốt này.
- A2: phải gõ đủ tên người dùng, nên mỗi lần ra tối đa một người. Tìm gần đúng hoặc theo tên hiển thị cần Backend làm thêm; đề xuất ở `travel-connect/docs/progress/cr-drafts/HANDOFF-backend-tim-ban-be.md`, chờ Sang duyệt. Khi có thì màn này hiện nhiều dòng, và xem lại cùng RD-04 để không thành hai nơi tìm người.
- A3: người mình đã chặn hiện như không tìm thấy, theo AC-KP-65.4, dù máy chủ có trả hồ sơ rút gọn. Muốn bỏ chặn thì vào RD-47.
- A4: tìm lúc dừng gõ thì mẩu tên đang gõ dở cũng được gửi lên máy chủ của mình; chờ 400 ms và tối thiểu 3 ký tự để bớt lượt thừa.
- A5 (Type B, Sang đồng ý 30/12/2026, "sửa bốn ca test"): bỏ thẻ "Tin nhắn" nên bốn ca của TASK-135 đổi đúng phần kiểm thẻ này, phần còn lại giữ nguyên:
  - `chat_list_screen_test.dart` TC-T135-4: bỏ bước mở thẻ "Tin nhắn"; TC-T135-6: bỏ câu rỗng của thẻ "Tin nhắn".
  - `chat_list_controller_test.dart` TC-T135-4: bỏ bước chọn `ChatTab.direct` và lượt gọi `ConversationKind.direct`; TC-T135-17: chặn khi đang ở "Nhóm" thay cho thẻ "Tin nhắn", kiểm lượt gọi máy chủ: chặn xong thì "Nhóm" tải lại, mở "Tất cả" thì tải lại và không còn Quốc Huy.
- Ngoài bốn ca này, không ca cũ nào đổi kỳ vọng. Ca khác đỏ thì dừng, báo Sang.

## 12. Files to Create/Modify

- `lib/core/shared/community/domain/username_rule.dart` — tạo mới (`UsernameRule`, `UsernameProblem` chuyển nguyên từ `my_profile.dart` để `people` dùng chung, rule 03 luật 3)
- `lib/features/profile/domain/my_profile.dart` — sửa (dẫn lại phần đã chuyển)
- `lib/core/shared/community/domain/community_repository.dart` — sửa (`findByUsername` ở `PeopleRepository`)
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (`openFindPerson`)
- `lib/core/shared/community/data/people_api.dart` — sửa (đường dẫn, `profileByUsername`)
- `lib/core/shared/community/data/remote_people_repository.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa
- `lib/features/people/state/find_person_controller.dart` — tạo mới
- `lib/features/people/presentation/find_person_screen.dart` — tạo mới
- `lib/features/chat/presentation/chat_list_screen.dart` — sửa (thanh trên, ba thẻ)
- `lib/features/chat/state/chat_list_controller.dart` — sửa (bỏ `ChatTab.direct`)
- `lib/app/community_navigator.dart` — sửa
- `lib/app/shell/placeholder_screen.dart` — sửa (nhận nút ở thanh trên)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/core/shared/community/remote_people_repository_test.dart` — sửa (TC-T187-1 đến 3)
- `test/features/people/find_person_controller_test.dart` — tạo mới (TC-T187-4 đến 7)
- `test/features/people/find_person_screen_test.dart` — tạo mới (TC-T187-10 đến 20)
- `test/features/chat/chat_list_screen_test.dart` — sửa (TC-T187-8, §11 A5)
- `test/features/chat/chat_list_controller_test.dart` — sửa (§11 A5)
- `test/app/sample_overrides_test.dart` — sửa (thêm TC-T187-9)
- `test/support/fake_community_navigator.dart` — sửa
- `test/staging/community_people_staging_test.dart` — sửa (TC-T187-21, 22)

Tài liệu và sổ cập nhật cùng PR, không tính vào 24 file: `spikes/design/rd-03-tim-ban-be.html` (mockup), `docs/progress/cr-drafts/HANDOFF-backend-tim-ban-be.md`, `scripts/dashboard/data.mjs` (gỡ J5, RD-03, `ROUTE_USE`), `docs/progress/CHECKLIST-TINH-NANG.md`, `docs/progress/checklist-noi-api-staging.html`, journal của phiếu (rule 13).
