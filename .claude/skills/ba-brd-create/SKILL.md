---
name: ba-brd-create
description: "Tạo BRD phiên bản mới (hoặc BRD mới khi CR phát sinh module độc lập) từ Change Request đã chốt, kèm change log và index. Chạy sau `/ba-elicitation-process`."
disable-model-invocation: true
---

# HƯỚNG DẪN SKILL: BA BRD CREATE / UPDATE TỪ CHANGE REQUEST

**Version:** 1.3.0
**Author:** Nexlab BA (kế thừa quy tắc của skill `gen-brd`)
**Last Updated:** 2026-10-22

## Mục đích

Đưa kết quả một Change Request (CR) đã được confirm vào BRD, tạo **BRD phiên bản mới** có truy vết hai chiều CR ↔ BRD. Skill là bước 7 của workflow `/ba-change-request-process`, chạy sau `/ba-elicitation-process` (chốt câu trả lời).

| Mode | Khi nào | Bước |
|:--|:--|:--|
| **UPDATE** (mặc định) | CR sửa BRD đang có | P1 → P10 |
| **CREATE** | CR phát sinh module độc lập, BA xác nhận cần BRD riêng | P1, rồi skill `gen-brd` mode VIẾT (input = CR + Draft Impact + QA Tracking), rồi P7, P8, P10 (`gen-brd` tự audit thay cho P9). Môi trường không có `gen-brd` → **dừng**, báo BA |

---

## 1. INPUT

> **Vai trò BA:** chuẩn bị đủ các tài liệu dưới đây trước khi gọi skill. Meeting notes chưa vào tracking → chạy `/ba-elicitation-process` trước; skill này chỉ lấy câu trả lời từ QA Tracking.

| Mã | Input | Bắt buộc | Đường dẫn mẫu | Hợp lệ khi | Thiếu thì |
|:--|:--|:--:|:--|:--|:--|
| IN-01 | BRD hiện hành (.md) | ✅ | `src/CRM_BRD_Lab2_reference_v2.0 (1).md` hoặc `Docs-BA/BRD/brd-*-vX.Y.Z.md` | Có `version` trong front matter hoặc bảng kiểm soát tài liệu | **Dừng** |
| IN-02 | File CR | ✅ | `Docs-BA/Elicitation/Change request/CR_[slug]_[YYYYMMDD].md` | Có Business Rules của CR và bảng A/M/D | **Dừng** |
| IN-03 | Draft Impact | ✅ | `…/CR_Draft_Impact_[slug]_[YYYYMMDD].md` | Có danh sách việc BA và Risk | **Dừng** |
| IN-04 | Danh sách A/M/D đã confirm | ✅ | Bảng A/M/D trong IN-02 / IN-03 | Có dòng ghi rõ "User đã confirm" kèm ngày | **Dừng** — chạy lại Bước 8 của `ba-impact-analysis` |
| IN-05 | QA Tracking của CR | Tuỳ chọn | `…/QA_Tracking_[slug]_[YYYYMMDD].md` | Câu dùng làm căn cứ có status ✅ | Chỉ áp các dòng A/M/D không phụ thuộc câu hỏi |
| IN-06 | Constants dự án | Tuỳ chọn | `Docs-BA/BRD/project_constants.md` | Có `terminology_banned`, `technical_keep` | **Tạo mới** theo [constants-template.md](references/constants-template.md), BA xác nhận ở P5 |
| IN-07 | Decision log / AI log | Tuỳ chọn | `Docs-BA/BRD/logs/[document_id]/` | — | **Tạo mới** |
| IN-08 | Master Index | Tuỳ chọn | `Docs-BA/BRD/brd-index.md` | — | **Tạo mới** |

---

## 2. PROCESS

> **Vai trò BA:** duyệt ở các cổng R-00 — P1 (chỉ khi phiên bản BRD lệch) và P5 (kế hoạch thay đổi). Chưa có **D** ở P5 → skill chỉ ghi file kế hoạch OUT-02.

### 2.1 Chạy theo bước

Đọc từng file bước theo thứ tự, mỗi lần một file; chỉ mở file kế tiếp khi bước hiện tại đạt "Xong khi".

| Bước | File | Ra | Cổng | Xong khi (tóm tắt) |
|:--|:--|:--|:--:|:--|
| P1 | [steps/P1-kiem-tra-input.md](steps/P1-kiem-tra-input.md) | Input đạt / thiếu, OUT-02 (khung) | R-00 khi lệch phiên bản | Mọi IN đã đánh dấu, phiên bản đã so, OUT-02 đã tạo |
| P2 | [steps/P2-ban-do-brd.md](steps/P2-ban-do-brd.md) | Bản đồ BRD (trong phiên) | — | Mọi heading, mẫu mã ID, constants đã nạp |
| P3 | [steps/P3-ke-hoach.md](steps/P3-ke-hoach.md) | Thân OUT-02 | — | Mọi dòng A/M/D, rule CR đã có thay đổi hoặc "Chờ căn cứ" |
| P4 | [steps/P4-de-xuat-version.md](steps/P4-de-xuat-version.md) | Bảng đầu OUT-02 | — | Có version, lý do R-12, ký lại có / không |
| P5 | [steps/P5-duyet-ba.md](steps/P5-duyet-ba.md) | OUT-02 đã duyệt | R-00 | Mọi "Cần BA quyết" có quyết định, BA chọn D |
| P6 | [steps/P6-ghi-brd.md](steps/P6-ghi-brd.md) | OUT-01 | — | Mọi dòng "Đổi" của OUT-02 đã áp |
| P7 | [steps/P7-kiem-soat-phien-ban.md](steps/P7-kiem-soat-phien-ban.md) | OUT-01, 03, 04, 05, 09 | — | Front matter, Lịch sử thay đổi, logs, index đã ghi |
| P8 | [steps/P8-cap-nhat-nguoc-cr.md](steps/P8-cap-nhat-nguoc-cr.md) | OUT-06 | — | Mọi dòng A/M/D có cột "Áp dụng vào BRD" |
| P9 | [steps/P9-tu-kiem.md](steps/P9-tu-kiem.md) | Kết quả A1 … A8 | — | Mọi mục có ✅ / ❌, mọi ❌ do P6–P8 đã sửa |
| P10 | [steps/P10-bao-cao.md](steps/P10-bao-cao.md) | OUT-07, OUT-08 | — | Mọi OUT có trạng thái, kết thúc bằng "Bước tiếp" |

**Trạng thái** (để chạy tiếp khi phiên bị đứt):
- Nơi lưu: frontmatter của OUT-02 (F-07), tạo ở P1.
- Trường: `steps_completed`, `input_documents`, `mode`, `target_version`.
- Mỗi bước đạt "Xong khi" → ghi kết quả bước (P3–P5 vào thân OUT-02; P6–P8 vào file đích của bước), thêm tên file bước vào `steps_completed`, rồi mới mở file bước kế tiếp.
- P1 luôn kiểm trạng thái trước: OUT-02 của CR đã có và `steps_completed` chưa có P10 → đọc lại mọi file trong `input_documents`; `steps_completed` có P2 → dựng lại bản đồ BRD từ IN-01 (R-08 giữ IN-01 không đổi); mở file của bước sau bước cuối trong `steps_completed` (bước cuối là P8 và OUT-02 ghi "Không cần đổi" → P10).

### 2.2 Prompt Rules

| Mã | Luật |
|:--|:--|
| R-00 | Cổng duyệt BA: trình nội dung cần duyệt, in `[D] Duyệt · [S] Sửa · [H] Huỷ` rồi dừng chờ. **D** → sang bước kế tiếp. **S** → sửa theo góp ý, trình lại. **H** → dừng, giữ nguyên trạng thái để chạy tiếp sau, báo những file đã ghi. |
| R-01 | Chỉ sửa BRD khi có căn cứ: dòng A/M/D đã confirm, rule trong CR, hoặc câu QA đã ✅. Không có căn cứ → "Phát hiện thêm, chưa sửa". |
| R-02 | Xét riêng từng lượt thuật ngữ trong câu chứa nó; không tìm-thay toàn cục. |
| R-03 | ID bất biến: giữ nguyên số; yêu cầu bị bỏ → giữ mã, ghi "Withdrawn" + lý do; mã mới lấy số trống tiếp theo cùng nhóm. *(gen-brd)* |
| R-04 | Mã kỹ thuật trong `technical_keep` (route, enum, action code, tiền tố mã) giữ nguyên 100%. |
| R-05 | Nguồn vênh nhau → ghi cả hai bên vào "Cần BA quyết" để BA chọn. *(gen-brd)* |
| R-06 | Dòng chưa đủ căn cứ giữ nguyên trong BRD; trạng thái chờ theo dõi ở CR (thân BRD không có ❓). |
| R-07 | File hoặc tham chiếu không tồn tại → ghi vào "Phát hiện thêm", thân BRD giữ nguyên. |
| R-08 | Mỗi lần áp CR tạo một file phiên bản mới; file BRD đầu vào giữ nguyên. |
| R-09 | Chỉ ghi BRD mới, log, constants, index và CR sau khi BA chọn **D** ở P5; trước đó chỉ ghi file kế hoạch OUT-02. |
| R-10 | Ghi từng phần nhỏ, mỗi lần một mục, không ghi đè cả file một lần. |
| R-11 | Căn cứ phải là kết quả làm việc với stakeholder (✅). Dòng `Giả định:` trong CR, suy luận của BA/AI chưa phải căn cứ. |
| R-12 | Version: **MAJOR** = đổi phạm vi (thêm/bỏ use case, chức năng, In/Out scope) → bắt buộc khách ký lại; **MINOR** = đổi thuật ngữ, rule, NFR, mô tả, không đổi phạm vi; **PATCH** = sửa chính tả/định dạng, không có CR. *(gen-brd: sau ký mọi thay đổi qua CR)* |
| R-13 | Trạng thái trong CR ("không cần làm", "đã đồng bộ") chỉ dùng khi CR nói về đúng phiên bản BRD đầu vào. Lệch phiên bản → căn cứ vào A/M/D và rule của CR. |

### 2.3 Format

| Mã | Quy định |
|:--|:--|
| F-01 | Giữ nguyên khuôn, cách đánh số mục, mẫu mã ID, giọng văn và ngôn ngữ của BRD đầu vào. |
| F-02 | Đổi tiêu đề heading → cập nhật dòng tương ứng trong Mục lục và anchor (slug: chữ thường, bỏ dấu câu, khoảng trắng → `-`, giữ dấu tiếng Việt). |
| F-03 | Front matter: cập nhật `version`, `date`, `status`, `predecessor` (đường dẫn IN-01), `change_type`, `version_rationale`, `decision_log_ref`, `ai_log_ref`. Thêm `change_requests` (danh sách mã CR đã áp). |
| F-04 | Bảng "Lịch sử thay đổi" nằm ngay sau khối tiêu đề, trước Mục lục. Chưa có → thêm ở lần chạy đầu. Mỗi dòng có mã CR. |
| F-05 | File mới: `Docs-BA/BRD/brd-[slug-dự-án]-v[X.Y.Z].md`. Slug lấy theo tên file `predecessor` trong front matter IN-01 (vd. `brd-sale-crm-hbh-poc`). |
| F-06 | Mã CR, mã câu hỏi (`CR-B5`, `Q-C2`) chỉ xuất hiện trong Lịch sử thay đổi và log; thân BRD là tài liệu để khách đọc và ký. |
| F-07 | Kế hoạch thay đổi (OUT-02): `Docs-BA/BRD/plans/[tên-file-CR-bỏ-đuôi]-change-plan.md`, khuôn [change-plan-template.md](references/change-plan-template.md); frontmatter giữ trạng thái (mục 2.1). |

---

## 3. OUTPUT

> **Vai trò BA:** kiểm soát chất lượng. Skill tự kiểm (P9) trước; BA kiểm phần máy không kiểm được (mục 3.2) trước khi chấp nhận.

### 3.1 Danh sách output

| Mã | Output | Đường dẫn | Tạo / Cập nhật | Bước | Template |
|:--|:--|:--|:--|:--|:--|
| OUT-01 | BRD phiên bản mới | `Docs-BA/BRD/brd-[slug]-v[X.Y.Z].md` | Tạo | P6, P7 | Copy IN-01 |
| OUT-02 | Kế hoạch thay đổi + trạng thái | `Docs-BA/BRD/plans/[tên-file-CR-bỏ-đuôi]-change-plan.md` (F-07) | Tạo / Cập nhật | P1, P3 – P5 | [change-plan-template.md](references/change-plan-template.md) |
| OUT-03 | Decision log | `Docs-BA/BRD/logs/[document_id]/decision-log.md` | Tạo / Cập nhật | P7 | [versioning-templates.md](references/versioning-templates.md) |
| OUT-04 | AI log | `Docs-BA/BRD/logs/[document_id]/ai-log.md` | Tạo / Cập nhật | P7 | nt |
| OUT-05 | Constants dự án | `Docs-BA/BRD/project_constants.md` | Tạo / Cập nhật | P7 | [constants-template.md](references/constants-template.md) |
| OUT-06 | CR cập nhật ngược | IN-02 | Cập nhật | P8 | [versioning-templates.md](references/versioning-templates.md) |
| OUT-07 | Báo cáo tổng kết | Trong chat | Tạo | P10 | [report-template.md](references/report-template.md) |
| OUT-08 | Tài liệu hạ nguồn cần cập nhật | Trong OUT-07 | Tạo | P10 | nt |
| OUT-09 | Master Index | `Docs-BA/BRD/brd-index.md` | Tạo / Cập nhật | P7 | [versioning-templates.md](references/versioning-templates.md) |

### 3.2 Checklist kiểm soát chất lượng cho BA

Xem phần B của [checks.md](references/checks.md). Skill in checklist này trong OUT-07 để BA tick.

---

## Phạm vi & chuyển giao

| Việc | Thuộc |
|:--|:--|
| Phân tích impact, lập CR và bảng A/M/D | `/ba-impact-analysis` (trong workflow `/ba-change-request-process`) |
| Sinh câu hỏi làm rõ | `/ba-elicitation-qna-gen` |
| Đưa câu trả lời từ meeting notes vào QA Tracking | `/ba-elicitation-process` |
| Cập nhật PRD, SRS, Wireframe, EPIC, Workflow | Người phụ trách từng tài liệu, theo danh sách OUT-08 |
| Đưa BRD lên Notion | BA làm tay |
