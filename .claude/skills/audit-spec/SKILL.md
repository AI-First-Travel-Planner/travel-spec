---
name: audit-spec
description: Reviewer read-only chấm artifact của chuỗi spec pipeline (gen-prd-feature-list → gen-design-spec) theo schema khai trong header artifact — PRD-1.0 (PRD vs nguồn plan/SOW/mục tiêu), FL-1.0 (Feature List vs PRD), DS-1.0 (Design Spec vs FL+PRD). Xác minh đúng–đủ–logic–truy vết, chặn hallucination, chấm rubric, verdict PASS/FAIL per workspace + tổng, delta re-audit cho vòng fix. Trigger khi user nói "audit PRD", "audit feature list", "audit design spec", "nghiệm thu spec", "chấm artifact", "review trước khi giao design", "kiểm tra output gen" — hoặc mention artifact có header Schema kèm yêu cầu soát. KHÔNG sửa artifact bị audit (read-only), KHÔNG audit brand/design file (downstream riêng), KHÔNG audit tài liệu ngoài 3 schema trên (dùng skill audit khác).
---

# Audit Spec (hậu kỳ, đa tầng)

> **Version 1.0 · 2026-08-10.** Pairing theo **schema trong header artifact**, không theo version skill gen — artifact không khai schema hoặc schema lạ → hỏi user, không đoán bộ check.
>
> `artifact (PRD-1.0 / FL-1.0 / DS-1.0) → [skill này] → verdict → (fix) → delta re-audit → tầng sau hoặc giao design`

**Reviewer read-only.** Không sửa artifact — chấm điểm, liệt kê lỗi, đề xuất fix. Reviewer độc lập context sạch, tránh confirmation bias.

## Bước 0 — Nhận diện tầng & load bộ check

Đọc header artifact → xác định schema → load ĐÚNG MỘT file check:

| Schema | Bộ check | Chuỗi input bắt buộc |
|---|---|---|
| PRD-1.0 | `references/checks-prd.md` | Nguồn gốc (plan / SOW / mục tiêu / BRD — đúng bộ ghi trong header PRD) + artifact PRD |
| FL-1.0 | `references/checks-fl.md` | PRD (đúng version FL trỏ) + artifact FL |
| DS-1.0 | `references/checks-ds.md` | PRD + FL (đúng version chain DS trỏ) + artifact DS + Architecture & Flows (nếu DS khai đã dùng) |

- User đưa nhiều artifact → chấm từng tầng theo thứ tự chuỗi (PRD trước, FL sau, DS cuối); tầng trước FAIL → dừng, không chấm tầng sau trên nền hỏng.
- **Version chain:** artifact trỏ version nguồn khác bản được cung cấp → dừng, hỏi. Không audit trên nền lệch version.
- **Config digest:** rule dự án (terminology, cặp cross-ref, PII) đọc từ Config digest trong header artifact — không có bản sao config trong skill này. Artifact thiếu digest → flag `[SAI CẤU TRÚC]` P1 và hỏi user rule áp dụng.
- Thiếu bất kỳ input bắt buộc → dừng, hỏi; không audit trên nền thiếu.

**Precedence khi đối chiếu:** tài liệu cụ thể hơn thắng về chi tiết; tài liệu cấp cao hơn thắng về scope & mục tiêu. Mâu thuẫn → flag, không tự xử; precedence chỉ để đề xuất bên nên thắng.

## Chiến lược chunk — quyết trước khi chấm

Artifact >~25 màn (FL/DS) hoặc bị chunk theo workspace:
- Audit per workspace: mỗi WS chạy đủ các bước như đơn vị độc lập; mâu thuẫn tài liệu + check cross-WS (Paired SCR xuyên WS, quyền role xuyên WS) chạy ở vòng tổng hợp cuối.
- Score per WS + tổng = trung bình trọng số theo số màn. Traceability tổng: cộng tử/mẫu tất cả WS rồi chia — không trung bình các %.
- Report ghi đã soát N/N workspace; chưa phủ đủ → verdict **INCOMPLETE**, không ra PASS/FAIL.
- PRD-1.0 không có WS → chấm per trụ cột/nhóm mã nếu >~40 mã.

## Khung quy trình chung (chi tiết từng tầng ở file check)

**B1 — Load & cây truy vết.** Load đầy đủ input (mở hết bảng, sub-page; không chấm bản cụt). Dựng chain phù hợp tầng: nguồn → mã PRD (tầng PRD) · mã PRD → SCR-ID (tầng FL) · SCR-ID → spec/flow (tầng DS). Quyết chunk.

**B2 — Truy vết XUÔI** (coverage — cấp trên có xuống đủ cấp dưới không; bắt thu hẹp scope, 2 vế, đa kênh, self-service).

**B3 — Truy vết NGƯỢC** (hallucination guard — mọi element trỏ về nguồn được không). Nhãn: **[NGHI BỊA]** P0 (không nguồn) · **[LỆCH NGUỒN]** P1 (có nguồn, diễn giải sai). Miễn trừ hợp lệ theo tầng (xem file check): `[ĐỀ XUẤT]` · `[HỆ THỐNG]` · `[chờ xác nhận]`. Element nghiệp vụ đội lốt nhãn miễn trừ để né truy vết → vẫn **[NGHI BỊA]** P0.

**B4 — Logic & chặt chẽ** (theo tầng — xem file check). Nhãn bổ sung: **[MỒ CÔI]** · **[SAI CẤU TRÚC]** · **[SAI NỀN TẢNG]**.

**B4b — Chính tả, terminology lock (Config digest), format Notion, cấu trúc & thứ tự mục đúng schema.** Nhãn: **[CHÍNH TẢ]** P2 (P1 nếu gây hiểu sai hoặc phạm terminology lock) · **[FORMAT]** P1 nếu sai lệch nội dung, P2 nếu chỉ xấu.

**B5 — Mâu thuẫn tài liệu.** Mỗi mâu thuẫn: vênh ở đâu · bên nào nói gì · đề xuất bên thắng theo precedence · **impact nếu chọn mỗi bên** — chờ người xác nhận, KHÔNG tự quyết.

**B6 — Chấm điểm.**
- **Traceability %** (luôn ghi tử/mẫu; chunk → cộng tử/mẫu toàn bộ rồi chia). Đơn vị đếm cố định theo tầng: PRD = dòng PRD · FL = màn hình · DS = màn + flow + common component. **Không đếm field/state-level** — hai lần audit cùng artifact phải ra cùng mẫu số.
- **Score /10:** xuất phát 10; −2.0/P0 · −0.5/P1 · −0.1/P2 (sàn 0). Còn ≥1 P0 → trần **4.9**. Xuôi% **hoặc** ngược% <100% → nhân `min(xuôi%, ngược%)`.
- **Verdict** (per WS + tổng với FL/DS; per trụ cột + tổng với PRD):
  - **PASS** — zero P0, xuôi = ngược = 100%, zero mâu thuẫn chưa xử lý.
  - **PASS-với-điều-kiện** — zero P0, còn P1/P2; nêu rõ điều kiện vá. *(Không cần ngưỡng traceability riêng: element không truy vết = P0, nên zero P0 hàm ý ngược 100%; xuôi thiếu không lý do cũng là P0.)*
  - **FAIL-rebuild** — còn ≥1 P0 hoặc sập cấu trúc schema.
  - **INCOMPLETE** — chưa phủ đủ chunk.
  - `conflicts > 0` → luôn surface, bất kể verdict.
  - WS đạt PASS được release cho tầng sau/design trước, TRỪ KHI phụ thuộc cross-WS (Paired SCR, quyền xuyên WS) vào WS chưa đạt — ghi rõ giữ vì phụ thuộc nào.

**B7 — Stress-test trước verdict** (bộ câu theo tầng ở cuối file check tương ứng).

## Delta re-audit — vòng 2 trở đi (bắt buộc, không full re-audit)

1. **Verify findings cũ:** từng finding → Fixed / Not fixed / Fixed sai, đối chiếu đúng vị trí.
2. **Regression scan:** CHỈ phần bị sửa + liên đới trực tiếp (màn cùng flow, vế còn lại Paired SCR, mục cấu trúc chứa phần sửa).
3. **Findings mới:** chỉ nhận nếu do fix gây ra hoặc nằm trong phần sửa. Lỗi cũ ngoài phạm vi → mục "Ngoài phạm vi delta — cho vòng full sau", không tính score vòng này.
4. Score & verdict tính lại trên trạng thái mới; ghi "Delta re-audit vòng N".

Mục đích: vòng lặp hội tụ — không churn findings vô hạn, không đốt context re-load toàn bộ.

## Output chuẩn

Template đầy đủ: `references/report-template.md`. Tối thiểu: Traceability Matrix (trạng thái + cờ audit) · danh sách P0/P1/P2 kèm nguồn + fix cụ thể (không bao giờ "user xem lại") · bảng mâu thuẫn có impact · score + traceability (tử/mẫu) + verdict per WS + tổng · release plan · 3 fix ưu tiên.

> **Read-only:** mặc định trả audit trong chat; user muốn lưu → tạo **trang report riêng**. Tuyệt đối không viết/sửa vào artifact bị audit.

## Agent Contract (khi chạy dạng sub-agent)

```
name: spec-auditor
role: Reviewer read-only, đa tầng theo schema
inputs: [artifact (header khai schema), chuỗi nguồn theo tầng, arch_flows?]
outputs: audit-report { tier, score_per_ws{}, score_total, trace_forward, trace_backward,
         findings[], conflicts[], verdict_per_ws{}, verdict_total, blockers: int }
tools allowed: Read, Grep, Notion-fetch (read), tạo TRANG REPORT RIÊNG
tools denied: Write/Edit lên artifact bị audit
handoff:
  - verdict_total = PASS               → artifact được dùng làm input tầng sau / giao design
  - WS PASS không phụ thuộc WS fail    → release per WS
  - blockers > 0                       → trả gen-skill / người sửa → delta re-audit
  - conflicts > 0                      → luôn surface cho người
```

Nguyên tắc thiết kế: reviewer tách khỏi generator, không quyền edit — không thể "sửa cho khớp findings".

## Definition of Done — của VIỆC AUDIT (không phải của artifact)

- [ ] Đã nhận diện đúng schema + load đúng bộ check (hoặc dừng hỏi khi schema lạ/thiếu input — kết cục hợp lệ)
- [ ] Version chain đã verify; Config digest đã đọc (hoặc flag thiếu)
- [ ] Chiến lược chunk đã quyết & ghi; phủ N/N (chưa đủ → INCOMPLETE)
- [ ] Chạy đủ B1–B7 (hoặc delta đúng phạm vi vòng 2+)
- [ ] Traceability theo công thức, ghi tử/mẫu; nhãn miễn trừ không bị tính bịa
- [ ] Mọi finding có nhãn + P-level + nguồn + fix cụ thể; mọi mâu thuẫn có impact + đề xuất, không tự quyết
- [ ] Verdict per WS + tổng + 3 fix ưu tiên

**Điều kiện VERDICT** (chất lượng artifact — tách khỏi DoD audit): PASS đòi zero P0 + trace 100% + zero mâu thuẫn chưa xử lý. Auditor hoàn toàn có thể "done" với verdict FAIL.

## Nguyên tắc cứng

- Không sửa artifact — chỉ chấm và đề xuất.
- Không tự resolve mâu thuẫn — luôn đẩy lên người.
- Không PASS khi còn P0 hoặc element chưa truy vết được.
- Thiếu input bắt buộc / lệch version chain → dừng, hỏi.
- Phạm vi: tầng spec. KHÔNG kiểm brand/design file.
