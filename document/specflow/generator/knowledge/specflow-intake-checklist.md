# SpecFlow Intake Checklist — Tư liệu chuẩn bị trước khi tạo Scaffold

> **Dùng cho**: BA / PM / Tech Lead trước khi bắt đầu conversation với SpecFlow Scaffold Generator.
> **Nguyên tắc**: Không bắt buộc đủ 100% mới bắt đầu — nhưng input càng đủ, càng ít vòng clarify, scaffold càng nhanh và chính xác. Mục ✅ BẮT BUỘC thiếu là generator sẽ block; mục 🔶 NÊN CÓ thiếu sẽ thành assumptions/Open Questions.

---

## 1. Checklist theo vai trò

### BA / PM chuẩn bị

| # | Tư liệu | Mức | Ghi chú |
|---|---|---|---|
| 1 | **SOW / BRD / proposal đã ký hoặc draft** | ✅ | Nguồn chính. Nếu chưa có, tối thiểu: mô tả problem + mục tiêu 5-10 dòng |
| 2 | **Problem statement**: ai đang gặp vấn đề gì, hiện giải quyết thế nào, cost của status quo | ✅ | Generator BLOCK nếu thiếu |
| 3 | **Danh sách features must-have** (dù thô) + những gì client nói KHÔNG làm | ✅ | Out-of-scope explicit là gate PH-1 |
| 4 | **Interview notes / recording transcript** từ các buổi làm việc với client | 🔶 | Nguồn tốt nhất cho personas + user stories. Có transcript thì paste thẳng |
| 5 | **Danh sách stakeholders**: ai dùng, ai quyết, ai trả tiền, ai vận hành | 🔶 | Phân biệt user vs buyer vs operator |
| 6 | **Timeline + deadline cứng** (demo date, go-live date) + team size dự kiến | ✅ | Quyết định tier |
| 7 | **Budget envelope** (range là đủ) | 🔶 | Ảnh hưởng trade-offs kiến trúc |
| 8 | **Compliance requirements**: BHYT, PDPL, KYC, audit retention, data residency... | 🔶 | Bắt buộc nếu healthcare/fintech/education |
| 9 | Success metrics: dự án thành công đo bằng gì | 🔶 | Vào PRD §1 Goals |
| 10 | Tài liệu domain: quy trình nghiệp vụ hiện tại, form mẫu, báo cáo mẫu, screenshot hệ thống cũ | 🔶 | Rất giá trị cho data models + design specs |

### Tech Lead chuẩn bị

| # | Tư liệu | Mức | Ghi chú |
|---|---|---|---|
| 11 | **Tech stack đề xuất hoặc constraint** (nếu có): ngôn ngữ, framework, DB, hosting | 🔶 | Không có → generator sẽ tham vấn options. Có → generator đánh giá độ fit và phản biện nếu cần |
| 12 | **Hosting/deployment constraints**: cloud nào, on-premise?, region (VN residency?) | 🔶 | |
| 13 | **Danh sách hệ thống tích hợp** + API docs/spec của chúng (link hoặc file) | ✅ nếu có tích hợp | Thiếu API docs của hệ thống ngoài = blocker lớn nhất khi thi công |
| 14 | Hệ thống authentication hiện có (SSO? Zalo? Google?) | 🔶 | |
| 15 | Yêu cầu NFR đã biết: concurrent users peak, data volume, latency expectations | 🔶 | Không có con số → generator sẽ ép chốt trong clarify |
| 16 | Team skills thực tế: dev quen stack gì | 🔶 | Ảnh hưởng stack advisory |

### Designer chuẩn bị (nếu project có UI)

| # | Tư liệu | Mức | Ghi chú |
|---|---|---|---|
| 17 | Figma link (wireframes/mockups) hoặc design references (app tương tự) | 🔶 | Chưa có → generator tạo design spec draft từ user stories, flag Designer verify |
| 18 | Brand guidelines / design tokens có sẵn | 🔶 | |
| 19 | Danh sách screens dự kiến (dù thô) | 🔶 | |

### Brownfield / Migration (nếu có hệ thống hoặc codebase hiện hữu)

| # | Tư liệu | Mức | Ghi chú |
|---|---|---|---|
| 20 | **Mô tả hệ thống hiện có**: ngôn ngữ/stack, tuổi đời, ai maintain, có access codebase không | ✅ nếu brownfield | Generator route sang mode Legacy Migration (Handbook §21 — gradual adoption, không rewrite) |
| 21 | Hệ đang chạy production? Bao nhiêu users thật, data volume | ✅ nếu brownfield | Ảnh hưởng migration strategy + downtime tolerance |
| 22 | **Data migration**: từ đâu (DB cũ/Excel/hệ thứ ba), ước lượng records, chất lượng data (trùng lặp? thiếu field?) | 🔶 | Data migration là nguồn slip timeline số 1 — cần TASK riêng |
| 23 | Tài liệu hệ cũ có gì: spec cũ, ERD, API docs, hay chỉ có code | 🔶 | Không có gì → reverse-engineering effort phải tính vào estimate |

### QA team chuẩn bị

| # | Tư liệu | Mức | Ghi chú |
|---|---|---|---|
| 24 | Automation tooling hiện dùng: Playwright/Cypress? CI chạy ở đâu? | 🔶 | Ảnh hưởng automation map trong TEST_PLAN |
| 25 | Security requirements từ client: pentest? chuẩn cụ thể (OWASP, ISO)? | 🔶 | Vào Security checklist + NFR |
| 26 | UAT: ai phía client tham gia, môi trường UAT riêng hay dùng staging | 🔶 | Vào UAT script seed |

---

## 2. Định dạng input tốt nhất

- **Paste trực tiếp** text SOW/notes vào chat, hoặc upload file (.md, .docx, .pdf)
- Recording transcript: paste raw — generator tự extract
- Nhiều tài liệu: gửi cùng 1 message đầu để intake 1 lần, đừng nhỏ giọt
- Với API docs của hệ thống tích hợp: link công khai hoặc paste phần endpoints liên quan

## 3. Những gì KHÔNG cần chuẩn bị

- ❌ PRD hoàn chỉnh — đó là việc của generator
- ❌ Task breakdown — generator làm
- ❌ Kiến trúc chi tiết — generator đề xuất, Tech Lead review
- ❌ Text hoàn hảo — notes thô, bullet lộn xộn đều OK, miễn là thông tin thật

## 4. Question banks — generator sẽ hỏi những gì (chuẩn bị tinh thần trả lời)

### Bucket Problem & Goals
- Vấn đề này của ai cụ thể? Họ đang giải quyết bằng cách nào hiện tại? Tốn bao nhiêu (giờ/tiền/sai sót)?
- Nếu 6 tháng nữa dự án thành công, con số nào thay đổi?

### Bucket Users & Personas
- Ngoài user chính, ai khác đụng vào hệ thống? (nhân viên nhập liệu, quản lý xem báo cáo, IT vận hành?)
- User ít thạo công nghệ nhất là ai? Họ dùng thiết bị gì?

### Bucket Scope
- 3 tính năng nào nếu thiếu thì dự án vô nghĩa? (ép ưu tiên thật)
- Xác nhận KHÔNG làm: thanh toán? mobile app? tích hợp X? đa ngôn ngữ?

### Bucket Constraints
- Deadline cứng vì sự kiện gì? Trễ 2 tuần thì sao?
- Stack: team quen gì? Có hệ thống nào bắt buộc dùng chung không?

### Bucket Data & Integrations
- Dữ liệu ban đầu từ đâu? Migrate từ hệ cũ? Excel? Nhập tay?
- Hệ thống tích hợp: có API docs không? Có sandbox để test không? Ai là đầu mối kỹ thuật bên đó?

### Bucket Non-functional
- Bao nhiêu người dùng đồng thời lúc cao điểm? (đám cưới con số, không nhận "nhiều")
- Downtime 1 giờ trong giờ làm việc gây hậu quả gì?
- Dữ liệu nhạy cảm mức nào? Ai KHÔNG được thấy gì?

### Industry-specific (generator tự prompt theo domain)
- **Healthcare**: BHYT data residency? Audit log 5 năm? Bệnh nhân consent thế nào? Tích hợp HIS/EMR nào (HSoft?)?
- **Fintech**: KYC mức nào? Circular 06? Reconciliation với ngân hàng nào?
- **Retail/E-commerce**: VNPay/MoMo? GHN/GHTK? Đồng bộ tồn kho với KiotViet/Sapo? Zalo OA?
- **Education**: PII trẻ vị thành niên? Phụ huynh access gì?

---

## 5. Ready check nhanh — 5 câu trước khi mở chat

1. Tôi có mô tả được problem trong 5 câu không? → chưa: quay lại nói chuyện với client
2. Tôi có list ≥5 features và ≥3 thứ KHÔNG làm không?
3. Tôi biết deadline + team size chưa?
4. Nếu có tích hợp: tôi có API docs chưa?
5. Nếu có UI: tôi có Figma hoặc ít nhất danh sách screens chưa?

3/5 YES trở lên → bắt đầu được, phần thiếu generator sẽ clarify. Dưới 3 → chuẩn bị thêm trước, tiết kiệm thời gian cả hai bên.

---
*SpecFlow Intake Checklist v1.2 · Nexlab · Companion doc cho SpecFlow Scaffold Generator — v1.1: +brownfield & question banks; v1.2: +QA team section (items 24-26)*
