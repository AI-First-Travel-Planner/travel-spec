# SPRINT-0 — Nền (23–25/10/2026) · afp-app

**Mục tiêu đo được:** ADR-E01/E05/E08 `Accepted` · rule 02/03/05 điền xong · harness audit PASS · khung app đăng nhập + tạo chuyến đi chạy trên máy thật · sẵn sàng lên closed testing 26/10.

| Việc | Loại | Chủ | Đầu ra | Hạn |
|---|---|---|---|---|
| ADR-E01 stack app (spike ≤4h mỗi phương án) | spike + ADR | Mobile TL | ADR Accepted | 25/10 |
| ADR-E05 bản đồ · ADR-E08 tài khoản Play | ADR | Mobile TL + chủ dự án | ADR Accepted | 25/10 |
| Tạo tài khoản Play Console, mời ≥12 người thử (mời dư) | release | Chủ dự án + Mobile TL | Danh sách người thử | 25/10 |
| Điền rule 02/03/05; audit harness theo `document/HARNESS-GUIDE.md` §3 | chore | Mobile TL | Checklist audit | 25/10 |
| Khung app: đăng nhập + form tạo chuyến đi chạy bằng mock (task `foundation`) | foundation | Mobile TL | Bản build lên track nội bộ | 25/10 |
| Design spec màn luồng AI (tạo chuyến đi, chờ AI, so sánh phương án) | design | Mobile TL + UI agent | `afp-design/app/pages/*` | 28/10 |

**Thứ tự:** ADR-E01 → khung app → closed testing. Design chạy song song.
