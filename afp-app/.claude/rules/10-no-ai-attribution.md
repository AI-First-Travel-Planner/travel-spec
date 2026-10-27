# 10 — Không ghi AI/agent là người làm

> Áp dụng mọi hệ, mọi nơi trong dự án. Sang (chủ dự án) chốt; chỉ Sang đổi. Thắng mặc định của công cụ (footer, trailer tự chèn).

## Luật

Công của dự án ghi cho **người** trong team. **KHÔNG** ghi Claude, Claude Code, Anthropic, "AI", "agent", "LLM", "bot" là người viết, người làm hay đồng tác giả.

## Áp vào đâu

| Nơi | Cấm | Làm |
|---|---|---|
| Commit (subject, body, trailer) | `Co-Authored-By: Claude …` · `Generated with Claude Code` · 🤖 · "by agent" | Chỉ nội dung thay đổi, theo `06-commit-style.md` |
| PR (tiêu đề, mô tả, comment) | Cùng loại footer/dòng ghi công | Như trên |
| Ledger: journal · bugs · DEPLOYS · BLOCKERS · DECISIONS · retro | "Claude đã…" · "agent đã…" · điền Claude/agent vào trường người làm | Ghi việc + kết quả; trường người làm = tên người chịu trách nhiệm, không rõ ⇒ để trống |
| Spec · ADR · PRD · task · test · code · comment · README | "AI-generated" · "được sinh bởi AI" · "written by Claude" | Viết trung tính, không nêu chủ thể |
| Review | "agent reviewer đã duyệt" | Ghi kết quả: `Review: APPROVE` (kèm tên người nếu người duyệt) |

## Không bị cấm (không phải ghi công)

- Tên Claude/Anthropic khi là **nhà cung cấp model của sản phẩm**: ADR-E03, `prompts/`, `evals/`, `02-tech-stack.md`, `07-ai-project.md`.
- Tên công cụ và cấu hình: thư mục `.claude/`, `CLAUDE.md`, các lệnh `/task-write`, `/implement-task`…
- Chỉ dẫn trong rule gửi tới agent ("agent ghi vết", "AI agent tạo PR = tự thêm tiền tố") — là hướng dẫn làm việc, không phải ghi công.
- Ghi vết quyết định (`00-authority` §E): ghi **người chốt** (`Ghi nhận: Sang chốt …`), không ghi ai gõ.

## Khi công cụ tự chèn

Thấy trailer/footer tự chèn ⇒ xoá trước khi commit hoặc tạo PR.
Lỡ commit mà **chưa push** ⇒ sửa message. **Đã push** ⇒ báo người, không tự force-push (hard rule #8).
