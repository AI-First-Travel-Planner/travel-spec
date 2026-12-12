# SCR-APP-10 · Đồng ý lại điều khoản

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M2 |
| Mã BRD | FR-ATP2-86; NFR-ATP2-03 |
| Tính năng | FL2-53, 69 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mở app khi điều khoản hoặc chính sách đã đổi.
- Ra: Đồng ý: vào màn đang định mở. Đăng xuất: Đăng nhập.

## Bố cục
Từ trên xuống:
- Hình tờ điều khoản có vài dòng tô vàng, nhân vật đứng cạnh. Tiêu đề "Điều khoản đã thay đổi", ngày hiệu lực, danh sách tối đa 5 ý đã đổi.
- Dòng "Đọc toàn văn" dẫn tới Điều khoản và chính sách.
- Hai nút: "Đồng ý" (chính), "Đăng xuất" (phụ). Không có nút quay lại.

## Component
`Mascot`, `Button`, `ListRow`, `StateView`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Nút "Đồng ý" quay vòng | Không có |
| Lỗi | Câu lỗi chung ở `MASTER.md` §6, kèm mã tham chiếu | Thử lại |
| Mất mạng | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Các ý đã đổi | Dữ liệu của app | Không có thì chỉ hiện "Đọc toàn văn" |

## Tiêu chí hiển thị
- Người dùng bấm nút Back của điện thoại → app thoát ra ngoài, không vào được các màn trong.

## Ghi chú
- Muốn xoá tài khoản ở bước này thì dùng trang web SCR-WEB-02; văn bản điều khoản có ghi địa chỉ.
