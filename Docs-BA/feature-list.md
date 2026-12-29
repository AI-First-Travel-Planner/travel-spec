# Feature List — AI Travel Planner

**Mục đích:** Danh mục phạm vi theo module → feature, làm đầu vào cho SOW, PRD và Design Spec.
**Phiên bản:** v2.3 — 28/10/2026 · thay v2.2.
**Căn cứ:** [BRD v0.9](./BRD-ai-travel-planner.md) · [Solution Direction & Master Plan v1.3](./master-plan.md) · quyết định của chủ dự án ngày 22/10/2026, 23/10/2026 và 26/10/2026.

## 1. Cách đọc

- **Feature ID** giữ nguyên từ bản 15/10/2026 (FL-01 đến FL-33). Feature mới bắt đầu từ FL-34. Không đánh lại số.
- **Mã BRD-ATP** là các yêu cầu và quy tắc trong BRD phục vụ feature này. Chi tiết, tiêu chí nghiệm thu và nguồn nằm ở BRD.
- **Giai đoạn (GĐ):** sản phẩm triển khai qua 3 giai đoạn nối tiếp. Cả 3 giai đoạn đều thuộc phạm vi cam kết trong SOW.
  - **GĐ1 (cổng M1 12/11/2026):** bản đầu. Mục tiêu số một: AI tạo được lịch trình cho chuyến đi trên 6 điểm đến. Kết thúc ở cổng M1. GĐ1 và GĐ2 phân phối bản thử ngoài Google Play (APK cài trực tiếp).
  - **GĐ2 (cổng M2 26/11/2026):** mở rộng trên dữ liệu lịch trình đã có. Kết thúc ở cổng M2.
  - **GĐ3 (cổng M3 10/12/2026):** cần quyền vị trí, dữ liệu cộng đồng hoặc phân quyền nhóm; phát hành trên Google Play (FL-34). Kết thúc ở cổng M3.
  - Giai đoạn sau chỉ bắt đầu khi giai đoạn trước đạt cổng.
- **Trạng thái phạm vi:** Trong phạm vi (GĐ1, GĐ2 hoặc GĐ3) / Ngoài phạm vi.
- **MoSCoW** là thứ tự ưu tiên trong từng giai đoạn. Khi trễ, feature ưu tiên thấp được chuyển sang giai đoạn sau bằng Change Request. GĐ1 theo quyết định ngày 22/10/2026; GĐ2, GĐ3 theo mức ưu tiên ở requirements.md (High → Must, Medium → Should, Low → Could).

## 2. Module

| Mã | Module | Giai đoạn | Feature |
|---|---|---|---|
| M1 | Tài khoản và hồ sơ | GĐ1 | FL-01, FL-02, FL-03 |
| M2 | Tạo chuyến đi | GĐ1 | FL-04, FL-05, FL-06 |
| M3 | Lập lịch trình AI | GĐ1 | FL-07 đến FL-14, FL-30 |
| M4 | Lưu và chỉnh sửa lịch trình | GĐ1 (FL-19, FL-21: GĐ2) | FL-15, FL-16, FL-19, FL-20, FL-21 |
| M5 | Bản đồ và thứ tự điểm đến | GĐ1 (FL-22, FL-37: GĐ2) | FL-17, FL-18, FL-22, FL-37 |
| M6 | Gợi ý thời gian thực | GĐ3 | FL-23, FL-24 |
| M7 | Mạng xã hội | GĐ3 | FL-25 |
| M8 | Gợi ý từ lịch trình cộng đồng | GĐ3 | FL-26 |
| M9 | Chuyến đi nhóm | GĐ3 | FL-27 |
| M10 | Chi tiêu thực tế | GĐ2 | FL-28 |
| M11 | Thông báo | GĐ2 | FL-29 |
| M12 | Phát hành và tuân thủ | GĐ1 (FL-34: GĐ3) | FL-34, FL-35, FL-36 |
| M13 | Chất lượng, bảo mật, vận hành | GĐ1 | FL-31, FL-32, FL-33 |

## 3. Feature List

| Feature ID | Module | Tính năng | Người dùng | Mô tả mức cao | Mã BRD-ATP | Trạng thái phạm vi | MoSCoW | Giai đoạn | Dependency | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|---|
| FL-01 | M1 | Tài khoản và đăng nhập | Du khách | Đăng ký và đăng nhập bằng email, mật khẩu hoặc Google; đăng xuất; xác minh email khi đăng ký bằng email; đặt lại mật khẩu qua email; xác nhận 18+ và đồng ý điều khoản khi đăng ký. | BR-ATP-01; FR-ATP-01, 02, 03, 06, 07, 08, 111; BRULE-ATP-41 | Trong phạm vi | Must (Google, xác minh email: Should) | GĐ1 | Dịch vụ gửi email; Google Sign-In | Nhà cung cấp email chọn ở PRD |
| FL-02 | M1 | Hồ sơ du lịch tuỳ chọn | Người dùng đã đăng nhập | Tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích; mọi trường được để trống. | BR-ATP-01; FR-ATP-04, 05; SR-ATP-01; BRULE-ATP-27 | Trong phạm vi | Must | GĐ1 | FL-01 | Tuỳ chọn của chuyến đi thắng hồ sơ |
| FL-03 | M1 | Xoá tài khoản và dữ liệu | Người dùng đã đăng nhập | Xoá vĩnh viễn trong ứng dụng (dữ liệu đang dùng xoá ngay) và qua trang web (email và mã xác minh, xử lý thủ công tối đa 7 ngày); bản sao lưu và nhật ký xoá trong tối đa 30 ngày. | FR-ATP-09, 110; BRULE-ATP-42, 49 | Trong phạm vi | Must | GĐ1 | FL-01; trang web xoá tài khoản | Yêu cầu bắt buộc của Google Play; ứng dụng nói rõ hạn 30 ngày trước khi người dùng xác nhận xoá |
| FL-04 | M2 | Thông tin chuyến đi bắt buộc | Người dùng đã đăng nhập | Một hoặc nhiều điểm đến tại Việt Nam (tối đa 5 và không vượt số ngày), ngày đi, ngày về (tối đa 14 ngày lịch), tổng ngân sách lớn hơn 0; nhiều điểm đến thì hệ thống tự chia ngày, mỗi điểm đến ít nhất 1 ngày. | BR-ATP-10; FR-ATP-10; BRULE-ATP-03, 08, 24, 25, 26, 43, 44 | Trong phạm vi | Must | GĐ1 | FL-35 (danh mục điểm đến) | Điểm đến là địa danh du lịch, không theo đơn vị hành chính |
| FL-05 | M2 | Thông tin tuỳ chọn và dữ liệu thiếu | Người dùng đã đăng nhập | Giờ đi, giờ về, số người (1–20), sở thích, phương tiện được bỏ trống; hệ thống vẫn lập lịch theo quy tắc dữ liệu thiếu. | BR-ATP-10; FR-ATP-11, 13; BRULE-ATP-05, 06, 07, 29 | Trong phạm vi | Must | GĐ1 | FL-02; dữ liệu đánh giá địa điểm | Thiếu số người: tạm tính 1 người và nhắc |
| FL-06 | M2 | Phân tích yêu cầu chuyến đi | Hệ thống | Gộp thông tin chuyến đi và hồ sơ làm đầu vào lập lịch; không tự đổi dữ liệu người dùng nhập. | FR-ATP-12 | Trong phạm vi | Must | GĐ1 | FL-04, FL-05 | — |
| FL-07 | M3 | Sinh và so sánh phương án | Người dùng lập chuyến đi | Tối đa 3 phương án theo ngày, kể cả phương án thay thế; ba phương án là ba nhịp đi (Khám phá nhiều, Vừa phải, Thong thả), thứ tự cố định, mỗi phương án nêu chi phí so với ngân sách; hoạt động có giờ nằm trong 08:00–21:00 (07:00–22:00 khi bật chế độ lịch trải cả ngày, mặc định tắt) và mỗi ngày có ít nhất 1 hoạt động có giờ; chỉ lưu phương án được chọn; người dùng báo được phương án không phù hợp. | BR-ATP-20; FR-ATP-20, 29; SR-ATP-20; OBJ-ATP-02; BRULE-ATP-04, 10, 17, 18, 45, 51, 53 | Trong phạm vi | Must | GĐ1 | Dịch vụ AI; FL-06, FL-14 | AI đề xuất; mục tiêu số một của GĐ1 |
| FL-08 | M3 | Phương án thay thế | Người dùng lập chuyến đi | Khi không có phương án hợp lệ, trả phương án ít vi phạm giờ mở cửa nhất, rồi ít trùng giờ nhất, kèm danh sách vi phạm. | FR-ATP-26; BRULE-ATP-34 | Trong phạm vi | Should | GĐ1 | FL-07 | Tính trong tối đa 3 phương án; AI đề xuất |
| FL-09 | M3 | Phương tiện và chặng di chuyển | Người dùng lập chuyến đi | Liên tỉnh: máy bay, tàu hoả, xe khách, ô tô; nội thành: đi bộ, xe máy, taxi hoặc xe công nghệ, ô tô. Dữ liệu thiếu ghi "chưa xác định". | FR-ATP-21; BRULE-ATP-07, 32, 33 | Trong phạm vi | Must | GĐ1 | Dịch vụ bản đồ và tuyến đường | Chặng thiếu dữ liệu không làm phương án mất hợp lệ |
| FL-10 | M3 | Gợi ý lưu trú | Người dùng lập chuyến đi | 3 lựa chọn mỗi điểm đến, nơi có giá xếp trước, rồi theo mức phù hợp, đánh giá. | FR-ATP-22; BRULE-ATP-28, 50 | Trong phạm vi | Should | GĐ1 | Dữ liệu lưu trú | AI đề xuất |
| FL-11 | M3 | Gợi ý điểm tham quan | Người dùng lập chuyến đi | Xếp theo mức phù hợp sở thích rồi theo đánh giá; thiếu thời lượng thì vào "gợi ý chưa xếp giờ". | FR-ATP-23; BRULE-ATP-19, 28, 39, 50 | Trong phạm vi | Must | GĐ1 | Dữ liệu địa điểm | AI đề xuất |
| FL-12 | M3 | Gợi ý ăn uống | Người dùng lập chuyến đi | 3 lựa chọn mỗi ngày; phân biệt thông tin thiếu với giá trị bằng không. | FR-ATP-24; BRULE-ATP-28, 50 | Trong phạm vi | Should | GĐ1 | Dữ liệu nhà hàng | AI đề xuất |
| FL-13 | M3 | Ước tính chi phí | Người dùng lập chuyến đi | Tổng và các nhóm có dữ liệu, tính bằng VND theo công thức phòng, bữa, vé, xe (BRULE-ATP-46); dự phòng 10% làm tròn lên bội 1.000 VND; nêu phần vượt ngân sách và các khoản "chưa gồm". | BR-ATP-20; FR-ATP-25; BRULE-ATP-02, 11, 14, 17, 37, 38, 46, 47 | Trong phạm vi | Must | GĐ1 | Dữ liệu giá | Ngân sách là giới hạn mềm; đổi ngân sách hoặc số người thì tính lại chi phí và số tiền vượt |
| FL-14 | M3 | Giờ mở cửa và thời lượng | Hệ thống | Không xếp ngoài giờ mở cửa đã biết; thiếu giờ mở cửa thì cảnh báo; thiếu thời lượng thì không vào lịch có giờ. | FR-ATP-28, 55; BRULE-ATP-13, 19, 39 | Trong phạm vi | Must | GĐ1 | Dữ liệu giờ mở cửa, thời lượng | Độc lập với GPS và thời tiết |
| FL-15 | M4 | Lưu, mở lại, chọn lịch trình | Người dùng đã đăng nhập | Lưu chuyến đi và phương án đã chọn tới khi người dùng xoá; sửa, xoá chuyến đi; mở lại trên mọi thiết bị khi đăng nhập. Đổi ngày, điểm đến hoặc thứ tự điểm đến khi đã có lịch trình thì giữ lịch cũ, cảnh báo không khớp và gợi ý tạo lại. | BR-ATP-30; FR-ATP-34; BRULE-ATP-09, 18, 36, 48 | Trong phạm vi | Must | GĐ1 | FL-01, FL-07 | Không đồng bộ offline hay thời gian thực giữa nhiều thiết bị |
| FL-16 | M4 | Chỉnh sửa thủ công | Người dùng có lịch trình | Thêm, xoá, đổi thứ tự, đổi giờ hoạt động; đánh dấu hoạt động cố định. Chồng giờ thì cảnh báo, không chặn. | BR-ATP-30; FR-ATP-30, 35; BRULE-ATP-12, 35 | Trong phạm vi | Must (đánh dấu cố định: Could) | GĐ1 | FL-15 | — |
| FL-17 | M5 | Bản đồ và tuyến đường | Người dùng có lịch trình | Hiện địa điểm và tuyến theo thứ tự lịch trình; thiếu toạ độ hoặc tuyến thì báo thiếu dữ liệu. | BR-ATP-40; FR-ATP-40, 41 | Trong phạm vi | Must | GĐ1 | Dịch vụ bản đồ và tuyến đường | — |
| FL-18 | M5 | Thứ tự điểm đến | Người dùng có lịch trình | Đề xuất thứ tự các điểm đến của chuyến đi và cho người dùng sửa. | FR-ATP-45 | Trong phạm vi | Should | GĐ1 | Dịch vụ tuyến đường | Tối ưu mọi điểm dừng tách thành FL-37; AI đề xuất |
| FL-19 | M4 | Tối ưu theo yêu cầu ("gần hơn", "rẻ hơn") | Người dùng có lịch trình | Điều chỉnh lịch trình theo mục tiêu người dùng chọn; "rẻ hơn" giữ nguyên ngày đi và sở thích chính. | FR-ATP-32; BRULE-ATP-16 | Trong phạm vi | Should | GĐ2 | FL-13, FL-21 | AI đề xuất |
| FL-20 | M4 | Tạo lại lịch trình | Người dùng có chuyến đi | Tạo lại toàn bộ phương án sau khi đổi thông tin chuyến đi, giữ hoạt động đã sửa tay hoặc cố định. | FR-ATP-33, 35; BRULE-ATP-01, 15 | Trong phạm vi | Could | GĐ1 | FL-07, FL-16 | AI đề xuất |
| FL-21 | M4 | Chatbot chỉnh lịch | Người dùng có lịch trình | Sửa lịch trình bằng câu nói thông thường; không làm được thì giữ nguyên và báo người dùng. | SR-ATP-30; FR-ATP-31 | Trong phạm vi | Must | GĐ2 | Dịch vụ AI; FL-16 | AI đề xuất |
| FL-22 | M5 | Offline | Người dùng đã tải lịch trình | Xem lịch trình đã tải khi mất mạng; giữ thay đổi và đồng bộ khi có mạng lại. | SR-ATP-43; FR-ATP-43, 44; NFR-ATP-04 | Trong phạm vi | Should | GĐ2 | FL-15 | Đồng bộ thiết bị ↔ máy chủ, không phải nhiều thiết bị |
| FL-23 | M6 | GPS, gợi ý gần, cảnh báo trễ | Người dùng đang trong chuyến đi | Lấy vị trí trong chuyến đi đang diễn ra; gợi ý gần theo thời gian di chuyển; cảnh báo khi trễ từ 15 phút. | BR-ATP-50; SR-ATP-50; FR-ATP-50, 51, 52; NFR-ATP-02; BRULE-ATP-20, 21, 23 | Trong phạm vi | Should | GĐ3 | Quyền vị trí; dịch vụ tuyến đường | Chu kỳ lấy vị trí nền: Q-07; AI đề xuất |
| FL-24 | M6 | Thời tiết và đề xuất thay thế | Người dùng có lịch trình | Dự báo thời tiết; đề xuất hoạt động thay thế khi xác suất mưa từ 60%. | BR-ATP-50; FR-ATP-53, 54; BRULE-ATP-22 | Trong phạm vi | Should | GĐ3 | Dịch vụ thời tiết | AI đề xuất |
| FL-25 | M7 | Chia sẻ, lưu, đánh giá nội dung | Người dùng cộng đồng | Đăng chuyến đi, lưu lịch trình cộng đồng, đánh giá địa điểm 1–5 sao, tương tác, báo cáo vi phạm. | BR-ATP-60; FR-ATP-60 đến 64; BRULE-ATP-60, 61, 62 | Trong phạm vi | Should (tương tác: Could) | GĐ3 | Kiểm duyệt nội dung; lưu trữ ảnh | Tiêu chí vi phạm: Q-08 |
| FL-26 | M8 | Gợi ý từ lịch trình cộng đồng | Người dùng nhận gợi ý | Truy xuất lịch trình cộng đồng tương tự và điều chỉnh theo người dùng. | BR-ATP-70; FR-ATP-70, 71; BRULE-ATP-70 | Trong phạm vi | Should | GĐ3 | FL-25 (cần dữ liệu cộng đồng) | Không tự huấn luyện mô hình; ngưỡng tương đồng: Q-30; AI đề xuất |
| FL-27 | M9 | Chuyến đi nhóm | Người tạo nhóm, thành viên | Tạo nhóm, mời thành viên, sửa cộng tác, bình chọn, chia chi phí nhóm. | BR-ATP-80; FR-ATP-80 đến 83; BRULE-ATP-80 đến 83 | Trong phạm vi | Could | GĐ3 | FL-15; phân quyền | Giải quyết xung đột: Q-09 |
| FL-28 | M10 | Chi tiêu thực tế | Người dùng có chuyến đi | Ghi khoản chi, số dư ngân sách, cảnh báo 80% và 100%. | BR-ATP-90; FR-ATP-90, 91, 92; BRULE-ATP-30 | Trong phạm vi | Should | GĐ2 | FL-13 | Tách khỏi dự toán FL-13 |
| FL-29 | M11 | Nhắc lịch trình | Người dùng có lịch trình | Nhắc 30 phút trước hoạt động theo giờ địa phương. | BR-ATP-100; FR-ATP-100; BRULE-ATP-31 | Trong phạm vi | Should | GĐ2 | Quyền thông báo; FL-15 | — |
| FL-30 | M3 | Liên kết nhà cung cấp | Người dùng xem gợi ý | Liên kết tĩnh tới trang nhà cung cấp; không đặt chỗ, không thanh toán, không theo dõi lượt bấm, không affiliate. | FR-ATP-27 | Trong phạm vi | Could | GĐ1 | Dữ liệu địa điểm có đường dẫn | — |
| FL-31 | M13 | Bảo mật và quyền riêng tư | Người dùng | Đăng ký có xác nhận đủ 18 tuổi và đồng ý điều khoản; mật khẩu từ 8 ký tự, không lưu dạng đọc được; khoá đăng nhập bằng mật khẩu 15 phút sau 5 lần sai; bí mật trên thiết bị được bảo vệ; dữ liệu ngoài được gắn nhãn ước tính; chính sách quyền riêng tư công khai, mở được từ trong ứng dụng. | FR-ATP-111; NFR-ATP-01, 03, 05, 06, 07; TR-ATP-04 | Trong phạm vi | Must | GĐ1 | Luật 91/2025/QH15 (Q-19) | — |
| FL-32 | M13 | Hiệu năng và độ sẵn sàng | Người dùng | Thao tác thông thường p95 < 2 giây; tạo lịch trình p95 < 60 giây; máy chủ sẵn sàng 99,5% mỗi tháng sau khi công khai trên Google Play. | NFR-ATP-10, 11, 12; OBJ-ATP-10, 30 | Trong phạm vi | Must | GĐ1 | Môi trường đo; giám sát vận hành | Đo 100 lần, loại lần dịch vụ ngoài báo lỗi; mức 99,5% đo từ tháng đầu sau khi công khai, không thuộc UAT cổng M1 |
| FL-33 | M13 | Đánh giá chất lượng phương án | Chủ dự án, 2 người đánh giá | Ít nhất 2/3 phương án hiển thị phù hợp, trên bộ 20 chuyến đi mẫu. | NFR-ATP-20; OBJ-ATP-01, 20 | Trong phạm vi | Must | GĐ1 | FL-35 (dữ liệu 6 điểm đến) | Bộ kiểm thử ở BRD mục 16 |
| FL-34 | M12 | Phát hành Google Play | Chủ dự án | Khai báo an toàn dữ liệu; nộp xin production; công khai sau khi Google duyệt. | TR-ATP-01, 05 | Trong phạm vi | Must | GĐ3 | Tài khoản nhà phát triển cá nhân; FL-03; FL-07; FL-31 | Điều kiện ngoài của Google, không phải hạng mục của dự án: tài khoản cá nhân mới phải chạy 12 người thử × 14 ngày liên tục trước khi xin production, mở chậm nhất 26/11/2026 để kịp nộp ở cổng M3; công khai không gắn ngày |
| FL-35 | M12 | Dữ liệu 6 điểm đến | Hệ thống | Dữ liệu địa điểm cho Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu. | TR-ATP-02; BRULE-ATP-08 | Trong phạm vi | Must | GĐ1 | Nguồn dữ liệu địa điểm (chọn ở PRD) | Mỗi điểm đến tạo được ít nhất 1 phương án hợp lệ |
| FL-36 | M12 | Hướng dẫn người dùng mới | Người dùng mới | Hướng dẫn ngay lần đầu mở ứng dụng. | TR-ATP-03 | Trong phạm vi | Should | GĐ1 | FL-04 | — |
| FL-37 | M5 | Tối ưu mọi điểm dừng | Người dùng có lịch trình | Sắp lại thứ tự mọi điểm dừng để giảm thời gian hoặc chi phí; nêu ước tính trước/sau cho mục tiêu đã chọn. | FR-ATP-42 | Trong phạm vi | Should | GĐ2 | FL-18; dịch vụ tuyến đường | Tách từ FL-18 ngày 23/10/2026; AI đề xuất |

## 4. Tổng hợp phạm vi

| Giai đoạn | MoSCoW | Feature | Số feature |
|---|---|---|---|
| GĐ1 | Must | FL-01 đến 07, 09, 11, 13 đến 17, 31, 32, 33, 35 | 18 |
| GĐ1 | Should | FL-08, 10, 12, 18, 36 | 5 |
| GĐ1 | Could | FL-20, 30 (và đánh dấu hoạt động cố định trong FL-16) | 2 |
| GĐ2 | Must | FL-21 | 1 |
| GĐ2 | Should | FL-19, 22, 28, 29, 37 | 5 |
| GĐ3 | Must | FL-34 | 1 |
| GĐ3 | Should | FL-23, 24, 25, 26 | 4 |
| GĐ3 | Could | FL-27 | 1 |
| **Tổng** | | | **37** (GĐ1: 25 · GĐ2: 6 · GĐ3: 6) |

## 5. Ranh giới feature

- **FL-04, 05, 06:** nhập dữ liệu, xử lý dữ liệu thiếu và phân tích yêu cầu là 3 phần nối tiếp trong một luồng.
- **FL-07 và FL-08:** phương án thay thế tính trong tối đa 3 phương án, không phải ngoại lệ riêng.
- **FL-08 và FL-14:** phương án thay thế xử lý vi phạm ràng buộc; FL-14 xử lý dữ liệu đầu vào bị thiếu.
- **FL-13 và FL-28:** dự toán trước chuyến đi (GĐ1) tách khỏi ghi nhận chi tiêu thực tế (GĐ2).
- **FL-14 và FL-24:** giờ mở cửa và thời lượng khi lập lịch không phụ thuộc GPS hay thời tiết.
- **FL-17, FL-18, FL-37:** hiển thị bản đồ và tuyến (GĐ1, Must), thứ tự điểm đến (GĐ1, Should), tối ưu mọi điểm dừng (GĐ2) là 3 feature khác nhau.
- **FL-15, 16, 20, 21:** lưu, sửa tay, tạo lại và chatbot là 4 hành vi khác nhau; chatbot ở GĐ2.
- **FL-22 và FL-15:** offline đồng bộ giữa thiết bị và máy chủ; không đồng bộ offline hay thời gian thực giữa nhiều thiết bị. Lịch trình lưu trên máy chủ nên mở được trên mọi thiết bị khi đăng nhập.
- **FL-07, FL-31 và FL-34:** nút báo phương án AI (FR-ATP-29) thuộc FL-07 và ở GĐ1, vì đây là chức năng của lập lịch AI và là điều kiện chính sách nội dung AI của Google Play khi phát hành. Xác nhận 18+, mật khẩu, khoá đăng nhập và chính sách quyền riêng tư (TR-ATP-04) thuộc FL-31, ở GĐ1. FL-34 chỉ còn khai báo an toàn dữ liệu và nộp xin production, ở GĐ3. Không có feature mới.
- **FL-25 và FL-26:** FL-26 chỉ dùng nội dung công khai do FL-25 tạo ra.

## 6. Thông tin còn thiếu

| Mã | Nội dung | Ảnh hưởng |
|---|---|---|
| Q-07 | Chu kỳ lấy vị trí nền — trước khi viết PRD GĐ3 | FL-23 |
| Q-08 | Tiêu chí nội dung vi phạm, thời hạn xử lý — trước khi viết PRD GĐ3 | FL-25 |
| Q-09 | Quyền giải quyết xung đột, lịch sử phiên bản — trước khi viết PRD GĐ3 | FL-27 |
| Q-30 | Ngưỡng tương đồng, quy tắc xếp hạng — trước khi viết PRD GĐ3 | FL-26 |
| Q-19 | Nghị định hướng dẫn của Luật 91/2025/QH15 | FL-31, FL-23, FL-25 |
| PRD | Chọn nhà cung cấp AI, bản đồ, dữ liệu địa điểm, email, thông báo đẩy, thời tiết, lưu trữ ảnh | FL-01, 07 đến 14, 17, 24, 25, 29, 35 |

## 7. Lịch sử thay đổi

**v2.3 hiệu chỉnh (28/12/2026)**
- FL-10: nơi lưu trú có giá xếp trước (BRULE-ATP-28, TASK-141). Bình chốt 28/12/2026, chờ Sang duyệt qua PR travel-spec #171.

**v2.3 hiệu chỉnh (27/12/2026)**
- FL-07: ba phương án là ba nhịp đi, thứ tự cố định, không còn xếp theo ngân sách (CR-015). Bình chốt hướng 27/12/2026, chờ Sang duyệt.

**v2.3 (28/10/2026)**
- Theo audit 28/10/2026 và quyết định 26/10/2026, 28/10/2026.
- FL-15: mở lại trên mọi thiết bị khi đăng nhập (trước đó "thiết bị đang dùng"); thêm BRULE-ATP-48.
- FL-03: sao lưu và nhật ký xoá trong tối đa 30 ngày, xoá qua web tối đa 7 ngày (BRULE-ATP-49); đóng Q-25 khỏi mục 6.
- Thêm BRULE-ATP-43, 44 (FL-04), 45, 47 (FL-07), 46, 47 (FL-13) vào mô tả và cột mã BRD.
- Thêm FR-ATP-29 (FL-07, FL-34), FR-ATP-111, NFR-ATP-06, NFR-ATP-07 (FL-31) theo BRD v0.9.
- FL-32: 99,5% không thuộc UAT cổng M1.
- Chủ dự án quyết 28/10/2026: phát hành Google Play chuyển sang GĐ3, bỏ closed testing khỏi phạm vi (TR-ATP-06 Withdrawn). FL-34 sang GĐ3, chỉ còn TR-ATP-01, 05; TR-ATP-04 sang FL-31 (GĐ1); FR-ATP-29 chỉ còn thuộc FL-07. Số feature đổi từ 26 · 6 · 5 thành 25 · 6 · 6 (tổng 37). Closed testing còn lại là điều kiện ngoài của Google, ghi ở ghi chú FL-34.
- Căn cứ đổi sang BRD v0.9 và Master Plan v1.3.

**v2.2 hiệu chỉnh (25/10/2026)**
- Đổi ngày cổng: M2 từ 19/11 thành 26/11, M3 từ 26/11 thành 10/12/2026; M1 giữ 12/11/2026. Không đổi phạm vi hay mức ưu tiên. Sang xác nhận 26/10/2026.

**v2.2 hiệu chỉnh (24/10/2026)**
- Bỏ ngày mức bước và khoảng thời gian; chỉ giữ ngày ba cổng M1 12/11, M2 19/11, M3 26/11/2026. Không đổi phạm vi hay mức ưu tiên. Sang xác nhận 26/10/2026.

**v2.2 (23/10/2026)**
- Chốt lịch: bắt đầu 23/10/2026; GĐ1 3 tuần, GĐ2 và GĐ3 mỗi giai đoạn 1 tuần. Đóng Q-12, Q-29.
- Mục tiêu số một của GĐ1 là AI tạo được lịch trình (OBJ-ATP-02, gắn vào FL-07).
- Công khai trên Google Play chuyển sang trước cổng M2; độ sẵn sàng đo từ tháng đầu sau khi công khai.

**v2.1 (23/10/2026)**
- Cả 3 giai đoạn thành phạm vi cam kết, theo mẫu SOW 3 giai đoạn có cổng nghiệm thu. Trước đó P2, P3 chỉ là đề xuất.
- Đổi nhãn P1/P2/P3 thành GĐ1/GĐ2/GĐ3.
- 11 feature GĐ2, GĐ3 có MoSCoW và mã BRD còn hiệu lực. FL-25, 26, 27 có mã BRD mới (BR-ATP-60, 70, 80; FR-ATP-60 đến 64, 70, 71, 80 đến 83).
- Tách FL-18: phần tối ưu mọi điểm dừng thành FL-37 (GĐ2).
- Thêm mã BR-ATP-01, 10, 20, 30, 40 vào feature tương ứng.
- Lịch tính từ ngày bắt đầu dự án, thay cho tính lùi từ ngày ra mắt.

**v2.0 (22/10/2026)**
- Đóng audit AUD-01 đến AUD-12 của bản 15/10/2026; quyết định ghi ở BRD mục 17.
- Thêm FL-34, 35, 36. Bỏ tham chiếu Notion; truy vết qua mã BRD-ATP.
