# exports — design đã export của afp-app

> **Điều kiện 2 của cổng** (`docs/specflow/WORKFLOW.md` §5): design phải export vào repo ở **2 dạng**. Chưa có file ở đây ⇒ cổng của feature dùng màn đó chưa mở.

| Dạng | Thư mục | Đặt tên | Nội dung |
|---|---|---|---|
| Screen board | `board/` | `<nhóm-feature>.png` (vd `luong-ai.png`) + `<nhóm-feature>.link.md` | Toàn bộ màn của một nhóm feature trên một bảng, có mũi tên điều hướng — để đọc luồng |
| Từng màn | `screens/` | `<page-slug>.png` (+ `<page-slug>@states.png` nếu vẽ 4 trạng thái) | Một màn một file; `page-slug` trùng tên file trong `../pages/` |

Quy tắc:

- Export **sau khi** page spec trong `../pages/` đã có (luật 2: đổi design ⇒ sửa spec trước).
- Khi thêm file, sửa dòng `Export` của page spec tương ứng từ "chưa có" sang đường dẫn file, trong cùng commit `design({page-slug})`.
- File nguồn (Figma…) không để trong repo; ghi link ở `board/<nhóm-feature>.link.md`.
- Ảnh PNG, chiều rộng khung máy 360dp @2x; không chứa dữ liệu người thật.
