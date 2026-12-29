# CR-019 · Thêm vào lịch: nơi chưa có giờ, nơi tự nhập, nơi ghim trên bản đồ

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). **Đã duyệt. Bình chốt phương án A và Q1–Q5 ngày 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026.** Có hiệu lực khi PR sửa PRD và contract merge. Số TASK cấp sau khi duyệt.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 29/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Sang, travel-backend issue #117 mục 1, 2 và bình luận H1–H5. Bình chốt làm hai mục này trước, 29/12/2026 |
| **Sức ép thời gian** | Chưa có hạn riêng. TASK-033, TASK-107 của App chỉ merge được khi staging có route |
| **Nấc vào** (`WORKFLOW.md` §8) | L1: đổi R-01 và AC-F28.7 ("chỉ thêm nơi có trong dữ liệu") |
| **Hệ bị chạm** | backend · app |
| **Contract đổi?** | Có, chỉ thêm: `itinerary-api.md` (1 route tạo, 1 route xoá, field mới, một giá trị `reason`) · `place-api.md` (`Place.origin`) · `trip-api.md` (`Destination.coordinates`) · `community-api.md` (ghi rõ phần không công bố) |
| **Feature / mã liên quan** | F-GD1-19, 28, 30 · AC-F28.5, F28.7, F30.1 · R-01 · BRULE-ATP-15, 39 · RD: AC-LT-27.1, 30.4, 30.5, 30.6 |

## 1. Cần gì

1. Người dùng thấy một nơi muốn đi nhưng chưa biết đi lúc nào thì cất vào mục "Chưa xếp giờ", sau này mới chọn ngày giờ.
2. Người dùng thêm được nơi không có trong dữ liệu (nhà người quen, quán chưa có tên) bằng cách gõ tên, hoặc ghim trên bản đồ.

## 2. Vì sao

- App đã có phiếu cho màn nhập tay (TASK-033) và ghim vị trí (TASK-107), đang chờ route. Lựa chọn "Chưa xác định ngày giờ" phải ẩn.
- Không làm: người dùng không đưa được điểm hẹn riêng vào lịch, nên lịch thiếu giờ đã bận và chặng đi thật.

**Hiện nay** (đọc mã `travel-backend` `main` `bd9ec40`):

| Phần | Hiện trạng |
|---|---|
| Thêm nơi | Chỉ qua `PUT …/itinerary/activities`; `placeId`, `startTime`, `endTime` đều bắt buộc |
| Mục "Chưa xếp giờ" | Có `unscheduledSuggestions`, chỉ máy chủ ghi vào. Không có cách thêm hoặc xoá |
| Nơi ngoài dữ liệu | Không có chỗ lưu. Lịch chỉ giữ `place_id`, đọc lại từ bảng địa điểm chung |
| Tạo lại lịch | Hoạt động sửa tay được giữ. Nơi giữ lại không có trong dữ liệu, hoặc hai nơi giữ lại trong một ngày thuộc hai điểm đến ⇒ cả lượt tạo lại hỏng (`PLANNER_NO_OPTION`) |
| Xoá chuyến | Các bảng gắn với chuyến xoá theo. Riêng `idempotency_key` không gắn với chuyến, giữ nguyên văn response tới 24 giờ; chỉ xoá tài khoản mới dọn ngay |

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Bình (Backend TL) |
| **Người đối trọng** | Sang |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng |
| **Ảnh hưởng contract / cascade** | Chỉ thêm ⇒ App ACK hậu kiểm, một `CASC-E` |
| **Quyền riêng tư** | Tên, địa chỉ, toạ độ nơi tự thêm có thể là nhà riêng. Sáu quy tắc ở §5.5 là điều kiện để đưa lên staging |
| **Phát hành** | Không thêm quyền thiết bị: toạ độ do người dùng kéo bản đồ chọn, không phải vị trí máy |

## 4. Phương án

| | Nội dung | Công | Rủi ro |
|---|---|---|---|
| **A** (đề xuất) | `POST …/itinerary/activities` theo đặc tả RD, nhận nơi có sẵn, nơi tự nhập, nơi ghim. `PUT` nhận thêm nơi tự thêm của chính chuyến đó | 4 phiếu backend | Hai cách thêm nơi cùng tồn tại (`POST` một nơi, `PUT` cả danh sách) |
| **B** | Mở rộng `PUT`: cho `startTime = null` và `custom` trong danh sách | Ít route hơn | Gửi lại sau khi mất mạng dễ thêm trùng vì `PUT` không có `Idempotency-Key`. App phải viết lại TASK-033, TASK-107 |
| **C** | Chỉ làm nơi chưa có giờ, để nơi tự thêm sau | 1 phiếu | TASK-033, TASK-107 vẫn bị chặn |

Chọn A vì App đã viết phiếu theo route này và `Idempotency-Key` chặn được thêm trùng.

## 5. Chi tiết phương án A

### 5.1 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`

Bearer, chủ chuyến. `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `itineraryVersion` | integer | ✔ | `Itinerary.version` App đang giữ |
| `source` | enum | ✔ | `catalog` · `manual` · `pinned`. `tour`, `event` của RD chưa nhận ⇒ `422 COMMON_VALIDATION_FAILED` |
| `placeId` | UUIDv7 | khi `catalog` | Nơi chưa ẩn, thuộc điểm đến của chuyến |
| `custom.name` | string | khi `manual`, `pinned` | 1–100 ký tự, không chỉ có khoảng trắng. Lưu và trả đúng như đã nhận (H3) |
| `custom.kind` | enum | khi `manual`, `pinned` | `attraction` · `dining` · `lodging` |
| `custom.address` | string \| null | — | ≤ 200 ký tự |
| `custom.coordinates` | `{ lat, lng }` \| null | khi `pinned` | Cùng kiểu với `Place.coordinates` (H4); `lat` từ −90 đến 90, `lng` từ −180 đến 180. `manual` ⇒ `null` hoặc vắng |
| `date` | `YYYY-MM-DD` | ✔ | Một ngày của lịch. Nơi chưa có giờ vẫn gửi: ngày này cho biết điểm đến và là ngày chọn sẵn khi xếp giờ |
| `startTime` | `HH:mm` \| null | — | `null` hoặc vắng ⇒ vào "Chưa xếp giờ" |
| `durationMinutes` | integer \| null | — | 5–1.440 |

**Nơi được đặt ở đâu**

| `startTime` | Thời lượng | Kết quả |
|---|---|---|
| Có | App gửi, hoặc nơi có sẵn đã biết thời lượng | Hoạt động có giờ, `isManuallyEdited = true` |
| Có | Không biết | "Chưa xếp giờ" (AC-LT-27.1) |
| `null` | Bất kỳ | "Chưa xếp giờ" |

**Response `201`:** `ItineraryResult`

| Field | Kiểu | Ghi chú |
|---|---|---|
| `itinerary` | `Itinerary` | Lịch sau khi thêm, `version` tăng 1 |
| `changedActivityIds` | UUIDv7[] | Hoạt động vừa thêm; rỗng khi vào "Chưa xếp giờ" |
| `unscheduledSuggestionId` | UUIDv7 \| null | Có khi nơi vào "Chưa xếp giờ" |

`undo` của RD để issue #114, khi đó thêm field, không phá App.

**Quy tắc**
- Chồng giờ, ngoài giờ mở cửa: cảnh báo, không chặn, như `PUT` (AC-F28.2, F28.3).
- Giờ kết thúc phải trong cùng ngày. Quá 23:59 ⇒ `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT` tại `durationMinutes`. Không dùng `ITINERARY_ACTIVITY_TIME_INVALID`, vì câu của mã đó là "Giờ bắt đầu phải trước giờ kết thúc".
- Chỉ tính lại chặng của ngày vừa thêm và chi phí. Nguồn tuyến lỗi thì chặng ghi `unknown`, vẫn lưu.
- Nơi có sẵn đã nằm trong "Chưa xếp giờ": thêm tiếp vào đó thì không tạo dòng thứ hai; thêm có giờ thì dòng đó rời danh sách.
- Cùng `Idempotency-Key` ⇒ trả kết quả cũ, không thêm lần hai (H1).

**Lỗi**

| Mã | HTTP | Khi nào |
|---|---|---|
| `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND` | 404 | Không có, hoặc của người khác |
| `ITINERARY_VERSION_CONFLICT` | 409 | `itineraryVersion` cũ; kèm `details.currentVersion` |
| `ITINERARY_VALIDATION_FAILED` | 422 | fieldError: `ITINERARY_PLACE_NOT_ALLOWED` · `ITINERARY_DAYS_MISMATCH` · `ITINERARY_TIME_FORMAT_INVALID` · ba mã mới dưới đây |
| `COMMON_IDEMPOTENCY_*` | 409, 422 | Theo `_conventions.md` |

| Mã mới (fieldError) | messageVi | messageEn |
|---|---|---|
| `ITINERARY_CUSTOM_PLACE_INVALID` | Tên hoặc vị trí của nơi này chưa hợp lệ. | The name or location of this place is not valid. |
| `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT` | Hoạt động phải kết thúc trong cùng ngày. Hãy chọn giờ sớm hơn hoặc rút ngắn thời lượng. | The activity must end on the same day. Choose an earlier time or a shorter duration. |
| `ITINERARY_DURATION_OUT_OF_RANGE` | Thời lượng từ 5 phút đến 24 giờ. | Duration must be 5 minutes to 24 hours. |

`ITINERARY_CUSTOM_PLACE_INVALID` dùng cho các trường hợp sau, `field` chỉ đúng chỗ sai:

| Trường hợp | `field` |
|---|---|
| Tên trống, chỉ có khoảng trắng, hoặc quá 100 ký tự | `custom.name` |
| Địa chỉ quá 200 ký tự | `custom.address` |
| `pinned` thiếu toạ độ; toạ độ thiếu `lat` hoặc `lng`, hoặc ngoài khoảng cho phép | `custom.coordinates` |
| `manual` gửi kèm toạ độ khác `null` (báo lỗi, không lặng lẽ bỏ) | `custom.coordinates` |

### 5.2 "Chưa xếp giờ" (`unscheduledSuggestions`)

- Thêm `id` (UUIDv7). Mỗi nơi chỉ có một dòng nên `id` bằng `place.id`; dòng cũ có ngay `id`, không phải chuyển dữ liệu. App không nên dựa vào việc hai giá trị này bằng nhau.
- `reason` thêm giá trị `user_added`; `date` là ngày đã gửi. Lý do cũ giữ nguyên.
- Xếp giờ: vẫn dùng `PUT …/activities` như TASK-088 của App, kể cả với nơi tự thêm.
- **Route mới** `DELETE …/itinerary/unscheduled-suggestions/{suggestionId}?version=` ⇒ `200 Itinerary`. Lỗi: `404 ITINERARY_SUGGESTION_NOT_FOUND` ("Gợi ý này không còn." / "This suggestion is no longer available."), `409 ITINERARY_VERSION_CONFLICT`. Issue #117 chưa yêu cầu route này; thêm để người dùng bỏ được nơi thêm nhầm (Q2).

### 5.3 Nơi tự thêm trong `Place`

`Place` thêm `origin`: `catalog` · `user_manual` · `user_pinned`. Nơi trong dữ liệu luôn là `catalog`. Với nơi tự thêm (H3):

| Field | Giá trị |
|---|---|
| `id` | Tạo một lần, không đổi qua các lần đọc |
| `name`, `type`, `address`, `coordinates` | Theo `custom` đã gửi; `user_manual` có `coordinates = null` |
| `destinationId` | Điểm đến của ngày mà nơi đó đang nằm, không cố định lúc thêm. Chưa xếp giờ ⇒ điểm đến của ngày `date` |
| `openingHours`, `visitDuration`, `price` | `status = unknown` |
| `source` | "Người dùng thêm" |
| Còn lại | `null` hoặc rỗng |

- Chuyển nơi tự thêm sang ngày khác bằng `PUT` thì `destinationId` đổi theo ngày mới, `id` không đổi. Ví dụ: "Nhà cô Ba" thêm ở ngày Đà Nẵng, chuyển sang ngày Hội An thì thuộc Hội An.
- Không có cảnh báo `opening_hours_unknown` cho nơi tự thêm, vì nhà riêng không có giờ mở cửa.
- Chi phí: thiếu giá nên tổng chi phí mang dấu "chưa đủ" (`isIncomplete`), như mọi nơi chưa có giá. Không tính thành 0.
- `kind = dining`, `lodging` chỉ là nhãn: không thay quán trong `diningOptions`, không thay chỗ ở trong `lodgingOptions`.
- Không có trong tìm kiếm, nơi gần đó, đánh giá, lưu địa điểm. `GET /place/places/{id}` trả `404`; App không mở trang chi tiết cho nơi này.
- Chặng nối nơi không có toạ độ ghi `unknown`, nơi đó không lên bản đồ (AC-LT-30.4). Nơi ghim dùng đúng toạ độ ghim.

### 5.4 `PUT …/itinerary/activities` và tạo lại lịch

- `PUT` nhận `placeId` của nơi tự thêm thuộc **chính chuyến đó** (H2). Nơi tự thêm của chuyến khác ⇒ `ITINERARY_PLACE_NOT_ALLOWED`.
- Tạo lại lịch giữ nguyên hoạt động tự thêm vì đã có `isManuallyEdited = true` (AC-F30.1). R-01 vẫn đúng với nơi do AI đề xuất.
- **Đổi ngày không làm hỏng lượt tạo lại.** Nơi tự thêm lấy điểm đến của ngày đang chứa nó, không lấy điểm đến lúc thêm. Cùng ngày còn nơi có sẵn được giữ lại thì theo điểm đến của nơi có sẵn. Điểm đến của ngày đó đã bỏ khỏi chuyến, hoặc giữ nó thì không chia được ngày, thì nơi tự thêm không ràng buộc điểm đến của ngày. Nơi tự thêm không bao giờ là lý do báo `PLANNER_NO_OPTION` vì sai điểm đến.
- Chọn phương án mới hiện ghi đè cả mục "Chưa xếp giờ". Sửa: giữ dòng `user_added` theo bảng sau, mỗi nơi chỉ hiện một lần.

| Nơi trong dòng `user_added` | Sau khi chọn phương án mới |
|---|---|
| Phương án mới đã xếp giờ nơi đó | Bỏ dòng này. Ví dụ Chợ Hàn được xếp vào ngày 2 thì chỉ còn ở ngày 2 |
| Phương án mới cũng để nơi đó ở "Chưa xếp giờ" | Còn một dòng: giữ dòng `user_added`, bỏ dòng của phương án |
| Nơi đó thuộc điểm đến đã bỏ khỏi chuyến | Bỏ dòng này |
| Còn lại | Giữ. `date` không còn trong lịch, hoặc ngày đó nay thuộc điểm đến khác ⇒ `date` chuyển sang ngày đầu tiên của điểm đến cũ của nơi đó |

- **Phương án cũ:** hoạt động có giờ được thêm sau khi bấm tạo phương án thì không có trong các phương án của lượt đó, nên chọn một phương án của lượt đó sẽ mất hoạt động ấy. Dòng "Chưa xếp giờ" vẫn được giữ. Máy chủ không chặn. App cảnh báo trước khi chọn nếu `Itinerary.updatedAt` sau `PlanJob.createdAt`, câu gợi ý: "Bạn đã sửa lịch sau khi tạo các phương án này. Chọn phương án sẽ mất những chỗ vừa sửa." Hai field này đã có. Dùng `createdAt` vì máy chủ chốt danh sách nơi giữ lại ngay lúc tạo lượt.
- Sắp lại lịch và La Cà không tự thay nơi tự thêm.

### 5.5 Quyền riêng tư (bắt buộc)

1. **AI:** không gửi tên, địa chỉ, toạ độ của nơi tự thêm cho Gemini, cả khi tạo lại lịch lẫn khi hỏi La Cà. Chỉ gửi khoảng giờ đã bận và nhãn chung "Nơi tự thêm". Hiện cả hai luồng gửi tên nơi. Người dùng tự gõ tên đó vào câu hỏi La Cà thì câu hỏi vẫn gửi đi như hiện nay.
2. **Chia sẻ chuyến:** bỏ nơi tự thêm khỏi `SharedTrip` (lịch, số hoạt động, số nơi theo loại) và khỏi bản người khác chép. Bảng tin theo vị trí (CR-018) cũng không dùng toạ độ này.
3. **Nguồn tuyến:** nơi ghim thì toạ độ được gửi tới nguồn tuyến (Vietmap hoặc Valhalla) để tính chặng, không kèm tên hay tài khoản (Q3).
4. **Lưu đệm tuyến:** không lưu tuyến có nơi tự thêm. Bảng `route_cache` giữ toạ độ không hạn và không bị xoá cùng tài khoản.
5. **Log:** không log tên, địa chỉ, toạ độ.
6. **Xoá:** xoá chuyến thì trong cùng giao dịch xoá thật nơi tự thêm và mọi dòng `idempotency_key` của chủ chuyến có đường dẫn chứa `tripId` đó, vì `response_body` giữ nguyên lịch trả về, gồm tên và toạ độ, tới 24 giờ. Hai route lưu lịch như vậy là thêm nơi và chọn phương án. Sau khi xoá chuyến, gửi lại cùng `Idempotency-Key` ⇒ `404 TRIP_NOT_FOUND`. Xoá tài khoản giữ cách làm hiện nay (Q5).

### 5.6 Toạ độ điểm đến (H5)

`Destination` (`GET /trip/destinations`) thêm `coordinates` `{ lat, lng }` | `null`: toạ độ trung tâm để bản đồ ghim mở đúng nơi. Sáu điểm đến hiện có đều điền. CR-018 cũng sửa `trip-api.md`; phiếu nào merge sau thì lấy số phiên bản kế tiếp.

### 5.7 Lưu trữ

Bảng mới `itinerary_custom_place`, gắn `trip_id`, xoá theo chuyến. Bảng lưu thêm điểm đến gần nhất của nơi đó, cập nhật mỗi khi nơi đó đổi ngày, để chọn lại `date` theo §5.4. `idempotency_key` không cần migration. `itinerary_activity.place_id` không có khoá ngoại nên không phải đổi bảng cũ. Không ghi nơi tự thêm vào bảng `place` để không lẫn vào dữ liệu chung.

### 5.8 Chia việc backend

| Thứ tự | Phiếu | Nội dung | Mở khoá cho App |
|---|---|---|---|
| 1 | TASK-169 | `POST` với `catalog`, "Chưa xếp giờ" (`id`, `user_added`, xoá, giữ và chống hiện trùng khi chọn phương án mới), `Destination.coordinates` | "Chưa xác định ngày giờ" |
| 2 | TASK-170 | Lưu và đọc nơi tự thêm: bảng, `Place.origin`, đọc lịch, điểm đến theo ngày, chặng (không lưu đệm tuyến) | — |
| 3 | TASK-179 | Tạo lại lịch khi có nơi tự thêm, gồm che dữ liệu gửi AI tạo lịch | — |
| 3 | TASK-171 | Che ở La Cà, chuyến chia sẻ, bản chép; dọn `idempotency_key` khi xoá chuyến | — |
| 4 | TASK-172 | `POST` với `manual`, `pinned`; `PUT` nhận nơi tự thêm | TASK-033, TASK-107 của App |

TASK-169 làm độc lập được. TASK-179 và TASK-171 đi trước TASK-172 để lúc người dùng thêm được nơi riêng thì các chỗ che đã có sẵn; hai phiếu này làm song song được sau TASK-170. Ban đầu chia bốn phiếu; phần tạo lại lịch tách thành TASK-179 (29/12/2026) để mỗi phiếu không quá 8 giờ. Nội dung không đổi.

### 5.9 Chưa làm

Tour, sự kiện; sửa tên hoặc vị trí nơi đã thêm; `undo`; `PATCH`, `DELETE` từng hoạt động (issue #114); tìm địa chỉ từ toạ độ.

## 6. Các điểm đã chốt (Bình, 29/12/2026)

- **Q1.** Người khác xem chuyến chia sẻ có thấy nơi tự thêm không? **Ẩn hẳn.** Đường không chọn: hiện "Nơi riêng" kèm giờ, App phải thêm cách hiện.
- **Q2.** Có làm route xoá một dòng "Chưa xếp giờ" không? **Có**, vì không có thì người dùng thêm nhầm không bỏ được.
- **Q3.** Có gửi toạ độ nơi ghim tới nguồn tuyến không? **Có**, không kèm tên hay tài khoản. Không gửi thì chặng tới nơi ghim luôn "chưa xác định".
- **Q4.** Xoá hoạt động tự thêm khỏi lịch thì có xoá luôn tên và vị trí không? **Giữ tới khi xoá chuyến hoặc tài khoản**, để App hoàn tác được bằng cách gửi lại danh sách cũ. Đường không chọn: xoá ngay, khi đó hoàn tác bị từ chối.
- **Q5.** Xoá chuyến có xoá ngay kết quả lưu trong `idempotency_key` không? **Có, xoá cùng chuyến** (Bình nghiêng về cách này khi review 29/12/2026). Đường không chọn: giữ tới 24 giờ.

Bốn điểm làm rõ khi viết contract, Bình chốt 29/12/2026:

- **CQ-IT-08.** Nơi vào "Chưa xếp giờ" thì không giữ giờ, thời lượng đã gửi. Lúc xếp giờ App hỏi lại.
- **CQ-IT-09.** Nơi có sẵn đang ở "Chưa xếp giờ" vì lý do khác mà người dùng thêm lại: đổi dòng đó thành `user_added`, `date` theo lần thêm mới.
- **CQ-IT-10.** Bỏ nơi tự thêm khỏi "Chưa xếp giờ": giữ tên, vị trí tới khi xoá chuyến hoặc tài khoản, như Q4.
- **CQ-AS-01.** Nhờ La Cà đổi giờ, chuyển ngày hoặc bỏ nơi tự thêm: trả `not_supported`, người dùng tự sửa trong lịch.

## 7. Kết cục

| | |
|---|---|
| **Phương án chọn** | A |
| **Người quyết · ngày** | Bình, 29/12/2026 (phương án A, Q1–Q5). Đã sửa theo review của Bình 29/12/2026. Sang đồng ý, Bình báo lại 29/12/2026 (đổi R-01, AC-F28.7) |
| **Delta hồ sơ** | Nếu chọn A: PRD-GD1 (R-01, AC-F28.7, F-GD1-19, 28, 30) · `itinerary-api.md`, `place-api.md`, `trip-api.md`, `community-api.md` · `assistant-api.md` §3.6 (dữ liệu gửi AI) · `registry.md` · `CASC-E` · PRD backend · 4 phiếu backend · App cảnh báo khi chọn phương án cũ (§5.4) · App sửa RD `itinerary.md` §2.3 theo bản ký |
| **Branch / PR** | `ecosystem/spec/cr-019-them-noi-chua-co-gio` (phiếu, PR #212) · `ecosystem/spec/cr-019-contract` (PRD, contract) |
| **Đã ghi DECISIONS** | 29/12/2026 |
