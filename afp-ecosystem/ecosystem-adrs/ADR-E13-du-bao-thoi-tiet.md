# ADR-E13: Nguồn dự báo thời tiết

**Status**: Proposed · **Scope**: afp-backend (`integrations/weather`) · trợ lý La Cà ở Trang chủ · chính sách quyền riêng tư
**Người quyết**: Sang (P1) · **Đối trọng**: Bình (Backend TL) · **Chặn**: phần thời tiết của [CR-011](../cr/CR-011-tro-ly-la-ca.md); sau này RD-66 (thời tiết hôm nay)

> Soạn 21/12/2026. Chưa có code nào gọi nguồn này. Nối thật bằng một TASK riêng sau khi Sang duyệt.

## Context

- Phạm vi "B rút gọn" của CR-011 có tra thời tiết ở Trang chủ. Hiện La Cà chỉ nói mức thường gặp theo mùa.
- FL-24 Thời tiết là GĐ3 trong ECOSYSTEM-PRD ⇒ duyệt ADR này là cho phép kéo phần dự báo ngắn hạn lên trước.
- Dịch vụ ngoài chỉ gọi từ Backend (ECOSYSTEM-PRD), sau interface và có bản giả (ADR-E07).
- Đồ án, không phát hành thương mại, không thuê bao, không quảng cáo.
- Chỉ cần dự báo theo ngày cho các điểm đến trong dữ liệu; toạ độ điểm đến là dữ liệu công khai, không phải vị trí người dùng.

## Options

| Tiêu chí | A. Open-Meteo | B. OpenWeather One Call | C. Google Weather API |
|---|---|---|---|
| Khoá, thẻ thanh toán | Không cần | Cần khoá và thẻ | Cần khoá, dự án có thanh toán |
| Miễn phí | Dưới 10.000 lần/ngày, 5.000/giờ, 600/phút, **chỉ phi thương mại** | 1.000 lần/ngày, vượt thì tính tiền | Theo bảng giá SKU, chưa xác nhận được con số |
| Số ngày dự báo | 16 (đã gọi thử) | 8 | Chưa kiểm |
| Có dữ liệu Việt Nam | Có: gọi thử Đà Nẵng 21/12/2026 trả đủ 16 ngày | Chưa thử (chưa có khoá) | Chưa kiểm |
| Ghi nguồn | Bắt buộc, CC BY 4.0 | Theo điều khoản của họ | Theo điều khoản của họ |
| Cam kết phục vụ | Không có ở bản miễn phí | Có ở gói trả phí | Có |

Nguồn, đọc 21/12/2026: [Open-Meteo Terms](https://open-meteo.com/en/terms), [Open-Meteo Pricing](https://open-meteo.com/en/pricing), [OpenWeather price](https://openweathermap.org/price), [Google Weather usage and billing](https://developers.google.com/maps/documentation/weather/usage-and-billing).

## Decision (đề xuất)

Chọn **A, Open-Meteo**.

1. Adapter `WeatherSource` trong `integrations/weather`, gọi REST bằng `RestClient` có sẵn, không thêm thư viện. `INTEGRATION_WEATHER=mock|open-meteo`.
2. Mỗi lần gọi lấy đủ 16 ngày của một điểm đến: mã thời tiết, nhiệt độ cao nhất và thấp nhất, lượng mưa, xác suất mưa. Chỉ gửi toạ độ điểm đến; không gửi câu hỏi, tài khoản hay vị trí người dùng.
3. Giữ kết quả trong bộ nhớ 3 giờ theo điểm đến. Một ngày tối đa 8 lần gọi mỗi điểm đến, dưới xa hạn mức. Cần thiết vì giới hạn tính theo địa chỉ IP, mà hosting có thể dùng chung IP ra.
4. La Cà chỉ tra khi câu hỏi nói tới thời tiết và nhận ra điểm đến. Số liệu đưa vào dữ liệu gửi AI; AI chỉ được dùng đúng các số đó.
5. Ngày ngoài 16 ngày tới, hoặc gọi lỗi, quá 5 giây ⇒ nói chưa có dự báo, vẫn trả lời mức thường gặp theo mùa. Không bịa số.
6. Câu trả lời dùng dự báo kèm thời điểm lấy; App hiện "Dự báo: Open-Meteo" có liên kết. Contract thêm field cho phần này trong TASK nối thật.

## Consequences

- Tốt: không tốn tiền, không thêm khoá bí mật, đủ ngày cho phần lớn chuyến sắp đi.
- Phải chấp nhận: không có cam kết phục vụ; ngày càng xa càng kém chắc; App phải ghi nguồn.
- Nếu sản phẩm có thuê bao, quảng cáo hoặc thu tiền thì không còn được dùng bản miễn phí.
- Việc phát sinh khi duyệt: `assistant-api.md` thêm nguồn dự báo, TASK nối thật, trang chính sách quyền riêng tư ghi tên nguồn.

## Revisit khi

- App có thu tiền hoặc quảng cáo.
- Làm RD-66 (theo giờ) hoặc đẩy cảnh báo mưa: số lần gọi tăng.
- Bị chặn vì dùng chung IP.
