# Quy trình Feature Mới — hiu-specs

> **Áp cho ATP (25/10/2026):** bản gốc viết cho HIU, giữ nguyên văn để không trôi khỏi chuẩn. Đọc `hiu-ecosystem/` = `afp-ecosystem/` · `{hệ}` ∈ `afp-backend`, `afp-app` (+ `afp-design`) · "CM hiện hành" = giai đoạn hiện hành (GĐ1 → cổng M1) · tiền tố PR `(backend)`, `(app)`, `(ecosystem)`, `(design)`, `(ba)` · CI `contracts.yml` chưa có — xem `ALIGNMENT-PLAN.md` P2. Bản tóm tắt theo ATP: `WORKFLOW.md` §9.

> **Phạm vi:** mọi yêu cầu tính năng mới hoặc thay đổi requirements phát sinh sau khi spec đã đóng băng cho Cột mốc hiện hành. Áp dụng cho toàn team dự án HIU (PM · BA · Design · Dev · QA).
> **Nguyên tắc gốc (Playbook mục 9):** *«Hồ sơ đổi trước — mã đổi sau — và mọi thứ để lại vết.»*
> **Vị trí đọc thêm:** `nexlab-reference/specflow-generator/knowledge/TEAM-PLAYBOOK.pdf` (mục 9 + 10) · Handbook v1.2 §23 (CR) · §22 (khẩn cấp).
>
> v1.0 · 08/08/2026 · Nexlab

---

## 0. Phân loại trước khi làm gì khác

Nhận yêu cầu → xác định đúng **1 trong 3 lối đi**. Chọn sai lối = mất vết.

| Tình huống | Lối đi | Ai khởi động |
|---|---|---|
| Khách/PO muốn **thêm hoặc đổi tính năng** (ngoài FR đã chốt) | **Lối A — Phiếu CR** (§1) | PM/BA |
| Đang thi công phát hiện **spec sai/thiếu** so với nghiệp vụ thật | **Lối B — Lỗi loại B** (§2) | Dev/QA đang giữ làn |
| **Sự cố môi trường thật** cần sửa nóng | **Lối C — Khẩn cấp** (§3) | Dev on-call + TL |
| Cần đổi mô tả của một **phiếu ĐÃ thi công xong** | **§2.1 — phiếu mới, không sửa phiếu cũ** | BA + TL |

Câu hỏi kiểm tra nhanh: *màn hình/hành vi này có trace về một FR trong PRD hiện hành không?* Không có → Lối A, kể cả khi design đã vẽ đẹp. Có nhưng mô tả sai → Lối B.

---

## 1. Lối A — Feature mới qua phiếu CR (đường chính)

### Bước 1 · Lập phiếu CR — PM/BA · ~15 phút
- Ghi rõ: **cần gì · vì sao · ai yêu cầu · sức ép thời gian** (nói thẳng, không giấu).
- Phiếu đặt tại `hiu-ecosystem/cr/CR-xxx.md` (thư mục + template tạo cùng PR adoption kit này; mẫu: `hiu-ecosystem/cr/CR-TEMPLATE.md`).
- Đặt mã `CR-xxx` nối tiếp, không tái dùng mã cũ. Kết cục phiếu (chọn phương án nào, ai duyệt) ghi thêm vào `hiu-ecosystem/progress/DECISIONS.md` theo lệ hiện hành.

### Bước 2 · Thẩm định — TL + người đối trọng · ~30 phút
- TL đánh giá tác động: hệ nào bị chạm (connect / backend / kiosk / operation / agent-hub / web) · contracts có đổi không · lịch CM hiện hành.
- **Bắt buộc có người đối trọng** (người thứ hai có quyền phản biện) — nếu TL kiêm BA/PM trên item này, chỉ định checker khác để tránh «vừa đá bóng vừa thổi còi».

### Bước 3 · Phương án A/B/C — trình người quyết
- Mỗi phương án kèm **ảnh hưởng lịch · công · rủi ro**. Khách/PO chọn — team không tự quyết thay.
- Feature không kịp Cột mốc hiện hành → nêu thẳng tension timeline, đề xuất đẩy CM sau. **Cấm nhét im lặng vào scope đang chạy.**

### Bước 4 · Duyệt = cập nhật spec qua Generator (chế độ M3)
Sau khi phương án được chọn:
1. BA mở **SpecFlow Scaffold Generator** (Claude Project — setup xem `nexlab-reference/specflow-generator/SETUP-STEPS.md`), khai báo **Mode M3**.
2. **Paste PRD bản mới nhất lấy TỪ REPO** (`{hệ}/docs/specs/PRD.md`) — không dùng bản trong trí nhớ hay bản chat cũ. Spec trong repo là chân lý.
3. Generator trả về: **delta PRD version-bump · TASK mới (format S/M, EARS, ≤16h) · TEST_PLAN delta · reconcile note**. Ảnh hưởng chéo hệ → Generator sinh cascade note cho từng hệ liên quan.
4. BA rà lại output — Generator là công cụ, BA chịu trách nhiệm nội dung.

### Bước 5 · Đưa spec vào repo — branch + PR

**Branch** (theo convention đang chạy trong repo — xem branch list làm mẫu):

| Loại thay đổi | Pattern | Ví dụ thực tế trong repo |
|---|---|---|
| Spec task cho 1 hệ | `{hệ}/spec/task-xxx-<slug>` | `connect/spec/TASK-081-082-083-booking-flows` |
| Cascade sang hệ khác | `cascade/{hệ}/<slug>` | `cascade/backend/task-063-his-schedules` |
| Escalation | `{hệ}/esc-xxx-<slug>` hoặc `{hệ}/esc/<slug>` | `connect/esc-027-content-api-detail-shape` |
| Bug spec | `{hệ}/spec/bug-xxx-<slug>` | `connect/spec/bug-080-no-webview` |
| Việc nền không thuộc hệ nào | `chore/<slug>` | `chore/hard-rule-no-direct-push` |

Trong đó `{hệ}` ∈ `connect · backend · kiosk · operation · agent-hub`. **Website không có lane riêng** — spec liên quan web route theo bản chất việc: AI search / converse / QA stream → `agent-hub`; API scheduling / nội dung phục vụ web → `backend` (đúng như các branch web hiện hành trong repo). Chuẩn thứ tự là `{hệ}/spec/...` — không dùng dạng ngược `spec/{hệ}/...`.

**Commit:** `spec(TASK-xxx): <mô tả ngắn>` — một commit có thể gom nhiều TASK liên quan (`spec(TASK-072 + TASK-059): ...`). Cascade dùng thân commit ghi rõ hệ nguồn.

**PR vào `main`:**
- Tiêu đề = dòng commit chính. Thân PR: link phiếu CR · phương án được chọn · danh sách file spec đổi · hệ bị cascade.
- **Không push thẳng `main`** (luật cứng đã có trong repo). Review qua CODEOWNERS; CI `contracts.yml` phải xanh.
- **Merge = spec có hiệu lực.** Câu chuẩn trong reconcile note: *«hiệu lực sau khi TL commit spec»* — nghĩa là sau merge PR này.

### Bước 6 · Team pull về + thi công
- Mọi thành viên: `git pull` trên `main` trước khi mở phiên làm việc mới — không làm tiếp trên spec cũ.
- Dev nhận TASK mới → mở làn Claude Code trong thư mục hệ tương ứng → `/implement-task TASK-xxx`. Thảo luận tự do — **thực thi thì qua lệnh**.
- QA cập nhật theo TEST_PLAN delta; Design đối chiếu màn mới với FR mới (màn không có FR → quay lại Bước 1, không build).

**Tổng thời gian Lối A cho thay đổi cỡ vừa: 30–60 phút từ phiếu đến phương án — rẻ hơn nhiều so với «nhét đại» rồi trả giá cuối Cột mốc.**

---

## 2. Lối B — Spec sai/thiếu phát hiện khi thi công

1. Làn **DỪNG** đầu việc liên quan. Ghi vào `{hệ}/docs/progress/BLOCKERS.md` nhãn **B**, báo BA ngay.
2. BA sửa hồ sơ **trước** (qua Generator M3 nếu ảnh hưởng cấu trúc, hoặc sửa trực tiếp nếu là lỗi mô tả nhỏ) — kèm **cảnh báo lan truyền** để các làn khác biết (cascade branch nếu chạm hệ khác).
3. Spec merge xong → mã mới được sửa theo. **Tuyệt đối không «vá tạm mã cho chạy»** — đó là cách tạo ra hai sự thật.

## 2.1 · Luật ĐÓNG BĂNG — phiếu đã thi công thì KHÔNG sửa tại chỗ

> **Phiếu đã thi công xong = tài liệu lịch sử.** Nó trả lời câu *"lúc đó đội build theo mô tả nào"*.
> Sửa thân phiếu đã ship là **tự tay tạo ra spec sai**: mô tả một đằng, mã đã chạy một nẻo, và không còn
> cách nào biết bản nào có trước.

⚠️ **Luật này áp cho PHIẾU TASK, không áp cho PRD** *(QĐ anh Kha 23/08)*. PRD là **tài liệu sống** — nó mô tả *hệ thống phải thế nào **hiện nay***, nên sửa tại chỗ được (ghi `⟨Δ ngày⟩` + nguồn); việc truy vết do **change log + git** lo. Phiếu task là **bản ghi lịch sử** của một lượt thi công — nó trả lời *đội đã build theo mô tả nào*, nên phải đóng băng. Cùng lý do: hợp đồng `api-contracts/` cũng sửa tại chỗ được, vì đã có **version + change log** giữ vết.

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

### Ví dụ tham chiếu

`TASK-222` đính chính 3 phiếu đã ship (`TASK-029` · `TASK-030` · `TASK-130`) sau khi PRD eco lên **v2.6**
(`CASC-E-129`): luật đồng bộ trạng thái bác sĩ bị đảo, §F-18/§F-20 đã chốt. Ba phiếu cũ giữ nguyên văn,
chỉ nhận banner.

---

## 3. Lối C — Sự cố môi trường thật

1. Sửa nóng ngay để cứu hệ thống — mỗi thao tác **ghi nhật ký + có mã hồi lui**.
2. Trong 1–2 ngày: **trả nợ hồ sơ** — cập nhật spec, viết kiểm thử chặn tái diễn, ghi JOURNAL.
3. Lối khẩn dùng nhiều lần một tháng = quy trình có lỗ hổng → PM triệu tập họp lại.

---

## 4. Trách nhiệm theo vai (tóm tắt)

| Vai | Trong quy trình feature mới |
|---|---|
| **PM** | Nhận yêu cầu, lập phiếu CR, giữ nhịp 30–60 phút, trình phương án A/B/C, nói thẳng tension timeline |
| **BA** | Vận hành Generator M3, chịu trách nhiệm nội dung delta spec, xử lý lỗi loại B, giữ OPEN-QUESTIONS |
| **TL** | Thẩm định tác động, duyệt stack/thư viện mới (luật cứng số 5); Sang duyệt và merge PR — merge = hiệu lực |
| **Design** | Màn ngoài FR → không vẽ tiếp vào scope, đưa về phiếu CR |
| **Dev** | Chỉ implement TASK có trong repo sau merge; thấy spec sai → Lối B, không tự sửa |
| **QA** | Bám TEST_PLAN delta; khách đòi cắt kiểm thử để kịp hạn → cắt phạm vi qua CR thì được, cắt chốt chất lượng thì không |

---

## 5. Chống lỗi thường gặp

- **Checksum FAILED khi tải package:** 90% do cầm lệch phiên bản — xóa bản cũ, tải lại cả zip + sha256 cùng một nguồn.
- **Cảnh báo `.task-mode đang BẬT`:** đang dở việc thì làm tiếp; phiên trước tắt ngang thì xóa file đánh dấu theo hướng dẫn trên màn hình.
- **Bị chặn TASK-MODE khi nhờ sửa file:** đang ngoài nghi thức — vào lệnh `/implement-task`, `/fix-bug`, `/tweak`.
- **Generator đề xuất từ prototype/design (không phải từ yêu cầu khách):** vẫn đi phiếu CR với options — Generator không có quyền tự thêm scope.
- **Sửa thẳng vào phiếu đã thi công xong «cho gọn»:** đây là cách chắc chắn nhất để đẻ ra spec sai — mô tả một đằng, mã đã ship một nẻo. Luôn đi §2.1: phiếu mới + con trỏ chuyển tiếp. Kiểm nhanh: `git diff` trên phiếu cũ mà có **dòng xoá** ⇒ đã làm sai.
