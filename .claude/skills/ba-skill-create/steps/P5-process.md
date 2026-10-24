# P5 — Viết mục 2. PROCESS

- Dùng: `SKILL.md` nháp, phiếu ý tưởng (và bảng ánh xạ), IN-01
- Làm:
  1. Liệt kê các bước P từ lời BA hoặc skill cũ (R-01, R-03): P1 luôn là kiểm input, bước áp chót luôn là tự kiểm, bước cuối luôn là báo cáo có dòng "Bước tiếp".
  2. Mỗi bước điền Dùng / Làm / Ra / **Xong khi** / Cổng. "Xong khi" nói "mọi …" và kiểm được (L-02). Cổng BA duyệt dẫn R-00.
  3. Viết R-xx (luật nghiệp vụ, viết tích cực — L-06) và F-xx (khuôn output). Giữ R-00 nguyên văn của khung.
  4. Dạng step-file: tạo `steps/P<số>-<tên-không-dấu>.md` cho từng bước theo `step.template.md`, điền bảng chỉ mục và khối Trạng thái ở mục 2.1.
  5. Output có người đọc hạ nguồn hoặc lỗi chất lượng hay lặp → đề xuất `references/output-standard.md` theo `output-standard.template.md`.
- Ra: mục 2. PROCESS trong `SKILL.md` nháp (và `steps/`, `references/` nháp).
- Xong khi: mọi bước có "Xong khi", mọi R-xx / F-xx được ít nhất một bước dẫn tới, (step-file) mọi file trong `steps/` có dòng trong bảng chỉ mục.
- Cổng: R-00 — trình danh sách bước kèm "Xong khi", bảng R-xx, F-xx.

Bước tiếp: đọc [P6-output.md](P6-output.md)
