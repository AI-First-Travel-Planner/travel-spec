# RD-60 · Khám phá

| | |
|---|---|
| Loại | Màn (cấp đầu, có thanh đáy) |
| Tính năng | FL-25 · OnDetour: OFL-22, OFL-26, OFL-28, OFL-29 |
| Giai đoạn | GĐ3 |
| Mã BRD | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 |
| Backend | Có, `community-api.md` v0.3 §2.7, §2.8, §2.10, §2.12, §3.8: bảng tin gồm chuyến được chia sẻ và bài check-in, thích, lưu, ẩn, báo cáo ⟨Δ 30/12 TASK-188⟩ |
| Export | [`rd-60-kham-pha.png`](../exports/screens/rd-60-kham-pha.png) · [`rd-60-kham-pha@states.png`](../exports/screens/rd-60-kham-pha@states.png) |
| Bản chạy thử | [`prototype/index.html?man=60`](../prototype/index.html?man=60) · mã `../prototype/man-60.js` |

## Đi vào và đi ra
- Vào: mục Khám phá ở thanh đáy.
- Ra:
  - Nút Bản đồ (góc trái) → RD-02 Bản đồ khám phá. Nút Tìm (góc phải) → RD-04 Tìm.
  - Chạm tên người đăng → RD-08 Trang người khác; bài của mình → RD-36 Trang cá nhân.
  - Chạm ảnh bài check-in → RD-09 bài đầy đủ. Chạm ảnh hoặc tên chuyến chia sẻ → RD-10.
  - Chạm tên nơi trên ảnh → RD-06 Chi tiết địa điểm.
  - Ba chấm trên bài chuyến đi của mình → RD-14: "Ai xem được" mở tấm Chia sẻ chuyến đi, "Sửa bài đăng" mở màn Sửa bài đăng ⟨Δ 30/12 TASK-179⟩.
  - Nút bình luận → tấm bình luận của RD-09. Nút gửi → tấm "Gửi cho ai?" của RD-09.

## Bố cục
Từ trên xuống:
- Thanh trên: nút icon "Bản đồ", ba tab, nút icon "Tìm". Ba tab: tên thành phố đang ở (vd "Đà Nẵng"), "Dành cho bạn", "Bạn bè". Mở màn thì chọn sẵn "Dành cho bạn". Vạch dưới tab chạy theo tay khi vuốt.
- Ba bảng tin nằm cạnh nhau, vuốt ngang để đổi tab. Chạm lại tab đang chọn thì cuộn bảng tin lên đầu.
  - Tab thành phố: bài trong bán kính 15 km, gần trước.
  - "Dành cho bạn": check-in và chuyến đi công khai của mọi người, mới trước.
  - "Bạn bè": bài của người mình theo dõi.
- Mỗi bài chung một khuôn:
  - Đầu bài: ảnh đại diện, tên, dòng phụ là thời gian. Bài chuyến đi thì dòng phụ là "Chia sẻ chuyến đi · {thời gian}". Bên phải là nút ba chấm "Tuỳ chọn bài của {tên}".
  - Ảnh vuốt ngang, có chấm chỉ ảnh đang xem khi nhiều ảnh.
  - Đè lên ảnh: tên nơi đậm; dòng dưới là sao, điểm, số lượt đánh giá và "{n} km". Bài chuyến đi thì dòng dưới là "{n} ngày · {n} điểm dừng · {n} người".
  - Bài check-in có nút icon "Vị trí của bài", chạm hiện chú thích "Đã xác thực vị trí" hoặc "Chưa xác thực vị trí".
  - Hàng nút: Thích kèm số, Bình luận kèm số, Gửi cho bạn bè, khoảng trống, Lưu ở bên phải.
  - Lời kể của người đăng (có thể không có).
  - Bài viết tiếng nước ngoài có nút chữ "Dịch sang tiếng Việt", đã dịch thì đổi thành "Xem bản gốc".
- Cuối bảng tin: "Bạn đã xem hết bài".
- Thanh đáy năm mục, mục Khám phá đang chọn.

## Component
`BottomNav`, `Tabs`, `IconButton`, `PostCard`, `Avatar`, `Dialog`, `Snackbar`, `StateView`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

Chưa có trong MASTER: menu bật ra (popup menu ba mục), chú thích nhỏ (tooltip vị trí), băng ảnh vuốt ngang có chấm, nút Dịch.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Có bài | Bảng tin như bố cục | Thích, bình luận, gửi, lưu, mở bài |
| Đã thích, đã lưu | Tim và dấu trang tô đặc, số thích cộng 1 | Chạm lại để bỏ |
| Tuỳ chọn bài (RD-60g) | Menu ba mục: "Ẩn bài này", "Ẩn bài của {tên}", "Báo cáo" | Chọn một mục |
| Tuỳ chọn bài chuyến đi của mình (RD-14f) ⟨Δ 30/12 TASK-179⟩ | Menu hai mục: "Sửa bài đăng", "Ai xem được". Bản chưa mở mức Công khai chỉ có "Ai xem được" | "Sửa bài đăng" mở màn Sửa bài đăng, "Ai xem được" mở tấm Chia sẻ chuyến đi (RD-14) |
| Đã ẩn | Bài biến khỏi bảng tin. Snackbar "Đã ẩn bài này" hoặc "Đã ẩn mọi bài của {tên}" | Hoàn tác |
| Hỏi báo cáo | Hộp thoại "Báo cáo bài này?", nội dung "Bài của {tên} sẽ được gửi đi kiểm duyệt. Người đăng không biết ai báo cáo." | "Huỷ", "Báo cáo" (nút đỏ). Gửi xong: snackbar "Đã gửi báo cáo" |
| Rỗng, tab thành phố | "Hết bài để xem", "Không còn bài nào quanh {thành phố}." | Không có |
| Tab đầu theo chuyến đang đi, chưa cho vị trí ⟨Δ 29/12 ADR-AP-04⟩ | Tên tab là thành phố của chuyến. Đầu danh sách: dòng "Đang xem bài ở {thành phố} theo chuyến đang đi." và nút chữ "Bật vị trí" | Bật vị trí |
| Tab đầu không có chuyến đang đi, chưa cho vị trí ⟨Δ 29/12 ADR-AP-04⟩ | Tên tab "Gần bạn". Nhân vật, "Bật vị trí để xem bài quanh bạn. Khi có chuyến đang đi, tab này hiện bài ở thành phố của chuyến." | Nút "Bật vị trí" |
| Giải thích trước khi xin quyền ⟨Δ 29/12 ADR-AP-04⟩ | Tấm trượt: "Dùng vị trí để xem bài quanh bạn", "App đọc vị trí gần đúng một lần khi bạn mở tab này, không lưu lại. Bạn tắt được ở Quyền riêng tư." | "Tiếp tục" (mở hộp quyền của hệ điều hành), "Để sau". Từ chối hẳn (vừa từ chối hoặc từ trước): vẫn hiện tấm, sau "Tiếp tục" có snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." kèm nút "Mở Cài đặt", app không tự mở (Sang chốt 29/12, TASK-161 §11 A7) |
| Tạm, trước khi có bảng tin theo vị trí ⟨Δ 29/12 ADR-AP-04⟩ | Đã cho vị trí, có chuyến đang đi: như dòng "theo chuyến đang đi" nhưng ẩn dòng "Đang xem bài ở…" và nút. Đã cho vị trí, không có chuyến đang đi: tên tab "Gần bạn", "Tính năng này sẽ có ở bản sau." (TASK-161; bỏ ở TASK-162) | Không có |
| Rỗng, tab đầu theo vị trí, không có tên nơi ⟨Δ 29/12 ADR-AP-04⟩ | Tên tab "Gần bạn", "Hết bài để xem", "Không còn bài nào quanh bạn." | Không có |
| Rỗng, Dành cho bạn | "Hết bài để xem", "Check-in và chuyến đi công khai của mọi người sẽ hiện ở đây." | Không có |
| Rỗng, Bạn bè (RD-60b) | "Bạn bè chưa có bài nào", "Những người bạn theo dõi chưa chia sẻ check-in hay lịch trình công khai. Theo dõi thêm người để tab này có nội dung." | Không có |
| Đang tải | Theo MASTER §6 | Không có |
| Lỗi | Theo MASTER §6 | Thử lại |
| Mất mạng | Theo MASTER §6 | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Thành phố ở tab đầu ⟨Δ 29/12 ADR-AP-04⟩ | Có vị trí: tên điểm đến gần nhất do Backend trả (CR-018, chưa có trong contract). Chưa cho vị trí: điểm đến của chuyến đang đi bắt đầu sớm nhất, lấy điểm đến của ngày hôm nay theo lịch, không có thì điểm đến đầu tiên | Không có cả hai: "Gần bạn" |
| Bài check-in, chuyến chia sẻ | `FeedItem` (`community-api.md` v0.3 §3.8, §3.14) ⟨Δ 30/12 TASK-188⟩ | Rỗng theo bảng trạng thái |
| Tên, ảnh đại diện người đăng | `displayName`, `avatar` theo `community-api.md` v0.2 §3.2 ⟨Δ 30/12 TASK-170⟩ | Chữ tắt của tên |
| Điểm, số lượt đánh giá của nơi | Chưa có trong contract (`Place.rating`, `ratingCount` chỉ có ở danh sách địa điểm theo điểm đến) | Ẩn sao |
| Khoảng cách "{n} km" | Chưa có trong contract | Ẩn khoảng cách |
| Số thích, số bình luận | Chưa có trong contract | Hiện 0 khi máy chủ trả 0 |
| Xác thực vị trí của bài | Chưa có trong contract | Ghi "Chưa xác thực vị trí" |
| Bản dịch | Chưa có trong contract | Ẩn nút "Dịch sang tiếng Việt" |

## Tiêu chí hiển thị
- Người dùng mở Khám phá → tab "Dành cho bạn" đang chọn, bài mới nhất ở trên cùng.
- Người dùng vuốt ngang bảng tin → tab đổi theo, vạch dưới tab chạy theo tay.
- Người dùng chọn "Ẩn bài của {tên}" → mọi bài của người đó biến khỏi cả ba tab, snackbar có Hoàn tác.
- Người dùng báo cáo một bài → phải qua hộp thoại xác nhận, người đăng không biết ai báo cáo.
- Người dùng chưa theo dõi ai mở tab Bạn bè → thấy trạng thái rỗng, không thấy bài của người lạ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-60 | Dành cho bạn |
| RD-60b | Bạn bè, chưa có bài |
| RD-60g | Tuỳ chọn của bài |

## Ghi chú
- Phần trong FL-25: đăng, tương tác, báo cáo vi phạm. Phần lấy từ OnDetour, ngoài FL: tab theo thành phố gần mình (OFL-22), dịch bài (OFL-28), ẩn bài và ẩn người (OFL-26, OFL-28), xác thực vị trí của bài.
- Tab đầu cần vị trí. Mockup không vẽ lúc chưa có quyền vị trí; cần chốt tab đầu dùng thành phố nào khi người dùng từ chối quyền (MASTER §5: từ chối thì phần khác vẫn chạy). ⟨Δ 29/12 ADR-AP-04⟩: đã chốt theo ADR-AP-04 mục 3, 6 (Sang 28/12, 29/12): xem các dòng có dấu Δ ở bảng Trạng thái và Dữ liệu hiển thị. Chỉ xin quyền khi bấm "Bật vị trí"; vuốt sang tab không tính là bấm. Mockup chưa vẽ các trạng thái này (rule 08 luật 1 treo, Sang chốt 28/12). Phiếu TASK-161, TASK-162.
- Tiêu chí nội dung vi phạm và thời hạn xử lý còn mở ở Q-08 của Feature List.
- Người đăng chưa có ảnh thì hiện chữ tắt của tên, theo `Avatar` trong MASTER ⟨Δ 30/12 TASK-170⟩.
