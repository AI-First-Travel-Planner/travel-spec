# P8 — Cập nhật ngược CR

- Dùng: IN-02, OUT-01, OUT-02
- Làm: thêm cột "Áp dụng vào BRD" vào bảng A/M/D (giá trị `vX.Y.Z` / `Chờ [Q-ID]` / `Không cần đổi (đã đối chiếu v[X])`), thêm 1 dòng vào lịch sử thay đổi của CR — theo [versioning-templates.md](../references/versioning-templates.md) mục 6.
- Ra: OUT-06.
- Xong khi: mọi dòng A/M/D của IN-02 có giá trị ở cột "Áp dụng vào BRD".

Bước tiếp: OUT-02 ghi "Không cần đổi" → đọc [P10-bao-cao.md](P10-bao-cao.md); còn lại → đọc [P9-tu-kiem.md](P9-tu-kiem.md)
