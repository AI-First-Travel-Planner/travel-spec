# Specflow

Flow phát triển dự án từ requirement đến bàn giao, kèm prompt tạo tài liệu và skill hỗ trợ đã được ghi nhận trong workspace. Đây là bản tổng hợp đề xuất chuẩn hóa từ tài liệu Proposal, SpecFlow và mẫu triển khai dự án Nexlab; không thay thế quy trình hoặc thỏa thuận được phê duyệt riêng của từng dự án.

## Ghi chú sử dụng

- Nếu mới có requirement, bắt đầu từ các prompt A–C trước SOW. Nếu đã có SOW được duyệt, đối chiếu tài liệu hiện có và tiếp tục từ các prompt sau SOW; không tạo lại tài liệu trùng lặp.
- Đưa kết quả đã được xác nhận của bước trước vào bước sau. Bản nháp AI không phải baseline đã duyệt.
- Không xem bản nháp do AI tạo là nội dung đã được khách hàng phê duyệt.
- Nếu thiếu thông tin, giữ nguyên trạng thái **[CẦN XÁC NHẬN]**; không tự đặt tên người, deadline, chi phí, công nghệ, KPI hoặc cam kết.
- Nếu phát hiện nội dung ngoài SOW, đưa vào danh sách đề xuất/change request; không tự thêm vào phạm vi đã duyệt.
- Thứ tự gợi ý: Requirement/Discovery → BRD → Solution/Master Plan + Feature List → PRD sơ bộ/Prototype/thiết kế sơ bộ nếu cần → SOW → Review/phê duyệt → Kickoff → PRD chi tiết + UI/UX Design Spec + Technical Spec → Backlog/Sprint → Dev/Review → QA/UAT → Release/Bàn giao.
- Các bước có thể lặp hoặc chạy song song theo dependency; QA chuẩn bị test từ khi có acceptance criteria, không đợi Dev làm xong. Change Request và quản lý phiên bản áp dụng xuyên suốt.

## Flow chuẩn hóa và skill hỗ trợ

<aside>
💡

**Ba ranh giới cần giữ rõ:** BRD mô tả nhu cầu kinh doanh; SOW chốt nghĩa vụ/phạm vi bàn giao; PRD và Design/Technical Specs làm rõ hành vi sản phẩm và cách triển khai. Không cần viết lại cùng một nội dung trong nhiều tài liệu — dùng ID và tham chiếu.

</aside>

| Bước | Việc thực hiện và đầu ra | Vai trò chính | Điều kiện chuyển bước | Skill/prompt hỗ trợ |
| --- | --- | --- | --- | --- |
| 0 | Khởi tạo Project, thư mục tài liệu, kho requirement và nguồn tham chiếu | BD/PM | Có nơi lưu, owner và bối cảnh dự án | [Tạo Đề Án](https://app.notion.com/p/T-o-n-7e12c7d6a9038362b41381f4c2d27b06?pvs=21) — tạo khung Proposal, không tự tạo yêu cầu đã duyệt |
| 1 | Discovery/research: làm rõ mục tiêu, pain point, stakeholders, quy trình, FR/NFR và ràng buộc | BA/BD + khách hàng | Câu hỏi trọng yếu được trả lời hoặc có owner xử lý | [Research Input](https://app.notion.com/p/Research-Input-9422c7d6a90383999b0b01c11f22a157?pvs=21) — catalog mô tả hỗ trợ thu thập input cho Master Plan |
| 2 | BRD/Requirement Document: mục tiêu, nhu cầu, phạm vi mức cao, quy trình và ràng buộc | BA + Business Owner | Review/xác nhận đúng nhu cầu; không biến giả định thành yêu cầu | Prompt A; [SpecFlow](https://app.notion.com/p/SpecFlow-37d2c7d6a9038141b6b4d3241870f2e4?pvs=21) được catalog ghi nhận là bước quy trình hỗ trợ BRD/spec draft, không phải skill độc lập đã xác minh |
| 3 | Solution Direction/Master Plan và Feature List: module → feature, mức ưu tiên, phân kỳ đề xuất, in/out/dependency | Solution Lead/BA/BD + Tech Lead | Phạm vi và ranh giới đủ rõ để đề xuất/ước lượng | Prompt B; không tìm thấy skill chuyên biệt tạo Feature List trong hai danh mục đã kiểm tra |
| 4 | PRD sơ bộ + prototype và phương án kỹ thuật sơ bộ nếu cần để lập Proposal/ước lượng | BA/Product + Design + Architect | Đủ căn cứ đề xuất phạm vi; quyết định/chỉ số chưa chốt phải được gắn nhãn | Prompt C; [sdd-orchestrator-lite](https://app.notion.com/p/sdd-orchestrator-lite-37d2c7d6a90381a0b5dadead3127a66e?pvs=21) hoặc [sdd-orchestrator-full](https://app.notion.com/p/sdd-orchestrator-full-37d2c7d6a903812aa630f0a4e16ceb85?pvs=21) được catalog mô tả là hỗ trợ quy trình SDD; cần kiểm tra gói thực tế trước khi dùng |
| 5 | SOW: phạm vi, deliverables, phase, nghiệm thu, giả định, phụ thuộc, ngoài phạm vi; hợp đồng/phụ lục thương mại theo thỏa thuận | BA/PM + BD + Tech Lead + khách hàng | Các bên có thẩm quyền phê duyệt/ký theo quy trình dự án | Prompt 0 và 1; không tìm thấy skill chuyên biệt tạo SOW trong hai danh mục đã kiểm tra |
| 6 | Kickoff: xác nhận owner, trách nhiệm, công cụ, cơ chế phối hợp, đầu vào và điều kiện khởi động | PM + các bên | Trách nhiệm và blocker được theo dõi rõ | Prompt 2 |
| 7 | PRD chi tiết: flows, business rules, states, permissions, dữ liệu, acceptance criteria | BA/Product + Business Owner; Tech Lead/QA review | Những điểm ảnh hưởng triển khai được xác nhận; feature truy vết về SOW | Prompt 3; các mục SDD ở trên là hỗ trợ tổng thể, chưa xác minh skill riêng tạo PRD |
| 8 | UI/UX Design Spec và Technical Specs: màn hình/components/states; kiến trúc, ADR/tech stack, domain/data model, API contracts, security | Designer + Architect/Tech Lead; BA/QA phối hợp | Design và contracts đủ rõ, được review; không tự đổi scope | Prompt UI/UX bổ sung và prompt 4; [brand-to-design-system](https://app.notion.com/p/brand-to-design-system-37d2c7d6a90381bb9dd7c89341e14c09?pvs=21) chỉ hỗ trợ design system từ brand, không thay thế toàn bộ UI/UX Design Spec |
| 9 | Backlog/task breakdown, estimate, dependency, Definition of Done và sprint plan | PM + BA + Dev/QA/Tech Lead | Team xác nhận readiness và capacity; estimate không tự thành cam kết | Prompt 5 |
| 10 | Dev, tests, Pull Request và review theo spec | Dev + Tech Lead/reviewer | Review/test đạt theo quy trình dự án | [Claude Code](https://app.notion.com/p/Claude-Code-37d2c7d6a9038126b473f9eec5116b05?pvs=21) là công cụ/agent, không phải skill tạo tài liệu; SpecFlow HIUH ghi nhận lệnh /implement-task TASK-001 khi repo có cấu hình phù hợp |
| 11 | QA/integration/E2E, UAT và sign-off theo scope/AC đã duyệt | QA + khách hàng/Business Owner | Có kết quả kiểm thử và nghiệm thu theo thỏa thuận | Prompt 6; chưa xác minh skill QA/UAT chuyên biệt trong các danh mục đã kiểm tra |
| 12 | Release, rollback readiness, bàn giao, đào tạo và hỗ trợ theo thỏa thuận | PM + Tech Lead/DevOps + BA + khách hàng | Deliverables được bàn giao, nghiệm thu và theo dõi tồn đọng | Prompt 7; chưa xác minh skill release/bàn giao chuyên biệt |

### Ghi chú về thời điểm tạo tài liệu

- BRD và Feature List thường được làm rõ trước khi chốt SOW. Nếu scope chưa đủ rõ để cam kết, tiếp tục discovery hoặc chốt một giai đoạn khảo sát riêng theo thỏa thuận.
- PRD có thể xuất hiện ngay giai đoạn Proposal. Sau SOW, hoàn thiện PRD trong phạm vi đã duyệt, không mặc định tất cả PRD đều phải bắt đầu sau SOW.
- UI/UX Design Spec, Technical Spec và test design có thể chạy song song với PRD chi tiết khi có đủ đầu vào; không đợi toàn bộ dự án đặc tả xong mới kiểm tra tích hợp.
- Với hệ sinh thái nhiều hệ: chuẩn bị bức tranh chung, domain model và contracts giữa các hệ trước khi chia bộ spec riêng từng hệ; tránh mỗi team tự định nghĩa dữ liệu/API khác nhau.
- Danh sách owner ở trên là phân công đề xuất; cần xác nhận đầu mối cụ thể của dự án.

### Trạng thái skill và cách sử dụng

- Các mục skill nêu trên được tìm thấy trong danh mục workspace. Việc có tên hoặc trạng thái Active không chứng minh đã cài, có thể chạy trong chat này hay có quyền dùng gói đính kèm.
- Chưa thực thi hoặc cài đặt các skill này. Các trang chỉ có mô tả/catalog không được coi là bộ hướng dẫn thực thi đầy đủ.
- [content-audit](https://app.notion.com/p/content-audit-37d2c7d6a903815c96fbea48d1758283?pvs=21) và [nexlab-audit](https://app.notion.com/p/nexlab-audit-37d2c7d6a903816d8552d3a1863d80fe?pvs=21) được catalog ghi nhận là hỗ trợ audit tài liệu trước khi gửi khách hàng; không thay thế review nghiệp vụ/kỹ thuật hoặc phê duyệt.
- [notion-page-design](https://app.notion.com/p/notion-page-design-37d2c7d6a9038164a6ffccd4c88d8970?pvs=21) hỗ trợ trình bày trang; không quyết định phạm vi hoặc tạo acceptance criteria thay BA.
- Những bước chưa xác minh skill chuyên biệt dùng prompt tương ứng và người có thẩm quyền review. Không tự đặt tên skill rồi coi là đã tồn tại.

## A. Tạo BRD từ requirement và discovery

**Đầu vào:** Brief/RFP, biên bản họp, quy trình hiện tại, tài liệu khách hàng và các quyết định đã xác nhận.

```
Bạn là Business Analyst. Tạo BRD dự thảo từ các nguồn được cung cấp.

Chỉ dùng dữ kiện có nguồn. Tách rõ đã xác nhận, giả định, câu hỏi mở và đề xuất. Không tự chọn công nghệ, đặt KPI, scope hoặc điều khoản.

Đầu ra:
1. Bối cảnh, vấn đề và mục tiêu kinh doanh.
2. Stakeholders/personas và vai trò nghiệp vụ đã biết.
3. Quy trình hiện tại và pain points; quy trình mong muốn nếu có căn cứ.
4. Business requirements có ID, mô tả, lý do và nguồn.
5. Yêu cầu chức năng/phi chức năng mức cao đã có.
6. Phạm vi sơ bộ, ràng buộc, phụ thuộc và ngoài phạm vi được nguồn xác nhận.
7. Business rules đã biết.
8. Tiêu chí thành công nếu có dữ liệu; không tự đặt ngưỡng.
9. Câu hỏi cần xác nhận, ưu tiên và blocker.
10. Checklist review với Business Owner/khách hàng.

Nếu nguồn chỉ có tên module hoặc brief mơ hồ, tạo danh sách câu hỏi discovery trước; không coi suy luận là yêu cầu được duyệt. Không kết luận BRD đã phê duyệt.
```

**Ghi chú:** Có thể dùng tên Requirement Document thay BRD nếu quy ước dự án cho phép; không tạo thêm một tài liệu trùng nội dung chỉ vì khác tên.

## B. Tạo Feature List và xác định phạm vi sơ bộ

**Đầu vào:** BRD đã review, Solution Direction/Master Plan nếu có, ưu tiên và phase đã xác nhận.

```
Bạn là BA/Solution Consultant. Từ BRD và định hướng giải pháp được cung cấp, tạo Feature List phục vụ lập Proposal và SOW.

Lập bảng:
Feature ID | Module | Tính năng | Người dùng | Giá trị/mục tiêu | Mô tả mức cao | BRD requirement/source | Trạng thái phạm vi | Priority | Phase | Dependency | Câu hỏi mở.

Tách trạng thái: In Scope dự kiến / Out of Scope được xác nhận / Dependency / Open Question / Đề xuất chưa duyệt.
Không tự đặt priority hoặc phase nếu nguồn chưa có; ghi [CẦN XÁC NHẬN]. Không tự mở rộng nghiệp vụ từ tên chức năng.

Sau bảng, nêu:
- Các điểm trùng lặp hoặc chưa rõ ranh giới.
- Các yêu cầu BRD chưa được bao phủ và feature không có căn cứ từ BRD.
- Những phụ thuộc và câu hỏi phải chốt trước SOW.
- Checklist review phạm vi với khách hàng và Tech Lead.

Không coi Feature List dự thảo là baseline hợp đồng.
```

**Ghi chú:** Feature List là danh mục phạm vi, không thay PRD chi tiết. Đây là input của prompt tạo SOW.

## C. Tạo PRD sơ bộ phục vụ Proposal/ước lượng

**Đầu vào:** BRD, Feature List, Master Plan/định hướng giải pháp và prototype nếu có.

```
Bạn là BA/Product Analyst. Tạo PRD sơ bộ cho [SẢN PHẨM/MODULE] từ tài liệu được cung cấp để hỗ trợ Proposal, trao đổi giải pháp và ước lượng trước SOW.

Bao gồm mục tiêu, personas, feature overview, phạm vi sơ bộ, journeys chính, business rules đã biết, dữ liệu/integration ở mức cao, acceptance criteria sơ bộ có căn cứ, ràng buộc và open questions.

Truy vết từng feature về BRD/Feature List. Không tự chọn công nghệ, đặt KPI/estimate hoặc cam kết tính năng chưa được xác nhận. Đánh dấu nội dung chưa chốt là [DỰ THẢO — CẦN XÁC NHẬN].

Tách riêng:
1. Nội dung đủ rõ để đưa vào dự thảo SOW.
2. Nội dung cần discovery/đánh giá kỹ thuật thêm.
3. Nội dung cần hoàn thiện trong PRD chi tiết khi SOW được duyệt.

Không tạo SOW hoặc kết luận phạm vi đã ký.
```

**Ghi chú:** Chỉ chạy nếu cần để giải thích/ước lượng giải pháp; không bắt buộc tạo PRD sơ bộ riêng khi tài liệu hiện có đã đủ.

## 0. Tạo SOW từ danh sách module và tính năng

**Đầu vào:** Tên dự án/khách hàng nếu có, mục tiêu, danh sách module/tính năng, phase/mốc, phụ thuộc, tiêu chí nghiệm thu, ngoài phạm vi và các điều khoản đã xác nhận.

```
Bạn là Business Analyst / Solution Consultant cấp cao. Hãy soạn một bản Statement of Work (SOW) dự thảo dựa trên thông tin đầu vào.

NGUYÊN TẮC
- Chỉ dùng dữ kiện trong INPUT; không tự bịa tên, ngày, ngân sách, thời lượng, số lượng, công nghệ, KPI, SLA hoặc cam kết.
- Thiếu dữ liệu thì ghi [CẦN XÁC NHẬN] và đặt câu hỏi cụ thể ở phần cuối.
- Phân biệt nội dung đã xác nhận, giả định, phụ thuộc khách hàng/bên thứ ba, đề xuất chưa duyệt và ngoài phạm vi.
- Không suy diễn nghiệp vụ chỉ từ tên module/tính năng. Nếu chỉ có tên, ghi mô tả là dự thảo cần xác nhận.
- Không tự chọn công nghệ; chỉ ghi công nghệ được xác nhận hoặc ràng buộc đã cung cấp.
- Không thêm hạng mục ngoài INPUT vào phạm vi cam kết.
- Không đưa chi phí/điều khoản thương mại vào nếu chưa có dữ liệu; ghi cần xác nhận trong hợp đồng/phụ lục.
- Không tự đặt tiêu chí nghiệm thu định lượng. Nếu chưa có tiêu chí, ghi cần thống nhất trước khi ký.

CẤU TRÚC SOW
1. Thông tin tài liệu: dự án, khách hàng, đơn vị thực hiện, phiên bản/trạng thái; thiếu thì ghi cần xác nhận.
2. Bối cảnh và mục tiêu.
3. Tóm tắt phạm vi và nguyên tắc giải pháp.
4. Phạm vi theo module/tính năng, lập bảng: ID | module | feature | người dùng | mô tả phạm vi | đầu ra | phase | trạng thái | ghi chú/câu hỏi.
5. Deliverables và điều kiện bàn giao.
6. Tiêu chí nghiệm thu/UAT có thể kiểm chứng, truy vết về module/tính năng.
7. Phase, milestone và điều kiện chuyển phase; không tự đặt lịch nếu chưa có.
8. Phụ thuộc và trách nhiệm hai bên.
9. Giả định.
10. Ngoài phạm vi.
11. Rủi ro và biện pháp giảm thiểu; phân biệt rủi ro đã biết với rủi ro cần xác nhận.
12. Quy trình quản lý thay đổi phạm vi.
13. Danh sách câu hỏi cần làm rõ, xếp theo mức độ ưu tiên.
14. Đánh giá mức sẵn sàng: bản nháp để review / cần thêm thông tin / có thể trình phê duyệt; nêu rõ blocker.

Đảm bảo mỗi hạng mục In Scope có deliverable và tiêu chí nghiệm thu hoặc được đánh dấu còn thiếu. Không kết luận sẵn sàng ký nếu còn câu hỏi trọng yếu về phạm vi, nghiệm thu, phụ thuộc hoặc điều khoản.

INPUT
Tên dự án:
[Điền]

Khách hàng:
[Điền hoặc ghi chưa xác định]

Mục tiêu/vấn đề cần giải quyết:
[Điền]

Danh sách module và tính năng:
[Dán danh sách module → tính năng]

Phase/mốc đã thống nhất:
[Điền hoặc ghi chưa xác định]

Yêu cầu chức năng/phi chức năng đã xác nhận:
[Điền]

Tích hợp, dữ liệu và phụ thuộc:
[Điền hoặc ghi chưa xác định]

Deliverables và tiêu chí nghiệm thu đã thống nhất:
[Điền hoặc ghi chưa xác định]

Ngoài phạm vi, giả định, rủi ro và trách nhiệm khách hàng:
[Điền hoặc ghi chưa xác định]

Tài liệu tham chiếu khác:
[Liệt kê hoặc ghi không có]
```

**Ghi chú:** Prompt này tạo SOW **dự thảo**. BA/PM, Tech Lead và khách hàng cần rà soát/phê duyệt các phần cần xác nhận trước khi dùng làm baseline.

## 1. Rà soát SOW trước khi khởi động

**Đầu vào:** SOW và tài liệu đã được các bên xác nhận.

```
Bạn là BA/PM cấp cao. Hãy rà soát SOW được cung cấp để đánh giá tài liệu đã đủ rõ để khởi động dự án chưa.

Chỉ dựa trên SOW và tài liệu được đính kèm. Không tự bịa hoặc tự bổ sung cam kết. Phân biệt rõ: thông tin đã xác nhận, giả định, phụ thuộc khách hàng/bên thứ ba, nội dung cần làm rõ và ngoài phạm vi.

Hãy trả về:
1. Tóm tắt phạm vi và deliverables.
2. Danh sách điểm mơ hồ, mâu thuẫn hoặc thiếu.
3. Câu hỏi cần khách hàng xác nhận, xếp theo mức độ ưu tiên.
4. Checklist điều kiện trước kickoff.
5. Đánh giá: Chưa sẵn sàng / Sẵn sàng review / Sẵn sàng kickoff.
6. Blocker cần xử lý trước khi chuyển bước.

Không sửa nội dung SOW và không kết luận “đã sẵn sàng ký” nếu còn thiếu thông tin trọng yếu.
```

**Ghi chú:** Xử lý các blocker ảnh hưởng scope, deliverables, nghiệm thu và phụ thuộc trước khi lập kế hoạch chi tiết.

## 2. Tạo kế hoạch kickoff và quản trị dự án

**Đầu vào:** SOW đã duyệt, kết quả rà soát SOW, thông tin nhân sự và dự án nếu đã có.

```
Bạn là BA/PM cấp cao. Dựa trên SOW đã được duyệt và thông tin dự án được cung cấp, hãy chuẩn bị bộ tài liệu kickoff.

Tạo:
1. Mục tiêu và agenda cuộc họp kickoff.
2. Danh sách vai trò, trách nhiệm và đầu mối hai bên.
3. Quy trình họp/báo cáo và kênh trao đổi.
4. Các quyết định cần chốt tại kickoff.
5. Danh sách đầu vào, quyền truy cập và hỗ trợ cần khách hàng cung cấp.
6. Action items dạng: việc cần làm | owner | hạn | trạng thái.
7. Rủi ro/blocker ban đầu và cách escalation.

Không tự điền tên người, deadline, công cụ hoặc lịch họp nếu chưa được cung cấp; ghi [CẦN XÁC NHẬN]. Đảm bảo nội dung không làm thay đổi phạm vi SOW.
```

**Ghi chú:** Kickoff thống nhất cách phối hợp và điều kiện khởi động, không thay thế việc phê duyệt thay đổi phạm vi.

## 3. PRD chi tiết — Đặc tả chức năng theo module

**Đầu vào:** SOW đã duyệt, danh sách module/tính năng, requirement và các quyết định đã xác nhận.

```
Bạn là Business Analyst. Dựa trên SOW đã duyệt và danh sách module/tính năng, hãy tạo đặc tả chức năng cho [TÊN MODULE].

Với mỗi tính năng, mô tả:
- ID và tên tính năng.
- Mục tiêu nghiệp vụ.
- Người dùng/role.
- Phạm vi và điều kiện sử dụng.
- Luồng chính từng bước.
- Luồng thay thế và trường hợp lỗi quan trọng.
- Dữ liệu đầu vào/đầu ra nếu đã có căn cứ.
- Quy tắc nghiệp vụ.
- Phân quyền liên quan nếu đã biết.
- Acceptance criteria dạng Given / When / Then.
- Câu hỏi mở và giả định.

Nguyên tắc:
- Chỉ dùng thông tin từ SOW và nguồn được cung cấp.
- Không tự suy diễn hành vi, dữ liệu, quyền hạn hoặc nghiệp vụ còn thiếu.
- Đánh dấu [CẦN XÁC NHẬN] cho điểm chưa rõ.
- Không thêm tính năng ngoài SOW. Nếu thấy nhu cầu mới, ghi riêng là đề xuất/change request, không đưa vào phạm vi đã chốt.
- Acceptance criteria phải kiểm thử được; không đặt KPI/ngưỡng số nếu chưa được thống nhất.

Cuối tài liệu, lập bảng truy vết: SOW ID → Feature ID → Acceptance Criteria ID → câu hỏi/blocker.
```

**Ghi chú:** Nếu đầu vào mới chỉ có tên module/tính năng, yêu cầu AI tạo câu hỏi làm rõ; không coi mô tả suy luận là yêu cầu đã được khách hàng duyệt.

## 4. Đặc tả kỹ thuật và đánh giá lựa chọn công nghệ

**Đầu vào:** SOW, đặc tả chức năng đã xác nhận, thông tin tích hợp/hạ tầng và các ràng buộc kỹ thuật đã biết.

```
Bạn là Technical Architect. Dựa trên SOW đã duyệt và đặc tả chức năng đã được xác nhận, hãy lập bản thiết kế kỹ thuật sơ bộ cho [MODULE/HỆ THỐNG].

Tạo:
1. Bối cảnh và yêu cầu kỹ thuật đã xác nhận.
2. Thành phần hệ thống và trách nhiệm từng thành phần.
3. Sơ đồ luồng dữ liệu hoặc mô tả tuần tự.
4. Các điểm tích hợp và API/data contract cần có.
5. Yêu cầu bảo mật, quyền truy cập, logging và vận hành nếu có căn cứ.
6. Các quyết định kỹ thuật cần đưa ra.
7. Với mỗi quyết định công nghệ: tiêu chí đánh giá, phương án, ưu/nhược điểm, rủi ro và đề xuất — chỉ đề xuất khi có đủ dữ kiện.
8. Thông tin còn thiếu cần hỏi khách hàng/Tech Lead.
9. Danh sách quyết định cần phê duyệt trước khi triển khai.

Không coi công nghệ là đã được chọn nếu chưa có phê duyệt. Không tự đặt tải, SLA, tiêu chuẩn bảo mật hoặc yêu cầu hạ tầng. Đánh dấu nội dung suy luận là [ĐỀ XUẤT — CHƯA PHÊ DUYỆT].
```

**Ghi chú:** Phân biệt requirement/ràng buộc khách hàng với đề xuất của kiến trúc sư; quyết định công nghệ cần được người có thẩm quyền duyệt.

## UI/UX Design Spec — bổ sung cho bước đặc tả

**Đầu vào:** PRD/flows đã được xác nhận, SOW, wireframe/prototype, brand/design system hiện có và yêu cầu accessibility nếu đã thống nhất.

```
Bạn là Product Designer phối hợp với BA. Tạo UI/UX Design Spec cho [MODULE/FLOW] dựa trên tài liệu được cung cấp.

Tạo:
1. Danh sách màn hình và sơ đồ điều hướng gắn với Feature ID/flow.
2. Mục tiêu, người dùng, dữ liệu hiển thị và thao tác của mỗi màn hình.
3. Thành phần UI, input/validation và phản hồi tương tác có căn cứ trong PRD.
4. Các trạng thái đã được xác định: default, loading, empty, success, error và permission-related; thiếu hành vi thì ghi câu hỏi cần xác nhận.
5. Responsive/accessibility requirements nếu có; nếu chưa có, tách đề xuất khỏi yêu cầu đã duyệt.
6. Tokens/components từ design system hiện có; không tự coi brand proposal là design system đã duyệt.
7. Acceptance criteria cho UI và bảng mapping: SOW/Feature → flow → screen → test/AC.
8. Danh sách quyết định cần BA/khách hàng/Tech Lead review.

Không tự thêm tính năng, dữ liệu, vai trò hoặc business rules ngoài PRD/SOW. Nếu thiếu wireframe, chỉ đưa outline/đề xuất có gắn nhãn, không nói thiết kế đã được phê duyệt. Không tạo code ở bước này.
```

**Ghi chú:** Design system từ brand là một phần của thiết kế, không thay thế đặc tả màn hình, hành vi và trạng thái. Tech stack/architecture/API thuộc prompt 4, không gộp mặc định vào UI/UX.

## 5. Tách đặc tả thành backlog và kế hoạch sprint

**Đầu vào:** SOW, đặc tả chức năng đã xác nhận, thiết kế kỹ thuật đã duyệt, phase/milestone và capacity nếu đã biết.

```
Bạn là BA/PM/Scrum Master. Dựa trên SOW đã duyệt, đặc tả chức năng đã xác nhận và thiết kế kỹ thuật đã duyệt, hãy tạo Product Backlog cho [MODULE/PHASE].

Với mỗi item, ghi:
- ID.
- User story hoặc task.
- Liên kết tới SOW/module/feature.
- Acceptance criteria.
- Dependencies/blockers.
- Priority nếu đã có căn cứ.
- Estimate chỉ khi có dữ liệu phù hợp; nếu không, ghi [CẦN TEAM ƯỚC LƯỢNG].
- Definition of Done.

Sau đó:
1. Nhóm item theo milestone/phase đã có trong SOW.
2. Đề xuất thứ tự triển khai dựa trên dependency.
3. Nêu item chưa đủ điều kiện để đưa vào sprint.
4. Lập sprint plan dạng dự thảo; không tự đặt thời lượng sprint, capacity hoặc deadline nếu chưa được cung cấp.
5. Đánh dấu item có nguy cơ vượt phạm vi SOW.

Không tự tạo tính năng mới hoặc biến estimate thành cam kết timeline.
```

**Ghi chú:** Cho team thực hiện estimate và xác nhận capacity trước khi chốt sprint commitment.

## 6. Tạo kế hoạch QA và UAT

**Đầu vào:** SOW, đặc tả, backlog đã xác nhận, môi trường và thông tin test nếu đã có.

```
Bạn là QA Lead. Dựa trên SOW, đặc tả chức năng và backlog đã được xác nhận, hãy tạo Test Plan cho [MODULE/PHASE].

Tạo:
1. Phạm vi kiểm thử và phần ngoài phạm vi.
2. Chiến lược test phù hợp với tài liệu được cung cấp.
3. Test case gắn với Feature ID và Acceptance Criteria ID.
4. Dữ liệu/môi trường cần có và bên chịu trách nhiệm cung cấp.
5. Điều kiện bắt đầu và kết thúc kiểm thử.
6. Quy trình ghi nhận, phân loại, xử lý và kiểm tra lại bug.
7. Kịch bản UAT và tiêu chí sign-off.
8. Blocker/câu hỏi cần xác nhận.

Không bịa expected result, dữ liệu thử, môi trường, ngưỡng hiệu năng hoặc severity nếu nguồn chưa nêu. Nếu acceptance criteria chưa đủ rõ để viết test, chỉ ra câu hỏi cần BA/khách hàng xác nhận.
```

**Ghi chú:** Mỗi test case nên truy vết được về tiêu chí nghiệm thu; lỗi phát hiện cần được phân biệt với yêu cầu mới.

## 7. Chuẩn bị release và bàn giao

**Đầu vào:** SOW, kế hoạch kiểm thử, kết quả UAT, danh sách deliverables và kế hoạch triển khai đã được duyệt.

```
Bạn là PM/Tech Lead phụ trách release. Dựa trên SOW, kế hoạch kiểm thử, kết quả UAT và danh sách deliverables đã được duyệt, hãy tạo checklist release và bàn giao cho [MILESTONE/PHASE].

Bao gồm:
1. Điều kiện go/no-go trước release.
2. Kiểm tra test, bug, UAT và phê duyệt.
3. Kế hoạch triển khai và rollback nếu thông tin có sẵn.
4. Deliverables cần bàn giao, liên kết tới điều khoản SOW.
5. Tài liệu, hướng dẫn, đào tạo và quyền truy cập cần bàn giao nếu nằm trong phạm vi.
6. Biên bản nghiệm thu/sign-off cần có.
7. Việc còn tồn đọng, owner và hạn xử lý.
8. Rủi ro sau release và cách escalation.

Chỉ coi deliverable là nghĩa vụ nếu đã có trong SOW hoặc được phê duyệt bổ sung. Không tự đặt lịch release, thời hạn bảo hành/SLA hoặc cam kết hỗ trợ.
```

**Ghi chú:** Đối chiếu từng deliverable với SOW và lưu rõ các mục còn mở; không báo hoàn tất nếu nghiệm thu hoặc bàn giao còn thiếu bằng chứng.

## 8. Phân tích Change Request

**Đầu vào:** SOW đã duyệt, đặc tả/backlog hiện tại và yêu cầu thay đổi mới.

```
Bạn là BA/PM. Hãy phân tích yêu cầu thay đổi sau đây so với SOW đã duyệt.

Yêu cầu thay đổi:
[DÁN YÊU CẦU]

Trả về:
1. Mô tả thay đổi và lý do.
2. SOW/module/feature bị ảnh hưởng.
3. Phân loại: làm rõ nội dung đã có / lỗi so với SOW / có khả năng là change request.
4. Ảnh hưởng dự kiến tới phạm vi, deliverables, timeline, nguồn lực, chi phí, kỹ thuật, QA và dependencies.
5. Giả định/câu hỏi cần xác nhận.
6. Đề xuất: chấp nhận, từ chối, hoãn hoặc cần phân tích thêm.
7. Nội dung cần cập nhật vào SOW/backlog nếu được phê duyệt.

Không tự kết luận thay người có thẩm quyền, không tự thay đổi baseline SOW và không tạo estimate/chi phí/timeline nếu chưa có dữ liệu.
```

**Ghi chú:** Chỉ cập nhật baseline SOW và backlog sau khi Change Request được người có thẩm quyền phê duyệt.

## Tài liệu tham chiếu

- [Nexlab SpecFlow™ — AI-First SDLC Workflow](https://app.notion.com/p/cf65dbcfffe94765a993735860dc37e5?pvs=21)
- [Quy trình Xây dựng Đề án (Proposal) — Nexlab](https://app.notion.com/p/Quy-tr-nh-X-y-d-ng-n-Proposal-Nexlab-39f2c7d6a9038081b79bcdf835c6324f?pvs=21)
- [Project Process Confirmation — NHG](https://app.notion.com/p/Project-Process-Confirmation-d2b2c7d6a903830ba7ae81d02b6103e5?pvs=21)
- [SOW — Nền tảng AI-First · HIU Hospital](https://app.notion.com/p/3842c7d6a9038115a7f6c5055b463f5c?pvs=21)

[Tổ chức GitHub Repo — Specs, Code và Workflow](https://app.notion.com/p/T-ch-c-GitHub-Repo-Specs-Code-v-Workflow-fa5292e094374a31a4e155b25ea4ada1?pvs=21)

[Prompt tạo Architecture Design](https://app.notion.com/p/Prompt-t-o-Architecture-Design-3f82c7d6a9038041ba2ddfbd64aeb71f?pvs=21)

[Phân chia công việc — 2 BE · 2 FE · 1 BA](https://app.notion.com/p/Ph-n-chia-c-ng-vi-c-2-BE-2-FE-1-BA-40bfc56407754db7b720266ec324c990?pvs=21)

[Đề xuất chỉnh sửa — SE405 Mobile Pervasive Computing Project Hub](https://app.notion.com/p/xu-t-ch-nh-s-a-SE405-Mobile-Pervasive-Computing-Project-Hub-45ee04283612403590083517b624e790?pvs=21)