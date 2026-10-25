# Ecosystem Rules — afp-backend

- Hệ này thuộc `../afp-ecosystem/` — toàn cảnh `prd/ECOSYSTEM-PRD.md`; feature của giai đoạn ở `prd/PRD-GDn.md`.
- **PROVIDER** mọi contract trong `../afp-ecosystem/api-contracts/`. Consumer: `afp-app`, trang web (module `web`).
- Trước task đụng API: đọc contract + `registry.md`. Field/endpoint/mã lỗi không có trong contract ⇒ **không code**.
- Đổi contract: sửa contract **cùng cặp PR** spec + impl, bump version + changelog, thêm dòng `CASCADE-ALERTS.md` (`CASC-E-NNN`).
  - Additive ⇒ App ACK hậu kiểm ≤24h, không chặn merge.
  - Breaking ⇒ App ACK **trước** merge.
- Đóng endpoint ⇒ đổi status trong `registry.md` cùng PR.
- Không import code từ `afp-app`; chỉ qua contract.
- Khi đóng nhóm việc (`/sprint-close`): cập nhật dòng `afp-backend` trong `../afp-ecosystem/progress/SYSTEM-STATUS.md`.
- Quyết định chạm >1 hệ ⇒ ADR-E hoặc dòng `DECISIONS.md`, không chỉ ghi journal của hệ.

## Trạng thái spec
- Soạn ở trạng thái **đã ký**: merge PR = ký. Không để `draft` rồi hẹn lượt sau.
- Chỗ thật sự chưa quyết ⇒ `⏳ quyết-định-tạm` kèm hai đường.
