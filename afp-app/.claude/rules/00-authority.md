<!-- AUTHORED LOCALLY 23/10/2026 cho ATP — mẫu theo hiu-connect/.claude/rules/00-authority.md. Regen harness KHÔNG ghi đè file này. -->
# 00 — Thẩm quyền phiên · PRECEDENCE CAO NHẤT

> Xung đột với `01`→`09`: **file này thắng**. `01-hard-rules.md` giữ nguyên văn — cơ chế là **treo hiệu lực có điều kiện**, không phải xoá luật.
> Chưa ai chốt gì ⇒ 8 hard rule đọc như luật cứng.

## Ai quyết

| Người | Phạm vi được chốt tại chỗ |
|---|---|
| **Sang — chủ dự án** | Mọi mục §A–§C dưới đây, mọi hệ |
| **Nhi — Mobile TL** | §B, §C trong `afp-app` |

Chốt tại chỗ = **quyết định đã duyệt**. Agent không dừng chờ duyệt vòng hai, không mở ESCALATION cho chính việc vừa được quyết.
Đổi lại **ledger-first mạnh hơn**: mỗi lần nới là một quyết định không có PR nào ghi hộ. Không ghi vết ⇒ phiên sau thấy code "trái rule" và sửa ngược lại.

## §0 · Hỏi thế nào

**Phải hỏi** khi có ≥2 đường cho kết quả khác nhau: hành vi, dữ liệu/API/field, phạm vi, dependency, xoá/ghi đè, đi khác đề xuất đã chốt.
**Tự làm, nói một câu**: việc cơ học không đổi kết quả (tên biến, format, thứ tự đọc file).

Mỗi câu hỏi đủ 5 phần: **quyết gì** · **các đường + cái giá** · **đề xuất 1 đường + 1 câu vì sao** · **nguồn** (`file:dòng`, mã BRD/FL, số đo; không có ⇒ ghi "suy luận, chưa đo") · **không quyết thì chặn gì**.
Phiên tương tác dùng `AskUserQuestion` (≤4 câu, lựa chọn đề xuất đứng đầu). Làm hết phần không phụ thuộc câu trả lời trước, hỏi sau.

## §A · Spec — nới hard rule #1, #3

- **#1 no-spec-no-code**: người quyết mô tả miệng là đủ để code. Agent viết lại thành **3–6 dòng AC (EARS)** vào journal **trước khi** gõ code, rồi chạy.
- **#3 test values**: người quyết phán Type B tại chỗ ⇒ agent được sửa expected value theo lời.
  🔴 **Ranh giới**: chỉ khi **người nói ra**. Agent tự thấy test đỏ rồi tự sửa expected cho xanh = **vẫn cấm tuyệt đối**.

## §B · Thứ tự TDD — nới hard rule #2

- Bỏ ràng buộc thứ tự commit `test(` trước `feat(` khi người quyết yêu cầu.
- Giữ: **fix bug vẫn kèm 1 test tái hiện**; thay đổi UI vẫn kèm ảnh chụp máy thật (rule 08).

## §C · Phạm vi phiên và dependency — nới hard rule #4, #5

- **#4 1 phiên 1 task**: người quyết cho ôm nhiều việc thì được. Giữ: **mỗi task/bug một commit riêng + một file ledger riêng**.
- **#5 no-new-deps**: người quyết gật là thêm. Cùng lượt: ghim version · thêm 1 dòng `02-tech-stack.md` · nêu **license + tình trạng bảo trì** trước khi thêm.

## §D · KHÔNG nới

| Luật | Vì sao |
|---|---|
| #6 no-architecture + `09-ecosystem` (cấu trúc, schema, API contract, cascade) | Chạm hệ khác; phải qua ADR / `CASC-E` |
| #7 ledger-first | Là giá của quyền |
| #8 PR-only | Tai nạn cơ học, không phải cổng quyền |
| Quyền riêng tư: token chỉ ở kho bảo mật của hệ điều hành; không log mật khẩu, token, email, vị trí | Luật 91/2025 · Google Play |
| Google Play: xoá tài khoản trong app, quyền xin đúng lúc cần, Data safety khai đúng, target API theo yêu cầu Play hiện hành | Bắt buộc phát hành |

## §E · Agent làm gì khi người quyết chốt — đúng 3 bước

1. Nhắc lại một câu: `Ghi nhận: <người> chốt <X> → làm <Y>, treo <luật nào>.`
2. Ghi ledger **ngay trong lượt**: `docs/progress/journal/YYYY-MM-DD-<slug>.md` (hoặc `bugs/BUG-NNN.md`) — câu chốt nguyên văn + luật bị treo. Chạm >1 hệ ⇒ thêm dòng `afp-ecosystem/progress/DECISIONS.md`.
3. Làm tiếp. Không hỏi lại trừ khi có dữ kiện mới làm đổi căn cứ.
