# Công việc nền GĐ1 — afp-app

> Tên file `SPRINT-0.md` giữ lại để không gãy tham chiếu. Nội dung là danh sách việc của nhóm "Nền" trong GĐ1, không gắn ngày.

**Mục tiêu đo được:** ADR-E01/E05/E08 `Accepted` · rule 02/03/05 điền xong · harness audit PASS · khung app đăng nhập + tạo chuyến đi chạy trên máy thật · sẵn sàng lên closed testing.

| Việc | Loại | Chủ | Đầu ra | Xong trước |
|---|---|---|---|---|
| ADR-E01 stack app (spike ≤4h mỗi phương án) | spike + ADR | Mobile TL | ADR Accepted | Dựng khung app |
| ADR-E05 bản đồ · ADR-E08 tài khoản Play | ADR | Mobile TL + chủ dự án | ADR Accepted | Mở closed testing |
| Tạo tài khoản Play Console, mời ≥12 người thử (mời dư) | release | Chủ dự án + Mobile TL | Danh sách người thử | Mở closed testing |
| Điền rule 02/03/05; audit harness theo `docs/HARNESS-GUIDE.md` §3 | chore | Mobile TL | Checklist audit | Dựng khung app |
| Khung app: đăng nhập + form tạo chuyến đi chạy bằng mock (task `foundation`) | foundation | Mobile TL | Bản build lên track nội bộ | Mở closed testing |
| Design spec màn luồng AI (tạo chuyến đi, chờ AI, so sánh phương án) | design | Mobile TL + UI agent | `afp-design/app/pages/*` | Nhóm Luồng AI |

**Thứ tự:** ADR-E01 → khung app → closed testing (muộn nhất M1 − 14 ngày, WORKFLOW §16). Design chạy song song.
