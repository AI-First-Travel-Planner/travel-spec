# SCR-APP-17 · Lỗi tạo lịch trình

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M1 |
| Mã BRD | FR-ATP2-23 |
| Tính năng | FL2-15 |
| Backend | Có. Nguyên nhân ở `failure.code` |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Chờ tạo lịch trình.
- Ra: "Thử lại", "Vẫn thử lại": Chờ tạo lịch trình. "Đổi" ở một dòng: Biểu mẫu chuyến đi, đúng bước đó, dữ liệu còn nguyên. "Về Trang chủ": Trang chủ. "Về lịch hiện tại": Lịch trình.

## Bố cục
Từ trên xuống:
- **Nửa trên**, cùng khung với Chờ tạo lịch trình: ảnh nơi đến, nhân vật nét mặt lo đứng giữa đường chấm, tiêu đề "Chưa tạo được lịch trình", câu theo nguyên nhân. Không chỉ ra lỗi ở chặng nào vì lượt lỗi không trả `stage`.
- **Nửa dưới**: "Thông tin bạn nhập vẫn còn đủ" và ba dòng Nơi đến, Ngày đi, Số người và ngân sách, mỗi dòng có "Đổi".
- Lỗi cần đổi thông tin thì tiêu đề là "Chạm vào mục muốn đổi", dòng nên đổi có nền vàng nhạt.
- Chuyến đã có lịch thì thêm dòng "Lịch hiện tại vẫn còn nguyên."
- Chân màn cố định: một nút chính và một nút chữ, theo bảng Trạng thái. Chữ lớn thì phần giữa cuộn riêng.

## Component
`StateView`, `ListRow`, `Mascot`, `Button`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| AI lỗi | "Dịch vụ AI đang lỗi. Bạn thử lại sau ít phút nhé." | "Thử lại"; nút chữ "Về Trang chủ" |
| Quá lâu | "Lần này AI xếp lịch quá lâu. Bạn thử lại nhé." | "Thử lại"; nút chữ "Về Trang chủ" |
| Không có phương án | "Chưa có phương án nào hợp với chuyến này. Bạn thử đổi ngày hoặc nơi đến nhé." | "Đổi ngày hoặc nơi đến", mở bước 1 của biểu mẫu; nút chữ "Vẫn thử lại" |
| Thiếu dữ liệu điểm đến | "Nơi đến này chưa đủ dữ liệu để xếp lịch. Bạn thử chọn nơi khác nhé." | "Chọn nơi khác", mở bước 1 của biểu mẫu; nút chữ "Vẫn thử lại" |
| Lỗi khác | "Có lỗi khi tạo lịch trình. Bạn thử lại nhé." | "Thử lại"; nút chữ "Về Trang chủ" |
| Chuyến đã có lịch | Thêm "Lịch hiện tại vẫn còn nguyên." | Nút chữ đổi thành "Về lịch hiện tại" |
| Đang gửi lại | Nút đổi thành "Đang gửi…", gửi một lần | Không có |
| Mất mạng | "Không có kết nối mạng." | Thử lại |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Nguyên nhân | `PLANNER_AI_UNAVAILABLE`, `PLANNER_TIMEOUT`, `PLANNER_NO_OPTION`, `PLANNER_PLACE_DATA_UNAVAILABLE`, `PLANNER_INTERNAL_ERROR` | Mã lạ thì dùng câu của Lỗi khác |
| Nơi đến, ngày, số người, ngân sách | `GET /trip/trips/{id}` | Chưa nhập số người thì "Tạm tính 1 người" |

## Tiêu chí hiển thị
- Người dùng bấm "Đổi" ở Ngày đi → mở bước 2 của biểu mẫu, mọi mục khác còn nguyên.
- Người dùng đang có lịch cũ mà tạo lại bị lỗi → lịch cũ còn nguyên, có nút "Về lịch hiện tại".

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-17 | Khung chính |
| SCR-APP-17b | Chờ quá lâu |
| SCR-APP-17c | Không có phương án phù hợp |
| SCR-APP-17d | Nơi đến chưa đủ dữ liệu |
| SCR-APP-17e | Tạo lại bị lỗi, lịch cũ còn nguyên |

## Ghi chú
- App dùng câu ở bảng trên theo mã lỗi, không hiện nguyên văn `messageVi`, vì màn cần câu ngắn và chỉ rõ việc nên làm.
