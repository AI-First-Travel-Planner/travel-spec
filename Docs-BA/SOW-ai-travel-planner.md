# Phạm vi công việc (SOW) — AI Travel Planner

> **Về tài liệu này**
>
> Đây là bản Phạm vi công việc (Statement of Work, viết tắt SOW) của AI Travel Planner. Tài liệu giữ phần phạm vi tính năng, phân bổ giai đoạn, cơ sở nghiệm thu, giả định tích hợp và rủi ro. Chi phí phát triển và vận hành nằm ngoài phạm vi tài liệu này.
>
> Phạm vi tính năng lấy từ [Feature List v2.3](./feature-list.md). Yêu cầu chi tiết, quy tắc nghiệp vụ và tiêu chí nghiệm thu từng yêu cầu nằm ở [BRD v0.9](./BRD-ai-travel-planner.md). Mốc theo cổng nằm ở [Master Plan v1.3](./master-plan.md).

> **Trạng thái: Nháp v0.6 — 28/10/2026 — chờ ký.** Cổng nghiệm thu: M1 12/11/2026 · M2 26/11/2026 · M3 10/12/2026. Mục tiêu số một của Giai đoạn 1: **AI tạo được lịch trình**.

# Danh mục thuật ngữ

---

| **Thuật ngữ** | **Diễn giải** |
| --- | --- |
| **SOW (Statement of Work)** | Phạm vi công việc — tài liệu mô tả tính năng, mốc bàn giao và cơ sở nghiệm thu. |
| **Giai đoạn 1 / 2 / 3 (GĐ1 / GĐ2 / GĐ3)** | Ba đợt triển khai nối tiếp của sản phẩm. |
| **Cổng M1 / M2 / M3** | Mốc nghiệm thu đạt hoặc không đạt ở cuối GĐ1 / GĐ2 / GĐ3. Giai đoạn sau chỉ bắt đầu khi giai đoạn trước đạt cổng. |
| **UAT** | Kiểm thử nghiệm thu do chủ dự án thực hiện trên tính năng đã hoàn thành. |
| **Chuyến đi** | Một kế hoạch du lịch do người dùng tạo: một hoặc nhiều điểm đến tại Việt Nam, ngày đi, ngày về, tổng ngân sách. |
| **Điểm đến** | Một địa danh du lịch tại Việt Nam, không theo đơn vị hành chính. Ví dụ Vũng Tàu là điểm đến riêng, tách khỏi TP.HCM. |
| **Phương án** | Một lịch trình do hệ thống đề xuất; tối đa 3 phương án cho mỗi chuyến đi. |
| **Phương án hợp lệ** | Phương án đúng số ngày lịch, không chồng giờ, không có hoạt động ngoài giờ mở cửa đã biết, và mỗi ngày có ít nhất 1 hoạt động có giờ (trừ ngày di chuyển liên tỉnh và ngày đầu khi tạo sau 20:00; khi bật chế độ lịch trải cả ngày thì theo BRULE-ATP-45). |
| **Phương án thay thế** | Phương án gần nhất được trả khi không có phương án hợp lệ, kèm danh sách vi phạm. |
| **Lịch trình** | Kế hoạch theo ngày của một chuyến đi, gồm các hoạt động. Là phương án người dùng đã chọn. |
| **Hoạt động** | Một mục trong lịch trình, có ngày, giờ và địa điểm. |
| **Hồ sơ du lịch** | Tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích; mọi trường đều tuỳ chọn. |
| **Hoạt động cố định** | Hoạt động người dùng đánh dấu để hệ thống không di chuyển hoặc xoá. |
| **Gợi ý chưa xếp giờ** | Danh sách địa điểm thiếu thời lượng tham quan; người dùng tự đưa vào lịch có giờ. |
| **Ước tính chưa đủ** | Nhãn cho phương án có khoản chi phí chưa có giá. |
| **p95 (phân vị 95%)** | 95% số lần đo nằm dưới ngưỡng này. |
| **Closed testing / Production** | Bản phát hành trên Google Play chỉ người được mời cài được / bản phát hành công khai. Với tài khoản cá nhân mới, Google bắt chạy closed testing 12 người × 14 ngày liên tục trước khi xin production; đây là điều kiện ngoài của dự án, không phải tính năng hay tiêu chí cổng. |
| **Khai báo an toàn dữ liệu** | Phần khai báo trên Google Play về dữ liệu ứng dụng thu thập và cách xử lý. |
| **MoSCoW** | Thứ tự ưu tiên trong một giai đoạn: Must, Should, Could. |
| **Ngày lịch** | Cách tính số ngày chuyến đi, gồm cả ngày đi và ngày về. |
| **Liên kết nhà cung cấp** | Đường dẫn mở trang của nhà cung cấp dịch vụ bên ngoài; ứng dụng không đặt chỗ hay thu tiền. |
| **Trưởng nhóm** | Người tạo chuyến đi nhóm, đóng lượt bình chọn và quyết định khi hoà phiếu (GĐ3). |
| **Quản trị viên nội dung** | Người được chủ dự án chỉ định để xem xét báo cáo vi phạm, ẩn hoặc gỡ nội dung cộng đồng (GĐ3). |
| **Change Request (CR)** | Yêu cầu thay đổi phạm vi đã ký, có lý do, ảnh hưởng và người duyệt. |
| **Withdrawn** | Tính năng đã bỏ khỏi phạm vi; giữ mã và lý do để truy vết. |
| **Chatbot AI** | Cách sửa lịch trình bằng câu nói thông thường. |
| **Offline** | Dùng ứng dụng khi không có Internet. |

# 1. Giới thiệu và mục tiêu

---

Chủ dự án Sang xây dựng AI Travel Planner, ứng dụng Android phát hành trên Google Play, giúp du khách lập lịch trình du lịch trong nước. Tài liệu này xác định các tính năng sẽ được triển khai, cách phân bổ theo giai đoạn và cơ sở nghiệm thu.

**Vấn đề:** người tự lên lịch trình phải tra cứu nhiều nguồn riêng lẻ, dễ vượt ngân sách và nhận lịch trình không hợp với mình (BRD mục 2).

**Định vị giải pháp:** người dùng nhập điểm đến, ngày đi, ngày về và ngân sách. Hệ thống tạo tối đa 3 phương án theo ngày, tôn trọng giờ mở cửa và thời lượng tham quan, theo ba nhịp đi khác nhau, nêu rõ chi phí ước tính so với ngân sách. Ứng dụng không đặt dịch vụ hay thu tiền thay nhà cung cấp.

**Nguyên tắc vận hành: AI đề xuất, người dùng quyết định.** Hệ thống không tự thay đổi lịch trình. Mọi đề xuất chỉ có hiệu lực khi người dùng chọn áp dụng (BRULE-ATP-01).

**Mục tiêu đo được** (BRD mục 4). Mục tiêu số một của Giai đoạn 1 là AI tạo được lịch trình (OBJ-ATP-02):

| Mục tiêu | Target | Mã BRD |
| --- | --- | --- |
| **AI tạo được lịch trình** | 100% chuyến đi trong bộ 20 chuyến đi mẫu (6 điểm đến) nhận được ít nhất 1 phương án theo ngày do AI tạo | OBJ-ATP-02 |
| Gợi ý lịch trình phù hợp | ≥ 2/3 phương án hiển thị phù hợp, trung bình trên bộ 20 chuyến đi mẫu | OBJ-ATP-01 |
| Có lịch trình nhanh | Tạo lịch trình p95 < 60 giây khi nhà cung cấp AI hoạt động bình thường | OBJ-ATP-10 |
| Phương án khác nhau ở nhịp đi, đúng thứ tự | 100% lần tạo lịch trình đúng BRULE-ATP-17, BRULE-ATP-51 | OBJ-ATP-20 |
| Dùng được bất cứ lúc nào | Máy chủ sẵn sàng 99,5% mỗi tháng, từ tháng đầu sau khi công khai trên Google Play | OBJ-ATP-30 |

# 2. Tổng quan phạm vi

---

Phạm vi được tổ chức theo bốn trụ cột.

**Ứng dụng AI Travel Planner — Trải nghiệm của du khách.** Tài khoản, hồ sơ du lịch, tạo chuyến đi, lưu và sửa lịch trình, bản đồ, hướng dẫn người dùng mới; từ Giai đoạn 2 có offline, chi tiêu thực tế, nhắc lịch; Giai đoạn 3 có mạng xã hội và chuyến đi nhóm.

**Bộ máy lập lịch AI — Phần đề xuất.** Sinh phương án, phương án thay thế, gợi ý lưu trú, tham quan, ăn uống, phương tiện, ước tính chi phí, ràng buộc giờ mở cửa và thời lượng, thứ tự điểm đến; Giai đoạn 2 thêm chatbot và tối ưu; Giai đoạn 3 thêm gợi ý theo vị trí, thời tiết và lịch trình cộng đồng.

**Dữ liệu và tích hợp — Phần chạy bên dưới.** Dữ liệu địa điểm của 6 điểm đến, liên kết tới nhà cung cấp, và các dịch vụ bên thứ ba: AI, bản đồ và tuyến đường, gửi email, đăng nhập Google, thông báo đẩy, thời tiết, lưu trữ ảnh (Mục 9).

**Phát hành và vận hành — Điều kiện để ra mắt và giữ ổn định.** Phát hành trên Google Play, bảo mật và quyền riêng tư, hiệu năng và độ sẵn sàng, đánh giá chất lượng phương án.

# 3. Phân bổ theo giai đoạn

---

Dự án triển khai theo ba giai đoạn nối tiếp, mỗi giai đoạn khép lại bằng một cổng nghiệm thu có ngày cố định. Một trụ cột có thể có tính năng ở nhiều giai đoạn. Các bước bên trong giai đoạn không gắn ngày; thứ tự và điều kiện chuyển nằm ở Master Plan mục 4.

| **Giai đoạn** | **Số tính năng** | **Cổng** |
| --- | --- | --- |
| GĐ1 | 25 | M1: 12/11/2026 |
| GĐ2 | 6 | M2: 26/11/2026 |
| GĐ3 | 6 | M3: 10/12/2026 |

**Giai đoạn 1 — AI tạo được lịch trình (25 tính năng, cổng M1 ngày 12/11/2026).** Mục tiêu số một: AI tạo được lịch trình theo ngày cho chuyến đi thật trên 6 điểm đến. Luồng này được làm trước: tạo chuyến đi → AI tạo tối đa 3 phương án → chọn và lưu; sau đó là sửa tay, bản đồ và các tính năng còn lại. Bản thử được phân phối ngoài Google Play (APK cài trực tiếp); phát hành trên Google Play ở Giai đoạn 3. Đây là giai đoạn nặng nhất vì dựng toàn bộ nền của sản phẩm.

**Giai đoạn 2 — Mở rộng trên dữ liệu lịch trình đã có (6 tính năng, cổng M2 ngày 26/11/2026).** Chatbot chỉnh lịch, tối ưu theo yêu cầu, tối ưu mọi điểm dừng, offline, chi tiêu thực tế, nhắc lịch. Các tính năng này dùng lại tài khoản, chuyến đi và lịch trình của Giai đoạn 1 và không cần quyền thiết bị mới ngoài thông báo.

**Giai đoạn 3 — Theo hoàn cảnh và cộng đồng (6 tính năng, cổng M3 ngày 10/12/2026).** GPS, gợi ý gần và cảnh báo trễ; thời tiết; mạng xã hội; gợi ý từ lịch trình cộng đồng; chuyến đi nhóm; phát hành trên Google Play (nộp xin production đến hết ngày cổng M3, công khai sau khi Google duyệt). Các tính năng này cần quyền vị trí nền, kiểm duyệt nội dung hoặc phân quyền nhóm.

Dữ liệu tài khoản, chuyến đi và lịch trình được thiết kế từ Giai đoạn 1 để Giai đoạn 2 và 3 dùng lại; nếu không, phải sửa dữ liệu Giai đoạn 1 trước khi làm giai đoạn sau (BRD mục 13).

# 4. Phạm vi chi tiết theo trụ cột

---

Mỗi tính năng dưới đây ghi rõ ba điều: ai là người dùng, người đó làm được gì, và kết quả nhận lại. Tính năng được nhóm theo giai đoạn, trong mỗi giai đoạn nhóm theo trụ cột. Mã `SOW-xx` dùng để truy vết sang Feature List và BRD (Mục 12).

> **AI đề xuất, người dùng quyết định**
>
> - Các tính năng mang nhãn **`AI đề xuất`** là nơi AI trực tiếp sinh phương án, gợi ý hoặc thay đổi đề xuất cho người dùng.
> - Không đề xuất nào tự thay đổi lịch trình. Người dùng chọn phương án, chọn áp dụng gợi ý, và luôn sửa tay được (BRULE-ATP-01).
> - Hệ thống không đoán khi thiếu dữ liệu: ghi "chưa xác định", "chưa gồm", "ước tính chưa đủ" hoặc đưa vào "gợi ý chưa xếp giờ".

## 4.1 Giai đoạn 1 — cổng M1

### 4.1.1 Ứng dụng AI Travel Planner — Luồng cốt lõi của du khách

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Tài khoản và đăng nhập** `SOW-01` | Du khách | Đăng ký, đăng nhập bằng email và mật khẩu hoặc tài khoản Google.<br>• Đăng ký bằng email và mật khẩu; email trùng hoặc sai định dạng bị từ chối.<br>• Xác minh email khi đăng ký bằng email; tài khoản Google không cần bước này.<br>• Đăng nhập bằng email và mật khẩu, hoặc bằng Google.<br>• Đặt lại mật khẩu qua email đã đăng ký.<br>• Đăng xuất.<br>• Khi đăng ký bằng email hoặc đăng nhập Google lần đầu, người dùng xác nhận đủ 18 tuổi và đồng ý điều khoản sử dụng cùng việc xử lý dữ liệu cá nhân; chưa xác nhận thì không tạo tài khoản; điều khoản và chính sách quyền riêng tư mở được từ màn đăng ký. | Một tài khoản giữ mọi chuyến đi; quên mật khẩu vẫn lấy lại được. |
| **Hồ sơ du lịch tuỳ chọn** `SOW-02` | Người dùng đã đăng nhập | Khai báo một lần, dùng lại cho mọi chuyến đi.<br>• Tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích.<br>• Mọi trường được để trống; hồ sơ trống không chặn việc tạo chuyến đi.<br>• Khi tuỳ chọn của chuyến đi khác hồ sơ, lấy theo chuyến đi. | Đề xuất sát sở thích mà không phải nhập lại ở mỗi chuyến đi. |
| **Xoá tài khoản và dữ liệu** `SOW-03` | Người dùng đã đăng nhập | Xoá vĩnh viễn tài khoản cùng hồ sơ, chuyến đi, lịch trình.<br>• Trong ứng dụng: xoá ngay sau khi xác nhận; dữ liệu đang dùng xoá ngay.<br>• Qua trang web, không cần mở ứng dụng: nhập email tài khoản và mã xác minh gửi tới email đó (áp cả tài khoản Google); yêu cầu hợp lệ được xử lý thủ công, hoàn tất trong tối đa 7 ngày và báo kết quả qua email.<br>• Cả hai đường dẫn tới cùng kết quả xoá; bản sao lưu và nhật ký xoá trong tối đa 30 ngày kể từ lúc xoá.<br>• Ứng dụng nói rõ điều này trước khi người dùng xác nhận. | Người dùng kiểm soát dữ liệu của mình; đáp ứng yêu cầu xoá tài khoản của Google Play. |
| **Tạo chuyến đi** `SOW-10` | Người dùng đã đăng nhập | Nhập thông tin bắt buộc của chuyến đi.<br>• 1 đến 5 điểm đến tại Việt Nam; số điểm đến không vượt số ngày lịch, vượt thì báo lỗi tại trường điểm đến.<br>• Ngày đi không trước hôm nay; ngày về không trước ngày đi; tối đa 14 ngày lịch, tính cả ngày đi và ngày về.<br>• Tổng ngân sách lớn hơn 0 VND, không có mức trần.<br>• Thiếu hoặc sai trường nào thì báo lỗi tại trường đó và không tạo chuyến đi. | Mô tả chuyến đi một lần là đủ để lập kế hoạch. |
| **Thông tin tuỳ chọn và dữ liệu thiếu** `SOW-11` | Người dùng đã đăng nhập | Bỏ trống được giờ đi, giờ về, số người (1–20), sở thích, phương tiện.<br>• Thiếu số người: vẫn lập lịch, tạm tính 1 người và nhắc trước khi tính chi phí theo đầu người.<br>• Thiếu sở thích: dùng địa điểm phổ biến, xếp theo điểm rồi số lượt đánh giá.<br>• Thiếu phương tiện: lấy phương tiện yêu thích trong hồ sơ. | Tạo được chuyến đi ngay cả khi chưa nghĩ kỹ mọi chi tiết. |
| **Lưu, mở lại và chọn lịch trình** `SOW-30` | Người dùng đã đăng nhập | Lưu phương án đã chọn làm lịch trình của chuyến đi.<br>• Chỉ phương án được chọn được lưu.<br>• Chuyến đi lưu tới khi người dùng xoá; sửa và xoá được chuyến đi.<br>• Mở lại khi đăng nhập trên bất kỳ thiết bị nào, kể cả sau khi đăng nhập lại.<br>• Không đồng bộ offline hay thời gian thực giữa nhiều thiết bị. | Kế hoạch nằm ở một nơi, mở lại được bất cứ lúc nào. |
| **Chỉnh sửa thủ công** `SOW-31` | Người dùng có lịch trình | Tự sửa lịch trình đã lưu.<br>• Thêm, xoá, đổi thứ tự, đổi giờ hoạt động; thay đổi còn sau khi đóng và mở lại.<br>• Chồng giờ hoặc ngoài giờ mở cửa: cảnh báo, không chặn.<br>• Giờ bắt đầu sau giờ kết thúc: bị chặn.<br>• Đánh dấu hoạt động cố định để AI không di chuyển hoặc xoá. | Người dùng giữ quyền quyết định cuối cùng với lịch trình. |
| **Bản đồ và tuyến đường** `SOW-40` | Người dùng có lịch trình | Xem lịch trình trên bản đồ.<br>• Hiện điểm tham quan, lưu trú, ăn uống theo đúng thứ tự lịch trình.<br>• Hiện tuyến đường giữa các địa điểm.<br>• Địa điểm thiếu toạ độ được liệt kê riêng; không lấy được tuyến thì báo không có dữ liệu, không vẽ tuyến giả. | Thấy hành trình trực quan, biết ngay chỗ nào thiếu dữ liệu. |
| **Hướng dẫn người dùng mới** `SOW-52` | Người dùng mới | Hướng dẫn người dùng tạo chuyến đi đầu tiên.<br>• Hiện ngay lần đầu mở ứng dụng.<br>• Người dùng mới tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài. | Tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài. |

### 4.1.2 Bộ máy lập lịch AI — Tạo và giải thích phương án

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Phân tích yêu cầu chuyến đi** `SOW-12` | Hệ thống | Gộp thông tin chuyến đi và hồ sơ du lịch làm đầu vào lập lịch.<br>• Kết quả gắn đúng chuyến đi.<br>• Không tự ý đổi dữ liệu người dùng đã nhập. | Mọi phương án dựa trên đúng yêu cầu của người dùng. |
| **Sinh và so sánh phương án** `SOW-20` `AI đề xuất` — mục tiêu số một của GĐ1 | Người dùng lập chuyến đi | Tạo tối đa 3 phương án lịch trình theo ngày.<br>• Mỗi phương án hợp lệ đúng số ngày lịch, không chồng giờ, không nằm ngoài giờ mở cửa đã biết, và mỗi ngày có ít nhất 1 hoạt động có giờ (trừ ngày di chuyển liên tỉnh và ngày đầu khi tạo sau 20:00).<br>• Hoạt động có giờ nằm trong 08:00–21:00 giờ địa phương; khi bật chế độ lịch trải cả ngày (mặc định tắt) thì khung là 07:00–22:00 (BRULE-ATP-45, 53).<br>• Có ít hơn 3 phương án hợp lệ thì chỉ trả số thực có, không tạo phương án giả.<br>• Ba phương án là ba nhịp đi: Khám phá nhiều, Vừa phải, Thong thả, hiện theo thứ tự đó; mỗi phương án nêu trong ngân sách hay vượt bao nhiêu, khoản nào chưa có giá.<br>• Dùng giờ địa phương tại điểm đến. | So sánh vài phương án theo nhịp đi và chi phí rồi chọn một. |
| **Phương án thay thế** `SOW-21` `AI đề xuất` | Người dùng lập chuyến đi | Khi không có phương án hợp lệ, trả một phương án gần nhất.<br>• Chọn phương án ít vi phạm giờ mở cửa nhất, rồi ít trùng giờ nhất.<br>• Giữ đúng số ngày; liệt kê từng vi phạm.<br>• Tính trong tối đa 3 phương án. | Luôn có điểm bắt đầu để sửa, thay vì kết quả trống. |
| **Phương tiện và chặng di chuyển** `SOW-22` | Người dùng lập chuyến đi | Đề xuất phương tiện cho từng chặng.<br>• Liên tỉnh: máy bay, tàu hoả, xe khách, ô tô cá nhân.<br>• Nội thành: đi bộ, xe máy, taxi hoặc xe công nghệ, ô tô cá nhân.<br>• Thời gian, khoảng cách, chi phí thiếu thì ghi "chưa xác định"; phương án không mất hợp lệ vì chặng thiếu dữ liệu. | Biết đi lại giữa các điểm bằng gì. |
| **Gợi ý lưu trú** `SOW-23` `AI đề xuất` | Người dùng lập chuyến đi | 3 lựa chọn lưu trú cho mỗi điểm đến.<br>• Nơi có giá xếp trước, rồi theo mức phù hợp sở thích, đánh giá.<br>• Hiện giá, vị trí, đánh giá, khoảng cách khi có; ghi rõ thông tin thiếu. | Có sẵn lựa chọn chỗ ở trong cùng kế hoạch. |
| **Gợi ý điểm tham quan** `SOW-24` `AI đề xuất` | Người dùng lập chuyến đi | Đề xuất điểm tham quan phù hợp với chuyến đi.<br>• Xếp theo mức phù hợp sở thích, rồi theo đánh giá; không cố định số lượng.<br>• Địa điểm thiếu thời lượng tham quan có cảnh báo và nằm trong "gợi ý chưa xếp giờ"; hệ thống không tự ước tính thời lượng. | Lịch trình có điểm tham quan hợp sở thích, không có giờ giả định. |
| **Gợi ý ăn uống** `SOW-25` `AI đề xuất` | Người dùng lập chuyến đi | 3 lựa chọn ăn uống cho mỗi ngày.<br>• Theo món, giá, đánh giá, vị trí.<br>• Thông tin thiếu được phân biệt rõ với giá trị bằng không. | Biết ăn ở đâu mà không phải tra thêm. |
| **Ước tính chi phí** `SOW-26` | Người dùng lập chuyến đi | Ước tính chi phí theo các nhóm có dữ liệu: di chuyển, lưu trú, ăn uống, vé tham quan, gửi xe, dự phòng.<br>• Tính bằng VND; dự phòng bằng 10% tổng các khoản đã biết.<br>• Nêu rõ số tiền vượt ngân sách.<br>• Thiếu giá: tổng chỉ cộng khoản có giá, có dòng "chưa gồm" và nhãn "ước tính chưa đủ".<br>• Mọi con số là ước tính, ghi nguồn và thời điểm cập nhật khi có. | Biết trước chi phí từ lúc lập kế hoạch, kể cả phần chưa biết. |
| **Giờ mở cửa và thời lượng** `SOW-27` | Hệ thống | Ràng buộc khi xếp lịch.<br>• Không xếp hoạt động ngoài giờ mở cửa đã biết.<br>• Địa điểm thiếu giờ mở cửa vẫn được xếp, kèm cảnh báo.<br>• Chỉ đưa địa điểm vào lịch có giờ khi biết thời lượng tham quan. | Không có hoạt động xếp vào lúc địa điểm đóng cửa. |
| **Thứ tự điểm đến** `SOW-41` `AI đề xuất` | Người dùng có lịch trình | Đề xuất thứ tự các điểm đến của chuyến đi.<br>• Tổng thời gian di chuyển theo thứ tự đề xuất không dài hơn thứ tự người dùng nhập.<br>• Người dùng sửa được thứ tự; lịch trình theo thứ tự mới. | Chuyến nhiều điểm đến đi theo thứ tự hợp lý. |
| **Tạo lại lịch trình** `SOW-32` `AI đề xuất` | Người dùng có chuyến đi | Tạo lại toàn bộ phương án sau khi đổi thông tin chuyến đi.<br>• Giữ nguyên hoạt động đã sửa tay hoặc cố định; chỉ tạo lại phần còn lại. | Đổi ý mà không mất phần đã tự sửa. |

### 4.1.3 Dữ liệu và tích hợp — Nền dữ liệu cho 6 điểm đến

Các dịch vụ bên thứ ba (AI, bản đồ và tuyến đường, gửi email, đăng nhập Google) không phải tính năng riêng; mức phụ thuộc và phương án dự phòng ở Mục 9.

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Dữ liệu 6 điểm đến** `SOW-51` | Hệ thống | Chuẩn bị dữ liệu địa điểm cho Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu.<br>• Địa điểm, giờ mở cửa, thời lượng, giá, đánh giá, toạ độ.<br>• Nguồn dữ liệu chọn ở PRD. | Mỗi điểm đến tạo được ít nhất 1 phương án hợp lệ. |
| **Liên kết nhà cung cấp** `SOW-28` | Người dùng xem gợi ý | Mở trang của nhà cung cấp dịch vụ từ một gợi ý.<br>• Liên kết tĩnh, đi kèm dữ liệu địa điểm.<br>• Không đặt chỗ, không thanh toán, không theo dõi lượt bấm, không affiliate. | Đi tiếp tới nơi đặt dịch vụ mà không phải tìm lại. |

### 4.1.4 Phát hành và vận hành — Điều kiện ra mắt

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Bảo mật và quyền riêng tư** `SOW-60` | Người dùng | Bảo vệ dữ liệu tài khoản và dữ liệu trên thiết bị.<br>• Mật khẩu không lưu hay ghi nhật ký ở dạng đọc được.<br>• Thông tin đăng nhập và dữ liệu nhạy cảm không nằm ở vùng lưu trữ dùng chung khi chưa được bảo vệ.<br>• Số liệu từ nguồn ngoài được gắn nhãn nguồn hoặc ước tính.<br>• Khi đăng ký, người dùng xác nhận đủ 18 tuổi và đồng ý điều khoản cùng việc xử lý dữ liệu cá nhân; chưa đồng ý thì không tạo tài khoản; lưu thời điểm và phiên bản điều khoản đã đồng ý.<br>• Mật khẩu từ 8 ký tự; sai 5 lần thì khoá đăng nhập 15 phút.<br>• Chính sách quyền riêng tư công khai, mở được từ trong ứng dụng; gắn vào trang Google Play khi phát hành ở GĐ3. | Dữ liệu người dùng an toàn; con số luôn rõ nguồn. |
| **Hiệu năng và độ sẵn sàng** `SOW-61` | Người dùng | Phản hồi nhanh và chạy ổn định.<br>• Thao tác thông thường p95 < 2 giây, không tính xử lý AI và dịch vụ ngoài.<br>• Tạo lịch trình AI p95 < 60 giây khi nhà cung cấp AI bình thường.<br>• Máy chủ sẵn sàng 99,5% mỗi tháng, không tính bảo trì đã báo; đo từ tháng đầu sau khi công khai, không thuộc UAT của cổng M1. | Không phải chờ lâu; dùng được khi cần. |
| **Đánh giá chất lượng phương án** `SOW-62` | Chủ dự án, 2 người đánh giá | Chấm chất lượng phương án trên bộ kiểm thử.<br>• 20 chuyến đi mẫu, rải trên 6 điểm đến và nhiều mức ngân sách.<br>• 3 người chấm, lấy kết quả theo đa số.<br>• "Phù hợp" là đúng số ngày lịch, không vi phạm giờ mở cửa đã biết, khớp ít nhất 1 sở thích. | Biết chắc chất lượng gợi ý trước khi ra mắt. |

## 4.2 Giai đoạn 2 — cổng M2

### 4.2.1 Ứng dụng AI Travel Planner — Trong chuyến đi

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Offline** `SOW-42` | Người dùng đã tải lịch trình | Dùng lịch trình khi mất mạng.<br>• Lịch trình đã tải trước đọc được ở chế độ máy bay; phần chưa tải không hiện như thể dùng được.<br>• Thay đổi khi mất mạng được giữ trên thiết bị, kể cả sau khi khởi động lại ứng dụng.<br>• Có mạng lại thì đồng bộ, hoặc báo rõ xung đột, thất bại; không xoá âm thầm. | Xem và sửa lịch trình ở nơi sóng yếu. |
| **Chi tiêu thực tế** `SOW-75` | Người dùng có chuyến đi | Ghi lại khoản chi trong chuyến đi.<br>• Ghi khoản chi theo loại: ăn uống, lưu trú, di chuyển, vé, phát sinh; số tiền VND không dương bị từ chối.<br>• Xem ngân sách còn lại; thêm, sửa, xoá khoản chi đều cập nhật số dư.<br>• Cảnh báo khi đạt 80% và khi vượt 100% ngân sách. | Biết mình đã chi bao nhiêu so với ngân sách. |
| **Nhắc lịch trình** `SOW-76` | Người dùng có lịch trình | Nhắc trước giờ di chuyển, check-in và hoạt động tiếp theo.<br>• Nhắc 30 phút trước hoạt động, theo giờ địa phương tại điểm đến.<br>• Không gửi nhắc trùng; từ chối quyền thông báo thì lịch trình vẫn dùng được. | Không bỏ lỡ hoạt động kế tiếp. |

### 4.2.2 Bộ máy lập lịch AI — Chỉnh và tối ưu

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Chatbot chỉnh lịch** `SOW-34` `AI đề xuất` | Người dùng có lịch trình | Sửa lịch trình bằng câu nói thông thường.<br>• Yêu cầu hiểu được thì chatbot trả lời và đề xuất thay đổi tương ứng.<br>• Không hiểu hoặc không làm được thì giữ nguyên lịch trình và báo lý do. | Sửa lịch trình nhanh mà không thao tác từng mục. |
| **Tối ưu theo yêu cầu** `SOW-33` `AI đề xuất` | Người dùng có lịch trình | Điều chỉnh theo yêu cầu "gần hơn" hoặc "rẻ hơn".<br>• Kết quả nêu mục tiêu đã áp dụng và các thay đổi.<br>• "Rẻ hơn" giảm tổng chi phí nhưng giữ nguyên ngày đi và sở thích chính.<br>• Không cải thiện được thì báo rõ. | Có lịch trình hợp ý hơn chỉ bằng một yêu cầu. |
| **Tối ưu mọi điểm dừng** `SOW-43` `AI đề xuất` | Người dùng có lịch trình | Sắp lại thứ tự mọi điểm dừng để giảm thời gian hoặc chi phí di chuyển.<br>• Nêu thứ tự mới và ước tính trước/sau cho mục tiêu đã chọn.<br>• Không khẳng định giảm cả hai mục tiêu nếu dữ liệu chỉ chứng minh một. | Ít thời gian trên đường hơn. |

## 4.3 Giai đoạn 3 — cổng M3

### 4.3.1 Ứng dụng AI Travel Planner — Cộng đồng và nhóm

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Mạng xã hội** `SOW-72` | Người dùng cộng đồng | Chia sẻ và tham khảo trải nghiệm du lịch.<br>• Đăng chuyến đi, lịch trình, chi phí, hình ảnh, đánh giá; mặc định công khai, chọn được riêng tư.<br>• Lưu lịch trình của người khác làm mẫu; lưu lặp lại không tạo bản trùng.<br>• Đánh giá địa điểm 1–5 sao; mỗi người một đánh giá cho mỗi địa điểm, sửa và xoá được.<br>• Thích, lưu, theo dõi người dùng khác.<br>• Báo cáo nội dung vi phạm; quản trị viên xem xét, ẩn hoặc gỡ (tiêu chí vi phạm: Q-08). | Có nguồn tham khảo từ người đã đi thật. |
| **Chuyến đi nhóm** `SOW-74` | Người tạo nhóm, thành viên | Cùng lập kế hoạch cho một chuyến đi.<br>• Tạo nhóm và mời thành viên; người chưa chấp nhận, từ chối hoặc có lời mời hết hạn không xem được nội dung nhóm.<br>• Mọi thành viên đã tham gia cùng sửa lịch trình; sửa trùng cùng mục thì báo xung đột để chọn phiên bản, không ghi đè âm thầm (quyền giải quyết: Q-09).<br>• Bình chọn địa điểm; đổi phiếu được tới khi trưởng nhóm đóng; hoà do trưởng nhóm quyết.<br>• Chia chi phí đều, theo tỷ lệ hoặc theo số tiền nhập; phần dư khi chia đều cộng vào người đã thanh toán. | Kế hoạch nhóm ở một nơi, không phải bàn qua tin nhắn. |

### 4.3.2 Bộ máy lập lịch AI — Theo hoàn cảnh và cộng đồng

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **GPS, gợi ý gần và cảnh báo trễ** `SOW-70` `AI đề xuất` | Người dùng đang trong chuyến đi | Gợi ý theo vị trí trong chuyến đi đang diễn ra.<br>• Chỉ lấy vị trí khi người dùng cho phép, trên Android, trong chuyến đi đang diễn ra (chu kỳ lấy vị trí nền: Q-07).<br>• Gợi ý địa điểm gần theo thời gian di chuyển và phương tiện, không theo bán kính cố định.<br>• Cảnh báo khi giờ đến dự kiến muộn hơn giờ bắt đầu hoạt động từ 15 phút; lịch trình không tự đổi.<br>• Từ chối quyền thì phần còn lại vẫn dùng được. | Được báo sớm khi sắp trễ, có gợi ý gần ngay chỗ mình đứng. |
| **Thời tiết và hoạt động thay thế** `SOW-71` `AI đề xuất` | Người dùng có lịch trình | Xét thời tiết tại điểm đến.<br>• Dự báo theo giờ hoặc ngày, có vị trí, thời điểm, đơn vị; nhà cung cấp không có dữ liệu thì báo lỗi.<br>• Đề xuất thay thế hoạt động ngoài trời khi xác suất mưa từ 60% trở lên, kèm lý do.<br>• Chỉ đổi lịch trình khi người dùng chọn áp dụng. | Không bị động khi trời mưa. |
| **Gợi ý từ lịch trình cộng đồng** `SOW-73` `AI đề xuất` | Người dùng nhận gợi ý | Tham khảo lịch trình của người đã đi chuyến tương tự.<br>• Truy xuất theo ngân sách, sở thích và đánh giá; chỉ dùng lịch trình công khai, không có dữ liệu riêng tư (ngưỡng tương đồng: Q-30).<br>• Mỗi kết quả dẫn tới lịch trình nguồn.<br>• Điều chỉnh lịch trình tham khảo cho khớp số ngày; không tìm được thì nêu giới hạn không đáp ứng.<br>• Không tự huấn luyện lại mô hình AI. | Có lịch trình đã được người thật kiểm chứng làm điểm xuất phát. |

### 4.3.2 Phát hành và vận hành — Phát hành Google Play

| **Tính năng** | **Người dùng** | **Mô tả và chi tiết** | **Kết quả** |
| --- | --- | --- | --- |
| **Phát hành trên Google Play** `SOW-50` | Chủ dự án | Đưa ứng dụng lên Google Play kênh production.<br>• Khai báo an toàn dữ liệu đúng với dữ liệu thu thập: email, hồ sơ du lịch, chuyến đi, cách xoá; cập nhật cho dữ liệu vị trí và nội dung cộng đồng.<br>• Nộp xin production đến hết ngày cổng M3 (10/12/2026); công khai sau khi Google duyệt, không gắn ngày.<br>• Chính sách quyền riêng tư và nút báo phương án AI không phù hợp đã có từ GĐ1; kiểm lại chính sách Google Play, gồm chính sách nội dung AI, tại ngày nộp.<br>• Điều kiện ngoài của Google (không phải hạng mục của dự án): tài khoản cá nhân mới phải chạy closed testing 12 người thử × 14 ngày liên tục trước khi xin production; mở chậm nhất 26/11/2026 để kịp nộp ở cổng M3. | Ứng dụng đã nộp xin production; công khai, ai cũng tìm và cài được sau khi Google duyệt. |

# 5. Mốc bàn giao, sản phẩm bàn giao và nghiệm thu

---

Mỗi giai đoạn kết thúc bằng một cổng nghiệm thu. Sản phẩm bàn giao:

| **Mã** | **Sản phẩm** | **Giai đoạn** | **Điều kiện bàn giao** |
| --- | --- | --- | --- |
| BG-01 | Ứng dụng AI Travel Planner trên Google Play production | Nộp xin production đến hết ngày cổng M3; công khai sau khi Google duyệt | Đã nộp xin production; công khai, tìm và cài được trên Google Play sau khi được duyệt |
| BG-02 | Mã nguồn ứng dụng Android và máy chủ | Mỗi giai đoạn | Build lại được từ mã nguồn theo tài liệu vận hành |
| BG-03 | Tài liệu đặc tả: BRD, PRD, Design Spec, Technical Spec | Đầu mỗi giai đoạn | Chủ dự án duyệt |
| BG-04 | Biên bản kiểm thử và UAT cho từng tính năng; kết quả đo hiệu năng và bộ kiểm thử chất lượng | Mỗi giai đoạn | Có kết quả cho mọi tính năng của giai đoạn |
| BG-05 | Tài liệu vận hành: triển khai, giám sát, xử lý yêu cầu xoá tài khoản; GĐ3 thêm xử lý báo cáo vi phạm | Mỗi giai đoạn | Chủ dự án duyệt |
| BG-06 | Chính sách quyền riêng tư và trang web xoá tài khoản | GĐ1, cập nhật ở GĐ3 | Mở được công khai và từ trong ứng dụng; liên kết từ trang Google Play khi phát hành ở GĐ3 |

**Tiêu chí hoàn thành một tính năng:** tính năng đáp ứng PRD đã duyệt, qua UAT do chủ dự án thực hiện và có biên bản kiểm thử. Phản hồi từ người thử bản APK là đầu vào để sửa lỗi, không phải điều kiện nghiệm thu.

## 5.1 Ba cổng nghiệm thu

| **Cổng** | **Giai đoạn** | **Thời điểm** | **Tiêu chí đạt** |
| --- | --- | --- | --- |
| **M1** | Cuối GĐ1 | 12/11/2026 | **AI tạo được lịch trình: 100% chuyến đi mẫu nhận được ít nhất 1 phương án (OBJ-ATP-02).** 25/25 tính năng GĐ1 qua UAT; OBJ-ATP-01, 10, 20 đạt; NFR-ATP-10, 11 đạt. |
| **M2** | Cuối GĐ2 | 26/11/2026 | 6/6 tính năng GĐ2 qua UAT. |
| **M3** | Cuối GĐ3 | 10/12/2026 | 6/6 tính năng GĐ3 qua UAT; đã nộp xin production trên Google Play (công khai sau khi Google duyệt, không gắn ngày); chính sách quyền riêng tư cập nhật cho dữ liệu vị trí và nội dung cộng đồng; 37/37 tính năng hoàn tất. |

## 5.2 Tiêu chí nghiệm thu chi tiết theo giai đoạn

**Giai đoạn 1 (đạt cùng cổng M1).** Trước hết, AI tạo được lịch trình: mỗi chuyến trong bộ 20 chuyến đi mẫu nhận được ít nhất 1 phương án theo ngày (AC-ATP-25). 25/25 tính năng qua UAT, gồm 18 Must, 5 Should, 2 Could. Toàn bộ tiêu chí nghiệm thu BRD mục 16b của GĐ1 đạt: AC-ATP-01 đến 06, 10 đến 14, 20 đến 27, 30 đến 32, 40. Tính năng chưa có AC-ATP ở mục 16b (FL-06, 08, 09, 10, 12, 18, 20, 30, 36) được nghiệm thu theo cột "Tiêu chí chấp nhận" của các mã yêu cầu tương ứng ở BRD mục 8; FL-31, 32, 33 theo mục 16b và ngưỡng ở BRD mục 16. Độ sẵn sàng 99,5% (NFR-ATP-12) đo từ tháng đầu sau khi công khai, không phải tiêu chí của cổng nào. Bộ kiểm thử 20 chuyến đi đạt trung bình từ 2/3 phương án phù hợp; 100% lần tạo lịch trình có các phương án đúng BRULE-ATP-17, BRULE-ATP-51. Trang xoá tài khoản và chính sách quyền riêng tư mở được công khai. Bản thử phân phối ngoài Google Play; phát hành Google Play không thuộc GĐ1.

**Giai đoạn 2 (đạt cùng cổng M2).** 6/6 tính năng qua UAT. Tiêu chí nghiệm thu GĐ2 đạt: AC-ATP-33 (chatbot không làm được thì giữ nguyên lịch trình), AC-ATP-41 và 42 (offline và đồng bộ), AC-ATP-90 (cảnh báo chi tiêu 80%), AC-ATP-100 (nhắc 30 phút, không trùng).
**Giai đoạn 3 (đạt cùng cổng M3).** 6/6 tính năng qua UAT, gồm FL-34 phát hành Google Play: khai báo an toàn dữ liệu xong và đã nộp xin production đến hết ngày cổng M3 (TR-ATP-01, 05). Tiêu chí nghiệm thu GĐ3 đạt: AC-ATP-50 (cảnh báo trễ 15 phút), AC-ATP-51 (đề xuất khi mưa 60%), AC-ATP-60 và 61 (đánh giá và gỡ bài vi phạm), AC-ATP-80 và 81 (xung đột nhóm và chia chi phí). Q-07, Q-08, Q-09, Q-30 đã chốt trước khi viết PRD GĐ3.

> **Về ngưỡng hiệu năng và chất lượng**
>
> Các ngưỡng p95 < 2 giây, tạo lịch trình p95 < 60 giây và 2/3 phương án phù hợp là **điều kiện nghiệm thu cổng M1**, không chỉ là mục tiêu tham khảo. Cách đo: mỗi chỉ số đo 100 lần trên môi trường demo, tính phân vị 95%, chỉ loại các lần dịch vụ ngoài báo lỗi. Chất lượng phương án chấm theo bộ kiểm thử ở Mục 4.1.4 (SOW-62).
>
> Độ sẵn sàng 99,5% mỗi tháng (OBJ-ATP-30) đo trong tháng đầu sau khi công khai trên Google Play; chỉ số này không phải tiêu chí của cổng nào.

## 5.3 Cơ chế cổng không đạt

Khi một cổng không đạt, chủ dự án khắc phục trong vòng 3 ngày làm việc tiếp theo và nghiệm thu lại theo cùng tiêu chí ban đầu. Giai đoạn liền sau dời tương ứng. Giai đoạn 2 chỉ khởi động sau khi Giai đoạn 1 đạt M1; Giai đoạn 3 chỉ khởi động sau khi Giai đoạn 2 đạt M2.

# 6. Giả định và điều kiện tiên quyết

---

Phạm vi trong tài liệu này dựa trên các giả định và điều kiện dưới đây. Khi một điều kiện không đáp ứng đúng hạn, lịch của phần liên quan được điều chỉnh qua Change Request (Mục 10).

- Có tài khoản nhà phát triển Google Play cá nhân trước 26/11/2026, ngày mở bước 12 người thử × 14 ngày mà Google bắt buộc (điều kiện ngoài). Nếu dùng tài khoản tổ chức hoặc tài khoản cũ hơn thì bước này được miễn.
- Nhà cung cấp AI, bản đồ và tuyến đường, dữ liệu địa điểm, gửi email được chọn trước khi dựng tích hợp thật; thông báo đẩy chọn trước Giai đoạn 2; thời tiết và lưu trữ ảnh chọn trước Giai đoạn 3.
- Có tài khoản và quyền dùng các dịch vụ bên thứ ba ở Mục 9 theo lộ trình từng giai đoạn.
- Có nguồn dữ liệu đủ giờ mở cửa, thời lượng, giá cho 6 điểm đến; dữ liệu mẫu 1 điểm đến có trước luồng AI tạo lịch trình, đủ 6 điểm đến trước cổng M1.
- Có người thử bản APK trong GĐ1 và GĐ2, và 2 người đánh giá cho bộ kiểm thử chất lượng. Trước khi xin production, mời đủ ít nhất 12 người thử trên Google Play, đã opt-in từ ngày mở (chậm nhất 26/11/2026).
- Chính sách Google Play đối chiếu ngày 22/10/2026 không đổi tới lúc nộp; xem lại trước mỗi lần phát hành.
- Tài khoản, chuyến đi và lịch trình của Giai đoạn 1 là nền cho Giai đoạn 2, 3.
- Có quản trị viên nội dung được chỉ định trước khi Giai đoạn 3 phát hành mạng xã hội.
- Q-07, Q-08, Q-09, Q-30 chốt trước khi viết PRD Giai đoạn 3; Q-19 chốt trước khi nộp xin production.
- Công khai trên Google Play phụ thuộc thời gian Google xét duyệt sau khi nộp; cổng M3 chỉ đòi nộp xin production, không đòi công khai.
- Giai đoạn 2 chỉ khởi động sau khi Giai đoạn 1 đạt M1; Giai đoạn 3 chỉ khởi động sau khi Giai đoạn 2 đạt M2.

# 7. Rủi ro và biện pháp giảm thiểu

---

Khả năng và tác động là đánh giá sơ bộ; chi tiết ở BRD mục 15.

| **Mã** | **Rủi ro** | **Khả năng** | **Tác động** | **Biện pháp giảm thiểu** |
| --- | --- | --- | --- | --- |
| **RISK-ATP-02** | Dữ liệu ngoài thiếu hoặc sai (giờ mở cửa, thời lượng, giá) làm lịch trình không dùng được | Cao | Cao | Chọn nguồn dữ liệu sớm, thử trước với 1 điểm đến; cảnh báo, "gợi ý chưa xếp giờ", "ước tính chưa đủ" thay vì đoán. |
| **RISK-ATP-06** | 25 tính năng ở GĐ1, 6 tính năng ở GĐ2, 6 tính năng ở GĐ3, dễ không kịp cổng | Cao | Cao | Làm luồng AI tạo lịch trình trước, rồi các Must còn lại; chuyển Could, rồi Should sang giai đoạn sau bằng Change Request (Mục 10). |
| **RISK-ATP-09** | ~~Không đủ 12 người thử tham gia đủ 14 ngày~~ | — | — | Bỏ 28/10/2026: closed testing không còn là hạng mục của dự án; điều kiện ngoài của Google được nêu ở RISK-ATP-08. |
| **RISK-ATP-08** | Điều kiện ngoài của Google (12 người thử × 14 ngày liên tục, rồi xét duyệt) làm trễ nộp xin production hoặc công khai sau cổng M3 | Trung | Cao | Mở bước 12 người thử chậm nhất 26/11/2026; mời nhiều hơn 12 người, đã opt-in từ ngày mở; nộp xin production ngay khi đủ 14 ngày, không có ngày đệm vì GĐ3 chỉ dài 14 ngày; chuẩn bị khai báo an toàn dữ liệu sớm (chính sách quyền riêng tư đã xong ở GĐ1); dùng tài khoản tổ chức nếu có thì được miễn. |
| **RISK-ATP-01** | Chất lượng gợi ý không đạt 2/3 | Trung | Cao | Chạy bộ kiểm thử ngay khi luồng AI tạo lịch trình chạy được. |
| **RISK-ATP-03** | Chọn nhà cung cấp muộn làm chậm thiết kế | Trung | Cao | Chốt trước khi dựng tích hợp thật. |
| **RISK-ATP-12** | Giai đoạn trước không đạt cổng, kéo lùi giai đoạn sau | Trung | Cao | Khắc phục trong 3 ngày làm việc (Mục 5.3); giai đoạn sau dời tương ứng. |
| **RISK-ATP-10** | Nội dung cộng đồng vi phạm hoặc lộ dữ liệu riêng tư (GĐ3) | Trung | Cao | Báo cáo và kiểm duyệt; chốt tiêu chí vi phạm (Q-08); gợi ý cộng đồng chỉ dùng nội dung công khai. |
| **RISK-ATP-11** | Thành viên nhóm sửa cùng lúc làm mất thay đổi (GĐ3) | Trung | Trung | Báo xung đột, không ghi đè âm thầm; chốt quyền giải quyết xung đột (Q-09). |
| **RISK-ATP-05** | Người dùng từ chối quyền vị trí nền (GĐ3) | Trung | Thấp | Xin quyền theo ngữ cảnh; phần còn lại vẫn dùng được. |
| **RISK-ATP-04** | Không khảo sát người dùng cuối nên nhu cầu có thể lệch | Trung | Trung | Chấp nhận; thu phản hồi từ người thử bản APK. |

# 8. Ngoài phạm vi

---

Các phần sau đây nằm ngoài phạm vi của tài liệu này, trừ khi được bổ sung qua Change Request.

- Đặt dịch vụ, thanh toán, affiliate, theo dõi lượt bấm trong ứng dụng.
- Đồng bộ offline hay thời gian thực giữa nhiều thiết bị (lịch trình vẫn mở được khi đăng nhập trên thiết bị khác).
- Ứng dụng iOS.
- Điểm đến ngoài Việt Nam, và điểm đến ngoài 6 điểm đến lúc ra mắt.
- Tiền tệ khác VND.
- Tự huấn luyện lại mô hình AI.
- Chat thời gian thực giữa người dùng, video ngắn, livestream, marketplace.
- KPI kinh doanh (lượt cài, giữ chân, chuyển đổi): đặt sau 1 tháng vận hành (Q-28), không phải điều kiện nghiệm thu.
- Chi phí phát triển và vận hành.

# 9. Phụ lục — Dịch vụ bên thứ ba, mức phụ thuộc và phương án dự phòng

---

> **Cách đọc bảng**
>
> Bảng liệt kê các dịch vụ bên thứ ba mà sản phẩm phụ thuộc, mức phụ thuộc ở từng giai đoạn và phương án dự phòng khi dịch vụ gặp sự cố. Nhà cung cấp cụ thể chọn ở PRD. Phương án dự phòng ghi "đề xuất" là đề xuất kỹ thuật, chốt ở Technical Spec.
>
> Mức phụ thuộc: **Cao** (tính năng chính của giai đoạn không chạy nếu thiếu), **Trung bình** (ảnh hưởng một phần, có đường vòng), **Thấp** (ảnh hưởng nhỏ), **—** (không dùng ở giai đoạn đó).

## 9.1 Nhóm trọng yếu — quyết định tính năng lõi chạy hay không

| **Dịch vụ** | **Nhà cung cấp** | **Phụ thuộc gì** | **GĐ1** | **GĐ2** | **GĐ3** | **Phương án dự phòng** |
| --- | --- | --- | --- | --- | --- | --- |
| **Dịch vụ AI** | Chọn ở PRD | Sinh phương án, tạo lại lịch trình; chatbot (GĐ2); gợi ý theo hoàn cảnh và cộng đồng (GĐ3) | Cao | Cao | Trung bình | Khi lỗi: báo người dùng và giữ nguyên lịch trình đã lưu. Đề xuất: lớp trung gian chung để đổi nhà cung cấp mà không sửa tính năng. |
| **Dữ liệu địa điểm, giờ mở cửa, thời lượng, giá, đánh giá** | Chọn ở PRD | Toàn bộ phần lập lịch và ước tính chi phí cho 6 điểm đến | Cao | Trung bình | Trung bình | Dữ liệu 6 điểm đến chuẩn bị trước và lưu trên máy chủ; dữ liệu thiếu thì cảnh báo, "gợi ý chưa xếp giờ", "ước tính chưa đủ", không đoán. |
| **Bản đồ và tuyến đường** | Chọn ở PRD | Bản đồ, tuyến, thời gian và khoảng cách; tối ưu điểm dừng (GĐ2); giờ đến dự kiến cho cảnh báo trễ (GĐ3) | Cao | Cao | Cao | Không lấy được tuyến thì báo không có dữ liệu, không vẽ tuyến giả; chặng thiếu dữ liệu ghi "chưa xác định". Đề xuất: có nhà cung cấp dự phòng. |
| **Google Play** | Google | Phát hành và xét duyệt ở GĐ3 (kèm closed testing 12 người × 14 ngày là điều kiện ngoài của Google) | Cao | Trung bình | Trung bình | Mở bước 12 người thử chậm nhất 26/11/2026; mời hơn 12 người; xem lại chính sách trước khi nộp. |
| **Hạ tầng máy chủ** | Chọn ở PRD | Chạy máy chủ, cơ sở dữ liệu và tác vụ lập lịch; nền cho độ sẵn sàng 99,5% mỗi tháng (OBJ-ATP-30) | Cao | Cao | Cao | Sao lưu dữ liệu định kỳ và quy trình dựng lại máy chủ từ mã nguồn (BG-02, BG-05). Đề xuất, chốt ở Technical Spec. |

## 9.2 Nhóm hỗ trợ — ảnh hưởng một phần, có phương án dự phòng

| **Dịch vụ** | **Nhà cung cấp** | **Phụ thuộc gì** | **GĐ1** | **GĐ2** | **GĐ3** | **Phương án dự phòng** |
| --- | --- | --- | --- | --- | --- | --- |
| **Gửi email** | Chọn ở PRD | Xác minh email, đặt lại mật khẩu | Trung bình | Thấp | Thấp | Đăng nhập Google vẫn dùng được; cho gửi lại email. |
| **Đăng nhập Google** | Google | Đăng nhập bằng tài khoản Google | Trung bình | Thấp | Thấp | Đăng nhập bằng email và mật khẩu vẫn dùng được. |
| **Thông báo đẩy** | Chọn ở PRD | Nhắc lịch, cảnh báo chi tiêu (GĐ2); cảnh báo trễ (GĐ3) | — | Trung bình | Trung bình | Người dùng vẫn thấy nhắc và cảnh báo khi mở ứng dụng (đề xuất); không gửi nhắc trùng. |
| **Vị trí thiết bị (Android)** | Hệ điều hành Android | Vị trí trong chuyến đi đang diễn ra | — | — | Cao | Từ chối hoặc thu hồi quyền thì chức năng vị trí dừng, phần còn lại vẫn dùng được. |
| **Thời tiết** | Chọn ở PRD | Dự báo và xác suất mưa | — | — | Trung bình | Không có dữ liệu thì báo lỗi; lịch trình không đổi. |
| **Lưu trữ ảnh** | Chọn ở PRD | Ảnh của bài đăng cộng đồng | — | — | Trung bình | Đề xuất: bài đăng lưu được phần chữ khi ảnh tải lên lỗi, cho tải ảnh lại sau. |

> **Ba điểm cần lưu ý**
>
> Thứ nhất, phụ thuộc nặng nhất ở Giai đoạn 1 là **dữ liệu địa điểm** của 6 điểm đến, nhất là giờ mở cửa, thời lượng và giá. Phải chốt nguồn dữ liệu sớm và thử với 1 điểm đến trước.
>
> Thứ hai, **Google Play** có bước closed testing cố định 14 ngày liên tục với tài khoản cá nhân mới, không rút ngắn được. Vì vậy phát hành trên Google Play được đặt ở GĐ3 và cổng M3 chỉ đòi nộp xin production; bước closed testing là điều kiện ngoài, phải mở chậm nhất 26/11/2026.
>
> Thứ ba, **AI và bản đồ** là hai dịch vụ dùng ở cả ba giai đoạn. Đề xuất không khoá cứng vào một nhà cung cấp; chốt cách làm ở Technical Spec.

# 10. Quản lý thay đổi phạm vi

---

- Mọi thay đổi phạm vi sau khi ký được ghi thành Change Request CR-xx (`afp-ecosystem/cr/CR-TEMPLATE.md`), gồm lý do, ảnh hưởng tới phạm vi và lịch, người duyệt (Sang). Ký lại SOW nếu đổi phạm vi.
- **Khi bị trễ:** chuyển tính năng Could, rồi Should, sang giai đoạn liền sau bằng Change Request; không chuyển Must. Tiêu chí cổng của cả hai giai đoạn được cập nhật theo số tính năng mới. Ví dụ: chuyển SOW-28 sang GĐ2 thì cổng M1 thành 25/25 và cổng M2 thành 7/7. Cắt một phần tính năng (ví dụ phần đánh dấu hoạt động cố định của SOW-31) không đổi số tính năng của cổng; SOW-31 vẫn là một tính năng và mô tả được cập nhật.
- Tính năng bị bỏ chuyển trạng thái Withdrawn, giữ mã, ghi lý do. Không đánh lại số.

# 11. Thông tin cần bổ sung

---

| **Mã** | **Nội dung** | **Hạn** |
| --- | --- | --- |
| Q-19 | Nghị định hướng dẫn của Luật 91/2025/QH15 | Trước khi nộp xin production |
| OQ-27 | Thời gian nhà cung cấp AI, email lưu dữ liệu đã gửi; nêu ở màn xoá tài khoản và chính sách quyền riêng tư (RISK-ATP-07) | Trước khi chốt chính sách quyền riêng tư và màn xoá tài khoản (nhóm Hoàn thiện, GĐ1) |
| Q-07 | Chu kỳ lấy vị trí nền, thời gian chờ sau chuyến đi | Trước khi viết PRD GĐ3 |
| Q-08 | Tiêu chí nội dung vi phạm, thời hạn xử lý báo cáo | Trước khi viết PRD GĐ3 |
| Q-09 | Quyền giải quyết xung đột khi sửa nhóm, lịch sử phiên bản | Trước khi viết PRD GĐ3 |
| Q-30 | Ngưỡng tương đồng và quy tắc xếp hạng lịch trình cộng đồng | Trước khi viết PRD GĐ3 |
| Q-28 | Đặt KPI kinh doanh (lượt cài, giữ chân, tỷ lệ tạo chuyến đi đầu tiên) | Sau 1 tháng vận hành |

# 12. Phụ lục — Truy vết

---

| **Mã SOW** | **Tính năng** | **GĐ** | **Trụ cột** | **MoSCoW** | **Feature** | **Mã BRD-ATP** |
| --- | --- | --- | --- | --- | --- | --- |
| SOW-01 | Tài khoản và đăng nhập | GĐ1 | Ứng dụng | Must (Google, xác minh email: Should) | FL-01 | BR-ATP-01; FR-ATP-01, 02, 03, 06, 07, 08 |
| SOW-02 | Hồ sơ du lịch tuỳ chọn | GĐ1 | Ứng dụng | Must | FL-02 | BR-ATP-01; FR-ATP-04, 05; SR-ATP-01 |
| SOW-03 | Xoá tài khoản và dữ liệu | GĐ1 | Ứng dụng | Must | FL-03 | FR-ATP-09, 110 |
| SOW-10 | Tạo chuyến đi | GĐ1 | Ứng dụng | Must | FL-04 | BR-ATP-10; FR-ATP-10 |
| SOW-11 | Thông tin tuỳ chọn và dữ liệu thiếu | GĐ1 | Ứng dụng | Must | FL-05 | BR-ATP-10; FR-ATP-11, 13 |
| SOW-12 | Phân tích yêu cầu chuyến đi | GĐ1 | Bộ máy AI | Must | FL-06 | FR-ATP-12 |
| SOW-20 | Sinh và so sánh phương án | GĐ1 | Bộ máy AI | Must | FL-07 | BR-ATP-20; FR-ATP-20, 29; SR-ATP-20 |
| SOW-21 | Phương án thay thế | GĐ1 | Bộ máy AI | Should | FL-08 | FR-ATP-26 |
| SOW-22 | Phương tiện và chặng | GĐ1 | Bộ máy AI | Must | FL-09 | FR-ATP-21 |
| SOW-23 | Gợi ý lưu trú | GĐ1 | Bộ máy AI | Should | FL-10 | FR-ATP-22 |
| SOW-24 | Gợi ý điểm tham quan | GĐ1 | Bộ máy AI | Must | FL-11 | FR-ATP-23 |
| SOW-25 | Gợi ý ăn uống | GĐ1 | Bộ máy AI | Should | FL-12 | FR-ATP-24 |
| SOW-26 | Ước tính chi phí | GĐ1 | Bộ máy AI | Must | FL-13 | BR-ATP-20; FR-ATP-25 |
| SOW-27 | Giờ mở cửa và thời lượng | GĐ1 | Bộ máy AI | Must | FL-14 | FR-ATP-28, 55 |
| SOW-28 | Liên kết nhà cung cấp | GĐ1 | Dữ liệu và tích hợp | Could | FL-30 | FR-ATP-27 |
| SOW-30 | Lưu, mở lại và chọn lịch trình | GĐ1 | Ứng dụng | Must | FL-15 | BR-ATP-30; FR-ATP-34 |
| SOW-31 | Chỉnh sửa thủ công | GĐ1 | Ứng dụng | Must (đánh dấu cố định: Could) | FL-16 | BR-ATP-30; FR-ATP-30, 35 |
| SOW-32 | Tạo lại lịch trình | GĐ1 | Bộ máy AI | Could | FL-20 | FR-ATP-33, 35 |
| SOW-40 | Bản đồ và tuyến đường | GĐ1 | Ứng dụng | Must | FL-17 | BR-ATP-40; FR-ATP-40, 41 |
| SOW-41 | Thứ tự điểm đến | GĐ1 | Bộ máy AI | Should | FL-18 | FR-ATP-45 |
| SOW-51 | Dữ liệu 6 điểm đến | GĐ1 | Dữ liệu và tích hợp | Must | FL-35 | TR-ATP-02 |
| SOW-52 | Hướng dẫn người dùng mới | GĐ1 | Ứng dụng | Should | FL-36 | TR-ATP-03 |
| SOW-60 | Bảo mật và quyền riêng tư | GĐ1 | Phát hành và vận hành | Must | FL-31 | FR-ATP-111; NFR-ATP-01, 03, 05, 06, 07; TR-ATP-04 |
| SOW-61 | Hiệu năng và độ sẵn sàng | GĐ1 | Phát hành và vận hành | Must | FL-32 | NFR-ATP-10, 11, 12 |
| SOW-62 | Đánh giá chất lượng phương án | GĐ1 | Phát hành và vận hành | Must | FL-33 | NFR-ATP-20 |
| SOW-33 | Tối ưu theo yêu cầu | GĐ2 | Bộ máy AI | Should | FL-19 | FR-ATP-32 |
| SOW-34 | Chatbot chỉnh lịch | GĐ2 | Bộ máy AI | Must | FL-21 | SR-ATP-30; FR-ATP-31 |
| SOW-42 | Offline | GĐ2 | Ứng dụng | Should | FL-22 | SR-ATP-43; FR-ATP-43, 44; NFR-ATP-04 |
| SOW-43 | Tối ưu mọi điểm dừng | GĐ2 | Bộ máy AI | Should | FL-37 | FR-ATP-42 |
| SOW-75 | Chi tiêu thực tế | GĐ2 | Ứng dụng | Should | FL-28 | BR-ATP-90; FR-ATP-90, 91, 92 |
| SOW-76 | Nhắc lịch trình | GĐ2 | Ứng dụng | Should | FL-29 | BR-ATP-100; FR-ATP-100 |
| SOW-70 | GPS, gợi ý gần và cảnh báo trễ | GĐ3 | Bộ máy AI | Should | FL-23 | BR-ATP-50; SR-ATP-50; FR-ATP-50, 51, 52; NFR-ATP-02 |
| SOW-71 | Thời tiết và hoạt động thay thế | GĐ3 | Bộ máy AI | Should | FL-24 | BR-ATP-50; FR-ATP-53, 54 |
| SOW-72 | Mạng xã hội | GĐ3 | Ứng dụng | Should (tương tác: Could) | FL-25 | BR-ATP-60; FR-ATP-60 đến 64 |
| SOW-73 | Gợi ý từ lịch trình cộng đồng | GĐ3 | Bộ máy AI | Should | FL-26 | BR-ATP-70; FR-ATP-70, 71 |
| SOW-74 | Chuyến đi nhóm | GĐ3 | Ứng dụng | Could | FL-27 | BR-ATP-80; FR-ATP-80 đến 83 |
| SOW-50 | Phát hành trên Google Play | GĐ3 | Phát hành và vận hành | Must | FL-34 | TR-ATP-01, 05 |

Tổng: 37 tính năng — GĐ1: 25 · GĐ2: 6 · GĐ3: 6. Mã của 26 tính năng GĐ1 ban đầu giữ nguyên từ SOW v0.1 (SOW-50 nay thuộc GĐ3); mã GĐ2 và GĐ3 (SOW-33, 34, 42, 43, 70 đến 76) cấp mới ngày 23/10/2026. TR-ATP-06 (closed testing) là yêu cầu Withdrawn ở BRD v0.9 nên không có dòng nào.

# 13. Phê duyệt

---

| **Vai** | **Họ tên** | **Ngày** | **Chữ ký** |
| --- | --- | --- | --- |
| Chủ dự án | Sang | | |

**Change log**

| **Ngày** | **Version** | **Thay đổi** |
| --- | --- | --- |
| 29/12/2026 | v0.6 (hiệu chỉnh) | SOW-20 và thuật ngữ phương án hợp lệ: thêm khung 07:00–22:00 khi bật chế độ lịch trải cả ngày, mặc định tắt (BRULE-ATP-45, 53, CR-016). Không đổi phạm vi, số tính năng hay ngày cổng. Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại) |
| 28/12/2026 | v0.6 (hiệu chỉnh) | SOW-23: nơi lưu trú có giá xếp trước (BRULE-ATP-28, TASK-141). Không đổi phạm vi, số tính năng hay ngày cổng. Bình chốt 28/12/2026, chờ Sang duyệt qua PR travel-spec #171 |
| 27/12/2026 | v0.6 (hiệu chỉnh) | SOW-20, mục tiêu OBJ-ATP-20 và tiêu chí GĐ1: ba phương án theo nhịp đi thay cách xếp theo ngân sách (CR-015). Không đổi số tính năng hay ngày cổng. Bình chốt hướng 27/12/2026, chờ Sang duyệt |
| 28/10/2026 | v0.6 | Theo báo cáo audit `research/FL-SOW-MP-AUDIT-2026-10-28.md` và quyết định 28/10/2026 của chủ dự án (phát hành Google Play chuyển sang GĐ3, bỏ closed testing khỏi phạm vi): số tính năng đổi từ 26 · 6 · 5 thành 25 · 6 · 6 (tổng 37), ngày ba cổng không đổi; SOW-50 sang GĐ3 (mục 4.3.2), chỉ còn TR-ATP-01, 05; TR-ATP-04 sang SOW-60; M1 chỉ còn UAT 25/25 và chỉ tiêu đo được; M3 thêm "đã nộp xin production"; bỏ mốc 29/10 và 12/11; RISK-ATP-09 bỏ, RISK-ATP-08 viết lại; closed testing là điều kiện ngoài của Google (mở chậm nhất 26/11/2026). Mục 12 thêm FR-ATP-29 (SOW-20), FR-ATP-111, NFR-ATP-06, 07, TR-ATP-04 (SOW-60) theo BRD v0.9; Mục 5.2 thêm AC-ATP-04 đến 06, 26, 27 và nêu cách nghiệm thu tính năng chưa có AC-ATP ở BRD 16b; tham chiếu Feature List v2.3, BRD v0.9, Master Plan v1.3. Chờ chủ dự án xác nhận |
| 28/10/2026 | v0.5 | Theo báo cáo audit `research/SOW-AUDIT-v0.4.md`, không đổi số tính năng hay ngày cổng: ghi mốc closed testing chậm nhất 29/10 và nộp xin production 12/11 (DECISIONS 25/10, 26/10); SOW-03 tách xoá trong ứng dụng và qua web (tối đa 7 ngày, BRULE-ATP-49); SOW-10, SOW-20 thêm quy tắc BRD v0.8; SOW-50, SOW-60 thêm nút báo phương án AI, đồng ý 18+, quy tắc mật khẩu (PRD-GD1 F-GD1-39, 40); SOW-52 thêm hành vi kiểm chứng; SOW-61 tách độ sẵn sàng khỏi UAT cổng M1; bổ sung 6 mã BRD còn thiếu ở Mục 12 (7 dòng); Mục 9 thêm hạ tầng máy chủ; RISK-ATP-09 nâng khả năng lên Cao; Mục 11 thêm Q-28; bổ sung thuật ngữ; xếp lại change log mới nhất ở trên. Chờ chủ dự án xác nhận |
| 25/10/2026 | v0.4 (hiệu chỉnh) | Đổi ngày cổng: M2 từ 19/11 thành 26/11, M3 từ 26/11 thành 10/12/2026; M1 giữ 12/11/2026. Không đổi phạm vi, tiêu chí cổng hay cơ chế §5.3. Sang xác nhận 26/10/2026 |
| 24/10/2026 | v0.4 (hiệu chỉnh) | Bỏ ngày mức bước và khoảng thời gian ("3 tuần", "1 tuần", ngày bắt đầu, 26/10, 09/11, 25/10…); chỉ giữ ngày ba cổng M1 12/11, M2 19/11, M3 26/11/2026. Không đổi phạm vi, tiêu chí cổng hay cơ chế §5.3. Sang xác nhận 26/10/2026 |
| 24/10/2026 | v0.4 | Làm rõ câu chữ theo quyết định của chủ dự án tại checkpoint PRD-GD1 (23/10/2026), không đổi phạm vi: SOW-30 mở lại trên mọi thiết bị khi đăng nhập, không đồng bộ offline/thời gian thực (OQ-05); SOW-03 bản sao lưu xoá trong tối đa 30 ngày, đóng Q-25; Mục 8 làm rõ câu đồng bộ; tham chiếu BRD v0.8 |
| 23/10/2026 | v0.3 | Chốt lịch: bắt đầu 23/10/2026; GĐ1 3 tuần (M1 12/11), GĐ2 và GĐ3 mỗi giai đoạn 1 tuần (M2 19/11, M3 26/11). Mục tiêu số một của GĐ1 là AI tạo được lịch trình (OBJ-ATP-02, tiêu chí đầu tiên của cổng M1). Công khai trên Google Play chuyển sang cổng M2; độ sẵn sàng không còn là tiêu chí cổng; khắc phục cổng không đạt trong 3 ngày làm việc |
| 23/10/2026 | v0.2 | Viết lại theo mẫu SOW 3 giai đoạn: thuật ngữ, phạm vi theo trụ cột, nhãn AI đề xuất, ba cổng M1, M2, M3, phụ lục dịch vụ bên thứ ba; thêm 11 tính năng GĐ2, GĐ3; lịch tính từ ngày bắt đầu |
| 22/10/2026 | v0.1 | Khởi tạo, chỉ cam kết bản đầu (26 tính năng) |
