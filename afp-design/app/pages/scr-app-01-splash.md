# SCR-APP-01 · Splash

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG] |
| Tính năng | Không có |
| Backend | Có. `GET /account/me` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Mở app.
- Ra: Lần đầu mở: Hướng dẫn 1. Chưa đăng nhập: Đăng nhập. Còn phiên: Trang chủ. Mở từ đường dẫn mời (M3): Lời mời chuyến đi.

## Bố cục
Từ trên xuống:
- Nền xanh `color.primary`, nhân vật đội nón lá ở giữa, tên Travel Connect bên dưới.
- Không có nút. Hiện tối đa 1,2 giây khi phiên đã đọc xong; không kéo dài để khoe hiệu ứng.

## Component
`Mascot`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Chính màn này. Quá 3 giây thì thêm vòng tải nhỏ dưới tên | Không có |
| Lỗi | Vẫn vào Trang chủ nếu máy còn phiên; màn sau tự báo lỗi tải | Không có |
| Mất mạng | Như trên, không chặn ở Splash | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Phiên đăng nhập | Kho bảo mật của máy | Không có thì sang Đăng nhập |

## Tiêu chí hiển thị
- Người dùng còn phiên mở app → vào thẳng Trang chủ, không phải đăng nhập lại.
- Người dùng bật giảm chuyển động → thấy logo đứng yên, không có hiệu ứng nón rơi.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-01 | Khung chính |
| SCR-APP-01b | Chờ quá 3 giây |
