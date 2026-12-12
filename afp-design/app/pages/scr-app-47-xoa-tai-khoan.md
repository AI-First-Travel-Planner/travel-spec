# SCR-APP-47 · Xoá tài khoản

| | |
|---|---|
| Loại | Hộp thoại hoặc tấm ngắn (modal) |
| Mốc có mặt | M2 |
| Mã BRD | BR-ATP2-80; FR-ATP2-80 |
| Tính năng | FL2-49 |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Quyền riêng tư.
- Ra: Xoá xong: Đăng nhập kèm thông báo. Không: Quyền riêng tư.

## Bố cục
Từ trên xuống:
- Hộp thoại "Bạn chắc chắn?".
- Nội dung: xoá thông tin cá nhân và mọi chuyến đi; xoá cả số điện thoại và Google đã liên kết; bản sao lưu mất sau tối đa 7 ngày; không lấy lại được.
- Đã đồng ý giữ ẩn danh thì thêm "Chuyến đi được giữ ẩn danh tối đa 12 tháng."
- M3: thêm "Bạn sẽ rời các chuyến nhóm."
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
| Nội dung cảnh báo | Phải trùng chữ với SCR-WEB-02 đến SCR-WEB-04 | Không có |

## Tiêu chí hiển thị
- Người dùng xác nhận xoá → không phải nhập mã hay đăng nhập lại.

## Ghi chú
- Cổng Google Play: xoá tài khoản phải có trong app. Hồ sơ để mốc M2, trước closed testing.
