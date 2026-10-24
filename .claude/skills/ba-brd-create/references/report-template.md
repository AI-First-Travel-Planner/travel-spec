# Template OUT-07 / OUT-08 — Báo cáo tổng kết (P10)

In trong chat sau khi P9 xong, theo thứ tự: khối tổng kết → phần B của [checks.md](checks.md) → khối "Bước tiếp" (luôn ở cuối cùng).

**1. Khối tổng kết**

```
✅ ĐÃ CẬP NHẬT BRD THEO [Mã CR]
  - BRD mới:        Docs-BA/BRD/brd-[slug]-v[X.Y.Z].md  (từ v[cũ], [MAJOR/MINOR/PATCH])
  - Ký lại:         [Có / Không] — [lý do]
  - Đã áp:          [n] thay đổi theo mục · [n] lượt thuật ngữ · [n] Withdrawn
  - Chờ căn cứ:     [n] dòng — [liệt kê Q-ID]
  - Phát hiện thêm: [n] — xem mục E của Docs-BA/BRD/plans/[tên-file-CR-bỏ-đuôi]-change-plan.md

🔍 TỰ KIỂM TRA (P9): A1 [✅/❌] · A2 [ ] · A3 [ ] · A4 [ ] · A5 [ ] · A6 [ ] · A7 [ ] · A8 [ ]

🗂️ FILE ĐÃ GHI:
  - Kế hoạch:     Docs-BA/BRD/plans/[tên-file-CR-bỏ-đuôi]-change-plan.md
  - Decision log: Docs-BA/BRD/logs/[document_id]/decision-log.md
  - AI log:       Docs-BA/BRD/logs/[document_id]/ai-log.md
  - Constants:    Docs-BA/BRD/project_constants.md  [tạo mới / cập nhật / không đổi]
  - Index:        Docs-BA/BRD/brd-index.md
  - CR:           [đường dẫn IN-02] — thêm cột "Áp dụng vào BRD"

📄 TÀI LIỆU HẠ NGUỒN CẦN CẬP NHẬT (OUT-08) — skill không sửa:
  | Tài liệu | Việc cần làm | Nguồn (việc BA trong Draft) | Người phụ trách |
  | PRD / SRS / EPIC / Workflow / Wireframe / demo script | ... | BA-xx | [CHƯA RÕ] |
```

**Nhánh không cần đổi** (P3 kế hoạch rỗng): thay khối tổng kết bằng khối dưới, bỏ phần B của checks.md, vẫn in khối "Bước tiếp".

```
ℹ️ [Mã CR] KHÔNG CẦN ĐỔI BRD v[X.Y.Z]
  - Lý do: [mọi dòng A/M/D đã có trong BRD / chỉ ảnh hưởng tài liệu khác]
  - Đã ghi vào CR: "Không cần đổi (đã đối chiếu v[X.Y.Z])"
  - Tài liệu hạ nguồn cần cập nhật: [bảng OUT-08 như trên]
```

**2. Phần B của [checks.md](checks.md)**

**3. Khối "Bước tiếp"** (cuối cùng của báo cáo):

```
➡️ BƯỚC TIẾP:
  1. BA tick checklist phía trên.                       (bỏ ở nhánh không cần đổi)
  2. Giao OUT-08 cho người phụ trách tài liệu hạ nguồn.
  3. Đẩy BRD mới lên Notion (BA làm tay).               (bỏ ở nhánh không cần đổi)
  4. Khi các câu "Chờ căn cứ" được trả lời → chạy lại /ba-elicitation-process rồi /ba-brd-create.
```
