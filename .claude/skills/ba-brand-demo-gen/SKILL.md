---
name: ba-brand-demo-gen
description: "Tạo file HTML demo Design System từ file Brand Guideline (.md). Chạy sau `/ba-brand-components-gen`."
disable-model-invocation: true
---

# HƯỚNG DẪN SKILL: BA BRAND DEMO GEN

**Version:** 1.1.0
**Author:** M2MBA
**Last Updated:** 2026-10-21

## Mục đích

Chuyển file Brand Guideline (.md) thành file HTML standalone mô phỏng Design System, mở thẳng trên browser để xem trực quan. Bước 4/4 của chuỗi Brand Guideline: `/ba-brand-info-extract` → `/ba-brand-base-gen` → `/ba-brand-components-gen` → skill này.

---

## 1. INPUT

> **Vai trò BA:** chỉ ra file guideline cần render, hoặc thư mục chứa chúng. File chưa có token màu và typography → chạy `/ba-brand-base-gen` trước.

| Mã | Input | Bắt buộc | Đường dẫn mẫu | Hợp lệ khi | Thiếu thì |
|:--|:--|:--:|:--|:--|:--|
| IN-01 | File Brand Guideline (một hoặc nhiều, mỗi platform một file) | ✅ | `docs-BA/Prototype/Brand Guideline/[brand-name]-[platform]-guideline.md` | Có token màu và typography | **Dừng** — chạy `/ba-brand-base-gen` trước |

---

## 2. PROCESS

> **Vai trò BA:** không có cổng duyệt; BA kiểm kết quả theo mục 3.2 sau khi mở HTML trên browser.

### 2.1 Logic suy nghĩ

**P1 — Kiểm tra input**
- Dùng: IN-01
- Làm: liệt kê mọi file guideline BA chỉ ra (BA chỉ thư mục → mọi `*-guideline.md` trong đó); kiểm từng file theo cột "Hợp lệ khi".
- Ra: danh sách file đạt / không đạt.
- Xong khi: mọi file guideline đã đánh dấu đạt hoặc không đạt.
- Cổng: không file nào đạt → dừng, báo BA chạy `/ba-brand-base-gen`.

**P2 — Trích token**
- Dùng: các file IN-01 đạt
- Làm: mỗi file → một bảng token: màu (tên, HEX), font (family, cỡ H1–H6, body, caption), spacing, radius, shadow, danh sách component có spec (R-01).
- Ra: bảng token của từng file (giữ trong phiên).
- Xong khi: mọi file đạt có bảng token, và mọi token trong khối JSON Tokens / bảng spec của file đều có mặt trong bảng.

**P3 — Sinh HTML**
- Dùng: bảng token P2, [html-demo-guidelines.md](references/html-demo-guidelines.md) mục 1–2
- Làm: mỗi file guideline → một file HTML (R-01) theo khung mẫu và đủ các nhóm section (F-01), token chuyển thành CSS variable (F-03), lưu theo F-02.
- Ra: OUT-01.
- Xong khi: mọi file đạt có một file HTML, mọi token của bảng P2 có CSS variable tương ứng, và mỗi HTML có đủ 5 nhóm section của ref mục 1.

**P4 — Tự kiểm**
- Dùng: OUT-01, bảng token P2
- Làm: chạy checklist mục 3 của [html-demo-guidelines.md](references/html-demo-guidelines.md) trên từng file HTML (F-03).
- Xong khi: mọi mục checklist × mọi file HTML có kết quả ✅ / ❌ kèm vị trí, và mọi ❌ đã sửa rồi kiểm lại.

**P5 — Báo cáo**
- Dùng: OUT-01, kết quả P4
- Làm: liệt kê đường dẫn từng file HTML, kết quả tự kiểm, in Checklist BA (mục 3.2), dòng cuối "Bước tiếp: mở từng file HTML trên browser để kiểm — chuỗi Brand Guideline hoàn tất."
- Ra: OUT-02.
- Xong khi: mọi OUT trong bảng 3.1 có trạng thái và báo cáo kết thúc bằng dòng "Bước tiếp".

### 2.2 Prompt Rules

| Mã | Luật |
|:--|:--|
| R-01 | Mỗi file guideline sinh đúng một file HTML riêng; mọi giá trị (HEX, font, cỡ chữ, spacing) lấy từ token của chính file guideline đó. |

### 2.3 Format

| Mã | Quy định |
|:--|:--|
| F-01 | Khung HTML theo mục 2, các nhóm section theo mục 1 của [html-demo-guidelines.md](references/html-demo-guidelines.md); component ưu tiên core (Form, Button, Table, Badge) như ref mục 1 ghi. |
| F-02 | Tên file `[brand-name]-[platform]-demo.html`, lưu cùng thư mục với file guideline nguồn; guideline mới tạo chưa có thư mục → `docs-BA/Prototype/Brand Guideline/` (tạo thư mục nếu chưa có). |
| F-03 | File standalone: token → CSS variable trong `:root` (vd. `--color-primary`, `--font-h1`); CSS inline trong `<style>` ở `<head>`; font nạp từ Google Fonts theo guideline; JavaScript chỉ dùng cho Tabs / Dropdown đơn giản. |

---

## 3. OUTPUT

> **Vai trò BA:** kiểm soát chất lượng. Skill tự kiểm (P4) trước; BA mở HTML trên browser và kiểm phần máy không kiểm được (mục 3.2) trước khi chấp nhận.

### 3.1 Danh sách output

| Mã | Output | Đường dẫn | Tạo / Cập nhật | Bước | Template |
|:--|:--|:--|:--|:--|:--|
| OUT-01 | File HTML demo (mỗi guideline một file) | Cùng thư mục guideline nguồn, `[brand-name]-[platform]-demo.html` (F-02) | Tạo | P3 | [html-demo-guidelines.md](references/html-demo-guidelines.md) mục 2 |
| OUT-02 | Báo cáo | Trong chat | Tạo | P5 | — |

### 3.2 Checklist kiểm soát chất lượng cho BA

- [ ] Màu, font hiển thị trên browser đúng cảm nhận thương hiệu như guideline mô tả.
- [ ] Font hiển thị đúng family của guideline (không rơi về font mặc định của browser).
- [ ] Các component core (Form, Button, Table, Badge) nhìn đúng spec trong guideline.
- [ ] Thu nhỏ cửa sổ về cỡ mobile: bố cục vẫn đọc được.

---

## Phạm vi & chuyển giao

| Việc | Thuộc |
|:--|:--|
| Thu thập thông tin thương hiệu | `/ba-brand-info-extract` |
| Tạo / sửa màu, typography, token trong guideline | `/ba-brand-base-gen` |
| Tạo / sửa spec component trong guideline | `/ba-brand-components-gen` |
| Code frontend thật từ guideline | `/ba-frontend-code-gen` |
