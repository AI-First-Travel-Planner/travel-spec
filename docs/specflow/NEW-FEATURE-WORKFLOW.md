# Quy trình thay đổi — feature mới · spec sai · sự cố

> Áp dụng cho mọi yêu cầu phát sinh sau khi PRD giai đoạn đã merge. Nguyên tắc gốc: *«Hồ sơ đổi trước — mã đổi sau — và mọi thứ để lại vết.»*
> Chuyển thể từ `hiu-specs/docs/specflow/NEW-FEATURE-WORKFLOW.md` cho ATP. v1.0 · 23/10/2026

## 0. Phân loại trước

| Tình huống | Lối đi | Ai khởi động |
|---|---|---|
| Thêm hoặc đổi tính năng, phạm vi, quy tắc nghiệp vụ, tiêu chí nghiệm thu | **Lối A — Phiếu CR** (§1) | Chủ dự án / BA |
| Đang thi công thấy **spec sai hoặc thiếu** | **Lối B — Type B** (§2) | Dev đang giữ task |
| **Sự cố** trên môi trường thử hoặc bản Play đang chạy | **Lối C — Khẩn cấp** (§3) | Dev + TL hệ |
| Cần đổi mô tả một **phiếu task đã ship** | **§2.1 — phiếu mới** | TL hệ |

Kiểm nhanh: *màn hình hoặc hành vi này trace về một FL-xx và mã BRD đang hiệu lực không?* Không ⇒ Lối A, kể cả khi design đã vẽ. Có nhưng mô tả sai ⇒ Lối B.

## 1. Lối A — Phiếu CR

| Bước | Ai | Việc | Thời gian |
|---|---|---|---|
| 1 Lập phiếu | BA/PM | Copy `afp-ecosystem/cr/CR-TEMPLATE.md` → `CR-NNN-<slug>.md`, mã nối tiếp, không tái dùng. Ghi cần gì · vì sao · ai yêu cầu · sức ép thời gian | ~15' |
| 2 Thẩm định | TL hệ bị chạm + **người đối trọng** | Hệ nào bị chạm, contract đổi không, ảnh hưởng cổng M1/M2/M3 | ~30' |
| 3 Phương án A/B/C | BA/PM trình | Mỗi phương án kèm lịch, công, rủi ro. Phương án C thường là dời sang giai đoạn sau | — |
| 4 Quyết | **Chủ dự án** | Chọn phương án, ghi `afp-ecosystem/progress/DECISIONS.md` | — |
| 5 Cập nhật hồ sơ | BA/PM | Đi theo nấc ở `WORKFLOW.md` §7: L0 (BRD/FL bump version) → L1 → L2 → L3 → L4 | — |
| 6 PR spec | BA/TL | Branch `{hệ}/spec/cr-NNN-<slug>` · commit `spec(CR-NNN): …` · PR tiền tố hệ | — |
| 7 Thi công | Dev | `git pull` → `/implement-task` trên TASK mới | — |

- **Người đối trọng bắt buộc** khi người thẩm định kiêm luôn người đề xuất (team 4 người thường xuyên kiêm vai). Không có người thứ hai ⇒ gọi agent `Senior Project Manager` hoặc `Product Manager` phản biện, dán kết quả vào phiếu.
- **Cấm nhét im lặng vào giai đoạn đang chạy.** Không kịp cổng ⇒ nói thẳng, đề xuất dời.
- Dùng skill `ba-impact-analysis` để soạn bản nháp tác động.

## 2. Lối B — Spec sai khi thi công

1. **Dừng** đầu việc liên quan. Ghi `{hệ}/docs/progress/BLOCKERS.md` nhãn **B**, báo BA.
2. BA sửa hồ sơ **trước** (PRD hệ, contract hoặc task chưa ship), kèm cảnh báo lan truyền nếu chạm hệ khác (`CASCADE-ALERTS.md`).
3. Spec merge xong mã mới sửa theo. **Không vá tạm mã cho chạy** — đó là cách tạo ra hai sự thật.
4. Trong phiên `/fix-bug`: Type B ⇒ commit `spec(...)` trước `fix(BUG-NNN)`.

### 2.1 Luật đóng băng phiếu task

| Trạng thái phiếu | Sửa tại chỗ? | Làm gì |
|---|---|---|
| Chưa thi công | ✅ | Sửa thẳng, ghi `⟨Δ dd/mm⟩` + nguồn |
| Đang thi công | ⚠️ chỉ khi dừng | Đi Lối B |
| **Đã ship** | ⛔ | Tạo **phiếu mới** mang delta (bảng `Bản cũ \| Bản đang chạy`) + **banner con trỏ** đầu phiếu cũ |

Banner là phần **thêm vào**: `git diff` phiếu cũ phải **0 dòng xoá**. Ghi rõ cả phần **vẫn đúng**.
PRD và contract **không** đóng băng — chúng là tài liệu sống, vết do changelog + git giữ.

| Ai sai | Là gì | Đi đâu |
|---|---|---|
| Spec lỗi thời, mã đúng | Type B ngược | Phiếu mới §2.1, không sinh việc code |
| Mã sai so với spec hiệu lực | Bug Type A | `/fix-bug` |
| Mã đúng, spec đúng, đầu ra AI kém | Bug Type C | `/fix-bug` Type C: sửa prompt / ghim model / chạy lại eval |

## 3. Lối C — Sự cố

1. Sửa nóng để cứu — mỗi thao tác ghi nhật ký + có cách hồi lui (SHA, bản AAB trước).
2. Trong 1–2 ngày **trả nợ hồ sơ**: cập nhật spec, test chặn tái diễn, JOURNAL.
3. Dùng Lối C quá 2 lần một tuần ⇒ quy trình có lỗ, chủ dự án họp lại.
4. Bản đã lên Play: hotfix đi qua track closed testing trước khi lên production, trừ lỗi xoá dữ liệu hoặc lộ dữ liệu cá nhân.

## 4. Trách nhiệm

| Vai | Trong quy trình thay đổi |
|---|---|
| **Chủ dự án (PO)** | Quyết phương án CR; chốt tại chỗ theo `00-authority.md` (có ghi vết) |
| **BA/PM** | Lập CR, giữ nhịp 30–60', cập nhật L0/L1, giữ OPEN-QUESTIONS |
| **TL hệ** | Thẩm định tác động, duyệt dependency mới, merge = hiệu lực |
| **Dev** | Chỉ thi công TASK đã merge; thấy spec sai ⇒ Lối B |
| **QA** | Bám TEST_PLAN delta; cắt phạm vi qua CR thì được, cắt chốt chất lượng thì không |
| **Agent AI** | Soạn nháp, phản biện, review — **không quyết**, không tự thêm phạm vi |
