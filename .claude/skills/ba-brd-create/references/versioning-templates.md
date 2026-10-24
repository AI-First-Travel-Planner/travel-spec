# Templates kiểm soát phiên bản — dùng ở P7 và P8

## 1. Front matter BRD mới (F-03)

Chỉ đổi các trường dưới, giữ nguyên trường khác.

```yaml
version: "2.1.0"
date: "YYYY-MM-DD"
status: "Draft — chờ duyệt sau [Mã CR]"
predecessor: "[đường dẫn IN-01]"
change_type: "Minor — [tóm tắt 1 câu]"
version_rationale: "[vì sao chọn MAJOR/MINOR/PATCH theo R-12; có cần ký lại không]"
change_requests: ["[Mã CR]"]          # cộng dồn qua các phiên bản
decision_log_ref: "./logs/[document_id]/decision-log.md"
ai_log_ref: "./logs/[document_id]/ai-log.md"
```

## 2. Bảng "Lịch sử thay đổi" trong thân BRD (F-04)

Đặt ngay sau khối tiêu đề, trước Mục lục. Lần đầu tạo bảng → thêm 1 dòng cho phiên bản gốc với nội dung lấy từ front matter cũ (`version`, `date`, `change_type`), không bịa thêm.

```markdown
## Lịch sử thay đổi

| Ngày | Version | CR | Thay đổi | Người |
|:--|:--|:--|:--|:--|
| 2026-10-07 | 2.0.0 | — | [change_type của bản gốc] | [tác giả bản gốc] |
| YYYY-MM-DD | 2.1.0 | [Mã CR] | [tóm tắt: n mục sửa, n lượt thuật ngữ, n Withdrawn] | BA [tên] + AI (ba-brd-create) |
```

## 3. Decision log — `Docs-BA/BRD/logs/[document_id]/decision-log.md`

Ghi mỗi quyết định BA đưa ra ở P5 (mục D của kế hoạch, version, ký lại).

```markdown
# Decision log — [document_id]

| Ngày | Mã | Quyết định | Lựa chọn khác | Người quyết | Căn cứ | Áp vào |
|:--|:--|:--|:--|:--|:--|:--|
| YYYY-MM-DD | DL-001 | Nâng v2.0.0 → v2.1.0 (MINOR), không ký lại | MAJOR | BA [tên] | R-12, [Mã CR] | v2.1.0 |
```

## 4. AI log — `Docs-BA/BRD/logs/[document_id]/ai-log.md`

Một dòng mỗi lần chạy skill.

```markdown
# AI log — [document_id]

| Ngày | Skill · mode | Input | Output | Kết quả kiểm tra P9 | Ghi chú |
|:--|:--|:--|:--|:--|:--|
| YYYY-MM-DD | ba-brd-create 1.0.0 · UPDATE | v2.0.0 + [Mã CR] | v2.1.0 | [Đạt / n lỗi đã sửa] | [n chờ căn cứ, n phát hiện thêm] |
```

## 5. Master Index — `Docs-BA/BRD/brd-index.md`

Một dòng mỗi BRD (không phải mỗi phiên bản). Cập nhật dòng hiện có khi lên version.

```markdown
# Master BRD Index

| BRD | Module / Dự án | Version hiện hành | Ngày | Trạng thái | CR đã áp | File | Bản trước |
|:--|:--|:--|:--|:--|:--|:--|:--|
| HBH-SCRM-BRD | Sale CRM HBH PoC | 2.1.0 | YYYY-MM-DD | Draft | [Mã CR] | [brd-...-v2.1.0.md](brd-...-v2.1.0.md) | `src/...v2.0 (1).md` |
```

## 6. Cập nhật ngược CR (P8 · OUT-06)

**Bảng A/M/D trong file CR** — thêm cột cuối:

| … | Áp dụng vào BRD |
|:--|:--|
| … | `v2.1.0` / `Chờ [Q-ID]` / `Không cần đổi (đã đối chiếu v[X])` |

**Bảng lịch sử thay đổi của CR** — thêm 1 dòng:

| Ngày | Version CR | Người | Thay đổi |
|:--|:--|:--|:--|
| YYYY-MM-DD | [tăng patch] | BA Agent (ba-brd-create) | Áp vào BRD v[X.Y.Z]: [n] dòng A/M/D đã áp, [n] chờ căn cứ. File: `Docs-BA/BRD/brd-...md` |
