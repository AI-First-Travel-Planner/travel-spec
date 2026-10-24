# Template OUT-02 — Kế hoạch thay đổi BRD

File `Docs-BA/BRD/plans/[tên-file-CR-bỏ-đuôi]-change-plan.md` (F-07). P1 tạo frontmatter và bảng đầu; P3 ghi mục A–E và Tóm tắt; P4 ghi version; P5 trình BA và ghi quyết định. Frontmatter là nơi lưu trạng thái để chạy tiếp (SKILL.md mục 2.1).

```markdown
---
cr: "[đường dẫn IN-02]"
mode: UPDATE                # UPDATE / CREATE
target_version: ""          # P4 điền, P5 chốt
steps_completed: []         # tên file bước, thêm sau mỗi bước đạt "Xong khi"
input_documents: []         # đường dẫn các IN đạt ở P1
---

# Kế hoạch thay đổi BRD — [Mã CR] · [Tên CR]

| Mục | Giá trị |
|:--|:--|
| BRD đầu vào | [đường dẫn IN-01] · v[X.Y.Z] |
| CR | [đường dẫn IN-02] · A/M/D confirm ngày [YYYY-MM-DD] |
| Phiên bản BRD mà CR phân tích | v[...] — [Khớp / Lệch: BA đã chọn ...] |
| Version đề xuất | v[X.Y.Z] · [MAJOR/MINOR/PATCH] — [lý do 1 câu theo R-12] |
| Cần khách ký lại | [Có / Không] — [lý do] |
| File sẽ tạo | `Docs-BA/BRD/brd-[slug]-v[X.Y.Z].md` |

## A. Thay đổi theo mục

| # | Mục BRD (số mục / ID) | Hiện tại (trích) | Đề xuất | Loại | Căn cứ |
|:--|:--|:--|:--|:--|:--|
| A1 | §5 BR-01 | "...Lead..." | "...Hồ sơ tư vấn..." | Sửa | A/M/D dòng 3 · CR1-BR-02 |
| A2 | §6.3 BUC-002 (tiêu đề) | "Phân công ... Lead" | "Phân công ... hồ sơ tư vấn" | Sửa + cập nhật Mục lục/anchor (F-02) | A/M/D dòng 2 |

Loại: Sửa · Thêm (mã mới, số trống tiếp theo) · Withdrawn (giữ mã + lý do).

## B. Thuật ngữ — từng lượt xuất hiện

| # | Dòng | Mục | Câu chứa (trích) | Phân loại | Đề xuất | Căn cứ |
|:--|:--|:--|:--|:--|:--|:--|
| B1 | 211 | §5 BR-01 | "Mô hình quan hệ 1 Contact – N Lead" | Đổi | "1 Contact – N Hồ sơ tư vấn" | CR1-BR-02 |
| B2 | 196 | §4.2 | "`leadId`" | Giữ | — | CR1-BR-03 (technical_keep) |
| B3 | 83 | §1.2 BO-2 | "bỏ sót Lead" | Cần BA quyết | "bỏ sót hồ sơ tư vấn" / giữ | Mục tiêu nghiệp vụ, đổi có thể đổi nghĩa KPI |

- Được gộp các lượt **cùng mục, cùng câu thay thế** thành 1 dòng, nhưng phải liệt kê đủ số dòng (vd. "211, 213, 215").
- Cuối bảng ghi tổng: Đổi [n] · Giữ [n] · Cần BA quyết [n] = tổng lượt quét [N].

## C. Chờ căn cứ — không áp lần này (R-06)

| Dòng A/M/D / rule | Nội dung | Chờ | Ghi chú |
|:--|:--|:--|:--|
| A/M/D dòng 6 | Câu thông báo nạp tệp | CR-B2.1 ⬜ | Áp ở lần chạy sau |

## D. Cần BA quyết

| # | Vấn đề | Lựa chọn | Đề xuất của AI | BA quyết (P5) |
|:--|:--|:--|:--|:--|
| D1 | [nguồn A nói ... / nguồn B nói ...] | (a) ... (b) ... | (a) — [lý do] | [lựa chọn · ngày] |

## E. Phát hiện thêm, chưa sửa (R-01, R-07)

| # | Mục | Phát hiện | Vì sao không sửa |
|:--|:--|:--|:--|
| E1 | Front matter `predecessor` | File không tồn tại trong repo | Không có căn cứ / không bịa (R-07) |

## Tóm tắt
- Thay đổi theo mục: [n] · Lượt thuật ngữ đổi: [n] · Chờ căn cứ: [n] · Cần BA quyết: [n] · Phát hiện thêm: [n]
- **Chờ BA duyệt:** trả lời D1…Dn, chốt version, xác nhận constants (nếu tạo mới).
```
