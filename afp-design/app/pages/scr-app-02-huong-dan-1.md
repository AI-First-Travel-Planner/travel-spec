# SCR-APP-02 · Hướng dẫn 1

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | [HỆ THỐNG]; FR-ATP2-05 |
| Tính năng | FL2-04 |
| Backend | Không cần |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Lần mở app đầu tiên, sau Splash.
- Ra: Tiếp: Hướng dẫn 2.

## Bố cục
Từ trên xuống:
- Ảnh lớn Vũng Tàu chiếm nửa trên. Tiêu đề: "Kể chuyến đi bạn muốn". Một câu: "Chọn nơi đến, ngày đi, số người và ngân sách."
- Ba chấm vị trí, nút chính "Tiếp".

## Component
`Button`, `Mascot`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mất mạng | Dùng được bình thường, ảnh nằm sẵn trong app | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Ảnh, chữ | Đóng gói trong app | Không áp dụng |

## Tiêu chí hiển thị
- Người dùng vuốt sang trái hoặc bấm "Tiếp" → sang Hướng dẫn 2.
- Người dùng đi hết ba màn rồi mở lại app → không thấy lại ba màn này.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-02 | Khung chính |

## Ghi chú
- Không hỏi sở thích ở ba màn hướng dẫn (FR-ATP2-05).
