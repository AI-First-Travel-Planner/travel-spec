# AI Travel Planner Requirements

> **Đã được thay bằng [BRD v0.6](./BRD-ai-travel-planner.md) (23/10/2026) — chỉ còn giá trị lịch sử.** Phạm vi, giai đoạn, mức ưu tiên và tiêu chí nghiệm thu hiện hành nằm ở BRD, [Feature List v2.1](./feature-list.md), [Master Plan v1.1](./master-plan.md) và [SOW v0.2](./SOW-ai-travel-planner.md). Nhiều nội dung dưới đây đã đổi, ví dụ: 5 phương án → 3 phương án; ngân sách không vượt → được vượt nhưng nêu phần vượt; Core/Optional/Future → Giai đoạn 1, 2, 3. Mã FR-xx ở đây được truy vết sang mã FR-ATP-xx tại BRD mục 19b.

## 1. Mục đích

Tài liệu này chuyển các chức năng trong `Docs/Module-baseline.md` thành yêu cầu chức năng theo từng module. Mỗi yêu cầu có mã định danh để tiện theo dõi, thiết kế, triển khai và kiểm thử.

## 2. Yêu cầu chức năng

### Module 1: Authentication & User Profile

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-01 | Đăng ký tài khoản | Hệ thống phải cho phép người dùng tạo tài khoản bằng email và mật khẩu. | High | Core |
| FR-02 | Đăng nhập / đăng xuất | Hệ thống phải cho phép người dùng đăng nhập và đăng xuất khỏi tài khoản. | High | Core |
| FR-03 | Đăng nhập Google | Hệ thống có thể cho phép người dùng đăng nhập bằng tài khoản Google. | Medium | Optional |
| FR-04 | Quản lý hồ sơ du lịch | Hệ thống phải cho phép người dùng thiết lập và cập nhật độ tuổi, sở thích, phong cách du lịch, ngân sách thường dùng và phương tiện yêu thích. | High | Core |
| FR-05 | Lưu sở thích cá nhân | Hệ thống phải lưu sở thích của người dùng để cá nhân hóa các đề xuất. | High | Core |

### Module 2: Create Trip

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-06 | Tạo chuyến đi | Hệ thống phải cho phép người dùng tạo chuyến đi với điểm đến, ngày bắt đầu, số ngày, số người và ngân sách. | High | Core |
| FR-07 | Nhập yêu cầu du lịch | Hệ thống phải cho phép người dùng nhập sở thích, phong cách du lịch, phương tiện mong muốn và loại chuyến đi. | High | Core |
| FR-08 | Phân tích yêu cầu chuyến đi | Hệ thống phải phân tích yêu cầu dựa trên sở thích, ngân sách, thời gian và dữ liệu liên quan. | High | Core |

### Module 3: AI Travel Planner

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-09 | Tạo lịch trình | Hệ thống phải tạo lịch trình theo từng ngày, bao gồm thời gian, địa điểm và thứ tự hoạt động. | High | Core |
| FR-10 | Đề xuất phương tiện | Hệ thống phải đề xuất phương tiện dựa trên khoảng cách, thời gian di chuyển, chi phí, số người và phương tiện yêu thích. | High | Core |
| FR-11 | Đề xuất nơi lưu trú | Hệ thống phải đề xuất khách sạn hoặc nơi lưu trú dựa trên ngân sách, vị trí, đánh giá và khoảng cách đến điểm tham quan. | Medium | Core |
| FR-12 | Đề xuất điểm tham quan | Hệ thống phải đề xuất địa điểm vui chơi dựa trên sở thích, xu hướng, đánh giá cộng đồng và khoảng cách. | High | Core |
| FR-13 | Đề xuất địa điểm ăn uống | Hệ thống phải đề xuất địa điểm ăn uống dựa trên món ăn, giá cả, đánh giá và vị trí. | Medium | Core |
| FR-14 | Ước tính chi phí | Hệ thống phải ước tính chi phí chuyến đi, bao gồm ăn uống, lưu trú, di chuyển, vé tham quan, gửi xe và chi phí dự phòng. | High | Core |

### Module 4: Quản lý và chỉnh sửa lịch trình

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-15 | Chỉnh sửa lịch trình thủ công | Hệ thống phải cho phép người dùng thêm, xóa, sắp xếp lại địa điểm và thay đổi thời gian hoạt động trong lịch trình. | High | Core |
| FR-16 | Chỉnh sửa bằng chatbot AI | Hệ thống phải cho phép người dùng gửi yêu cầu bằng ngôn ngữ tự nhiên để chỉnh sửa lịch trình. | High | Core |
| FR-17 | Tối ưu lịch trình theo yêu cầu | Hệ thống phải xử lý các yêu cầu như đi gần hơn, tiết kiệm hơn hoặc giảm thời gian di chuyển. | Medium | Core |
| FR-18 | Tạo lại lịch trình | Hệ thống phải tạo lại lịch trình khi người dùng thay đổi phong cách hoặc nhu cầu chuyến đi. | Medium | Core |

### Module 5: Map & Route

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-19 | Hiển thị địa điểm trên bản đồ | Hệ thống phải hiển thị điểm tham quan, nơi lưu trú và địa điểm ăn uống trên bản đồ. | High | Core |
| FR-20 | Hiển thị tuyến đường | Hệ thống phải hiển thị tuyến đường di chuyển giữa các địa điểm trong lịch trình. | High | Core |
| FR-21 | Tối ưu tuyến đường | Hệ thống phải sắp xếp thứ tự địa điểm nhằm giảm thời gian và chi phí di chuyển. | Medium | Core |
| FR-22 | Truy cập lịch trình offline | Hệ thống phải cho phép người dùng xem lịch trình đã tải trước khi mất kết nối Internet. | Medium | Optional |
| FR-23 | Lưu dữ liệu cục bộ | Hệ thống phải lưu tạm dữ liệu chuyến đi trên thiết bị khi ngoại tuyến và đồng bộ dữ liệu lên máy chủ khi có kết nối trở lại. | Medium | Optional |

### Module 6: Smart Real-time Recommendation

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-24 | Lấy vị trí hiện tại | Hệ thống có thể lấy vị trí hiện tại của người dùng thông qua GPS. | Medium | Optional |
| FR-25 | Gợi ý địa điểm gần đó | Hệ thống có thể đề xuất địa điểm gần vị trí hiện tại dựa trên sở thích của người dùng. | Medium | Optional |
| FR-26 | Cảnh báo lịch trình | Hệ thống có thể phát hiện nguy cơ người dùng không kịp lịch trình và đề xuất điều chỉnh. | Medium | Optional |
| FR-27 | Tích hợp dữ liệu thời tiết | Hệ thống có thể lấy dữ liệu thời tiết, bao gồm nhiệt độ, trạng thái thời tiết và dự báo theo giờ hoặc ngày. | Medium | Optional |
| FR-28 | Đề xuất theo thời tiết | Hệ thống có thể đề xuất hoạt động thay thế khi thời tiết không phù hợp với lịch trình. | Medium | Optional |
| FR-29 | Phân tích ngữ cảnh thời gian | Hệ thống có thể kiểm tra giờ mở cửa, thời lượng tham quan và thời gian hiện tại khi đánh giá lịch trình. | Medium | Optional |

### Module 7: Social Network

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-30 | Chia sẻ trải nghiệm chuyến đi | Hệ thống có thể cho phép người dùng đăng chuyến đi, lịch trình, chi phí, hình ảnh và đánh giá. | Medium | Future |
| FR-31 | Lưu lịch trình cộng đồng | Hệ thống có thể cho phép người dùng xem và lưu lịch trình của người khác làm mẫu. | Medium | Future |
| FR-32 | Đánh giá địa điểm | Hệ thống có thể cho phép người dùng đánh giá địa điểm bằng điểm số, chi phí và nhận xét. | Medium | Future |
| FR-33 | Tương tác với nội dung | Hệ thống có thể cho phép người dùng thích, lưu chuyến đi hoặc địa điểm và theo dõi người dùng khác. | Low | Future |

### Module 8: AI Recommendation Engine sử dụng RAG

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-34 | Truy xuất dữ liệu cộng đồng | Hệ thống có thể truy xuất các lịch trình cộng đồng tương tự dựa trên ngân sách, sở thích và đánh giá. | Medium | Future |
| FR-35 | Cá nhân hóa lịch trình tham khảo | Hệ thống có thể điều chỉnh lịch trình tham khảo theo ngân sách, thời gian và sở thích của người dùng. | Medium | Future |

### Module 9: Group Trip

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-36 | Tạo chuyến đi nhóm | Hệ thống có thể cho phép người dùng tạo chuyến đi nhóm và mời thành viên. | Low | Future |
| FR-37 | Chỉnh sửa lịch trình cộng tác | Hệ thống có thể cho phép thành viên cùng chỉnh sửa lịch trình nhóm. | Low | Future |
| FR-38 | Bình chọn địa điểm | Hệ thống có thể cho phép thành viên bình chọn địa điểm trong chuyến đi. | Low | Future |
| FR-43 | Chia sẻ chi phí nhóm | Hệ thống có thể cho phép nhóm ghi nhận người thanh toán, số tiền và cách chia chi phí. | Low | Future |

### Module 10: Expense Management

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-39 | Ghi nhận chi phí | Hệ thống có thể cho phép người dùng ghi lại chi phí ăn uống, lưu trú, di chuyển, vé và chi phí phát sinh. | Medium | Optional |
| FR-40 | Theo dõi ngân sách | Hệ thống có thể tính toán và hiển thị ngân sách còn lại dựa trên các khoản chi đã ghi nhận. | Medium | Optional |
| FR-41 | Cảnh báo chi phí | Hệ thống có thể cảnh báo khi chi tiêu vượt hoặc có nguy cơ vượt ngân sách. | Medium | Optional |

### Module 11: Notification System

| ID | Tên yêu cầu | Requirement | Priority | Scope |
| --- | --- | --- | --- | --- |
| FR-42 | Nhắc lịch trình | Hệ thống có thể gửi thông báo nhắc giờ di chuyển, giờ check-in và hoạt động tiếp theo. | Medium | Optional |

## 3. Tiêu chí nghiệm thu sơ bộ

Các tiêu chí dưới đây giúp kiểm thử hành vi từ góc nhìn người dùng. Các quyết định được chủ dự án chốt trong buổi phỏng vấn ngày 2026-10-15 được ghi trực tiếp; các điểm chưa chốt vẫn được đánh dấu.

### Module 1: Authentication & User Profile

- **FR-01:** Với email và mật khẩu hợp lệ chưa được đăng ký, hệ thống tạo tài khoản và cho phép đăng nhập; email sai định dạng hoặc email đã tồn tại phải nhận thông báo lỗi phù hợp và không tạo tài khoản trùng. Mật khẩu không được lưu dạng văn bản thuần [S2, S3].
- **FR-02:** Đăng nhập với thông tin đúng mở phiên của đúng tài khoản; thông tin sai không mở phiên; sau đăng xuất, phiên hiện tại không còn truy cập được tài nguyên cần đăng nhập.
- **FR-03:** Đăng nhập Google thành công chỉ khi hệ thống xác minh được danh tính từ luồng OpenID Connect; người dùng hủy hoặc nhà cung cấp từ chối thì không tạo phiên đăng nhập [S5].
- **FR-04:** Sau khi lưu và mở lại hồ sơ, các trường tuổi, sở thích, phong cách, ngân sách và phương tiện đã chọn vẫn được giữ nguyên.
- **FR-05:** Thay đổi sở thích được lưu và được gửi trong dữ liệu đầu vào của lần tạo đề xuất kế tiếp; khi chưa có sở thích, hệ thống không được giả định một sở thích cụ thể.

### Module 2: Create Trip

- **FR-06:** Với điểm đến, ngày bắt đầu, số ngày lịch (tính cả ngày đi và ngày về), số người và ngân sách hợp lệ, hệ thống tạo một chuyến đi lưu được; thiếu trường bắt buộc hoặc nhập số ngày/số người không hợp lệ thì báo lỗi tại trường tương ứng và không tạo chuyến đi. Giới hạn tối đa về số ngày, số người và ngân sách chưa chốt.
- **FR-07:** Người dùng có thể chọn hoặc bỏ trống từng tùy chọn sở thích, phong cách, phương tiện và loại chuyến đi; giá trị đã chọn được lưu cùng chuyến đi.
- **FR-08:** Khi gửi yêu cầu phân tích, hệ thống sử dụng các thuộc tính chuyến đi và hồ sơ hiện có; kết quả tạo lịch trình phải liên kết đúng chuyến đi và không được âm thầm thay đổi dữ liệu đầu vào.

### Module 3: AI Travel Planner

- **FR-09:** Hệ thống trả về tối đa 5 phương án lịch trình; nếu có ít hơn 5 phương án hợp lệ thì trả về số phương án thực có và không tạo phương án giả. Mỗi lịch trình có đúng số ngày lịch của chuyến đi; mỗi hoạt động có ngày, giờ và địa điểm; các hoạt động cùng ngày được sắp theo thời gian và không chồng lấn thời lượng. Giờ được hiểu theo múi giờ địa phương tại điểm đến. Hoạt động người dùng đánh dấu cố định không bị AI di chuyển hoặc xóa; hệ thống không xếp địa điểm ngoài giờ mở cửa đã biết và cảnh báo nếu thiếu dữ liệu giờ mở cửa.
- **FR-10:** Mỗi chặng được đề xuất nêu phương tiện và thông tin thời gian/khoảng cách/chi phí khi nguồn dữ liệu có cung cấp; dữ liệu không có phải được đánh dấu chưa xác định, không hiển thị như dữ kiện chắc chắn.
- **FR-11:** Mỗi lựa chọn lưu trú hiển thị các thông tin có sẵn về giá, vị trí, đánh giá và khoảng cách; thiếu dữ liệu phải được thể hiện rõ. Ước tính tổng chi phí chuyến đi không được vượt ngân sách người dùng nhập.
- **FR-12:** Kết quả có địa điểm tham quan và các thông tin sẵn có để người dùng đối chiếu với sở thích, đánh giá và vị trí. Số lượng kết quả cụ thể cho địa điểm, khách sạn và nhà hàng chưa chốt.
- **FR-13:** Kết quả ăn uống hiển thị các thông tin có sẵn về loại món, mức giá, đánh giá và vị trí; hệ thống phân biệt rõ thông tin thiếu với thông tin bằng không.
- **FR-14:** Hệ thống hiển thị tổng ước tính và các khoản theo nhóm chi phí; tổng bằng tổng các khoản được tính vào ước tính, dùng VND, nêu nguồn/thời điểm cập nhật nếu có và báo rõ khoản chưa có dữ liệu. Giá là ước tính, không được trình bày như giá đặt dịch vụ hiện hành.

### Module 4: Quản lý và chỉnh sửa lịch trình

- **FR-15:** Thêm, xóa, đổi thứ tự hoặc đổi giờ một hoạt động được phản ánh trong lịch trình đã lưu và vẫn còn sau khi tải lại; hệ thống từ chối lịch trình có giờ bắt đầu sau giờ kết thúc.
- **FR-16:** Với yêu cầu ngôn ngữ tự nhiên gắn với một chuyến đi, chatbot trả về nội dung phản hồi và thay đổi lịch trình tương ứng; nếu không hiểu hoặc không thể thực hiện, lịch trình cũ được giữ nguyên và người dùng được thông báo.
- **FR-17:** Với yêu cầu tối ưu được hỗ trợ, kết quả nêu mục tiêu đã áp dụng và các thay đổi; yêu cầu “rẻ hơn” phải giảm tổng chi phí mà vẫn giữ ngày chuyến đi và sở thích chính. Nếu không thể cải thiện theo mục tiêu đó thì phải báo rõ thay vì tuyên bố đã tối ưu.
- **FR-18:** Sau khi người dùng cập nhật sở thích hoặc nhu cầu, lịch trình mới phản ánh giá trị mới và vẫn tôn trọng ngày đi, số ngày, số người và ngân sách đã nhập; hoạt động đã chỉnh sửa thủ công hoặc đánh dấu cố định được giữ nguyên, chỉ tạo lại phần còn lại.

### Module 5: Map & Route

- **FR-19:** Mỗi địa điểm có tọa độ hợp lệ được thể hiện trên bản đồ với loại địa điểm tương ứng; địa điểm thiếu tọa độ được liệt kê hoặc báo trạng thái không thể định vị.
- **FR-20:** Tuyến đường được vẽ theo đúng thứ tự các điểm trong lịch trình; khi dịch vụ bản đồ không trả được tuyến, hệ thống báo không có dữ liệu tuyến thay vì hiển thị tuyến giả.
- **FR-21:** Kết quả tối ưu thể hiện thứ tự điểm dừng mới và ước tính trước/sau cho mục tiêu được chọn; không khẳng định đồng thời giảm thời gian và chi phí nếu dữ liệu chỉ chứng minh một mục tiêu [S8].
- **FR-22:** Sau khi tải trước thành công, người dùng bật chế độ máy bay và vẫn mở, đọc được các trường lịch trình đã tải; nội dung chưa tải trước không được giả là khả dụng offline [S7].
- **FR-23:** Khi mất mạng, thay đổi được giữ trên thiết bị; sau khi mạng trở lại, thay đổi được gửi đồng bộ hoặc báo trạng thái xung đột/thất bại, không bị xóa âm thầm [S7].

### Module 6: Smart Real-time Recommendation

- **FR-24:** Trên Android, hệ thống chỉ lấy vị trí nền trong chuyến đi đang diễn ra để hỗ trợ cảnh báo trễ lịch, sau khi người dùng cấp quyền cần thiết; khi quyền bị từ chối hoặc thu hồi, chức năng vị trí dừng và phần còn lại của ứng dụng vẫn dùng được [S6].
- **FR-25:** Khi có vị trí và dữ liệu địa điểm, danh sách gợi ý hiển thị khoảng cách/thời gian di chuyển và ưu tiên địa điểm phù hợp sở thích theo thời gian di chuyển và phương tiện, không dùng bán kính cố định.
- **FR-26:** Khi ETA dự kiến muộn hơn giờ bắt đầu hoạt động ít nhất 15 phút, hệ thống nêu hoạt động bị ảnh hưởng và gợi ý điều chỉnh; lịch trình không tự thay đổi.
- **FR-27:** Bản tin thời tiết hiển thị vị trí, thời điểm/dải thời gian dự báo, đơn vị và trạng thái lỗi khi nhà cung cấp không có dữ liệu; nhà cung cấp và quy tắc làm mới chưa chốt [S9].
- **FR-28:** Khi xác suất mưa từ 60% trở lên trong khung giờ hoạt động ngoài trời, hệ thống nêu lý do và đề xuất hoạt động thay thế; chỉ cập nhật lịch trình sau khi người dùng chọn áp dụng.
- **FR-29:** Đề xuất theo thời gian hiển thị giờ mở cửa, thời lượng tham quan và múi giờ địa phương tại điểm đến nếu dữ liệu có sẵn; giờ mở cửa không xác định phải được phân biệt với địa điểm đã đóng.

### Module 7: Social Network

- **FR-30:** Bài đăng hợp lệ lưu được các trường chuyến đi đã chọn và ảnh tải lên; mặc định bài đăng công khai trong cộng đồng, người đăng có thể chọn riêng tư. Người dùng có thể báo cáo nội dung; quản trị viên xem xét và có thể ẩn/gỡ nội dung vi phạm.
- **FR-31:** Lưu một lịch trình làm mẫu khiến lịch trình xuất hiện trong danh sách đã lưu; lưu lặp lại không tạo bản ghi trùng và người dùng có thể bỏ lưu.
- **FR-32:** Đánh giá hợp lệ lưu được điểm 1–5 sao, chi phí và nhận xét; mỗi người dùng có tối đa một đánh giá cho mỗi địa điểm và có thể sửa hoặc xóa đánh giá của mình; dữ liệu ngoài thang điểm hoặc sai định dạng bị từ chối.
- **FR-33:** Like, lưu và follow có trạng thái bật/tắt đúng với thao tác; thao tác lặp không làm tăng số lượng nhiều lần.

### Module 8: AI Recommendation Engine sử dụng RAG

- **FR-34:** Truy vấn chỉ trả về các lịch trình cộng đồng thỏa điều kiện lọc đã cấu hình; mỗi kết quả dẫn tới nguồn lịch trình đã dùng và không đưa dữ liệu riêng tư vào kết quả. Ngưỡng tương đồng và quy tắc xếp hạng cần được quyết định.
- **FR-35:** Lịch trình được cá nhân hóa phải khớp số ngày và các giới hạn cứng về ngân sách đã xác định; nếu không tìm thấy phương án phù hợp, hệ thống nêu giới hạn không đáp ứng thay vì tuyên bố kết quả hợp lệ.

### Module 9: Group Trip

- **FR-36:** Người tạo nhóm có thể gửi lời mời; người nhận chưa chấp nhận không có quyền truy cập nội dung riêng của nhóm; lời mời hết hạn/từ chối không cấp quyền.
- **FR-37:** Mọi thành viên đã tham gia nhóm có thể chỉnh sửa lịch trình; thay đổi được phản ánh với các thành viên khác. Nếu hai thành viên sửa cùng mục gần như đồng thời, hệ thống báo xung đột và cho chọn phiên bản, không ghi đè âm thầm.
- **FR-38:** Mỗi thành viên chỉ có một phiếu hiệu lực cho mỗi lượt bình chọn và có thể đổi phiếu trước khi trưởng nhóm đóng lượt bình chọn; kết quả hiển thị số phiếu theo lựa chọn. Khi hòa phiếu, hệ thống báo hòa để trưởng nhóm quyết định.
- **FR-43:** Mỗi khoản chi nhóm ghi nhận người trả, tổng tiền và phần chia cho thành viên; hệ thống hỗ trợ chia đều, chia theo tỷ lệ và nhập số tiền riêng. Tổng các phần chia phải bằng tổng tiền; phần dư khi chia đều được cộng vào phần của người đã thanh toán.

### Module 10: Expense Management

- **FR-39:** Khoản chi hợp lệ lưu được số tiền VND dương, loại chi, chuyến đi và người nhập; giá trị sai định dạng hoặc không dương bị từ chối.
- **FR-40:** Ngân sách còn lại bằng ngân sách chuyến đi trừ tổng chi phí được tính; thêm, sửa hoặc xóa khoản chi cập nhật lại số dư nhất quán.
- **FR-41:** Hệ thống cảnh báo khi tổng chi đạt 80% ngân sách và khi vượt 100%; thông báo hiển thị số đã chi, ngân sách và số tiền còn lại hoặc phần vượt.

### Module 11: Notification System

- **FR-42:** Khi thông báo được bật và quyền thiết bị được cấp, hệ thống gửi lời nhắc 30 phút trước hoạt động theo giờ địa phương tại điểm đến; khi quyền bị từ chối, lịch trình vẫn dùng được và không gửi lời nhắc trùng.

## 4. Yêu cầu phi chức năng đề xuất sau research

Các yêu cầu dưới đây được đề xuất từ tài liệu hướng dẫn; cần được chủ dự án xác nhận trước khi đưa vào baseline chính thức.

- **NFR-01 — Bảo vệ thông tin xác thực:** Mật khẩu không được lưu hoặc ghi log dưới dạng văn bản thuần; hệ thống dùng thuật toán băm mật khẩu chuyên dụng có salt và cấu hình thích ứng [S2, S3].
- **NFR-02 — Quyền riêng tư vị trí:** Quyền vị trí chỉ được yêu cầu theo ngữ cảnh chức năng; từ chối quyền không chặn tính năng không cần vị trí. Trên Android, vị trí nền chỉ được dùng để cảnh báo trễ trong chuyến đi đang diễn ra và phải dừng ngoài thời gian chuyến đi [S6].
- **NFR-03 — Lưu trữ di động an toàn:** Bí mật xác thực và dữ liệu nhạy cảm không được lưu trên vùng lưu trữ dùng chung ở dạng không bảo vệ; cần áp dụng kiểm soát lưu trữ, truyền tải và quyền riêng tư phù hợp [S10].
- **NFR-04 — Toàn vẹn offline:** Dữ liệu đã ghi cục bộ phải còn đọc được sau khi ứng dụng khởi động lại; lỗi đồng bộ hoặc xung đột phải hiển thị rõ và không làm mất bản sửa chưa đồng bộ [S7].
- **NFR-05 — Tính minh bạch dữ liệu ngoài:** Giá, thời tiết, đánh giá và thời gian di chuyển phải được đánh dấu là ước tính hoặc dữ liệu do nhà cung cấp trả về; hiển thị thời điểm cập nhật khi nguồn có thông tin đó và báo rõ khi không lấy được dữ liệu [S8, S9].
- **NFR-06 — Thời gian phản hồi API:** Thời gian phản hồi p95 của API thông thường phải dưới 2 giây, không tính thời gian xử lý AI hoặc dịch vụ bên thứ ba.
- **NFR-07 — Thời gian tạo lịch trình AI:** Thời gian phản hồi p95 của chức năng tạo lịch trình phải dưới 60 giây khi nhà cung cấp AI hoạt động bình thường; cần xác định cách xử lý ngoại lệ/sự cố nhà cung cấp trong kế hoạch đo.
- **NFR-08 — Độ sẵn sàng backend:** Backend phải đạt độ sẵn sàng 99.5% mỗi tháng, không tính thời gian bảo trì đã thông báo.
- **NFR-09 — Chất lượng top-5:** Trên bộ kiểm thử gắn nhãn đã được phê duyệt, ít nhất 4 trong 5 phương án gợi ý đầu tiên phải được nhóm đánh giá là phù hợp. Cần xây dựng dataset, hướng dẫn gắn nhãn và quy tắc tính điểm trước khi nghiệm thu.

## 5. Quy tắc và giới hạn

- Các gợi ý thời gian thực không được tự động thay đổi lịch trình; người dùng quyết định có áp dụng đề xuất hay không.
- Khi mất Internet, người dùng vẫn có thể xem lịch trình đã tải trước và dữ liệu vị trí có thể được lưu tạm để đồng bộ sau. Các chức năng cần API, AI hoặc dịch vụ định tuyến tạm thời không khả dụng.
- Định vị nền chỉ phục vụ cảnh báo trễ trong chuyến đi đang diễn ra trên Android; không theo dõi ngoài chuyến đi.
- Module RAG truy xuất và điều chỉnh dữ liệu lịch trình cộng đồng; hệ thống không tự huấn luyện lại mô hình AI.
- Social Network không bao gồm chat realtime, video ngắn, livestream hoặc marketplace.

## 6. Ghi chú

- FR-01 đến FR-42 giữ mã và mức ưu tiên/phạm vi từ bảng Functional Requirement trong tài liệu baseline.
- FR-43 được bổ sung để biểu diễn chức năng chia sẻ chi phí nhóm có nêu trong mô tả Module 9 nhưng chưa có dòng tương ứng trong bảng Functional Requirement baseline.
- Các tiêu chí nghiệm thu trong tài liệu này là bản đề xuất được diễn giải từ baseline; chúng không hàm ý rằng các tích hợp/API hoặc tính năng Optional/Future đã được chốt triển khai.
- NFR-01 đến NFR-05 là yêu cầu phi chức năng đề xuất từ research; NFR-06 đến NFR-09 là mục tiêu sơ bộ đã được chủ dự án chấp thuận trong buổi phỏng vấn ngày 2026-10-15.
- Các lựa chọn đã chốt và các nội dung còn TBD được ghi trong [`research.md`](./research.md).
