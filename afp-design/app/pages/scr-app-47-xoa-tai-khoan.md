# SCR-APP-47 · Xoá tài khoản

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M2 |
| Mã BRD | BR-ATP2-80; FR-ATP2-80 |
| Tính năng | FL2-49 |
| Backend | Có. `DELETE /account/me` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Quyền riêng tư.
- Ra: Xoá xong: Đăng nhập kèm thông báo. Không: Quyền riêng tư.

## Bố cục
Từ trên xuống:
- Hộp thoại "Bạn chắc chắn?".
- Nội dung: xoá tài khoản, hồ sơ, mọi chuyến đi, lịch trình và báo cáo đã gửi; bản sao lưu mất sau tối đa 30 ngày; không lấy lại được.
- Nút đỏ "Xoá tài khoản", nút "Không xoá" là nút nổi hơn.

## Component
`Dialog`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang xoá | Nút quay vòng, không đóng được hộp thoại | Không có |
| Lỗi | "Chưa xoá được tài khoản." | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nội dung cảnh báo | Viết sẵn trong app, khớp Chính sách quyền riêng tư | Không có |

## Tiêu chí hiển thị
- Người dùng xác nhận xoá → không phải nhập mật khẩu hay đăng nhập lại.
- Người dùng đăng ký lại cùng email → là tài khoản mới, không có dữ liệu cũ.

## Ghi chú
- Google Play bắt buộc có xoá tài khoản trong app.
