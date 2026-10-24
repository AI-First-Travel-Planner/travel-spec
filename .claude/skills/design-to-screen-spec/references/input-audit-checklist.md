# Audit input TRƯỚC khi viết prompt — checklist + script census

Chạy khi người dùng đã upload file/folder design. Mục tiêu: prompt viết trên thực tế input, không trên giả định. Báo cáo findings cho người dùng TRƯỚC khi viết prompt (two-phase: audit → confirm → viết).

## Checklist
1. **Tự chứa hay không**: grep `<link href=`, `<script src=`, `@font-face`, `url(` → liệt kê dependency ngoài file (folder `_ds/`, tokens css, icon font, js). Có dependency ngoài → prompt phải nhận FOLDER và verify ở Phase 0.
2. **Cấu trúc màn**: tìm selector artboard (`data-screen-label`, `class="artboard"`, section id…). Phân biệt cluster tài liệu vs màn hình thật. Tìm bảng inventory/mục lục nếu có → parse đủ hàng, đối chiếu con số bảng tự khai.
3. **Đếm màn 3 nguồn**: inventory (nếu có) vs frame kích thước canvas thật vs con số người dùng nắm. Lệch → báo, đưa thành sanity gate trong prompt.
4. **Token**: census CSS variables; =0 mà file lớn → token ở file ngoài hoặc inline-only. Census hex 6 + hex 3 (`#fff`!) + `rgb/rgba()` → ước lượng kỷ luật màu.
5. **Motion**: đếm `@keyframes` (tên) + `transition:` → biết MOTION-SPEC nặng hay nhẹ; console ít motion là bình thường.
6. **Icon**: census class icon (`hgi-`, `lucide`, `material-icons`, svg inline) → bộ nào, bao nhiêu unique, có lệch chuẩn dự án không.
7. **Fonts**: tên font trong file vs font canonical dự án.
8. **Guards**: grep hex cấm, tên persona sai/cũ, tên vendor, PII nguyên vẹn (regex SĐT/số thẻ đầy đủ), thuật ngữ cấm của dự án.
9. **Ảnh nhúng**: đếm `data:image/*;base64` + `<svg` → biết Phase 3 extract được gì, thiếu gì.
10. **Nội dung tự mâu thuẫn**: cùng entity xuất hiện nhiều màn (bác sĩ/phòng/khoa/ngày) — so khớp chéo.

## Script census mẫu (Python, chỉnh selector theo file thật)
```python
import re
from collections import Counter
t = open(PATH, encoding='utf-8').read()
print("size:", len(t))
print("ext links:", re.findall(r'<link[^>]+href="([^"]+)"', t)[:10])
print("ext scripts:", re.findall(r'<script[^>]+src="([^"]+)"', t)[:10])
print("screen labels:", re.findall(r'data-screen-label="([^"]*)"', t))
print("css vars:", len(set(re.findall(r'--([\w-]+)\s*:', t))))
print("hex6:", Counter(h.lower() for h in re.findall(r'#[0-9a-fA-F]{6}\b', t)).most_common(15))
print("hex3:", Counter(re.findall(r'#[0-9a-fA-F]{3}\b', t)).most_common(5))
print("rgba:", Counter(re.findall(r'rgba?\([^)]+\)', t)).most_common(10))
print("keyframes:", sorted(set(re.findall(r'@keyframes\s+([\w-]+)', t))))
print("transitions:", len(re.findall(r'transition\s*:', t)))
print("icons hgi:", Counter(re.findall(r'hgi-([\w-]+)', t)).most_common(10))
print("imgs b64:", len(re.findall(r'data:image/\w+;base64', t)), "| svg:", t.count('<svg'))
for w in FORBIDDEN + PERSONA_WRONG:  # điền theo guards dự án
    n = t.lower().count(w.lower())
    if n: print("FLAG", w, n)
```

## Output audit
Báo cáo ngắn phân loại Critical (chặn prompt) / Major (đổi cấu trúc prompt) / Minor — kèm hệ quả cụ thể lên prompt ("token ở `_ds/` → prompt nhận folder", "inventory 50 vs header 37 → sanity gate 2 số"). Chờ người dùng xác nhận rồi mới viết prompt.
