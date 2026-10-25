# journal — afp-backend

> Sổ JOURNAL của progress layer (chống Agent Amnesia). **Một file một entry**: `YYYY-MM-DD-<slug>.md` — tránh conflict khi nhiều phiên chạy song song.
> `/implement-task` bước 6 và `/finish-task` ghi vào đây. Lối C (sự cố) cũng ghi tại đây trong 1–2 ngày trả nợ hồ sơ.

Mẫu một entry:

```markdown
# YYYY-MM-DD · TASK-NNN · <việc>
- Việc đã làm:
- Quyết định nhỏ (không chạm >1 hệ — chạm >1 hệ thì ghi DECISIONS/ADR):
- Vướng / chuyển BLOCKERS:
- Bằng chứng DoD: test · build · commit
```
