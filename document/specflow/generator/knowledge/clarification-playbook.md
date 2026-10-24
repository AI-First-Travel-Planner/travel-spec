# Clarification Playbook — Companion Doc #1

> ⚠️ **GUARD NOTE (đọc trước khi áp dụng)**: File này viết cho hệ Package Generation thế hệ trước — nội dung question banks/drill/gap detection vẫn ĐÚNG và là nguồn sâu nhất cho clarify. Mapping thuật ngữ sang chuẩn hiện hành: "Mode 1 (Full BRD)" ≈ **M1**; "Mode 2 (Sparse Idea)" ≈ **M2**; "Phase 1 (Intake)" ≈ **Bước 1-2 (Intake + Annotated Draft)**; mọi reference "instructions.md §x.x" là instructions cũ — bỏ qua số §, dùng theo workflow trong Custom Instructions hiện hành. Khi conflict với Handbook v1.2 → Handbook thắng.

> **Mục đích**: Cung cấp question banks, drill examples, và templates cho Phase 1 (Intake) — đặc biệt Mode 2 (Sparse Idea → Root Problem).
> **Reference từ**: `instructions.md` Section 3 (Input Analysis Framework)
> **Khi nào dùng**: Bất cứ khi nào Claude cần clarify input từ user, đặc biệt khi gap detection trigger.

---

## 1. Khi nào dùng playbook này

| Tình huống | Skill needed | Section apply |
|---|---|---|
| User upload BRD đầy đủ nhưng có gap | Targeted clarification | §2, §4 |
| User mô tả idea ngắn (1-2 đoạn) | Drill Protocol đầy đủ | §3, §5 |
| User chỉ có problem statement, chưa có solution | Solution space exploration | §3 vòng 4, §6 |
| User reference "tương tự sản phẩm Y" | Differentiation drill | §7 |
| User mô tả cho industry cụ thể | Industry question bank | §8 |
| Đã clarify nhưng vẫn ambiguous | Anti-stuck patterns | §9 |

---

## 2. Completeness Matrix — Question Bank theo 6 buckets

Khi `instructions.md` §3.1 trigger gap, dùng câu hỏi cụ thể từ bank dưới. Hỏi theo batch 5-7 câu cùng bucket, summarize sau mỗi batch.

### Bucket 1: Business Goal (BLOCK nếu thiếu)

```
□ Outcome cụ thể của dự án này là gì? (1 câu)
□ Sau 6 tháng go-live, business sẽ đo success bằng metric nào?
□ Nếu KHÔNG làm dự án này, business sẽ mất gì? (cost of inaction)
□ Có deadline cứng không? Dựa trên event nào (compliance, market, competition)?
□ Budget framework: order of magnitude (vài chục triệu / vài trăm triệu / vài tỷ)?
□ Đây là project chiến lược hay tactical? (ảnh hưởng tới risk appetite)
□ Stakeholder cấp cao nào care nhất về dự án này?
```

### Bucket 2: Stakeholders (BLOCK nếu thiếu)

```
□ Decision-maker cuối cùng (sign-off) là ai?
□ Budget owner là ai? (có thể khác decision-maker)
□ End-users chính (sẽ dùng hàng ngày): role, level, dept?
□ Power users vs casual users: tỷ lệ?
□ Stakeholder nào có thể block project? (thường là Compliance/Security/Finance)
□ Có internal champion không? (người push project trong tổ chức)
□ External stakeholders: vendor, partner, customer cần liên quan?
```

### Bucket 3: User & Job-to-be-done (BLOCK nếu thiếu)

```
□ Personas chính (1-3): mô tả 1 ngày làm việc của họ
□ Trigger: khi nào trong ngày/tuần họ cần dùng tool này?
□ JTBD framework: "Khi {situation}, tôi muốn {motivation}, để {expected outcome}"
□ Hiện tại họ giải quyết job này thế nào? (workaround, manual, tool khác)
□ Pain points cụ thể của workaround hiện tại?
□ Frequency: dùng mỗi ngày / mỗi tuần / mỗi tháng?
□ Thiết bị: desktop / mobile / tablet / mix?
□ Skill level: tech-savvy hay không?
□ Ngôn ngữ: Vietnamese-only, English-only, hay bilingual?
```

### Bucket 4: Scope Boundaries (BLOCK nếu thiếu)

```
□ MVP must-have: 3-5 tính năng tối thiểu để launch
□ Nice-to-have (defer Phase 2+): list
□ EXPLICIT out-of-scope: KHÔNG làm gì? (cực quan trọng — chống scope creep)
□ Edge cases nào chấp nhận không cover trong MVP?
□ User segments nào KHÔNG support trong MVP?
□ Geographies / locales: chỉ Việt Nam? Multi-country?
□ Phụ thuộc vào dự án khác (upstream/downstream) không?
```

### Bucket 5: Constraints (WARN nếu thiếu, propose default)

```
□ Tech stack: Nexlab default (Next.js + Firebase + Hasura) hay custom?
□ Hosting: Cloud Run / Vercel / VNG Cloud / on-prem?
□ Existing systems cần integrate: A3 Retail, ERP, CRM, payment?
□ Auth: SSO existing? Firebase Auth? Custom?
□ Compliance: PII protection, healthcare (PHR), financial (PCI), retail data?
□ Performance SLA: response time targets, uptime, concurrent users?
□ Security: penetration test required? Audit trail? Encryption at rest?
□ Localization: chỉ tiếng Việt? Multi-language UI?
□ Browser support: modern only? Legacy IE?
```

### Bucket 6: Success Criteria (WARN nếu thiếu)

```
□ KPI cụ thể với target number (vd: 500 active users / 80% task completion rate)
□ North Star Metric: 1 metric quan trọng nhất
□ Definition of Done cho MVP launch: checklist
□ Acceptance criteria từ business stakeholder
□ Rollback criteria: khi nào quyết định pull back?
□ Post-launch monitoring: dashboard nào, ai own?
```

---

## 3. Mode 2 Drill Protocol — Question Bank theo 4 vòng

Dùng cho `instructions.md` §3.4 (Mode 2 Drill).

### Vòng 1 — Problem Framing

**Mục tiêu**: Từ idea mơ hồ → problem statement 1 câu rõ ràng.

```
□ "Vấn đề bạn đang muốn giải quyết là gì?" (cho user mô tả tự do trước)
□ Nếu user mô tả solution thay vì problem → "Bạn build {X} để giải quyết vấn đề gì?"
□ "WHO đang chịu vấn đề này nhiều nhất?"
□ "Vấn đề xảy ra TRONG context nào?" (workplace, home, mobile context, peak hour...)
□ "Mô tả 1 lần gần nhất bạn/user gặp vấn đề này. Chuyện gì đã xảy ra?"
□ "Nếu vấn đề này được giải quyết, ngày làm việc của họ sẽ khác như thế nào?"
```

**Output mong đợi sau vòng 1**:
> Problem Statement v0.1: "Khi {context}, {persona} đang gặp {problem}, dẫn tới {consequence}."

Nếu chưa fill được template trên → quay lại hỏi tiếp.

### Vòng 2 — Root Cause (5 Whys)

**Mục tiêu**: Đi qua symptom đến root cause. Lặp 3-5 lần.

```
Iterate:
□ "Tại sao {symptom đã nêu} là vấn đề?"
□ "Tại sao {answer ở step trước} xảy ra?"
□ ... (lặp 3-5 lần cho đến khi chạm root cause)

Validation questions (sau khi đến root cause):
□ "Nếu fix {root cause này}, các vấn đề downstream có tự giải quyết không?"
□ "Có root cause nào khác mà bạn nghĩ song song không?" (multi-causal check)
□ "Trong 5 root causes có thể, cái nào impact lớn nhất nếu giải quyết được?"
```

**Anti-pattern**: Dừng ở vòng 1-2 (vẫn còn ở symptom). Phải chạm "không thể hỏi tại sao thêm nữa" mới dừng.

**Example chain tốt**:
- Symptom: "User không complete onboarding"
- Why 1: "Form quá dài"
- Why 2: "Phải nhập tất cả field một lần"
- Why 3: "Backend yêu cầu full data validation trước khi save"
- Why 4: "Schema database không cho phép partial records"
- **Root cause**: "Data model không hỗ trợ progressive disclosure"

→ Solution không phải "rút ngắn form", mà là "redesign data model + UX cho progressive onboarding".

### Vòng 3 — Validation (Critical, easy to skip)

**Mục tiêu**: Verify problem có thật, không phải assumption.

```
Evidence questions:
□ "Bạn đã nói chuyện với bao nhiêu user về vấn đề này?"
□ "Có data quantitative nào không? (analytics, support tickets, survey)"
□ "Quote từ user gần nhất nói về vấn đề này?"
□ "Có observable behavior nào confirm vấn đề không?" (vd: support volume, churn rate)

Magnitude questions:
□ "Bao nhiêu % users gặp vấn đề này?"
□ "Frequency: mỗi ngày / tuần / tháng?"
□ "Cost mỗi instance vấn đề (thời gian, tiền, opportunity)?"
□ "Total cost/year nếu không giải quyết?"

Skepticism questions:
□ "Tại sao trước giờ vấn đề này chưa được giải quyết?"
□ "Đã ai từng try giải quyết vấn đề này chưa? Tại sao thất bại?"
□ "Nếu vấn đề lớn vậy, tại sao users vẫn ở lại với hiện trạng?"
```

**Red flags trigger "solution looking for problem"**:
- Không có user nào được phỏng vấn (chỉ founder thấy)
- Không có data quantitative
- Magnitude trả lời "không biết, nhưng chắc nhiều"
- Trả lời "trước giờ chưa ai làm" mà không giải thích được tại sao

→ Khi thấy red flag, **flag rõ trong output** + đề xuất user discovery trước khi build.

### Vòng 4 — Solution Space

**Mục tiêu**: Map ra solution space TRƯỚC khi commit specific solution.

```
Ideal state:
□ "Solution lý tưởng (không lo kỹ thuật) trông như thế nào?"
□ "User experience mong đợi: trước → trong → sau khi dùng?"
□ "Magic moment: khoảnh khắc user 'wow' khi dùng?"

Constraint reality check:
□ "Constraints nào sẽ shape solution? (budget, timeline, tech, people)"
□ "Trade-offs bạn sẵn sàng chấp nhận?"
□ "Phần nào tuyệt đối không thể compromise?"

Solution alternatives (BẮT BUỘC explore 2-3 alternatives):
□ "Solution A: {full custom build}. Pros, cons, cost?"
□ "Solution B: {use existing tool + customize}. Pros, cons, cost?"
□ "Solution C: {process change, no tech}. Pros, cons, cost?"
□ "Tại sao chọn solution X thay vì Y/Z?"

Validation plan:
□ "Khi launch MVP, dấu hiệu nào confirm solution work?"
□ "Pivot signal: dấu hiệu nào confirm solution KHÔNG work?"
```

**Output mong đợi sau vòng 4**:
> Solution Hypothesis v0.1: "Chúng ta tin rằng bằng cách {solution approach}, chúng ta sẽ giúp {persona} {desired outcome}, đo bằng {success metric}. Hypothesis này valid nếu sau {timeline}, chúng ta thấy {evidence}."

---

## 4. Gap Detection — Pattern Library

Mở rộng từ `instructions.md` §3.3. Khi đọc input, scan các pattern sau:

### Pattern A: Persona Gap
**Trigger**: Có user story dạng "As a user, I want..." nhưng không define user là ai.
**Hỏi**: "Story này dành cho persona nào trong số {danh sách}? Hay cần define persona mới?"

### Pattern B: Priority Gap
**Trigger**: Feature list dài (10+ items) không có phân loại priority.
**Hỏi**: "Trong {N} features này, MoSCoW (Must / Should / Could / Won't) cho MVP launch là gì?"

### Pattern C: Non-functional Gap
**Trigger**: Functional requirements rõ nhưng không có performance/security/scale targets.
**Hỏi**:
- Performance: Response time target? Concurrent users target?
- Security: Threat model? Auth requirements? Audit trail?
- Scale: Year-1 user volume? Growth assumptions?
- Availability: Uptime SLA? Disaster recovery RPO/RTO?

### Pattern D: AI Spec Gap
**Trigger**: Mention "AI sẽ làm X" nhưng không có model/data/eval.
**Hỏi**:
- Model: Foundation model nào? (Claude, GPT, Gemini, custom)
- Data: Training/RAG data từ đâu? Volume? Update frequency?
- Eval: Metric đánh giá AI output (accuracy, F1, BLEU, human eval)?
- Fallback: Khi AI fail/hallucinate, behavior?
- Cost: Token budget per request? Monthly cost cap?

### Pattern E: Integration Gap
**Trigger**: Mention "integrate với X" nhưng không có API spec.
**Hỏi**:
- API doc URL?
- Sandbox / staging env có sẵn?
- Auth method với external system?
- Rate limit, SLA của external system?
- Fallback khi external system down?
- Data sync pattern: real-time / batch / webhook?

### Pattern F: Resource Gap
**Trigger**: Có timeline nhưng không có resource info.
**Hỏi**:
- Team size? Roles available (FE, BE, designer, QA, PM)?
- Có blocker resource không? (vd: thiếu designer)
- External vendor dependencies?
- Internal stakeholder time commitment?

### Pattern G: Differentiation Gap
**Trigger**: "Tương tự X" / "Như Y nhưng cho Việt Nam".
**Hỏi**:
- Khác X/Y ở 3 điểm gì?
- Tại sao user sẽ chọn solution mới thay vì X/Y?
- X/Y đã làm gì sai mà ta sẽ làm đúng?
- Có market evidence cho differentiation này không?

### Pattern H: Market Context Gap
**Trigger**: Không nhắc đến competitor / market context.
**Hỏi**:
- Top 3 alternatives hiện tại trên thị trường?
- Hiện users đang dùng gì? Tại sao họ sẽ switch?
- Market size: TAM / SAM / SOM?
- Trend nào support timing này?

### Pattern I: Compliance Gap
**Trigger**: Industry sensitive (healthcare, finance, retail với PII) nhưng không nhắc compliance.
**Hỏi**:
- Regulations apply: PDPL Vietnam, GDPR (EU users), PCI DSS, HIPAA?
- Data residency: phải lưu ở Vietnam? Cross-border allowed?
- Data retention policy?
- Consent management requirements?
- Audit log requirements?

### Pattern J: Vietnamese-specific Gap
**Trigger**: Project cho thị trường Việt Nam nhưng không mention Vietnamese-specific concerns.
**Hỏi**:
- Diacritics handling: search, sort, normalize Unicode?
- Local payment methods: VNPay, MoMo, ZaloPay, bank transfer?
- Local SMS providers: cost, deliverability?
- Vietnamese address structure: 3 levels (tỉnh/quận/phường)?
- Vietnamese name conventions: ho/dem/ten parsing?

---

## 5. Industry Question Banks

Khi đã biết industry, ask additional industry-specific questions.

### Industry: Retail / E-commerce (A3 context)

```
□ POS integration: real-time hay batch sync?
□ Inventory: multi-warehouse? Reservation logic?
□ Pricing: dynamic? Promotion rules? Membership tiers?
□ Order lifecycle: states cần track? Cancellation policy?
□ Returns: process? Refund timeline?
□ Customer 360: data sources cần consolidate?
□ Loyalty: points calculation? Redemption rules?
□ Reporting: daily revenue, top SKUs, customer LTV?
```

### Industry: Healthcare (PHR context)

```
□ Patient identification: SSO với BHXH? Custom ID?
□ Medical records: structured (FHIR)? Unstructured (PDF/image)?
□ Privacy: who can access what records? Audit trail required?
□ Consent: explicit consent flow? Granular permissions?
□ Provider network: which clinics/hospitals integrated?
□ Lab results: data format? Notification flow?
□ Prescription: e-prescription support? Pharmacy integration?
□ Telehealth: video integration? Recording policy?
```

### Industry: SaaS B2B

```
□ Multi-tenant: shared DB / separate DB / hybrid?
□ User management: SSO required (SAML, OIDC)? SCIM provisioning?
□ Roles & permissions: built-in roles or RBAC custom?
□ Billing: subscription model? Usage-based? Mixed?
□ Onboarding: self-serve or sales-assisted?
□ White-label: customer can rebrand?
□ Audit log: who did what, when, retention?
□ API: public API for customer integration? Rate limits?
□ Compliance: SOC2? ISO 27001? Industry-specific?
```

### Industry: Internal Tools (Enterprise)

```
□ Existing systems landscape: what to integrate, what to replace?
□ Single Sign-On: which IdP (Azure AD, Google Workspace, Okta)?
□ Data sources: databases, data warehouse, APIs?
□ Permissions: org chart-based? Role-based? Project-based?
□ Approval workflows: linear? Parallel? Conditional?
□ Notifications: email / Slack / Teams / mobile push?
□ Reporting: who consumes? Refresh frequency?
□ Data export: required formats (Excel, CSV, PDF)?
```

### Industry: AI-powered Product

```
□ Use case: chat / search / generation / classification / extraction?
□ Foundation model strategy: single vendor / multi-vendor / fine-tuned?
□ RAG strategy: vector DB? Chunking strategy? Re-ranking?
□ Evaluation framework: automated metric + human eval?
□ Prompt management: version control? A/B testing?
□ Cost monitoring: per-user budget? Throttling?
□ Hallucination handling: detection? User-facing disclaimer?
□ Privacy: user data sent to model provider? Opt-out?
□ Latency target: streaming? Acceptable p95?
```

---

## 6. Solution Space Exploration Templates

Dùng trong Vòng 4 của Drill Protocol khi user đã commit problem nhưng chưa explore solution alternatives.

### Template: 3-Solution Comparison Matrix

```
| Aspect | Solution A: Build custom | Solution B: Buy + customize | Solution C: Process change |
|---|---|---|---|
| Time to launch | | | |
| Upfront cost | | | |
| Ongoing cost (annual) | | | |
| Flexibility | | | |
| Vendor lock-in risk | | | |
| Team capability fit | | | |
| Differentiation | | | |
| Maintenance burden | | | |
| Decision: WHY chosen? | | | |
```

### Template: Build vs Buy Decision

```
□ Là core competency của business? (build) hay commodity? (buy)
□ Có vendor mature trên thị trường không?
□ Total Cost of Ownership 3 năm: build vs buy?
□ Time-to-value: build (slow) vs buy (fast)?
□ Customization needs: deep custom (build) vs OK với standard (buy)?
□ Team capability: có team build được không?
□ Vendor lock-in tolerance?
□ Data sovereignty: phải own data hoàn toàn?
```

---

## 7. Differentiation Drill (Pattern G mở rộng)

Khi user nói "tương tự X / như Y", drill sâu để tránh me-too product.

```
Round 1 — Understand X/Y deeply:
□ X/Y có những features cốt lõi nào?
□ Users của X/Y là ai? Tại sao họ chọn X/Y?
□ X/Y có weakness gì users complain?

Round 2 — Identify gap:
□ Có gap thị trường nào X/Y không cover?
□ Có user segment nào X/Y không serve?
□ Có use case nào X/Y làm tệ?

Round 3 — Define unique value:
□ "We are not X. We are X for {specific niche/use case}." — fill in the blank
□ 3 lý do user sẽ chọn ta thay vì X (ranked by importance)
□ 1 thing ta làm 10x tốt hơn X (focused differentiation)

Round 4 — Validate differentiation:
□ Đã hỏi target user về differentiation này chưa?
□ Differentiation này có defensible không? (X có thể copy trong 6 tháng?)
□ Differentiation này có sustainable demand không?
```

---

## 8. Anti-Stuck Patterns

Khi đã clarify nhiều rounds mà vẫn ambiguous, dùng các techniques sau.

### Pattern 1: Force Specificity với Examples

User trả lời generic ("dễ dùng", "nhanh", "modern") → ép concrete:
```
"Có thể cho 1 ví dụ cụ thể về 'dễ dùng' từ tool bạn từng dùng?"
"Nhanh = bao nhiêu giây cho task X?"
"Modern reference: tool nào hiện tại bạn nghĩ là 'modern' và muốn học từ nó?"
```

### Pattern 2: Reverse Engineer từ Wireframe

User không thể articulate requirements → đề xuất:
```
"Để mình propose 3 wireframe sketches cho user flow này, bạn pick gần nhất với hình dung?"
"Nếu show app này cho boss, slide đầu tiên sẽ display gì?"
```

### Pattern 3: Constraints-First Discovery

User không biết "cần gì" → hỏi ngược "không thể có gì":
```
"Nếu phải cut 50% features, cut những gì?"
"Nếu chỉ build được 1 màn hình duy nhất, đó là màn hình gì?"
"Nếu launch trong 4 tuần (thay vì 12 tuần), giữ lại gì?"
```

### Pattern 4: Persona Walkthrough

User nói chung chung → buộc đi qua 1 user journey concrete:
```
"Hãy walk through 1 ngày của {persona}: 7am sáng họ làm gì? Khi nào trigger dùng tool? Bước 1, 2, 3 trong tool? Sau khi dùng xong họ làm gì?"
```

### Pattern 5: Decision Forcing với Trade-off

User muốn "tất cả đều quan trọng" → buộc trade-off:
```
"Pick 1 trong 2: {A} vs {B}. Tại sao?"
"Nếu chỉ optimize cho 1 metric duy nhất, là metric nào?"
"Nếu phải sacrifice 1 trong 3 (speed / quality / cost), sacrifice gì?"
```

### Pattern 6: "Show Don't Tell"

User mô tả khó hiểu → request sample/reference:
```
"Có screenshot của tool tương tự để mình xem reference?"
"Có document hiện tại (Excel, Word, Figma) của process này?"
"Có competitor screenshot bạn thích?"
```

---

## 9. Output Templates sau Clarification

Sau khi clarify xong, write output theo template để feed vào Phase 2 (PRD generation).

### Template A: Problem Statement (Mode 2)

```markdown
# Problem Statement v1.0

## Context
{Khi nào, ở đâu, với ai vấn đề xảy ra}

## Affected Persona
{1-3 personas chịu vấn đề chính}

## Problem
{Phát biểu vấn đề 1 câu}

## Root Cause
{Root cause sau 5 Whys, không phải symptom}

## Evidence
- {Evidence 1: data, quote, observation}
- {Evidence 2}
- ...

## Magnitude
- Affected: {X% of users / N users}
- Frequency: {N times per day/week/month}
- Cost per instance: {time / money / opportunity}
- Annual cost: {total cost of inaction}

## Validation Status
- [ ] Interviewed {N} users
- [ ] Quantitative data analyzed
- [ ] Confirmed not "solution looking for problem"
```

### Template B: Solution Hypothesis (Mode 2)

```markdown
# Solution Hypothesis v1.0

## Hypothesis Statement
We believe that by {solution approach}, we will help {persona} {desired outcome}, measured by {success metric}.

## Solution Approach
{High-level: build / buy / process change / hybrid}

## Why This Solution (vs Alternatives)
- Solution A considered, rejected because {reason}
- Solution B considered, rejected because {reason}
- Chosen approach: {X}, because {primary reason}

## Constraints Acknowledged
- {Constraint 1: budget / timeline / tech / people}
- {Constraint 2}

## Validation Plan
- MVP launch criteria: {what defines MVP success}
- Validation timeline: {after N weeks}
- Success signals: {metric thresholds}
- Pivot signals: {what would invalidate hypothesis}

## Risks
- {Risk 1 with mitigation}
- {Risk 2 with mitigation}
```

### Template C: Clarification Log (mọi mode)

```markdown
# Clarification Log

## Session Date: {YYYY-MM-DD}
## Mode: {M1 | M2 | M3 | M4}

## Gaps Detected
| Bucket | Gap | Question Asked | Answer |
|---|---|---|---|
| Business Goal | Not clear what success looks like | "Sau 6 tháng go-live, business sẽ đo success bằng metric nào?" | "MAU 10K + Avg session 5min" |
| ... |

## Assumptions Made (need confirmation)
- {Assumption 1} — based on {reasoning}
- {Assumption 2} — based on {reasoning}

## Open Questions (still unresolved)
- {Question 1} — flagged for {Phase X}
- {Question 2} — flagged for stakeholder {Y}

## Decisions Made
- {Decision 1 with rationale}
- {Decision 2 with rationale}
```

---

## 10. Drill Protocol Worked Example

End-to-end example cho Mode 2 — từ idea sơ sài đến Problem Statement.

### Initial Input từ User

> "Mình muốn build app giúp các bạn nhân viên văn phòng tracking sức khỏe."

### Vòng 1 — Problem Framing

**Claude hỏi (batch 5 câu)**:
1. "Vấn đề cụ thể về sức khỏe văn phòng bạn muốn giải quyết là gì?"
2. "WHO trong nhóm nhân viên văn phòng bị ảnh hưởng nhiều nhất?"
3. "Context: vấn đề xảy ra khi nào? Trong giờ làm? Sau giờ làm?"
4. "Mô tả 1 lần gần nhất bạn/người quen gặp vấn đề này — chuyện gì xảy ra?"
5. "Nếu vấn đề được giải quyết, ngày làm việc của họ khác như thế nào?"

**User trả lời**: "Mọi người ngồi nhiều, không vận động, đến cuối ngày mệt mỏi, đau lưng, năng suất giảm. Bản thân mình làm dev, ngồi 10h/ngày, cuối ngày đau lưng, không tập trung được."

**Output Vòng 1**:
> Problem Statement v0.1: "Khi làm việc văn phòng (8-10h ngồi/ngày), nhân viên đặc biệt là dev, gặp vấn đề đau lưng và mệt mỏi cuối ngày, dẫn tới giảm năng suất."

### Vòng 2 — Root Cause (5 Whys)

**Claude hỏi**:
- Why 1: "Tại sao 'đau lưng + mệt mỏi' là vấn đề?" → User: "Vì nó khiến mình không hoàn thành task, phải overtime"
- Why 2: "Tại sao đau lưng dẫn tới không hoàn thành task?" → User: "Vì cuối ngày không tập trung được, làm chậm"
- Why 3: "Tại sao ngồi nhiều gây đau lưng?" → User: "Vì không nghỉ giải lao, không vận động"
- Why 4: "Tại sao không nghỉ giải lao?" → User: "Vì quên, mải code, không có reminder"
- Why 5: "Tại sao reminder hiện có (calendar, alarm) không work?" → User: "Vì generic quá, không biết khi nào nên nghỉ thực sự, sợ làm phiền lúc đang flow"

**Root cause identified**: "Thiếu reminder thông minh dựa trên work pattern + biological signals — chỉ nhắc khi thực sự cần và không break flow state."

→ Insight: Solution KHÔNG phải "fitness app" mà là "smart break reminder dựa trên context awareness".

### Vòng 3 — Validation

**Claude hỏi**:
- "Bạn đã nói chuyện với bao nhiêu dev khác về vấn đề này?" → User: "Khoảng 5-6 đồng nghiệp"
- "Họ confirm vấn đề tương tự không?" → User: "Có, 4/6 nói cũng đau lưng, 2/6 nói không bị nhưng có biết"
- "Có data quantitative không?" → User: "Không"
- "Tại sao trước giờ chưa ai làm app cho dev cụ thể?" → User: "Có app health chung, nhưng không có cái dành riêng dev workflow"
- "Đã try tool nào fail?" → User: "Mình dùng Apple Watch reminder, nhưng generic quá, không hiểu lúc nào mình đang focus deep work"

**Validation status**:
- ✅ Có user interview (qualitative): 5-6 người
- ⚠️ Magnitude evidence: chưa có quantitative
- ✅ Có evidence về existing solution failure: Apple Watch generic
- ✅ Differentiation hypothesis: dev-specific context awareness

**Flag**: Cần quantitative validation trước khi commit full build. Suggest 50-person survey trong dev community.

### Vòng 4 — Solution Space

**Claude propose 3 solutions**:
- **Solution A**: Native mobile app với heart rate + posture detection (build)
- **Solution B**: Browser extension tracking work pattern + smart break (build, lighter)
- **Solution C**: Slack bot integrate với git activity + calendar (build, lightest, leverage existing tools)

**User feedback**: "Solution C interesting — tận dụng tools dev đã dùng, không phải install thêm app."

**Refined Solution Hypothesis**:
> "We believe that by integrating với git/IDE/Slack workflow, then triggering smart break reminders during natural work transitions (after commit, after PR merged, between focus sessions detected via typing pattern), we will help office-bound developers reduce back pain and maintain end-of-day productivity, measured by self-reported pain reduction (>30%) and sustained productivity score (no degradation after 5pm) over 4-week pilot."

### Final Output (feed vào Phase 1 Intake)

→ `00-context/BRD-summary.md` được written với:
- Problem Statement (validated, có evidence)
- Solution Hypothesis (3 alternatives explored, chosen với rationale)
- Validation Plan (50-person survey + 4-week pilot)
- Constraints acknowledged (no quantitative data yet — flag risk)

---

## 11. Common Mistakes (Anti-patterns)

1. **Hỏi 1 câu một lần** thay vì batch 5-7 câu/bucket → user mất kiên nhẫn, conversation dài.
2. **Skip Vòng 3 (Validation)** vì user vẽ ra solution rất fancy → ai cũng thích, nhưng có thể là solution looking for problem.
3. **Accept "không biết, chắc nhiều" làm magnitude** → không validate, build trên assumption.
4. **Stop ở Symptom, không drill xuống Root Cause** → solution sẽ chỉ patch surface, không address core.
5. **Hỏi technical questions quá sớm** (Bucket 5 trước Bucket 1) → user mất interest, mất context.
6. **Không summarize sau mỗi batch** → cumulative misunderstanding tới cuối phase.
7. **Dùng jargon SDD** với user không technical → confused, không trả lời được.
8. **Auto-fill assumption** thay vì ask → assumption sai propagate qua mọi phase sau.
9. **Industry questions mà không biết industry** → hỏi healthcare questions cho retail project.
10. **Bỏ qua Pattern G (Differentiation)** khi user nói "tương tự X" → end up build me-too product.

---

**End of Clarification Playbook**

**Cross-references**:
- Trigger từ: `instructions.md` §3 (Input Analysis Framework)
- Output feed vào: `instructions.md` §4 Phase 1 (Intake) → folder `00-context/`
- Templates kết nối với: `templates/` companion doc (#3)
