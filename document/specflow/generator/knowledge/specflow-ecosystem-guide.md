# SpecFlow Ecosystem Guide — Multi-System / Multi-Repo Projects

> **Dùng cho**: Dự án gồm NHIỀU hệ thống phần mềm trong 1 hệ sinh thái (vd kiểu Grab/Shopee: mobile app khách hàng + web + admin portal + merchant portal + shared backend). Trả lời: cấu trúc repo thế nào, nhiều agent thi công song song ra sao, đồng bộ spec + progress bằng gì.
> **Nguyên lý gốc**: mở rộng P9 (Filesystem-as-memory) và git-as-coordination-bus từ Handbook Phần VII lên cấp ecosystem. Máy/agent/repo không nói chuyện trực tiếp — mọi coordination qua committed files.

---

## 1. Khi nào là Ecosystem (không phải chỉ Complex)

| Signal | Complex đơn lẻ | Ecosystem |
|---|---|---|
| Ứng dụng user-facing | 1 app (dù nhiều module) | ≥2 apps với personas khác nhau (customer app ≠ merchant portal ≠ admin) |
| Repos | 1 repo (monorepo module được) | Nhiều repos, deploy độc lập |
| Teams/agents thi công | 1 team, tuần tự hoặc Agent Teams 1 máy | Nhiều teams/agents SONG SONG trên các hệ khác nhau |
| Release cadence | Chung | Mỗi hệ release độc lập |

Ecosystem ≠ bắt buộc microservices. Backend có thể là 1 monolith phục vụ nhiều frontends — vẫn là ecosystem nếu có ≥2 frontends với vòng đời riêng.

---

## 2. Cấu trúc repo chuẩn: 1 specs-repo + N system repos

```
┌─ ECOSYSTEM SPECS-REPO (trung tâm — "hiến pháp" của hệ sinh thái) ─┐
│  ecosystem/                                                        │
│  ├── ECOSYSTEM-PRD.md          # Vision + system map + cross-      │
│  │                             #   system user journeys            │
│  ├── domain-model.md           # Entities chung: User, Order,      │
│  │                             #   Merchant... — định nghĩa 1 LẦN  │
│  ├── api-contracts/            # ⭐ QUAN TRỌNG NHẤT                │
│  │   ├── auth-api.md           # Contract từng service/API mà      │
│  │   ├── order-api.md          #   >1 hệ dùng: endpoints, schemas, │
│  │   └── ...                   #   error codes, versioning         │
│  ├── design-tokens.md          # Design system chung (nếu share)   │
│  ├── ecosystem-adrs/           # ADRs cấp ecosystem (auth strategy,│
│  │                             #   event bus, multi-tenancy...)    │
│  └── progress/                                                     │
│      ├── SYSTEM-STATUS.md      # Bảng trạng thái từng hệ           │
│      ├── CASCADE-ALERTS.md     # ⭐ Cascade CẤP ECOSYSTEM          │
│      ├── ESCALATION.md         # Escalation cần human xuyên hệ     │
│      └── DECISIONS.md          # Quyết định xuyên hệ               │
└────────────────────────────────────────────────────────────────────┘
         │ mỗi system repo trỏ về (git submodule HOẶC pinned ref)
   ┌─────┼──────────┬─────────────┬──────────────┐
   ▼     ▼          ▼             ▼              ▼
[backend-api]  [customer-app]  [merchant-portal]  [admin-portal]
 scaffold v1.7  scaffold v1.7   scaffold v1.7      scaffold v1.7
 ĐẦY ĐỦ riêng   ĐẦY ĐỦ riêng    ĐẦY ĐỦ riêng       ĐẦY ĐỦ riêng
 (PRD/tasks/    tier riêng      tier riêng         tier riêng
  progress/     agent riêng     agent riêng        agent riêng
  CLAUDE.md)
```

**Nguyên tắc phân tầng spec:**
1. **Ecosystem specs-repo** chứa những gì ≥2 hệ cùng phụ thuộc: domain model, API contracts, design tokens, cross-system journeys, ecosystem ADRs. KHÔNG chứa task/implementation detail của hệ nào.
2. **System repo** là 1 scaffold v1.7 độc lập trọn vẹn — PRD riêng (subset của ecosystem PRD + chi tiết riêng), tasks riêng, progress layer riêng, CLAUDE.md riêng, 27 gates riêng, tier riêng (backend có thể Complex trong khi admin chỉ Medium).
3. **Quy tắc vàng**: hệ A không bao giờ đọc code/spec nội bộ của hệ B — chỉ đọc `api-contracts/` trong ecosystem repo. Contract là biên giới.

**Monorepo có được không?** Được cho ecosystem nhỏ (2-3 hệ, 1 team): mỗi hệ 1 folder với scaffold riêng, ecosystem/ ở root. Nhưng ≥3 teams song song hoặc release cadence khác nhau → multi-repo sạch hơn (CI, permissions, agent isolation).

---

## 3. CLAUDE.md của system repo — kết nối về ecosystem

Mỗi system repo thêm vào CLAUDE.md (vẫn <30 dòng):

```markdown
## Ecosystem context
- Hệ này là {customer-app} trong ecosystem {tên} — xem ecosystem-repo/ECOSYSTEM-PRD.md
- API contracts hệ này CONSUME: ecosystem-repo/api-contracts/{auth,order}-api.md
- API contracts hệ này PROVIDE: {nếu là backend}
- ⚠️ KHÔNG tự sửa api-contracts — thay đổi contract = ecosystem cascade (xem quy trình bên dưới)
```

Rule module bổ sung `.claude/rules/09-ecosystem.md` (universal cho mọi system repo trong ecosystem):
- Trước khi implement TASK đụng API: đọc contract mới nhất từ ecosystem repo (pinned version)
- Phát hiện contract không đủ/sai → DỪNG, tạo escalation, KHÔNG tự chế endpoint
- Không import types/code trực tiếp từ repo hệ khác — chỉ qua published contract/package

---

## 4. Đồng bộ spec: Contract-first + Ecosystem Cascade

### 4.1. Contract versioning
- Mỗi file `api-contracts/*.md` có version header + changelog
- System repos **pin version** contract đang dùng (ghi trong architecture.md): "consume auth-api v1.2"
- Backend implement contract = có TASK riêng với AC là contract compliance; consumers viết test theo contract (contract tests)

### 4.2. Quy trình đổi contract (ecosystem cascade — mở rộng P6)

```
1. Hệ nào cần đổi contract → tạo PR vào ecosystem repo
   (KHÔNG đổi trong repo riêng của mình)
2. PR tự động thêm entry vào ecosystem/progress/CASCADE-ALERTS.md:
   | CASC-E-{NNN} | contract nào | hệ nào bị ảnh hưởng | breaking? |
3. Owner mỗi hệ bị ảnh hưởng ACK trong vòng 48h:
   đánh giá impact → tạo TASK adaptation trong repo mình (nếu cần)
4. Breaking change → BẮT BUỘC human approve (Tech Lead ecosystem)
   + version bump major + backend giữ version cũ song song đến khi
   mọi consumer migrate xong
5. Cascade resolve khi: mọi hệ ACK + adaptation TASKs done + contract
   tests pass ở mọi consumer
```

### 4.3. Domain model & design tokens
Cùng cơ chế: đổi domain-model.md hoặc design-tokens.md = ecosystem cascade. Design tokens có thể publish thành package (npm private) để các frontend consume — token đổi = version bump, không copy-paste.

---

## 5. Đồng bộ progress: SYSTEM-STATUS.md + Coordinator

### 5.1. SYSTEM-STATUS.md (trong ecosystem repo) — cập nhật bởi mỗi hệ lúc sprint-close

```markdown
| System | Tier | Sprint | Velocity | Gate status | Blockers xuyên hệ | Next milestone |
|---|---|---|---|---|---|---|
| backend-api | Complex | 3 | 8/10 | PH-5 | — | staging 15/07 |
| customer-app | Complex | 2 | 6/8 | PH-5 | chờ order-api v1.3 | demo 20/07 |
| merchant-portal | Medium | 1 | 5/5 | PH-4→5 | — | — |
| admin-portal | Medium | chưa start | — | PH-2 | chờ domain-model chốt | — |
```

Quy tắc: `/sprint-close` của mỗi hệ có bước cuối = commit update dòng của mình vào SYSTEM-STATUS.md. Blocker liên quan hệ khác → đồng thời ghi vào ecosystem ESCALATION.md với owner cụ thể.

### 5.2. Nhiều agent thi công song song

- **Trong 1 hệ**: theo chuẩn Handbook — 1 session 1 TASK (P3); Complex tier có thể pilot Agent Teams (Appendix A Handbook) cho ≥3 TASKs độc lập
- **Giữa các hệ**: mỗi hệ có agent(s)/máy riêng, hoàn toàn độc lập, KHÔNG giao tiếp trực tiếp — chỉ qua ecosystem repo (contracts + status + escalation)
- **Fleet mapping** (Handbook §30): mỗi máy office assign 1 system repo; Coordinator đọc SYSTEM-STATUS + CASCADE-ALERTS cấp ecosystem để: phát hiện cascade chưa ACK quá 48h → escalate; phát hiện hệ chờ nhau (deadlock dependency) → báo Tech Lead ecosystem; tổng hợp report xuyên hệ cho leadership

### 5.3. Vai trò mới: Ecosystem Tech Lead
Complex đơn lẻ có Tech Lead; ecosystem cần 1 người own thêm: ecosystem ADRs, approve breaking contract changes, chủ trì resolve cascade xuyên hệ, review SYSTEM-STATUS hàng tuần. Có thể là 1 trong các system Tech Leads kiêm — nhưng phải được nêu tên explicit trong ECOSYSTEM-PRD.md.

### 5.4. Cost model — song song không miễn phí

Nghiên cứu Claude Code architecture (đã thực hiện tại Nexlab) đo được: multi-agent patterns carry **~7× token cost** so với single session. Ecosystem nhiều máy + nhiều agents = chi phí nhân theo cả 2 chiều (số hệ × mức parallel trong mỗi hệ). Quy tắc quyết định:

| Tình huống | Khuyến nghị |
|---|---|
| Hệ nằm trên critical path + deadline cứng | Song song đáng tiền — thời gian đắt hơn token |
| Hệ không chặn ai, không deadline pressure | Tuần tự — 1 agent/hệ, wave sau |
| Trong 1 hệ: TASKs độc lập ≥3 + Complex tier | Cân nhắc Agent Teams (Handbook Appendix A) — đo cost vs velocity trong pilot |
| Trong 1 hệ: TASKs sequential/same-file | Single session — song song vừa đắt vừa conflict |

Coordinator nên track token spend per system trong SYSTEM-STATUS.md (cột Cost) để leadership thấy trade-off bằng số liệu — đúng P10 Evidence over assertion.

**Đòn bẩy giảm chi phí — model routing** (verified 2026): dùng chế độ opusplan (Opus cho planning, tự chuyển Sonnet cho implementation — Sonnet rẻ hơn ~5×) và `CLAUDE_CODE_SUBAGENT_MODEL` để chạy subagents (reviewer, research) trên Sonnet trong khi orchestrator giữ model mạnh. Với fleet: cấu hình này nhân tiết kiệm theo số máy.

---

## 6. Trình tự generate & thi công ecosystem

### 6.1. Generate order (Scaffold Generator theo thứ tự này)

```
1. ECOSYSTEM-PRD.md        — vision, system map, cross-system journeys,
                             persona → system matrix
2. domain-model.md          — entities chung (chốt TRƯỚC mọi hệ)
3. api-contracts/ v1        — contracts giữa các hệ (draft đủ để các hệ
                             thiết kế; refine qua cascade sau)
4. ecosystem-adrs/          — auth strategy, multi-tenancy, event patterns
5. design-tokens.md         — nếu share design system
6. Per-system packages      — theo dependency order, mỗi hệ 1 bộ scaffold
                             đầy đủ (PRD + architecture + tasks + CLAUDE.md
                             + rules 09-ecosystem)
```

### 6.2. Build sequencing đề xuất (điều chỉnh theo dự án)

```
Wave 1: backend-api (contracts implement trước — mọi hệ khác phụ thuộc)
        + admin-portal có thể song song phần không phụ thuộc API mới
Wave 2: customer-app + merchant-portal song song (consume contracts đã có)
Wave 3: tích hợp cross-system journeys + E2E xuyên hệ
```

Nguyên tắc: hệ provide contract đi trước hệ consume ít nhất 1 sprint; consumer có thể start song song bằng mock theo contract (contract đủ chi tiết thì mock được — đó là lý do contract-first).

### 6.3. Gates cấp ecosystem (bổ sung trên 27 gates per-system)

- [ ] ECOSYSTEM-PRD có system map + persona→system matrix + cross-system journeys
- [ ] domain-model.md được mọi system Tech Lead ACK
- [ ] Mọi API giữa các hệ có contract file với version
- [ ] Mỗi system repo có rules/09-ecosystem.md + Ecosystem context trong CLAUDE.md
- [ ] SYSTEM-STATUS.md khởi tạo đủ dòng cho mọi hệ
- [ ] Ecosystem Tech Lead được nêu tên
- [ ] Build sequencing có dependency order explicit

---

## 7. Anti-patterns cấp ecosystem

| AP | Mô tả | Phòng |
|---|---|---|
| AP-E1 Contract drift | Backend đổi API không qua ecosystem repo, consumer vỡ âm thầm | Contract chỉ sống trong ecosystem repo; hooks chặn sửa api-contracts từ system repo |
| AP-E2 Shared-code shortcut | Hệ A import trực tiếp code hệ B "cho nhanh" | Rule 09; chỉ qua contract/published package |
| AP-E3 Spec duplication | Copy domain model vào từng hệ rồi mỗi nơi sửa một kiểu | Domain model chỉ định nghĩa trong ecosystem repo; per-system chỉ extend |
| AP-E4 Status theater | SYSTEM-STATUS không update, Coordinator mù | sprint-close bắt buộc có bước update; Coordinator alert khi status stale >1 sprint |
| AP-E5 Big-bang integration | Các hệ build xong hết mới tích hợp | Wave sequencing + contract tests + mock-first cho consumers |

---
*SpecFlow Ecosystem Guide v1.1 · Nexlab · Companion doc cho SpecFlow Scaffold Generator — mở rộng Handbook v1.2 Phần VII lên cấp ecosystem*
