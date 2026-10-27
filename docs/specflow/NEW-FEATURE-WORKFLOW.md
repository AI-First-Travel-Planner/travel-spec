# Quy trình Feature Mới — ATP

> **Phạm vi:** mọi yêu cầu tính năng mới hoặc thay đổi requirements phát sinh sau khi spec đã khoá cho giai đoạn hiện hành (GĐ1 → cổng M1, GĐ2 → M2, GĐ3 → M3). Áp dụng cho cả team ATP: Sang (PO · BA) · P5 (PM) · Thanh Bình · Yến Nhi · Bích Là + agent.
> **Nguyên tắc gốc:** *«Hồ sơ đổi trước — mã đổi sau — và mọi thứ để lại vết.»*
> **Đọc thêm:** `WORKFLOW.md` §8 (thang L1–L4), §9 (chọn lối), §15 (luật) · `TRACEABILITY.md` §4 (branch, commit, PR) · `ROLES-AND-AGENTS.md` §2 (đối trọng) · mẫu phiếu `afp-ecosystem/cr/CR-TEMPLATE.md`.
> v2.0 · 27/10/2026 · thay v1.0: viết lại bằng đường dẫn, mã và ví dụ của ATP; số mục giữ nguyên (§2.1 và §3 được nhiều file khác trích dẫn)

---

## 0. Phân loại trước khi làm gì khác

Nhận yêu cầu → xác định đúng **1 trong 3 lối đi**. Chọn sai lối = mất vết.

| Tình huống | Lối đi | Ai khởi động |
|---|---|---|
| Chủ dự án hoặc người thử closed testing muốn **thêm hoặc đổi tính năng** (ngoài FR đã chốt) | **Lối A — Phiếu CR** (§1) | PM/BA |
| Đang thi công phát hiện **spec sai/thiếu** so với nghiệp vụ thật | **Lối B — Lỗi loại B** (§2) | Dev/QA đang giữ làn |
| **Sự cố môi trường thật** cần sửa nóng | **Lối C — Khẩn cấp** (§3) | Dev on-call + TL |
| Cần đổi mô tả của một **phiếu ĐÃ thi công xong** | **§2.1 — phiếu mới, không sửa phiếu cũ** | BA + TL |

Câu hỏi kiểm tra nhanh: *màn hình/hành vi này có trace về một FR trong PRD hiện hành không?* Không có → Lối A, kể cả khi design đã vẽ đẹp (vd một màn mới trong `afp-design/app/pages/` mà `F-GD1-xx` nào cũng không nhắc tới). Có nhưng mô tả sai → Lối B.

---

## 1. Lối A — Feature mới qua phiếu CR (đường chính)

### Bước 1 · Lập phiếu CR — PM/BA · ~15 phút
- Ghi rõ: **cần gì · vì sao · ai yêu cầu · sức ép thời gian** (nói thẳng, không giấu) và **nấc vào** L1–L4 (`WORKFLOW.md` §8).
- Phiếu đặt tại `afp-ecosystem/cr/CR-NNN-<slug>.md`, copy từ `CR-TEMPLATE.md`.
- Đặt mã `CR-NNN` nối tiếp, không tái dùng mã cũ: `git fetch` rồi `git grep CR-` trên mọi ref trước khi cấp (`TRACEABILITY.md` §2). Kết cục phiếu (chọn phương án nào, ai duyệt) ghi thêm vào `afp-ecosystem/progress/DECISIONS.md`.
- Ví dụ (mã minh hoạ): chạm hạn M1 − 11 ngày mà luồng AI chưa chạy đầu–cuối ⇒ `CR-001-doi-f-gd1-25-29-30-sang-gd2.md` (WORKFLOW §16, CR đợt 1).

### Bước 2 · Thẩm định — TL + người đối trọng · ~30 phút
- TL đánh giá tác động: hệ nào bị chạm (`afp-backend` / `afp-app` / `afp-design`) · contract có đổi không (`api-contracts/registry.md`) · ảnh hưởng cổng M1/M2/M3 hiện hành. Công cụ: skill `ba-impact-analysis`.
- **Bắt buộc có người đối trọng** (người thứ hai có quyền phản biện), theo `ROLES-AND-AGENTS.md` §2: phiếu CR do P5 lập và thẩm định, kể cả khi người đề xuất là Sang. P5 chưa có tên thì Sang kiêm vai: gọi agent `Senior Project Manager` phản biện và ghi `⚖️ kiêm vai` — tránh «vừa đá bóng vừa thổi còi».

### Bước 3 · Phương án A/B/C — trình người quyết
- Mỗi phương án kèm **ảnh hưởng lịch · khối lượng việc · rủi ro**. Chủ dự án chọn — team không tự quyết thay.
- Feature không kịp cột mốc hiện hành → nêu thẳng tension timeline, đề xuất đẩy sang giai đoạn sau. Thứ tự cắt: Could, rồi Should; **không cắt Must** (`WORKFLOW.md` §16). **Cấm nhét im lặng vào scope đang chạy.**

### Bước 4 · Duyệt = cập nhật spec (BA chịu trách nhiệm nội dung)
Sau khi phương án được chọn:
1. BA mở Claude Code **tại thư mục hệ bị chạm** (`cd afp-backend && claude` hoặc `cd afp-app && claude`) và chạy `/new-spec` với yêu cầu đã duyệt. Thay đổi ở tầng ecosystem (`Docs-BA/`, `PRD-GDn`) thì sửa ở gốc repo theo `SKILLS.md` §2.
2. **Đọc PRD bản mới nhất lấy TỪ REPO** (`afp-{hệ}/docs/specs/PRD.md`, `afp-ecosystem/prd/PRD-GDn.md`) — không dùng bản trong trí nhớ hay bản chat cũ. Spec trong repo là chân lý.
3. Đầu ra: **delta PRD** (bump version, ghi `⟨Δ dd/mm⟩` + nguồn) · **TASK mới** (EARS, ≤8h) · **dòng SP-xx / test case** trong `TEST_PLAN.md` · nếu chạm contract hoặc PRD giai đoạn thì thêm dòng **`CASC-E`** cho từng hệ liên quan. Soạn lại PRD hệ khi cấu trúc đổi: skill `gen-dev-prd`.
4. BA rà lại output — agent là công cụ, **BA chịu trách nhiệm nội dung**.

### Bước 5 · Đưa spec vào repo — branch + PR

**Branch** `{hệ}/{loại}/{mô tả}` (`TRACEABILITY.md` §4) — tên lấy từ chính repo:

| Loại thay đổi | Pattern | Ví dụ |
|---|---|---|
| Spec của ecosystem / hệ | `{hệ}/spec/<slug>` | `ecosystem/spec/adr-prd-progress` · `ecosystem/spec/docs-ba-sync` |
| Spec một task | `{hệ}/spec/task-xxx-<slug>` | `backend/spec/task-014-ai-generate` |
| Cascade sang hệ khác | `cascade/{hệ provider}/<slug>` | `cascade/backend/casc-e-008-account-api-v0.2` |
| Escalation | `{hệ}/esc/<slug>` | `backend/esc/esc-001-adr-e02-spring-boot` |
| Bug spec | `{hệ}/spec/bug-xxx-<slug>` | `app/spec/bug-007-budget-format` |
| Việc nền, harness | `{hệ}/chore/<slug>` hoặc `chore/<slug>` | `app/chore/harness-sync` · `backend/chore/harness-sync` · `chore/pr-template-codeowners` |
| Design | `design/<slug>` | `design/app-web-pages-sync` |

Trang web (xoá tài khoản, chính sách quyền riêng tư) thuộc `afp-backend`, module `web` ⇒ dùng `backend/…`, không có lane riêng. Chuẩn thứ tự là `{hệ}/spec/…`, không dùng dạng ngược `spec/{hệ}/…`.

**Commit:** `spec(TASK-014): AI sinh 3 phương án cho 1 điểm đến` — một commit có thể gom nhiều TASK liên quan (`spec(TASK-014 + TASK-015): …`). Cascade ghi rõ hệ nguồn ở thân commit. Spec đổi là commit `spec(` riêng, không trộn code.

**PR vào `main`:**
- Tiêu đề = dòng commit chính, mở đầu bằng tiền tố hệ: `(backend) spec(TASK-014): …`. Thân PR theo `.github/pull_request_template.md`: phiếu nguồn · nấc L1–L4 · file spec đổi · cascade · người duyệt và kết luận agent phản biện · mục **"Cần anh/chị nhìn"** đúng một câu.
- **Không push thẳng `main`.** Review qua `CODEOWNERS`; Sang duyệt mọi PR. Khi CI `contracts.yml` đã chạy (`ALIGNMENT-PLAN.md` P1.4) thì phải xanh.
- **Merge = spec có hiệu lực.** Câu chuẩn: *«hiệu lực sau khi PR này merge»*.

### Bước 6 · Team pull về + thi công
- Mọi thành viên: `git pull` trên `main` trước khi mở phiên làm việc mới — không làm tiếp trên spec cũ.
- Dev nhận TASK mới → mở Claude Code **trong thư mục hệ** → `/implement-task TASK-xxx`. Thảo luận tự do — **thực thi thì qua lệnh**.
- QA cập nhật theo TEST_PLAN delta; Design đối chiếu màn mới với FR mới (màn không có FR → quay lại Bước 1, không build).

**Tổng thời gian Lối A cho thay đổi cỡ vừa: 30–60 phút từ phiếu đến phương án — rẻ hơn nhiều so với «nhét đại» rồi trả giá cuối cột mốc.**

---

## 2. Lối B — Spec sai/thiếu phát hiện khi thi công

1. Làn **DỪNG** đầu việc liên quan. Ghi vào `{hệ}/docs/progress/BLOCKERS.md` nhãn **B**, báo BA ngay.
2. BA sửa hồ sơ **trước** (`/new-spec` nếu ảnh hưởng cấu trúc, sửa trực tiếp nếu là lỗi mô tả nhỏ) — kèm **cảnh báo lan truyền**: chạm contract hoặc PRD giai đoạn thì thêm dòng `CASC-E` và nhánh `cascade/…` để hệ khác biết.
3. Spec merge xong → mã mới được sửa theo. **Tuyệt đối không «vá tạm mã cho chạy»** — đó là cách tạo ra hai sự thật.

## 2.1 · Luật ĐÓNG BĂNG — phiếu đã thi công thì KHÔNG sửa tại chỗ

> **Phiếu đã thi công xong = tài liệu lịch sử.** Nó trả lời câu *"lúc đó đội build theo mô tả nào"*.
> Sửa thân phiếu đã ship là **tự tay tạo ra spec sai**: mô tả một đằng, mã đã chạy một nẻo, và không còn
> cách nào biết bản nào có trước.

⚠️ Luật này áp cho **PHIẾU TASK**, không áp cho **PRD** (`WORKFLOW.md` §15 luật 6). PRD là **tài liệu sống** — nó mô tả *hệ thống phải thế nào **hiện nay***, nên sửa tại chỗ được (ghi `⟨Δ ngày⟩` + nguồn); việc truy vết do **change log + git** lo. Phiếu task là **bản ghi lịch sử** của một lượt thi công — nó trả lời *đội đã build theo mô tả nào*, nên phải đóng băng. Cùng lý do: hợp đồng `api-contracts/` cũng sửa tại chỗ được, vì đã có **version + change log** giữ vết.

| Trạng thái phiếu | Được sửa tại chỗ? | Làm gì |
|---|---|---|
| **Chưa thi công** (chưa ai cầm làn, chưa có PR mã) | ✅ **Được** | Sửa thẳng vào phiếu, ghi `⟨Δ ngày⟩` + nguồn quyết định |
| **Đang thi công** (làn đang cầm) | ⚠️ Chỉ khi làn **DỪNG** | Đi **Lối B** (§2) — BA sửa hồ sơ trước, mã đuổi theo sau |
| **Đã thi công xong** | ⛔ **KHÔNG** | **Tạo phiếu MỚI** mang delta + gắn **con trỏ chuyển tiếp** lên phiếu cũ |

### Khi phải đổi một phiếu đã ship — 3 bước

1. **Tạo phiếu mới** mang toàn bộ delta. Mỗi delta ghi thành bảng **`Bản cũ | Bản đang chạy`**, nêu rõ
   **chỗ nào** trong phiếu cũ (số §, tên AC/FR) bị thay.
2. **Gắn banner con trỏ** lên đầu phiếu cũ: nêu **đúng dòng nào** bị thay và **phiếu nào** thay nó.
   ⚠️ Banner là phần **THÊM VÀO** — `git diff` trên phiếu cũ phải **0 dòng xoá**. Không sửa một chữ
   trong FR · AC · test case của nó.
3. Ghi rõ trong banner cả phần **VẪN ĐÚNG** — người đọc cần biết chỗ nào còn dùng được, không thì họ
   bỏ luôn cả phiếu.

### Phân biệt hai chiều lệch spec ↔ mã

| Ai sai | Là gì | Đi đâu |
|---|---|---|
| **Spec** lỗi thời, **mã đúng** (quyết định sau đã đảo mô tả cũ) | *Type B ngược* | Phiếu mới theo §2.1 này — **không** sinh việc code |
| **Mã** sai so với spec đang hiệu lực | **Bug** | Phiếu bug (`/fix-bug`), **không** phải §2.1 |

Nhầm hai cái này = hoặc sửa mã đang chạy đúng, hoặc để bug sống tiếp dưới danh nghĩa "đính chính tài liệu".

### Ví dụ minh hoạ (giả định — chưa có phiếu nào ship, số TASK chỉ để ví dụ)

Giả sử `TASK-014` (backend, AI sinh phương án cho 1 điểm đến) đã ship với AC-AI-03.1 bản cũ: *lỗi mạng, 5xx hoặc sai schema thì thử lại 1 lần*, còn vòng sửa vi phạm tính lượt riêng. Sau đó chủ dự án chốt (DECISIONS 27/10, ADR-E03 Decision 4): **thử lại và vòng sửa vi phạm dùng chung đúng 1 lượt phụ** trong ngân sách job.

Spec đổi sau khi mã đã chạy ⇒ không sửa `TASK-014`. Làm đúng §2.1:

1. Tạo `TASK-023` mang delta:

   | Bản cũ (`TASK-014`, AC-AI-03.1) | Bản đang chạy (`TASK-023`) |
   |---|---|
   | Thử lại 1 lần khi lỗi mạng/5xx/sai schema; vòng sửa vi phạm có lượt riêng | Thử lại và vòng sửa vi phạm dùng chung 1 lượt phụ; lần đầu lỗi thì không còn lượt sửa, giữ làm phương án thay thế |

2. Gắn banner lên đầu `TASK-014`: *"AC-AI-03.1 bị thay bởi `TASK-023`. Vẫn đúng: mã lỗi `PLANNER_AI_UNAVAILABLE`, lịch trình đã lưu giữ nguyên (AC-F14.4), mọi AC còn lại."* `git diff` trên `TASK-014` chỉ có dòng thêm.
3. Xét mã trước khi giao việc: mã đang chạy khác quyết định mới ⇒ `TASK-023` kèm việc code (spec đổi, mã đuổi theo); mã đã chạy đúng quyết định mới ⇒ đây là *Type B ngược*, `TASK-023` chỉ đính chính hồ sơ và không sinh việc code.

---

## 3. Lối C — Sự cố môi trường thật

1. Sửa nóng ngay để cứu hệ thống — mỗi thao tác **ghi nhật ký + có mã hồi lui** (ghi `DEPLOYS.md` của hệ).
2. Trong 1–2 ngày: **trả nợ hồ sơ** — cập nhật spec, viết kiểm thử chặn tái diễn, ghi journal.
3. Lối khẩn dùng nhiều lần một tháng = quy trình có lỗ hổng → PM triệu tập họp lại (`ALIGNMENT-PLAN.md` P3: Lối C dùng >1 lần trước cổng M1 ⇒ họp lại quy trình).

---

## 4. Trách nhiệm theo vai (tóm tắt)

Đầy đủ ở `WORKFLOW.md` §12 và `ROLES-AND-AGENTS.md`.

| Vai | Trong quy trình feature mới |
|---|---|
| **PM** (P5) | Nhận yêu cầu, lập phiếu CR, giữ nhịp 30–60 phút, trình phương án A/B/C, nói thẳng tension timeline |
| **BA** | Vận hành `/new-spec` và `ba-impact-analysis`, chịu trách nhiệm nội dung delta spec, xử lý lỗi loại B, giữ `OPEN-QUESTIONS-TRACKER.md` |
| **TL** | Thẩm định tác động, duyệt stack/thư viện mới (hard rule #5); Sang duyệt và merge PR — merge = hiệu lực |
| **Design** | Màn ngoài FR → không vẽ tiếp vào scope, đưa về phiếu CR |
| **Dev** | Chỉ implement TASK có trong repo sau merge; thấy spec sai → Lối B, không tự sửa |
| **QA** | Bám TEST_PLAN delta; có yêu cầu cắt kiểm thử để kịp hạn → cắt phạm vi qua CR thì được, cắt chốt chất lượng thì không |

---

## 5. Chống lỗi thường gặp

- **Cảnh báo "Đang sửa file spec" từ hook:** đang ngoài nghi thức. Sửa spec chỉ qua `/task-write`, `/new-spec` hoặc sửa lỗi loại B; sửa code chỉ qua `/implement-task`, `/fix-bug`, `/tweak`.
- **Đề xuất từ prototype/design (không phải từ yêu cầu của chủ dự án hay người thử):** vẫn đi phiếu CR với phương án — agent không có quyền tự thêm scope.
- **Sửa thẳng vào phiếu đã thi công xong «cho gọn»:** cách chắc chắn nhất để đẻ ra spec sai — mô tả một đằng, mã đã ship một nẻo. Luôn đi §2.1: phiếu mới + con trỏ chuyển tiếp. Kiểm nhanh: `git diff` trên phiếu cũ mà có **dòng xoá** ⇒ đã làm sai.
- **Mã đi trước hồ sơ:** thêm thư viện hoặc tính năng GĐ2 vào `travel-backend` khi chưa có ADR/TASK (tiền lệ: ESC-001 — khung `travel-backend` đã có Spring AI, pgvector, WebSocket, FCM trong khi ADR-E02 còn `Proposed` và ghi stack khác, còn WebSocket/FCM thuộc GĐ2). Dừng, ghi `ESCALATION.md`, đợi ADR.
- **Đổi contract mà không có dòng `CASC-E`:** hệ kia không biết để ACK. Mọi PR chạm `api-contracts/` hoặc PRD giai đoạn tạo một dòng trong `CASCADE-ALERTS.md` (mẫu: CASC-E-008).
- **Làm tiếp trên spec cũ vì quên `git pull`:** luôn pull `main` trước khi mở phiên mới (Bước 6).
