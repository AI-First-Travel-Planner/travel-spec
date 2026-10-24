# Quy trình SpecFlow — AI Travel Planner (ATP)

> Trả lời 3 câu: **bắt đầu từ đâu**, **đi qua những bước nào**, **khi có thay đổi thì vào lại từ chỗ nào**.
> Dựng theo chuẩn Nexlab SpecFlow (bản tham chiếu: `hiu-specs`), co lại cho team 4 người + agent AI, lịch 5 tuần.
> v1.0 · 23/10/2026 · Chủ dự án: Sang

> **Câu duy nhất cần nhớ:** *«Thảo luận thì tự do — thực thi thì qua lệnh.»*

---

## 1. Toàn cảnh

```mermaid
flowchart TD
    L0["📕 L0 · Nguồn nghiệp vụ<br/>Docs-BA: BRD · Feature List · SOW · Master Plan"]
    L1["📘 L1 · PRD giai đoạn<br/>afp-ecosystem/prd/PRD-GDn.md<br/>(đã gồm feature list chi tiết)"]
    ADR["🧭 ADR-E · Technical Spec<br/>stack + nhà cung cấp"]
    L2["🎨 L2 · Design spec → design → export<br/>afp-design/"]
    G{"🚦 Cổng thi công<br/>(theo từng feature)"}
    C["🔌 L3a · API contract<br/>afp-ecosystem/api-contracts"]
    P["📗 L3b · PRD hệ<br/>afp-app · afp-backend"]
    T["🧩 L4 · TASK + Test case<br/>/task-write → /task-review"]
    I["⚙️ /implement-task<br/>test đỏ → code → reviewer"]
    D["🚀 Deploy env thử / build AAB"]
    Q["🧪 QC theo feature (Done Feature)"]
    R["📱 Google Play: closed → production"]

    L0 --> L1 --> L2 --> G
    L1 --> ADR --> G
    G --> C & P
    C --> T
    P --> T --> I --> D --> Q --> R
```

| Chặng | Gồm | Ai chủ trì |
|---|---|---|
| **① Chuẩn bị** | L0 đã ký → PRD giai đoạn → ADR stack/nhà cung cấp → design theo màn | Chủ dự án + BA/PM |
| **② Triển khai** | Cổng feature mở → contract ‖ PRD hệ → task + test case → thi công | TL từng hệ |
| **③ Nghiệm thu** | Deploy → QC theo feature → UAT cổng giai đoạn → Google Play | QA + Chủ dự án |

---

## 2. Các tầng tài liệu và nguồn chân lý

| Tầng | Tài liệu | Ở đâu | Ai sửa | Kiểu |
|---|---|---|---|---|
| **L0** | BRD · Feature List · SOW · Master Plan | `Docs-BA/` | Chủ dự án (BA soạn) | Sống — đổi qua phiếu CR |
| **L1** | ECOSYSTEM-PRD (toàn cảnh) · PRD-GĐ1/2/3 | `afp-ecosystem/prd/` | BA/PM | Sống — ghi `⟨Δ ngày⟩` + nguồn |
| **L1'** | ADR-E (stack, nhà cung cấp, xuyên hệ) | `afp-ecosystem/ecosystem-adrs/` | Ecosystem TL | Append — đảo quyết định = ADR mới |
| **L2** | Design spec (MASTER + pages) · export | `afp-design/` | Designer / UI agent | Đổi design = sửa spec trước |
| **L3a** | API contract + registry | `afp-ecosystem/api-contracts/` | Backend TL (provider) | Version + changelog + `CASC-E` |
| **L3b** | PRD hệ · architecture · TEST_PLAN | `afp-{app,backend}/docs/specs/` | TL hệ | Sống |
| **L4** | TASK-NNN · test case | `afp-{app,backend}/docs/specs/tasks/` | TL hệ / dev | **Đóng băng sau khi ship** |

**Thứ tự ưu tiên khi mâu thuẫn:** quyết định trong `afp-ecosystem/progress/DECISIONS.md` > L0 > L1 > L3a > L3b > L4.
Feature List là **nguồn phạm vi** (feature nào, giai đoạn nào). BRD là **nguồn quy tắc và tiêu chí nghiệm thu** (BR/FR/NFR/BRULE/AC).

---

## 3. Feature — đơn vị nhỏ nhất

```mermaid
flowchart TD
    A["Một tính năng (FL-xx)"] --> Q1{"Gắn với ĐÚNG 1 bề mặt<br/>(app / web / AI) và 1 người dùng?"}
    Q1 -->|"Chưa"| S1["✂️ Tách"] --> Q1
    Q1 -->|"Rồi"| Q2{"Done xong là QA test<br/>được ngay?"}
    Q2 -->|"Chưa"| S2["✂️ Chia nhỏ tiếp"] --> Q2
    Q2 -->|"Được"| OK["✅ Feature chi tiết<br/>F-GDn-xx"]
```

- Feature List (FL-xx) ở L0 là **mức high-level**. PRD giai đoạn tách thành **feature chi tiết** `F-GDn-xx`, mỗi cái trace về FL-xx + mã BRD.
- Ví dụ: FL-03 *Xoá tài khoản* → `F-GD1-05` xoá trong app (afp-app) và `F-GD1-06` xoá qua trang web (lane backend).
- Thước đo cuối: *done là QA test được ngay*. Không đo bằng ngày công, không đo bằng số màn.

---

## 4. Cổng thi công — theo từng feature

ATP không chờ đủ design cả giai đoạn (Master Plan G3: design làm song song theo màn). Cổng mở **theo feature**:

| # | Điều kiện | Feature có UI | Feature không UI (AI engine, dữ liệu, xoá tài khoản phía máy chủ) |
|---|---|---|---|
| 1 | Feature chi tiết có trong PRD-GĐn, trace FL + BRD, có AC | ✅ bắt buộc | ✅ bắt buộc |
| 2 | ADR stack/nhà cung cấp liên quan ở trạng thái `Accepted` | ✅ | ✅ |
| 3 | Design page spec (`afp-design/{app}/pages/*.md`) | ✅ | — |
| 4 | Design export vào `afp-design/{app}/exports/` | ✅ | — |

Thiếu 1 điều kiện ⇒ chưa viết TASK thi công. **Ngoại lệ có tên:** task nền (scaffold, CI, khung đăng nhập) và spike dữ liệu được chạy trước cổng, gắn nhãn `spike` hoặc `foundation`, không mang FR nghiệp vụ.

**Sau cổng — 2 làn song song:**

| Bước | Đầu vào | Đầu ra | Ai |
|---|---|---|---|
| Thiết kế API contract | Feature chi tiết + design | `api-contracts/*.md` + dòng `registry.md` | Backend TL (provider) |
| PRD hệ | Feature chi tiết | Mục FR-AP-xx / FR-BE-xx trong PRD hệ | TL từng hệ |
| Task + test case | PRD hệ (+ contract đã pin) | `TASK-NNN.md` (FRS 12 mục) · dòng SP-xx trong TEST_PLAN | TL hệ · QA |
| Thi công | TASK PASS `/task-review` | Code + test + JOURNAL | Dev + Claude Code |

Task và test case **sinh cùng lúc từ cùng nguồn**. Contract đã pin ⇒ app chạy bằng mock, không chờ backend (mock-first).

---

## 5. Vòng đời một TASK (trong thư mục hệ)

```mermaid
flowchart LR
    W["/task-write TASK-NNN<br/>ngân sách ≤8h · ≤24 file"] --> R{"/task-review<br/>A–N"}
    R -->|"NEEDS-FIX / BLOCKED"| W
    R -->|"PASS"| S["commit spec(TASK-NNN)"]
    S --> I["/implement-task<br/>test( đỏ → feat( xanh"]
    I --> V{"reviewer subagent<br/>9 mục"}
    V -->|"REQUEST CHANGES"| I
    V -->|"APPROVE"| F["/finish-task<br/>DoD có bằng chứng"]
    F --> PR["PR (tiền tố hệ) → TL merge"]
```

| Bước | Lệnh | Cổng không được bỏ |
|---|---|---|
| Viết phiếu | `/task-write` | Ngân sách ≤8h · ≤24 file · ≤6 FR-T · ≤3 endpoint · ≤2 màn; vượt ⇒ tách chain |
| Duyệt phiếu | `/task-review` | Verdict `PASS`; `BLOCKED` chặn thi công |
| Thi công | `/implement-task` | `test(TASK-NNN)` trước `feat(TASK-NNN)`; chỉ đụng file §12 |
| Kiểm độc lập | agent `reviewer` | Không tự review code của mình |
| Đóng | `/finish-task` | Test · build · JOURNAL · commit prefix — mỗi mục có bằng chứng |
| Sửa lỗi | `/fix-bug` | Phân loại A/B/C **trước** khi sửa |
| Sửa nhỏ | `/tweak` | Không chạm nghiệp vụ, schema, API, auth |

---

## 6. Phase dự án — ánh xạ SpecFlow PH-x sang lịch ATP

| Phase | Lịch ATP | Việc chính | Cổng ra | Người duyệt |
|---|---|---|---|---|
| **PH-0/1** Bài toán + yêu cầu | đến 23/10 | BRD, Feature List, SOW, Master Plan | L0 đã ký | Chủ dự án |
| **PH-2** Kiến trúc | 23–25/10 (G1) | ADR-E stack, AI, bản đồ, dữ liệu địa điểm, email; Technical Spec | ADR `Accepted` | Ecosystem TL + chủ dự án |
| **PH-4** Dựng SDD | 23–25/10 (G1) | Scaffold này; audit harness theo `document/HARNESS-GUIDE.md`; PRD-GĐ1; khung app (đăng nhập, tạo chuyến đi) | Harness audit PASS · PRD-GĐ1 merge | TL từng hệ |
| **PH-3** Design | 26/10 → 05/11, song song theo màn | Design spec + export từng màn của luồng AI trước | Điều kiện 3+4 của cổng feature | TL app + chủ dự án |
| **PH-5** Sprint | Sprint 1–3 (26/10 → 10/11), Sprint 4 (GĐ2), Sprint 5 (GĐ3) | Thi công theo task | Done Feature + QC | TL hệ |
| **PH-6** Phát hành | 26/10 closed testing → 09/11 xin production → trước 19/11 công khai | Track Google Play riêng (§8) | UAT cổng M1/M2/M3 | Chủ dự án |

**Sprint đề xuất (1 tuần, khớp Master Plan):**

| Sprint | Ngày | Mục tiêu đo được |
|---|---|---|
| S0 Nền | 23–25/10 | ADR chốt · PRD-GĐ1 · scaffold 2 hệ chạy · bản khung đăng nhập + tạo chuyến đi |
| S1 Walking skeleton | 26/10–01/11 | Luồng FL-04→07→13→14→15 chạy đầu–cuối trên **1 điểm đến** dữ liệu mẫu; closed testing đã mở |
| S2 Must còn lại | 02–05/11 | Mọi Must GĐ1 đạt AC BRD 16b trên môi trường thử |
| S3 Hoàn thiện | 06–10/11 | Should/Could · dữ liệu 6 điểm đến · bộ 20 chuyến (FL-33) · đo p95 · 09/11 nộp production |
| UAT GĐ1 | 11–12/11 | Biên bản UAT 26 feature → cổng M1 |
| S4 = GĐ2 | 13–19/11 | 6 feature GĐ2 → cổng M2 |
| S5 = GĐ3 | 20–26/11 | 5 feature GĐ3 (sau khi Q-07/08/09/30 chốt) → cổng M3 |

**Khi trễ:** chuyển Could, rồi Should sang giai đoạn sau bằng phiếu CR — **không chuyển Must**, không nhét im lặng.

---

## 7. Khi có thay đổi — chọn nấc theo mức ảnh hưởng

> 🔑 **Vào nấc nào thì chạy lại từ nấc đó xuống hết.** Hỏi từ trên xuống, dừng ở câu "Có" đầu tiên.

```mermaid
flowchart TD
    S["Có thay đổi"] --> Q0{"Đổi phạm vi, mục tiêu, quy tắc nghiệp vụ<br/>hoặc tiêu chí nghiệm thu đã ký?"}
    Q0 -->|"Có"| E0["🟣 L0 · Phiếu CR → BRD/FL"]
    Q0 -->|"Không"| Q1{"Thêm/bớt/đổi feature<br/>của một giai đoạn?"}
    Q1 -->|"Có"| E1["🔴 L1 · PRD giai đoạn"]
    Q1 -->|"Không"| Q2{"Đổi màn / luồng màn / bố cục?"}
    Q2 -->|"Có"| E2["🟠 L2 · Design spec"]
    Q2 -->|"Không"| Q3{"Đổi đặc tả, logic của một hệ<br/>hoặc API contract?"}
    Q3 -->|"Có"| E3["🟡 L3 · PRD hệ / contract"]
    Q3 -->|"Không"| E4["🟢 L4 · Task / test case"]
```

| Ví dụ | Nấc | Chạy lại |
|---|---|---|
| Đổi cách xếp hạng phương án (BRULE-ATP-17) | L0 | CR → BRD → PRD-GĐ → contract → task + test |
| Dời FL-30 từ GĐ1 sang GĐ2 | L1 (qua CR) | PRD-GĐ1 + PRD-GĐ2 → task liên quan |
| Thêm màn so sánh 3 phương án | L2 | Design spec → export → cổng → PRD hệ → task |
| Thêm field `overBudgetAmount` vào response | L3 | Contract bump + `CASC-E` → task app + backend |
| Đổi chữ trên nút | L4 | Task + test case liên quan |

Quy trình chi tiết cho feature mới, spec sai, sự cố: [`NEW-FEATURE-WORKFLOW.md`](./NEW-FEATURE-WORKFLOW.md).

---

## 8. Track phát hành Google Play (chạy song song từ S0)

| Mốc | Hạn | Việc | Chủ |
|---|---|---|---|
| Tài khoản Play Console + xác minh | 25/10 | Loại tài khoản quyết định có phải closed testing (ADR-E) | Chủ dự án |
| Chính sách quyền riêng tư + trang xoá tài khoản | 25/10 (bản đầu) | URL công khai; khai trong Play Console | Backend lane |
| Mở closed testing | 26/10 | ≥12 người thử (mời dư), liên tục tới 09/11 | Mobile TL |
| Data safety + nội dung AI | trước 09/11 | Khai chia sẻ dữ liệu với nhà cung cấp AI, bản đồ, email; analytics/crash | Chủ dự án + Mobile TL |
| Nộp xin production | 09/11 | AAB, target API theo yêu cầu Play hiện hành | Mobile TL |
| Công khai | trước 19/11 | Theo dõi duyệt; phản hồi Google ≤24h | Mobile TL |

Checklist đầy đủ: `afp-app/docs/specs/RELEASE-GOOGLE-PLAY.md`.

---

## 9. Done Feature — khi nào QC vào

**Done Feature = phần máy chủ của feature xong + phần giao diện của đúng bề mặt feature đó thuộc về xong.** Đủ hai vế là gọi QC. Không chờ feature khác.

- Feature không UI (vd AI engine): done = endpoint/pipeline xong + test tự động + chạy được trên bộ chuyến mẫu.
- Feature AI: thêm điều kiện **eval đạt ngưỡng** (rule `07-ai-project.md`).

---

## 10. Luật bắt buộc (tóm tắt)

1. **Spec trong repo là chân lý.** Không code khi chưa có TASK đã `PASS` và commit `spec(...)` — trừ khi chủ dự án chốt tại chỗ (`00-authority.md`), có ghi vết.
2. **Thay đổi đi từ nấc cao xuống nấc thấp**, chọn nấc theo mức ảnh hưởng.
3. **Đổi design thì sửa design spec trước** — trừ sửa nhỏ (chữ, màu) chỉ chạm task.
4. **Phiếu task đã ship thì đóng băng** — đổi bằng phiếu mới + con trỏ chuyển tiếp.
5. **Contract là biên giới giữa app và máy chủ** — không parse field ngoài contract, không tự chế field.
6. **Ledger-first** — quyết định, bug, deploy ghi sổ ngay trong lượt làm, không "ghi sau".
7. **QC theo Done Feature**, không dồn cuối giai đoạn.
