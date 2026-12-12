# SCR-APP-15 · Trò chuyện với AI

| | |
|---|---|
| Loại | Màn (page) |
| Mốc có mặt | M3 |
| Mã BRD | FR-ATP2-93 |
| Tính năng | FL2-65 |
| Backend | Chưa có. Thiết kế trước theo BRD, dựng khi backend có |
| Export | chưa có |

## Đi vào và đi ra
- Vào: Nút AI ở thanh điều hướng và thanh Trợ lý AI ở Trang chủ (từ M3).
- Ra: "Tạo lịch trình": Chờ tạo lịch trình, rồi So sánh phương án. "Điền biểu mẫu": Biểu mẫu chuyến đi, mang theo các mục AI đã hiểu. Báo cáo: Báo cáo nội dung. Quay lại: màn trước.

## Bố cục
Từ trên xuống:
- Thanh trên: nút quay lại, tên "Trợ lý AI" (cùng tên với thanh ở Trang chủ), nút chữ "Điền biểu mẫu" bên phải. Không có thanh điều hướng đáy.
- **Mở đầu**: nhân vật nón lá, "Bạn muốn đi đâu?", "Kể chuyến đi để AI lên lịch, hoặc hỏi về một địa điểm.", ba câu gợi ý. Chạm một câu là gửi luôn câu đó. Bàn phím không tự bật để thấy đủ ba câu.
- **Đang gõ**: có bàn phím thì ẩn nhân vật và lời chào, giữ ba câu gợi ý. Ô nhập giãn tối đa bốn dòng.
- Tin của người dùng bên phải, nền xanh, chữ trắng. Tin của AI bên trái, nền trắng, đầu tin có nón lá, "Trợ lý AI" và nút "...".
- **Thiếu mục bắt buộc** (nơi đến, ngày, ngân sách): AI nhắc lại điều đã hiểu rồi hỏi đúng một mục còn thiếu, không tự điền. Hỏi ngày thì có nút "Chọn ngày" mở lịch.
- **Đủ thông tin**: thẻ tóm tắt viền nét đứt gồm nơi đến, ngày, số người, ngân sách cả chuyến. Chạm một dòng thì sửa dòng đó. Cuối thẻ là nút "Tạo lịch trình".
- **Hỏi địa điểm**: câu trả lời ngắn, tối đa ba mục, kèm nút gợi ý bước tiếp, trong đó có "Lên lịch đi {nơi}".
- **Nơi chưa có trong app**: AI nói rõ nơi đó chưa có, hiện các điểm đến đang mở thành nút bấm.
- Nút "..." trên tin AI mở "Chép câu trả lời", "Báo cáo". Nhấn giữ tin AI cũng mở.
- Đáy màn: ô "Nhập tin nhắn", nút gửi, dòng "AI có thể sai, bạn kiểm lại trước khi đi.". Có bàn phím thì ẩn dòng này.

## Component
`AppBar`, `ChatMessage`, `Composer`, `AiMark`, `Mascot`, `ChipGroup`, `Button`, `DateRangePicker`, `Banner`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| AI đang trả lời | "Đang trả lời" và ba chấm; nút gửi đổi thành nút Dừng | Dừng |
| Lỗi | Tin AI ghi "Chưa trả lời được." Tin người dùng còn nguyên | Thử lại |
| Ngoài phạm vi | AI nói rõ chỉ giúp lập chuyến đi và hỏi đáp địa điểm | Không có |
| Mất mạng | Ô nhập khoá, "Cần có mạng để trò chuyện." | Thử lại |
| Đang tải | Khung xương đúng hình khối của màn, hiện khi chờ quá 300 ms | Không có |

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Tóm tắt chuyến | AI đọc từ câu chat, người dùng duyệt | Thiếu nơi đến, ngày, ngân sách thì hỏi; thiếu số người thì ghi "Chưa chọn", không đoán |
| Điểm đến đang mở | `GET /trip/destinations` | Không tải được thì không hiện nút |

## Tiêu chí hiển thị
- Người dùng gõ "Đà Lạt 3 ngày, 2 người, 5 triệu" → AI chỉ hỏi ngày đi, không hỏi lại nơi đến, số người, ngân sách.
- Người dùng chọn xong ngày đi → thấy thẻ tóm tắt đủ bốn dòng và nút "Tạo lịch trình" mà không cần cuộn.
- Người dùng chỉ trò chuyện mà chưa bấm "Tạo lịch trình" → chưa có chuyến nào được tạo.
- Người dùng hỏi "Phú Quốc 4 ngày" → AI nói chưa có Phú Quốc và đưa các nơi đang có.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| SCR-APP-15 | Khung chính |
| SCR-APP-15b | Đang gõ |
| SCR-APP-15c | AI đang trả lời |
| SCR-APP-15d | AI hỏi mục còn thiếu |
| SCR-APP-15e | Đủ thông tin, chờ tạo |
| SCR-APP-15f | Hỏi địa điểm |
| SCR-APP-15g | Nơi chưa có trong app |
| SCR-APP-15h | Mở tuỳ chọn câu trả lời |

## Ghi chú
- Câu trả lời mẫu trong mockup là chữ minh hoạ. Giờ mở cửa, giá, đánh giá chỉ nêu khi backend có dữ liệu; không có thì ghi "chưa xác định".
- Hỏi đáp địa điểm chờ phiếu CR (DQ-32). Lưu lại cuộc trò chuyện cũ chưa có quyết định (DQ-34).
- Không có nút micro: nói thay gõ dùng micro sẵn trên bàn phím.
