# BRD — AI Travel Planner

> **BRD — AI Travel Planner** · Schema: BRD-1.2 · Yêu cầu nghiệp vụ cấp cao để chủ dự án phê duyệt, làm nguồn cho SOW, PRD và Design Spec. Phạm vi và phân kỳ theo [feature-list.md](./feature-list.md) và [master-plan.md](./master-plan.md); tiêu chí chi tiết từng chức năng ở [requirements.md](./research/requirements.md); quyết định phỏng vấn ở [research.md](./research/research.md).
>
> Thông tin còn thiếu có mã Q-xx, liệt kê ở mục 17.
>
> **Trạng thái: Nháp — chờ ký.** Cổng nghiệm thu: M1 12/11/2026 · M2 26/11/2026 · M3 10/12/2026. Không khảo sát người dùng cuối (chủ dự án quyết, RISK-ATP-04).

**Mục lục:** [0 Kiểm soát tài liệu](#0--kiểm-soát-tài-liệu) · [1 Tóm tắt](#1--tóm-tắt-điều-hành) · [2 Business Need](#2--business-need) · [3 Hiện trạng](#3--hiện-trạng-as-is) · [4 Mục tiêu](#4--mục-tiêu-nghiệp-vụ) · [5 Phạm vi](#5--phạm-vi) · [6 Business case](#6--business-case-tóm-tắt) · [7 Các bên](#7--các-bên-liên-quan) · [8 Yêu cầu](#8--yêu-cầu) · [9 Quy tắc](#9--quy-tắc-nghiệp-vụ) · [10 Quy trình](#10--quy-trình-chính-to-be-và-tích-hợp) · [11 Gap](#11--gap-as-is--to-be) · [12 Chuyển đổi](#12--tác-động-và-chuyển-đổi) · [13 Giả định](#13--giả-định) · [13b Phụ thuộc chéo](#13b--phụ-thuộc-chéo) · [14 Ràng buộc](#14--ràng-buộc) · [15 Rủi ro](#15--rủi-ro) · [16 Thành công](#16--tiêu-chí-thành-công) · [16b Nghiệm thu](#16b--tiêu-chí-nghiệm-thu) · [17 Câu hỏi treo](#17--vênh-nguồn-và-câu-hỏi-treo) · [18 Thuật ngữ](#18--thuật-ngữ) · [19 Truy vết](#19--truy-vết-2-chiều) · [20 Phê duyệt](#20--phê-duyệt-và-quy-tắc-thay-đổi)

## 0 · Kiểm soát tài liệu

| Mục | Giá trị |
|---|---|
| Tài liệu | BRD · AI Travel Planner (mã ATP) |
| Dự án | AI Travel Planner (thư mục `ai-first-planner`) — không có hợp đồng |
| Tham chiếu SOW | [SOW v0.6](./SOW-ai-travel-planner.md) — 3 giai đoạn, cổng nghiệm thu M1, M2, M3, mã SOW-xx |
| Nguồn | [feature-list.md](./feature-list.md) · [master-plan.md](./master-plan.md) · [requirements.md](./requirements.md) · [research.md](./research.md) · Phỏng vấn chủ dự án 15/10/2026 · Chủ dự án xác nhận 22/10/2026, 23/10/2026 và 26/10/2026 |
| Mã phiên làm rõ | 22/10/2026: K1, K2 = khởi tạo BRD vòng 1, 2 · C1–C4 = cập nhật theo feature list vòng 1–4 · P1–P3 = chốt điểm còn mở vòng 1–3 · P4 = chốt sau audit v0.3 · R1 = định vị lại thành dự án sản phẩm. 23/10/2026: S1 = làm SOW theo mẫu, vòng 1 · S2 = kiểm tra BRD và feature list · S3 = chốt lịch và mục tiêu GĐ1. Ví dụ "P1-Q3" = vòng P1, câu Q3. |
| Người duyệt | Sang (chủ dự án) |
| Trạng thái | Nháp |
| Version | v0.9 |
| Change log | Xem bảng ngay dưới |
| Quy tắc sau ký | Mọi thay đổi yêu cầu qua Change Request (CR-xx), ký lại nếu đổi phạm vi |
| Tài liệu kế tiếp | PRD → Feature List → Design Spec · PRD Giai đoạn 1: [`afp-ecosystem/prd/PRD-GD1.md`](../afp-ecosystem/prd/PRD-GD1.md) v2.1 |

| Version | Ngày | Thay đổi |
|---|---|---|
| v0.9 (hiệu chỉnh) | 31/12/2026 | BRULE-ATP-80: chỉ thành viên được Trưởng nhóm cấp quyền mới sửa được lịch trình nhóm (CR-027). Bình chốt; Sang đồng ý, Bình báo lại 31/12/2026 |
| v0.9 (hiệu chỉnh) | 31/12/2026 | BRULE-ATP-50: ngoại lệ ảnh Google Maps ở bản demo nội bộ áp dụng cho cả điểm tham quan (CR-020 §8). Bình chọn 31/12/2026; chờ Sang duyệt trên PR |
| v0.9 (hiệu chỉnh) | 30/12/2026 | BRULE-ATP-50: thêm ngoại lệ ảnh Google Maps cho quán ăn, chỗ ở ở bản demo nội bộ (CR-020). Bình chốt; Sang đồng ý, Bình báo lại 30/12/2026; chờ duyệt trên PR |
| v0.9 (hiệu chỉnh) | 29/12/2026 | BRULE-ATP-45: thêm luật khung 07:00–22:00 và giờ đi chỉ cắt chuyến trong ngày; thêm BRULE-ATP-53: chừa giờ ăn, nghỉ, nhận và trả phòng, trải nơi tham quan cả ngày; mục 18 phương án hợp lệ theo đó (CR-016). Chỉ áp dụng khi bật chế độ lịch trải cả ngày, mặc định tắt. Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại) |
| v0.9 (hiệu chỉnh) | 29/12/2026 | Thêm BRULE-ATP-52: chỉ phương án Khám phá nhiều được vượt ngân sách, tối đa 20%; sửa BRULE-ATP-11 theo đó (TASK-160). Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026 |
| v0.9 (hiệu chỉnh) | 28/12/2026 | BRULE-ATP-28: đổi thứ tự chọn quán: quán chay sau ở bữa trưa, tối; giá thật trước giá ước tính; quán vừa mức trần 40% ngân sách trước; đánh giá xét theo nhóm quán đáng tin (TASK-159). Sang đồng ý, Bình báo lại 28/12/2026 |
| v0.9 (hiệu chỉnh) | 28/12/2026 | BRULE-ATP-28: nơi lưu trú vừa ngân sách đứng trước, rồi nơi vượt ngân sách rẻ trước, nơi chưa có giá đứng cuối; xét riêng từng phương án (TASK-157). Sang duyệt theo đề xuất, Bình báo lại 28/12/2026 |
| v0.9 (hiệu chỉnh) | 28/12/2026 | BRULE-ATP-28: nơi lưu trú và quán có giá được ưu tiên; thứ tự chọn quán ghi đủ (TASK-141). Điểm tham quan không đổi. Bình chốt nội dung 28/12/2026, chờ Sang duyệt qua PR travel-spec #171 |
| v0.9 (hiệu chỉnh) | 27/12/2026 | Ba phương án là ba nhịp đi, thứ tự cố định, ngân sách thành thông tin trên từng phương án: đổi OBJ-ATP-20, BRULE-ATP-17, 37, 47, AC-ATP-21, 22, §16 tiêu chí 4; thêm BRULE-ATP-51 (CR-015). Bình chốt hướng 27/12/2026, chờ Sang duyệt |
| v0.9 (hiệu chỉnh) | 25/12/2026 | BRULE-ATP-19, §17 Q-10: nơi không tìm được nguồn thời lượng được dùng mức đặt sẵn theo loại địa điểm, có nhãn ước tính (CR-012). Thêm BRULE-ATP-50: trang chi tiết địa điểm và bài giới thiệu (CR-013). Bình chốt, Sang đồng ý 25/12/2026 |
| v0.9 (hiệu chỉnh) | 25/12/2026 | BRULE-ATP-28: mỗi ngày có quán ăn trưa, quán ăn tối, quán cà phê thay 3 lựa chọn ăn uống. BRULE-ATP-46: tiền ăn theo quán đang chọn của bữa trưa, bữa tối, bữa sáng ước tính bằng giá thấp hơn, không gồm cà phê (TASK-080, 081; chủ dự án duyệt khi merge travel-spec #110) |
| v0.9 | 28/10/2026 | Thêm FR-ATP-29, FR-ATP-111, NFR-ATP-06, NFR-ATP-07 (báo phương án AI không phù hợp, đồng ý 18+ và điều khoản, mật khẩu từ 8 ký tự, khoá đăng nhập) và AC-ATP-04, 05, 06, 26, 27 theo quyết định 26/10/2026; thêm nguồn N5 (chính sách nội dung AI của Google Play). Sửa "thiết bị đang dùng" thành mọi thiết bị khi đăng nhập (mục 5, 14; khớp FR-ATP-34, BRULE-ATP-36). TR-ATP-01: nộp xin production "đến hết ngày cổng M1". RISK-ATP-01: đo khi luồng AI chạy được. Cập nhật tham chiếu SOW v0.6, PRD-GD1 v2.1. Từ 87 lên 91 mã yêu cầu, 29 lên 34 AC-ATP. Chủ dự án quyết 28/10/2026: phát hành Google Play chuyển sang GĐ3 (tài khoản cá nhân); TR-ATP-01 và 05 sang GĐ3, TR-ATP-04 ở lại GĐ1 (thuộc FL-31), TR-ATP-06 Withdrawn, RISK-ATP-09 bỏ, RISK-ATP-08 viết lại; closed testing chỉ còn là điều kiện ngoài của Google (mục 13b, 14); FR-ATP-29 chỉ còn thuộc FL-07; 90 yêu cầu hiệu lực. |
| v0.8 | 24/10/2026 | BRULE-ATP-09, 36, 42 làm rõ; thêm BRULE-ATP-43 đến 49; mục 18 phương án hợp lệ có ít nhất 1 hoạt động có giờ mỗi ngày; thêm cột PRD ở mục 19a. |

## 1 · Tóm tắt điều hành

Người tự lên lịch trình du lịch trong nước phải tra cứu nhiều nguồn riêng lẻ, dễ vượt ngân sách và nhận lịch trình không hợp với mình. AI Travel Planner là ứng dụng Android phát hành trên Google Play, tạo tới 3 phương án lịch trình theo ngày cho chuyến đi một hoặc nhiều điểm đến tại Việt Nam, dựa trên hồ sơ du lịch của từng người; ba phương án khác nhau ở nhịp đi, mỗi phương án nêu rõ chi phí ước tính so với ngân sách. Người dùng chọn một phương án, sửa bằng tay, xem trên bản đồ và luôn là người quyết định cuối cùng. Mục tiêu: ít nhất 2/3 phương án hiển thị được đánh giá phù hợp, tạo lịch trình dưới 60 giây, các phương án đúng nhịp đi và đúng thứ tự, máy chủ sẵn sàng 99,5% mỗi tháng. Sản phẩm triển khai qua 3 giai đoạn: Giai đoạn 1 (cổng M1 12/11/2026) có mục tiêu số một là AI tạo được lịch trình cho chuyến đi trên 6 điểm đến; Giai đoạn 2 (cổng M2 26/11/2026) thêm chatbot, offline, chi tiêu thực tế, nhắc lịch; Giai đoạn 3 (cổng M3 10/12/2026) thêm GPS, thời tiết, mạng xã hội, gợi ý cộng đồng, chuyến đi nhóm và nộp xin production trên Google Play (công khai sau khi Google duyệt). Giai đoạn 1 và 2 phân phối bản thử ngoài Google Play.

## 2 · Business Need

Người đi du lịch trong nước tự lên lịch trình phải tra cứu nhiều nguồn: địa điểm, cách di chuyển, nơi ở, giá. Họ phải tự ghép các thông tin này thành một kế hoạch theo ngày, nhất là khi đi nhiều điểm đến. Cách làm này tốn thời gian, dễ vượt ngân sách và cho ra lịch trình ít phù hợp với sở thích riêng.

**Chi phí của việc không làm:** người đi du lịch tiếp tục mất thời gian lập kế hoạch và chịu rủi ro chi phí ngoài dự tính. Mức độ cụ thể chưa đo vì không khảo sát người dùng (RISK-ATP-04).

**Ai chịu ảnh hưởng:** du khách tự tổ chức chuyến đi tại Việt Nam, dùng điện thoại Android.

Nguồn: chủ dự án xác nhận 22/10/2026; phạm vi Việt Nam theo feature-list.md FL-04.

## 3 · Hiện trạng (As-is)

Không có tài liệu hiện trạng và không khảo sát người dùng cuối (chủ dự án quyết 22/10/2026). Mô tả dưới đây là giả định do chủ dự án xác nhận:

- Du khách tự tìm thông tin trên nhiều nguồn riêng lẻ (bản đồ, trang đánh giá, trang đặt phòng).
- Du khách tự ghép lịch trình và tự cộng chi phí.
- Muốn đặt dịch vụ, du khách tự vào trang của từng nhà cung cấp.

## 4 · Mục tiêu nghiệp vụ

Mục tiêu số một của Giai đoạn 1 là **AI tạo được lịch trình** (OBJ-ATP-02, Chủ dự án xác nhận 23/10/2026, S3). Mốc của OBJ-ATP-02, 01, 10 và 20 là cổng M1, ngày 12/11/2026. Hệ thống mới nên không có baseline.

| Mã | Mục tiêu | Chỉ số | Baseline | Target | Mốc | Trả lời Need |
|---|---|---|---|---|---|---|
| OBJ-ATP-02 | AI tạo được lịch trình cho chuyến đi thật | Tỷ lệ chuyến đi trong bộ 20 chuyến đi mẫu (6 điểm đến) nhận được ít nhất 1 phương án theo ngày do AI tạo | Chưa có (hệ thống mới) | 100% | Cổng M1 (12/11/2026) | Tốn thời gian lập kế hoạch |
| OBJ-ATP-01 | Gợi ý lịch trình phù hợp với người dùng | Số phương án phù hợp trong các phương án hiển thị, trên bộ kiểm thử mục 16 | Chưa có (hệ thống mới) | ≥ 2/3, trung bình trên 20 chuyến đi mẫu | Cổng M1 (12/11/2026) | Lịch trình ít phù hợp sở thích |
| OBJ-ATP-10 | Người dùng có lịch trình nhanh | Thời gian tạo lịch trình AI, phân vị 95%, đo 100 lần | Chưa có (hệ thống mới) | < 60 giây khi nhà cung cấp AI bình thường | Cổng M1 (12/11/2026) | Tốn thời gian lập kế hoạch |
| OBJ-ATP-20 | Các phương án khác nhau ở nhịp đi, hiện đúng thứ tự và nêu rõ chi phí so với ngân sách | Tỷ lệ lần tạo lịch trình có mọi phương án đúng nhịp (BRULE-ATP-51) và đúng thứ tự (BRULE-ATP-17), trên bộ kiểm thử | Chưa có (hệ thống mới) | 100% | Cổng M1 (12/11/2026) | Khó so sánh phương án, dễ vượt ngân sách |
| OBJ-ATP-30 | Người dùng dùng được ứng dụng bất cứ lúc nào | Độ sẵn sàng phía máy chủ mỗi tháng, không tính bảo trì đã báo | Chưa có (hệ thống mới) | 99,5% | Tháng đầu sau khi công khai trên Google Play | Cần kế hoạch khi cần |

Bản đầu không đặt KPI kinh doanh (lượt cài, giữ chân, chuyển đổi) vì chưa có baseline; đặt sau 1 tháng vận hành (Q-28).

## 5 · Phạm vi

Phạm vi theo feature-list.md và các quyết định ngày 22/10/2026 và 23/10/2026. Sản phẩm triển khai qua 3 giai đoạn nối tiếp; giai đoạn sau chỉ bắt đầu khi giai đoạn trước đạt cổng nghiệm thu (Chủ dự án xác nhận 23/10/2026, S1-Q1, S1-Q8).

**Giai đoạn 1 — AI tạo được lịch trình, cổng M1**

- Tài khoản: đăng ký và đăng nhập bằng email, mật khẩu, Google; đăng xuất; xác minh email; đặt lại mật khẩu; xoá tài khoản trong ứng dụng và qua web (FL-01, FL-03); khi đăng ký xác nhận đủ 18 tuổi và đồng ý điều khoản, mật khẩu từ 8 ký tự, khoá đăng nhập tạm thời khi sai nhiều lần (FL-31).
- Hồ sơ du lịch tuỳ chọn (FL-02).
- Tạo chuyến đi: một hoặc nhiều điểm đến tại Việt Nam, ngày đi, ngày về, tổng ngân sách; thông tin khác được bỏ trống (FL-04 đến FL-06).
- Lập lịch trình AI: tối đa 3 phương án kể cả phương án thay thế; phương tiện, lưu trú, điểm tham quan, ăn uống, ước tính chi phí; ràng buộc giờ mở cửa và thời lượng (FL-07 đến FL-14); nút báo phương án AI không phù hợp (FL-07, FL-34).
- Liên kết tĩnh tới trang nhà cung cấp (FL-30, Could).
- Lưu phương án đã chọn vào tài khoản, mở lại trên mọi thiết bị khi đăng nhập; chỉnh sửa thủ công; tạo lại toàn bộ phương án (FL-15, FL-16, FL-20 Could).
- Bản đồ, tuyến đường, đề xuất và sửa thứ tự điểm đến (FL-17, FL-18 một phần).
- Chính sách quyền riêng tư công khai (FL-31); bản thử phân phối ngoài Google Play (APK cài trực tiếp) cho người thử. Phát hành trên Google Play chuyển sang Giai đoạn 3 (chủ dự án quyết 28/10/2026).
- 6 điểm đến lúc ra mắt: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu.

**Giai đoạn 2 — mở rộng trên dữ liệu lịch trình đã có, cổng M2**

- Chatbot chỉnh lịch (FL-21); tối ưu theo yêu cầu "gần hơn/rẻ hơn" (FL-19); tối ưu mọi điểm dừng (FL-37).
- Offline: xem lịch trình đã tải và đồng bộ khi có mạng (FL-22).
- Ghi nhận chi tiêu thực tế (FL-28); nhắc lịch trình (FL-29).

**Giai đoạn 3 — cần quyền vị trí, dữ liệu cộng đồng hoặc phân quyền nhóm, cổng M3**

- GPS, gợi ý gần, cảnh báo trễ (FL-23); thời tiết và hoạt động thay thế (FL-24).
- Mạng xã hội: bài đăng, lưu lịch trình cộng đồng, đánh giá địa điểm, tương tác, báo cáo vi phạm (FL-25).
- Gợi ý từ lịch trình cộng đồng (FL-26).
- Chuyến đi nhóm: mời thành viên, sửa cộng tác, bình chọn, chia chi phí nhóm (FL-27).
- Phát hành Google Play: khai báo an toàn dữ liệu, nộp xin production đến hết ngày cổng M3; công khai sau khi Google duyệt (FL-34).

**Ngoài phạm vi**

- Đặt dịch vụ, thanh toán, theo dõi lượt bấm, affiliate (FL-30).
- Đồng bộ offline hoặc thời gian thực giữa nhiều thiết bị (FL-15); lịch trình lưu trên máy chủ và vẫn mở được trên mọi thiết bị khi đăng nhập.
- Điểm đến ngoài Việt Nam (FL-04) và ngoài 6 điểm đến lúc ra mắt; iOS; tiền tệ khác VND.
- Tự huấn luyện lại mô hình AI; chat thời gian thực, video ngắn, livestream, marketplace (requirements.md §5).

## 6 · Business case tóm tắt

- Giá trị: du khách có lịch trình theo ngày, gần ngân sách, tôn trọng giờ mở cửa và thời lượng, thay cho việc tự tra cứu nhiều nguồn.
- Sản phẩm phát hành thật trên Google Play, triển khai qua 3 giai đoạn có cổng nghiệm thu (SOW).
- Chi phí phát triển và vận hành: ngoài phạm vi tài liệu này (chủ dự án quyết 22/10/2026).
- Thành công được đo bằng OBJ-ATP-01, 10, 20, 30 và tiêu chí nghiệm thu mục 16b.

## 7 · Các bên liên quan

| Bên | Vai trò | Trách nhiệm với BRD | Đại diện | Đã phỏng vấn | Mức ảnh hưởng |
|---|---|---|---|---|---|
| Chủ dự án | BA, PM, Business owner | Owner / Duyệt / Ký | Sang | 15/10/2026, 22/10/2026 | Cao |
| Đội kỹ thuật | Tech Lead ứng dụng; Tech Lead máy chủ; AI và dữ liệu | Cung cấp (chốt cách làm ở Technical Spec) | Yến Nhi; Thanh Bình; Bích Là (DECISIONS 25/10/2026) | Không áp dụng | Cao |
| Người đánh giá chất lượng (2 người) | Chấm bộ kiểm thử 20 chuyến đi | Cung cấp | Sang mời | Không áp dụng | Trung |
| Người thử bản APK | Dùng thử trước khi phát hành | Người dùng | Sang mời (RISK-ATP-04) | Không áp dụng | Trung |
| Du khách dùng Android | Người dùng chính | Người dùng | Không khảo sát | Không | Cao |
| Quản trị viên nội dung | Xem xét báo cáo vi phạm, ẩn hoặc gỡ nội dung (Giai đoạn 3) | Người dùng | Sang chỉ định | Không áp dụng | Trung |
| Thành viên chuyến đi nhóm | Được mời, cùng sửa lịch trình, bình chọn, chia chi phí (Giai đoạn 3) | Người dùng | Không khảo sát | Không | Trung |
| Google Play | Duyệt phát hành | Duyệt | Không áp dụng | Không áp dụng | Cao |
| Nhà cung cấp dịch vụ ngoài | Cung cấp AI, bản đồ, tuyến đường, địa điểm, giờ mở cửa, thời lượng, giá, đánh giá, gửi email; thông báo đẩy (GĐ2); thời tiết, lưu trữ ảnh (GĐ3) | Cung cấp | Chọn ở PRD | Không áp dụng | Cao |

## 8 · Yêu cầu

Tổng 91 mã: 90 yêu cầu hiệu lực, 1 Withdrawn (TR-ATP-06). Trong 90 yêu cầu hiệu lực: 100% đã chốt; 5 yêu cầu còn chờ một chi tiết, mã Q-xx ghi ở cột Trạng thái. Cột GĐ là giai đoạn triển khai (GĐ1, GĐ2, GĐ3).

Mã đánh theo dải nhóm: 01–09 tài khoản và hồ sơ · 10–19 tạo chuyến đi · 20–29 lập lịch trình AI · 30–39 lưu và chỉnh sửa · 40–49 bản đồ và thứ tự điểm đến · 50–59 gợi ý thời gian thực · 90–99 chi phí thực tế · 100–109 thông báo · 110–119 tuân thủ phát hành. 60–69 mạng xã hội · 70–79 gợi ý cộng đồng · 80–89 chuyến đi nhóm. NFR: 01–09 bảo mật và dữ liệu · 10–19 hiệu năng · 20–29 chất lượng AI. FR-ATP-55 giữ mã cũ dù nay thuộc nhóm lập lịch (FL-14), vì mã không đánh lại.

MoSCoW là thứ tự ưu tiên trong từng giai đoạn. Giai đoạn 1: theo feature list (High → Must, Medium → Should) và quyết định của chủ dự án 22/10/2026. Giai đoạn 2, 3: theo mức ưu tiên ở requirements.md (High → Must, Medium → Should, Low → Could); NFR bảo mật và toàn vẹn dữ liệu là Must. Khi trễ, yêu cầu ưu tiên thấp được chuyển sang giai đoạn sau bằng Change Request. Yêu cầu Withdrawn giữ mã, gạch ngang, ghi lý do.

| Mã | Yêu cầu | Loại | MoSCoW | GĐ | Tiêu chí chấp nhận | Phụ thuộc | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| BR-ATP-01 | Mỗi người dùng có tài khoản và hồ sơ du lịch riêng để mọi đề xuất phù hợp với chính họ. | BR | Must | GĐ1 | Mọi lần tạo đề xuất đều dùng hồ sơ du lịch đã lưu của đúng người dùng. | — | feature-list.md FL-01, FL-02 | Chốt |
| SR-ATP-01 | Du khách cần khai báo sở thích một lần và dùng lại cho mọi chuyến đi. | SR | Must | GĐ1 | Chuyến đi mới tự dùng sở thích đã lưu, không phải nhập lại. | BR-ATP-01 | feature-list.md FL-02; requirements.md FR-04, FR-05 | Chốt (giả định, không khảo sát — RISK-ATP-04) |
| FR-ATP-01 | Người dùng đăng ký tài khoản bằng email và mật khẩu. | FR | Must | GĐ1 | Email hợp lệ chưa đăng ký tạo được tài khoản; email trùng hoặc sai định dạng bị từ chối. | — | feature-list.md FL-01; requirements.md FR-01 | Chốt |
| FR-ATP-02 | Người dùng đăng nhập bằng email và mật khẩu. | FR | Must | GĐ1 | Thông tin đúng mở phiên của đúng tài khoản; thông tin sai không mở phiên. | FR-ATP-01 | feature-list.md FL-01; requirements.md FR-02 | Chốt |
| FR-ATP-03 | Người dùng đăng nhập bằng tài khoản Google. | FR | Should | GĐ1 | Chỉ mở phiên khi xác minh được danh tính Google; người dùng huỷ thì không mở phiên. | — | feature-list.md FL-01; requirements.md FR-03 | Chốt |
| FR-ATP-04 | Người dùng lập và cập nhật hồ sơ du lịch: tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích; mọi trường đều được để trống. | FR | Must | GĐ1 | Lưu rồi mở lại, các trường đã nhập giữ nguyên; hồ sơ trống không chặn việc tạo chuyến đi. | FR-ATP-02 | feature-list.md FL-02; requirements.md FR-04; Chủ dự án xác nhận 22/10/2026 (P1-Q14) | Chốt |
| FR-ATP-05 | Hệ thống dùng sở thích đã lưu để cá nhân hoá đề xuất. | FR | Must | GĐ1 | Thay đổi sở thích có hiệu lực ở lần đề xuất kế tiếp; chưa có sở thích thì không gán sở thích nào cho người dùng. | FR-ATP-04 | feature-list.md FL-02; requirements.md FR-05 | Chốt |
| FR-ATP-06 | Người dùng đăng xuất. | FR | Must | GĐ1 | Sau đăng xuất, phiên cũ không còn xem được nội dung cần đăng nhập. | FR-ATP-02 | feature-list.md FL-01; requirements.md FR-02 | Chốt |
| FR-ATP-07 | Người dùng đăng ký bằng email xác minh địa chỉ email của mình. | FR | Should | GĐ1 | Sau khi đăng ký bằng email, người dùng nhận email xác minh và xác minh được địa chỉ; tài khoản Google không cần bước này. | FR-ATP-01 | feature-list.md FL-01; Chủ dự án xác nhận 22/10/2026 (P1-Q3) | Chốt |
| FR-ATP-08 | Người dùng đặt lại mật khẩu qua email đã đăng ký. | FR | Must | GĐ1 | Sau khi đặt lại qua liên kết trong email, người dùng đăng nhập được bằng mật khẩu mới. | FR-ATP-01 | feature-list.md FL-01; Chủ dự án xác nhận 22/10/2026 (P1-Q3) | Chốt |
| FR-ATP-09 | Người dùng xoá vĩnh viễn tài khoản cùng hồ sơ, chuyến đi, lịch trình ngay trong ứng dụng, sau khi xác nhận. | FR | Must | GĐ1 | Ngay sau khi xác nhận xoá, không còn đăng nhập được, không còn thấy dữ liệu và không khôi phục theo yêu cầu (bản sao lưu chỉ dùng phục hồi sự cố hệ thống, xoá theo BRULE-ATP-42). | FR-ATP-02 | feature-list.md FL-03; Chủ dự án xác nhận 22/10/2026 (P1-Q4); Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-11) | Chốt |
| BR-ATP-10 | Người dùng mô tả chuyến đi một lần là đủ để hệ thống lập kế hoạch, kể cả khi bỏ trống thông tin tuỳ chọn. | BR | Must | GĐ1 | Một chuyến đi lưu được chỉ với điểm đến, ngày đi, ngày về và tổng ngân sách. | BR-ATP-01 | feature-list.md FL-04, FL-05 | Chốt |
| FR-ATP-10 | Người dùng tạo chuyến đi với một hoặc nhiều điểm đến tại Việt Nam, ngày đi, ngày về và tổng ngân sách. | FR | Must | GĐ1 | Thiếu trường bắt buộc hoặc vi phạm BRULE-ATP-24 đến 26 thì báo lỗi tại trường đó và không tạo chuyến đi. | FR-ATP-02 | feature-list.md FL-04; requirements.md FR-06; Chủ dự án xác nhận 22/10/2026 (P1-Q12, P3-Q4) | Chốt |
| FR-ATP-11 | Người dùng nhập hoặc bỏ trống giờ đi, giờ về, số người, sở thích, phương tiện mong muốn. | FR | Must | GĐ1 | Giá trị đã nhập được lưu cùng chuyến đi; bỏ trống không chặn việc tạo chuyến đi. | FR-ATP-10 | feature-list.md FL-05; requirements.md FR-07 | Chốt |
| FR-ATP-12 | Hệ thống phân tích yêu cầu chuyến đi từ thông tin chuyến đi và hồ sơ. | FR | Must | GĐ1 | Kết quả gắn đúng chuyến đi và không tự ý đổi dữ liệu người dùng nhập. | FR-ATP-11, FR-ATP-05 | feature-list.md FL-06; requirements.md FR-08 | Chốt |
| FR-ATP-13 | Hệ thống vẫn lập lịch trình khi người dùng bỏ trống thông tin tuỳ chọn. | FR | Must | GĐ1 | Chuyến đi thiếu thông tin tuỳ chọn vẫn nhận được phương án theo BRULE-ATP-05 đến 07. | FR-ATP-11 | feature-list.md FL-05; Chủ dự án xác nhận 22/10/2026 (P2-Q9) | Chốt |
| BR-ATP-20 | Người dùng nhận lịch trình trọn gói, ưu tiên nằm trong ngân sách của họ. | BR | Must | GĐ1 | Phương án vượt ngân sách luôn nêu rõ số tiền vượt. | BR-ATP-10 | feature-list.md FL-07, FL-13 | Chốt |
| SR-ATP-20 | Du khách cần so sánh vài phương án trước khi chọn. | SR | Must | GĐ1 | Người dùng xem được tới 3 phương án cho cùng một chuyến đi. | BR-ATP-20 | feature-list.md FL-07 | Chốt (giả định, không khảo sát — RISK-ATP-04) |
| FR-ATP-20 | Hệ thống tạo lịch trình theo từng ngày, tối đa 3 phương án. | FR | Must | GĐ1 | Mỗi phương án hợp lệ có đúng số ngày lịch, không chồng giờ, không nằm ngoài giờ mở cửa đã biết. | FR-ATP-12 | feature-list.md FL-07; requirements.md FR-09 | Chốt |
| FR-ATP-21 | Hệ thống đề xuất phương tiện liên tỉnh và nội thành cho từng chặng. | FR | Must | GĐ1 | Mỗi chặng nêu một phương tiện thuộc BRULE-ATP-32; thông tin không có được ghi "chưa xác định". | FR-ATP-20 | feature-list.md FL-09; requirements.md FR-10; Chủ dự án xác nhận 22/10/2026 (P1-Q16) | Chốt |
| FR-ATP-22 | Hệ thống đề xuất nơi lưu trú theo giá, vị trí, đánh giá, khoảng cách. | FR | Should | GĐ1 | Mỗi điểm đến có 3 lựa chọn lưu trú; thông tin còn thiếu được ghi rõ. | FR-ATP-20 | feature-list.md FL-10; requirements.md FR-11; Chủ dự án xác nhận 22/10/2026 (P1-Q15) | Chốt |
| FR-ATP-23 | Hệ thống đề xuất điểm tham quan phù hợp với chuyến đi. | FR | Must | GĐ1 | Điểm tham quan được xếp theo mức phù hợp sở thích rồi theo đánh giá. | FR-ATP-20 | feature-list.md FL-11; requirements.md FR-12; Chủ dự án xác nhận 22/10/2026 (P1-Q15) | Chốt |
| FR-ATP-24 | Hệ thống đề xuất địa điểm ăn uống theo món, giá, đánh giá, vị trí. | FR | Should | GĐ1 | Mỗi ngày có 3 lựa chọn ăn uống; thông tin thiếu được phân biệt rõ với giá trị bằng không. | FR-ATP-20 | feature-list.md FL-12; requirements.md FR-13; Chủ dự án xác nhận 22/10/2026 (P1-Q15) | Chốt |
| FR-ATP-25 | Hệ thống ước tính chi phí chuyến đi theo các nhóm có dữ liệu: di chuyển, lưu trú, ăn uống, vé tham quan, gửi xe, dự phòng. | FR | Must | GĐ1 | Tổng bằng tổng các khoản có giá, tính bằng VND; phần vượt ngân sách và khoản chưa gồm được nêu rõ. | FR-ATP-20 | feature-list.md FL-13; requirements.md FR-14; Chủ dự án xác nhận 22/10/2026 (P2-Q8) | Chốt |
| FR-ATP-26 | Khi không có phương án hợp lệ, hệ thống trả một phương án thay thế gần nhất và nêu các vi phạm. | FR | Should | GĐ1 | Phương án thay thế giữ đúng số ngày, liệt kê từng vi phạm và được chọn theo BRULE-ATP-34. | FR-ATP-20 | feature-list.md FL-08; Chủ dự án xác nhận 22/10/2026 (P1-Q6) | Chốt |
| FR-ATP-27 | Người dùng chuyển từ một gợi ý sang trang của nhà cung cấp bên ngoài. | FR | Could | GĐ1 | Chọn liên kết mở trang nhà cung cấp; ứng dụng không nhận đặt chỗ, không thu tiền, không theo dõi lượt bấm. | FR-ATP-20 | feature-list.md FL-30; Chủ dự án xác nhận 22/10/2026 (P1-Q9) | Chốt |
| FR-ATP-28 | Hệ thống chỉ đưa địa điểm vào lịch có giờ khi biết thời lượng tham quan. | FR | Must | GĐ1 | Địa điểm thiếu thời lượng có cảnh báo và nằm trong danh sách "gợi ý chưa xếp giờ". | FR-ATP-20 | feature-list.md FL-14; requirements.md FR-29; Chủ dự án xác nhận 22/10/2026 (P1-Q5) | Chốt |
| FR-ATP-29 | Người dùng báo một phương án do AI tạo là không phù hợp ngay trên màn so sánh phương án. | FR | Must | GĐ1 | Báo cáo được lưu kèm chuyến đi và phương án để đội dự án xem lại; lịch trình và phương án không bị thay đổi (BRULE-ATP-01); báo lại cùng phương án không tạo báo cáo trùng. | FR-ATP-20 | feature-list.md FL-07; PRD-GD1 F-GD1-40; Chủ dự án xác nhận 23/10/2026 (DX-02); Chủ dự án xác nhận 26/10/2026 (đưa vào BRD v0.9); chính sách Google Play về nội dung do AI tạo [N5] | Chốt; kiểm lại chính sách nội dung AI của Google Play tại ngày nộp (RISK-ATP-08) |
| BR-ATP-30 | Người dùng giữ quyền quyết định cuối cùng với lịch trình của mình. | BR | Must | GĐ1 | Không thay đổi nào được áp vào lịch trình nếu người dùng chưa yêu cầu hoặc chưa đồng ý. | BR-ATP-20 | feature-list.md FL-15, FL-16; requirements.md §5 | Chốt |
| SR-ATP-30 | Du khách cần sửa lịch trình bằng lời nói thông thường. | SR | Must | GĐ2 | Một yêu cầu bằng câu tự nhiên tạo ra thay đổi tương ứng trên lịch trình. | BR-ATP-30 | feature-list.md FL-21; requirements.md FR-16; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-30 | Người dùng thêm, xoá, đổi thứ tự, đổi giờ hoạt động. | FR | Must | GĐ1 | Thay đổi còn sau khi đóng và mở lại chuyến đi; xử lý chồng giờ theo BRULE-ATP-35. | FR-ATP-34 | feature-list.md FL-16; requirements.md FR-15; Chủ dự án xác nhận 22/10/2026 (P1-Q13) | Chốt |
| FR-ATP-31 | Người dùng chỉnh lịch trình bằng chatbot AI. | FR | Must | GĐ2 | Yêu cầu hiểu được thì chatbot trả lời và đề xuất thay đổi tương ứng; không hiểu hoặc không làm được thì giữ nguyên lịch trình và báo người dùng. | FR-ATP-30 | feature-list.md FL-21; requirements.md FR-16; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-32 | Hệ thống tối ưu lịch trình theo yêu cầu "gần hơn", "rẻ hơn". | FR | Should | GĐ2 | Kết quả nêu mục tiêu đã áp dụng và các thay đổi; không cải thiện được thì báo rõ thay vì tuyên bố đã tối ưu. | FR-ATP-31 | feature-list.md FL-19; requirements.md FR-17; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-33 | Hệ thống tạo lại toàn bộ phương án khi người dùng đổi thông tin chuyến đi. | FR | Could | GĐ1 | Hoạt động đã sửa tay được giữ; chỉ phần còn lại được tạo lại. | FR-ATP-30 | feature-list.md FL-20; requirements.md FR-18; Chủ dự án xác nhận 22/10/2026 (P1-Q8) | Chốt |
| FR-ATP-34 | Hệ thống lưu chuyến đi và phương án đã chọn vào tài khoản; người dùng mở lại được khi đăng nhập trên bất kỳ thiết bị nào. | FR | Must | GĐ1 | Đóng rồi mở lại ứng dụng, hoặc đăng nhập trên thiết bị khác, chuyến đi và phương án đã chọn vẫn còn; phương án không được chọn không được lưu. | FR-ATP-20 | feature-list.md FL-15; Chủ dự án xác nhận 22/10/2026 (P1-Q14); Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-05) | Chốt |
| FR-ATP-35 | Người dùng đánh dấu một hoạt động là cố định. | FR | Could | GĐ1 | Hoạt động đã đánh dấu giữ nguyên ngày, giờ, địa điểm khi tạo lại lịch trình. | FR-ATP-34 | Phỏng vấn 15/10/2026 "Hoạt động cố định"; feature-list.md FL-20; Chủ dự án xác nhận 22/10/2026 (P4-mục 3) | Chốt |
| BR-ATP-40 | Người dùng thấy lịch trình trên bản đồ theo đúng thứ tự hành trình. | BR | Must | GĐ1 | Mọi địa điểm có toạ độ trong lịch trình hiện trên bản đồ theo đúng thứ tự. | BR-ATP-20 | feature-list.md FL-17 | Chốt |
| SR-ATP-43 | Du khách cần xem lịch trình khi mất mạng. | SR | Should | GĐ2 | Lịch trình đã tải trước mở được ở chế độ máy bay. | BR-ATP-40 | feature-list.md FL-22; requirements.md FR-22; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-40 | Hệ thống hiển thị điểm tham quan, lưu trú, ăn uống trên bản đồ. | FR | Must | GĐ1 | Địa điểm thiếu toạ độ được liệt kê riêng với trạng thái không định vị được. | FR-ATP-20 | feature-list.md FL-17; requirements.md FR-19 | Chốt |
| FR-ATP-41 | Hệ thống hiển thị tuyến đường giữa các địa điểm. | FR | Must | GĐ1 | Không lấy được tuyến thì báo không có dữ liệu, không vẽ tuyến giả. | FR-ATP-40 | feature-list.md FL-17; requirements.md FR-20 | Chốt |
| FR-ATP-42 | Hệ thống sắp lại thứ tự mọi điểm dừng để giảm thời gian hoặc chi phí di chuyển. | FR | Should | GĐ2 | Kết quả nêu thứ tự điểm dừng mới và ước tính trước/sau cho mục tiêu đã chọn; không khẳng định giảm cả hai mục tiêu nếu dữ liệu chỉ chứng minh một. | FR-ATP-45 | feature-list.md FL-37; requirements.md FR-21; Chủ dự án xác nhận 23/10/2026 (S2-Q3) | Chốt |
| FR-ATP-43 | Người dùng xem lịch trình đã tải trước khi không có Internet. | FR | Should | GĐ2 | Sau khi tải trước, bật chế độ máy bay vẫn đọc được lịch trình; nội dung chưa tải không được hiện như thể dùng được offline. | FR-ATP-34 | feature-list.md FL-22; requirements.md FR-22; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-44 | Hệ thống giữ thay đổi trên thiết bị khi mất mạng và đồng bộ khi có mạng lại. | FR | Should | GĐ2 | Thay đổi khi mất mạng được giữ; khi có mạng lại thì được đồng bộ hoặc báo xung đột, thất bại; không xoá âm thầm. | FR-ATP-43 | feature-list.md FL-22; requirements.md FR-23; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-45 | Hệ thống đề xuất thứ tự các điểm đến của chuyến đi; người dùng sửa được thứ tự. | FR | Should | GĐ1 | Thứ tự đề xuất có tổng thời gian di chuyển không dài hơn thứ tự người dùng nhập; đổi thứ tự thì lịch trình theo thứ tự mới. | FR-ATP-10 | feature-list.md FL-18; Chủ dự án xác nhận 22/10/2026 (P1-Q7) | Chốt |
| BR-ATP-50 | Trong chuyến đi, người dùng nhận gợi ý đúng hoàn cảnh nhưng tự quyết định áp dụng. | BR | Should | GĐ3 | Không gợi ý nào tự thay đổi lịch trình. | BR-ATP-30 | feature-list.md FL-23, FL-24; requirements.md §2 Module 6; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| SR-ATP-50 | Du khách cần được báo sớm khi có nguy cơ trễ hoạt động kế tiếp. | SR | Should | GĐ3 | Cảnh báo đến trước giờ bắt đầu hoạt động bị ảnh hưởng. | BR-ATP-50 | feature-list.md FL-23; requirements.md FR-26; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-50 | Hệ thống lấy vị trí hiện tại khi người dùng cho phép, trên Android, chỉ trong chuyến đi đang diễn ra. | FR | Should | GĐ3 | Từ chối hoặc thu hồi quyền thì chức năng vị trí dừng, phần còn lại của ứng dụng vẫn dùng được. | FR-ATP-34 | feature-list.md FL-23; requirements.md FR-24; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; chu kỳ lấy vị trí nền cần bổ sung (Q-07) |
| FR-ATP-51 | Hệ thống gợi ý địa điểm gần vị trí hiện tại theo sở thích. | FR | Should | GĐ3 | Mỗi gợi ý hiện khoảng cách hoặc thời gian di chuyển; xếp theo thời gian di chuyển và phương tiện, không theo bán kính cố định. | FR-ATP-50 | feature-list.md FL-23; requirements.md FR-25; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-52 | Hệ thống cảnh báo nguy cơ trễ lịch trình và gợi ý điều chỉnh. | FR | Should | GĐ3 | Cảnh báo nêu hoạt động bị ảnh hưởng; lịch trình không tự đổi. | FR-ATP-50 | feature-list.md FL-23; requirements.md FR-26; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-53 | Hệ thống lấy dữ liệu thời tiết theo giờ hoặc ngày tại điểm đến. | FR | Should | GĐ3 | Bản tin có vị trí, thời điểm dự báo, đơn vị; nhà cung cấp không có dữ liệu thì báo lỗi. | FR-ATP-20 | feature-list.md FL-24; requirements.md FR-27; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; nhà cung cấp chọn ở PRD |
| FR-ATP-54 | Hệ thống đề xuất hoạt động thay thế khi thời tiết không phù hợp. | FR | Should | GĐ3 | Đề xuất nêu lý do; chỉ cập nhật lịch trình khi người dùng chọn áp dụng. | FR-ATP-53 | feature-list.md FL-24; requirements.md FR-28; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-55 | Hệ thống không xếp hoạt động ngoài giờ mở cửa đã biết. | FR | Must | GĐ1 | Không hoạt động nào nằm ngoài giờ mở cửa đã biết; địa điểm thiếu giờ mở cửa vẫn được xếp, kèm cảnh báo. | FR-ATP-20 | feature-list.md FL-14; requirements.md FR-29; Chủ dự án xác nhận 22/10/2026 (P1-Q5) | Chốt |
| BR-ATP-60 | Người dùng chia sẻ và tham khảo trải nghiệm du lịch của cộng đồng. | BR | Should | GĐ3 | Bài đăng công khai của người dùng khác xem và lưu được. | BR-ATP-01 | feature-list.md FL-25; requirements.md §2 Module 7; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-60 | Người dùng đăng chuyến đi, lịch trình, chi phí, hình ảnh và đánh giá thành bài đăng. | FR | Should | GĐ3 | Bài đăng hợp lệ lưu được các trường đã chọn và ảnh tải lên; mặc định công khai, người đăng chọn được riêng tư. | FR-ATP-34 | feature-list.md FL-25; requirements.md FR-30; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-61 | Người dùng xem và lưu lịch trình của người khác làm mẫu. | FR | Should | GĐ3 | Lịch trình đã lưu xuất hiện trong danh sách đã lưu; lưu lặp lại không tạo bản trùng; bỏ lưu được. | FR-ATP-60 | feature-list.md FL-25; requirements.md FR-31; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-62 | Người dùng đánh giá địa điểm bằng điểm số, chi phí và nhận xét. | FR | Should | GĐ3 | Điểm ngoài thang 1–5 sao hoặc sai định dạng bị từ chối; mỗi người tối đa một đánh giá cho mỗi địa điểm. | FR-ATP-02 | feature-list.md FL-25; requirements.md FR-32; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-63 | Người dùng thích, lưu chuyến đi hoặc địa điểm và theo dõi người dùng khác. | FR | Could | GĐ3 | Trạng thái bật/tắt đúng với thao tác; thao tác lặp không làm tăng số lượng nhiều lần. | FR-ATP-60 | feature-list.md FL-25; requirements.md FR-33; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-64 | Người dùng báo cáo nội dung vi phạm; quản trị viên xem xét và ẩn hoặc gỡ. | FR | Should | GĐ3 | Nội dung bị quản trị viên ẩn hoặc gỡ không còn hiện với người dùng khác. | FR-ATP-60 | feature-list.md FL-25; requirements.md FR-30; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; tiêu chí vi phạm và thời hạn xử lý cần bổ sung (Q-08) |
| BR-ATP-70 | Người dùng nhận lịch trình tham khảo từ chuyến đi tương tự của cộng đồng. | BR | Should | GĐ3 | Mỗi lịch trình tham khảo dẫn tới lịch trình nguồn. | BR-ATP-60 | feature-list.md FL-26; requirements.md §2 Module 8; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-70 | Hệ thống truy xuất lịch trình cộng đồng tương tự theo ngân sách, sở thích và đánh giá. | FR | Should | GĐ3 | Chỉ trả lịch trình thoả điều kiện lọc; mỗi kết quả dẫn tới lịch trình nguồn; không có dữ liệu riêng tư trong kết quả. | FR-ATP-61 | feature-list.md FL-26; requirements.md FR-34; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; ngưỡng tương đồng và quy tắc xếp hạng cần bổ sung (Q-30) |
| FR-ATP-71 | Hệ thống điều chỉnh lịch trình tham khảo theo ngân sách, thời gian và sở thích của người dùng. | FR | Should | GĐ3 | Lịch trình điều chỉnh khớp số ngày; không tìm được phương án phù hợp thì nêu giới hạn không đáp ứng. | FR-ATP-70 | feature-list.md FL-26; requirements.md FR-35; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| BR-ATP-80 | Một nhóm người cùng lập kế hoạch cho một chuyến đi. | BR | Could | GĐ3 | Mọi thành viên đã tham gia thấy cùng một lịch trình nhóm. | BR-ATP-30 | feature-list.md FL-27; requirements.md §2 Module 9; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-80 | Người dùng tạo chuyến đi nhóm và mời thành viên. | FR | Could | GĐ3 | Người chưa chấp nhận lời mời, từ chối hoặc có lời mời hết hạn không xem được nội dung riêng của nhóm. | FR-ATP-34 | feature-list.md FL-27; requirements.md FR-36; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-81 | Thành viên cùng chỉnh sửa lịch trình nhóm. | FR | Could | GĐ3 | Thay đổi của một thành viên hiện với thành viên khác; hai người sửa cùng mục gần như đồng thời thì hệ thống báo xung đột, không ghi đè âm thầm. | FR-ATP-80 | feature-list.md FL-27; requirements.md FR-37; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; quyền giải quyết xung đột và lịch sử phiên bản cần bổ sung (Q-09) |
| FR-ATP-82 | Thành viên bình chọn địa điểm trong chuyến đi. | FR | Could | GĐ3 | Mỗi thành viên có một phiếu hiệu lực mỗi lượt; kết quả hiện số phiếu theo lựa chọn. | FR-ATP-80 | feature-list.md FL-27; requirements.md FR-38; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-83 | Nhóm ghi nhận người thanh toán, số tiền và cách chia chi phí. | FR | Could | GĐ3 | Tổng các phần chia bằng tổng tiền của khoản chi. | FR-ATP-80 | feature-list.md FL-27; requirements.md FR-43; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| BR-ATP-90 | Người dùng biết mình đã chi bao nhiêu so với ngân sách trong chuyến đi. | BR | Should | GĐ2 | Số dư ngân sách luôn bằng ngân sách trừ tổng đã chi. | BR-ATP-20 | feature-list.md FL-28; requirements.md §2 Module 10; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-90 | Người dùng ghi khoản chi thực tế theo loại: ăn uống, lưu trú, di chuyển, vé, phát sinh. | FR | Should | GĐ2 | Số tiền VND không dương hoặc sai định dạng bị từ chối. | FR-ATP-34 | feature-list.md FL-28; requirements.md FR-39; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-91 | Hệ thống tính và hiển thị ngân sách còn lại. | FR | Should | GĐ2 | Thêm, sửa, xoá khoản chi đều cập nhật lại số dư. | FR-ATP-90 | feature-list.md FL-28; requirements.md FR-40; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-92 | Hệ thống cảnh báo khi chi tiêu sắp vượt hoặc đã vượt ngân sách. | FR | Should | GĐ2 | Cảnh báo có số đã chi, ngân sách, số còn lại hoặc phần vượt. | FR-ATP-91 | feature-list.md FL-28; requirements.md FR-41; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| BR-ATP-100 | Người dùng không bỏ lỡ hoạt động kế tiếp trong chuyến đi. | BR | Should | GĐ2 | Mỗi hoạt động có lời nhắc trước giờ bắt đầu khi người dùng bật thông báo. | BR-ATP-20 | feature-list.md FL-29; requirements.md §2 Module 11; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-100 | Hệ thống nhắc giờ di chuyển, check-in và hoạt động tiếp theo. | FR | Should | GĐ2 | Từ chối quyền thông báo thì lịch trình vẫn dùng được; không gửi nhắc trùng. | FR-ATP-34 | feature-list.md FL-29; requirements.md FR-42; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt |
| FR-ATP-110 | Người dùng gửi yêu cầu xoá tài khoản qua một trang web, không cần mở ứng dụng. | FR | Must | GĐ1 | Yêu cầu gửi từ trang web dẫn tới cùng kết quả xoá như FR-ATP-09; cách xác minh và thời hạn xử lý theo BRULE-ATP-49. | FR-ATP-09 | Chủ dự án xác nhận 22/10/2026 (P3-Q3); chính sách Google Play (Play Console Help 14151465, 13327111) | Chốt (đã đối chiếu Google Play Console Help 22/10/2026) |
| FR-ATP-111 | Khi đăng ký (bằng email hoặc Google lần đầu), người dùng xác nhận đủ 18 tuổi và đồng ý điều khoản sử dụng cùng việc xử lý dữ liệu cá nhân. | FR | Must | GĐ1 | Chưa đồng ý thì không tạo tài khoản; đã đồng ý thì lưu thời điểm và phiên bản điều khoản đã đồng ý; điều khoản và chính sách mở được từ màn đăng ký. | — | feature-list.md FL-31; PRD-GD1 F-GD1-39; Chủ dự án xác nhận 23/10/2026 (DX-01, DX-05); Chủ dự án xác nhận 26/10/2026 (đưa vào BRD v0.9); Luật 91/2025/QH15 [N3] | Chốt; nội dung đồng ý cần đối chiếu nghị định hướng dẫn (Q-19) |
| NFR-ATP-01 | Mật khẩu không bao giờ được lưu hoặc ghi lại ở dạng đọc được. | NFR | Must | GĐ1 | Kiểm tra kho dữ liệu và nhật ký không tìm thấy mật khẩu dạng đọc được. | FR-ATP-01 | feature-list.md FL-31; requirements.md NFR-01; Chủ dự án xác nhận 22/10/2026 (P1-Q10) | Chốt |
| NFR-ATP-02 | Quyền vị trí chỉ được xin khi chức năng cần; vị trí nền chỉ dùng cho cảnh báo trễ trong chuyến đi đang diễn ra. | NFR | Must | GĐ3 | Ngoài thời gian chuyến đi, ứng dụng không lấy vị trí nền; từ chối quyền không chặn tính năng không cần vị trí. | FR-ATP-50 | feature-list.md FL-23; requirements.md NFR-02; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; Must vì ràng buộc quyền riêng tư, dù tính năng gốc FR-ATP-50 là Should |
| NFR-ATP-03 | Thông tin đăng nhập và dữ liệu nhạy cảm không nằm ở vùng lưu trữ dùng chung trên thiết bị khi chưa được bảo vệ. | NFR | Must | GĐ1 | Kiểm tra bảo mật ứng dụng Android không phát hiện bí mật lưu không bảo vệ. | FR-ATP-02 | feature-list.md FL-31; requirements.md NFR-03; Chủ dự án xác nhận 22/10/2026 (P1-Q10) | Chốt |
| NFR-ATP-04 | Dữ liệu đã ghi trên thiết bị vẫn đọc được sau khi khởi động lại ứng dụng. | NFR | Must | GĐ2 | Khởi động lại ứng dụng khi offline, thay đổi chưa đồng bộ vẫn còn; lỗi đồng bộ hiển thị rõ. | FR-ATP-44 | feature-list.md FL-22; requirements.md NFR-04; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | Chốt; Must vì ràng buộc toàn vẹn dữ liệu, dù tính năng gốc FR-ATP-44 là Should |
| NFR-ATP-05 | Giá, đánh giá, thời gian di chuyển luôn được đánh dấu là ước tính hoặc dữ liệu nhà cung cấp. | NFR | Must | GĐ1 | Mọi con số từ nguồn ngoài có nhãn nguồn; có thời điểm cập nhật khi nguồn cung cấp. | FR-ATP-25 | feature-list.md FL-31; requirements.md NFR-05; Chủ dự án xác nhận 22/10/2026 (P1-Q10) | Chốt |
| NFR-ATP-06 | Mật khẩu có ít nhất 8 ký tự. | NFR | Must | GĐ1 | Mật khẩu dưới 8 ký tự bị từ chối khi đăng ký hoặc đặt lại mật khẩu. | FR-ATP-01 | feature-list.md FL-31; PRD-GD1 OQ-14; Chủ dự án xác nhận 23/10/2026 (OQ-14); Chủ dự án xác nhận 26/10/2026 (đưa vào BRD v0.9) | Chốt |
| NFR-ATP-07 | Tài khoản bị khoá đăng nhập bằng mật khẩu 15 phút sau 5 lần sai liên tiếp. | NFR | Must | GĐ1 | Sai mật khẩu 5 lần liên tiếp thì đăng nhập bằng mật khẩu bị khoá 15 phút; hết 15 phút đăng nhập lại được. | FR-ATP-02 | feature-list.md FL-31; PRD-GD1 OQ-14; Chủ dự án xác nhận 23/10/2026 (OQ-14); Chủ dự án xác nhận 26/10/2026 (đưa vào BRD v0.9) | Chốt |
| NFR-ATP-10 | Thao tác thông thường phản hồi dưới 2 giây ở phân vị 95%, không tính phần xử lý AI và dịch vụ ngoài. | NFR | Must | GĐ1 | Đo 100 lần trên môi trường demo, loại lần dịch vụ ngoài báo lỗi; phân vị 95% dưới 2 giây. | — | feature-list.md FL-32; requirements.md NFR-06; Chủ dự án xác nhận 22/10/2026 (P2-Q7) | Chốt |
| NFR-ATP-11 | Tạo lịch trình AI xong dưới 60 giây ở phân vị 95% khi nhà cung cấp AI hoạt động bình thường. | NFR | Must | GĐ1 | Đo 100 lần trên môi trường demo, loại lần dịch vụ ngoài báo lỗi; phân vị 95% dưới 60 giây. | FR-ATP-20 | feature-list.md FL-32; requirements.md NFR-07; Chủ dự án xác nhận 22/10/2026 (P2-Q7) | Chốt |
| NFR-ATP-12 | Hệ thống phía máy chủ sẵn sàng 99,5% mỗi tháng, không tính bảo trì đã thông báo. | NFR | Must | GĐ1 | Báo cáo giám sát từ tháng đầu sau khi công khai trên Google Play cho thấy độ sẵn sàng từ 99,5% trở lên mỗi tháng. | — | feature-list.md FL-32; requirements.md NFR-08; Chủ dự án xác nhận 22/10/2026 (P2-Q5, R1-Q2); Chủ dự án xác nhận 23/10/2026 (S3-Q3) | Chốt |
| NFR-ATP-20 | Ít nhất 2 trong 3 phương án hiển thị được đánh giá là phù hợp trên bộ kiểm thử đã duyệt. | NFR | Must | GĐ1 | Trung bình trên 20 chuyến đi mẫu đạt từ 2/3 phương án phù hợp trở lên, chấm theo mục 16. | FR-ATP-20 | feature-list.md FL-33; requirements.md NFR-09; Chủ dự án xác nhận 22/10/2026 (P1-Q11, P2-Q6) | Chốt |
| TR-ATP-01 | Phát hành ứng dụng trên Google Play kênh production: nộp xin production trong GĐ3, công khai sau khi Google duyệt. | TR | Must | GĐ3 | Đã nộp xin production đến hết ngày cổng M3 (10/12/2026); sau khi Google duyệt, ứng dụng tìm và cài được công khai trên Google Play. | TR-ATP-05 | Chủ dự án xác nhận 22/10/2026 (K2-Q5, P3-Q1, R1-Q1); Chủ dự án xác nhận 23/10/2026 (S1-Q4, S3-Q1); Chủ dự án xác nhận 28/10/2026 (chuyển phát hành sang GĐ3); chính sách Google Play (Play Console Help 14151465, 13327111) | Chốt (đã đối chiếu Google Play Console Help 22/10/2026); điều kiện ngoài của Google cho tài khoản cá nhân: xem mục 14 |
| TR-ATP-02 | Chuẩn bị dữ liệu địa điểm cho 6 điểm đến: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu. | TR | Must | GĐ1 | Mỗi điểm đến tạo được ít nhất 1 phương án hợp lệ. | — | Chủ dự án xác nhận 22/10/2026 (K2-Q5, P2-Q4, P3-Q4) | Chốt |
| TR-ATP-03 | Hướng dẫn người dùng mới ngay lần đầu mở ứng dụng. | TR | Should | GĐ1 | Người dùng mới tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài. | FR-ATP-10 | Chủ dự án xác nhận 22/10/2026 (K2-Q5) | Chốt |
| TR-ATP-04 | Công bố chính sách quyền riêng tư bằng một đường dẫn công khai. | TR | Must | GĐ1 | Đường dẫn công khai mở được từ trong ứng dụng; gắn vào trang Google Play khi phát hành ở GĐ3. | — | Chủ dự án xác nhận 22/10/2026 (P3-Q3); chính sách Google Play (Play Console Help 14151465, 13327111) | Chốt (đã đối chiếu Google Play Console Help 22/10/2026) |
| TR-ATP-05 | Khai báo an toàn dữ liệu trên Google Play đúng với dữ liệu ứng dụng thu thập. | TR | Must | GĐ3 | Khai báo liệt kê email, hồ sơ du lịch, chuyến đi và cách xoá; không khai thiếu loại dữ liệu nào. | TR-ATP-04 | Chủ dự án xác nhận 22/10/2026 (P3-Q3); chính sách Google Play (Play Console Help 14151465, 13327111) | Chốt (đã đối chiếu Google Play Console Help 22/10/2026) |
| TR-ATP-06 | ~~Chạy closed testing trên Google Play với ít nhất 12 người thử trong 14 ngày liên tục.~~ | TR | ~~Must~~ | — | ~~Có ít nhất 12 người thử tham gia đủ 14 ngày liên tục trước khi xin lên production.~~ | — | Chủ dự án xác nhận 22/10/2026 (P3-Q1, P3-Q2); chính sách Google Play (Play Console Help 14151465, 13327111) | Withdrawn 28/10/2026: chủ dự án bỏ closed testing khỏi phạm vi khi chuyển phát hành sang GĐ3. Ràng buộc 12 người × 14 ngày là điều kiện ngoài của Google (mục 14) |

## 9 · Quy tắc nghiệp vụ

| Mã | Quy tắc | Nguồn | Áp cho |
|---|---|---|---|
| BRULE-ATP-01 | Hệ thống không tự thay đổi lịch trình; mọi đề xuất chỉnh sửa chỉ áp dụng khi người dùng đồng ý. | requirements.md §5 | BR-ATP-30, FR-ATP-33 |
| BRULE-ATP-02 | Mọi số tiền dùng VND. | Phỏng vấn 15/10/2026 "Tiền tệ"; feature-list.md FL-13 | FR-ATP-25 |
| BRULE-ATP-03 | Số ngày chuyến đi là số ngày lịch từ ngày đi tới ngày về, tính cả hai ngày. | Phỏng vấn 15/10/2026 "Thời lượng chuyến đi"; feature-list.md FL-07 | FR-ATP-10, FR-ATP-20 |
| BRULE-ATP-04 | Lịch trình dùng giờ địa phương tại điểm đến. | Phỏng vấn 15/10/2026 "Múi giờ" | FR-ATP-20 |
| BRULE-ATP-05 | Thiếu số người thì vẫn tạo lịch trình, nhưng nhắc người dùng trước khi tính các chi phí phụ thuộc số người. | feature-list.md FL-05 | FR-ATP-13, FR-ATP-25 |
| BRULE-ATP-06 | Thiếu sở thích thì dùng địa điểm phổ biến (BRULE-ATP-29). | feature-list.md FL-05 | FR-ATP-13, FR-ATP-23 |
| BRULE-ATP-07 | Chuyến đi không chỉ định phương tiện thì lấy phương tiện yêu thích trong hồ sơ. | feature-list.md FL-05 | FR-ATP-13, FR-ATP-21 |
| BRULE-ATP-08 | Điểm đến là địa danh du lịch tại Việt Nam, không theo đơn vị hành chính; một chuyến đi có thể có nhiều điểm đến. | feature-list.md FL-04; Chủ dự án xác nhận 22/10/2026 (P3-Q4) | FR-ATP-10, TR-ATP-02 |
| BRULE-ATP-09 | Không đồng bộ offline hay thời gian thực giữa nhiều thiết bị; lịch trình lưu trên máy chủ và mở được khi đăng nhập trên bất kỳ thiết bị nào. | feature-list.md FL-15; Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-05) | FR-ATP-34 |
| BRULE-ATP-10 | Trả tối đa 3 phương án, kể cả phương án thay thế; có ít hơn 3 thì chỉ trả số thực có, không tạo phương án giả. | feature-list.md FL-07; Chủ dự án xác nhận 22/10/2026 (P1-Q6) | FR-ATP-20, FR-ATP-26 |
| BRULE-ATP-11 | Phương án phải cố nằm trong ngân sách; phương án nào được vượt theo BRULE-ATP-52. Phương án vượt phải nêu rõ số tiền vượt. | feature-list.md FL-13 · TASK-160 (Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026) | BR-ATP-20, FR-ATP-25 |
| BRULE-ATP-12 | Hoạt động cố định không bị AI di chuyển hoặc xoá. | Phỏng vấn 15/10/2026 "Hoạt động cố định" | FR-ATP-33, FR-ATP-35 |
| BRULE-ATP-13 | Không xếp hoạt động ngoài giờ mở cửa đã biết; địa điểm thiếu giờ mở cửa vẫn được xếp, kèm cảnh báo. | Phỏng vấn 15/10/2026 "Giờ mở cửa"; feature-list.md FL-14; Chủ dự án xác nhận 22/10/2026 (P1-Q5) | FR-ATP-20, FR-ATP-55 |
| BRULE-ATP-14 | Chi phí do hệ thống đưa ra là ước tính; nêu nguồn và thời điểm cập nhật nếu có. | Phỏng vấn 15/10/2026 "Giá"; feature-list.md FL-13 | FR-ATP-25, NFR-ATP-05 |
| BRULE-ATP-15 | Tạo lại lịch trình giữ nguyên hoạt động đã sửa tay hoặc cố định, chỉ tạo lại phần còn lại. | Phỏng vấn 15/10/2026 "Tạo lại lịch trình" | FR-ATP-33 |
| BRULE-ATP-16 | Yêu cầu "rẻ hơn" phải giảm tổng chi phí nhưng giữ nguyên ngày đi và các sở thích chính. | Phỏng vấn 15/10/2026 "Yêu cầu rẻ hơn"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-32 (GĐ2) |
| BRULE-ATP-17 | Thứ tự hiển thị phương án cố định theo nhịp đi: Khám phá nhiều, Vừa phải, Thong thả. Ngân sách không đổi thứ tự; mỗi phương án nêu rõ trong ngân sách hay vượt bao nhiêu và khoản nào chưa có giá. (Trước 27/12/2026: xếp theo ngân sách, C4-Q2 22/10/2026.) | CR-015 (Bình chốt hướng 27/12/2026, chờ Sang duyệt) | BR-ATP-20, FR-ATP-20, OBJ-ATP-20 |
| BRULE-ATP-18 | Chỉ phương án người dùng chọn được lưu làm lịch trình của chuyến đi. | feature-list.md FL-07, FL-15 | FR-ATP-20, FR-ATP-34 |
| BRULE-ATP-19 | Địa điểm thiếu thời lượng tham quan không được xếp vào lịch có giờ. Thời lượng lấy từ nguồn dữ liệu; nơi không tìm được nguồn thì đội dự án được đặt mức theo loại địa điểm đã duyệt, ghi nhãn ước tính và cho người dùng thấy. Hệ thống và AI không tự ước tính lúc tạo lịch trình. | feature-list.md FL-11, FL-14; CR-012 (25/12/2026) | FR-ATP-23, FR-ATP-28 |
| BRULE-ATP-20 | Địa điểm gần được xếp theo thời gian di chuyển và phương tiện, không theo bán kính cố định. | Phỏng vấn 15/10/2026 "Địa điểm gần"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-51 (GĐ3) |
| BRULE-ATP-21 | Cảnh báo trễ khi giờ đến dự kiến muộn hơn giờ bắt đầu hoạt động từ 15 phút trở lên. | Phỏng vấn 15/10/2026 "Cảnh báo trễ"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-52 (GĐ3) |
| BRULE-ATP-22 | Đề xuất thay thế hoạt động ngoài trời khi xác suất mưa từ 60% trở lên trong khung giờ của hoạt động. | Phỏng vấn 15/10/2026 "Cảnh báo mưa"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-54 (GĐ3) |
| BRULE-ATP-23 | Vị trí nền chỉ dùng trên Android, trong chuyến đi đang diễn ra, để cảnh báo trễ; không theo dõi ngoài chuyến đi. | Phỏng vấn 15/10/2026 "Vị trí nền"; requirements.md §5; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-50, NFR-ATP-02 (GĐ3) |
| BRULE-ATP-24 | Một chuyến đi có tối đa 14 ngày lịch và tối đa 5 điểm đến. | Chủ dự án xác nhận 22/10/2026 (P1-Q12) | FR-ATP-10 |
| BRULE-ATP-25 | Ngày đi không trước hôm nay; ngày về không trước ngày đi; đi về trong ngày tính là 1 ngày lịch. | Chủ dự án xác nhận 22/10/2026 (P1-Q12) | FR-ATP-10 |
| BRULE-ATP-26 | Ngân sách lớn hơn 0 VND, không có mức trần; số người, nếu nhập, từ 1 đến 20. | Chủ dự án xác nhận 22/10/2026 (P1-Q12) | FR-ATP-10, FR-ATP-11 |
| BRULE-ATP-27 | Hồ sơ du lịch không bắt buộc ở bước nào; khi tuỳ chọn của chuyến đi khác hồ sơ, lấy theo chuyến đi. | Chủ dự án xác nhận 22/10/2026 (P1-Q14) | FR-ATP-04, FR-ATP-12 |
| BRULE-ATP-28 | Mỗi điểm đến có 3 lựa chọn lưu trú; mỗi ngày có quán ăn trưa, quán ăn tối và quán cà phê (trưa, tối mỗi bữa 1 quán đang chọn và 1 dự phòng; cà phê 2 quán đang chọn và 1 dự phòng); điểm tham quan không cố định số lượng. Điểm tham quan xếp theo mức phù hợp sở thích, rồi theo đánh giá. Nơi lưu trú có giá và vừa ngân sách đứng trước, theo mức phù hợp sở thích, đánh giá; rồi nơi có giá vượt ngân sách, rẻ trước; nơi chưa có giá đứng cuối. Quán trong từng bữa xếp lần lượt theo: mở cửa đúng bữa, có khớp sở thích, trong 3 km, chưa gợi ý ở ngày trước, không phải quán chay (chỉ bữa trưa, tối), giá thật rồi giá ước tính theo loại rồi chưa có giá, giá không vượt mức trần mỗi suất, khớp nhiều sở thích hơn, quán đáng tin, không phải chuỗi, gần hơn, đánh giá. Mức trần mỗi suất = 40% ngân sách ÷ (số người × số ngày lịch × 3 bữa), chỉ để xếp thứ tự. Quán đáng tin: có giá do đội dự án nhập, hoặc từ 4,5 sao và có ít nhất 200 lượt đánh giá. | Chủ dự án xác nhận 22/10/2026 (P1-Q15) · thứ tự lưu trú, ăn uống: TASK-141 (Bình chốt nội dung 28/12/2026, chờ Sang duyệt qua PR travel-spec #171) · thứ tự lưu trú theo ngân sách: TASK-157 (Sang duyệt theo đề xuất, Bình báo lại 28/12/2026) · thứ tự quán: TASK-159 (Sang đồng ý, Bình báo lại 28/12/2026) | FR-ATP-22, FR-ATP-23, FR-ATP-24 |
| BRULE-ATP-29 | Địa điểm phổ biến được xếp theo điểm đánh giá, rồi theo số lượt đánh giá, từ nguồn dữ liệu địa điểm. | Chủ dự án xác nhận 22/10/2026 (P2-Q9) | BRULE-ATP-06, FR-ATP-23 |
| BRULE-ATP-30 | Cảnh báo chi tiêu khi tổng chi đạt 80% ngân sách và khi vượt 100%. | Phỏng vấn 15/10/2026 "Cảnh báo chi phí"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-92 (GĐ2) |
| BRULE-ATP-31 | Nhắc lịch 30 phút trước hoạt động, theo giờ địa phương tại điểm đến. | Phỏng vấn 15/10/2026 "Nhắc lịch"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-100 (GĐ2) |
| BRULE-ATP-32 | Phương tiện liên tỉnh: máy bay, tàu hoả, xe khách, ô tô cá nhân. Phương tiện nội thành: đi bộ, xe máy, taxi hoặc xe công nghệ, ô tô cá nhân. | Chủ dự án xác nhận 22/10/2026 (P1-Q16) | FR-ATP-21 |
| BRULE-ATP-33 | Chặng thiếu dữ liệu thời gian, khoảng cách hoặc chi phí không làm phương án mất hợp lệ; thông tin thiếu ghi "chưa xác định". | Chủ dự án xác nhận 22/10/2026 (P1-Q16) | FR-ATP-21 |
| BRULE-ATP-34 | Phương án thay thế là phương án có ít vi phạm giờ mở cửa nhất; nếu bằng nhau thì xét ít lần trùng giờ nhất. | feature-list.md FL-08; Chủ dự án xác nhận 22/10/2026 (P1-Q6) | FR-ATP-26 |
| BRULE-ATP-35 | Khi người dùng sửa tay tạo chồng giờ hoặc xếp ngoài giờ mở cửa, hệ thống cảnh báo nhưng không chặn; giờ bắt đầu sau giờ kết thúc thì bị chặn. | Chủ dự án xác nhận 22/10/2026 (P1-Q13) | FR-ATP-30 |
| BRULE-ATP-36 | Chuyến đi được lưu tới khi người dùng xoá; người dùng sửa và xoá được chuyến đi; đăng nhập lại trên bất kỳ thiết bị nào vẫn mở được. | Chủ dự án xác nhận 22/10/2026 (P1-Q14); Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-05) | FR-ATP-34 |
| BRULE-ATP-37 | Khi thiếu giá: tổng chỉ cộng các khoản có giá, kèm dòng "chưa gồm" liệt kê khoản thiếu; thiếu số người thì tạm tính 1 người và ghi rõ tạm tính; phương án có khoản thiếu gắn nhãn "ước tính chưa đủ", và khi chưa vượt thì chỉ được ghi là phần đã tính nằm trong ngân sách. | Chủ dự án xác nhận 22/10/2026 (P2-Q8) · CR-015 (chờ Sang duyệt) | FR-ATP-25, BRULE-ATP-17 |
| BRULE-ATP-38 | Khoản dự phòng bằng 10% tổng các khoản đã biết. | Chủ dự án xác nhận 22/10/2026 (P2-Q8) | FR-ATP-25 |
| BRULE-ATP-39 | Địa điểm thiếu thời lượng nằm trong danh sách "gợi ý chưa xếp giờ"; người dùng tự đưa vào lịch có giờ và nhập thời lượng. | Chủ dự án xác nhận 22/10/2026 (P1-Q5) | FR-ATP-28, FR-ATP-30 |
| BRULE-ATP-41 | Xác minh email chỉ áp dụng cho tài khoản đăng ký bằng email; tài khoản Google không cần. | Chủ dự án xác nhận 22/10/2026 (P1-Q3) | FR-ATP-07 |
| BRULE-ATP-42 | Xoá tài khoản trong ứng dụng xoá ngay dữ liệu đang dùng; xoá qua web theo BRULE-ATP-49 (tối đa 7 ngày sau xác minh); bản sao lưu và nhật ký được xoá trong tối đa 30 ngày kể từ lúc dữ liệu đang dùng bị xoá; ứng dụng và trang web nói rõ điều này trước khi người dùng xác nhận. | Chủ dự án xác nhận 22/10/2026 (P1-Q4); Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, Q-25); Chủ dự án xác nhận 26/10/2026 (kiểm tài liệu) | FR-ATP-09, FR-ATP-110 |
| BRULE-ATP-43 | Số điểm đến của một chuyến đi không vượt số ngày lịch; vượt thì báo lỗi tại trường điểm đến và không tạo chuyến đi. | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-26) | FR-ATP-10 |
| BRULE-ATP-44 | Với chuyến nhiều điểm đến, hệ thống tự chia số ngày giữa các điểm đến; mỗi điểm đến có ít nhất 1 ngày. | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-21) | FR-ATP-10, FR-ATP-20 |
| BRULE-ATP-45 | **Khi chế độ lịch trải cả ngày tắt (mặc định):** hoạt động có giờ nằm trong 08:00–21:00 giờ địa phương; có giờ đi thì ngày đầu bắt đầu từ giờ đi, có giờ về thì ngày cuối kết thúc ở giờ về; ngày đi là hôm nay mà không có giờ đi thì bắt đầu từ giờ tạo làm tròn lên mốc 30 phút; tạo sau 20:00 thì ngày đầu chỉ có gợi ý chưa xếp giờ; ngày có khung giờ còn lại dưới 2 giờ do giờ đi hoặc giờ về được miễn điều kiện có ít nhất 1 hoạt động có giờ (chủ dự án xác nhận 26/10/2026).<br>**Khi bật chế độ lịch trải cả ngày** ⟨Δ 29/12 CR-016⟩: khung ngày là 07:00–22:00; giờ đi chỉ cắt chuyến trong ngày, chuyến từ 2 ngày thì ngày đầu trải từ sáng dù có nhập giờ đi; ngày đi là hôm nay thì bắt đầu từ giờ tạo làm tròn lên mốc 30 phút, kể cả khi có giờ đi, trừ chuyến trong ngày có giờ đi; tạo sau 21:00 thì ngày đầu chỉ có gợi ý chưa xếp giờ; giờ về không đổi. Nơi tham quan xếp trong 08:00–21:00; từ 21:00 tới 22:00 chỉ xếp nơi giải trí, mua sắm, ẩm thực, biển đã biết chắc còn mở, và không áp cho Thong thả. Số nơi tối đa mỗi ngày (BRULE-ATP-51) đếm giờ trên phần 08:00–21:00 nên không tăng. Được miễn điều kiện có ít nhất 1 hoạt động có giờ: ngày di chuyển liên tỉnh và ngày còn dưới 2 giờ trong phần 08:00–21:00 do giờ về, do giờ tạo khi đi hôm nay, hoặc do giờ đi của chuyến trong ngày. | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-07); CR-016 (Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)) | FR-ATP-20, FR-ATP-11 |
| BRULE-ATP-46 | Chi phí ước tính: lưu trú = giá phòng của lựa chọn xếp đầu tại điểm đến đó × số đêm của điểm đến × số phòng (số phòng = số người chia 2, làm tròn lên; số đêm của điểm đến = số ngày hệ thống chia cho điểm đó theo BRULE-ATP-44, riêng điểm đến cuối trừ 1 đêm; tổng số đêm cả chuyến = số ngày lịch trừ 1); ăn uống = Σ theo từng ngày, số người × (giá quán trưa đang chọn + giá quán tối đang chọn + bữa sáng ước tính bằng giá thấp hơn trong hai quán đó), chỉ cộng bữa có giá, không gồm cà phê, bữa nằm ngoài giờ của ngày đầu, ngày cuối không tính; vé tham quan = giá vé × số người; di chuyển nội thành tính theo xe. | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-18 và phản biện PRD); Chủ dự án xác nhận 26/10/2026 (kiểm tài liệu) | FR-ATP-25 |
| BRULE-ATP-47 | Khoản dự phòng làm tròn lên bội 1.000 VND. (Vế thứ tự khi bằng tổng bỏ theo CR-015.) | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-19) · CR-015 (chờ Sang duyệt) | BRULE-ATP-17, BRULE-ATP-38 |
| BRULE-ATP-48 | Đổi ngày, điểm đến hoặc thứ tự điểm đến khi chuyến đi đã có lịch trình: lịch trình cũ giữ nguyên, có cảnh báo không khớp và gợi ý tạo lại. Đổi ngân sách hoặc số người: hoạt động giữ nguyên, chi phí ước tính và số tiền vượt được tính lại. | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-06) | FR-ATP-34, BRULE-ATP-01, BRULE-ATP-36 |
| BRULE-ATP-49 | Yêu cầu xoá qua web: người gửi nhập email tài khoản và mã xác minh gửi tới email đó (áp cả tài khoản Google); yêu cầu hợp lệ được xử lý thủ công, dữ liệu đang dùng bị xoá và hoàn tất trong tối đa 7 ngày sau khi xác minh, rồi báo kết quả qua email. | Chủ dự án xác nhận 23/10/2026 (PRD-GD1 checkpoint, OQ-10); Chủ dự án xác nhận 26/10/2026 (kiểm tài liệu) | FR-ATP-110 |
| BRULE-ATP-50 | Người dùng mở được trang chi tiết của một địa điểm: địa chỉ, loại nơi (quán ăn có loại quán), số điện thoại, ảnh, bài giới thiệu, giờ mở cửa, giá, thời lượng, nơi gần đó. Số điện thoại là số liên hệ công khai của cơ sở kinh doanh. Ảnh phải có quyền dùng và hiện tác giả, giấy phép. Ngoại lệ: bản demo nội bộ được hiện ảnh Google Maps cho quán ăn, chỗ ở, điểm tham quan, ghi rõ nguồn; phải tắt và xoá hết trước khi mở cho người ngoài nhóm (CR-020). Bài giới thiệu do đội dự án viết bằng lời của mình từ nguồn có đường dẫn và có người duyệt trước khi dùng, không chép nguyên văn. Thông tin chưa có thì ghi rõ là chưa xác định hoặc ẩn phần đó. | CR-013 (25/12/2026) · CR-014 (26/12/2026) · CR-020 (30/12, 31/12/2026) | FR-ATP-22, FR-ATP-23, FR-ATP-24 |
| BRULE-ATP-51 | Ba phương án là ba nhịp đi, mỗi nhịp tối đa một phương án. Số điểm tham quan mỗi ngày thường tối đa: Khám phá nhiều 4, Vừa phải 3, Thong thả 2; ngày ngắn và ngày di chuyển liên tỉnh ít hơn. Hoạt động người dùng đã giữ luôn được giữ, kể cả khi vượt số này. Hệ thống kiểm số nơi rồi mới gắn tên nhịp; không đạt thì không mang tên nhịp đó. Các phương án được dùng lại địa điểm của nhau khi điểm đến không đủ địa điểm. ⏳ Con số chờ Sang xác nhận. | CR-015 (Bình chốt hướng 27/12/2026, chờ Sang duyệt) | FR-ATP-20, OBJ-ATP-20, BRULE-ATP-10, BRULE-ATP-15, BRULE-ATP-17 |
| BRULE-ATP-52 | Chỉ phương án Khám phá nhiều được vượt ngân sách, tối đa 20%. Phương án Vừa phải và Thong thả phải trong ngân sách. Khi vượt mức cho phép, hệ thống lần lượt chọn phòng rẻ hơn, quán rẻ hơn, rồi thay điểm có vé đắt bằng điểm rẻ hoặc miễn phí ở gần; không bỏ hoạt động người dùng đã giữ. Hết cách giảm thì vẫn trả phương án và nêu số tiền vượt. Chỉ xét khoản đã có giá (BRULE-ATP-37). | TASK-160 (Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026) | FR-ATP-20, FR-ATP-25, BRULE-ATP-11, BRULE-ATP-17, BRULE-ATP-51 |
| BRULE-ATP-53 | **Chỉ khi bật chế độ lịch trải cả ngày (mặc định tắt):** mỗi ngày chừa giờ cho bữa ăn, cà phê, nhận phòng và nghỉ, trả phòng, rồi trải các nơi tham quan qua sáng, chiều, tối thay vì xếp nối nhau từ đầu ngày. Không thêm, không bỏ nơi nào; số nơi của ba nhịp không đổi, Thong thả vẫn tối đa 2 nơi mỗi ngày nhưng trải tới chiều tối. Hoạt động người dùng đã giữ thì giữ nguyên giờ, bữa ăn dời quanh nó. Ngày quá dày không xếp được thì giữ giờ cũ. | CR-016 (Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)) | FR-ATP-20, BRULE-ATP-45, BRULE-ATP-51 |
| BRULE-ATP-60 | Đánh giá địa điểm dùng thang 1–5 sao; mỗi người một đánh giá cho mỗi địa điểm và được sửa, xoá đánh giá của mình. | Phỏng vấn 15/10/2026 "Đánh giá địa điểm"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-62 (GĐ3) |
| BRULE-ATP-61 | Bài đăng cộng đồng mặc định công khai; người đăng chọn được riêng tư. | Phỏng vấn 15/10/2026 "Bài đăng cộng đồng"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-60 (GĐ3) |
| BRULE-ATP-62 | Người dùng báo cáo nội dung; quản trị viên xem xét và có thể ẩn hoặc gỡ nội dung vi phạm. | Phỏng vấn 15/10/2026 "Bài đăng cộng đồng"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-64 (GĐ3) |
| BRULE-ATP-70 | Gợi ý cộng đồng chỉ dùng lịch trình công khai; không đưa dữ liệu riêng tư vào kết quả; mỗi kết quả dẫn tới lịch trình nguồn. | requirements.md FR-34; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-70, FR-ATP-71 (GĐ3) |
| BRULE-ATP-80 | Chỉ thành viên được Trưởng nhóm cấp quyền mới sửa được lịch trình nhóm; vào nhóm mặc định chỉ xem; xung đột cùng mục được báo để chọn phiên bản, không ghi đè âm thầm. | Phỏng vấn 15/10/2026 "Chỉnh sửa nhóm"; Chủ dự án xác nhận 23/10/2026 (S1-Q1); CR-027 đổi quyền sửa 31/12/2026 | FR-ATP-81 (GĐ3) |
| BRULE-ATP-81 | Thành viên đổi phiếu được tới khi trưởng nhóm đóng lượt bình chọn; hoà phiếu do trưởng nhóm quyết định. | Phỏng vấn 15/10/2026 "Bình chọn"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-82 (GĐ3) |
| BRULE-ATP-82 | Chi phí nhóm chia đều, theo tỷ lệ hoặc theo số tiền nhập; phần dư khi chia đều cộng vào phần của người đã thanh toán. | Phỏng vấn 15/10/2026 "Chia chi phí nhóm"; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-83 (GĐ3) |
| BRULE-ATP-83 | Người chưa chấp nhận, đã từ chối hoặc có lời mời hết hạn không có quyền xem nội dung riêng của nhóm. | requirements.md FR-36; Chủ dự án xác nhận 23/10/2026 (S1-Q1) | FR-ATP-80 (GĐ3) |

## 10 · Quy trình chính (To-be) và tích hợp

```mermaid
flowchart LR
  A[Tạo tài khoản và hồ sơ du lịch] --> B[Tạo chuyến đi: điểm đến, ngày đi, ngày về, ngân sách]
  B --> C[Hệ thống tạo tối đa 3 phương án theo ba nhịp đi]
  C --> D[Người dùng chọn một phương án]
  D --> E[Lưu phương án đã chọn]
  E --> F{Cần sửa?}
  F -- Có --> G[Sửa tay hoặc tạo lại]
  G --> E
  F -- Không --> H[Xem trên bản đồ và tuyến đường]
  H --> I[Mở trang nhà cung cấp nếu cần]
```

Người dùng tạo hồ sơ một lần, sau đó mỗi chuyến đi chỉ cần nhập điểm đến, ngày đi, ngày về và ngân sách. Hệ thống đề xuất tối đa 3 phương án; chỉ phương án người dùng chọn được lưu (BRULE-ATP-18). Mọi thay đổi do người dùng thực hiện (BRULE-ATP-01).

```mermaid
sequenceDiagram
  actor U as Du khách
  participant App as Ứng dụng Android
  participant S as Máy chủ
  participant D as Dữ liệu địa điểm và giá
  participant AI as Dịch vụ AI
  participant M as Dịch vụ bản đồ
  U->>App: Nhập thông tin chuyến đi
  App->>S: Gửi chuyến đi và hồ sơ du lịch
  S->>D: Lấy địa điểm, giờ mở cửa, thời lượng, giá
  S->>AI: Yêu cầu lập lịch trình
  AI-->>S: Các phương án lịch trình
  S->>M: Lấy thời gian, khoảng cách, tuyến
  M-->>S: Dữ liệu tuyến hoặc báo không có dữ liệu
  S-->>App: Tối đa 3 phương án theo nhịp đi, kèm chi phí so với ngân sách
  App-->>U: Hiển thị để so sánh và chọn
```

Hai sơ đồ trên là luồng chính của Giai đoạn 1. Luồng của Giai đoạn 2, 3 (chatbot, offline, cảnh báo trễ, cộng đồng, nhóm) được đặc tả ở PRD. Nhà cung cấp cụ thể của từng dịch vụ là quyết định cách làm, được chọn ở PRD (chủ dự án quyết 22/10/2026).

| Hệ thống | Chiều | Dữ liệu | Cơ chế | Trạng thái spec |
|---|---|---|---|---|
| Dịch vụ AI | Hai chiều | Thông tin chuyến đi, hồ sơ du lịch → phương án lịch trình | Chọn ở PRD | 🔴 chưa có |
| Bản đồ và tuyến đường | Nhận vào | Toạ độ, tuyến, thời gian và khoảng cách di chuyển | Chọn ở PRD | 🔴 chưa có |
| Địa điểm, giờ mở cửa, thời lượng, giá, đánh giá | Nhận vào | Dữ liệu cho 6 điểm đến lúc ra mắt | Chọn ở PRD | 🔴 chưa có |
| Gửi email | Gửi ra | Email xác minh, email đặt lại mật khẩu | Chọn ở PRD | 🔴 chưa có |
| Đăng nhập Google | Hai chiều | Xác minh danh tính người dùng | Google Sign-In | 🔴 chưa có |
| Trang xoá tài khoản | Nhận vào | Yêu cầu xoá tài khoản từ web | Form + mã xác minh gửi email, xử lý thủ công (BRULE-ATP-49) | 🟡 đã chốt cách làm, chưa có spec |
| Google Play | Gửi ra | Bản phát hành, chính sách quyền riêng tư, khai báo an toàn dữ liệu | Google Play Console | 🟢 đã đối chiếu chính sách 22/10/2026 |
| Liên kết nhà cung cấp | Gửi ra | Đường dẫn tĩnh tới trang nhà cung cấp | Đi kèm dữ liệu địa điểm | 🔴 chưa có |
| Thông báo đẩy (GĐ2) | Gửi ra | Nhắc lịch trình, cảnh báo chi tiêu | Chọn ở PRD | 🔴 chưa có |
| Vị trí thiết bị (GĐ3) | Nhận vào | Vị trí hiện tại trong chuyến đi đang diễn ra | Quyền vị trí Android | 🔴 chưa có |
| Thời tiết (GĐ3) | Nhận vào | Dự báo theo giờ hoặc ngày, xác suất mưa | Chọn ở PRD | 🔴 chưa có |
| Lưu trữ ảnh (GĐ3) | Hai chiều | Ảnh của bài đăng cộng đồng | Chọn ở PRD | 🔴 chưa có |

## 11 · Gap As-is → To-be

| Khía cạnh | As-is (giả định) | To-be | Thay đổi | Ảnh hưởng ai |
|---|---|---|---|---|
| Thu thập thông tin | Tra cứu nhiều nguồn riêng lẻ | Một ứng dụng tổng hợp đề xuất | Bỏ bước tự tra cứu và ghép | Du khách |
| Lập lịch trình | Tự sắp xếp theo ngày, khó khi đi nhiều điểm đến | Hệ thống tạo tối đa 3 phương án, đề xuất thứ tự điểm đến | Người dùng chuyển từ tự làm sang chọn và sửa | Du khách |
| Ngân sách | Tự cộng, dễ vượt | Mỗi phương án có chi phí ước tính, phần vượt và khoản chưa có giá được nêu rõ | Biết chi phí từ lúc lập kế hoạch | Du khách |
| Thông tin thiếu | Tự đoán giờ mở cửa, thời lượng | Hệ thống cảnh báo và để vào "gợi ý chưa xếp giờ" thay vì đoán | Minh bạch dữ liệu thiếu | Du khách |
| Lưu kế hoạch | Ghi chú rời rạc | Lưu phương án đã chọn trong tài khoản | Kế hoạch ở một nơi | Du khách |
| Chi tiêu trong chuyến đi (GĐ2) | Ghi chép riêng hoặc không ghi | Ghi khoản chi, xem số dư, nhận cảnh báo 80% và 100% | Theo dõi ngân sách thực | Du khách |
| Khi kế hoạch thay đổi (GĐ3) | Tự xử lý khi trễ giờ hoặc trời mưa | Được cảnh báo và gợi ý, tự quyết áp dụng | Hỗ trợ theo hoàn cảnh | Du khách |
| Đi theo nhóm (GĐ3) | Bàn bạc qua tin nhắn, tự chia tiền | Cùng sửa lịch trình, bình chọn, chia chi phí trong ứng dụng | Kế hoạch nhóm ở một nơi | Du khách, thành viên nhóm |

## 12 · Tác động và chuyển đổi

| Đơn vị / vai | Thay đổi quy trình | Đào tạo | Migrate dữ liệu | Song song hệ cũ | Owner |
|---|---|---|---|---|---|
| Du khách | Dùng ứng dụng thay cho tự tra cứu và ghép lịch | Hướng dẫn trong ứng dụng lần đầu mở (TR-ATP-03) | Không (hệ thống mới) | Không áp dụng | Chủ dự án |
| Chủ dự án | Chọn nhà cung cấp, chuẩn bị dữ liệu 6 điểm đến, vận hành sau ra mắt | Không | Dữ liệu địa điểm (TR-ATP-02) | Không áp dụng | Chủ dự án |
| Quản trị viên nội dung (GĐ3) | Xem xét báo cáo vi phạm, ẩn hoặc gỡ nội dung | Hướng dẫn xử lý báo cáo | Không | Không áp dụng | Chủ dự án |
| Phát hành Google Play | Nộp xin production (GĐ3); chính sách quyền riêng tư (GĐ1); khai báo an toàn dữ liệu (GĐ3) | Không | Không | Không áp dụng | Chủ dự án (TR-ATP-01, 04, 05) |

## 13 · Giả định

- Du khách gặp khó khi tự lập lịch như mô tả ở mục 2–3 — nếu sai: Business Need yếu — ai xác nhận: chưa kiểm chứng (RISK-ATP-04).
- Có nguồn dữ liệu địa điểm, giờ mở cửa, thời lượng, giá đủ phủ 6 điểm đến — nếu sai: FR-ATP-20 đến 28 và FR-ATP-55 không làm được như yêu cầu — ai xác nhận: chủ dự án, ở PRD.
- Dữ liệu giá đủ để so chi phí phương án với ngân sách — nếu sai: chỉ so được phần đã biết giá (BRULE-ATP-37) — ai xác nhận: chủ dự án.
- Chính sách Google Play đã đối chiếu ngày 22/10/2026 không đổi tới lúc nộp — nếu sai: TR-ATP-01, 04, 05 và FR-ATP-110 phải chỉnh — ai xác nhận: chủ dự án, xem lại trước khi nộp xin production.
- Tài khoản nhà phát triển là tài khoản cá nhân tạo sau 13/11/2023 nên Google bắt closed testing 12 người × 14 ngày trước khi xin production — nếu sai (dùng tài khoản tổ chức hoặc tài khoản cũ hơn) thì bước này được miễn — ai xác nhận: chủ dự án khi tạo tài khoản (OQ-02).
- Giai đoạn 2, 3 dùng lại tài khoản, chuyến đi và lịch trình của Giai đoạn 1 — nếu sai: phải sửa dữ liệu Giai đoạn 1 trước khi làm Giai đoạn 2 — ai xác nhận: chủ dự án, ở Technical Spec.
- Người dùng chấp nhận cấp quyền vị trí cho cảnh báo trễ (GĐ3) — nếu sai: FR-ATP-50 đến 52 ít giá trị — ai xác nhận: chủ dự án.

## 13b · Phụ thuộc chéo

| Phụ thuộc vào | Mục nào của BRD này chờ | Trạng thái | Hạn |
|---|---|---|---|
| PRD: chọn nhà cung cấp dịch vụ ngoài | Mục 10; FR-ATP-07, 08, 20 đến 28, 40, 41, 55, 110 | Chưa bắt đầu | Trước khi thiết kế |
| Xem lại chính sách Google Play lúc nộp | TR-ATP-01, 04, 05; FR-ATP-09, 29, 110 | Đã đối chiếu 22/10/2026 | Trước khi nộp xin production |
| Bộ kiểm thử 20 chuyến đi mẫu | OBJ-ATP-01, 20; NFR-ATP-20 | Chưa có | Trước nghiệm thu |
| Điều kiện ngoài của Google cho tài khoản cá nhân: 12 người thử × 14 ngày liên tục trước khi xin production [N1] | TR-ATP-01; cổng M3 | Mở chậm nhất 26/11/2026 để kịp nộp ở cổng M3 | Nộp xin production đến hết ngày cổng M3 (10/12/2026) |
| Google duyệt production | TR-ATP-01 | Nộp xin production | Công khai sau khi Google duyệt, không gắn ngày |
| Cổng M1 đạt | Bắt đầu Giai đoạn 2 | Chưa | 12/11/2026 |
| Cổng M2 đạt | Bắt đầu Giai đoạn 3 | Chưa | 26/11/2026 |
| Q-07, Q-08, Q-09, Q-30 | PRD Giai đoạn 3; FR-ATP-50, 64, 70, 81 | Chưa chốt | Trước khi viết PRD Giai đoạn 3 |

## 14 · Ràng buộc

- **Kỹ thuật:** Android; phát hành trên Google Play kênh production; dùng dịch vụ AI có sẵn, không tự huấn luyện mô hình (requirements.md §5); không đồng bộ offline hay thời gian thực giữa nhiều thiết bị (FL-15), nhưng lịch trình mở được trên mọi thiết bị khi đăng nhập (BRULE-ATP-09).
- **Nghiệp vụ:** chỉ VND; chỉ điểm đến tại Việt Nam, 6 điểm đến lúc ra mắt; không đặt dịch vụ hay thanh toán trong ứng dụng (FL-30).
- **Thời gian:** ba cổng nghiệm thu có ngày cố định: M1 12/11/2026, M2 26/11, M3 10/12/2026 (điều chỉnh 25/10/2026, Sang xác nhận 26/10/2026); các bước bên trong giai đoạn không gắn ngày. Phát hành trên Google Play ở GĐ3 (chủ dự án quyết 28/10/2026): nộp xin production đến hết ngày cổng M3, công khai sau khi Google duyệt; GĐ1 và GĐ2 phân phối bản thử ngoài Google Play. Tài khoản nhà phát triển cá nhân tạo sau 13/11/2023 phải chạy closed testing với ít nhất 12 người trong 14 ngày liên tục rồi mới xin production [N1]; tài khoản tổ chức được miễn. Đây là điều kiện ngoài của Google, không phải hạng mục của dự án; để kịp nộp ở cổng M3, bước này phải mở chậm nhất 26/11/2026.
- **Ngân sách:** chi phí phát triển và vận hành ngoài phạm vi tài liệu này.
- **Tổ chức:** chủ dự án Sang giữ vai BA, PM, Business owner, Tech Lead.
- **Pháp lý:** Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, thông qua 26/6/2025, hiệu lực từ 01/01/2026, áp dụng cho dữ liệu tài khoản và hồ sơ [N3]; nghị định hướng dẫn hiện hành cần đối chiếu (Q-19). Giai đoạn 3 xử lý thêm dữ liệu vị trí và nội dung do người dùng đăng, cần đối chiếu cùng Q-19. Google Play yêu cầu ứng dụng cho tạo tài khoản phải có cách xoá tài khoản trong ứng dụng và qua đường dẫn web, xoá kèm dữ liệu liên quan, và trả lời phần xoá dữ liệu trong khai báo an toàn dữ liệu [N2]. Ứng dụng tạo nội dung bằng AI phải có chức năng người dùng báo nội dung không phù hợp ngay trong ứng dụng [N5]; chính sách này có thể đổi, cần kiểm lại tại ngày nộp xin production.

**Nguồn đối chiếu ngày 22/10/2026**

| Mã | Nguồn |
|---|---|
| N1 | [Play Console Help — App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465) |
| N2 | [Play Console Help — Understanding Google Play's app account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111) |
| N3 | [LSVN — Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15](https://lsvn.vn/tag/luat-bao-ve-du-lieu-ca-nhan-so-912025qh15.html) · [Tài liệu giới thiệu Luật, Đại học Tiền Giang](https://www.tgu.edu.vn/upload/files/Tailieu-gioithieu-LuatBaovedulieucanhan.pdf) |
| N4 | [VnExpress 01/7/2025 — TP.HCM hợp nhất với Bình Dương, Bà Rịa – Vũng Tàu](https://vnexpress.net/tuong-lai-sieu-do-thi-tp-hcm-4906730.html) (Nghị quyết 202/2025/QH15) |
| N5 | [Play Console Help — AI-Generated Content](https://support.google.com/googleplay/android-developer/answer/13985936) (đối chiếu 28/10/2026) |

- **Hợp đồng:** không có.

## 15 · Rủi ro

Khả năng và tác động là đánh giá sơ bộ của BA, chờ chủ dự án xác nhận.

| Mã | Rủi ro | Loại | Khả năng | Tác động | Giảm thiểu | Owner |
|---|---|---|---|---|---|---|
| RISK-ATP-01 | Chất lượng gợi ý không đạt 2/3 | Nghiệp vụ | Trung | Cao | Chuẩn bị bộ kiểm thử sớm, đo ngay khi luồng AI chạy được đầu–cuối (G3, Master Plan) | Chủ dự án |
| RISK-ATP-02 | Dữ liệu ngoài thiếu hoặc sai (giờ mở cửa, thời lượng, giá) làm lịch trình không dùng được | Nghiệp vụ | Cao | Cao | Cảnh báo, "gợi ý chưa xếp giờ", nhãn "ước tính chưa đủ" (BRULE-ATP-13, 37, 39) | Chủ dự án |
| RISK-ATP-03 | Chọn nhà cung cấp muộn làm chậm thiết kế | Phạm vi | Trung | Cao | Chốt ở đầu PRD | Chủ dự án |
| RISK-ATP-04 | Không khảo sát người dùng cuối nên Business Need và yêu cầu SR có thể sai | Stakeholder chưa đồng thuận | Trung | Trung | Chấp nhận (chủ dự án quyết 22/10/2026); thu phản hồi từ người thử bản APK | Chủ dự án |
| RISK-ATP-05 | Người dùng từ chối quyền vị trí nền, cảnh báo trễ mất tác dụng (GĐ3) | Chuyển đổi | Trung | Thấp | Xin quyền theo ngữ cảnh; phần còn lại vẫn dùng được (NFR-ATP-02) | Chủ dự án |
| RISK-ATP-06 | 25 tính năng ở GĐ1, 6 tính năng ở GĐ2, 6 tính năng ở GĐ3, dễ không kịp cổng | Phạm vi | Cao | Cao | Làm luồng AI tạo lịch trình trước, rồi các Must còn lại; chuyển tính năng Could, rồi Should sang giai đoạn sau bằng Change Request (SOW mục 10) | Chủ dự án |
| RISK-ATP-07 | Không xoá "ngay" được ở bản sao lưu, nhật ký hoặc dữ liệu do nhà cung cấp nắm | Requirement chưa chốt | Trung | Trung | BRULE-ATP-42; chu kỳ lưu trữ 30 ngày (Q-25 đã đóng 23/10/2026) | Chủ dự án |
| RISK-ATP-08 | Điều kiện ngoài của Google (12 người thử × 14 ngày liên tục, rồi xét duyệt) làm trễ nộp xin production hoặc công khai sau cổng M3 | Chuyển đổi | Trung | Cao | Mở bước 12 người thử chậm nhất 26/11/2026; mời nhiều hơn 12 người; nộp xin production ngay khi đủ 14 ngày; chuẩn bị TR-ATP-05 sớm (TR-ATP-04 đã xong ở GĐ1); dùng tài khoản tổ chức nếu có thì được miễn | Chủ dự án |
| RISK-ATP-09 | ~~Không đủ 12 người thử tham gia đủ 14 ngày~~ | Chuyển đổi | — | — | Bỏ 28/10/2026: closed testing không còn là hạng mục của dự án; điều kiện ngoài của Google được nêu ở RISK-ATP-08 | Chủ dự án |
| RISK-ATP-10 | Nội dung cộng đồng vi phạm hoặc lộ dữ liệu riêng tư (GĐ3) | Nghiệp vụ | Trung | Cao | Báo cáo và kiểm duyệt (BRULE-ATP-62); chốt tiêu chí vi phạm (Q-08); gợi ý cộng đồng chỉ dùng nội dung công khai (BRULE-ATP-70) | Chủ dự án |
| RISK-ATP-11 | Hai thành viên sửa cùng lúc làm mất thay đổi của nhau (GĐ3) | Nghiệp vụ | Trung | Trung | Báo xung đột, không ghi đè âm thầm (BRULE-ATP-80); chốt quyền giải quyết xung đột (Q-09) | Chủ dự án |
| RISK-ATP-12 | Giai đoạn trước không đạt cổng, kéo lùi giai đoạn sau | Phạm vi | Trung | Cao | Khắc phục trong 3 ngày làm việc rồi nghiệm thu lại; giai đoạn sau dời tương ứng (SOW mục 5.3) | Chủ dự án |

## 16 · Tiêu chí thành công

1. 100% chuyến đi trong bộ kiểm thử nhận được ít nhất 1 phương án theo ngày do AI tạo → OBJ-ATP-02.
2. Ít nhất 2/3 phương án hiển thị được đánh giá phù hợp, trung bình trên bộ kiểm thử → OBJ-ATP-01.
3. 95% lần tạo lịch trình xong dưới 60 giây trong 100 lần đo trên môi trường demo → OBJ-ATP-10.
4. 100% lần tạo lịch trình trên bộ kiểm thử có mọi phương án đúng nhịp đi (BRULE-ATP-51) và đúng thứ tự (BRULE-ATP-17) → OBJ-ATP-20.
5. Đã nộp xin production trên Google Play đến hết ngày cổng M3 (10/12/2026); công khai sau khi Google duyệt → TR-ATP-01.
6. Độ sẵn sàng phía máy chủ đạt 99,5% trong tháng đầu sau khi công khai → OBJ-ATP-30.
7. Toàn bộ tiêu chí nghiệm thu ở mục 16b của giai đoạn tương ứng đạt; cổng M1, M2, M3 theo SOW mục 5.

**Bộ kiểm thử** (chủ dự án xác nhận 22/10/2026): 20 chuyến đi mẫu, rải trên 6 điểm đến và các mức ngân sách khác nhau; 3 người chấm (chủ dự án và 2 người đánh giá). Một phương án là "phù hợp" khi đúng số ngày lịch, không vi phạm giờ mở cửa đã biết và khớp ít nhất 1 sở thích của chuyến đi. Mỗi phương án lấy kết quả theo đa số người chấm. Quy tắc bổ sung (chủ dự án xác nhận 23/10/2026, PRD-GD1 OQ-13 và AC-F38.6): chuyến có 1–2 phương án tính tỷ lệ trên số phương án hiển thị; chuyến không có sở thích thì vế "khớp ít nhất 1 sở thích" thay bằng "dùng địa điểm phổ biến theo BRULE-ATP-29", tối đa 4 chuyến không sở thích trong bộ 20; OBJ-ATP-02 và OBJ-ATP-20 chỉ đạt khi cả 3 lần chạy bộ kiểm thử đều đạt.

## 16b · Tiêu chí nghiệm thu

| Mã | Given / When / Then | Ánh xạ |
|---|---|---|
| AC-ATP-01 | **Given** người dùng đã lưu sở thích "ẩm thực" trong hồ sơ du lịch · **When** tạo chuyến đi mới mà không nhập sở thích · **Then** đề xuất được tạo dựa trên sở thích "ẩm thực". | BR-ATP-01, FR-ATP-05, SR-ATP-01 |
| AC-ATP-02 | **Given** người dùng chưa khai báo sở thích · **When** yêu cầu đề xuất · **Then** hệ thống không gán sở thích nào cho người dùng và dùng địa điểm phổ biến. | BR-ATP-01, FR-ATP-05, BRULE-ATP-06, BRULE-ATP-29 |
| AC-ATP-03 | **Given** người dùng có 2 chuyến đi đã lưu · **When** xác nhận xoá tài khoản trong ứng dụng · **Then** không đăng nhập lại được bằng tài khoản đó và không còn thấy 2 chuyến đi. | BR-ATP-01, FR-ATP-09, BRULE-ATP-42 |
| AC-ATP-04 | **Given** người dùng chưa xác nhận đủ 18 tuổi và đồng ý điều khoản · **When** đăng ký tài khoản · **Then** không tạo tài khoản; khi đã đồng ý thì tài khoản được tạo kèm thời điểm và phiên bản điều khoản đã đồng ý. | BR-ATP-01, FR-ATP-111 |
| AC-ATP-05 | **Given** người dùng nhập mật khẩu 7 ký tự · **When** đăng ký hoặc đặt lại mật khẩu · **Then** mật khẩu bị từ chối; mật khẩu 8 ký tự trở lên được chấp nhận. | BR-ATP-01, NFR-ATP-06 |
| AC-ATP-06 | **Given** người dùng đã nhập sai mật khẩu 5 lần liên tiếp · **When** đăng nhập lần thứ 6 trong vòng 15 phút · **Then** không mở phiên và báo tài khoản tạm khoá; sau 15 phút đăng nhập lại được bằng mật khẩu đúng. | BR-ATP-01, NFR-ATP-07 |
| AC-ATP-10 | **Given** người dùng nhập Đà Nẵng và Hội An, ngày đi 01/12, ngày về 03/12, ngân sách hợp lệ · **When** lưu · **Then** chuyến đi được tạo với 2 điểm đến và 3 ngày lịch. | BR-ATP-10, FR-ATP-10, BRULE-ATP-03, BRULE-ATP-08 |
| AC-ATP-11 | **Given** người dùng bỏ trống ngày về · **When** lưu · **Then** hệ thống báo lỗi tại trường ngày về và không tạo chuyến đi. | BR-ATP-10, FR-ATP-10 |
| AC-ATP-12 | **Given** chuyến đi không có số người · **When** hệ thống tạo lịch trình · **Then** vẫn có phương án, chi phí phụ thuộc số người được tạm tính cho 1 người, và người dùng được nhắc nhập số người. | BR-ATP-10, FR-ATP-13, BRULE-ATP-05, BRULE-ATP-37 |
| AC-ATP-13 | **Given** người dùng nhập ngày đi 01/12 và ngày về 15/12 (15 ngày lịch) · **When** lưu · **Then** hệ thống báo lỗi vượt 14 ngày và không tạo chuyến đi. | BR-ATP-10, FR-ATP-10, BRULE-ATP-24 |
| AC-ATP-14 | **Given** người dùng nhập ngày về trước ngày đi · **When** lưu · **Then** hệ thống báo lỗi tại trường ngày về và không tạo chuyến đi. | BR-ATP-10, FR-ATP-10, BRULE-ATP-25 |
| AC-ATP-20 | **Given** một chuyến đi hợp lệ · **When** hệ thống tạo lịch trình · **Then** trả tối đa 3 phương án; có ít hơn 3 phương án thì chỉ trả số đó; phương án vượt ngân sách nêu rõ số tiền vượt. | BR-ATP-20, FR-ATP-20, BRULE-ATP-10, BRULE-ATP-11 |
| AC-ATP-21 | **Given** ngân sách 10 triệu VND, phương án Khám phá nhiều ước tính 10,5 triệu, phương án Thong thả ước tính 7 triệu · **When** người dùng xem phương án · **Then** Khám phá nhiều đứng trước và ghi vượt 0,5 triệu; Thong thả đứng sau và ghi trong ngân sách. ⟨Δ 27/12 CR-015⟩ | BR-ATP-20, BRULE-ATP-11, BRULE-ATP-17, OBJ-ATP-20 |
| AC-ATP-22 | **Given** chuyến 3 ngày đủ giờ, đủ địa điểm · **When** hệ thống trả 3 phương án · **Then** không ngày nào có quá 4, 3, 2 điểm tham quan theo thứ tự Khám phá nhiều, Vừa phải, Thong thả. ⟨Δ 27/12 CR-015⟩ | BR-ATP-20, BRULE-ATP-17, BRULE-ATP-51, OBJ-ATP-20 |
| AC-ATP-23 | **Given** một điểm tham quan mở cửa 8:00–17:00 và một điểm không có dữ liệu thời lượng tham quan · **When** hệ thống tạo lịch trình · **Then** điểm thứ nhất chỉ được xếp trong 8:00–17:00; điểm thứ hai có cảnh báo và nằm trong "gợi ý chưa xếp giờ". | BR-ATP-20, FR-ATP-23, FR-ATP-28, FR-ATP-55, BRULE-ATP-13, BRULE-ATP-19, BRULE-ATP-39 |
| AC-ATP-24 | **Given** phương án có vé tham quan chưa có giá · **When** hệ thống ước tính chi phí · **Then** tổng chỉ gồm các khoản có giá, có dòng "chưa gồm: vé tham quan" và nhãn "ước tính chưa đủ". | BR-ATP-20, FR-ATP-25, BRULE-ATP-37 |
| AC-ATP-25 | **Given** bộ 20 chuyến đi mẫu rải trên 6 điểm đến · **When** hệ thống tạo lịch trình cho từng chuyến · **Then** mỗi chuyến nhận được ít nhất 1 phương án theo ngày do AI tạo, có hoạt động theo ngày và giờ. | OBJ-ATP-02, BR-ATP-20, FR-ATP-20, TR-ATP-02 |
| AC-ATP-26 | **Given** người dùng đang xem một phương án do AI tạo · **When** bấm "Báo phương án không phù hợp" · **Then** báo cáo được lưu kèm chuyến đi và phương án; lịch trình và phương án không bị thay đổi. | BR-ATP-20, FR-ATP-29, BRULE-ATP-01 |
| AC-ATP-27 | **Given** người dùng đã báo một phương án · **When** báo lại cùng phương án đó · **Then** không tạo báo cáo thứ hai. | BR-ATP-20, FR-ATP-29 |
| AC-ATP-30 | **Given** người dùng đã đổi giờ một hoạt động · **When** đóng và mở lại chuyến đi · **Then** giờ mới vẫn còn. | BR-ATP-30, FR-ATP-30, FR-ATP-34 |
| AC-ATP-31 | **Given** người dùng chọn phương án 2 trong 3 phương án · **When** mở lại chuyến đi · **Then** chỉ phương án 2 là lịch trình của chuyến đi; phương án 1 và 3 không được lưu. | BR-ATP-30, FR-ATP-34, BRULE-ATP-18 |
| AC-ATP-32 | **Given** người dùng đổi giờ một hoạt động sang khung giờ đang có hoạt động khác · **When** lưu · **Then** hệ thống cảnh báo chồng giờ nhưng vẫn lưu thay đổi. | BR-ATP-30, FR-ATP-30, BRULE-ATP-35 |
| AC-ATP-40 | **Given** lịch trình có 4 địa điểm có toạ độ và 1 địa điểm thiếu toạ độ · **When** người dùng mở bản đồ · **Then** 4 địa điểm hiện theo đúng thứ tự lịch trình, địa điểm còn lại được liệt kê là không định vị được. | BR-ATP-40, FR-ATP-40, FR-ATP-41 |
| AC-ATP-33 | **Given** một lịch trình đã lưu (GĐ2) · **When** người dùng gửi chatbot một yêu cầu hệ thống không thực hiện được · **Then** lịch trình giữ nguyên và người dùng được báo lý do. | SR-ATP-30, FR-ATP-31 |
| AC-ATP-41 | **Given** lịch trình đã tải trước (GĐ2) · **When** bật chế độ máy bay và mở chuyến đi · **Then** đọc được các hoạt động đã tải; phần chưa tải không hiện như thể dùng được. | SR-ATP-43, FR-ATP-43 |
| AC-ATP-42 | **Given** người dùng sửa giờ một hoạt động khi mất mạng (GĐ2) · **When** có mạng lại · **Then** thay đổi được đồng bộ, hoặc trạng thái xung đột được báo rõ; thay đổi không bị xoá. | FR-ATP-44, NFR-ATP-04 |
| AC-ATP-50 | **Given** hoạt động kế tiếp bắt đầu 10:00 và giờ đến dự kiến là 10:20 (GĐ3) · **When** hệ thống kiểm tra vị trí · **Then** người dùng nhận cảnh báo nêu hoạt động bị ảnh hưởng; lịch trình không tự đổi. | BR-ATP-50, FR-ATP-52, BRULE-ATP-21 |
| AC-ATP-51 | **Given** hoạt động ngoài trời 14:00–16:00 có xác suất mưa 70% (GĐ3) · **When** hệ thống lấy dự báo · **Then** người dùng nhận đề xuất thay thế kèm lý do; lịch trình chỉ đổi khi người dùng chọn áp dụng. | BR-ATP-50, FR-ATP-54, BRULE-ATP-22 |
| AC-ATP-60 | **Given** người dùng đã đánh giá một địa điểm 4 sao (GĐ3) · **When** gửi thêm một đánh giá cho cùng địa điểm · **Then** hệ thống không tạo đánh giá thứ hai; người dùng sửa được đánh giá cũ. | BR-ATP-60, FR-ATP-62, BRULE-ATP-60 |
| AC-ATP-61 | **Given** một bài đăng bị báo cáo (GĐ3) · **When** quản trị viên gỡ bài · **Then** bài đăng không còn hiện với người dùng khác. | BR-ATP-60, FR-ATP-64, BRULE-ATP-62 |
| AC-ATP-80 | **Given** hai thành viên cùng sửa giờ một hoạt động trong lịch trình nhóm (GĐ3) · **When** cả hai lưu · **Then** hệ thống báo xung đột và cho chọn phiên bản; không phiên bản nào bị ghi đè âm thầm. | BR-ATP-80, FR-ATP-81, BRULE-ATP-80 |
| AC-ATP-81 | **Given** khoản chi nhóm 100.000 VND chia đều cho 3 người, A là người trả (GĐ3) · **When** hệ thống chia · **Then** A 33.334 VND, hai người còn lại mỗi người 33.333 VND; tổng bằng 100.000 VND. | BR-ATP-80, FR-ATP-83, BRULE-ATP-82 |
| AC-ATP-90 | **Given** ngân sách 10 triệu VND, đã chi 7,9 triệu (GĐ2) · **When** người dùng ghi thêm khoản chi 200.000 VND · **Then** người dùng nhận cảnh báo đã chi 8,1 triệu, còn 1,9 triệu. | BR-ATP-90, FR-ATP-92, BRULE-ATP-30 |
| AC-ATP-100 | **Given** thông báo được bật và hoạt động bắt đầu 09:00 giờ địa phương (GĐ2) · **When** tới 08:30 · **Then** người dùng nhận đúng một lời nhắc. | BR-ATP-100, FR-ATP-100, BRULE-ATP-31 |

## 17 · Vênh nguồn và câu hỏi treo

Quy tắc ưu tiên đã chốt (22/10/2026): feature-list.md thắng requirements.md và research.md. Các điểm vênh dưới đây đã áp dụng quy tắc này; requirements.md sẽ được đồng bộ sau khi BRD được duyệt (AUD-04).

| Điểm vênh | Nguồn A nói | Nguồn B nói | Ưu tiên theo quy tắc | Ai quyết | Hạn |
|---|---|---|---|---|---|
| Số phương án | Phỏng vấn 15/10/2026, requirements.md FR-09: tối đa 5 | feature-list.md FL-07: tối đa 3 | Áp dụng 3 | Chủ dự án — đã quyết | Đã đóng |
| Ngân sách | Phỏng vấn 15/10/2026: tổng ước tính không vượt ngân sách | feature-list.md FL-13: được vượt, nêu phần vượt | Áp dụng FL-13 và BRULE-ATP-11 (thứ tự phương án: BRULE-ATP-17, CR-015) | Chủ dự án — đã quyết | Đã đóng |
| Chatbot | requirements.md FR-16: High, Core | feature-list.md FL-21: ngoài phiên bản đầu | Giai đoạn 2 (S1-Q1) | Chủ dự án — đã quyết | Đã đóng |
| Offline, GPS, thời tiết, chi tiêu, nhắc lịch | requirements.md: Optional | feature-list.md FL-22 đến 24, 28, 29: ngoài phiên bản đầu | Offline, chi tiêu, nhắc lịch: Giai đoạn 2; GPS, thời tiết: Giai đoạn 3 (S1-Q1) | Chủ dự án — đã quyết | Đã đóng |
| Đăng nhập Google | requirements.md FR-03: Optional | feature-list.md FL-01: trong phạm vi dự kiến | Should, trong phạm vi | Chủ dự án — đã quyết | Đã đóng |
| Số người | requirements.md FR-06: bắt buộc | feature-list.md FL-05: được bỏ trống | Tuỳ chọn | Chủ dự án — đã quyết | Đã đóng |
| Giờ mở cửa và thời lượng | requirements.md FR-29: Optional | feature-list.md FL-14: thuộc lập lịch | Must | Chủ dự án — đã quyết | Đã đóng |
| Vũng Tàu | Hành chính: thuộc TP.HCM từ 01/7/2025 theo Nghị quyết 202/2025/QH15 [N4] | Chủ dự án: điểm đến riêng | Điểm đến theo địa danh du lịch (BRULE-ATP-08) | Chủ dự án — đã quyết | Đã đóng |
| Tên sản phẩm | Tài liệu: "AI Travel Planner" | Thư mục kho mã: `ai-first-planner` | Dùng "AI Travel Planner" | Chủ dự án — đã quyết | Đã đóng |

> **Thông tin cần bổ sung**
>
> - **Q-07** Chu kỳ lấy vị trí nền, thời gian chờ sau chuyến đi trước khi dừng (FR-ATP-50, GĐ3). Hạn: trước khi viết PRD Giai đoạn 3.
> - **Q-08** Tiêu chí nội dung vi phạm và thời hạn quản trị viên xử lý báo cáo (FR-ATP-64, GĐ3). Hạn: trước khi viết PRD Giai đoạn 3.
> - **Q-09** Ai giải quyết xung đột khi sửa nhóm; có lưu lịch sử phiên bản không (FR-ATP-81, GĐ3). Hạn: trước khi viết PRD Giai đoạn 3.
> - **Q-19** Đối chiếu nghị định hướng dẫn hiện hành của Luật 91/2025/QH15 (Luật đã đối chiếu [N3]). Hạn: trước khi nộp xin production.
> - **Q-28** Đặt KPI kinh doanh (lượt cài, giữ chân, tỷ lệ tạo chuyến đi đầu tiên) sau 1 tháng vận hành.
> - **Q-30** Ngưỡng tương đồng và quy tắc xếp hạng lịch trình cộng đồng (FR-ATP-70, GĐ3). Hạn: trước khi viết PRD Giai đoạn 3.

**Đã đóng ngày 22/10/2026 và 23/10/2026**

Quyết định chi tiết hơn ở tầng PRD (OQ-05 đến OQ-26) ghi tại `afp-ecosystem/OPEN-QUESTIONS-TRACKER.md`; quyết định có tác động BRD đã đưa vào BRULE-ATP-09, 36, 42 đến 49.

| Mã | Quyết định |
|---|---|
| AUD-01 | Địa điểm thiếu thời lượng vào "gợi ý chưa xếp giờ" (BRULE-ATP-39) |
| AUD-02 | Phương án thay thế tính trong tối đa 3; chọn theo BRULE-ATP-34 |
| AUD-03 | Chỉ tiêu đổi thành 2/3 phương án hiển thị (OBJ-ATP-01, NFR-ATP-20) |
| AUD-04 | Đồng bộ requirements.md sau khi BRD được duyệt |
| AUD-05 | Giờ mở cửa lấy từ nguồn dữ liệu địa điểm, độc lập GPS và thời tiết; nhà cung cấp chọn ở PRD |
| AUD-06 | Giai đoạn 1: đề xuất và sửa thứ tự điểm đến (FR-ATP-45); tối ưu mọi điểm dừng ở Giai đoạn 2 (FR-ATP-42, FL-37) |
| AUD-07 | Cách tính khi thiếu giá và thiếu số người (BRULE-ATP-37, 38) |
| AUD-08 | Đã tách: dự toán (FR-ATP-25) ở Giai đoạn 1, chi tiêu thực tế (FR-ATP-90 đến 92) ở Giai đoạn 2 |
| AUD-09 | Trong ứng dụng xoá ngay dữ liệu đang dùng, qua web tối đa 7 ngày sau xác minh; sao lưu và nhật ký theo chu kỳ (BRULE-ATP-42, 49, Q-25) |
| AUD-10 | Liên kết tĩnh, không theo dõi, không affiliate, mức Could (FR-ATP-27) |
| AUD-11 | Bản đầu không đặt KPI kinh doanh; đặt sau 1 tháng vận hành (Q-28) |
| AUD-12 | Nhà cung cấp email chọn ở PRD; xác minh email theo BRULE-ATP-41 |
| Q-01 | BRULE-ATP-24, 25, 26 |
| Q-02 | BRULE-ATP-28 |
| Q-03 | Chọn nhà cung cấp ở PRD |
| Q-04 | FL-13 cho phép vượt ngân sách; thứ tự phương án theo BRULE-ATP-17 (nhịp đi, CR-015) |
| Q-05 | Bộ kiểm thử mục 16 |
| Q-06 | 100 lần đo trên môi trường demo, loại lần dịch vụ ngoài báo lỗi (NFR-ATP-10, 11) |
| Q-10 | Dự phòng 10% (BRULE-ATP-38); không có thời lượng mặc định do hệ thống tự gán; mức theo loại địa điểm theo CR-012 (BRULE-ATP-19) |
| Q-11 | Dự án sản phẩm; tài liệu không đưa chi phí |
| Q-12 | Ngày bắt đầu dự án là 23/10/2026 (S3) |
| Q-13 | Chi phí ngoài phạm vi tài liệu; mốc tính từ ngày bắt đầu dự án (Q-12) |
| Q-14 | Người ký duy nhất là chủ dự án Sang |
| Q-15 | Không khảo sát; chấp nhận rủi ro RISK-ATP-04 |
| Q-16 | Google Play production qua closed testing (TR-ATP-01, 06); 28/10/2026: phát hành chuyển sang GĐ3, TR-ATP-06 Withdrawn, closed testing là điều kiện ngoài của Google |
| Q-17 | 6 điểm đến (TR-ATP-02) |
| Q-18 | Duyệt NFR-ATP-01, 03, 05 mức Must |
| Q-20 | BRULE-ATP-29 |
| Q-21 | BRULE-ATP-32, 33 |
| Q-22 | BRULE-ATP-35 |
| Q-23 | BRULE-ATP-27 |
| Q-24 | BRULE-ATP-36 |
| Q-26 | Đã đối chiếu chính sách Google Play [N1, N2]; xem lại trước khi nộp xin production |
| Q-27 | SOW v0.3 đã tạo; cột SOW ở mục 19a |
| Q-25 | Bản sao lưu và nhật ký xoá trong tối đa 30 ngày (BRULE-ATP-42) — chủ dự án chốt 23/10/2026 tại checkpoint PRD-GD1 |
| Q-29 | GĐ1 3 tuần; GĐ2, GĐ3 mỗi giai đoạn 1 tuần (S3) |

## 18 · Thuật ngữ

| Thuật ngữ | Giải thích |
|---|---|
| Chuyến đi | Một kế hoạch du lịch do người dùng tạo: một hoặc nhiều điểm đến tại Việt Nam, ngày đi, ngày về, tổng ngân sách. |
| Điểm đến | Một địa danh du lịch tại Việt Nam, không theo đơn vị hành chính (ví dụ Vũng Tàu là điểm đến riêng, tách khỏi TP.HCM). |
| Lịch trình | Kế hoạch theo ngày của một chuyến đi, gồm các hoạt động. Là phương án người dùng đã chọn. |
| Phương án | Một lịch trình do hệ thống đề xuất; tối đa 3 phương án cho mỗi chuyến đi. |
| Phương án hợp lệ | Phương án đúng số ngày lịch, không chồng giờ, không có hoạt động ngoài giờ mở cửa đã biết, và mỗi ngày có ít nhất 1 hoạt động có giờ (trừ ngày di chuyển liên tỉnh, ngày đầu khi tạo sau 20:00 và ngày có khung giờ còn lại dưới 2 giờ do giờ đi hoặc giờ về — chủ dự án xác nhận 23/10/2026 và 26/10/2026). Khi bật chế độ lịch trải cả ngày, các ngày được miễn theo BRULE-ATP-45 ⟨Δ 29/12 CR-016⟩. |
| Phương án thay thế | Phương án gần nhất được trả khi không có phương án hợp lệ, kèm danh sách vi phạm. |
| Hoạt động | Một mục trong lịch trình, có ngày, giờ và địa điểm. |
| Hoạt động cố định | Hoạt động người dùng đánh dấu để hệ thống không di chuyển hoặc xoá. |
| Lịch có giờ | Phần lịch trình có giờ bắt đầu và kết thúc. |
| Gợi ý chưa xếp giờ | Danh sách địa điểm thiếu thời lượng tham quan; người dùng tự đưa vào lịch có giờ. |
| Hồ sơ du lịch | Tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích; mọi trường đều tuỳ chọn. |
| Chi phí ước tính | Chi phí do hệ thống tính từ dữ liệu có sẵn, không phải giá đặt dịch vụ. |
| Ước tính chưa đủ | Nhãn cho phương án có khoản chi phí chưa có giá. |
| Ngày lịch | Cách tính số ngày chuyến đi, gồm cả ngày đi và ngày về. |
| Liên kết nhà cung cấp | Đường dẫn mở trang của nhà cung cấp dịch vụ bên ngoài; ứng dụng không đặt chỗ hay thu tiền. |
| Closed testing | Bản phát hành trên Google Play chỉ người được mời cài được. Với tài khoản cá nhân mới, Google bắt chạy 12 người × 14 ngày trước khi xin production; đây là điều kiện ngoài, không phải hạng mục của dự án. |
| Production | Bản phát hành công khai trên Google Play. |
| Khai báo an toàn dữ liệu | Phần khai báo trên Google Play về dữ liệu ứng dụng thu thập và cách xử lý. |
| Phân vị 95% (p95) | 95% số lần đo nằm dưới ngưỡng này. |
| Giai đoạn (GĐ) | Một đợt triển khai kết thúc bằng một cổng nghiệm thu: GĐ1 (bản đầu), GĐ2, GĐ3. |
| Cổng nghiệm thu M1, M2, M3 | Mốc đánh giá đạt hay không đạt ở cuối GĐ1, GĐ2, GĐ3; giai đoạn sau chỉ bắt đầu khi đạt cổng. |
| UAT | Kiểm thử nghiệm thu do chủ dự án thực hiện trên tính năng đã hoàn thành. |
| Chatbot AI | Cách sửa lịch trình bằng câu nói thông thường (GĐ2). |
| Offline | Dùng ứng dụng khi không có Internet (GĐ2). |
| Trưởng nhóm | Người tạo chuyến đi nhóm, đóng lượt bình chọn và quyết định khi hoà phiếu (GĐ3). |
| Withdrawn | Yêu cầu đã bỏ khỏi phạm vi; giữ mã và lý do để truy vết. |
| MoSCoW | Mức ưu tiên: Must (phải có), Should (nên có), Could (có thể có), Won't (không làm lần này). |
| Feature list | Danh sách tính năng `feature-list.md`, nguồn phạm vi của BRD này. |

## 19 · Truy vết 2 chiều

**a) Yêu cầu → nguồn và đích**

Chỉ liệt kê yêu cầu còn hiệu lực; nguồn của yêu cầu Withdrawn nằm ở cột Nguồn, mục 8. Cột SOW theo [SOW v0.6](./SOW-ai-travel-planner.md) mục 4 và phụ lục truy vết. Cột PRD ghi feature chi tiết trong [PRD-GD1 v2.1](../afp-ecosystem/prd/PRD-GD1.md) cho yêu cầu GĐ1; GĐ2, GĐ3 và Design Spec chưa có nên để "—".

| Mã | GĐ | SOW | Buổi / ngày | feature-list.md | requirements.md | PRD | DS |
|---|---|---|---|---|---|---|---|
| BR-ATP-01 | GĐ1 | SOW-01, SOW-02 | — | FL-01, FL-02 | — | F-GD1-07, 12 | — |
| SR-ATP-01 | GĐ1 | SOW-02 | — | FL-02 | FR-04, FR-05 | F-GD1-07 | — |
| FR-ATP-01 | GĐ1 | SOW-01 | — | FL-01 | FR-01 | F-GD1-01 | — |
| FR-ATP-02 | GĐ1 | SOW-01 | — | FL-01 | FR-02 | F-GD1-03 | — |
| FR-ATP-03 | GĐ1 | SOW-01 | — | FL-01 | FR-03 | F-GD1-04 | — |
| FR-ATP-04 | GĐ1 | SOW-02 | 22/10/2026 | FL-02 | FR-04 | F-GD1-07 | — |
| FR-ATP-05 | GĐ1 | SOW-02 | — | FL-02 | FR-05 | F-GD1-07 | — |
| FR-ATP-06 | GĐ1 | SOW-01 | — | FL-01 | FR-02 | F-GD1-06 | — |
| FR-ATP-07 | GĐ1 | SOW-01 | 22/10/2026 | FL-01 | — | F-GD1-02 | — |
| FR-ATP-08 | GĐ1 | SOW-01 | 22/10/2026 | FL-01 | — | F-GD1-05 | — |
| FR-ATP-09 | GĐ1 | SOW-03 | 22/10/2026 | FL-03 | — | F-GD1-08 | — |
| BR-ATP-10 | GĐ1 | SOW-10, SOW-11 | — | FL-04, FL-05 | — | F-GD1-10, 11, 12, 13 | — |
| FR-ATP-10 | GĐ1 | SOW-10 | 22/10/2026 | FL-04 | FR-06 | F-GD1-10 | — |
| FR-ATP-11 | GĐ1 | SOW-11 | — | FL-05 | FR-07 | F-GD1-11 | — |
| FR-ATP-12 | GĐ1 | SOW-12 | — | FL-06 | FR-08 | F-GD1-12 | — |
| FR-ATP-13 | GĐ1 | SOW-11 | 22/10/2026 | FL-05 | — | F-GD1-13 | — |
| BR-ATP-20 | GĐ1 | SOW-20, SOW-26 | — | FL-07, FL-13 | — | F-GD1-14, 15, 24 | — |
| SR-ATP-20 | GĐ1 | SOW-20 | — | FL-07 | — | F-GD1-16 | — |
| FR-ATP-20 | GĐ1 | SOW-20 | — | FL-07 | FR-09 | F-GD1-14 | — |
| FR-ATP-21 | GĐ1 | SOW-22 | 22/10/2026 | FL-09 | FR-10 | F-GD1-20 | — |
| FR-ATP-22 | GĐ1 | SOW-23 | 22/10/2026 | FL-10 | FR-11 | F-GD1-22 | — |
| FR-ATP-23 | GĐ1 | SOW-24 | 22/10/2026 | FL-11 | FR-12 | F-GD1-21 | — |
| FR-ATP-24 | GĐ1 | SOW-25 | 22/10/2026 | FL-12 | FR-13 | F-GD1-23 | — |
| FR-ATP-25 | GĐ1 | SOW-26 | 22/10/2026 | FL-13 | FR-14 | F-GD1-24 | — |
| FR-ATP-26 | GĐ1 | SOW-21 | 22/10/2026 | FL-08 | — | F-GD1-17 | — |
| FR-ATP-27 | GĐ1 | SOW-28 | 22/10/2026 | FL-30 | — | F-GD1-25 | — |
| FR-ATP-28 | GĐ1 | SOW-27 | 22/10/2026 | FL-14 | FR-29 | F-GD1-19 | — |
| FR-ATP-29 | GĐ1 | SOW-20 | 26/10/2026 | FL-07 | — | F-GD1-40 | — |
| BR-ATP-30 | GĐ1 | SOW-30, SOW-31 | — | FL-15, FL-16 | §5 | F-GD1-26, 28 | — |
| SR-ATP-30 | GĐ2 | SOW-34 | 23/10/2026 | FL-21 | FR-16 | — | — |
| FR-ATP-30 | GĐ1 | SOW-31 | 22/10/2026 | FL-16 | FR-15 | F-GD1-28 | — |
| FR-ATP-31 | GĐ2 | SOW-34 | 23/10/2026 | FL-21 | FR-16 | — | — |
| FR-ATP-32 | GĐ2 | SOW-33 | 23/10/2026 | FL-19 | FR-17 | — | — |
| FR-ATP-33 | GĐ1 | SOW-32 | 22/10/2026 | FL-20 | FR-18 | F-GD1-30 | — |
| FR-ATP-34 | GĐ1 | SOW-30 | 22/10/2026 | FL-15 | — | F-GD1-26, 27 | — |
| FR-ATP-35 | GĐ1 | SOW-32, SOW-31 | 15/10/2026, 22/10/2026 | FL-20 | — | F-GD1-29 | — |
| BR-ATP-40 | GĐ1 | SOW-40 | — | FL-17 | — | F-GD1-31 | — |
| SR-ATP-43 | GĐ2 | SOW-42 | 23/10/2026 | FL-22 | FR-22 | — | — |
| FR-ATP-40 | GĐ1 | SOW-40 | — | FL-17 | FR-19 | F-GD1-31 | — |
| FR-ATP-41 | GĐ1 | SOW-40 | — | FL-17 | FR-20 | F-GD1-32 | — |
| FR-ATP-42 | GĐ2 | SOW-43 | 23/10/2026 | FL-37 | FR-21 | — | — |
| FR-ATP-43 | GĐ2 | SOW-42 | 23/10/2026 | FL-22 | FR-22 | — | — |
| FR-ATP-44 | GĐ2 | SOW-42 | 23/10/2026 | FL-22 | FR-23 | — | — |
| FR-ATP-45 | GĐ1 | SOW-41 | 22/10/2026 | FL-18 | — | F-GD1-33 | — |
| BR-ATP-50 | GĐ3 | SOW-70, SOW-71 | 23/10/2026 | FL-23, FL-24 | §2 Module 6 | — | — |
| SR-ATP-50 | GĐ3 | SOW-70 | 23/10/2026 | FL-23 | FR-26 | — | — |
| FR-ATP-50 | GĐ3 | SOW-70 | 23/10/2026 | FL-23 | FR-24 | — | — |
| FR-ATP-51 | GĐ3 | SOW-70 | 23/10/2026 | FL-23 | FR-25 | — | — |
| FR-ATP-52 | GĐ3 | SOW-70 | 23/10/2026 | FL-23 | FR-26 | — | — |
| FR-ATP-53 | GĐ3 | SOW-71 | 23/10/2026 | FL-24 | FR-27 | — | — |
| FR-ATP-54 | GĐ3 | SOW-71 | 23/10/2026 | FL-24 | FR-28 | — | — |
| FR-ATP-55 | GĐ1 | SOW-27 | 22/10/2026 | FL-14 | FR-29 | F-GD1-18 | — |
| BR-ATP-60 | GĐ3 | SOW-72 | 23/10/2026 | FL-25 | §2 Module 7 | — | — |
| FR-ATP-60 | GĐ3 | SOW-72 | 23/10/2026 | FL-25 | FR-30 | — | — |
| FR-ATP-61 | GĐ3 | SOW-72 | 23/10/2026 | FL-25 | FR-31 | — | — |
| FR-ATP-62 | GĐ3 | SOW-72 | 23/10/2026 | FL-25 | FR-32 | — | — |
| FR-ATP-63 | GĐ3 | SOW-72 | 23/10/2026 | FL-25 | FR-33 | — | — |
| FR-ATP-64 | GĐ3 | SOW-72 | 23/10/2026 | FL-25 | FR-30 | — | — |
| BR-ATP-70 | GĐ3 | SOW-73 | 23/10/2026 | FL-26 | §2 Module 8 | — | — |
| FR-ATP-70 | GĐ3 | SOW-73 | 23/10/2026 | FL-26 | FR-34 | — | — |
| FR-ATP-71 | GĐ3 | SOW-73 | 23/10/2026 | FL-26 | FR-35 | — | — |
| BR-ATP-80 | GĐ3 | SOW-74 | 23/10/2026 | FL-27 | §2 Module 9 | — | — |
| FR-ATP-80 | GĐ3 | SOW-74 | 23/10/2026 | FL-27 | FR-36 | — | — |
| FR-ATP-81 | GĐ3 | SOW-74 | 23/10/2026 | FL-27 | FR-37 | — | — |
| FR-ATP-82 | GĐ3 | SOW-74 | 23/10/2026 | FL-27 | FR-38 | — | — |
| FR-ATP-83 | GĐ3 | SOW-74 | 23/10/2026 | FL-27 | FR-43 | — | — |
| BR-ATP-90 | GĐ2 | SOW-75 | 23/10/2026 | FL-28 | §2 Module 10 | — | — |
| FR-ATP-90 | GĐ2 | SOW-75 | 23/10/2026 | FL-28 | FR-39 | — | — |
| FR-ATP-91 | GĐ2 | SOW-75 | 23/10/2026 | FL-28 | FR-40 | — | — |
| FR-ATP-92 | GĐ2 | SOW-75 | 23/10/2026 | FL-28 | FR-41 | — | — |
| BR-ATP-100 | GĐ2 | SOW-76 | 23/10/2026 | FL-29 | §2 Module 11 | — | — |
| FR-ATP-100 | GĐ2 | SOW-76 | 23/10/2026 | FL-29 | FR-42 | — | — |
| FR-ATP-110 | GĐ1 | SOW-03 | 22/10/2026 | — | — | F-GD1-09 | — |
| FR-ATP-111 | GĐ1 | SOW-60 | 26/10/2026 | FL-31 | — | F-GD1-39 | — |
| NFR-ATP-01 | GĐ1 | SOW-60 | 22/10/2026 | FL-31 | NFR-01 | PRD-GD1 §4 | — |
| NFR-ATP-02 | GĐ3 | SOW-70 | 23/10/2026 | FL-23 | NFR-02 | — | — |
| NFR-ATP-03 | GĐ1 | SOW-60 | 22/10/2026 | FL-31 | NFR-03 | PRD-GD1 §8 | — |
| NFR-ATP-04 | GĐ2 | SOW-42 | 23/10/2026 | FL-22 | NFR-04 | — | — |
| NFR-ATP-05 | GĐ1 | SOW-60 | 22/10/2026 | FL-31 | NFR-05 | PRD-GD1 §4 | — |
| NFR-ATP-06 | GĐ1 | SOW-60 | 26/10/2026 | FL-31 | — | F-GD1-01 (AC-F01.5) | — |
| NFR-ATP-07 | GĐ1 | SOW-60 | 26/10/2026 | FL-31 | — | F-GD1-03 (AC-F03.4) | — |
| NFR-ATP-10 | GĐ1 | SOW-61 | 22/10/2026 | FL-32 | NFR-06 | PRD-GD1 §4 | — |
| NFR-ATP-11 | GĐ1 | SOW-61 | 22/10/2026 | FL-32 | NFR-07 | PRD-GD1 §4 | — |
| NFR-ATP-12 | GĐ1 | SOW-61 | 22/10/2026, 23/10/2026 | FL-32 | NFR-08 | PRD-GD1 §4 | — |
| NFR-ATP-20 | GĐ1 | SOW-62 | 22/10/2026 | FL-33 | NFR-09 | F-GD1-38 | — |
| TR-ATP-01 | GĐ3 | SOW-50 | 22/10/2026, 23/10/2026, 28/10/2026 | — | — | — | — |
| TR-ATP-02 | GĐ1 | SOW-51 | 22/10/2026 | — | — | F-GD1-34 | — |
| TR-ATP-03 | GĐ1 | SOW-52 | 22/10/2026 | — | — | F-GD1-35 | — |
| TR-ATP-04 | GĐ1 | SOW-60 | 22/10/2026 | — | — | F-GD1-36 | — |
| TR-ATP-05 | GĐ3 | SOW-50 | 22/10/2026 | — | — | — | — |

**b) Coverage — nguồn → yêu cầu (trống = sót)**

feature-list.md:

| Feature (feature-list.md) | Tính năng | Mã yêu cầu |
|---|---|---|
| FL-01 | Tài khoản và đăng nhập | BR-ATP-01, FR-ATP-01, FR-ATP-02, FR-ATP-03, FR-ATP-06, FR-ATP-07, FR-ATP-08, FR-ATP-111, BRULE-ATP-41 |
| FL-02 | Hồ sơ du lịch tuỳ chọn | BR-ATP-01, FR-ATP-04, FR-ATP-05, SR-ATP-01, BRULE-ATP-27 |
| FL-03 | Xoá tài khoản và dữ liệu | FR-ATP-09, FR-ATP-110, BRULE-ATP-42, BRULE-ATP-49 |
| FL-04 | Thông tin chuyến đi bắt buộc | BR-ATP-10, FR-ATP-10, BRULE-ATP-08, BRULE-ATP-24, BRULE-ATP-25, BRULE-ATP-26, BRULE-ATP-43, BRULE-ATP-44 |
| FL-05 | Tuỳ chọn và dữ liệu thiếu | BR-ATP-10, FR-ATP-11, FR-ATP-13, BRULE-ATP-05, BRULE-ATP-06, BRULE-ATP-07, BRULE-ATP-29 |
| FL-06 | Phân tích yêu cầu chuyến đi | FR-ATP-12 |
| FL-07 | Sinh và so sánh phương án | BR-ATP-20, FR-ATP-20, FR-ATP-29, SR-ATP-20, OBJ-ATP-02, BRULE-ATP-04, BRULE-ATP-10, BRULE-ATP-17, BRULE-ATP-18, BRULE-ATP-45, BRULE-ATP-51, BRULE-ATP-52, BRULE-ATP-53 |
| FL-08 | Phương án thay thế | FR-ATP-26, BRULE-ATP-34 |
| FL-09 | Phương tiện và chặng | FR-ATP-21, BRULE-ATP-32, BRULE-ATP-33 |
| FL-10 | Gợi ý lưu trú | FR-ATP-22, BRULE-ATP-28, BRULE-ATP-50 |
| FL-11 | Gợi ý điểm tham quan | FR-ATP-23, BRULE-ATP-19, BRULE-ATP-28, BRULE-ATP-50 |
| FL-12 | Gợi ý ăn uống | FR-ATP-24, BRULE-ATP-28, BRULE-ATP-50 |
| FL-13 | Ước tính chi phí | BR-ATP-20, FR-ATP-25, BRULE-ATP-11, BRULE-ATP-37, BRULE-ATP-38, BRULE-ATP-46, BRULE-ATP-47, BRULE-ATP-52 |
| FL-14 | Giờ mở cửa và thời lượng | FR-ATP-55, FR-ATP-28, BRULE-ATP-13, BRULE-ATP-19, BRULE-ATP-39 |
| FL-15 | Lưu, mở lại, chọn lịch trình | BR-ATP-30, FR-ATP-34, BRULE-ATP-09, BRULE-ATP-18, BRULE-ATP-36, BRULE-ATP-48 |
| FL-16 | Chỉnh sửa thủ công | BR-ATP-30, FR-ATP-30, FR-ATP-35, BRULE-ATP-12, BRULE-ATP-35 |
| FL-17 | Địa điểm và tuyến đường | BR-ATP-40, FR-ATP-40, FR-ATP-41 |
| FL-18 | Thứ tự điểm đến | FR-ATP-45 |
| FL-19 | Tối ưu theo yêu cầu | FR-ATP-32, BRULE-ATP-16 |
| FL-20 | Tạo lại lịch trình | FR-ATP-33, FR-ATP-35 |
| FL-21 | Chatbot chỉnh lịch | FR-ATP-31, SR-ATP-30 |
| FL-22 | Offline | SR-ATP-43, FR-ATP-43, FR-ATP-44, NFR-ATP-04 |
| FL-23 | GPS, gợi ý gần, cảnh báo trễ | BR-ATP-50, SR-ATP-50, FR-ATP-50, FR-ATP-51, FR-ATP-52, NFR-ATP-02, BRULE-ATP-20, BRULE-ATP-21, BRULE-ATP-23 |
| FL-24 | Thời tiết | BR-ATP-50, FR-ATP-53, FR-ATP-54, BRULE-ATP-22 |
| FL-25 | Mạng xã hội | BR-ATP-60, FR-ATP-60, FR-ATP-61, FR-ATP-62, FR-ATP-63, FR-ATP-64, BRULE-ATP-60, BRULE-ATP-61, BRULE-ATP-62 |
| FL-26 | Gợi ý từ lịch trình cộng đồng | BR-ATP-70, FR-ATP-70, FR-ATP-71, BRULE-ATP-70 |
| FL-27 | Chuyến đi nhóm | BR-ATP-80, FR-ATP-80, FR-ATP-81, FR-ATP-82, FR-ATP-83, BRULE-ATP-80, BRULE-ATP-81, BRULE-ATP-82, BRULE-ATP-83 |
| FL-28 | Chi tiêu thực tế | BR-ATP-90, FR-ATP-90, FR-ATP-91, FR-ATP-92, BRULE-ATP-30 |
| FL-29 | Nhắc lịch trình | BR-ATP-100, FR-ATP-100, BRULE-ATP-31 |
| FL-30 | Liên kết nhà cung cấp | FR-ATP-27 |
| FL-31 | Bảo mật và quyền riêng tư | FR-ATP-111, NFR-ATP-01, NFR-ATP-03, NFR-ATP-05, NFR-ATP-06, NFR-ATP-07, TR-ATP-04 |
| FL-32 | Hiệu năng và độ sẵn sàng | NFR-ATP-10, NFR-ATP-11, NFR-ATP-12, OBJ-ATP-30 |
| FL-33 | Đánh giá chất lượng phương án | NFR-ATP-20, OBJ-ATP-01, mục 16 |
| FL-37 | Tối ưu mọi điểm dừng | FR-ATP-42 |
| FL-34 | Phát hành Google Play | TR-ATP-01, TR-ATP-05 |
| FL-35 | Dữ liệu 6 điểm đến | TR-ATP-02, BRULE-ATP-08 |
| FL-36 | Hướng dẫn người dùng mới | TR-ATP-03 |

requirements.md:

| Mục nguồn (requirements.md) | Nội dung | Mã yêu cầu |
|---|---|---|
| FR-01 | Đăng ký tài khoản | FR-ATP-01 |
| FR-02 | Đăng nhập / đăng xuất | FR-ATP-02, FR-ATP-06 |
| FR-03 | Đăng nhập Google | FR-ATP-03 |
| FR-04 | Hồ sơ du lịch | FR-ATP-04, SR-ATP-01 |
| FR-05 | Lưu sở thích | FR-ATP-05, SR-ATP-01 |
| FR-06 | Tạo chuyến đi | FR-ATP-10 |
| FR-07 | Nhập yêu cầu du lịch | FR-ATP-11 |
| FR-08 | Phân tích yêu cầu | FR-ATP-12 |
| FR-09 | Tạo lịch trình | FR-ATP-20, SR-ATP-20 |
| FR-10 | Đề xuất phương tiện | FR-ATP-21 |
| FR-11 | Đề xuất lưu trú | FR-ATP-22 |
| FR-12 | Đề xuất điểm tham quan | FR-ATP-23 |
| FR-13 | Đề xuất ăn uống | FR-ATP-24 |
| FR-14 | Ước tính chi phí | FR-ATP-25 |
| FR-15 | Sửa thủ công | FR-ATP-30 |
| FR-16 | Sửa bằng chatbot | FR-ATP-31, SR-ATP-30 |
| FR-17 | Tối ưu theo yêu cầu | FR-ATP-32 |
| FR-18 | Tạo lại lịch trình | FR-ATP-33 |
| FR-19 | Địa điểm trên bản đồ | FR-ATP-40 |
| FR-20 | Tuyến đường | FR-ATP-41 |
| FR-21 | Tối ưu tuyến | FR-ATP-45 (GĐ1), FR-ATP-42 (GĐ2) |
| FR-22 | Xem offline | FR-ATP-43, SR-ATP-43 |
| FR-23 | Lưu cục bộ, đồng bộ | FR-ATP-44 |
| FR-24 | Vị trí hiện tại | FR-ATP-50 |
| FR-25 | Gợi ý gần đó | FR-ATP-51 |
| FR-26 | Cảnh báo trễ | FR-ATP-52, SR-ATP-50 |
| FR-27 | Dữ liệu thời tiết | FR-ATP-53 |
| FR-28 | Đề xuất theo thời tiết | FR-ATP-54 |
| FR-29 | Ngữ cảnh thời gian | FR-ATP-55, FR-ATP-28 |
| FR-30 | Chia sẻ trải nghiệm | FR-ATP-60, FR-ATP-64 |
| FR-31 | Lưu lịch trình cộng đồng | FR-ATP-61 |
| FR-32 | Đánh giá địa điểm | FR-ATP-62 |
| FR-33 | Tương tác nội dung | FR-ATP-63 |
| FR-34 | Truy xuất dữ liệu cộng đồng | FR-ATP-70 |
| FR-35 | Cá nhân hoá lịch trình tham khảo | FR-ATP-71 |
| FR-36 | Tạo chuyến đi nhóm | FR-ATP-80 |
| FR-37 | Sửa lịch trình cộng tác | FR-ATP-81 |
| FR-38 | Bình chọn địa điểm | FR-ATP-82 |
| FR-43 | Chia chi phí nhóm | FR-ATP-83 |
| FR-39 | Ghi nhận chi phí | FR-ATP-90 |
| FR-40 | Theo dõi ngân sách | FR-ATP-91 |
| FR-41 | Cảnh báo chi phí | FR-ATP-92 |
| FR-42 | Nhắc lịch trình | FR-ATP-100 |
| NFR-01 | Bảo vệ thông tin xác thực | NFR-ATP-01 |
| NFR-02 | Quyền riêng tư vị trí | NFR-ATP-02 |
| NFR-03 | Lưu trữ di động an toàn | NFR-ATP-03 |
| NFR-04 | Toàn vẹn offline | NFR-ATP-04 |
| NFR-05 | Minh bạch dữ liệu ngoài | NFR-ATP-05 |
| NFR-06 | API p95 < 2 giây | NFR-ATP-10 |
| NFR-07 | Tạo lịch trình p95 < 60 giây | NFR-ATP-11 |
| NFR-08 | Sẵn sàng 99,5% | NFR-ATP-12 |
| NFR-09 | Chất lượng top-5 | NFR-ATP-20 |
| §5 gợi ý không tự đổi lịch | gợi ý không tự đổi lịch | BRULE-ATP-01 |
| §5 offline | offline | FR-ATP-43, FR-ATP-44 |
| §5 vị trí nền chỉ trong chuyến đi | vị trí nền chỉ trong chuyến đi | BRULE-ATP-23 |
| §5 không tự huấn luyện mô hình | không tự huấn luyện mô hình | Ngoài phạm vi (mục 5) |
| §5 Social không có chat, video, livestream, marketplace | Social không có chat, video, livestream, marketplace | Ngoài phạm vi (mục 5) |

Quyết định phỏng vấn 15/10/2026 (research.md, bảng "Quyết định đã chốt"):

| Chủ đề | Mã |
|---|---|
| Nền tảng | Mục 14 |
| Vị trí nền | BRULE-ATP-23 (GĐ3) |
| Tiền tệ | BRULE-ATP-02 |
| Thời lượng chuyến đi | BRULE-ATP-03 |
| Giới hạn đầu vào | BRULE-ATP-24, BRULE-ATP-25, BRULE-ATP-26 |
| Số lịch trình gợi ý | BRULE-ATP-10 (thay bằng 3 theo FL-07), BRULE-ATP-28 |
| Ngân sách | BRULE-ATP-11 (thay theo FL-13), BRULE-ATP-37 |
| Địa điểm gần | BRULE-ATP-20 (GĐ3) |
| Yêu cầu "rẻ hơn" | BRULE-ATP-16 (GĐ2) |
| Cảnh báo mưa | BRULE-ATP-22 (GĐ3) |
| Cảnh báo trễ | BRULE-ATP-21 (GĐ3) |
| Hoạt động cố định | BRULE-ATP-12 |
| Giờ mở cửa | BRULE-ATP-13 |
| Múi giờ | BRULE-ATP-04 |
| Giá | BRULE-ATP-14 |
| Đánh giá địa điểm | BRULE-ATP-60 (GĐ3) |
| Bài đăng cộng đồng | BRULE-ATP-61, BRULE-ATP-62 (GĐ3) |
| Chỉnh sửa nhóm | BRULE-ATP-80 (GĐ3) |
| Bình chọn | BRULE-ATP-81 (GĐ3) |
| Chia chi phí nhóm | BRULE-ATP-82 (GĐ3) |
| Cảnh báo chi phí | BRULE-ATP-30 (GĐ2) |
| Nhắc lịch | BRULE-ATP-31 (GĐ2) |
| Tạo lại lịch trình | BRULE-ATP-15 |
| Mục tiêu dịch vụ | NFR-ATP-10, NFR-ATP-11, NFR-ATP-12 |
| Chất lượng gợi ý | NFR-ATP-20 (đổi thành 2/3) |

**c) Objectives → requirement (trống = mục tiêu không có yêu cầu)**

| OBJ | Mục tiêu | Requirement phục vụ |
|---|---|---|
| OBJ-ATP-02 | AI tạo được lịch trình | BR-ATP-20, FR-ATP-12, FR-ATP-20, FR-ATP-23, FR-ATP-55, TR-ATP-02 |
| OBJ-ATP-01 | Gợi ý lịch trình phù hợp | BR-ATP-01, FR-ATP-05, FR-ATP-12, FR-ATP-20, FR-ATP-23, FR-ATP-55, NFR-ATP-20 |
| OBJ-ATP-10 | Có lịch trình nhanh | FR-ATP-20, NFR-ATP-10, NFR-ATP-11 |
| OBJ-ATP-20 | Phương án khác nhau ở nhịp đi, đúng thứ tự, nêu rõ chi phí so với ngân sách | BR-ATP-20, FR-ATP-20, FR-ATP-25, BRULE-ATP-11, BRULE-ATP-17, BRULE-ATP-37, BRULE-ATP-51 |
| OBJ-ATP-30 | Dùng được bất cứ lúc nào | NFR-ATP-12 |

Các yêu cầu không có trong bảng (c) phục vụ trực tiếp Business Need ở mục 2 (gom thông tin vào một nơi, minh bạch dữ liệu thiếu, giữ quyền quyết định cho người dùng) hoặc điều kiện phát hành Google Play (FR-ATP-110, TR-ATP-01, 04, 05). Yêu cầu Giai đoạn 2, 3 phục vụ Business Need trong chuyến đi và đi theo nhóm; KPI riêng đặt sau 1 tháng vận hành (Q-28).

## 20 · Phê duyệt và quy tắc thay đổi

| Vai | Họ tên | Chức vụ | Ngày | Chữ ký |
|---|---|---|---|---|
| BA, PM, Business owner | Sang | Chủ dự án | | |

Sau khi ký, mọi thay đổi yêu cầu thực hiện qua Change Request: mã CR-xx · lý do · ảnh hưởng phạm vi, thời gian · người duyệt · ký lại nếu đổi phạm vi. Yêu cầu bị bỏ chuyển trạng thái Withdrawn, giữ mã, ghi lý do.
