# Research Notes — AI Travel Planner Requirements

**Phạm vi:** Nghiên cứu và làm rõ bộ FR trong [`requirements.md`](./requirements.md), không lập đề án thương mại và không tạo nội dung Notion.  
**Ngày tra cứu:** 2026-10-15  
**Nguồn yêu cầu gốc:** [`../Docs/Module-baseline.md`](../Docs/Module-baseline.md)

## Kết quả nghiên cứu

### 1. Chất lượng và khả năng kiểm thử yêu cầu

SEBoK mô tả yêu cầu hệ thống là đầu vào cho kiến trúc, tích hợp và xác minh; yêu cầu cần diễn đạt đặc tính có thể đo/kiểm chứng và duy trì truy xuất về nhu cầu gốc [S1]. Vì vậy, bản FR được bổ sung tiêu chí nghiệm thu theo hành vi quan sát được, và các quy tắc chưa được baseline quyết định được ghi thành câu hỏi mở thay vì tự đặt ngưỡng.

### 2. Tài khoản và đăng nhập

OWASP khuyến nghị không lưu mật khẩu dạng văn bản thuần; dùng thuật toán băm chuyên dụng, thích ứng và có salt [S2, S3]. NIST SP 800-63B-4 là hướng dẫn xác thực có mức độ đảm bảo; phạm vi chuẩn nhắm tới nhà cung cấp thông tin xác thực trong hệ thống chính phủ, nên ở đây chỉ dùng làm tài liệu tham khảo, không xem các ngưỡng NIST là yêu cầu sản phẩm bắt buộc [S4]. Google Sign-In cần dựa trên OpenID Connect và xác minh danh tính token [S5].

### 3. Quyền vị trí và offline

Hướng dẫn Android khuyến nghị yêu cầu permission đúng ngữ cảnh, giải thích quyền cần thiết và cho ứng dụng tiếp tục hoạt động khi người dùng từ chối [S6]. Hướng dẫn offline-first của Android nhấn mạnh dữ liệu local phải phục vụ tác vụ cốt lõi, trạng thái đồng bộ giữa nguồn local và network cần được xử lý tường minh [S7]. Phỏng vấn đã chốt rằng sửa đổi đồng thời cùng một mục trong chuyến đi nhóm phải báo xung đột và cho chọn phiên bản; các quy tắc xung đột offline và lịch sử phiên bản vẫn TBD.

### 4. Định tuyến, thời tiết và dữ liệu bên ngoài

Google Routes API có thể sắp lại waypoint để tối ưu hiệu quả dựa trên thời gian di chuyển, đồng thời cân nhắc khoảng cách và số lần rẽ; đây là một ví dụ cụ thể, không phải quyết định dùng Google Maps [S8]. Tài liệu Open-Meteo mô tả dữ liệu dự báo theo chuỗi thời gian giờ, được cập nhật theo các lần chạy mô hình và có thể khác nhau về biến/độ phân giải [S9]. Do đó, yêu cầu được làm rõ theo hướng hiển thị mục tiêu tối ưu, dữ liệu ước tính, đơn vị/thời điểm và trạng thái thiếu dữ liệu thay vì cam kết độ chính xác không có căn cứ.

### 5. Bảo mật lưu trữ ứng dụng di động

OWASP MASVS tổ chức kiểm soát cho ứng dụng di động theo nhóm lưu trữ, mật mã, xác thực, mạng, nền tảng và quyền riêng tư [S10]. NFR đề xuất yêu cầu bảo vệ dữ liệu xác thực/nhạy cảm trên thiết bị; do nền tảng đã chốt là Android trước, cần cụ thể hóa kiểm soát theo Android khi lập kế hoạch kiểm thử (và bổ sung kiểm soát iOS nếu mở rộng nền tảng).

## Quyết định đã chốt trong phỏng vấn

Các quyết định này do chủ dự án lựa chọn ngày 2026-10-15 và đã được phản ánh trong tiêu chí nghiệm thu tại [`requirements.md`](./requirements.md).

| Chủ đề | Quyết định |
| --- | --- |
| Nền tảng | Android trước. |
| Vị trí nền | Chỉ theo dõi trong chuyến đi đang diễn ra để cảnh báo trễ lịch; không theo dõi ngoài chuyến đi. |
| Tiền tệ | Chỉ dùng VND. |
| Thời lượng chuyến đi | Số ngày lịch, tính cả ngày đi và ngày về. |
| Giới hạn đầu vào | Giới hạn tối đa về số ngày, số người và ngân sách chưa chốt; không tự đặt giá trị. |
| Số lịch trình gợi ý | Trả tối đa 5 phương án; nếu có ít hơn 5 phương án hợp lệ thì chỉ trả số thực có. Số lượng gợi ý khách sạn, địa điểm và nhà hàng chưa chốt. |
| Ngân sách | Tổng chi phí ước tính không vượt ngân sách người dùng nhập. |
| Địa điểm gần | Xếp theo thời gian di chuyển và phương tiện, không dùng bán kính cố định. |
| Yêu cầu “rẻ hơn” | Giảm tổng chi phí nhưng giữ nguyên ngày và các sở thích chính. |
| Cảnh báo mưa | Đề xuất thay thế hoạt động ngoài trời nếu xác suất mưa từ 60% trở lên trong khung giờ hoạt động. |
| Cảnh báo trễ | Cảnh báo khi ETA muộn hơn giờ bắt đầu ít nhất 15 phút. |
| Hoạt động cố định | Người dùng có thể đánh dấu; AI không tự di chuyển hoặc xóa hoạt động đó. |
| Giờ mở cửa | Không xếp lịch ngoài giờ mở cửa đã biết; cảnh báo nếu thiếu dữ liệu giờ mở cửa. |
| Múi giờ | Dùng múi giờ địa phương tại điểm đến cho lịch trình và thông báo. |
| Giá | Chi phí do AI đưa ra là ước tính; hiển thị nguồn/thời điểm cập nhật nếu có và nêu dữ liệu còn thiếu. |
| Đánh giá địa điểm | Thang 1–5 sao; mỗi người một review/địa điểm và được sửa/xóa review của mình. |
| Bài đăng cộng đồng | Công khai mặc định, có thể chọn riêng tư; người dùng báo cáo, quản trị viên xem xét và có thể ẩn/gỡ. |
| Chỉnh sửa nhóm | Mọi thành viên đã tham gia nhóm được chỉnh sửa; xung đột cùng mục được báo để chọn phiên bản, không ghi đè âm thầm. |
| Bình chọn | Có thể đổi phiếu đến khi trưởng nhóm đóng thủ công; hòa phiếu do trưởng nhóm quyết định. |
| Chia chi phí nhóm | Hỗ trợ chia đều, theo tỷ lệ và nhập số tiền; phần dư khi chia đều cộng vào phần của người thanh toán. |
| Cảnh báo chi phí | Cảnh báo khi đạt 80% và khi vượt 100% ngân sách. |
| Nhắc lịch | Gửi trước 30 phút theo giờ địa phương tại điểm đến. |
| Tạo lại lịch trình | Giữ hoạt động đã được chỉnh sửa thủ công/đánh dấu cố định; chỉ tạo lại phần còn lại. |
| Mục tiêu dịch vụ | API thông thường p95 < 2 giây; tạo lịch trình AI p95 < 60 giây khi nhà cung cấp bình thường; độ sẵn sàng backend 99.5% mỗi tháng, không tính bảo trì đã thông báo. |
| Chất lượng gợi ý | Ít nhất 4/5 phương án đầu trong top 5 được nhóm đánh giá phù hợp trên bộ kiểm thử gắn nhãn. |

## Điểm còn TBD

Các quyết định dưới đây vẫn cần chốt trước khi thiết kế chi tiết hoặc nghiệm thu:

1. Giới hạn tối đa số ngày, số người và ngân sách của một chuyến đi.
2. Số lượng kết quả cụ thể cho từng nhóm khách sạn, địa điểm tham quan và nhà hàng.
3. Nhà cung cấp/thứ tự ưu tiên dữ liệu bản đồ, tuyến đường, thời tiết, giờ mở cửa, giá và review; quy tắc làm mới dữ liệu và thời hạn coi dữ liệu là cũ.
4. Cách xử lý hoạt động ước tính chi phí vượt ngân sách khi không tồn tại đủ phương án hợp lệ (hiện yêu cầu tổng ước tính không vượt ngân sách).
5. Quy tắc tạo bộ kiểm thử gắn nhãn, định nghĩa “phù hợp”, thành phần đánh giá, số lượng mẫu và cách tính tỷ lệ 4/5; metric này chỉ đo được sau khi dataset được phê duyệt.
6. Cách đo p95/độ sẵn sàng, cửa sổ thống kê, thời gian loại trừ sự cố nhà cung cấp và cách phân biệt lỗi do dịch vụ bên thứ ba.
7. Chính sách thời lượng/chu kỳ lấy vị trí nền, khoảng thời gian chờ sau chuyến đi trước khi dừng, và cách ứng dụng báo rõ/nhận quyền vị trí nền trên Android.
8. Thang phân loại/căn cứ xác định review “vi phạm”, SLA quản trị viên xử lý báo cáo, và quyền riêng tư chi tiết cho từng trường dữ liệu bài đăng.
9. Quyền giải quyết xung đột chỉnh sửa nhóm khi các phiên bản được chọn khác nhau; lịch sử phiên bản/audit có cần lưu hay không.
10. Các nội dung kỹ thuật và nghiệp vụ còn thiếu trong baseline, gồm thời lượng tham quan mặc định, nguồn giá, ngân sách dự phòng, và quy tắc dự báo khi thiếu dữ liệu.

## Nguồn tham khảo

| ID | Nguồn | Nội dung sử dụng |
| --- | --- | --- |
| S1 | [SEBoK — System Requirements Definition](https://sebokwiki.org/wiki/System_Requirements_Definition) | Yêu cầu hệ thống làm căn cứ thiết kế/xác minh; đặc tính đo được và truy xuất nguồn gốc. |
| S2 | [OWASP — Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) | Hướng dẫn xác thực, định danh người dùng và điều khiển mật khẩu. |
| S3 | [OWASP — Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) | Không lưu mật khẩu dạng văn bản thuần; băm mật khẩu chuyên dụng có salt. |
| S4 | [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) | Tài liệu tham khảo về xác thực số; không coi là quy định pháp lý cho sản phẩm này. |
| S5 | [Google — OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) | Luồng Google Sign-In sử dụng OIDC và token danh tính. |
| S6 | [Android — Request runtime permissions](https://developer.android.com/training/permissions/requesting) và [Location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions) | Xin quyền theo ngữ cảnh, quyền vị trí foreground/background và xử lý khi từ chối. |
| S7 | [Android — Build an offline-first app](https://developer.android.com/topic/architecture/data-layer/offline-first) | Đọc dữ liệu local, đồng bộ với network và duy trì tính sử dụng khi mất kết nối. |
| S8 | [Google Maps Routes API — Optimize waypoint order](https://developers.google.com/maps/documentation/routes/opt-way) | Ví dụ về tối ưu thứ tự điểm dừng và các mục tiêu tuyến đường; không chốt nhà cung cấp. |
| S9 | [Open-Meteo — Weather API documentation](https://open-meteo.com/en/docs) | Dự báo thời tiết theo giờ, chu kỳ cập nhật và khác biệt về biến/độ phân giải. |
| S10 | [OWASP MASVS](https://mas.owasp.org/MASVS/) | Nhóm kiểm soát bảo mật ứng dụng di động, gồm lưu trữ, xác thực, mạng và quyền riêng tư. |
