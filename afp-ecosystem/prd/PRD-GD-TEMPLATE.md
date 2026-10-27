<!--
PRD-GD-TEMPLATE — khung PRD giai đoạn (L1) của ATP, gồm phần lõi cố định + phần mở rộng của SpecFlow ATP.
Cách dùng: copy thành `PRD-GD{n}.md` trong thư mục này; thay mọi {placeholder}; xoá các khối <!-- HƯỚNG DẪN --> khi đã điền.
Chỉ lấy FORMAT từ mẫu này. Nội dung nghiệp vụ lấy từ SOW · BRD · Feature List · Master Plan của ATP (thứ tự nguồn: DECISIONS.md > Docs-BA > PRD giai đoạn > contract > PRD hệ > TASK).
Mục đánh dấu [Lõi] giữ đúng tên và thứ tự của khung PRD giai đoạn. Mục đánh dấu [Mở rộng] là phần SpecFlow ATP thêm vào, giữ để agent thi công và để truy vết.
Không đưa chi phí dự án vào tài liệu này. Chi phí chuyến đi của du khách (FL-13) thì được.
-->

# PRD — AI Travel Planner · Giai đoạn {n} ({số} tính năng)

Owner: {tên người soạn}
Pillar: Ecosystem
Status: {Draft | Review | Published}
Type: Business
Phase: Giai đoạn {n}

> **Trạng thái:** {Draft vX.Y} — {gen từ SOW vX.Y (nguồn ràng buộc); ngày; điều chỉnh gần nhất}.
>
> **Phạm vi:** Toàn bộ Giai đoạn {n}. {số} tính năng (FL-xx → FL-yy) chia thành các nhóm việc, nghiệm thu tại Cổng M{n}. Nền tảng: ứng dụng Android phát hành trên Google Play (bắt buộc), 6 điểm đến.
>
> **Nguyên tắc:** SOW thắng khi mâu thuẫn trong phạm vi và nghiệm thu. AI đề xuất, người dùng quyết định (BRULE-ATP-01).

<!-- HƯỚNG DẪN: 3 dòng blockquote trên thay cho 3 khối <aside> của mẫu Notion. Giữ đúng 3 ý: Trạng thái · Phạm vi · Nguyên tắc. -->

## 1. Thông tin tài liệu [Lõi]

| **Mục** | **Nội dung** |
| --- | --- |
| Sản phẩm | AI Travel Planner — ứng dụng Android lập lịch trình du lịch trong nước |
| Phạm vi PRD | Giai đoạn {n} — {số} tính năng, các nhóm việc |
| Chủ dự án | {tên} |
| Version | {vX.Y} · {dd/mm/yyyy} |
| Định dạng | Mẫu `PRD-GD-TEMPLATE.md` (PRD giai đoạn — quy tắc tầng ở `README.md`; PRD hệ mới dùng DEV-PRD-1.1) |
| Nguồn | SOW {vX.Y} (ràng buộc) > BRD {vX.Y} > Master Plan {vX.Y} > Feature List {vX.Y}; bổ trợ `ECOSYSTEM-PRD.md` {vX.Y} |
| Terminology lock | {đã áp / chưa} — `.claude/skills/atp-brd-constants/project_constants.md` |
| Cổng | M{n} · {dd/mm/yyyy} |

**Quy ước mã trong file này** [Mở rộng]

| Mã | Dùng cho | Ghi chú |
| --- | --- | --- |
| `F-GD{n}-NN` | Feature chi tiết, 1 bề mặt + 1 người dùng + done test được | Trace về `FL-xx` và mã BRD-ATP |
| `AC-F{nn}.{k}` | Tiêu chí nghiệm thu của `F-GD{n}-{nn}` | Không trùng `AC-ATP-xx` của BRD |
| `NFR-ATP-xx` / `NFR-GD{n}-NN` | NFR lấy từ BRD / NFR phát sinh ở PRD | |
| `R-NN` | Rule tầng PRD | `BRULE-ATP-xx` là rule của BRD |
| `RISK-ATP-xx` | Rủi ro | Không dùng `R-NN` cho rủi ro (trùng rule) |
| `INT-NN` | Điểm tích hợp ngoài | Gắn `[AT-RISK — INT-xx]` lên FR phụ thuộc INT chưa rõ |
| `OQ-NN` / `Q-NN` | Câu hỏi mở (tracker) / câu hỏi BRD | Agent không tự trả lời OQ |
| `DX-NN` | Đề xuất bổ sung chưa có nguồn | Chờ chủ dự án duyệt |
| `G-NN` | Mục tiêu giai đoạn | Trace `OBJ-ATP-xx` |

**Change log** [Mở rộng]

| Ngày | Version | Thay đổi |
| --- | --- | --- |
| {dd/mm/yyyy} | v0.1 | Khởi tạo từ nguồn SOW/BRD/Master Plan/Feature List |

<!-- HƯỚNG DẪN: change log để bảng, mới nhất ở TRÊN CÙNG, đúng thứ tự thời gian (SOW ATP hiện có lỗi sắp xếp v0.4 trước v0.3, đừng lặp lại). Sửa tại chỗ ghi `⟨Δ dd/mm⟩` + nguồn (TRACEABILITY.md). -->

## 2. Bối cảnh và vấn đề [Lõi]

{1–2 đoạn: người dùng là ai, vấn đề gì, vì sao Giai đoạn {n} làm điều này. Chỉ nêu điều có trong SOW §1 và BRD §2; không thêm giả định.}

> **Nguyên tắc vận hành bất biến.** AI đề xuất, người dùng quyết định. Không đề xuất nào tự thay đổi lịch trình. Hệ thống không đoán khi thiếu dữ liệu: ghi "chưa xác định", "chưa gồm", "ước tính chưa đủ" hoặc đưa vào "gợi ý chưa xếp giờ".

**Vấn đề trung tâm của Giai đoạn {n}.** {ràng buộc/rủi ro lớn nhất của giai đoạn: vd dữ liệu địa điểm, closed testing Google Play 14 ngày; trích RISK-ATP-xx.}

**Thuật ngữ khoá** [Mở rộng]

| Thuật ngữ | Nghĩa | Cấm dùng thay |
| --- | --- | --- |
| {Chuyến đi} | {nghĩa theo SOW/BRD} | {—} |

<!-- HƯỚNG DẪN: chép từ SOW "Danh mục thuật ngữ" và atp-brd-constants. Mọi từ khoá dùng trong PRD phải có ở đây. -->

## 3. Mục tiêu [Lõi]

{1–2 câu mục tiêu giai đoạn. Mục tiêu số một: {OBJ-ATP-xx}.}

| **Nhóm việc / Cổng** | **Trọng tâm** | **Ý nghĩa** |
| --- | --- | --- |
| {Nhóm 1} | {…} | {…} |
| **M{n}** | {tiêu chí cổng trích SOW §5.1} | {…} |

> **Phân biệt.** "Nhóm việc" là cách chia công việc nội bộ trong Giai đoạn {n}, sắp theo thứ tự phụ thuộc, không gắn ngày. "M1/M2/M3" là cổng nghiệm thu cuối mỗi giai đoạn (SOW §5.1).

| **Mã** | **Goal** | **Success metric (từ nguồn)** | **Nguồn** |
| --- | --- | --- | --- |
| G-01 | {…} | {số đo được} | {OBJ-ATP-xx · AC-ATP-xx} |

## 4. Chỉ số thành công [Lõi]

Chỉ số chính (Primary): {…, trích OBJ-ATP-xx}. Chỉ số phụ (Secondary): {…}. Chỉ số đối nghịch (Counter metric): {…}.

<!-- HƯỚNG DẪN: mỗi chỉ số kèm ngưỡng và cách đo. Chỉ số lấy từ BRD §4; KPI kinh doanh (lượt cài, giữ chân, chuyển đổi) là Q-28, không phải điều kiện cổng. -->

## 5. Phạm vi [Lõi]

> **Trong phạm vi.** {số} tính năng của SOW §3–4 (FL-xx → FL-yy): {tóm tắt theo trụ cột}. Phân bổ hệ: xem `ECOSYSTEM-PRD.md` §2.

**Ngoài phạm vi Giai đoạn {n}** (SOW §8, BRD §5):
- {mục 1, kèm giai đoạn đích nếu có}
- Tính năng Giai đoạn khác: {liệt kê} — nằm ở `PRD-GD{m}`.

**Giả định và phụ thuộc:** {trích SOW §6: tài khoản Google Play, nhà cung cấp, dữ liệu 6 điểm đến, người thử…}

## 6. Persona và vai trò [Lõi]

| **Mã** | **Role** | **Mô tả** | **Quyền mức nghiệp vụ** |
| --- | --- | --- | --- |
| KH | Khách | {…} | {…} |

{Giai đoạn {n} có / không có vai quản trị viên.}

**Persona canonical (demo)** — tuỳ chọn:

| **Actor** | **Mô tả** |
| --- | --- |
| {Du khách} | {persona dùng chung cho ví dụ và UAT; điểm đến thuộc 6 điểm đến} |

## 7. Yêu cầu chức năng [Lõi]

<!-- HƯỚNG DẪN: Mỗi nhóm một bảng tổng quan (7.1…7.k) theo khung lõi "ID | Tính năng | Cột mốc"; ATP thêm cột FL, Bề mặt, MoSCoW. Sau đó 7.{k+1} đếm, 7.{k+2} AC mẫu, 7.{k+3} AC đầy đủ, 7.{k+4} chi tiết bổ sung. -->

### 7.1 Nhóm A — {tên nhóm} (FL-xx, FL-yy)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD{n}-01 | {tên ngắn} `[AT-RISK — INT-xx]` | FL-01 | App + Backend | Must | {nhóm việc} |

### 7.2 Nhóm B — {tên nhóm}

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |

### 7.{k+1} Tổng hợp đếm — {số} tính năng (baseline SOW) · Cổng M{n} = {số}/{số}

| **Trụ cột** | **{Nhóm 1}** | **{Nhóm 2}** | **{Nhóm 3}** | **{Nhóm 4}** | **Tổng** |
| --- | --- | --- | --- | --- | --- |
| Ứng dụng AI Travel Planner | | | | | |
| Bộ máy lập lịch AI | | | | | |
| Dữ liệu và tích hợp | | | | | |
| Phát hành và vận hành | | | | | |
| **Tổng** | | | | | **{số}** |

> Số FL phải khớp SOW §3 (vd GĐ1: 26 FL → 40 feature chi tiết). Mọi chênh lệch số đếm giữa SOW, Feature List và PRD ghi ở đây, kèm ngày và nguồn.

### 7.{k+2} Bảng mẫu Tiêu chí nghiệm thu (AC)

> Mẫu AC chuẩn cho 2 feature cốt lõi (chọn 1 feature luồng chính + 1 feature có ràng buộc dữ liệu), làm mốc để BA phân rã cho các feature còn lại.

| **ID Tính năng** | **Mô tả User Story** | **Tiêu chí nghiệm thu (Acceptance Criteria)** |
| --- | --- | --- |
| **F-GD{n}-{nn}**<br>{Tên tính năng} | Là {Role}, tôi muốn {hành động} để {kết quả}. | **AC-F{nn}.1:** Given {điều kiện} When {hành động} Then {kết quả đo được}.<br>**AC-F{nn}.2:** …<br>**AC-F{nn}.3 `[derived]`:** … |

### 7.{k+3} Tiêu chí nghiệm thu đầy đủ — {số} feature

> Bảng AC đầy đủ cho mọi feature. Mỗi AC kiểm chứng được, có ngưỡng cụ thể (không dùng "nhanh", "tốt", "linh hoạt" không kèm số). Nguồn mỗi AC: sourced (có mã BRD/SOW) · `[derived]` (suy ra, nêu căn cứ) · `[chờ xác nhận — OQ-xx]`.

#### Nhóm A — {tên nhóm}

| **ID** | **User Story** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD{n}-01**<br>{Tên} | Là {Role}, tôi muốn … | **AC-F01.1:** Given … When … Then ….<br>**AC-F01.2:** …<br>**AC-F01.3 `[derived]`:** … |

### 7.{k+4} Chi tiết bổ sung theo feature [Mở rộng]

<!-- HƯỚNG DẪN: phần này giữ các trường DEV-PRD-1.1 mà bảng 3 cột của khung lõi không có. Không lặp lại AC. -->

| **ID** | **Actor · Bề mặt** | **Input → Output** | **Rule áp dụng** | **Phụ thuộc** | **Nguồn** |
| --- | --- | --- | --- | --- | --- |
| F-GD{n}-01 | {KH} · App + Backend | {dữ liệu vào → kết quả} | BRULE-ATP-xx · R-NN | F-GD{n}-02 | SOW-01 · FL-01 · FR-ATP-01 |

## 8. Yêu cầu phi chức năng [Lõi]

### 8.1 Hiệu năng

| **NFR** | **Nhóm** | **Yêu cầu đo được (kèm cách đo)** | **Áp cho** | **Nguồn** |
| --- | --- | --- | --- | --- |
| NFR-ATP-10 | Performance | {p95 < … giây; đo … lần trên môi trường …} | {F-GD{n}-xx} | SOW-61 |

### 8.2 Bảo mật và quyền riêng tư

| **NFR** | **Nhóm** | **Yêu cầu đo được (kèm cách đo)** | **Áp cho** | **Nguồn** |
| --- | --- | --- | --- | --- |
| NFR-ATP-01 | Security | {…} | {…} | SOW-60 |

### 8.3 Kiến trúc tích hợp và nền tảng

- **Nền tảng client:** Android; phiên bản tối thiểu và target API chốt ở ADR-E{xx}.
- **Phát hành:** Google Play bắt buộc — closed testing, chính sách quyền riêng tư, khai báo an toàn dữ liệu (xem F-GD{n}-{nn}).
- **Dịch vụ ngoài chỉ gọi từ Backend** (trừ đăng nhập Google và bản đồ hiển thị phía App) — theo ADR-E.
- **Giao diện:** ngôn ngữ {tiếng Việt}; {quy ước trạng thái ngoại lệ: offline / lỗi API / dữ liệu trống}.

### 8.4 NFR khác (tuân thủ, dữ liệu, đồng thời, khôi phục)

| **NFR** | **Nhóm** | **Yêu cầu đo được** | **Áp cho** | **Nguồn** |
| --- | --- | --- | --- | --- |
| NFR-GD{n}-01 | Compliance | {…} `[chờ xác nhận — Q-xx]` | {…} | {BRD §14} |

## 9. Data entities và lifecycle (mức nghiệp vụ) [Mở rộng]

| **Entity** | **Thuộc tính chính** | **Quan hệ** | **PII / nhạy cảm** | **Nguồn** |
| --- | --- | --- | --- | --- |
| {Tài khoản} | {…} | {…} | {email: PII} | {FR-ATP-xx} |

**Lifecycle — {Entity}**

| **Từ → tới** | **Kích hoạt** | **Tầng** |
| --- | --- | --- |
| {— → Trạng thái 1} | {…} | sourced / `[derived]` |

## 10. Integration points [Mở rộng]

| **INT** | **Hệ thống ngoài** | **Chiều** | **Dữ liệu trao đổi** | **Sẵn sàng** | **Fallback (nguồn)** | **ADR** | **Nguồn** |
| --- | --- | --- | --- | --- | --- | --- | --- |
| INT-01 | {Dịch vụ AI} | {Hai chiều} | {…} | {chưa rõ — chọn trước dd/mm} | {SOW §9} | ADR-E{xx} | SOW §9.1 |

## 11. Business rules và edge cases [Mở rộng]

**Rule từ BRD (sourced):** BRULE-ATP-{liệt kê mã áp dụng cho giai đoạn}.

**Rule tầng PRD**

| **Mã** | **Rule** | **Áp cho** | **Tầng · Nguồn** |
| --- | --- | --- | --- |
| R-01 | {…} | {F-GD{n}-xx} | `[derived]` — {căn cứ} |

**Edge case:** {…}

## 12. Sơ đồ luồng (Core User Journeys) và UX [Lõi]

{Quy ước giao diện/design: tham chiếu `afp-design/`, không chép token vào PRD.} Wireframe/design: {link trang afp-design | *[CẦN BỔ SUNG]*}.

**Luồng 1: {tên luồng — vd tạo chuyến đi → nhận phương án → chọn và lưu}**

1. {bước 1}
2. {bước 2}
3. {…}

```mermaid
flowchart LR
  A[{bước}] --> B[{bước}]
```

<!-- HƯỚNG DẪN: 1–3 luồng cốt lõi. Mỗi bước ghi rõ người làm (Người dùng / Hệ thống). Trạng thái ngoại lệ (lỗi dịch vụ ngoài, thiếu dữ liệu) ghi ngay trong luồng. -->

## 13. Release plan [Lõi]

| **Nhóm việc** | **Bàn giao** | **F-GD{n}** |
| --- | --- | --- |
| {Nhóm 1} | {…} | {danh sách} |
| UAT | {26/26 FL · AC BRD 16b · cổng M{n}} | tất cả |

> **Điều kiện tiên quyết.** {điều kiện cứng của giai đoạn: vd mở closed testing sớm, nhà cung cấp được chọn trước khi dựng tích hợp thật …}

**Khi trễ** (SOW §10): chuyển Could ({F-GD{n}-xx}), rồi Should ({F-GD{n}-xx}) sang giai đoạn sau bằng Change Request; không chuyển Must.

**Danh sách UAT — FL → feature chi tiết** (cổng M{n} đếm theo bảng này):

| **FL** | **Tính năng** | **F-GD{n} / NFR** |
| --- | --- | --- |
| FL-01 | {…} | F-GD{n}-01, 02 |

## 14. Rủi ro và câu hỏi mở [Lõi]

| **Mã** | **Rủi ro** | **Tác động** | **Giảm thiểu** |
| --- | --- | --- | --- |
| RISK-ATP-{xx} | {…} | {Cao/Trung bình/Thấp} | {…} |

**Câu hỏi mở**

| **OQ** | **Câu hỏi** | **Block** | **Nguồn gây mơ hồ** | **Trạng thái** |
| --- | --- | --- | --- | --- |
| OQ-{NN} | {…} | F-GD{n}-xx | {mã nguồn mâu thuẫn / im lặng} | mở / **user đã chọn dd/mm/yyyy:** {…} |

> Mã `OQ-NN` dùng chung với `afp-ecosystem/OPEN-QUESTIONS-TRACKER.md`. Task chạm OQ mở thì dừng và hỏi chủ dự án.

## 15. Coverage nguồn ràng buộc (chiều ngược) [Mở rộng]

### 15a. SOW {vX.Y} — mục Giai đoạn {n}

| **Mã SOW** | **Nội dung** | **Được cover bởi** | **Trạng thái** |
| --- | --- | --- | --- |
| SOW-01 | {…} | F-GD{n}-01 | Đã cover / Một phần / Không cover — {lý do} |

### 15b. BRD {vX.Y} — mã Giai đoạn {n}

| **Mã BRD** | **Cover** |
| --- | --- |
| FR-ATP-01 | F-GD{n}-01 |

**Mục chưa cover đầy đủ:** {…}

## 16. Mục điều kiện [Mở rộng]

**Ngoài scope nguồn ràng buộc — chờ xác nhận:** {không có | liệt kê}

| **Mã** | **Đề xuất bổ sung** | **Lý do** |
| --- | --- | --- |
| DX-01 | {…} | {…} |

**Giả định:** {không có giả định ngầm | liệt kê}

## 17. Ghi chú chuyển đổi [Lõi]

> {Chỉ dùng khi bản này thay một bản PRD trước: nêu các điểm cấu trúc khác bản cũ đã được chủ dự án chốt. Bỏ mục nếu là bản đầu.}

## 18. Phản biện và ký [Mở rộng]

| | |
| --- | --- |
| Người soạn | {tên / agent} |
| Người đối trọng | {tên — mặc định Senior PM (P5, `docs/specflow/ROLES-AND-AGENTS.md` §2); khi P5 chưa có tên: agent `Senior Project Manager` + `⚖️ kiêm vai`} |
| Kết luận phản biện | {…} |
| Chủ dự án duyệt | {tên} · {dd/mm/yyyy} — hiệu lực khi PR `(ecosystem) spec(PRD-GD{n})` merge |

---

## Phụ lục A — Delta [Lõi]

<!-- HƯỚNG DẪN: mỗi lần chủ dự án chốt thay đổi sau khi PRD đã merge, thêm MỘT khối Delta ở cuối file (mới nhất trên cùng), rồi vá thân chính và gắn `⟨Δ dd/mm⟩`. Khi hợp nhất vào bản sau, ghi "ĐÃ HỢP NHẤT" ở tiêu đề Delta. Thay đổi phạm vi đã ký đi qua CR (NEW-FEATURE-WORKFLOW.md), không chỉ Delta. -->

### Delta v{X.Y} — {tiêu đề ngắn} · {dd/mm/yyyy}

> **Trạng thái:** {Chờ hợp nhất | ĐÃ HỢP NHẤT}. Chốt bởi {tên} ngày {dd/mm/yyyy}; nguồn: {CR-NNN | DECISIONS.md mục … | OQ-NN}.

**Quyết định:**
1. {…}

**Feature/AC điều chỉnh:** {F-GD{n}-xx — AC-Fxx.k mới/sửa}

**Ảnh hưởng:** {BRD/SOW cần cập nhật · hệ khác · CASCADE-ALERTS}

## Phụ lục B — Tra nhanh cho team [Lõi, tuỳ chọn]

<!-- HƯỚNG DẪN: bản tra nhanh các màn/tính năng của nhóm việc đang chạy, các blocker còn mở, mốc. Chỉ liệt kê, không nhắc lại AC. Bỏ phụ lục nếu không cần. -->

| **Hạng mục** | **Nội dung** |
| --- | --- |
| Màn hình | {danh sách màn theo `afp-design/`} |
| Blocker còn mở | {OQ-NN · Q-NN} |
| Mốc gần nhất | {dd/mm — …} |
