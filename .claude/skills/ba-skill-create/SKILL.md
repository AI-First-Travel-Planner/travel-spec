---
name: ba-skill-create
description: "Tạo skill BA mới, hoặc chuyển skill BA cũ sang template chuẩn, từ mô tả của BA. Chạy trước khi chạy thử skill vừa tạo."
disable-model-invocation: true
---

# HƯỚNG DẪN SKILL: BA SKILL CREATE

**Version:** 1.0.0
**Author:** Nexlab BA
**Last Updated:** 2026-10-21

## Mục đích

Dẫn BA đi từng bước để ra một skill `.cursor/skills/ba-*` đúng template chuẩn `docs/agents/ba-skill-template/` và qua đủ bộ luật soát `RULES.md`, để mọi skill BA cùng một khuôn.

| Mode | Khi nào | Bước |
|:--|:--|:--|
| **CREATE** (mặc định) | BA mô tả một skill chưa có | P1, P2 dùng [steps/P2-y-tuong.md](steps/P2-y-tuong.md), P3 → P8 |
| **MIGRATE** | BA chỉ ra một skill `ba-*` đang có cần chuyển sang template | P1, P2 dùng [steps/P2-anh-xa-skill-cu.md](steps/P2-anh-xa-skill-cu.md), P3 → P8 |

---

## 1. INPUT

> **Vai trò BA:** mô tả skill muốn có (CREATE) hoặc chỉ ra skill cũ (MIGRATE), và trả lời ở các cổng. Phần mô tả còn thiếu → skill hỏi ở P2, chưa đủ thì chưa qua P3.

| Mã | Input | Bắt buộc | Đường dẫn mẫu | Hợp lệ khi | Thiếu thì |
|:--|:--|:--:|:--|:--|:--|
| IN-01 | Bộ template | ✅ | `docs/agents/ba-skill-template/` | Có `SKILL.template.md`, `SKILL.stepfile.template.md`, `step.template.md`, `output-standard.template.md` | **Dừng** |
| IN-02 | Bộ luật soát | ✅ | `docs/agents/ba-skill-template/RULES.md` | Có bảng "Chọn dạng" và các luật L-xx | **Dừng** |
| IN-03 | Mô tả skill của BA (CREATE) | ✅ CREATE | Trong chat | Nói được skill làm ra cái gì | Hỏi ở P2 |
| IN-04 | Skill cũ (MIGRATE) | ✅ MIGRATE | `.cursor/skills/<name>/` | Có `SKILL.md` | **Dừng** |
| IN-05 | Danh sách skill BA hiện có | ✅ | `.cursor/skills/ba-*/SKILL.md` | — | — (luôn tra được) |
| IN-06 | Trạng thái phiên trước | Tuỳ chọn | `.scratch/ba-skill-create/<name>/_state.md` | `steps_completed` chưa có P8 | Bắt đầu mới |

---

## 2. PROCESS

> **Vai trò BA:** duyệt ở 3 cổng R-00 (sau P3, P5, P7). Chưa có **D** → skill dừng ở cổng đó.

### 2.1 Chạy theo bước

Đọc từng file bước theo thứ tự, mỗi lần một file; chỉ mở file kế tiếp khi bước hiện tại đạt "Xong khi".

| Bước | File | Ra | Cổng | Xong khi (tóm tắt) |
|:--|:--|:--|:--:|:--|
| P1 | [steps/P1-kiem-tra-input.md](steps/P1-kiem-tra-input.md) | Mode, input đạt / thiếu | — | Mọi IN đã đánh dấu, mode đã chốt |
| P2 | [P2-y-tuong.md](steps/P2-y-tuong.md) / [P2-anh-xa-skill-cu.md](steps/P2-anh-xa-skill-cu.md) | Phiếu ý tưởng (+ bảng ánh xạ) | — | Đủ 5 mục phiếu ý tưởng |
| P3 | [steps/P3-chon-dang.md](steps/P3-chon-dang.md) | Dạng, thư mục nháp | R-00 | BA chọn D |
| P4 | [steps/P4-input.md](steps/P4-input.md) | Mục 1. INPUT | — | Mọi input chính có dòng IN |
| P5 | [steps/P5-process.md](steps/P5-process.md) | Mục 2. PROCESS (+ `steps/`) | R-00 | BA chọn D |
| P6 | [steps/P6-output.md](steps/P6-output.md) | Mục 3. OUTPUT, Phạm vi | — | Mọi OUT có bước Ra |
| P7 | [steps/P7-soat-rules.md](steps/P7-soat-rules.md) | OUT-05 | R-00 | Mọi L-xx là Có, BA chọn D |
| P8 | [steps/P8-ghi-bao-cao.md](steps/P8-ghi-bao-cao.md) | OUT-01, OUT-04, OUT-06 | — | Mọi file nháp đã có bản chính thức |

**Trạng thái** (để chạy tiếp khi phiên bị đứt):
- Nơi lưu: `.scratch/ba-skill-create/<name>/_state.md` (OUT-03), khuôn F-03.
- Trường: `steps_completed`, `input_documents`, `mode`, `layout`, `name`.
- Mỗi bước đạt "Xong khi" → ghi kết quả bước vào `_state.md` (P2) hoặc bản nháp (P4–P6), thêm tên file bước vào `steps_completed`, rồi mới mở file bước kế tiếp.
- P1 luôn kiểm trạng thái trước: có `_state.md` mà `steps_completed` chưa có P8 → đọc lại mọi file trong `input_documents` và bản nháp, mở file của bước sau bước cuối trong `steps_completed`.

### 2.2 Prompt Rules

| Mã | Luật |
|:--|:--|
| R-00 | Cổng duyệt BA: trình nội dung cần duyệt, in `[D] Duyệt · [S] Sửa · [H] Huỷ` rồi dừng chờ. **D** → sang bước kế tiếp. **S** → sửa theo góp ý, trình lại. **H** → dừng, giữ nguyên trạng thái để chạy tiếp sau, báo những file đã ghi. |
| R-01 | Nội dung nghiệp vụ (mục đích, input, output, bước, luật nghiệp vụ) lấy từ lời BA hoặc từ skill cũ. Chỗ chưa có → hỏi BA; BA chưa trả lời thì ghi `[cần BA bổ sung]` tại chỗ. |
| R-02 | Cấu trúc copy nguyên văn từ khung trong IN-01: giữ đủ heading, thứ tự mục, tên cột bảng, R-00, khối Trạng thái (step-file). |
| R-03 | MIGRATE: giữ nguyên nghiệp vụ, chỉ đổi cấu trúc và cách viết. Đoạn nào không gán được vào khung, hoặc vi phạm L-05 / L-06 → "Đề xuất bỏ / viết lại", BA quyết ở cổng P3. |
| R-04 | Chỉ ghi vào `.cursor/skills/` ở P8, sau khi BA chọn D ở cổng P7; trước đó mọi file chỉ ghi vào `.scratch/ba-skill-create/<name>/`. |
| R-05 | MIGRATE: lưu toàn bộ thư mục skill cũ vào `_old/` trong thư mục nháp trước khi ghi đè. |
| R-06 | CREATE: `name` khác mọi skill trong IN-05. |
| R-07 | Version: CREATE → `1.0.0`. MIGRATE → tăng MINOR của version cũ (skill cũ không ghi version → `1.1.0`). `Last Updated` = ngày chạy. |

### 2.3 Format

| Mã | Quy định |
|:--|:--|
| F-01 | Skill viết đúng khung của dạng đã chọn ở P3; ngôn ngữ thân tiếng Việt, mã `IN-xx`, `P<số>`, `R-xx`, `F-xx`, `OUT-xx` tiếng Anh. |
| F-02 | Bản nháp đặt ở `.scratch/ba-skill-create/<name>/` với đúng cấu trúc thư mục của skill thật (`SKILL.md`, `steps/`, `references/`). |
| F-03 | `_state.md`: frontmatter có `name`, `mode`, `layout`, `steps_completed`, `input_documents`; thân có mục `## Phiếu ý tưởng`, `## Bảng ánh xạ` (MIGRATE), `## Quyết định của BA` (mỗi cổng một dòng: bước, lựa chọn, nội dung sửa). |
| F-04 | OUT-05: bảng 4 cột (L-xx · Có / Không · Vị trí · Đã sửa) phủ mọi luật áp dụng cho dạng đã chọn. |

---

## 3. OUTPUT

> **Vai trò BA:** kiểm soát chất lượng. Skill tự soát theo RULES.md (P7) trước; BA kiểm phần máy không kiểm được (mục 3.2) trước khi chạy thử skill mới.

### 3.1 Danh sách output

| Mã | Output | Đường dẫn | Tạo / Cập nhật | Bước | Template |
|:--|:--|:--|:--|:--|:--|
| OUT-01 | Skill chính thức | `.cursor/skills/<name>/` | Tạo (CREATE) / Ghi đè (MIGRATE) | P8 | IN-01 |
| OUT-02 | Bản nháp skill | `.scratch/ba-skill-create/<name>/` | Tạo | P3 – P6 | IN-01 |
| OUT-03 | Trạng thái phiên | `.scratch/ba-skill-create/<name>/_state.md` | Tạo / Cập nhật | P1 – P8 | F-03 |
| OUT-04 | Bản cũ (MIGRATE) | `.scratch/ba-skill-create/<name>/_old/` | Tạo | P8 | — |
| OUT-05 | Kết quả soát RULES | Trong chat | Tạo | P7 | F-04 |
| OUT-06 | Báo cáo tổng kết | Trong chat | Tạo | P8 | [P8-ghi-bao-cao.md](steps/P8-ghi-bao-cao.md) |

### 3.2 Checklist kiểm soát chất lượng cho BA

- [ ] Mỗi "Xong khi" đúng là điều BA dùng để biết bước đó đã xong trong thực tế.
- [ ] Các luật R-xx phản ánh đúng nghiệp vụ, không thiếu luật BA vẫn áp khi làm tay.
- [ ] Không còn `[cần BA bổ sung]` trong skill chính thức.
- [ ] MIGRATE: đọc lướt `_old/SKILL.md` và skill mới, nghiệp vụ không mất đoạn nào.
- [ ] Đã lên lịch chạy thử skill mới trên một case thật.

---

## Phạm vi & chuyển giao

| Việc | Thuộc |
|:--|:--|
| Sửa bộ template hoặc RULES.md | BA chủ template, sửa tay tại `docs/agents/ba-skill-template/` |
| Skill ngoài họ `ba-*` (kỹ thuật, `bmad-*`) | Theo khuôn riêng của từng bộ |
| Chạy thử skill mới trên case thật | BA gọi `/<name>` |
