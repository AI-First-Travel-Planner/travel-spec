# P8 — Ghi skill chính thức và báo cáo

- Dùng: bản nháp đã duyệt ở P7, `_state.md`
- Làm:
  1. MIGRATE: copy toàn bộ `.cursor/skills/<name>/` hiện tại vào `_old/` trong thư mục nháp (R-05).
  2. Copy `SKILL.md`, `steps/`, `references/` từ nháp sang `.cursor/skills/<name>/` (R-04). Giữ `_state.md` và `_old/` ở nháp.
  3. Thêm P8 vào `steps_completed`.
  4. In báo cáo trong chat theo khuôn dưới.
- Ra: OUT-01, OUT-04, OUT-06.
- Xong khi: mọi file trong nháp (trừ `_state.md`, `_old/`) có bản cùng nội dung trong `.cursor/skills/<name>/`, và báo cáo kết thúc bằng dòng "Bước tiếp".

Khuôn báo cáo (OUT-06):

```markdown
## Skill `<name>` — [CREATE / MIGRATE] xong

- Dạng: [gọn / step-file] · [n] dòng SKILL.md · [k] cổng duyệt
- File đã ghi: [danh sách đường dẫn]
- Soát RULES: [số luật Có] / [số luật áp dụng]; còn chờ BA: [danh sách hoặc "không"]
- (MIGRATE) Bản cũ: `.scratch/ba-skill-create/<name>/_old/`

### Checklist BA
[In nguyên mục 3.2 của SKILL.md ba-skill-create]

Bước tiếp: chạy thử `/<name>` trên một case thật.
```
