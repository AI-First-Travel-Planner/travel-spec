# RD-09 · Bài đăng và bình luận

| | |
|---|---|
| Loại | Màn (bài đầy đủ) và tấm trượt (bình luận trên bảng tin) |
| Tính năng | FL-25 · OnDetour: OFL-26, OFL-28 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Một phần, `community-api.md` v0.3: đọc bài §2.12, thích §2.8, lưu §2.10, bình luận, báo cáo ⟨Δ 30/12 TASK-188⟩. Gửi cho bạn bè: chưa có. Thêm nơi vào phần chưa xếp giờ của chuyến: chưa có (`PUT …/itinerary/activities` chỉ nhận nơi từ "gợi ý chưa xếp giờ" sẵn có) |
| Export | [`rd-09-bai-dang-va-binh-luan.png`](../exports/screens/rd-09-bai-dang-va-binh-luan.png) · [`rd-09-bai-dang-va-binh-luan@states.png`](../exports/screens/rd-09-bai-dang-va-binh-luan@states.png) |
| Bản chạy thử | [`prototype/index.html?man=09`](../prototype/index.html?man=09) · mã `../prototype/man-09.js` |

## Đi vào và đi ra
- Vào: nút bình luận ở bài trên RD-60 (mở tấm); chạm ảnh bài check-in ở RD-60 (mở bài đầy đủ); bài ở RD-04, RD-02, RD-06, RD-08, RD-36.
- Ra: khối tên nơi → RD-06. Người đăng → RD-08 (bài của mình → RD-36). "Lên lịch với AI" khi chưa có chuyến → RD-01.

## Bố cục
Tấm bình luận (mở trên bảng tin):
- Tay nắm "Đóng" ở đầu tấm.
- Hàng đầu: nút thích bài kèm số; tiêu đề "{n} bình luận" (chưa có thì "Bình luận"); nút cờ "Báo cáo bài" (không có ở bài của mình).
- Danh sách bình luận. Mỗi dòng: ảnh đại diện, tên, lúc viết, lời; nút chữ "Trả lời"; "Xoá" với bình luận của mình, "Báo cáo" với bình luận người khác; bên phải nút tim kèm số thích.
- Câu trả lời thụt vào, đứng ngay dưới câu được trả lời.
- Ô viết dính ở đáy (dùng chung ở bài đầy đủ và RD-10): ảnh đại diện của mình, ô "Viết bình luận" (300 ký tự), nút gửi khoá khi ô trống. Đang trả lời thì trên ô có "Trả lời {tên}" (hoặc "Trả lời bình luận của bạn") và nút x "Thôi trả lời".

Bài đầy đủ, từ trên xuống:
- Thanh trên: quay lại; tên nơi (hiện khi cuộn); ba chấm "Tuỳ chọn".
- Ảnh lớn của bài.
- Khối nơi (chạm → RD-06): tên nơi lớn; sao, điểm, số đánh giá và "{n} km"; địa chỉ.
- Điểm người đăng chấm từng mặt: Đồ ăn, Giá cả, Không gian, Dịch vụ, mỗi mặt một số và một sao.
- Người đăng: ảnh, tên, lúc đăng; nút "Theo dõi" hoặc "Đang theo dõi".
- Hàng nút: Thích, Bình luận (chạm thì cuộn tới phần bình luận và đặt con trỏ vào ô viết), Gửi cho bạn bè, Lưu.
- Khối thông tin ⟨Δ 30/12 TASK-188⟩, mỗi dòng một icon và chữ `bodySm`, thiếu thì bỏ dòng: "Đã xác thực vị trí" hoặc "Chưa xác thực vị trí"; "Đi ngày {d} thg {m}" khi khác ngày đăng; "Đã chi {số tiền}"; bài của mình thêm "Công khai", "Bạn bè" hoặc "Chỉ mình tôi". Khối nằm dưới thẻ có đường cắt, không làm thẻ cao thêm.
- Lời kể, hiện chữ đậm, chữ nghiêng, danh sách.
- Nút chính "Thêm vào chuyến đi" (không có ở bài của mình).
- "Bình luận": danh sách như trong tấm, chưa có thì "Chưa có bình luận nào."
- Ô viết dính ở đáy.

## Component
`AppBar`, `IconButton`, `PostCard`, `Avatar`, `TextField`, `Button`, `BottomSheet`, `Dialog`, `Snackbar`, `ListRow`, `StateView`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: dòng bình luận có trả lời lồng một tầng, ô viết bình luận dính đáy, bảng điểm bốn mặt, danh sách chọn nhiều người nhận.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Tấm bình luận (RD-09) | Danh sách và ô viết | Viết, thích, trả lời |
| Chưa có bình luận (RD-09b) | Nhân vật chào, "Chưa có bình luận nào" | Viết bình luận đầu tiên |
| Đang trả lời (RD-09c) | "Trả lời {tên}" trên ô viết | Gửi; "Thôi trả lời" |
| Vừa gửi | Bình luận của mình hiện cuối danh sách (hoặc dưới câu được trả lời), lúc là "Vừa xong" | "Xoá" |
| Đã xoá | Bình luận và các câu trả lời của nó biến mất. Snackbar "Đã xoá bình luận" | Hoàn tác |
| Báo cáo bình luận (RD-09h) | Hộp thoại "Báo cáo bình luận này?", "Bình luận sẽ được gửi đi kiểm duyệt và ẩn khỏi máy bạn. Người viết không biết ai báo cáo." | "Huỷ" quay về tấm; "Báo cáo" (nút đỏ): ẩn bình luận, snackbar "Đã gửi báo cáo" |
| Báo cáo bài | Hộp thoại "Báo cáo bài này?" như RD-60 | "Huỷ", "Báo cáo" |
| Bài đầy đủ (RD-09d), bình luận trong bài (RD-09e) | Như bố cục | Mọi nút trong bài |
| Tuỳ chọn bài | Menu "Ẩn bài này", "Ẩn bài của {tên}", "Báo cáo". Ẩn thì về màn trước, snackbar có Hoàn tác | Chọn mục |
| Gửi cho bạn bè (RD-09f) | Tấm "Gửi cho ai?": nhóm chat của từng chuyến ("Nhóm {n} người", ảnh bìa chuyến) và bạn bè ("Bạn bè"), mỗi dòng có ô chọn. Hai nút: "Chép link" và nút chính "Gửi cách khác" (chưa chọn ai) hoặc "Gửi" / "Gửi {n} nơi" | Snackbar "Đã gửi cho {tên}" hoặc "Đã gửi tới {n} nơi" |
| Thêm nơi vào chuyến (RD-09g) | Tấm "Thêm vào chuyến nào?", dòng phụ là tên nơi; chuyến chưa đi xong, dòng phụ là ngày đi, chuyến đã có nơi này thì "Đã có nơi này" (khoá) | Chọn chuyến: snackbar "Đã thêm vào chuyến {thành phố}, phần Chưa xếp giờ" có Hoàn tác |
| Chưa có chuyến | "Bạn chưa có chuyến nào sắp đi." | "Lên lịch với AI" |
| Đang tải, lỗi, mất mạng | Theo MASTER §6. Gửi lỗi thì giữ chữ đang viết trong ô | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ảnh đại diện người đăng, người bình luận | `avatar` theo `community-api.md` v0.2 §3.2 ⟨Δ 30/12 TASK-170⟩ | Chữ tắt của tên |
| Ảnh của mình ở ô viết | `avatar` của `GET /community/me/profile` (§3.1) ⟨Δ 30/12 TASK-170⟩ | Chữ tắt của tên |
| Ảnh, lời kể, lúc đăng, người đăng | `CheckIn` (`community-api.md` v0.3 §3.14) ⟨Δ 30/12 TASK-188⟩ | Không có lời kể thì ẩn khối |
| Xác thực vị trí, ngày đi, chi phí, ai xem được | `isVerified`, `visitedOn`, `costVnd`, `visibility` (§3.14) ⟨Δ 30/12 TASK-188⟩ | Không có chi phí: ẩn dòng |
| Điểm bốn mặt | `ratings` (§3.14, §3.15) ⟨Δ 30/12 TASK-188⟩ | Ẩn mặt chưa chấm |
| Tên nơi, điểm, địa chỉ | `place.name`, `place.address` (§3.14); điểm sao chưa có ⟨Δ 30/12 TASK-188⟩ | Ẩn sao. Địa chỉ: "Địa chỉ: chưa xác định" |
| Khoảng cách | Chưa có trong contract | Ẩn |
| Bình luận, số thích | `community-api.md` §2.8; `likeCount`, `commentCount` ⟨Δ 30/12 TASK-188⟩ | "Chưa có bình luận nào" |
| Nhóm chat của chuyến | Chưa có trong contract (thuộc FL-27) | Chỉ hiện bạn bè |
| Chuyến để thêm | `GET /api/app/v1/trip/trips` | "Bạn chưa có chuyến nào sắp đi." |

## Tiêu chí hiển thị
- Người dùng mở bình luận từ bảng tin → tấm hiện trên bảng tin, đóng tấm thì vẫn ở đúng chỗ đang đọc.
- Người dùng trả lời một câu trả lời → câu mới nằm cùng nhóm với câu gốc, chỉ thụt một tầng.
- Người dùng xoá bình luận của mình → các câu trả lời của nó cũng ẩn, Hoàn tác đưa lại cả nhóm.
- Người dùng thêm nơi trong bài vào chuyến → nơi vào phần chưa xếp giờ của chuyến, lịch có giờ không đổi.
- Người dùng chưa chọn ai trong "Gửi cho ai?" → nút chính là "Gửi cách khác", mở bảng chia sẻ của máy.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-09 | Bình luận ngay trên bảng tin |
| RD-09b | Chưa có bình luận |
| RD-09c | Trả lời một bình luận |
| RD-09d | Bài đầy đủ |
| RD-09e | Bình luận trong bài |
| RD-09f | Gửi cho bạn bè |
| RD-09g | Thêm nơi này vào chuyến đi |
| RD-09h | Báo cáo bình luận |

## Ghi chú
- Phần trong FL-25: bình luận, thích, báo cáo vi phạm. Phần ngoài FL, lấy từ OnDetour: điểm chấm từng mặt, thích bình luận, gửi vào nhóm chat (OFL-26, OFL-28); gửi vào nhóm cần FL-27.
- Snackbar ghi "phần Chưa xếp giờ"; nhãn cố định ở MASTER §7 là "Gợi ý chưa xếp giờ". Cần chốt: nơi người dùng tự thêm có dùng chung nhãn với gợi ý của AI không.
- Tiêu chí vi phạm và thời hạn xử lý báo cáo còn mở ở Q-08.
