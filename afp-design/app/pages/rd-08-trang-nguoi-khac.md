# RD-08 · Trang người khác

| | |
|---|---|
| Loại | Màn, kèm menu tuỳ chọn, tấm trượt và hộp thoại |
| Tính năng | FL-25, FL-27 · OnDetour: OFL-26, OFL-27, OFL-28 |
| Giai đoạn | FL-25: GĐ3 · FL-27: GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 · BR-ATP-80; FR-ATP-80 đến 83; BRULE-ATP-80 đến 83 |
| Backend | Một phần, `community-api.md`: hồ sơ, theo dõi, ẩn, chặn, báo cáo, chuyến chia sẻ; check-in từ v0.3 §2.12 ⟨Δ 30/12 TASK-189⟩. Chưa có: lời mời vào chuyến, chuyến đi chung |
| Export | [`rd-08-trang-nguoi-khac.png`](../exports/screens/rd-08-trang-nguoi-khac.png) · [`rd-08-trang-nguoi-khac@states.png`](../exports/screens/rd-08-trang-nguoi-khac@states.png) |
| Bản chạy thử | [`prototype/index.html?man=08`](../prototype/index.html?man=08) · mã `../prototype/man-08.js` |

## Đi vào và đi ra
- Vào: chạm tên hoặc ảnh một người ở Khám phá (RD-60), bài đăng (RD-09), chuyến được chia sẻ (RD-10), thành viên chuyến (RD-13), danh sách theo dõi (RD-36), Người đã chặn (RD-47), thông tin cuộc trò chuyện riêng (RD-03), dòng "đã theo dõi bạn" (RD-05).
- Ra: "Nhắn tin" mở cuộc trò chuyện riêng (RD-03). Thẻ đi cùng bạn mở chuyến đó. Chạm check-in mở bài (RD-09), chạm chuyến chia sẻ mở RD-10. "Mở bản đồ lớn" mở bản đồ lớn như RD-36. Mỗi lần mở là một người; quay lại thì về người trước đó.

## Bố cục
Thanh trên: nút quay lại, "@tên người dùng" lớn (chưa đặt thì tên hiển thị), nút "Tuỳ chọn" (ba chấm) bên phải ⟨Δ 31/12 Sang duyệt mockup⟩. Không có thanh điều hướng đáy.

Từ trên xuống:
- Ảnh đại diện. Bên cạnh là tên hiển thị, dưới tên là hai số: số đậm ở trên, "người theo dõi", "lượt thích" (tổng lượt thích trên các bài công khai) ở dưới ⟨Δ 31/12 Sang duyệt mockup⟩. Hồ sơ riêng tư thì thay hai số bằng "Tài khoản riêng tư".
- Dưới ảnh, rộng hết màn: giới thiệu (nếu có), rồi nhãn "Đang theo dõi bạn" khi người này theo dõi mình.
- Hai nút ngang: "Theo dõi" (nút chính, icon thêm người) hoặc "Đang theo dõi" (nút nhạt, dấu tích); "Nhắn tin" (nút nhạt).
- Khi có chuyến chung: thẻ có ảnh chuyến, chữ đậm "Đi cùng bạn" hoặc "Từng đi cùng bạn", dòng "Chuyến {thành phố}" hoặc "{n} chuyến, gần nhất là {thành phố}", mũi tên.
- Khi có nơi đã tới: "Đã tới {n} thành phố", bản đồ Việt Nam nhỏ có ghim ảnh, nút "Mở bản đồ lớn". Chỉ dựng từ bài người xem thấy được. Chạm một ghim mở tấm thành phố: "{n} chuyến đi · {m} check-in" (loại nào không có thì bỏ) và danh sách, chạm một dòng thì mở chuyến hoặc bài ⟨Δ 30/12 TASK-189⟩.
- Hàng thẻ: "Tất cả", "Check-in {n}", "Chuyến đi {n}", cuối hàng là "Xem lưới" và "Xem khung" như RD-36 ⟨Δ 31/12 Sang duyệt mockup⟩. Hàng này ghim khi cuộn; đổi cách xem thì về đầu danh sách. Danh sách mới trước:
  - Check-in: xem khung là thẻ bài như ở Khám phá, xem lưới là ô ảnh kín.
  - Chuyến chia sẻ: xem khung có ảnh, "{tên}", "Chia sẻ chuyến đi · {ngày}", dưới là vé nằm ngang với ba số "Ngày", "Điểm dừng", "Người"; xem lưới là vé đứng. Hình vé như RD-36. Chuyến không có ảnh riêng thì dùng ảnh của điểm đến đầu, kèm nút thông tin ảnh; nơi chưa có ảnh thì hiện icon ⟨Δ 31/12 Sang duyệt mockup⟩.

Menu "Tuỳ chọn": "Mời vào chuyến đi", "Ẩn bài của {tên}" (đã ẩn thì "Hiện lại bài của {tên}"), "Chặn {tên}", "Báo cáo" chữ đỏ. Người đã chặn chỉ còn "Báo cáo".

Tấm trượt "Mời {tên} đi cùng", dòng phụ "Đồng ý rồi mới xem và sửa được lịch trình". Mỗi chuyến sắp đi hoặc đang đi của mình một dòng: tên thành phố, dòng phụ là ngày đi, "Đã tham gia" hoặc "Đã mời, đang chờ trả lời" (hai trường hợp sau khoá). Chưa có chuyến: "Bạn chưa có chuyến nào sắp đi." và nút "Lên lịch với AI".

Hộp thoại chặn: "Chặn {tên}?", "Hai bạn sẽ không thấy trang, bài và không nhắn tin cho nhau. {tên} không được báo." Có chuyến chưa đi xong cùng người này thì thêm "Chuyến đang đi chung vẫn giữ nguyên." Nút "Huỷ" và "Chặn" (đỏ).

Tấm trượt "Báo cáo {tên}", dòng phụ "Người này không biết ai báo cáo". Bốn lý do, chạm là gửi: "Giả làm người khác", "Nội dung xúc phạm hoặc phản cảm", "Quảng cáo, làm phiền", "Thông tin sai về địa điểm".

## Component
`AppBar`, `Avatar`, `Button`, `Tabs`, `PostCard`, `BottomSheet`, `ListRow`, `Dialog`, `StateView`, `Mascot`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: menu tuỳ chọn bật ra từ nút ba chấm; thẻ "Đi cùng bạn"; thẻ chuyến chia sẻ có ba số; bản đồ thành phố đã tới (dùng chung với RD-36).

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang đi cùng bạn | Thẻ "Đi cùng bạn" dưới hai nút | Mở chuyến |
| Chưa có bài công khai | Nhân vật, "Chưa có bài công khai", "Theo dõi để thấy bài mới của {tên}." Đã theo dõi: "Khi {tên} đăng bài, bạn sẽ thấy ở tab Bạn bè." | "Theo dõi" |
| Thẻ rỗng | "{tên} chưa chia sẻ check-in nào." hoặc "{tên} chưa chia sẻ chuyến đi nào." | Đổi thẻ |
| Theo dõi, bỏ theo dõi | Nút đổi tại chỗ, số người theo dõi đổi theo | Bấm lại |
| Ẩn, hiện lại bài | Snackbar "Đã ẩn bài của {tên} khỏi bảng tin" hoặc "Bài của {tên} sẽ hiện lại ở bảng tin" | "Hoàn tác" |
| Đã mời | Snackbar "Đã mời {tên} vào chuyến {thành phố}" | "Hoàn tác" |
| Đã chặn | Chỉ còn thanh trên, ảnh, "Bạn đã chặn {tên}", "Hai bạn không thấy bài của nhau." Snackbar "Đã chặn {tên}". Chặn thì bỏ theo dõi luôn | "Bỏ chặn" |
| Bỏ chặn | Trang hiện lại, snackbar "Đã bỏ chặn {tên}". Không tự theo dõi lại | Không có |
| Đã báo cáo | Snackbar "Đã gửi báo cáo" | Không có |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Đang không dùng mạng (RD-39): "Phần này cần có mạng" | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ảnh đại diện | `avatar` theo `community-api.md` v0.2 §3.1 ⟨Δ 30/12 TASK-170⟩ | Chữ tắt của tên |
| Tên, tên người dùng, giới thiệu | Chưa có trong contract | Ẩn giới thiệu |
| Số người theo dõi, lượt thích, "Đang theo dõi bạn" | Chưa có trong contract | Ẩn hàng số và nhãn |
| Trạng thái theo dõi, ẩn bài, chặn | Chưa có trong contract | Ẩn nút và mục menu |
| Chuyến đi chung | Chưa có trong contract (thành viên chuyến, FL-27) | Ẩn thẻ |
| Thành phố đã tới | Ghép từ `destinationNames` của chuyến chia sẻ và `place.destinationName` của check-in ⟨Δ 30/12 TASK-189⟩ | Ẩn mục bản đồ |
| Check-in | `GET community/profiles/{accountId}/check-ins` (`community-api.md` v0.3 §2.12) ⟨Δ 30/12 TASK-189⟩ | Câu của thẻ rỗng |
| Chuyến chia sẻ | `GET community/profiles/{accountId}/shared-trips` | Trạng thái "Chưa có bài công khai" |
| Danh sách chuyến để mời | `GET /api/app/v1/trip/trips` (chuyến của mình); trạng thái mời: chưa có trong contract | Chỉ hiện tên và ngày |
| Báo cáo | Chưa có trong contract | Ẩn mục "Báo cáo" |

## Tiêu chí hiển thị
- Người dùng mở trang một người → chỉ thấy bài người đó để công khai, không thấy chuyến riêng tư.
- Người dùng chặn một người → không còn thấy bài của họ, không nhắn được, đã bỏ theo dõi; người kia không được báo.
- Người dùng bỏ chặn → trang hiện lại nhưng vẫn ở trạng thái chưa theo dõi.
- Người dùng mời một người vào chuyến đã mời rồi → dòng chuyến đó khoá, ghi "Đã mời, đang chờ trả lời".
- Người dùng báo cáo → người bị báo cáo không biết ai báo cáo.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-08 | Trang người khác |
| RD-08b | Đang đi cùng bạn |
| RD-08c | Bài của người này |
| RD-08d | Chuyến đi |
| RD-08e | Chưa có bài công khai |
| RD-08f | Bản đồ, chạm một thành phố |
| RD-08g | Tuỳ chọn |
| RD-08h | Mời vào chuyến đi |
| RD-08i | Chặn |
| RD-08k | Đã chặn |
| RD-08l | Báo cáo |

## Ghi chú
- Phần trong FL: xem bài chia sẻ, tương tác, báo cáo vi phạm (FL-25); mời thành viên vào chuyến (FL-27). Cả hai ở GĐ3.
- Phần lấy từ OnDetour, ngoài FL: trang hồ sơ người khác và bản đồ nơi đã tới (OFL-27); người theo dõi, lượt thích, nhắn tin (OFL-26); ẩn bài của một người và chặn (OFL-28). FL-25 chỉ ghi tương tác và báo cáo, chưa có chặn. Rule 08 áp khi viết task: phần ngoài FL cần phiếu CR trước khi dựng.
- Bốn lý do báo cáo là chữ của mockup. Tiêu chí vi phạm còn chờ Q-08.
