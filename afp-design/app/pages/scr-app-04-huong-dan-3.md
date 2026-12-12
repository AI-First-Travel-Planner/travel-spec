# SCR-APP-04 · Hướng dẫn 3

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-05 |
| Tính năng | FL2-04 |
| Backend | Không cần |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Hướng dẫn 2.
- Ra: Bắt đầu: Đăng nhập. Back: Hướng dẫn 2.

## Bố cục
Từ trên xuống:
- Cùng bố cục Hướng dẫn 1.
- Hình lịch Ngày 1 nền liền, không nón lá, không bấm được; dòng giữa nhấc lên, giờ cũ gạch ngang, giờ mới in đậm, có biểu tượng cây bút. Không vẽ kéo thả. Tiêu đề: "Bạn chọn, bạn sửa". Một câu: "Đổi giờ, đổi nơi, đổi quán lúc nào cũng được."
- Nút chính "Bắt đầu".

## Component
`Button`, `ActivityRow`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mất mạng | Dùng được bình thường | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Cờ đã xem hướng dẫn | Lưu trên máy (không nhạy cảm) | Không có thì coi như chưa xem |

## Tiêu chí hiển thị
- Người dùng bấm "Bắt đầu" → sang Đăng nhập và app ghi nhớ đã xem.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-04 | Khung chính |
