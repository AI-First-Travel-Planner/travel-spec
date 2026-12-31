# CR-025 · Check-in ở nơi tự thêm, hoàn tác xoá bài

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Bản nháp. Sang chốt phương án A cho cả hai phần và năm câu ở §6 ngày 31/12/2026; chờ Bình (Backend TL) xem phần contract, câu 3 và câu 5.** Chưa dòng nào có hiệu lực trước khi PR sửa PRD và contract merge.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 31/12/2026 |
| **Người lập** (BA/PM) | |
| **Người yêu cầu** | Chủ dự án: Sang, 31/12/2026 (travel-backend issue 191, mục 3 và 4) |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn. Nên chốt phần field được `null` (§5.1) trước khi App code TASK-188, để model chỉ viết một lần |
| **Nấc vào** (`WORKFLOW.md` §8) | L1: thêm tiêu chí nghiệm thu cho FR-KP-62 |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có: `community-api.md`. Hoàn tác chỉ thêm. Nơi tự thêm làm bốn field của `CheckIn.place` có thể `null`, tính là breaking |
| **Feature / mã liên quan** | F-62 · FR-KP-62 (AC-KP-62.2, 62.3, 62.4, 62.7) · R-09.1, R-09.6 · FR-BE-65 · màn RD-50g, 50h, 50o, RD-09 |

## 1. Cần gì

1. Người dùng check-in được ở nơi chưa có trong dữ liệu: gõ tên rồi bấm "Dùng “{chữ đã gõ}”", hoặc ghim trên bản đồ rồi đặt tên.
2. Người dùng lỡ tay xoá bài thì bấm "Hoàn tác" để lấy lại nguyên bài, gồm bình luận, lượt thích, lượt lưu.

Hai phần độc lập, duyệt và làm riêng được.

## 2. Vì sao

- **Nơi tự thêm:** quán nhỏ, quán mới thường chưa có trong dữ liệu. Không có đường này thì người dùng không đăng được bài, vì `placeId` bắt buộc.
- **Hoàn tác:** máy chủ xoá hẳn bài. Đăng lại bằng ảnh cũ thì thành bài mới, mất bình luận, lượt thích, lượt lưu và dấu "Đã xác thực vị trí".

**Hiện nay** (đọc mã `travel-backend` `main` `b84ed7e`):

| Phần | Hiện trạng |
|---|---|
| Nơi của bài | `community_check_in.place_id`, `destination_id` đều `NOT NULL`, trỏ tới dữ liệu địa điểm |
| Toạ độ | `CheckIn.place` không trả toạ độ. Vị trí máy chỉ dùng trong lời gọi, không lưu |
| Nơi tự thêm trong lịch (CR-019) | Bảng gắn với chuyến và xoá theo chuyến, nên bài check-in không dùng chung chỗ lưu được. Dùng chung được cách đặt tên field `custom` |
| Xoá bài | Xoá cứng; bình luận, thích, lưu, ẩn xoá theo khoá ngoại |
| Quyền xem bài | Gom ở `CheckInAccess.visibleSql`, nên ẩn bài đang chờ xoá chủ yếu sửa một chỗ |

App trong lúc chờ (đã duyệt 31/12/2026): TASK-191 chỉ cho chọn nơi có trong dữ liệu; TASK-193 hỏi xác nhận trước khi xoá.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Chờ Bình (Backend TL) xem §5 |
| **Người đối trọng** | Bình, vì Sang là người yêu cầu |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng |
| **Ảnh hưởng contract / cascade** | Một `CASC-E`. Phần nơi tự thêm cần App ACK trước khi merge. Chưa có bản App nào đọc `CheckIn` nên chưa hỏng gì |
| **Quyền riêng tư** | Tên nơi tự gõ có thể là nhà riêng; toạ độ ghim cũng vậy. Quy tắc ở §5.3 |
| **Ảnh hưởng Google Play** | Không thêm quyền máy: toạ độ do người dùng kéo bản đồ chọn. Theo phương án A không lưu toạ độ; người làm phát hành đối chiếu lại Data safety |

## 4. Phương án

### 4.1 Nơi tự thêm

| | Nội dung | Phạm vi | Rủi ro |
|---|---|---|---|
| **A** (Sang chọn 31/12/2026) | Bài tự giữ tên nơi. Toạ độ ghim chỉ dùng trong lời gọi để biết thành phố, không lưu | Một cột mới, hai cột cho phép `null`, một phiếu backend | Sau này muốn hiện bài lên bản đồ thì bài cũ không có toạ độ |
| **B** | Như A, lưu thêm toạ độ, chỉ tác giả thấy | Thêm hai cột và quy tắc che | Giữ dữ liệu nhạy cảm mà chưa màn nào dùng |
| **C** | Gửi nơi mới qua Đóng góp địa điểm (F-74), duyệt xong mới check-in được | Không đổi check-in | Phải chờ duyệt nên không đăng ngay được; F-74 chưa có route |

Chọn A vì chỉ lưu thứ đang dùng: không màn nào trong bản vẽ hiện toạ độ của bài.

### 4.2 Hoàn tác xoá

| | Nội dung | Phạm vi | Rủi ro |
|---|---|---|---|
| **A** (Sang chọn 31/12/2026) | Máy chủ ẩn bài ngay, giữ 5 phút rồi xoá hẳn; thêm route khôi phục | Một cột, một route, một việc dọn, một phiếu backend | Truy vấn nào quên lọc thì bài đã xoá còn hiện |
| **B** | App ẩn bài trên máy, hết 6 giây mới gọi xoá | Không đổi backend và contract | App bị tắt trong 6 giây đó thì bài vẫn còn dù đã báo "Đã xoá bài"; người khác vẫn thấy bài trong lúc chờ |
| **C** | Giữ hộp hỏi trước khi xoá, như TASK-193 | Không làm gì thêm | Khác bản vẽ, xoá nhầm thì mất hẳn |

Chọn A vì app không được báo "đã xoá" khi bài còn trên máy chủ. B rẻ hơn nhiều, là đường lùi nếu Backend chưa có lượt.

## 5. Chi tiết phương án A

Số phiên bản `community-api.md`, mã `CASC-E` và mã TASK cấp khi viết contract.

### 5.1 Nơi tự thêm: `POST /api/app/v1/community/posts`

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `placeId` | UUIDv7 | khi không có `custom` | Như hiện nay |
| `custom.name` | string | khi không có `placeId` | 1–100 ký tự sau khi cắt khoảng trắng |
| `custom.coordinates` | `{ lat, lng }` \| null | — | Có khi ghim bản đồ; vắng khi chỉ gõ tên. `lat` −90 đến 90, `lng` −180 đến 180 |

Gửi cả hai, hoặc không gửi cái nào ⇒ `422 COMMON_VALIDATION_FAILED` tại `placeId`. Sai tên, toạ độ ⇒ cùng mã, tại `custom.name`, `custom.coordinates`. Không thêm mã lỗi.

**`CheckIn.place` trả về**

| Field | Nơi có trong dữ liệu | Ghim bản đồ | Chỉ gõ tên |
|---|---|---|---|
| `name` | Như nay | `custom.name` | `custom.name` |
| `placeId`, `type`, `address` | Như nay | `null` | `null` |
| `destinationId`, `destinationName` | Như nay | Điểm đến của nơi gần nhất có trong dữ liệu, trong 50 km; không có thì `null` | `null` |

`placeId`, `type`, `destinationId`, `destinationName` trước đây luôn có giá trị, nay có thể `null`. App nhận ra nơi tự thêm bằng `placeId = null`.

**Quy tắc**

- `isVerified` luôn `false` (Q1). App ghi "Chưa xác thực vị trí".
- `ratings.food` khác `null` ⇒ `422` tại `ratings.food`, vì không biết nơi có bán đồ ăn không (Q2).
- Không đổi được nơi khi sửa bài, như nơi thường.
- Bảng tin: có ở "Dành cho bạn" và "Bạn bè". Lọc theo `destinationId` chỉ ra bài ghim có điểm đến. Bảng tin theo vị trí (CR-018) không có bài này, vì không có toạ độ để tính.
- Thẻ "Đã tới" ở RD-08, RD-36: bài ghim có điểm đến thì tính, bài chỉ gõ tên thì không.
- Không có trong `place-suggestions`, tìm kiếm, đánh giá, lưu địa điểm. App không mở Chi tiết địa điểm từ bài này.
- Không tự tạo địa điểm mới trong dữ liệu.
- Khi có gắn chuyến (issue 191 mục 1): bài này không được gợi ý sẵn chuyến nếu `destinationId = null`, người dùng vẫn chọn tay được. Loại khoản chi của nơi không rõ `type` chốt trong CR của phần đó.

### 5.2 Hoàn tác xoá

**`DELETE …/community/posts/{postId}`** giữ nguyên request, response, mã lỗi. Khác ở chỗ bài được giữ thêm 5 phút.

**Mới: `POST /api/app/v1/community/posts/{postId}/restore`**

- Bearer, chỉ tác giả. Không body. Không cần `Idempotency-Key`: bài đang còn thì trả luôn bài đó.
- **Response `200`:** `CheckIn` như trước khi xoá; `version`, `createdAt`, `updatedAt`, `isVerified` không đổi, nên bài về đúng chỗ cũ trên bảng tin.
- **Lỗi:** `404 COMMUNITY_POST_NOT_FOUND` khi quá 5 phút, không có, của người khác, hoặc là chuyến được chia sẻ.

**Trong 5 phút chờ**

| Việc | Cách xử lý |
|---|---|
| Mở bài, bảng tin, danh sách theo người, Đã lưu, thích, bình luận, báo cáo | Như bài không tồn tại, kể cả với tác giả |
| Bình luận, lượt thích, lượt lưu, lượt ẩn | Giữ nguyên, không ai thấy; khôi phục thì hiện lại |
| Tổng lượt thích ở trang cá nhân | Không tính bài đang chờ xoá |
| Ảnh | Vẫn được bài giữ. Đường dẫn ảnh đã phát ra vẫn mở được tới khi ảnh bị dọn, như hiện nay |
| Đăng bài khác bằng chính ảnh đó | `409 MEDIA_IN_USE` tới khi bài bị xoá hẳn |
| Hạn 20 bài mỗi ngày | Không tính bài đang chờ xoá; khôi phục không bị chặn vì hạn này |
| Xoá tài khoản | Xoá luôn bài đang chờ, không đợi 5 phút |

Hết 5 phút: từ chối khôi phục ngay theo giờ xoá, không đợi việc dọn. Việc dọn chạy mỗi 5 phút, xoá hẳn bài như hiện nay, nên bài nằm lại lâu nhất khoảng 10 phút.

5 phút dài hơn 6 giây của snackbar (`MASTER.md` §5) để người dùng mất mạng lúc bấm "Hoàn tác" còn thử lại được.

**Gợi ý cho Backend:** thêm cột `deleted_at`; lọc trong `CheckInAccess.visibleSql`, thêm ba chỗ không đi qua đó: `countSince`, `lockOwned`, `PostLikeRepository.publicTotal`. `CommunityPlaceUsage` vẫn phải tính bài đang chờ xoá vì khoá ngoại còn đó.

### 5.3 Quyền riêng tư (bắt buộc)

1. Không ghi log `custom.name`, `custom.coordinates`.
2. Không lưu toạ độ ghim: chỉ dùng trong lời gọi để tìm điểm đến, như `location`.
3. Tên nơi là chữ do người dùng gõ, ai xem được bài thì thấy. App nhắc ở ô đặt tên: "Người xem bài sẽ thấy tên này. Đừng ghi địa chỉ nhà riêng." (câu nháp, chốt ở trang design).
4. Tên nơi không phù hợp thì báo cáo cả bài, như lời kể.
5. Bài đang chờ xoá không được trả ra ở bất kỳ route nào ngoài `restore`.

### 5.4 Việc của từng hệ

| Hệ | Việc | Phụ thuộc |
|---|---|---|
| Backend, phiếu 1 | Nơi tự thêm (§5.1) | Contract ký |
| Backend, phiếu 2 | Hoàn tác xoá (§5.2) | Contract ký; độc lập với phiếu 1 |
| App | TASK-188, 189 đọc được `CheckIn.place` có field `null` ngay từ đầu | Nên chốt trước khi code TASK-188 |
| App, phiếu mới 1 | "Dùng “{chữ đã gõ}”", "Ghim bản đồ" ở bước chọn nơi | Backend phiếu 1; TASK-192 |
| App, phiếu mới 2 | Xoá ngay, snackbar "Đã xoá bài" có "Hoàn tác" trong 6 giây; bỏ hộp hỏi của TASK-193 | Backend phiếu 2; TASK-193 |

Ghim bản đồ dùng lại phần kéo bản đồ của TASK-107 nếu phiếu đó xong trước.

### 5.5 Sửa PRD (đề xuất chữ)

- **AC-KP-62.2**, thêm: "Nơi chưa có trong dữ liệu thì dùng chữ đã gõ làm tên, hoặc ghim trên bản đồ rồi đặt tên."
- **AC-KP-62.3**, thêm: "Nơi tự thêm luôn là chưa xác thực."
- **AC-KP-62.4**, thêm: "Nơi tự thêm không hỏi mặt đồ ăn."
- **AC-KP-62.8**, mới: "Given vừa xoá bài When bấm Hoàn tác trong 6 giây Then bài trở lại đủ bình luận, lượt thích, lượt lưu và dấu xác thực; quá lúc đó thì bài mất hẳn."

### 5.6 Kiểm thử tối thiểu

| Ca | Kết quả |
|---|---|
| Đăng ở nơi ghim tại Đà Nẵng | `placeId = null`, `destinationName` là Đà Nẵng, `isVerified = false`; log và cơ sở dữ liệu không có toạ độ |
| Đăng ở nơi chỉ gõ tên | `destinationId = null`; có ở "Dành cho bạn", không có khi lọc theo Đà Nẵng |
| Gửi cả `placeId` và `custom` | `422` tại `placeId`, không tạo bài |
| Xoá rồi khôi phục bài có 2 bình luận, 3 thích, 1 lưu | Đủ 2, 3, 1; `version`, `createdAt` như cũ |
| Trong lúc chờ, người khác và tác giả mở bài | `404` |
| Khôi phục sau 5 phút, việc dọn chưa chạy | `404` |
| Khôi phục bài của người khác | `404` |
| Gọi khôi phục hai lần | Lần hai `200`, cùng bài |

## 6. Các câu đã chốt (Sang, 31/12/2026)

| # | Câu hỏi | Đã chốt | Đường không chọn | Còn chờ |
|---|---|---|---|---|
| **Q1** | Nơi ghim gần chỗ đang đứng có được "Đã xác thực vị trí" không? | **Không.** Người dùng tự đặt ghim và tự đặt tên, nên dấu này không chứng minh được gì | Có, theo bản vẽ RD-50 (ghim trong 1 km và đăng trong ngày) | — |
| **Q2** | Có hỏi loại nơi để chấm mặt đồ ăn không? | **Không**, đúng bản vẽ: chỉ hỏi tên | Hỏi thêm Tham quan, Ăn uống, Chỗ ở như CR-019; chấm được đồ ăn, thêm một bước | — |
| **Q3** | Có lưu toạ độ ghim không? | **Không** (phương án A) | Lưu, chỉ tác giả thấy (phương án B) | Bình đồng ý 31/12/2026 |
| **Q4** | Tên nơi tối đa bao nhiêu ký tự? | **100**, bằng nơi tự thêm trong lịch | 60 theo bản vẽ | — |
| **Q5** | Giữ bài đã xoá bao lâu? | **5 phút** | Ngắn hơn thì khó thử lại khi mất mạng; dài hơn thì giữ dữ liệu người dùng đã xoá lâu hơn | Bình xem |

Bình đã đồng ý Q3, phần nơi tự thêm viết contract ở `community-api.md` v0.7. Bình xem xong Q5 thì ký được phần hoàn tác. TASK-188 → 194 vẫn làm được như đã duyệt.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | A cho cả nơi tự thêm và hoàn tác xoá; Q1–Q5 theo §6 |
| **Người quyết · ngày** | Sang · 31/12/2026. Bình chưa xem |
| **Delta hồ sơ** | Làm ở PR sau, khi Bình duyệt: PRD RD (FR-KP-62, ở `travel-connect`) · `community-api.md` §2.12, §3.14 · `registry.md` (thêm dòng `restore`) · `CASCADE-ALERTS.md` · PRD backend FR-BE-65 · `data-model.md` · `rd-50`, `rd-09` · hai phiếu backend, hai phiếu app, sửa TASK-188, 189 |
| **Branch / PR** | `ecosystem/spec/cr-025-check-in-noi-tu-them` |
| **Đã ghi DECISIONS** | Chưa; ghi khi Bình duyệt |

## 8. Bổ sung 31/12/2026: dùng khu vực đang đứng

Người yêu cầu: Bình, 31/12/2026, sau khi thử ở Dĩ An. **Chờ Sang duyệt.**

**Cần gì.** Chụp ảnh xong, app tự hiện khu vực đang đứng, ví dụ "Phường Dĩ An, Thành phố Hồ Chí Minh"; bấm là dùng cho bài. Bên dưới có danh sách nơi gần đó từ Vietmap, ví dụ "Highlands Coffee, 130 m"; gõ thì Vietmap gợi ý tiếp. Không thấy nơi mình đứng thì tự gõ tên (§5.1).

**Vì sao.** Từ trung tâm Dĩ An, nơi gần nhất trong dữ liệu cách khoảng 6,5 km (đo trên CSDL ở máy phát triển), còn "Gần bạn" chỉ lấy trong 2 km, nên màn trống và không đăng được bài.

**Cách làm.** `place-suggestions` trả thêm `currentArea`, `areaPlaces`; App đưa tên người dùng chọn vào `custom.name`. Tên lấy từ Vietmap theo ADR-E05 S30–S34. Người dùng luôn phải bấm chọn: quanh một điểm có nhiều quán, GPS lệch vài chục mét. Nơi từ Vietmap không thành địa điểm trong dữ liệu chung.

**Khác §5.1.** Khi gõ tên mà đang có vị trí và check-in hôm nay, App gửi vị trí vừa đọc ở `custom.coordinates`, nên bài có điểm đến. Chưa cho vị trí hoặc chọn ngày đã qua thì không gửi, như §5.1.

**Khoản chi** (§5.1 để ngỏ): bài ở nơi tự thêm gắn chuyến thì khoản chi thuộc nhóm `other`, mô tả là tên nơi.

| # | Câu hỏi | Bình đồng ý 31/12/2026 | Sang |
|---|---|---|---|
| **V1** | Gửi vị trí người dùng đã làm tròn cho Vietmap? | Có, sau khi sửa trang quyền riêng tư và câu xin quyền | Chờ |
| **V2** | Bài dùng khu vực đang đứng hoặc nơi từ Vietmap có "Đã xác thực vị trí" không? | Không, như Q1: tên do App gửi lên | Chờ |
| **V3** | Hiện tới cấp nào? | Phường, xã và tỉnh, thành phố | Chờ |
| **V4** | Tự gõ tên có gửi kèm vị trí để biết điểm đến không? | Có | Chờ |
| **V5** | Hiện nơi gần đó từ Vietmap, khi gõ thì gửi cả chữ đang gõ cho Vietmap? | Có | Chờ |
| **V6** | Lưu tên nơi lấy từ Vietmap vào bài, khi chưa thấy điều khoản nào của Vietmap nói về việc này? | Chưa chốt; đề xuất: có, chỉ tên nơi người dùng chọn, như cách làm ở ADR-E05 S12 | Chờ |

**Thứ tự lên bản.** App đọc được `placeId = null` và đã phát bản đó trước; Backend bật sau. App hiện khai `placeId`, `type` bắt buộc, nên một bài kiểu này có thể làm hỏng cả bảng tin.
