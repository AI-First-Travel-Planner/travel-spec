<!-- GENERATED FROM KNOWLEDGE v1.7 — thuộc governance SpecFlow team; replace bằng bản official từ template repo khi có -->
# Hard Rules — KHÔNG BAO GIỜ vi phạm, không có ngoại lệ

1. **No spec, no code**: KHÔNG implement khi chưa có spec committed trong docs/specs/.
   Thiếu spec → DỪNG, báo cần /new-spec.
2. **TDD-RED order**: test viết trước, phải FAIL, commit `test(TASK-NNN):` TRƯỚC
   commit `feat(TASK-NNN):`. Không đảo thứ tự.
3. **Test values là bất khả xâm phạm**: KHÔNG BAO GIỜ sửa expected values trong test
   để pass. Test sai vs spec → đó là Type B, sửa SPEC trước qua đúng flow.
4. **1 session = 1 task**: không ôm task thứ hai trong cùng session. Xong task →
   chờ confirm → session mới.
5. **No new dependencies**: KHÔNG thêm package ngoài danh sách 02-tech-stack.md.
   Cần thêm → DỪNG, đề xuất với lý do, chờ Tech Lead approve + update rule.
6. **No architecture decisions**: gặp vấn đề kiến trúc → DỪNG + nêu 2 options +
   chờ quyết định. Không tự đổi structure, schema, API contract.
7. **Ledger-first**: bug/deploy/decision ghi vào ledger NHƯ MỘT PHẦN của action,
   không "document later". Stuck → BLOCKERS.md ngay.
8. **No direct push (PR-only)**: KHÔNG push trực tiếp lên nhánh tích hợp/protected
   `main` · `develop` · `staging` · `production`. Mọi thay đổi — kể cả bump submodule,
   docs, chore — qua feature/fix branch → PR → review → merge. `develop` = nhánh tích
   hợp chính, protected như `main`; `staging`/`production` chỉ nhận qua promote/release
   PR. Force-push/rewrite nhánh protected = việc của maintainer (`--force-with-lease`),
   agent chỉ đưa lệnh. (Tên nhánh theo convention riêng của từng source.)
