# BRD-1.2 — Schema và chuẩn chất lượng (bản chuyên gia)

Căn cứ: BABOK Guide v3 (IIBA) · ISO/IEC/IEEE 29148:2018 · thực hành enterprise BA. Ví dụ trong file là minh hoạ — thuật ngữ, tên hệ thống, mã module thật lấy từ `project_constants.md` của dự án. Nâng lên 23 mục (21 + AC riêng + Phụ thuộc chéo): thêm Business Need, Gap As-is → To-be, Impact & Transition, Dependencies, Business case tóm tắt; phân loại requirement theo BABOK; trace 2 chiều; quy tắc sau sign-off.

## Nguyên tắc cốt lõi

| # | Nguyên tắc | Ý nghĩa |
|---|---|---|
| 1 | **WHY → WHAT, không HOW** | Need → Objectives → Requirements. Cách làm thuộc PRD/FRD/DS. |
| 2 | **Audience = người ký** | Business owner, sponsor. Ngôn ngữ nghiệp vụ. Người ngoài dự án đọc 5 phút phải hiểu. |
| 3 | **Ngắn có kỷ luật** | 10–25 trang. Mỗi mục có giới hạn độ dài. Chi tiết → link module page. |
| 4 | **Requirement chuẩn ISO 29148** | singular · unambiguous · verifiable · traceable · necessary · solution-free · prioritized · ID bất biến theo dải nhóm (xem "Quy tắc đánh mã"). |
| 5 | **Trace 2 chiều, nguồn tới đơn vị nhỏ nhất** | BR → nguồn (ghi tới số câu hỏi buổi, mục biên bản, dòng SOW — ví dụ "W2-2-07", "SOW I.6 dòng 3", "module §4") VÀ nguồn → BR (coverage) VÀ **OBJ → requirement** (mỗi mục tiêu có requirement phục vụ). |
| 6 | **Vênh nguồn có quy tắc ưu tiên** | Hợp đồng > biên bản có xác nhận > biên bản chưa xác nhận > tài liệu nội bộ > email/chat. Vênh → ghi cả hai + ❓ + ai quyết + hạn. |
| 7 | **Chưa chốt → đánh dấu rõ** | `<span color="red">❓</span>` kèm buổi/người/hạn. Không điền cho hợp lý. |
| 8 | **Sau sign-off = change request** | Không sửa trực tiếp. CR có mã, lý do, ảnh hưởng, duyệt lại, re-sign nếu đổi phạm vi. |

## Phân loại requirement (BABOK)

| Loại | Mã | Trả lời | Ví dụ |
|---|---|---|---|
| **Business** | BR-xx | Tại sao tổ chức cần | "Giảm trùng khách để báo cáo doanh thu đúng theo pháp nhân" |
| **Stakeholder** | SR-xx | Người dùng cụ thể cần gì | "Salesman cần tạo khách ngay khi đang nhập inquiry, không rời màn" |
| **Solution — Functional** | FR-xx | Hệ thống phải làm gì (cấp cao) | "Hệ thống phải chặn cứng khi Tax Code trùng" |
| **Solution — Non-functional** | NFR-xx | Chất lượng | "Tìm khách trả kết quả dưới 2 giây với 50.000 bản ghi" |
| **Transition** | TR-xx | Chuyển đổi | "Import toàn bộ khách hiện có từ ERP trước go-live; đào tạo 200 user 2 buổi" |

BRD ghi đủ 5 loại; BR và SR là trọng tâm; FR chỉ cấp cao (chi tiết → PRD); NFR chỉ cái ảnh hưởng nghiệp vụ; TR bắt buộc có (hay bị quên).

## Cấu trúc 23 mục

| # | Mục | Độ dài | Nội dung |
|---|---|---|---|
| 0 | **Kiểm soát tài liệu** | bảng | Tài liệu · Dự án · Module · SOW · Nguồn · Tác giả · Người duyệt · Trạng thái (Nháp / Chờ duyệt / Đã duyệt / Đã ký) · Version · Change log (Ngày · Version · Thay đổi · Người) · Quy tắc sau ký (CR) · Tài liệu kế tiếp. |
| 1 | **Tóm tắt điều hành** | ≤5 câu | Vấn đề · giải pháp · lợi ích định lượng · phạm vi · mốc. Viết sau cùng. |
| 2 | **Business Need** | ≤½ trang | Vấn đề hoặc cơ hội. Chi phí của việc không làm. Ai chịu đau. Objectives phải trả lời Need này. |
| 3 | **Hiện trạng (As-is)** | ≤1 trang | Đang làm thế nào, công cụ, số liệu hiện tại. Sơ đồ as-is nếu cần. |
| 4 | **Mục tiêu (SMART)** | bảng 3–6 | OBJ-xx · Mục tiêu · Chỉ số · Baseline · Target · Mốc · Trả lời Need nào. |
| 5 | **Phạm vi** | 2 cột | Trong (kèm SOW mục) / Ngoài (lý do + điều khoản hợp đồng loại trừ). |
| 6 | **Business case tóm tắt** | ≤½ trang | Lợi ích định lượng vs công sức. 3–5 dòng để sponsor ký. |
| 7 | **Các bên liên quan** | bảng | Bên · Vai trò · Trách nhiệm (Owner / Duyệt / Cung cấp / Người dùng) · Đại diện · Đã phỏng vấn (ngày) · Mức ảnh hưởng. |
| 8 | **Yêu cầu** | bảng, nhóm theo loại | Mã (BR/SR/FR/NFR/TR-xx bất biến) · Yêu cầu · Loại · MoSCoW · Tiêu chí chấp nhận (**1 câu đo được**; GWT chi tiết ở 16b) · Phụ thuộc · Nguồn · Trạng thái (Chốt / ❓ / Withdrawn). |
| 9 | **Quy tắc nghiệp vụ** | bảng | BRULE-xx · Quy tắc · Nguồn · Áp cho yêu cầu nào. |
| 10 | **Quy trình To-be** | 1–3 mermaid | Luồng cấp cao sau thay đổi. Không màn hình. Flowchart cho luồng nội bộ; **sequence diagram** khi có ≥2 hệ thống (ví dụ portal ↔ hệ văn thư ↔ ERP). Tích hợp kèm bảng: Hệ thống · Chiều · Dữ liệu · Cơ chế · **Trạng thái spec** (🔴 chưa có / 🟡 chờ IT / 🟢 có — hoặc text nếu constants cấm emoji). |
| 11 | **Gap As-is → To-be** | bảng | Khía cạnh · As-is · To-be · Thay đổi · Ảnh hưởng ai. Khách ký "đồng ý thay đổi". |
| 12 | **Tác động và chuyển đổi** | bảng | Đơn vị/vai (tên đơn vị theo constants) · Thay đổi quy trình · Đào tạo · Migrate dữ liệu · Song song hệ cũ · Owner. Sinh TR-xx. |
| 13 | **Giả định** | danh sách | Điều coi là đúng · Nếu sai → ảnh hưởng · Ai xác nhận. |
| 13b | **Phụ thuộc chéo** | bảng | BRD khác · Buổi chưa họp · Module khác · Hệ thống ngoài — mục nào của BRD này chờ gì. Khác "Phụ thuộc" trong bảng yêu cầu (giữa các BR cùng BRD). |
| 14 | **Ràng buộc** | danh sách | Thời gian · Ngân sách · Kỹ thuật · Pháp lý · Tổ chức · Hợp đồng. |
| 15 | **Rủi ro** | bảng | RISK-xx · Rủi ro · Loại (nghiệp vụ / phạm vi / requirement chưa chốt / stakeholder chưa đồng thuận / chuyển đổi) · Khả năng · Tác động · Giảm thiểu · Owner. |
| 16 | **Tiêu chí thành công** | 5–8 dòng | Đo được, ánh xạ OBJ-xx. Điều kiện nghiệm thu nghiệp vụ tổng thể. |
| 16b | **Tiêu chí nghiệm thu (AC)** | bảng | AC-[MODULE]-xx · Given / When / Then · Ánh xạ BR. Mỗi BR Must có ≥1 AC. Đây là cầu nối sang test. |
| 17 | **Vênh nguồn và câu hỏi treo** | bảng + callout đỏ | Vênh: Điểm · Nguồn A · Nguồn B · Ưu tiên · Ai quyết · Hạn. Treo: nhóm theo buổi/người. |
| 18 | **Thuật ngữ** | bảng | Term nghiệp vụ + term hệ thống người ký cần. |
| 19 | **Truy vết** | 3 bảng | (a) Yêu cầu → SOW · Buổi · Module § · PRD · DS. (b) Coverage nguồn: SOW mục / yêu cầu khách → mã nào; trống = sót 🔴. (c) **OBJ → requirement**: mỗi OBJ-xx có requirement nào phục vụ; OBJ trống = mục tiêu không có yêu cầu 🔴. |
| 20 | **Phê duyệt và quy tắc thay đổi** | bảng + đoạn | Chữ ký BA · PM · Business owner · Sponsor. Sau ký: CR-xx, lý do, ảnh hưởng, duyệt lại, re-sign nếu đổi phạm vi. |

## Quy tắc đánh mã

Mã = `[LOẠI]-[MODULE]-[số]`. Loại: BR · SR · FR · NFR · TR · BRULE · AC · RISK · OBJ. MODULE: 3–4 chữ, lấy từ `project_constants.md` (ví dụ minh hoạ: CUS, INQ, QUO). Áp cho **mọi** loại mã kể cả OBJ, BRULE, AC, RISK. Số: **mỗi nhóm nghiệp vụ một dải 10** — nhóm 1: 01–09, nhóm 2: 10–19, nhóm 3: 20–29… Chèn yêu cầu mới vào nhóm → lấy số trống trong dải, **không đánh lại**. Hết dải → mở dải phụ (1a, 1b) hoặc dải 100+. Withdrawn giữ mã.

Ví dụ minh hoạ (không phải constants): BR-CUS-01..09 định danh · 10..19 phân loại · 20..29 tích hợp văn thư · 30..39 người phụ trách · 40..49 phạm vi xem · 50..59 tích hợp bảo hành.

## Chuẩn chất lượng từng requirement

| Tiêu chí | Sai | Đúng |
|---|---|---|
| Singular | "Tạo khách và gửi hệ văn thư và nhận kết quả" | 3 requirement riêng |
| Unambiguous | "Tìm khách nhanh" | "Tìm theo tên hoặc mã, dưới 2 giây với 50.000 bản ghi" |
| Verifiable | "Giao diện thân thiện" | "Tạo khách tối đa 5 bước, người mới không cần đào tạo" |
| Traceable | Không nguồn | SOW I.6 · buổi Khách hàng 20/08 · module §4 |
| Necessary | Không ai xin | Có stakeholder xin (ghi tên), có Need gốc |
| Solution-free | "Dùng dropdown" | "Chọn từ 8 nhóm cố định" |
| Prioritized | Trống | Must / Should / Could / Won't |
| ID bất biến | Đánh số lại khi chèn | Không tái dùng; xóa → giữ mã + "Withdrawn" + lý do |
| Có phụ thuộc | Không ghi | "Phụ thuộc BR-02 — phải có trước" |
| Có trạng thái | Không phân biệt | Chốt / ❓ chờ [buổi] / Withdrawn |

## Chuẩn chất lượng ở tầng TẬP requirement (ISO 29148 set)

Ngoài chất lượng từng requirement, cả tập phải đạt: **đầy đủ** (mỗi OBJ-xx có ≥1 requirement phục vụ; mỗi mục SOW/yêu cầu khách có mã) · **nhất quán** (không hai requirement mâu thuẫn) · **không trùng lặp** (không hai requirement cùng nội dung) · **khả thi** (nằm trong Ràng buộc mục 14). Audit tiêu chí 20b, 22b, 22c soi tầng này.

## Objectives SMART — mẫu

| Sai | Đúng |
|---|---|
| Quản lý khách tốt hơn | 100% khách doanh nghiệp có mã ERP trước go-live dd/MM/yyyy (baseline 0% — hiện Excel) |
| Giảm trùng | Không hai bản ghi trùng Tax Code sau go-live; kiểm báo cáo tháng (baseline ước 8%) |
| Tăng hiệu quả | Tạo báo giá từ inquiry giảm từ 30 xuống dưới 10 phút, đo 20 mẫu tháng đầu |

## Quy tắc ưu tiên khi nguồn vênh

1. Hợp đồng / SOW đã ký
2. Biên bản họp có xác nhận khách
3. Biên bản họp chưa xác nhận
4. Tài liệu nội bộ khách (Excel, hệ cũ)
5. Email / chat / miệng

Vênh → không tự chọn: ghi cả hai vào mục 17, đề xuất theo quy tắc, ghi ai quyết + hạn.

## Elicitation tối thiểu trước khi viết

- [ ] SOW / hợp đồng đúng mục
- [ ] Ít nhất 1 buổi với business owner (không chỉ IT)
- [ ] Ít nhất 1 buổi với người dùng cuối
- [ ] Tài liệu hiện trạng (file, hệ cũ, quy trình đang chạy)
- [ ] Danh sách stakeholder + ai ký
Thiếu 2 mục trở lên → dừng, báo user.

## Khác biệt BRD / module page / PRD / DS

| | BRD | Module page | PRD | DS |
|---|---|---|---|---|
| Trả lời | WHY, WHAT (business) | WHAT chi tiết | WHAT (product) | HOW |
| Audience | Khách ký | BA, PO, dev | PO, designer, dev | Designer, dev |
| Độ dài | 10–25 trang | Không giới hạn | Bảng feature | Mỗi màn 10 field |
| Data model? | Không (link) | Đầy đủ | Cấp entity | Cấp field |
| Ký? | Có | Không | Có thể | Không |
| Sau ký sửa? | Qua CR | Tự do | Qua CR nếu đổi scope | Theo PRD |
