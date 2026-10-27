# Quy trình SpecFlow — AI Travel Planner (ATP)

> Trả lời 3 câu: **bắt đầu từ đâu**, **đi qua những bước nào**, **khi có thay đổi thì vào lại từ chỗ nào**.
> Đây là quy trình làm việc của riêng ATP. Mọi thư mục, mã định danh và ví dụ lấy từ chính repo `travel-spec`.
> Mâu thuẫn giữa các tài liệu quy trình: dòng mới nhất trong `afp-ecosystem/progress/DECISIONS.md` thắng, rồi tới file này, rồi các file chuyên đề (`NEW-FEATURE-WORKFLOW.md`, `TRACEABILITY.md`, `../HARNESS-GUIDE.md`). Riêng vai và người đối trọng chỉ ghi ở `ROLES-AND-AGENTS.md`.
> v3.0 · 27/10/2026 · thay v2.1: viết thành quy trình độc lập của ATP (§2 thành cấu trúc repo, §14 thành quyết định thiết kế riêng); luật, số mục và thứ tự ưu tiên nguồn giữ nguyên · Sửa 27/10: §12 vai PM theo ROLES v1.5 (DECISIONS 27/10); §5, §14 ghi D2 đã xác nhận 26/10 · Chủ dự án: Sang

> **Nguyên tắc gốc:** *«Hồ sơ đổi trước — mã đổi sau — và mọi thứ để lại vết.»*
> **Câu duy nhất cần nhớ:** *«Thảo luận thì tự do — thực thi thì qua lệnh.»*

---

## 1. Toàn cảnh

```mermaid
flowchart TD
    EP["📕 PRD ecosystem<br/>Docs-BA (BRD · Feature List · SOW · Master Plan)<br/>+ afp-ecosystem/prd/ECOSYSTEM-PRD.md<br/>feature list HIGH-LEVEL (FL-xx)"]
    M["📘 PRD cột mốc = PRD giai đoạn<br/>afp-ecosystem/prd/PRD-GDn.md<br/>đã gồm feature list CHI TIẾT (F-GDn-xx) — 1 file"]
    DS["🎨 Design spec<br/>afp-design/{app,web}/MASTER + pages/"]
    DG["🖌️ Design (design agent / Figma)"]
    EX["📦 Export vào repo<br/>afp-design/{app,web}/exports/{board,screens}/"]
    G{"🚦 CỔNG — đủ 3 điều kiện?"}
    LA["🔌 Làn A · Backend TL<br/>api-contracts/*.md + registry"]
    LB["📗 Làn B · TL từng hệ<br/>PRD hệ → TASK (dev) + test case (QA) cùng lúc"]
    I["⚙️ Các hệ chạy task<br/>/implement-task"]
    D["🚀 Dev deploy (staging / bản AAB thử)"]
    Q["🧪 QC test theo từng feature (Done Feature)"]
    R["📱 Google Play: closed testing → production"]

    EP -->|"chia cột mốc"| M
    M --> DS --> DG --> EX --> G
    M --> G
    DS --> G
    G -->|"mở cổng"| LA & LB
    LA --> I
    LB --> I --> D --> Q --> R
```

| Chặng | Gồm | Ai chủ trì |
|---|---|---|
| **① Chuẩn bị** | PRD ecosystem → chia cột mốc (PRD-GDn) → design spec → design → export vào `afp-design/` | Chủ dự án + BA/PM · Design |
| **② Triển khai** | Mở cổng → API contract ‖ PRD hệ + task + test case → các hệ chạy task | TL từng hệ |
| **③ Nghiệm thu** | Dev deploy → QC theo từng feature → UAT cổng M1/M2/M3 → Google Play | QA + Chủ dự án |

"Song song" nghĩa là contract chạy **cùng lúc** với PRD hệ + task + test case, không chờ nhau. Task và test case sinh **cùng một lúc** từ cùng một nguồn; test case không chờ dev code xong.

---

## 2. Cấu trúc repo và từ vựng

`travel-spec` là **một repo spec cho cả dự án**: 4 người + agent, review ở một chỗ, đổi contract thấy ngay trong PR. Mã chạy nằm ở hai repo riêng, chỉ thực thi spec đã merge (§11).

```text
travel-spec/
├── Docs-BA/          BRD · Feature List · SOW · Master Plan — chủ dự án ký
├── afp-ecosystem/    "Hiến pháp": prd · api-contracts · ecosystem-adrs · cr · progress
├── afp-backend/      Hệ máy chủ + AI + trang web
├── afp-app/          Hệ ứng dụng di động (Flutter, phát hành Android trước)
├── afp-design/       Design spec + export: app/ · web/
├── docs/             Quy trình (specflow/) và HARNESS-GUIDE
└── .claude/          Agent, skill dùng chung ở gốc (BA, review, research)
```

Mỗi hệ (`afp-backend`, `afp-app`) có cùng cấu trúc: `CLAUDE.md` · `.claude/{rules,skills,commands,agents,settings.json}` · `docs/specs/{PRD,architecture,TEST_PLAN,tasks/}` · `docs/progress/` · `sprints/` · `scripts/`.

| Khái niệm trong quy trình | Trong ATP | Ghi chú |
|---|---|---|
| Nghiệp vụ gốc | `Docs-BA/` (L0 đã ký) + `afp-ecosystem/prd/ECOSYSTEM-PRD.md` | Hai tầng — §14 D1 |
| PRD cột mốc | `PRD-GD1.md` → cổng M1 · `PRD-GD2.md` → M2 · `PRD-GD3.md` → M3 | Một tài liệu, feature list chi tiết nằm trong đó |
| Hệ | `afp-backend` (máy chủ + AI + web) · `afp-app` (ứng dụng) | Chung cấu trúc harness |
| Design layer | `afp-design/app/` · `afp-design/web/` | Gom một chỗ — §14 D3 |
| Repo code | `travel-backend` (Spring Boot) · `travel-connect` (ứng dụng) | Đọc spec từ `travel-spec`, không tự viết spec — §11 |
| Tiền tố PR | `(backend)` · `(app)` · `(ecosystem)` · `(design)` · `(ba)` | `TRACEABILITY.md` §4 |

---

## 3. Tầng tài liệu và nguồn chân lý

| Tầng | Tài liệu | Ở đâu | Ai sửa | Kiểu |
|---|---|---|---|---|
| Ecosystem | BRD · Feature List · SOW · Master Plan | `Docs-BA/` | Chủ dự án (BA soạn) | Sống — đổi qua phiếu CR |
| Ecosystem | ECOSYSTEM-PRD (hệ nào làm phần nào) | `afp-ecosystem/prd/` | BA/PM | Sống — ghi `⟨Δ ngày⟩` + nguồn |
| Cột mốc | PRD-GD1/2/3 (gồm feature list chi tiết) | `afp-ecosystem/prd/` | BA/PM | Sống — ghi `⟨Δ ngày⟩` + nguồn |
| Kỹ thuật xuyên hệ | ADR-E (stack, nhà cung cấp) | `afp-ecosystem/ecosystem-adrs/` | Sang + TL hệ bị chạm | Append — đảo quyết định = ADR mới |
| Design | Design spec (MASTER + pages) · export | `afp-design/` | Designer / UI agent | Đổi design = sửa spec trước |
| Hệ | API contract + registry | `afp-ecosystem/api-contracts/` | Backend TL (provider) | Version + changelog + `CASC-E` |
| Hệ | PRD hệ · architecture · TEST_PLAN | `afp-{app,backend}/docs/specs/` | TL hệ | Sống |
| Task | TASK-NNN · test case | `afp-{app,backend}/docs/specs/tasks/` · TEST_PLAN | TL hệ / dev / QA | **Đóng băng sau khi ship** |

**Thứ tự ưu tiên khi mâu thuẫn:** `afp-ecosystem/progress/DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK.
Feature List là **nguồn phạm vi** (feature nào, giai đoạn nào). BRD là **nguồn quy tắc và tiêu chí nghiệm thu**.

---

## 4. Feature — đơn vị nhỏ nhất

Hai câu hỏi để cắt feature:

1. Đã gắn với **đúng 1 hệ** (app / backend-web / AI) và **1 người dùng** chưa?
2. Khi done, **QA test được ngay** chưa?

```mermaid
flowchart TD
    A["Một tính năng (FL-xx)"] --> Q1{"Đúng 1 hệ<br/>và 1 người dùng?"}
    Q1 -->|"Chưa"| S1["✂️ Tách"] --> Q1
    Q1 -->|"Rồi"| Q2{"Done xong là QA test<br/>được ngay?"}
    Q2 -->|"Chưa"| S2["✂️ Chia nhỏ tiếp"] --> Q2
    Q2 -->|"Được"| OK["✅ Feature chi tiết F-GDn-xx"]
```

- FL-xx ở Feature List là **mức high-level**. PRD giai đoạn tách thành feature chi tiết `F-GDn-xx`, mỗi cái trace về FL-xx + mã BRD.
- Ví dụ: FL-03 *Xoá tài khoản* → `F-GD1-08` xoá trong app (afp-app + backend) và `F-GD1-09` xoá qua trang web (afp-backend, module `web`) — hai feature riêng, hai người dùng khác nhau (người dùng đã đăng nhập / chủ tài khoản qua web).
- Feature đi xuyên suốt: nằm trong PRD-GDn → sinh task → sinh test case → là mốc để QC vào cuộc.

### Done Feature — khi nào gọi QC

**Done Feature = phần backend của chính feature đó xong + phần giao diện của đúng hệ mà feature đó thuộc về xong.**

- Feature đã chia theo hệ nên chỉ dính **một** hệ giao diện — không chờ hệ khác. Feature A xong là QA test A ngay, không chờ feature B.
- Không test sớm khi mới xong một vế (test nửa tính năng = tốn 2 lần công).
- Feature không UI (bộ kiểm ràng buộc, pipeline AI): done = endpoint/pipeline xong + test tự động + chạy được trên bộ chuyến mẫu.
- Feature AI: thêm điều kiện **eval đạt ngưỡng** (`afp-backend/.claude/rules/07-ai-project.md`).

---

## 5. Cổng — 3 điều kiện, thiếu 1 là chưa mở

| # | Điều kiện | Đến từ | Ở đâu trong ATP | Kiểm bằng |
|---|---|---|---|---|
| 1 | **Design spec** | Nhánh design | `afp-design/{app,web}/MASTER.md` + `pages/<page-slug>.md` của các màn thuộc feature | Page spec có dòng Feature trỏ đúng `F-GDn-xx` |
| 2 | **Design đã export vào repo** — 2 dạng: screen board + từng màn | Nhánh design | `afp-design/{app,web}/exports/board/` + `exports/screens/<page-slug>.*` | Dòng `Export` trong page spec không còn "chưa có" |
| 3 | **PRD cột mốc** (đã gồm feature list chi tiết) | Bước chia cột mốc | `afp-ecosystem/prd/PRD-GDn.md` đã **merge vào `main`** | PR `(ecosystem) spec(PRD-GDn)` merged |

Thiếu 1 điều kiện ⇒ chưa viết TASK nghiệp vụ.

**Quy định mở cổng của ATP (chủ dự án xác nhận 26/10 — DECISIONS 26/10):**

- **Cổng mở theo nhóm feature**, không chờ design cả giai đoạn: lịch GĐ1 ngắn, Master Plan G3 cho design song song theo màn. Một nhóm feature (vd luồng AI: F-GD1-10 → 24) mở khi cả 3 điều kiện đúng cho **mọi màn** của nhóm đó.
- **Miễn điều kiện 1+2** cho trang web mẫu tối giản F-GD1-09, F-GD1-36 (PRD-GD1 §7.10) — vẫn có page spec để thống nhất câu chữ.
- **Ngoại lệ có tên:** task nền (scaffold, CI, khung đăng nhập) và spike dữ liệu/AI chạy trước cổng, gắn nhãn `foundation` hoặc `spike`, không mang FR nghiệp vụ.

**Điều kiện kỹ thuật trước khi viết TASK** (không phải điều kiện cổng, nhưng `/task-review` chặn nếu thiếu): ADR-E liên quan ở `Accepted`; task gọi API thì contract đã có version và dòng `registry.md`.

---

## 6. Sau cổng — 2 làn song song

| Làn | Việc | Đầu vào | Đầu ra | Ai |
|---|---|---|---|---|
| **A** | API contract | Feature chi tiết + design | `api-contracts/*.md` (version, changelog) + dòng `registry.md` + `CASC-E` | Backend TL (provider) |
| **B** | PRD hệ | Feature chi tiết | Mục FR-AP-xx / FR-BE-xx trong PRD hệ | TL từng hệ |
| **B** | Task + test case (**cùng lúc**) | PRD hệ (+ contract đã pin) | `TASK-NNN.md` + dòng SP-xx / test case trong TEST_PLAN | TL hệ (task) · QA (test case) |
| — | Thi công | TASK `PASS` `/task-review` | Code + test + journal | Dev + Claude Code |

Contract đã pin ⇒ app chạy bằng mock, không chờ backend (mock-first, ADR-E07).

---

## 7. Vòng đời một TASK (trong thư mục hệ)

```mermaid
flowchart LR
    W["/task-write TASK-NNN<br/>EARS · ≤8h · ≤24 file"] --> R{"/task-review<br/>A–N"}
    R -->|"NEEDS-FIX / BLOCKED"| W
    R -->|"PASS"| S["commit spec(TASK-NNN)"]
    S --> I["/implement-task<br/>test( đỏ → feat( xanh"]
    I --> V{"reviewer subagent<br/>9 mục"}
    V -->|"REQUEST CHANGES"| I
    V -->|"APPROVE"| F["/finish-task<br/>DoD có bằng chứng"]
    F --> PR["PR (tiền tố hệ) → Sang duyệt, merge"]
```

| Bước | Lệnh | Cổng không được bỏ |
|---|---|---|
| Viết phiếu | `/task-write` | AC dạng EARS · ngân sách ≤8h (team nhỏ, phiên agent ngắn) · ≤24 file · ≤6 FR-T · ≤3 endpoint · ≤2 màn; vượt ⇒ tách chain |
| Duyệt phiếu | `/task-review` | Verdict `PASS`; `BLOCKED` chặn thi công |
| Thi công | `/implement-task` | `test(TASK-NNN)` trước `feat(TASK-NNN)`; chỉ đụng file §12 của phiếu |
| Kiểm độc lập | agent `reviewer` | Không tự review code của mình; người duyệt mọi PR là Sang; PR chạm module critical (`ROLES-AND-AGENTS.md` §2) Sang đọc toàn bộ diff |
| Đóng | `/finish-task` | Test · build · coverage (≥70% toàn hệ, ≥85% logic lõi — rule 02 của hệ) · journal · commit prefix — mỗi mục có bằng chứng |
| Sửa lỗi | `/fix-bug` | Phân loại A/B/C **trước** khi sửa |
| Sửa nhỏ | `/tweak` | Không chạm nghiệp vụ, schema, API, auth |

Hook `hook-guard-spec-edit.sh` nhắc *"Đang sửa file spec"* mỗi khi có người sửa `docs/specs/` ⇒ đang ngoài nghi thức: sửa spec chỉ qua `/task-write`, `/new-spec` hoặc sửa lỗi loại B (commit `spec(` riêng); sửa code chỉ qua `/implement-task`, `/fix-bug` hoặc `/tweak`. Hook hiện là stub — cảnh báo, chưa chặn (`../HARNESS-GUIDE.md` §4).

**Chạy song song:** mỗi người tối đa 3 task cùng lúc, mỗi task một git worktree của repo code và một phiên Claude Code. Hai task chạm cùng một file thì không chạy song song (`bash .claude/skills/_shared/task-collision.sh`). Giới hạn này để người còn đọc diff thật.

---

## 8. Thang thay đổi L1–L4 (hard rule)

> 🔑 Hỏi từ trên xuống, **dừng ở câu "Có" đầu tiên** — rồi chạy lại từ nấc đó xuống hết. *Hotfix là ngoại lệ.*

```mermaid
flowchart TD
    S["Có thay đổi"] --> Q1{"Thêm/bỏ tính năng khỏi cột mốc,<br/>đổi phạm vi, quy tắc nghiệp vụ<br/>hoặc tiêu chí nghiệm thu đã ký?"}
    Q1 -->|"Có"| E1["🔴 L1 · Docs-BA (qua CR) → PRD-GDn"]
    Q1 -->|"Không"| Q2{"Thêm màn / đổi luồng màn / bố cục?"}
    Q2 -->|"Có"| E2["🟠 L2 · Design spec → design → export"]
    Q2 -->|"Không"| Q3{"Đổi quy tắc nghiệp vụ một hệ<br/>hoặc API contract?"}
    Q3 -->|"Có"| E3["🟡 L3 · PRD hệ (+ contract)"]
    Q3 -->|"Không"| E4["🟢 L4 · Task / test case"]
```

| Nấc | Chạm gì | Ví dụ ATP | Chạy lại |
|---|---|---|---|
| 🔴 **L1** | Docs-BA / ECOSYSTEM-PRD → PRD-GDn | Đổi cách xếp hạng phương án theo ngân sách (BRULE-ATP-17); dời F-GD1-25, 29, 30 (Could) từ GĐ1 sang GĐ2 khi chạm ngưỡng cắt (§16) | Toàn bộ chuỗi phía dưới |
| 🟠 **L2** | Design spec → design → export | Thêm một màn giữa `plan-generating` và `plan-compare` | Design → cổng → PRD hệ → task + test case |
| 🟡 **L3** | PRD hệ (+ API contract) | Đổi cách làm tròn dự phòng chi phí ở backend (OQ-19); thêm phản hồi lỗi vào `account-api` (CASC-E-008) | PRD hệ → contract bump + `CASC-E` → task + test case → chạy task |
| 🟢 **L4** | Task / test case | Đổi chữ trên nút ở `trip-form`, đổi màu | Chỉ task + test case liên quan |

Ba điểm dễ sai: chọn nấc theo **mức ảnh hưởng**, không theo **loại thay đổi** (thêm màn → L2, đổi màu nút → L4) · vào nấc thấp rồi phát hiện nấc trên cũng đổi = làm lại từ đầu · vào nấc quá cao tốn công thừa — không chắc thì hỏi trước.

---

## 9. Khi có yêu cầu mới / spec sai — chọn đúng 1 trong 3 lối

| Tình huống | Lối | Ai khởi động | Ghi ở đâu |
|---|---|---|---|
| Thêm/đổi tính năng ngoài FR đã chốt | **A — Phiếu CR** | PM/BA | `afp-ecosystem/cr/CR-NNN-<slug>.md` → kết cục vào `DECISIONS.md` |
| Đang thi công phát hiện spec sai/thiếu | **B — Lỗi loại B** | Dev/QA đang giữ làn | `{hệ}/docs/progress/BLOCKERS.md` nhãn **B** |
| Sự cố môi trường thật | **C — Khẩn cấp** | Dev on-call + TL | journal + `DEPLOYS.md`; trả nợ hồ sơ trong 1–2 ngày |
| Đổi mô tả phiếu **đã thi công xong** | **§2.1 — phiếu mới** | BA + TL | Phiếu mới + banner con trỏ trên phiếu cũ (`git diff` phiếu cũ 0 dòng xoá) |

Câu kiểm nhanh: *màn hình/hành vi này có trace về một FR trong PRD hiện hành không?* Không ⇒ Lối A (kể cả khi design đã vẽ). Có nhưng mô tả sai ⇒ Lối B.
Chi tiết từng bước, luật đóng băng, phân biệt *Type B ngược* với bug: [`NEW-FEATURE-WORKFLOW.md`](./NEW-FEATURE-WORKFLOW.md).

**Cập nhật spec cho Lối A/B:** BA dùng `/new-spec` (đề xuất TASK + delta PRD, chờ duyệt rồi mới commit `spec(...)`), `ba-impact-analysis` (thẩm định tác động) và `gen-dev-prd` (soạn lại PRD hệ khi cấu trúc đổi) — xem `SKILLS.md` §2. Luôn đọc PRD bản mới nhất **từ `main` của repo**, không dùng bản trong trí nhớ hoặc chat cũ. Agent là công cụ, **BA chịu trách nhiệm nội dung**; đề xuất sinh từ design/prototype vẫn phải qua CR.

---

## 10. Độ nặng quy trình — ATP ở mức 🔴 Complex

Độ nặng chọn theo quy mô: Simple (≤5 feature) · Medium (6–15 feature) · Complex (>15 feature, nhiều người, nhiều hệ). ATP: 37 tính năng (40 feature chi tiết GĐ1), 4 người + agent, 2 hệ + design, bắt buộc phát hành Google Play ⇒ **Complex**. Hệ quả:

| Hạng mục | Yêu cầu ở mức Complex | ATP đặt ở |
|---|---|---|
| Skills | Đủ bộ skill thi công + commands | `afp-{app,backend}/.claude/skills/` (16 skill = 12 thi công + 4 hội thoại: `grilling`, `grill-me`, `grill-with-docs`, `domain-modeling`; `INDEX.md`) |
| Progress layer — đủ 6 sổ | `JOURNAL` · `BLOCKERS` · `CASCADE-ALERTS` · `BUGS` · `DEPLOYS` · `DECISIONS` | Hệ: `docs/progress/journal/` (một file một entry) · `BLOCKERS.md` · `bugs/BUG-NNN.md` · `DEPLOYS.md` — Xuyên hệ: `afp-ecosystem/progress/CASCADE-ALERTS.md` · `DECISIONS.md` · `ESCALATION.md` · `SYSTEM-STATUS.md` |
| `sprints/` | Có | `afp-{app,backend}/sprints/` — danh sách việc theo nhóm, không gắn ngày (DECISIONS 24/10) |
| Design layer | Bắt buộc khi có UI | `afp-design/` |

---

## 11. Repo, code và git

- **Chỉ đụng thư mục hệ mình** (`CODEOWNERS`). Sửa thư mục hệ khác ⇒ PR riêng (Sang duyệt).
- **`afp-ecosystem/` là governance zone:** đổi `api-contracts/` = PR riêng nhãn `cascade`, bump version + changelog + `CASC-E`; hệ bị ảnh hưởng ACK ≤24h, breaking ⇒ ACK **trước** merge.
- **Không push thẳng `main`.** Merge = spec có hiệu lực.
- Branch, commit, PR, cấp mã: [`TRACEABILITY.md`](./TRACEABILITY.md) §2, §4. Tóm tắt: branch `{hệ}/{loại}/{slug}` · commit `spec(TASK-NNN): …` riêng, không trộn code · tiêu đề PR mở đầu `(hệ)`, tiền tố chỉ ở tiêu đề PR · thân PR theo `.github/pull_request_template.md` của từng repo.
- **Init Claude Code tại thư mục hệ**, không ở gốc: `cd afp-backend && claude` → `/implement-task TASK-001`.
- **Repo code** (`travel-backend`, `travel-connect`) chỉ chứa mã thực thi spec đã merge. Mã không được đi trước hồ sơ: stack, thư viện, tính năng mới ⇒ ADR/PRD/TASK trước. Nối repo code với harness: chép `.claude/` + `CLAUDE.md` của hệ vào gốc repo code, gắn `travel-spec` làm submodule `specs/` chỉ đọc; mỗi TASK ghim một commit spec (DECISIONS 25/10, ghi vào ADR-E10).
- Khi đóng một nhóm việc hoặc trước mỗi cột mốc: TL cập nhật dòng hệ mình trong `afp-ecosystem/progress/SYSTEM-STATUS.md` (`/sprint-close`).

---

## 12. Trách nhiệm theo vai

| Vai | Trong quy trình |
|---|---|
| **PM** (Senior PM, P5) | Nhận yêu cầu, lập phiếu CR, giữ nhịp 30–60', trình phương án A/B/C, nói thẳng tension timeline, tự kiểm cổng §5, giữ `SYSTEM-STATUS.md` và `ESCALATION.md`. Không ký, không merge, không nghiệm thu — chi tiết ở `ROLES-AND-AGENTS.md` §1 |
| **BA** | Vận hành `/new-spec` và `ba-impact-analysis` cho Lối A/B, chịu trách nhiệm nội dung delta spec, xử lý lỗi loại B, giữ `OPEN-QUESTIONS-TRACKER.md` |
| **TL** | Thẩm định tác động, duyệt stack/thư viện mới; Sang duyệt và merge PR — merge = hiệu lực |
| **Design** | Màn ngoài FR → không vẽ tiếp vào scope, đưa về phiếu CR |
| **Dev** | Chỉ implement TASK có trong repo sau merge; thấy spec sai → Lối B, không tự sửa |
| **QA** | Bám TEST_PLAN delta; cắt phạm vi qua CR thì được, cắt chốt chất lượng thì không |

Ai giữ vai nào, người đối trọng tại từng điểm quyết, agent AI theo người và theo bước: chỉ ghi ở [`ROLES-AND-AGENTS.md`](./ROLES-AND-AGENTS.md) (nguồn duy nhất). Sang kiêm PO + BA + Frontend + UI/UX (vai PM giao Senior PM P5 khi P5 có tên; trước đó Sang kiêm cả PM) ⇒ mọi điểm quyết của Sang **bắt buộc** có đối trọng cố định theo §2 file đó; không có thì ghi `⚖️ kiêm vai`.

---

## 13. Track phát hành Google Play (song song từ nhóm việc Nền)

| Mốc | Xong trước | Việc | Chủ |
|---|---|---|---|
| Tài khoản Play Console + xác minh | Mở closed testing | Tài khoản cá nhân ⇒ bắt buộc closed testing (ADR-E08) | Chủ dự án |
| Chính sách quyền riêng tư + trang xoá tài khoản | Mở closed testing | URL công khai; khai trong Play Console | Backend lane |
| Mở closed testing | Xin production − 14 ngày (muộn nhất M1 − 14 ngày) | Bản khung app (đăng nhập + tạo chuyến đi trên mock), bản sau thay dần; ≥12 người thử (mời dư), liên tục ≥14 ngày | Mobile TL |
| Data safety + nội dung AI | Xin production | Khai chia sẻ dữ liệu với nhà cung cấp AI, bản đồ, email; crash | Chủ dự án + Mobile TL |
| Xin production | Cổng M1 | AAB, target API theo yêu cầu Play hiện hành | Mobile TL |
| Công khai | Cổng M2 | Theo dõi duyệt; phản hồi Google ≤24h | Mobile TL |

Checklist đầy đủ: `afp-app/docs/specs/RELEASE-GOOGLE-PLAY.md`.

---

## 14. Quyết định thiết kế riêng của ATP

Những chỗ quy trình ATP được thiết kế theo hoàn cảnh của dự án. Mỗi dòng có lý do và vết trong `DECISIONS.md`; muốn đổi thì đổi bằng một dòng DECISIONS mới + PR `(ecosystem)`.

| # | Quy tắc của ATP | Lý do | Ghi vết |
|---|---|---|---|
| D1 | Nghiệp vụ gốc **hai tầng**: `Docs-BA/` (BRD · Feature List · SOW để ký) + `ECOSYSTEM-PRD` (phân bổ theo hệ) | Chủ dự án ký L0 trước khi chia giai đoạn | DECISIONS 23/10 |
| D2 | Cổng **mở theo nhóm feature**, không chờ design cả giai đoạn | Lịch GĐ1 ngắn; design song song theo màn (Master Plan G3) | DECISIONS 25/10, Sang xác nhận 26/10 |
| D3 | Design gom ở `afp-design/` chung, không đặt trong từng hệ | Một designer cho cả app và web | DECISIONS 23/10 |
| D4 | TASK **≤8h** | Team nhỏ, phiên agent ngắn | Từ v1.0 |
| D5 | Thêm `ESCALATION.md` và `SYSTEM-STATUS.md` ngoài 6 sổ | Việc cần người quyết xuyên hệ; trạng thái cổng từng hệ | Từ v1.0 |
| D6 | `00-authority.md`: chủ dự án **treo hiệu lực** hard rule #1–#5 có ghi vết; #6–#8 và quy tắc quyền riêng tư không treo được | Chủ dự án kiêm PO | DECISIONS 23/10 |

---

## 15. Luật bắt buộc

**Bốn luật cốt lõi (không treo được):**

1. **PRD chia theo cột mốc.** PRD-GDn là **một tài liệu duy nhất**, đã gồm feature list chi tiết. Feature list ở tầng ecosystem chỉ là tính năng high-level.
2. **Đổi design thì update design spec trước** — trừ sửa nhỏ (chữ, màu) chỉ chạm task.
3. **Thay đổi luôn đi từ nấc cao xuống nấc thấp**, chọn nấc theo mức ảnh hưởng. Bắt buộc, trừ hotfix.
4. **QC test khi Done Feature** = backend phần của feature đó xong + giao diện của đúng hệ đó xong. Không chờ các hệ khác.

**Luật vận hành ATP:**

5. **Spec trong repo là chân lý.** Không code khi chưa có TASK `PASS` và commit `spec(...)` — trừ khi chủ dự án chốt tại chỗ (`00-authority.md`), có ghi vết.
6. **Phiếu task đã ship thì đóng băng** — đổi bằng phiếu mới + con trỏ chuyển tiếp. PRD và contract là tài liệu sống, sửa tại chỗ có `⟨Δ ngày⟩`.
7. **Contract là biên giới giữa app và máy chủ** — không parse field ngoài contract, không tự chế field.
8. **Ledger-first** — quyết định, bug, deploy ghi sổ ngay trong lượt làm, không "ghi sau".

---

## 16. Giai đoạn, cột mốc và nhóm việc

Không chia lịch chi tiết theo ngày hay sprint trong tài liệu của team (DECISIONS 24/10). Mỗi giai đoạn kết thúc ở một cột mốc; trong GĐ1 việc sắp theo **nhóm việc** theo thứ tự phụ thuộc.

| Giai đoạn | Nhóm việc (thứ tự) | Cổng ra |
|---|---|---|
| **GĐ1** | **Nền** (ADR `Accepted`, PRD-GD1 merge, harness audit PASS, scaffold 2 hệ, khung đăng nhập + tạo chuyến đi — task `foundation`/`spike`; chạy thử 1 task trọn vòng §7 bằng task khung backend; mở closed testing bằng khung app) → **Luồng AI** (walking skeleton FL-04→07→13→14→15 trên 1 điểm đến) → **Must còn lại** (mọi Must đạt AC trên môi trường thử) → **Hoàn thiện** (Should/Could, dữ liệu 6 điểm đến, bộ 20 chuyến FL-33, đo p95, xin production) → **UAT** | **M1** |
| **GĐ2** | 6 feature GĐ2 (PRD-GD2 tạo theo luồng §1) | **M2** — công khai Google Play trước mốc này |
| **GĐ3** | 5 feature GĐ3 (sau khi Q-07/08/09/30 chốt) | **M3** |

**Khi trễ:** chuyển Could, rồi Should sang giai đoạn sau bằng phiếu CR — **không chuyển Must**, không nhét im lặng.

**Hạn tính ngược từ M1** — ngoại lệ có tên của quy tắc không ghi ngày ở đầu mục này; ngày cụ thể ở DECISIONS 25/10:

| Hạn | Điều kiện | Không đạt ⇒ |
|---|---|---|
| M1 − 16 ngày | ADR-E01, E02, E06, E07, E08, E10 `Accepted` | Ghi `ESCALATION.md` |
| M1 − 14 ngày | Closed testing đã mở (§13) | Xin production không kịp trước M1 |
| M1 − 11 ngày | Luồng AI chạy đầu–cuối trên 1 điểm đến | CR đợt 1: F-GD1-25, 29, 30 (Could) sang GĐ2 |
| M1 − 7 ngày | Phần backend nhóm Must còn lại xong | CR đợt 2: F-GD1-33, 17, 35 (Should) sang GĐ2 |

Không cắt F-GD1-02, 04 (đăng nhập) và F-GD1-22, 23 (đã nằm trong luồng AI phía backend).

**Đo nhịp:** khi đóng nhóm việc, TL ghi kèm vào `SYSTEM-STATUS.md` ba số: % task `PASS` `/task-review` lần đầu · % PR được `reviewer` APPROVE lần đầu · số lỗi loại B so với lỗi phát hiện sau deploy. Không đo số dòng code hay số giờ.
