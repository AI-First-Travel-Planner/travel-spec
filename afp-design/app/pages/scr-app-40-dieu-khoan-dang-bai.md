# SCR-APP-40 · Điều khoản đăng bài

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-103 |
| Tính năng | FL2-77 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Cộng đồng, bấm Chia sẻ rồi chọn "Cả chuyến đi" hoặc "Một nơi vừa ghé" lần đầu. Bài đăng, gửi bình luận đầu tiên.
- Ra: Đồng ý: làm tiếp việc đang dở, là mở Đăng chuyến đi, mở Một nơi vừa ghé hoặc gửi bình luận. Để sau: về đúng chỗ cũ.

## Bố cục
Từ trên xuống:
- Bảng kéo từ đáy "Trước khi đăng", bốn ý có biểu tượng: Ảnh và lời của bạn; Không xúc phạm ai; Không quảng cáo, lừa đảo; Không lộ thông tin người khác.
- Dưới bốn ý: "Bài vi phạm sẽ bị gỡ. Bạn có thể mất quyền đăng vĩnh viễn."
- "Đọc điều khoản đầy đủ" mở trang năm mục: Nội dung của bạn, Không được đăng, Ai thấy bài của bạn, Báo cáo và chặn, Khi vi phạm. Quay lại thì về bảng.
- Nút chính "Đồng ý và tiếp tục"; khi đang bình luận là "Đồng ý và gửi bình luận". Nút phụ "Để sau".

## Component
`BottomSheet`, `AppBar`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Không có, nội dung nằm sẵn trong app | Không có |
| Đang lưu | Nút đổi thành "Đang lưu", không bấm lại được | Chờ |
| Lưu lỗi | Bảng vẫn mở, "Chưa lưu được." | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Đã đồng ý hay chưa | Theo tài khoản | Không có thì coi như chưa |

## Tiêu chí hiển thị
- Người dùng đã đồng ý → lần sau đăng bài hoặc bình luận không hỏi lại.
- Bấm "Để sau" khi đang bình luận → chữ đã gõ còn nguyên, bình luận chưa gửi.
- Chưa đồng ý → không đăng bài và không bình luận được; xem, thích, lưu vẫn được.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-40 | Khung chính |
| SCR-APP-40b | Đọc điều khoản đầy đủ |
| SCR-APP-40c | Đang lưu |
| SCR-APP-40d | Trước bình luận đầu tiên |

## Ghi chú
- Câu chữ của trang đầy đủ là mẫu, cần duyệt pháp lý trước khi phát hành.
- Hỏi trước cả bình luận vì EXT-ATP2-03 yêu cầu chấp nhận điều khoản trước khi đăng nội dung. Bình luận chưa có trong BRD, cần CR cùng SCR-APP-37.
- Khi điều khoản đổi phiên bản có hỏi lại không: Cần chủ dự án xác nhận.
