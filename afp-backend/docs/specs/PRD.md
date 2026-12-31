# PRD — afp-backend · Giai đoạn 1

> Schema: DEV-PRD-1.1 · Version: v2.33 · Ngày: 31/12/2026 (thay v2.32)
> Nguồn (thứ tự thắng khi mâu thuẫn, theo `CLAUDE.md` gốc): **[0]** `afp-ecosystem/progress/DECISIONS.md` (đến 24/10/2026) > **[1]** `Docs-BA/` — BRD v0.8, SOW v0.4, Feature List v2.2 > **[2]** `afp-ecosystem/prd/PRD-GD1.md` v2.0 (tầng ràng buộc của file này) > **[3]** `afp-ecosystem/api-contracts/` — `_conventions.md` v0.1, `account-api.md`, `trip-api.md`, `itinerary-api.md`, `place-api.md`, `route-api.md`, `web-account-deletion.md` (đều v0.1 signed), `registry.md` (29 endpoint) > **[4]** PRD hệ (file này). Bổ trợ, không đứng trên thứ tự: ADR-E01 → E10 (đều **Proposed** — phụ thuộc ghi `⏳ ADR-Exx`), `afp-design/web/pages/*.md`, `afp-design/app/MASTER.md` §11, rule `afp-backend/.claude/rules/00`–`09`.
> Terminology lock: đã áp (`.claude/skills/atp-brd-constants/project_constants.md` + bảng thuật ngữ PRD-GD1 §2).
> Change log: v2.34 — 31/12/2026 — FR-BE-65: thêm AC-BE-65.16 → 65.20 (nơi tự thêm, tên khu vực đang đứng, nơi gần đó từ Vietmap, CR-025, TASK-230). Đồng bộ `community-api.md` v0.7 (CASC-E-068). Bình đồng ý 31/12/2026, chờ Sang duyệt trên PR.
> Change log: v2.33 — 31/12/2026 — FR-BE-65: thêm AC-BE-65.11 → 65.15 (gắn bài check-in vào chuyến, Kỷ niệm, TASK-220). Đồng bộ `community-api.md` v0.6 (CASC-E-067). Bình yêu cầu 31/12/2026, chờ Sang duyệt trên PR.
> Change log: v2.32 — 31/12/2026 — thêm FR-BE-71 (chi tiêu của chuyến, CR-029, TASK-219). Contract mới `expense-api.md` v0.1, `trip-api.md` v0.7 (CASC-E-066). Bình chọn 31/12/2026, Sang đồng ý 31/12/2026 (Bình báo lại).
> Change log: v2.31 — 31/12/2026 — thêm FR-BE-70 (tour quanh điểm đến, CR-028, TASK-218). Contract mới `tour-api.md` v0.1 (CASC-E-065). Bình chọn 31/12/2026, Sang đồng ý 31/12/2026 (Bình báo lại).
> Change log: v2.30 — 31/12/2026 — AC-BE-23.5: mức thời lượng theo loại áp dụng cả quán ăn, chỗ ở (CR-012 §5.4, TASK-217). Đồng bộ `place-api.md` v0.11 (CASC-E-064). Bình chọn 31/12/2026, Sang đồng ý 31/12/2026 (Bình báo lại).
> Change log: v2.29 — 31/12/2026 — thêm AC-BE-47.4 → 47.6 (tìm người, TASK-215), AC-BE-65.10 (ảnh nơi trong gợi ý, TASK-216). Đồng bộ `community-api.md` v0.5 (CASC-E-063).
> Change log: v2.28 — 31/12/2026 — thêm FR-BE-68 (đi cùng nhau, CR-027, TASK-212, 213), FR-BE-69 (nhóm chat của chuyến, TASK-214). Contract mới `collab-api.md` v0.1 (CASC-E-061), `chat-api.md` v0.3 (CASC-E-062). Bình chọn làm trước 31/12/2026, Sang đồng ý 31/12/2026 (Bình báo lại).
> Change log: v2.27 — 31/12/2026 — FR-BE-51: thêm AC-BE-51.4 → 51.6, trang chờ của link chia sẻ (TASK-207). Đồng bộ `community-api.md` v0.4 (CASC-E-059). Sang duyệt yêu cầu 30/12/2026 (travel-backend issue #188).
> Change log: v2.27 — 31/12/2026 — FR-BE-64, AC-BE-64.2, 64.3: ảnh ngoài cho cả điểm tham quan (CR-020 §8, TASK-180). Đồng bộ `place-api.md` v0.10 (CASC-E-060). Bình chọn 31/12/2026; chờ Sang duyệt trên PR.
> Change log: v2.26 — 30/12/2026 — thêm FR-BE-67 (nhắn riêng hai người, CR-023, TASK-193, 194). Contract mới `chat-api.md` v0.1 (CASC-E-055). Bình chốt làm 30/12/2026, chờ Sang duyệt trên PR. Số v2.25, FR-BE-66 dành cho CR-022.
> Change log: v2.25 — 30/12/2026 — thêm FR-BE-66 (ghi chú, ngân sách riêng, nơi dự phòng của hoạt động, CR-022, TASK-189 → 192); sửa AC-BE-41.3. Đồng bộ `itinerary-api.md` v0.21 (CASC-E-054). Số v2.24, FR-BE-65 dành cho bài check-in (TASK-187, 188). Bình chốt CQ-IT-11, CQ-IT-12 ngày 30/12/2026; phạm vi: Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026.
> Change log: v2.24 — 30/12/2026 — thêm FR-BE-65 (bài check-in, TASK-187, 188). Đồng bộ `community-api.md` v0.3 (CASC-E-053). Bình chốt làm 30/12/2026, chờ Sang duyệt trên PR.
> Change log: v2.23 — 30/12/2026 — AC-BE-40.6: danh sách địa điểm xếp theo số lượt đánh giá trước, điểm đánh giá sau (TASK-186, CQ-PL-01). Đồng bộ `place-api.md` v0.9 (CASC-E-052). Bình chọn 30/12/2026, chờ Sang duyệt trên PR.
> Change log: v2.22 — 30/12/2026 — FR-BE-08: thêm AC-BE-08.8, Backend tự chạy tiếp bước xoá danh tính IdP khi lần đầu lỗi (TASK-184). Không đổi contract. Bình chọn cách làm 30/12/2026, chờ Sang duyệt trên PR.
> Change log: v2.21 — 30/12/2026 — thêm FR-BE-64 (ảnh ngoài cho quán ăn, chỗ ở ở bản demo nội bộ, CR-020, TASK-180). Đồng bộ `place-api.md` v0.8 (CASC-E-048). Bình chọn 30/12/2026; Sang đồng ý, Bình báo lại 30/12/2026; chờ Sang duyệt trên PR.
> Change log: v2.20 — 29/12/2026 — Thêm FR-BE-63 (ảnh đại diện) theo issue travel-backend #141 (Sang chốt 26/12/2026), TASK-176, 177. Đồng bộ `community-api.md` v0.2, `media-api.md` v0.1.2, `notification-api.md` v0.1.1 (CASC-E-047).
> Change log: v2.19 — 29/12/2026 — thêm FR-BE-62 (ảnh điểm đến, TASK-174). Đồng bộ `trip-api.md` v0.5 (CASC-E-046). Sang đồng ý, Bình báo lại 29/12/2026.
> Change log: v2.18 — 29/12/2026 — FR-BE-43: thêm AC-BE-43.8, 43.9, số phút từng chặng của thứ tự nhập và thứ tự đề xuất (TASK-173). `route-api.md` v0.3 (CASC-E-045).
> Change log: v2.17 — 29/12/2026 — CR-019: thêm FR-BE-59 (thêm một nơi vào lịch), FR-BE-60 (riêng tư và xoá nơi tự thêm); thêm AC-BE-14.5, 19.6, 35.9, 36.7, 36.8, 52.4, 55.4, AC-AI-02.8; sửa AC-BE-39.1, 39.2. Đồng bộ `itinerary-api.md` v0.20, `place-api.md` v0.7, `trip-api.md` v0.4, `community-api.md` v0.1.4, `assistant-api.md` v0.4 (CASC-E-044). Bình chốt, Sang đồng ý, Bình báo lại 29/12/2026.
> Change log: v2.16 — 29/12/2026 — FR-BE-23, 24: AC-BE-23.1, 23.2, 23.3, 24.4 tách luật khi cờ `PLANNER_DAY_SPREAD` tắt và bật; thêm AC-BE-23.16 (chừa giờ ăn, nghỉ, nhận và trả phòng), 23.17 (trải giờ) (TASK-161, 162). Đồng bộ BRULE-ATP-45, 53, `itinerary-api.md` v0.19, `trip-api.md` v0.3 (CASC-E-043). Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại).
> Change log: v2.15 — 29/12/2026 — FR-BE-31: thêm AC-BE-31.7, 31.8, hạn chi của từng nhịp và thứ tự giảm khi vượt (TASK-160). Đồng bộ BRULE-ATP-11, 52, `itinerary-api.md` v0.18 (CASC-E-042). Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026.
> Change log: v2.14 — 28/12/2026 — FR-BE-28: đổi thứ tự chọn quán ở AC-BE-28.7, thêm AC-BE-28.9 (mức trần mỗi suất, quán đáng tin, quán chay) (TASK-159). Đồng bộ BRULE-ATP-28, `itinerary-api.md` v0.17, `place-api.md` v0.6 (CASC-E-041). Sang đồng ý, Bình báo lại 28/12/2026.
> Change log: v2.13 — 28/12/2026 — FR-BE-22: thêm AC-BE-22.10, chỉ gửi AI điểm tham quan và có giới hạn mỗi điểm đến; sửa AC-BE-22.6 và FR-BE-26 về thứ tự gửi cho khớp code (TASK-158). Không đổi contract. Bình chốt 28/12/2026, chờ Sang duyệt PR.
> Change log: v2.12 — 28/12/2026 — FR-BE-27: thêm AC-BE-27.6, chọn nơi lưu trú vừa ngân sách trước (TASK-157). Sang duyệt theo đề xuất, Bình báo lại 28/12/2026.
> Change log: v2.11 — 28/12/2026 — FR-BE-22, FR-BE-23: code thay địa điểm trùng giữa các phương án và địa điểm lặp; không gọi AI lần hai vì trùng hay vì thiếu nhịp (sửa AC-BE-22.8, AC-BE-23.13; thêm AC-BE-23.15, TASK-144). Không đổi contract. Sang duyệt theo đề xuất, Bình báo lại 28/12/2026; gồm cả câu dừng thay khi nguồn tuyến hỏng ở AC-BE-23.15.
> Change log: v2.10 — 28/12/2026 — CR-015, ba nhịp đi: FR-BE-32 viết lại (AC-BE-32.1 → 32.6 thay bằng 32.7 → 32.11); sửa G-BE-04, AC-BE-22.8, AC-BE-33.1, AC-BE-45.4, NFR-AI-04; thêm AC-BE-22.9, AC-BE-23.14, AC-BE-33.7, AC-BE-35.8, AC-AI-02.7. `itinerary-api.md` v0.14 (CASC-E-038). TASK-138 → 140. Bình chốt hướng 27/12/2026, chờ Sang duyệt.
> Change log: v2.9 — 27/12/2026 — FR-BE-27, FR-BE-28: nơi ở có giá xếp trước; quán trong 3 km, chưa gợi ý ở ngày trước, rồi có giá xếp trước; quán chia vào bữa theo loại quán (AC-BE-27.1, 27.5, 28.7; thêm AC-BE-28.8, TASK-141). Đồng bộ BRULE-ATP-28, F-GD1-22, `itinerary-api.md` v0.15, `place-api.md` v0.5 (CASC-E-039). Bình chốt nội dung 28/12/2026, chờ Sang duyệt qua PR travel-spec #171.
> Change log: v2.8 — 26/12/2026 — FR-AI-02 thêm AC-AI-02.6 (mã ngắn trong dữ liệu trao đổi với AI, TASK-117); FR-AI-04 thêm AC-AI-04.6 (đổi prompt hoặc mô hình thì chạy EVAL-06, TASK-116) (Bình đồng ý hướng 26/12/2026, chờ Sang duyệt). Không đổi contract.
> Change log: v2.7 — 26/12/2026 — CR-014 đợt 2: thêm AC-BE-58.8 (ảnh địa điểm), AC-BE-44.10 (nạp ảnh). `place-api.md` v0.4 (CASC-E-037).
> Change log: v2.6 — 26/12/2026 — CR-014 đợt 1: thêm AC-BE-58.7 (loại quán ăn, số điện thoại), AC-BE-44.9. `place-api.md` v0.3 (CASC-E-036). Ảnh địa điểm làm sau.
> Change log: v2.5 — 25/12/2026 — FR-BE-23 thêm AC-BE-23.12 (hết địa điểm dự phòng AI đề xuất thì lấp bằng địa điểm chưa dùng trong danh mục) và AC-BE-23.13 (thay hoặc bỏ địa điểm lặp, BUG-012) (Bình đồng ý 25/12/2026, chờ Sang duyệt, TASK-105). Không đổi contract.
> Change log: v2.4 — 25/12/2026 — CR-012: §1, AC-BE-23.5, AC-BE-44.2, 44.3 cho phép mức thời lượng đặt sẵn theo loại địa điểm trong dữ liệu. CR-013: thêm FR-BE-58 (chi tiết địa điểm, nơi gần đó), AC-BE-44.8. `place-api.md` v0.2 (CASC-E-035). Bình chốt, Sang đồng ý 25/12/2026.
> Change log: v2.3 — 25/12/2026 — FR-BE-23 thêm AC-BE-23.11: lấp khoảng trống cuối ngày bằng địa điểm dự phòng AI đề xuất (Bình chốt 25/12/2026, TASK-104). Không đổi contract.
> Change log: v2.2 — 25/12/2026 — AC-BE-28.1, 28.4, 30.2: ba chỗ ăn uống theo bữa, tiền ăn theo quán trưa, quán tối, bữa sáng ước tính, không gồm cà phê (TASK-080, 081; BRULE-ATP-28, 46 sửa cùng PR).
> Change log: v2.1 — 18/12/2026 — DX-03 chốt không làm ở GĐ1 (Bình): §1, §5, §7, §9 dòng 21, §10, §11.1, M-09, M-17 ghi đã chốt; endpoint huỷ gỡ khỏi contract (`itinerary-api.md` v0.10, CASC-E-026). Không đổi FR, AC
> Change log: v2.0 — 17/12/2026 — Thêm §3.I Cộng đồng (module `community`, FR-BE-47 → 57) theo CR-007 và `community-api.md` v0.1.1; thêm NFR-BE-17 (quyền xem cộng đồng), NFR-BE-18 (chặn và theo dõi đồng thời). Nguồn nghiệp vụ: RD PRD v0.7 nhóm E, FR-CD-48 (Sang duyệt 15/12/2026). Bình chốt 17/12/2026.
> Change log: v1.9 — 17/12/2026 — FR-BE-28 thêm AC-BE-28.7, AC-BE-28.1 trỏ thứ tự sang 28.7, AC-BE-28.4 và AC-BE-30.2 tính tiền ăn theo quán ăn đầu tiên: gợi ý ăn uống theo từng phương án, quán ăn trước quán cà phê (tối đa 1 khi đủ quán ăn), quán không phải chuỗi trước, ưu tiên quán mở giờ ăn và gần địa điểm trong ngày; sửa AC-BE-28.6 (Bình chốt 17/12/2026, TASK-043; BRULE-ATP-28 chờ Sang xác nhận). Không đổi contract.
> Change log: v1.8 — 12/12/2026 — FR-BE-23 thêm AC-BE-23.10: lấp khoảng trống từ 2 giờ bằng địa điểm dự phòng AI đề xuất; AC-AI-02.2 schema đầu ra AI thêm danh sách dự phòng theo ngày (Bình chốt 12/12/2026, TASK-042). Không đổi contract.
> Change log: v1.7 — 12/12/2026 — FR-BE-22 thêm AC-BE-22.8: các phương án AI trả quá giống nhau thì gọi AI thêm tối đa một lần (Bình chốt 12/12/2026, TASK-041). `itinerary-api.md` v0.8 §3.11 (CASC-E-019).
> Change log: v1.6 — 11/12/2026 — FR-BE-23 xếp giờ theo buổi; thứ tự trong buổi do code sắp theo khoảng cách (TASK-040). Thêm AC-BE-23.8 mốc buổi chiều 12:00, tối 17:00 là cận dưới (Bình chốt 11/12/2026, TASK-039) và AC-BE-23.9 sắp thứ tự trong buổi không làm giảm số hoạt động có giờ (TASK-040). Không đổi contract.
> Change log: v1.5 — 10/12/2026 — AC-BE-29.7 bỏ "chờ CQ-IT-04": chi phí chặng liên tỉnh giữ `unknown`; thêm AC-BE-31.6 cờ `excludesIntercityTransport` ép `isIncomplete = true`, tổng và xếp hạng giữ nguyên (CQ-IT-04 đóng, Bình chốt 09/12/2026; `itinerary-api.md` v0.7, CASC-E-018, TASK-038).
> Change log: v1.4 — 09/12/2026 — FR-BE-16 thêm `intercityTransport` (CQ-TR-07 đóng, `trip-api.md` v0.2); AC-BE-29.7 chặng liên tỉnh đọc bảng `intercity_leg` theo phương tiện liên tỉnh của chuyến đi; FR-BE-43 nhận `intercityTransport`, thiếu dữ liệu ⇒ `insufficient_data`, không thay phương tiện (OQ-12 đóng, `route-api.md` v0.2, ADR-E05 sửa 09/12/2026 lần 2).
> Change log: v1.3 — 09/12/2026 — FR-BE-04, 05, 09, 10: thư xác minh, đặt lại mật khẩu do Firebase gửi, liên kết mở trang hành động của Firebase thay trang của module `web` (ADR-E06 sửa 09/12/2026, `account-api.md` v0.3, TASK-034); OQ-20 đóng theo hạn của Firebase.
> Change log: v1.2 — 03/12/2026 — AC-BE-34.3, 34.6 làm rõ thứ tự khi phương án đã bị bỏ: đã có báo cáo ⇒ `200` kèm báo cáo cũ; báo lần đầu ⇒ `410`. Tạm áp CQ-IT-01 (1.000 ký tự) và CQ-TR-05 (xoá chuyến đi xoá báo cáo); `itinerary-api.md` v0.4 (CASC-E-011, TASK-019). v1.1 — 01/12/2026 — đồng bộ PRD-GD1 v2.2 (hiệu chỉnh 26/10/2026): AC-BE-24.4 miễn thêm ngày có khung giờ còn lại dưới 2 giờ do giờ đi hoặc giờ về (AC-F14.9, BRULE-ATP-45); AC-BE-30.1, 30.2 lưu trú theo số đêm từng điểm đến, ăn uống cộng theo từng ngày với giá lựa chọn 1 dùng cho cả 3 bữa (AC-F24.7, BRULE-ATP-46); đóng OQ-BE-07; `itinerary-api.md` v0.2 (CASC-E-009). v1.0 — 24/10/2026 — viết lại toàn bộ từ khung v0.1 "7 mục" sang DEV-PRD-1.1 theo DECISIONS 24/10/2026; 46 FR-BE + 4 FR-AI, 16 NFR-BE + 4 NFR-AI, 12 câu hỏi mở mới `OQ-BE-01`…`12`, 18 điểm vênh nguồn (§11.4). Danh sách TASK đề xuất ở `sprints/SPRINT-0.md` §Backlog.
> Phạm vi: **chỉ Giai đoạn 1** (cổng M1). Phần GĐ2, GĐ3 nối ở cuối file dạng `# PHẦN GĐn — Δ`, không sửa phần GĐ1.

**Quy ước mã trong file này**

| Mã | Nghĩa | Ghi chú |
|---|---|---|
| `FR-BE-NN` | Yêu cầu chức năng tầng Backend | Theo `docs/specflow/TRACEABILITY.md` §2. Nhóm ở tiêu đề mục, số chạy liên tục, không tái dùng |
| `FR-AI-NN` | Yêu cầu riêng phần AI | Bắt buộc theo rule `07-ai-project.md` |
| `AC-BE-NN.k` · `AC-AI-NN.k` | Tiêu chí nghiệm thu của FR-BE-NN / FR-AI-NN | Không trùng `AC-ATP-xx` (BRD) và `AC-Fnn.k` (PRD-GD1) |
| `NFR-BE-NN` · `NFR-AI-NN` | Yêu cầu phi chức năng | NFR-AI: chất lượng, quyền riêng tư, độ trễ (rule 07) |
| `R-BE-NN` | Rule tầng PRD hệ | `BR-ATP` là *business requirement* của BRD, `R-NN` là rule PRD-GD1 — nên dùng `R-BE` |
| `INT-NN` | Điểm tích hợp ngoài | Dùng lại mã PRD-GD1 §10 |
| `OQ-BE-NN` | Câu hỏi mở mới phát sinh ở PRD hệ | Đề xuất Ecosystem TL cấp mã `OQ-NN` chính thức trong `OPEN-QUESTIONS-TRACKER.md` |
| `SP-NN` · `CT-NN` · `EVAL-NN` | Kịch bản test · contract test · eval | `docs/specs/TEST_PLAN.md`, `evals/README.md` |

Tầng AC (theo skill `gen-dev-prd`): dòng không gắn nhãn = **sourced** (mã nguồn ở cuối dòng) · `[derived]` = hệ quả tất yếu, nguồn không nói thẳng · `[chờ xác nhận — X]` = chưa đủ căn cứ, task chạm dòng này phải dừng hỏi. `⏳` = quyết định tạm đã có trong contract/ADR, kèm mã câu hỏi.

Đường dẫn endpoint viết tắt: bỏ tiền tố `/api/app/v1` (surface `app`); surface `web` ghi đủ `/api/web/v1/…`.

---

## 0. Context block cho agent

afp-backend là máy chủ duy nhất của AI Travel Planner — ứng dụng Android trên Google Play lập lịch trình du lịch trong nước cho 6 điểm đến (Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu). Backend sở hữu tài khoản ATP, chuyến đi, **job tạo phương án bằng AI**, bộ xếp giờ và bộ kiểm hợp lệ tất định, ước tính chi phí, xếp hạng, lịch trình, dữ liệu địa điểm, xoá dữ liệu, và các **trang web công khai** (chính sách quyền riêng tư, yêu cầu xoá tài khoản, xác minh email, đặt mật khẩu mới). Mục tiêu số một GĐ1: **AI tạo được lịch trình** — 100% chuyến trong bộ 20 chuyến mẫu nhận ≥1 phương án do AI tạo, chạy 3 lần đều đạt (OBJ-ATP-02, AC-F14.3, AC-F38.6). Nguyên tắc bất biến: AI đề xuất, người dùng quyết định (BRULE-ATP-01); **AI chỉ chọn ID địa điểm từ danh sách đã cấp, code đặt giờ và quyết hợp lệ** (R-01, R-06, ADR-E03); thiếu dữ liệu thì ghi "chưa xác định" / "chưa gồm" / "gợi ý chưa xếp giờ", không đoán, không dùng 0 thay cho "không biết". Ràng buộc lớn nhất: nhà cung cấp AI, dữ liệu địa điểm, bản đồ, email chưa chốt (mọi ADR-E đang Proposed) và lịch 3 tuần.

**Thuật ngữ tầng hệ** (bổ sung bảng thuật ngữ PRD-GD1 §2, không thay)

| Thuật ngữ | Nghĩa | Cấm dùng thay |
|---|---|---|
| Đầu vào lập lịch | Kết quả F-GD1-12: điểm đến theo thứ tự, số ngày lịch, ngân sách, số người (hoặc tạm tính 1), sở thích hiệu lực, phương tiện hiệu lực, khung giờ | "prompt" |
| Job tạo phương án | Một lượt tạo phương án chạy ở job nền của backend (thread pool trong tiến trình), có trạng thái `queued` · `running` · `succeeded` · `failed` · `cancelled` (`itinerary-api.md` §3.1) | "request AI" |
| Ứng viên | Địa điểm thuộc dữ liệu điểm đến của chuyến đi, được cấp cho AI dạng ID + thuộc tính tối thiểu | — |
| Bộ xếp giờ | Hàm thuần gán giờ cho các ID AI đã chọn theo khung giờ, giờ mở cửa, thời lượng, chặng | "AI xếp giờ" |
| Bộ kiểm | Hàm thuần quyết một phương án có là "phương án hợp lệ" hay không (R-06) | — |
| Bản ghi chạy AI | Bản ghi mỗi lần gọi AI: version prompt, mô hình đã ghim, ID ứng viên, đầu ra thô, vi phạm, độ trễ (ADR-E03) | "log AI" |
| Phương án chờ chọn | Phương án của job `succeeded`, giữ trên máy chủ tới khi người dùng chọn, tạo lại hoặc xoá chuyến đi (AC-F16.5) | — |
| Tài khoản ATP | Bản ghi `Account` của Backend, gắn 1-1 với danh tính ở nhà cung cấp danh tính (IdP) (`account-api.md` §1.1) | — |
| Đội vận hành | Sang hoặc Bichla — xử lý yêu cầu xoá qua web, nạp dữ liệu (AC-F09.5, ADR-E04) | "admin" |

## 1. Problem statement · Goals · Non-goals

**Problem.** Người tự lên lịch trình du lịch trong nước phải tự ghép dữ liệu rời rạc thành kế hoạch theo ngày, dễ vượt ngân sách và dễ xếp sai giờ mở cửa (SOW §1; BRD §2). Ở tầng hệ, bài toán là: sinh tối đa 3 phương án **do AI đề xuất** nhưng **đúng ràng buộc cứng** (số ngày, không chồng giờ, giờ mở cửa đã biết), có chi phí ước tính minh bạch và xếp hạng tất định theo ngân sách, trong p95 < 60 giây, không để AI bịa địa điểm, giờ hay giá (PRD-GD1 §2, R-01, R-06).

**Goals** (mốc cổng M1, trừ G-BE-06)

| Mã | Goal tầng hệ | Success metric (từ nguồn) | Trace |
|---|---|---|---|
| G-BE-01 | Pipeline AI tạo được phương án cho chuyến đi thật | 100% chuyến trong bộ 20 chuyến (6 điểm đến) nhận ≥1 phương án theo ngày do AI tạo; 3 lần chạy trên bản build nghiệm thu đều đạt | G-01 · OBJ-ATP-02 · AC-F14.3, F38.4, F38.6 |
| G-BE-02 | Phương án phù hợp | ≥ 2/3 phương án hiển thị phù hợp, trung bình trên 20 chuyến (EVAL-01) | G-02 · NFR-ATP-20 · AC-F38.3 |
| G-BE-03 | Có lịch trình nhanh | Job tạo phương án p95 < 60 giây khi nhà cung cấp AI bình thường | G-03 · NFR-ATP-11 |
| G-BE-04 | Phương án đúng nhịp đi và đúng thứ tự ⟨Δ 27/12 CR-015⟩ | 100% lần tạo có mọi phương án đúng BRULE-ATP-17, 51 | G-04 · OBJ-ATP-20 · AC-F15.11 |
| G-BE-05 | Đủ điều kiện Google Play phía máy chủ | URL công khai trang chính sách + trang xoá tài khoản có bản đầu trước khi mở closed testing; xoá tài khoản trong app và qua web xoá thật | G-06 · F-GD1-09, 36 · NFR-GD1-02 · WORKFLOW §8 |
| G-BE-06 | Dùng được bất cứ lúc nào | Máy chủ sẵn sàng ≥99,5%/tháng, đo từ tháng đầu sau khi công khai (không phải tiêu chí cổng) | G-05 · NFR-ATP-12 |

**Non-goals** (Backend chủ đích KHÔNG làm ở GĐ1)

- Mọi mục ngoài phạm vi của PRD-GD1 §5: đặt dịch vụ, thanh toán, affiliate, theo dõi lượt bấm; đồng bộ offline hoặc thời gian thực; iOS; điểm đến ngoài 6 điểm đến; tiền tệ khác VND; tự huấn luyện mô hình; chat, video, marketplace; tính năng GĐ2, GĐ3.
- **Không tự ước tính thời lượng tham quan hay giờ mở cửa lúc tạo lịch trình** (BRULE-ATP-19; Q-10). Mức thời lượng theo loại địa điểm nằm sẵn trong tệp dữ liệu, có nhãn ước tính (CR-012).
- **Không có đường lui không-AI** trình bày như phương án AI khi nhà cung cấp lỗi — chỉ báo lỗi, giữ lịch trình đã lưu (ADR-E03 ⏳; AC-F14.3, F14.4).
- **Không cho người dùng huỷ lượt tạo đang chạy** — DX-03 chốt không làm ở GĐ1 (Bình, 18/12/2026; PRD-GD1 §16). Endpoint huỷ đã gỡ khỏi contract (`itinerary-api.md` v0.10, §11.1).
- Không thông báo đẩy, không analytics phía máy chủ, không truy vết phân tán ở GĐ1 (ADR-E09 ⏳; AC-F37.5).
- Không có giao diện quản trị: đội vận hành xử lý yêu cầu xoá và nạp dữ liệu bằng lệnh vận hành (PRD-GD1 §6 "GĐ1 không có vai quản trị viên").
- Không dùng giao thông thời gian thực khi lấy tuyến (ADR-E05 ⏳).
- Không trả "mức phù hợp sở thích", giá đặt chỗ hay liên kết affiliate trong response (`itinerary-api.md` §3.10).
- Không tự sửa lịch trình khi chuyến đi đổi thông tin (BRULE-ATP-01, 48).

## 2. Personas & Roles

| Mã | Role | Mô tả | Quyền mức nghiệp vụ với Backend |
|---|---|---|---|
| KH | Khách | Mở app, chưa có tài khoản ATP | Gọi `GET /account/legal`, `POST /account/password-reset-requests`; có danh tính IdP thì gọi `POST /account/me`. **Không** đọc, tạo chuyến đi |
| ND | Người dùng | Có tài khoản ATP, gửi ID token IdP hợp lệ | Đọc/sửa hồ sơ, chuyến đi, phương án, lịch trình **của chính mình**; tạo job; xoá tài khoản. **Không** thấy dữ liệu tài khoản khác (R-03) |
| CTK | Chủ tài khoản qua web | Mở trang xoá tài khoản, không đăng nhập | Gửi yêu cầu xoá **tài khoản của email mình nhận được mã** (AC-F09.3). **Không** đọc dữ liệu tài khoản |
| VH | Đội vận hành (Sang, Bichla) | Chạy lệnh vận hành trên môi trường được cấp quyền | Xử lý yêu cầu xoá đã xác minh (AC-F09.5); nạp dữ liệu địa điểm (AC-F34.7). **Không** đọc nội dung chuyến đi của người dùng ngoài mục đích xử lý yêu cầu `[derived]` |
| HT | Hệ thống (api, kèm job nền) | Máy chủ, bộ máy lập lịch, việc định kỳ | Phân tích yêu cầu, gọi AI, xếp giờ, kiểm, tính chi phí, xếp hạng; hết hạn yêu cầu xoá; dọn bản ghi. **Không** tự đổi lịch trình đã lưu (BRULE-ATP-01) |
| CDA | Chủ dự án (Sang) | | Chốt bộ 20 chuyến; chấm EVAL-01; duyệt nội dung chính sách; xác minh chéo dữ liệu (ADR-E04 ⏳) |
| NC | Người chấm | 2 người do chủ dự án mời | Chấm phương án trong EVAL-01 (AC-F38.2) |

App (`afp-app`) và trang web (module `web`) là **consumer** của contract, không phải role.

## 3. Functional Requirements

Mỗi FR tự chứa. **Module** theo `.claude/rules/03-structure.md`. **Endpoint** trích contract — field/mã lỗi không có trong contract thì không code (rule 09). FR có `[AT-RISK — INT-xx]` phụ thuộc nhà cung cấp chưa chốt; mọi FR phụ thuộc stack ⏳ ADR-E02.

### 3.A Tài khoản — module `account` (F-GD1-01 → 08, 39)

### FR-BE-01 — Xác thực token và kiểm phiên `[AT-RISK — INT-05]`

- **Mô tả:** Mọi endpoint cần đăng nhập kiểm ID token do IdP phát (chữ ký, `iss`, `aud`, `exp`), rút `sub`, tìm tài khoản ATP gắn với `sub`. Token chưa có tài khoản ATP chỉ được gọi `POST /account/me` và `GET /account/legal`. `GET /account/me` trả tài khoản hiện tại cho App khi khởi động.
- **Actor:** ND, KH (có danh tính IdP).
- **Module · Endpoint:** `account` (guard dùng chung mọi module) · `GET /account/me` (`account-api.md` §2.3) · hành vi chung §1.1, §4.1.
- **Input/Output:** `Authorization: Bearer <idToken>` → `Account` (§3.1 contract) hoặc lỗi `401 AUTH_`* / `403 ACCOUNT_NOT_REGISTERED`.
- **AC:**
  - AC-BE-01.1 — Given ID token hợp lệ của `sub` đã có tài khoản ATP When gọi `GET /account/me` Then trả `200` với `Account` của đúng `sub` đó (AC-F03.1, F04.1).
  - AC-BE-01.2 — Given token hợp lệ của `sub` chưa có tài khoản ATP When gọi bất kỳ endpoint cần đăng nhập trừ `POST /account/me` Then trả `403 ACCOUNT_NOT_REGISTERED` (`account-api.md` §1.1).
  - AC-BE-01.3 — Given thiếu token, token sai chữ ký/`iss`/`aud`, hoặc hết hạn When gọi Then lần lượt trả `401 AUTH_TOKEN_MISSING`, `AUTH_TOKEN_INVALID`, `AUTH_TOKEN_EXPIRED` và không dữ liệu nào bị đổi (AC-F03.5).
  - AC-BE-01.4 — Given token đã bị thu hồi bởi FR-BE-06 When gọi Then trả `401 AUTH_SESSION_REVOKED` (AC-F06.2).
  - AC-BE-01.5 — Given mọi request đọc/ghi dữ liệu người dùng Then mã tài khoản lấy từ token, không từ tham số client; tài nguyên của tài khoản khác trả `404 *_NOT_FOUND` như không tồn tại (R-03, `account-api.md` §4.1). `[derived]`
  - AC-BE-01.6 — Given sai mật khẩu 5 lần liên tiếp When đăng nhập bằng mật khẩu Then tạm khoá 15 phút (AC-F03.4) — phần này do IdP hay Backend thực hiện: `[chờ xác nhận — CQ-AC-01, OQ-BE-11]`.
- **Business rules áp dụng:** R-03 · R-BE-03 · R-BE-07.
- **Phụ thuộc:** INT-05 · ⏳ ADR-E06 · FR-BE-03.
- **Priority:** Must · Nền (khung).
- **Nguồn:** F-GD1-03, 04, 06 · FR-ATP-02, 03, 06 · `account-api.md` §1.1, §2.3, §4.1 · NFR-ATP-03.

### FR-BE-02 — Điều khoản hiện hành

- **Mô tả:** Trả phiên bản điều khoản hiện hành và URL công khai của điều khoản và chính sách quyền riêng tư, không cần đăng nhập, để App hiện ở màn đăng ký và gửi kèm khi đồng ý.
- **Actor:** KH, ND.
- **Module · Endpoint:** `account` · `GET /account/legal` (`account-api.md` §2.1).
- **Input/Output:** — → `{ termsVersion, termsUrl, privacyPolicyUrl }`.
- **AC:**
  - AC-BE-02.1 — Given không có token When gọi `GET /account/legal` Then trả `200` có `termsVersion` (≤32 ký tự), `termsUrl`, `privacyPolicyUrl` đều là URL HTTPS (AC-F39.3, F36.1).
  - AC-BE-02.2 — Given `privacyPolicyUrl` Then trùng URL trang chính sách của FR-BE-13 (URL khai ở Google Play) (`account-api.md` §3.1 bảng §2.1).
  - AC-BE-02.3 — Given `termsVersion` hiện hành Then trùng phiên bản in trên trang chính sách/điều khoản đang phục vụ (AC-F39.2; `web/pages/privacy-policy.md`). `[derived]`
  - AC-BE-02.4 — Given lỗi nội bộ When gọi Then trả `500 COMMON_INTERNAL_ERROR` trong envelope lỗi.
- **Business rules áp dụng:** R-BE-11.
- **Phụ thuộc:** FR-BE-13 · URL phụ thuộc tên miền `[chờ xác nhận — OQ-BE-01]`.
- **Priority:** Must · Nền.
- **Nguồn:** F-GD1-39, 36 · TR-ATP-04 · `account-api.md` §2.1.

### FR-BE-03 — Tạo tài khoản ATP kèm đồng ý 18+ `[AT-RISK — INT-05]`

- **Mô tả:** Sau khi khách có danh tính ở IdP (đăng ký email lần đầu hoặc Google lần đầu), App gửi bản đồng ý một ô (đủ 18 tuổi + điều khoản + xử lý dữ liệu cá nhân). Backend tạo tài khoản ATP gắn 1-1 với `sub`, lưu thời điểm và phiên bản điều khoản. Backend không nhận và không lưu mật khẩu.
- **Actor:** KH.
- **Module · Endpoint:** `account` · `POST /account/me` (`account-api.md` §2.2), header `Idempotency-Key`.
- **Input/Output:** `{ consent: { accepted, termsVersion } }` + token → `201`/`200` `Account`.
- **AC:**
  - AC-BE-03.1 — Given token của `sub` chưa có tài khoản, `consent.accepted = true`, `termsVersion` hiện hành When gọi `POST /account/me` Then trả `201`, tài khoản mới lưu `consent.termsVersion` và `consent.acceptedAt` (AC-F01.1, F39.2).
  - AC-BE-03.2 — Given `consent.accepted` khác `true` When gọi Then trả `422 ACCOUNT_CONSENT_REQUIRED`, không tạo tài khoản (AC-F39.1).
  - AC-BE-03.3 — Given `sub` đã có tài khoản ATP When gọi lại với `Idempotency-Key` khác Then trả `200` tài khoản sẵn có, không tạo bản thứ hai; cùng key ⇒ trả lại đúng response đầu kèm `Idempotent-Replayed: true` (AC-F01.6, R-04).
  - AC-BE-03.4 — Given `termsVersion` khác bản hiện hành When gọi Then trả `409 ACCOUNT_TERMS_VERSION_OUTDATED` (`account-api.md` §2.2).
  - AC-BE-03.5 — Given phương thức đăng nhập là Google When tạo tài khoản Then `emailVerification = not_required` và không gửi email xác minh (AC-F04.3, F02.3, BRULE-ATP-41); phương thức email/mật khẩu ⇒ `unverified` và xếp hàng gửi email xác minh, gửi lỗi không làm hỏng việc tạo (AC-F02.1 — phần gửi thư thuộc FR-BE-04, nhóm Hoàn thiện).
  - AC-BE-03.6 — Given email Google trùng tài khoản email đã xác minh When đăng nhập Google Then vào cùng tài khoản, `signInMethods` có cả `email_password` và `google`; trùng tài khoản chưa xác minh ⇒ vào cùng tài khoản, Backend gỡ mật khẩu ở Firebase, `signInMethods = ["google"]`, phiên mật khẩu mở trước đó trả `401 AUTH_SESSION_REVOKED` (AC-F04.5 sửa 18/12/2026, `account-api.md` v1.1 §2.3, TASK-066). Firebase gộp danh tính, Backend gỡ mật khẩu (CQ-AC-01 đóng 18/12/2026).
  - AC-BE-03.7 — Given mọi request tạo tài khoản Then body, log và CSDL Backend không chứa mật khẩu (AC-F01.4, NFR-ATP-01).
- **Business rules áp dụng:** R-04 · BRULE-ATP-41 · R-BE-02.
- **Phụ thuộc:** FR-BE-01, FR-BE-02 · INT-05 · ⏳ ADR-E06 · danh tính IdP mồ côi khi không đồng ý `[chờ xác nhận — CQ-AC-02]`.
- **Priority:** Must · Nền (khung).
- **Nguồn:** F-GD1-01, 04, 39, 02 · FR-ATP-01, 03 · `account-api.md` §2.2.

### FR-BE-04 — Gửi email xác minh và gửi lại `[AT-RISK — INT-04]`

> v1.3 (09/12/2026): thư do Firebase gửi, liên kết mở trang hành động của Firebase (ADR-E06 sửa 09/12/2026); liên kết cũ còn hạn vẫn xác minh được — thay vế "liên kết cũ hết hiệu lực" của AC-BE-04.1; thời hạn liên kết theo Firebase (AC-BE-04.6). Thực hiện ở TASK-034.

- **Mô tả:** Tài khoản email/mật khẩu chưa xác minh nhận email chứa liên kết mở trang xác minh (FR-BE-09). Người dùng yêu cầu gửi lại được.
- **Actor:** ND (tài khoản email chưa xác minh) · HT (gửi ngay sau FR-BE-03).
- **Module · Endpoint:** `account` + `integrations` (`Mailer`) · `POST /account/me/email-verification` (`account-api.md` §2.4), header `Idempotency-Key`.
- **Input/Output:** `{}` → `202 { sentAt }`.
- **AC:**
  - AC-BE-04.1 — Given tài khoản email chưa xác minh When gọi `POST /account/me/email-verification` Then trả `202` có `sentAt`, một email xác minh mới được xếp hàng gửi, liên kết cũ hết hiệu lực (AC-F02.4, F02.5).
  - AC-BE-04.2 — Given tài khoản đã xác minh When gọi Then `409 ACCOUNT_EMAIL_ALREADY_VERIFIED`; tài khoản chỉ có Google ⇒ `409 ACCOUNT_EMAIL_VERIFICATION_NOT_REQUIRED` (AC-F02.3).
  - AC-BE-04.3 — Given INT-04 lỗi và không xếp được thư When gọi Then `503 ACCOUNT_EMAIL_SEND_FAILED`, người dùng gọi lại được (SOW §9.2).
  - AC-BE-04.4 — Given cùng `Idempotency-Key` When gọi lại Then không gửi email lần hai, trả lại response đầu (R-04).
  - AC-BE-04.5 — Given tài khoản email chưa xác minh When dùng các endpoint khác Then không bị chặn vì chưa xác minh (AC-F02.6).
  - AC-BE-04.6 — Thời hạn liên kết `[chờ xác nhận — OQ-20]`; ngưỡng `429 COMMON_RATE_LIMITED` `[chờ xác nhận — OQ-16]`.
- **Business rules áp dụng:** BRULE-ATP-41 · R-BE-02 · R-BE-12.
- **Phụ thuộc:** FR-BE-03, FR-BE-09 · INT-04 · ⏳ ADR-E06 · tên miền gửi thư `[chờ xác nhận — OQ-BE-01]`.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-02 · FR-ATP-07 · `account-api.md` §2.4.

### FR-BE-05 — Yêu cầu đặt lại mật khẩu `[AT-RISK — INT-04]`

> v1.3 (09/12/2026): thư do Firebase gửi, liên kết mở trang đặt mật khẩu mới của Firebase thay trang do Backend phục vụ (AC-BE-05.1); `429` khi Firebase báo vượt hạn mức. Thực hiện ở TASK-034.

- **Mô tả:** Khách nhập email; Backend báo rõ kết quả. Email có phương thức mật khẩu và đã xác minh nhận liên kết mở trang FR-BE-10; email chưa đăng ký, chỉ Google hoặc chưa xác minh nhận `409` kèm lý do.
- **Actor:** KH.
- **Module · Endpoint:** `account` + `integrations` (`Mailer`) · `POST /account/password-reset-requests` (`account-api.md` §2.5), không cần đăng nhập, header `Idempotency-Key`.
- **Input/Output:** `{ email }` → `202 { accepted: true }` hoặc `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` kèm `details.reason` ∈ `not_found` · `google_only` · `email_unverified` (`account-api.md` v0.2).
- **AC:**
  - AC-BE-05.1 — Given email có tài khoản, có phương thức mật khẩu, đã xác minh When gửi yêu cầu Then trả `202 { accepted: true }` và xếp hàng thư chứa liên kết tới trang đặt mật khẩu mới do Backend phục vụ (AC-F05.1, F05.6).
  - AC-BE-05.2 — Given email chưa đăng ký When gửi yêu cầu Then `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` với `details.reason = not_found` và không gửi thư (AC-F05.3, chủ dự án 26/10/2026).
  - AC-BE-05.3 — Given tài khoản chỉ có Google, hoặc email chưa xác minh When gửi yêu cầu Then `409 ACCOUNT_PASSWORD_RESET_NOT_AVAILABLE` với `details.reason` = `google_only` hoặc `email_unverified`, không gửi thư; App hiện hướng dẫn đăng nhập bằng Google hoặc xác minh email trước (AC-F05.5, F02.6).
  - AC-BE-05.4 — Given email sai định dạng hoặc dài hơn 254 ký tự When gửi Then `422 ACCOUNT_EMAIL_INVALID`.
  - AC-BE-05.5 — Given cùng `Idempotency-Key` When gửi lại Then không gửi thư lần hai (R-04).
  - AC-BE-05.6 — Given AC-BE-05.1 Then việc gửi thư chạy ở job nền, request không chờ kết quả gửi. `[derived]`
- **Business rules áp dụng:** R-BE-02 · R-BE-12.
- **Phụ thuộc:** FR-BE-10 · INT-04 · ⏳ ADR-E06 · thời hạn liên kết `[chờ xác nhận — OQ-20]` · ngưỡng giới hạn `[chờ xác nhận — OQ-16]`.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-05 · FR-ATP-08 · `account-api.md` §2.5.

### FR-BE-06 — Đăng xuất

- **Mô tả:** Thu hồi token đang trình ở máy chủ tới hết hạn. Không ảnh hưởng thiết bị khác, không xoá dữ liệu.
- **Actor:** ND.
- **Module · Endpoint:** `account` · `POST /account/sign-out` (`account-api.md` §2.6).
- **Input/Output:** token → `200 { signedOutAt }`.
- **AC:**
  - AC-BE-06.1 — Given token hợp lệ When gọi `POST /account/sign-out` Then trả `200 { signedOutAt }` và token bị đánh dấu thu hồi tới hết `exp` (AC-F06.1).
  - AC-BE-06.2 — Given token vừa thu hồi When gọi bất kỳ endpoint Then `401 AUTH_SESSION_REVOKED` (AC-F06.2).
  - AC-BE-06.3 — Given đăng xuất rồi đăng nhập lại cùng tài khoản When đọc danh sách chuyến đi Then các chuyến đi đã lưu vẫn còn (AC-F06.3, BRULE-ATP-36).
  - AC-BE-06.4 — Given cùng tài khoản đăng nhập ở thiết bị khác When thiết bị này đăng xuất Then token của thiết bị kia vẫn dùng được (`account-api.md` §2.6).
  - AC-BE-06.5 — Given token đã thu hồi When gọi lại sign-out Then `401 AUTH_SESSION_REVOKED`, không lỗi khác.
- **Business rules áp dụng:** BRULE-ATP-36.
- **Phụ thuộc:** FR-BE-01 · ⏳ ADR-E06 (cách thu hồi: dấu băm token hoặc `sessionsValidAfter` — `[chờ xác nhận — OQ-BE-11]`).
- **Priority:** Must · Nền (khung).
- **Nguồn:** F-GD1-06 · FR-ATP-06 · `account-api.md` §2.6.

### FR-BE-07 — Hồ sơ du lịch

- **Mô tả:** Đọc và lưu (thay toàn bộ) hồ sơ du lịch; mọi trường tuỳ chọn. Hồ sơ là nguồn giá trị hiệu lực cho FR-BE-20 khi chuyến đi bỏ trống.
- **Actor:** ND.
- **Module · Endpoint:** `account` · `GET /account/me/travel-profile`, `PUT /account/me/travel-profile` (`account-api.md` §2.7, §2.8).
- **Input/Output:** `TravelProfile` (`age`, `interests`, `travelStyle`, `usualBudgetVnd`, `preferredTransport`) → `TravelProfile` + `updatedAt`.
- **AC:**
  - AC-BE-07.1 — Given tài khoản chưa từng lưu hồ sơ When `GET` Then mọi trường `null`, `updatedAt = null` (AC-F07.2).
  - AC-BE-07.2 — Given `PUT` hồ sơ hợp lệ When `GET` lại Then các trường đã lưu giữ nguyên (AC-F07.1).
  - AC-BE-07.3 — Given `PUT` vắng một trường hoặc gửi `null` Then trường đó thành trống (thay toàn bộ — `account-api.md` §2.8).
  - AC-BE-07.4 — Given `usualBudgetVnd ≤ 0`, `interests = []`, giá trị enum ngoài danh sách AC-F07.6 When `PUT` Then `422 ACCOUNT_PROFILE_INVALID` kèm `fieldErrors` mã `ACCOUNT_PROFILE_BUDGET_NOT_POSITIVE` / `ACCOUNT_PROFILE_LIST_EMPTY` / `ACCOUNT_PROFILE_ENUM_INVALID` (AC-F07.6).
  - AC-BE-07.5 — Given `age` ngoài ⏳ 18–120 When `PUT` Then fieldError `ACCOUNT_PROFILE_AGE_OUT_OF_RANGE` `[chờ xác nhận — CQ-AC-05]`.
  - AC-BE-07.6 — Given lưu hồ sơ Then không chuyến đi hay lịch trình nào bị đổi (AC-F12.2).
- **Business rules áp dụng:** BRULE-ATP-27 · R-03.
- **Phụ thuộc:** FR-BE-01.
- **Priority:** Must · Luồng AI (Backend).
- **Nguồn:** F-GD1-07 · FR-ATP-04, 05 · `account-api.md` §2.7, §2.8, §3.2, §3.3.

### FR-BE-08 — Xoá tài khoản trong ứng dụng

- **Mô tả:** Sau khi người dùng xác nhận trên App, Backend huỷ job đang chạy, xoá ngay dữ liệu đang dùng, xoá danh tính IdP, ghi nhật ký xoá không chứa dữ liệu cá nhân. Không có đường khôi phục theo yêu cầu.
- **Actor:** ND.
- **Module · Endpoint:** `account` (gọi service `trip`, `planner`, `itinerary` để xoá — rule 03 luật 4) + `integrations` (`IdentityProvider`) · `DELETE /account/me` (`account-api.md` §2.9).
- **Input/Output:** token → `200 { deletedAt }`.
- **AC:**
  - AC-BE-08.1 — Given người dùng có 2 chuyến đi đã lưu When gọi `DELETE /account/me` Then trả `200`; sau đó không đăng nhập lại được và không còn bản ghi nào của tài khoản: tài khoản, hồ sơ, đồng ý, chuyến đi, lịch trình, phương án chờ chọn, báo cáo phương án, bản ghi chạy AI (AC-F08.1, AC-ATP-03; `account-api.md` §2.9 bước 2–3; ADR-E03 ⏳).
  - AC-BE-08.2 — Given chuyến đi đang có job `queued`/`running` When xoá tài khoản Then job chuyển `cancelled` trước khi xoá dữ liệu; kết quả AI về sau bị bỏ (`account-api.md` §2.9 bước 1).
  - AC-BE-08.3 — Given xoá xong Then nhật ký xoá có dấu băm của `sub` và thời điểm, không có email hay dữ liệu cá nhân khác (`account-api.md` §2.9 bước 4; BRULE-ATP-42).
  - AC-BE-08.4 — Given bước xoá danh tính IdP lỗi When gọi Then `503 COMMON_SERVICE_UNAVAILABLE`; gọi lại cùng request ⇒ Backend nhận ra qua nhật ký xoá, chạy tiếp bước IdP và trả `200` (`account-api.md` §2.9 Idempotency).
  - AC-BE-08.5 — Given đã xoá When đăng ký lại cùng email Then tạo tài khoản mới, không có dữ liệu cũ (AC-F08.4).
  - AC-BE-08.6 — Given tài khoản đã xoá When người dùng hoặc đội vận hành muốn khôi phục Then không có lệnh hay endpoint khôi phục (AC-F08.5).
  - AC-BE-08.7 — Có bắt xác thực lại trước khi xoá không: ⏳ đường 1 không bắt `[chờ xác nhận — CQ-AC-04]`.
  - AC-BE-08.8 — Given bước xoá danh tính IdP lỗi When App không gọi lại Then Backend tự chạy tiếp tới khi xong; mã danh tính chỉ giữ tới lúc đó, nhật ký xoá vẫn chỉ có dấu băm (TASK-184).
- **Business rules áp dụng:** BRULE-ATP-42 · R-BE-13.
- **Phụ thuộc:** FR-BE-01, FR-BE-21 (huỷ job) · FR-BE-46 · INT-05 · ⏳ ADR-E02 (cascade theo `account.id`), ADR-E06.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-08 · FR-ATP-09 · NFR-GD1-02, 05 · `account-api.md` §2.9.

### 3.B Trang web công khai — module `web` (F-GD1-02, 05, 09, 36)

### FR-BE-09 — Trang web xác minh email `[AT-RISK — INT-04]`

> v1.3 (09/12/2026): **không dựng ở Backend** — liên kết mở trang hành động có sẵn của Firebase (ADR-E06 sửa 09/12/2026 S2, `account-api.md` v0.3 §2.10). AC-BE-09.1, 09.2, 09.5 do trang của Firebase đáp ứng; nội dung chữ theo Firebase, không theo `web/pages/email-verify.md` (AC-BE-09.3, 09.4, 09.6 không áp).

- **Mô tả:** Liên kết trong email xác minh mở trang HTML do Backend phục vụ, dùng được trên máy không cài app. Trang áp mã xác minh với IdP và hiện kết quả.
- **Actor:** ND.
- **Module · Endpoint:** `web` + `integrations` (`IdentityProvider`) · **không có JSON API** (`account-api.md` §2.10) · page spec `afp-design/web/pages/email-verify.md`.
- **Input/Output:** mã trong liên kết → trang kết quả (thành công · đã xác minh từ trước · hết hạn/đã dùng · không hợp lệ).
- **AC:**
  - AC-BE-09.1 — Given liên kết hợp lệ When mở trên trình duyệt máy không cài app Then tài khoản chuyển "đã xác minh" và trang hiện "Đã xác minh email" (AC-F02.2, F02.7).
  - AC-BE-09.2 — Given liên kết hết hạn hoặc đã dùng When mở Then trạng thái không đổi, trang hiện "Liên kết không còn hiệu lực" kèm hướng dẫn gửi lại trong app (AC-F02.5).
  - AC-BE-09.3 — Given tài khoản đã xác minh trước đó When mở liên kết Then trang hiện "Email đã được xác minh" (`web/pages/email-verify.md`).
  - AC-BE-09.4 — Given mã sai định dạng hoặc không tồn tại When mở Then trang hiện "Liên kết không hợp lệ", không đổi trạng thái tài khoản nào (`web/pages/email-verify.md`).
  - AC-BE-09.5 — Given vừa xác minh trên web When App gọi `GET /account/me` sau khi làm mới token Then `emailVerification = verified` (`account-api.md` §2.10).
  - AC-BE-09.6 — Given trang Then phục vụ qua HTTPS, tiếng Việt, không ghi email vào log (NFR-GD1-10, NFR-GD1-09; rule 04).
- **Business rules áp dụng:** BRULE-ATP-41 · R-BE-12.
- **Phụ thuộc:** FR-BE-04 · INT-04 · ⏳ ADR-E06 · thời hạn liên kết `[chờ xác nhận — OQ-20]` · URL `[chờ xác nhận — OQ-BE-01]` · máy có cài app vẫn mở web `⏳ DQ-11`.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-02 · AC-F02.2, F02.5, F02.7 · DECISIONS 23/10/2026 (v1.3) · `account-api.md` §2.10.

### FR-BE-10 — Trang web đặt mật khẩu mới `[AT-RISK — INT-04]`

> v1.3 (09/12/2026): **không dựng ở Backend** — liên kết mở trang hành động có sẵn của Firebase (ADR-E06 sửa 09/12/2026 S2). Độ dài tối thiểu 8 đặt ở chính sách mật khẩu của dự án Firebase; mật khẩu không qua Backend (AC-BE-10.4 đáp ứng sẵn). Nội dung chữ theo Firebase.

- **Mô tả:** Liên kết đặt lại mở trang HTML cho nhập mật khẩu mới ≥8 ký tự; Backend chuyển mật khẩu cho IdP, không lưu, không ghi log.
- **Actor:** KH.
- **Module · Endpoint:** `web` + `integrations` (`IdentityProvider`) · không có JSON API (`account-api.md` §2.10) · page spec `afp-design/web/pages/password-reset.md`.
- **Input/Output:** mã trong liên kết + mật khẩu mới → kết quả.
- **AC:**
  - AC-BE-10.1 — Given liên kết hợp lệ và mật khẩu mới 8 ký tự When lưu Then thành công, trang hiện MSG-RESET-DONE; đăng nhập bằng mật khẩu mới được, mật khẩu cũ không được (AC-F05.2, F05.6).
  - AC-BE-10.2 — Given mật khẩu mới dưới 8 ký tự When lưu Then bị từ chối, báo tại trường, không gọi IdP (AC-F01.5).
  - AC-BE-10.3 — Given liên kết hết hạn hoặc đã dùng When mở hoặc lưu Then không đặt được, trang hiện MSG-RESET-LINK-INVALID cho yêu cầu lại (AC-F05.4).
  - AC-BE-10.4 — Given mọi request của trang Then body không được ghi log, mật khẩu không lưu ở CSDL Backend (NFR-ATP-01; ADR-E09 ⏳).
  - AC-BE-10.5 — Given liên kết của tài khoản đã xoá When mở Then trang hiện MSG-RESET-LINK-INVALID. `[derived]`
- **Business rules áp dụng:** R-BE-12.
- **Phụ thuộc:** FR-BE-05 · INT-04 · ⏳ ADR-E06 · `[chờ xác nhận — OQ-20, OQ-BE-01]`.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-05 · AC-F05.2, F05.4, F05.6, F01.5 · `account-api.md` §2.10.

### FR-BE-11 — Trang và API yêu cầu xoá tài khoản qua web

- **Mô tả:** Trang công khai, liên kết từ Google Play: người gửi nhập email → nhận mã qua email → nhập mã đúng ⇒ yêu cầu `verified`, có hạn hoàn tất 7 ngày. Áp cho cả tài khoản Google. Trang nêu dữ liệu đang dùng bị xoá trong tối đa 7 ngày sau xác minh, bản sao lưu và nhật ký xoá trong tối đa 30 ngày kể từ lúc xoá (AC-F09.4).
- **Actor:** CTK.
- **Module · Endpoint:** `web` + `integrations` (`Mailer`) · `POST /api/web/v1/account/deletion-requests` (header `Idempotency-Key`) · `POST /api/web/v1/account/deletion-requests/{requestId}/verification` (`web-account-deletion.md` §2.1, §2.2) · trang HTML `afp-design/web/pages/account-deletion.md`.
- **Input/Output:** `{ email }` → `202 { requestId, codeExpiresAt }`; `{ code }` → `200 { requestId, status: verified, verifiedAt, completeBy, timezone }`.
- **AC:**
  - AC-BE-11.1 — Given trình duyệt không đăng nhập When mở URL trang xoá Then thấy form và đoạn "dữ liệu đang dùng xoá ngay; bản sao lưu và nhật ký xoá trong tối đa 30 ngày; không khôi phục" (AC-F09.2, F09.4).
  - AC-BE-11.2 — Given email hợp lệ của một tài khoản (email hoặc Google) When gửi yêu cầu Then `202` có `requestId`, `codeExpiresAt`, và mã xác minh được xếp hàng gửi tới email đó (AC-F09.3).
  - AC-BE-11.3 — Given email không có tài khoản When gửi yêu cầu Then `404 ACCOUNT_DELETION_EMAIL_NOT_FOUND` và không gửi mã (AC-F09.3, chủ dự án 26/10/2026).
  - AC-BE-11.4 — Given mã đúng, chưa hết hạn When gửi `verification` Then `200`, `status = verified`, `completeBy` = ngày xác minh + 7 ngày (giờ `Asia/Ho_Chi_Minh`) (AC-F09.3, F09.5).
  - AC-BE-11.5 — Given mã sai Then `422 ACCOUNT_DELETION_CODE_INVALID`, yêu cầu không được ghi nhận; mã hết hạn ⇒ `410 ACCOUNT_DELETION_CODE_EXPIRED`; nhập sai quá số lần ⇒ `429 ACCOUNT_DELETION_TOO_MANY_ATTEMPTS` và yêu cầu chuyển `expired` (AC-F09.3; số lần `[chờ xác nhận — OQ-16]`).
  - AC-BE-11.6 — Given gửi yêu cầu mới cho cùng email Then mã cũ hết hiệu lực; cùng `Idempotency-Key` ⇒ cùng `requestId`, không gửi mã lần hai; nhập lại đúng mã cho yêu cầu đã `verified` ⇒ `200` cùng dữ liệu (`web-account-deletion.md` §2.1, §2.2).
  - AC-BE-11.7 — Given mã xác minh Then lưu dạng băm; email không ghi log (ADR-E06 ⏳; rule 04). Độ dài, thời hạn mã ⏳ 6 chữ số, 15 phút `[chờ xác nhận — CQ-WD-02]`.
- **Business rules áp dụng:** BRULE-ATP-42, 49 · R-BE-12.
- **Phụ thuộc:** INT-04 · ⏳ ADR-E02, E06 · URL `[chờ xác nhận — OQ-BE-01]` · chống bot `[chờ xác nhận — CQ-WD-04]`.
- **Priority:** Must · Nền.
- **Nguồn:** F-GD1-09 · FR-ATP-110 · BG-06 · `web-account-deletion.md` · `web/pages/account-deletion.md`.

### FR-BE-12 — Xử lý yêu cầu xoá qua web trong 7 ngày

- **Mô tả:** Đội vận hành xử lý thủ công yêu cầu đã xác minh bằng lệnh vận hành (không có consumer ngoài Backend), cho cùng kết quả xoá như FR-BE-08, rồi gửi email báo kết quả. Worker tự chuyển yêu cầu không nhập mã thành `expired`.
- **Actor:** VH · HT.
- **Module · Endpoint:** `web` + `account` · **không có endpoint contract** — lệnh vận hành hoặc `/internal/`** (Backend tự quyết, `web-account-deletion.md` §1).
- **Input/Output:** yêu cầu `verified` → `completed` + email kết quả; yêu cầu `received` quá `codeExpiresAt` → `expired`.
- **AC:**
  - AC-BE-12.1 — Given yêu cầu `verified` When đội vận hành chạy lệnh xử lý Then tài khoản bị xoá đúng như AC-BE-08.1 → 08.3, yêu cầu chuyển `completed`, email kết quả được xếp hàng gửi (AC-F09.1, F09.5).
  - AC-BE-12.2 — Given có yêu cầu chờ xử lý When đội vận hành chạy lệnh liệt kê Then thấy mọi yêu cầu `verified` chưa xong, sắp theo `completeBy` tăng dần, không hiện nội dung chuyến đi. `[derived]` — không có cách thấy yêu cầu thì không bảo đảm được hạn 7 ngày
  - AC-BE-12.3 — Given tài khoản đã bị xoá trong app khi yêu cầu còn chờ When chạy lệnh xử lý Then yêu cầu đóng `completed`, vẫn gửi email kết quả (`web-account-deletion.md` §2.2 `[derived]`).
  - AC-BE-12.4 — Given yêu cầu `received` quá `codeExpiresAt` When việc định kỳ chạy Then yêu cầu chuyển `expired`, mọi mã của nó không còn dùng được (lifecycle PRD-GD1 §9).
  - AC-BE-12.5 — Given lệnh xử lý chạy lại trên yêu cầu đã `completed` Then không lỗi, không gửi email lần hai. `[derived]`
  - AC-BE-12.6 — Thời gian giữ bản ghi yêu cầu (có email) sau khi hoàn tất `[chờ xác nhận — CQ-WD-03]`; có ghi audit trail không `[chờ xác nhận — OQ-16]`.
- **Business rules áp dụng:** BRULE-ATP-42, 49 · R-BE-13.
- **Phụ thuộc:** FR-BE-08, FR-BE-11 · INT-04 · ⏳ ADR-E06.
- **Priority:** Must · Luồng AI — phải sẵn sàng trước khi có người dùng thật gửi yêu cầu, vì yêu cầu đầu tiên có thể đến ngay từ lúc URL được khai trên Play Console và hạn xử lý là 7 ngày. `[derived]`
- **Nguồn:** F-GD1-09 · AC-F09.1, F09.5 · BRULE-ATP-49 · PRD-GD1 §9 lifecycle · BG-05.

### FR-BE-13 — Trang chính sách quyền riêng tư và điều khoản

- **Mô tả:** Trang HTML tĩnh, công khai, đường dẫn ổn định, mở được từ Google Play và từ app. Nội dung do chủ dự án duyệt; cấu trúc theo page spec. Có phiên bản và ngày hiệu lực.
- **Actor:** KH, ND, công chúng.
- **Module · Endpoint:** `web` · không gọi API · page spec `afp-design/web/pages/privacy-policy.md`.
- **Input/Output:** — → trang chính sách (12 mục của page spec).
- **AC:**
  - AC-BE-13.1 — Given URL chính sách When mở từ trình duyệt không đăng nhập Then trang hiện qua HTTPS (AC-F36.1, NFR-GD1-10).
  - AC-BE-13.2 — Given nội dung trang Then liệt kê đúng dữ liệu thu thập (PRD-GD1 §9), dữ liệu không thu (analytics, vị trí), nhà cung cấp xử lý, cách xoá trong app và qua web, chu kỳ 30 ngày — khớp khai báo Data safety (AC-F36.2, F37.2, F37.5).
  - AC-BE-13.3 — Given trang Then hiện "Phiên bản {x} · hiệu lực từ {ngày}" trùng `termsVersion` của FR-BE-02 (AC-F39.2). `[derived]`
  - AC-BE-13.4 — Given trang Then có liên kết tới trang xoá tài khoản FR-BE-11 (`web/pages/privacy-policy.md` mục 9).
  - AC-BE-13.5 — Vị trí điều khoản sử dụng ⏳ mục `#dieu-khoan` trong trang này `[chờ xác nhận — DQ-03]`; tên nhà cung cấp và thời gian họ lưu dữ liệu `[chờ xác nhận — OQ-27]`; quyền người dùng theo Luật 91/2025/QH15 `[chờ xác nhận — Q-19]`.
- **Business rules áp dụng:** BRULE-ATP-36, 42.
- **Phụ thuộc:** ⏳ ADR-E02 (hosting), ADR-E10 (URL prod) · URL `[chờ xác nhận — OQ-BE-01]` · tên ứng dụng, email liên hệ `[chờ xác nhận — DQ-18]`.
- **Priority:** Must · Nền (bản đầu trước khi mở closed testing).
- **Nguồn:** F-GD1-36 · TR-ATP-04, 05 · BG-06 · `web/pages/privacy-policy.md`.

### 3.C Chuyến đi — module `trip` (F-GD1-10 → 13, 26, 27, 33, 34)

### FR-BE-14 — Danh mục 6 điểm đến

- **Mô tả:** Trả đúng 6 điểm đến lúc ra mắt với `id` cố định giữa các môi trường; chuyến đi chỉ chọn trong danh mục này.
- **Actor:** ND.
- **Module · Endpoint:** `trip` · `GET /trip/destinations` (`trip-api.md` §2.1).
- **Input/Output:** `limit`, `offset` → 6 `Destination` + `pagination`.
- **AC:**
  - AC-BE-14.1 — Given ND When gọi `GET /trip/destinations` Then trả đúng 6 bản ghi `ha_noi`, `da_nang`, `hoi_an`, `da_lat`, `tp_hcm`, `vung_tau` theo thứ tự cố định, `timezone = Asia/Ho_Chi_Minh`, `pagination.total = 6` (AC-F10.6, R-05).
  - AC-BE-14.2 — Given danh mục Then Vũng Tàu là bản ghi riêng, không gộp vào TP.HCM (AC-F34.2, BRULE-ATP-08).
  - AC-BE-14.3 — Given staging và prod Then `id` của từng điểm đến giống giá trị ở `trip-api.md` §2.1 (`trip-api.md` §3.1).
  - AC-BE-14.4 — Given không token ⇒ `401 AUTH_TOKEN_MISSING`; chưa có tài khoản ATP ⇒ `403 ACCOUNT_NOT_REGISTERED`.
  - AC-BE-14.5 — Given danh mục Then cả sáu điểm đến có `coordinates` (`trip-api.md` §3.1, CR-019).
- **Business rules áp dụng:** R-05 · BRULE-ATP-08.
- **Phụ thuộc:** FR-BE-01 · seed dữ liệu điểm đến (FR-BE-44).
- **Priority:** Must · Nền.
- **Nguồn:** F-GD1-10, 34 · TR-ATP-02 · `trip-api.md` §2.1.

### FR-BE-62 — Ảnh điểm đến ⟨Δ 29/12 TASK-174⟩

- **Mô tả:** Mỗi điểm đến có tối đa 4 ảnh ngang do đội chọn, kèm tác giả và giấy phép. Lệnh vận hành kiểm và nạp ảnh.
- **Actor:** ND (xem) · VH (chạy lệnh).
- **Module · Endpoint:** `trip` · `GET /trip/destinations` (`trip-api.md` §2.1, §3.1); lệnh nạp không có endpoint.
- **AC:**
  - AC-BE-62.1 — Given điểm đến có ảnh When gọi danh mục Then `photos` theo đúng thứ tự đã nạp, `coverPhoto` là bản 320×320 của ảnh đầu, đều có tác giả và giấy phép; chưa có ảnh thì `photos` rỗng, `coverPhoto = null`.
  - AC-BE-62.2 — Given tệp ảnh thiếu tác giả hoặc trang nguồn, giấy phép không cho dùng lại, hoặc quá 4 ảnh một điểm đến Then báo lỗi và không nạp.
  - AC-BE-62.3 — Given ảnh dọc, vuông hoặc bản lưu ở kho rộng dưới 1.200 px When nạp Then từ chối, dữ liệu đang có giữ nguyên.
  - AC-BE-62.4 — Given nạp lại cùng tệp Then không tải lại ảnh; Given bỏ ảnh khỏi tệp rồi nạp Then ảnh mất khỏi danh mục, sau đó mất ở kho.
  - AC-BE-62.5 — CSDL và nhật ký không có URL ký của ảnh.
- **Business rules áp dụng:** BRULE-ATP-50 · R-BE-01.
- **Phụ thuộc:** FR-BE-14 · ADR-E11 mục 11.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-10, 34 · travel-backend issue 119.

### FR-BE-64 — Ảnh ngoài cho địa điểm (bản demo nội bộ) ⟨Δ 30/12, 31/12 CR-020⟩

- **Mô tả:** Khi bật cờ, quán ăn, chỗ ở và điểm tham quan chưa có ảnh ở kho hiện một ảnh Google Maps, ghi rõ nguồn. Mặc định tắt.
- **Actor:** ND (xem) · VH (bật cờ, nạp link).
- **Module · Endpoint:** `place` · mọi response có `Place.coverPhoto`, `PlaceDetail.photos` (`place-api.md` §3.7); không có endpoint mới.
- **AC:**
  - AC-BE-64.1 — Given cờ tắt hoặc không đặt When trả địa điểm Then không có ảnh ngoài và không đọc bảng ảnh ngoài.
  - AC-BE-64.2 — Given cờ bật, địa điểm có link và chưa có ảnh ở kho Then `author` là "Google Maps", `license` là `null`, `sourceUrl` là trang của nơi đó.
  - AC-BE-64.3 — Given nơi có ảnh ở kho Then chỉ trả ảnh ở kho, kể cả điểm tham quan.
- **Business rules áp dụng:** BRULE-ATP-50.
- **Phụ thuộc:** ADR-E11 mục 12 · CR-020.
- **Priority:** Could · Hoàn thiện.
- **Nguồn:** F-GD1-22, 23.

### FR-BE-15 — Tạo chuyến đi: thông tin bắt buộc

- **Mô tả:** Tạo chuyến đi với 1–5 điểm đến (có thứ tự), ngày đi, ngày về, tổng ngân sách VND. Mọi lỗi trường trả cùng lúc; có lỗi thì không tạo.
- **Actor:** ND.
- **Module · Endpoint:** `trip` · `POST /trip/trips` (`trip-api.md` §2.2), header `Idempotency-Key`.
- **Input/Output:** `TripInput` → `201 Trip` (`version = 1`, `hasItinerary = false`, `planning = null`) hoặc `422 TRIP_VALIDATION_FAILED` + `fieldErrors`.
- **AC:**
  - AC-BE-15.1 — Given Đà Nẵng và Hội An, 01/12 → 03/12, ngân sách hợp lệ When tạo Then `201`, chuyến đi có 2 điểm đến theo thứ tự nhập và `calendarDays = 3` (AC-F10.1, AC-ATP-10).
  - AC-BE-15.2 — Given bỏ trống `endDate` When tạo Then `422` với fieldError `TRIP_FIELD_REQUIRED` tại `endDate`, không tạo chuyến đi (AC-F10.2, AC-ATP-11).
  - AC-BE-15.3 — Given 01/12 → 15/12 When tạo Then fieldError `TRIP_TOO_MANY_DAYS` tại `endDate` (AC-F10.3, AC-ATP-13).
  - AC-BE-15.4 — Given `endDate` trước `startDate` ⇒ `TRIP_END_BEFORE_START`; `startDate` trước hôm nay theo giờ `Asia/Ho_Chi_Minh` ⇒ `TRIP_START_DATE_IN_PAST` (AC-F10.4, AC-ATP-14, BRULE-ATP-25).
  - AC-BE-15.5 — Given `budgetVnd ≤ 0` ⇒ `TRIP_BUDGET_NOT_POSITIVE`; 0 hoặc >5 điểm đến ⇒ `TRIP_DESTINATION_COUNT_INVALID`; điểm đến ngoài danh mục ⇒ `TRIP_DESTINATION_NOT_SUPPORTED`; số điểm đến > số ngày lịch ⇒ `TRIP_DESTINATIONS_EXCEED_DAYS` (AC-F10.5, F10.6, F10.8; BRULE-ATP-24, 26, 43).
  - AC-BE-15.6 — Given request có nhiều trường sai (vd `startDate` hôm qua và thiếu `endDate`) When tạo Then một response `422` chứa đủ mọi fieldError (`trip-api.md` §2.2).
  - AC-BE-15.7 — Given cùng `Idempotency-Key` When gửi lại Then trả lại chuyến đi đã tạo, không tạo bản thứ hai (R-04, NFR-GD1-06).
- **Business rules áp dụng:** BRULE-ATP-03, 08, 24, 25, 26, 43 · R-04, R-05 · R-BE-06 · điểm đến trùng ⏳ chặn `TRIP_DESTINATION_DUPLICATED` `[chờ xác nhận — CQ-TR-01]`.
- **Phụ thuộc:** FR-BE-14 · FR-BE-01.
- **Priority:** Must · Nền (khung) · Luồng AI.
- **Nguồn:** F-GD1-10 · FR-ATP-10 · `trip-api.md` §2.2, §3.2.

### FR-BE-16 — Thông tin tuỳ chọn của chuyến đi

- **Mô tả:** Lưu giờ đi, giờ về, số người (1–20), sở thích, phương tiện mong muốn cùng chuyến đi; bỏ trống không chặn tạo.
- **Actor:** ND.
- **Module · Endpoint:** `trip` · `POST /trip/trips`, `PATCH /trip/trips/{tripId}` (`trip-api.md` §2.2, §2.5, §3.2).
- **Input/Output:** `departureTime`, `returnTime`, `travelerCount`, `interests`, `preferredTransport`, `intercityTransport` (đều nullable) → lưu cùng `Trip`.
- **AC:**
  - AC-BE-16.1 — Given nhập giá trị tuỳ chọn hợp lệ When tạo Then giá trị trả lại đúng trong `Trip` và còn khi `GET` lại (AC-F11.1).
  - AC-BE-16.2 — Given mọi trường tuỳ chọn `null` và hồ sơ trống When tạo Then chuyến đi vẫn được tạo (AC-F11.2, F07.2).
  - AC-BE-16.3 — Given `travelerCount` ngoài 1–20 When tạo Then fieldError `TRIP_TRAVELER_COUNT_OUT_OF_RANGE` (AC-F11.3, BRULE-ATP-26).
  - AC-BE-16.4 — Given `interests = []` ⇒ `TRIP_INTERESTS_EMPTY`; giá trị enum ngoài AC-F07.6 hoặc BRULE-ATP-32 ⇒ `TRIP_ENUM_INVALID` (`trip-api.md` §2.2).
  - AC-BE-16.5 — Chuyến 1 ngày có `returnTime` trước `departureTime` `[chờ xác nhận — CQ-TR-06]`; `preferredTransport` một giá trị; phương tiện liên tỉnh lưu riêng ở `intercityTransport`, chỉ nhận `plane`, `train`, `coach`, `private_car`, giá trị khác ⇒ `TRIP_ENUM_INVALID` (CQ-TR-07 đóng 09/12/2026, `trip-api.md` v0.2).
- **Business rules áp dụng:** BRULE-ATP-26, 27.
- **Phụ thuộc:** FR-BE-15.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-11 · FR-ATP-11 · `trip-api.md` §3.2.

### FR-BE-17 — Danh sách và chi tiết chuyến đi

- **Mô tả:** Trả chuyến đi của người gọi trên mọi thiết bị đăng nhập cùng tài khoản; chi tiết có `planning` để App mở lại màn chờ mà không gửi lại yêu cầu.
- **Actor:** ND.
- **Module · Endpoint:** `trip` · `GET /trip/trips`, `GET /trip/trips/{tripId}` (`trip-api.md` §2.3, §2.4).
- **Input/Output:** `limit`, `offset` → `TripSummary[]` + `pagination`; `tripId` → `Trip`.
- **AC:**
  - AC-BE-17.1 — Given người dùng có chuyến đi đã lưu When `GET /trip/trips` Then trả mọi chuyến đi của người đó (phân trang) tới khi người dùng xoá; không có chuyến đi của tài khoản khác (AC-F27.1, BRULE-ATP-36).
  - AC-BE-17.2 — Given chuyến đi tạo từ thiết bị A When cùng tài khoản gọi từ thiết bị B Then thấy chuyến đi đó (AC-F26.4).
  - AC-BE-17.3 — Given chuyến đi của người dùng A When người dùng B gọi `GET /trip/trips/{tripId}` Then `404 TRIP_NOT_FOUND` (AC-F26.5, R-03).
  - AC-BE-17.4 — Given chuyến đi có job `queued`/`running`, hoặc job `succeeded` còn phương án chờ chọn When `GET` chi tiết Then `planning = { jobId, jobStatus, optionsPending }`; không có ⇒ `planning = null` (AC-F14.8, `trip-api.md` §3.4).
  - AC-BE-17.5 — Given danh sách Then sắp ⏳ `updatedAt` giảm dần `[chờ xác nhận — CQ-TR-02]`.
- **Business rules áp dụng:** BRULE-ATP-09, 36 · R-03.
- **Phụ thuộc:** FR-BE-15, FR-BE-21.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-26, 27, 14 · FR-ATP-34 · `trip-api.md` §2.3, §2.4.

### FR-BE-18 — Sửa chuyến đi

- **Mô tả:** Sửa một phần chuyến đi có khoá lạc quan `version`. Đổi ngày/điểm đến/thứ tự khi đã có lịch trình: giữ lịch trình, gắn cờ lệch. Đổi ngân sách/số người: chi phí tính lại khi đọc. Đang tạo hoặc có phương án chờ chọn: huỷ lượt, bỏ phương án.
- **Actor:** ND.
- **Module · Endpoint:** `trip` (gọi service `planner` để huỷ job) · `PATCH /trip/trips/{tripId}` (`trip-api.md` §2.5), `application/merge-patch+json`.
- **Input/Output:** `{ version, …TripInput một phần }` → `200 Trip` (`version` + 1).
- **AC:**
  - AC-BE-18.1 — Given `version` khớp và dữ liệu sau sửa hợp lệ When `PATCH` Then `200`, `version` tăng 1; kiểm hợp lệ như FR-BE-15, FR-BE-16 trên chuyến đi **sau khi sửa** (AC-F27.2).
  - AC-BE-18.2 — Given `version` cũ hơn bản hiện tại When `PATCH` Then `409 TRIP_VERSION_CONFLICT` có `details.currentVersion`, không ghi gì (OQ-25, NFR-GD1-06).
  - AC-BE-18.3 — Given chuyến đi đã có lịch trình When đổi `startDate`, `endDate` hoặc `destinationIds` (kể cả chỉ đổi thứ tự) Then lịch trình giữ nguyên, `itineraryMismatch = true`, `itineraryMismatchReasons` chứa lý do tương ứng (AC-F27.4, F33.2, F33.5; BRULE-ATP-48).
  - AC-BE-18.4 — Given chuyến đi đã có lịch trình When đổi `budgetVnd` hoặc `travelerCount` Then hoạt động giữ nguyên, lần đọc lịch trình kế tiếp có chi phí và số tiền vượt theo giá trị mới (AC-F28.8, BRULE-ATP-48).
  - AC-BE-18.5 — Given chuyến đi đang có job `queued`/`running` hoặc phương án chờ chọn When đổi ngày, điểm đến, ngân sách hoặc số người Then job chuyển `cancelled` với `cancelReason = trip_changed`, phương án chờ chọn bị bỏ, trong cùng giao dịch (lifecycle PRD-GD1 §9 `[derived]`; `trip-api.md` §2.5).
  - AC-BE-18.6 — Given đặt `travelerCount` trước khi tạo job (lời nhắc AC-F13.1) When tạo job Then chi phí tính theo số người đó, `isTravelerCountAssumed = false` (AC-F13.1).
  - AC-BE-18.7 — `TRIP_START_DATE_IN_PAST` ⏳ chỉ kiểm khi request có `startDate` `[chờ xác nhận — CQ-TR-03]`; đổi giờ đi/về, sở thích, phương tiện khi đang tạo ⏳ không huỷ job `[chờ xác nhận — CQ-TR-04]`.
- **Business rules áp dụng:** BRULE-ATP-01, 48 · R-BE-05.
- **Phụ thuộc:** FR-BE-15, FR-BE-21, FR-BE-37.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-27, 33, 13, 28 · `trip-api.md` §2.5.

### FR-BE-19 — Xoá chuyến đi

- **Mô tả:** Xoá chuyến đi sau khi người dùng xác nhận trên App, kể cả khi đang tạo phương án.
- **Actor:** ND.
- **Module · Endpoint:** `trip` (gọi service `planner`, `itinerary`) · `DELETE /trip/trips/{tripId}` (`trip-api.md` §2.6).
- **Input/Output:** `tripId` → `200 { id, deletedAt }`.
- **AC:**
  - AC-BE-19.1 — Given chuyến đi có lịch trình When `DELETE` Then `200`; chuyến đi, lịch trình, phương án chờ chọn không còn (AC-F27.3).
  - AC-BE-19.2 — Given chuyến đi đang có job `running` When `DELETE` Then job bị huỷ, kết quả AI về sau bị bỏ, không tạo lại bản ghi nào của chuyến đi (lifecycle PRD-GD1 §9 "Bất kỳ → Đã xoá"). `[derived]`
  - AC-BE-19.3 — Given chuyến đi đã xoá When `DELETE` lại Then `404 TRIP_NOT_FOUND` (`trip-api.md` §2.6).
  - AC-BE-19.4 — Given chuyến đi của tài khoản khác When `DELETE` Then `404 TRIP_NOT_FOUND`, không xoá gì (R-03).
  - AC-BE-19.5 — Báo cáo phương án (F-GD1-40) của chuyến đi ⏳ xoá cùng `[chờ xác nhận — CQ-TR-05]`.
  - AC-BE-19.6 — Given chuyến đi có nơi tự thêm When `DELETE` Then cùng giao dịch xoá nơi tự thêm và mọi dòng `idempotency_key` của chủ chuyến có đường dẫn chứa `tripId` đó; gửi lại cùng `Idempotency-Key` ⇒ `404 TRIP_NOT_FOUND` (AC-F28.13).
- **Business rules áp dụng:** R-03 · R-BE-05.
- **Phụ thuộc:** FR-BE-21, FR-BE-34.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-27 · BRULE-ATP-36 · `trip-api.md` §2.6.

### 3.D Lập lịch trình — module `planner`, `costing`, `routing`, `integrations` (F-GD1-12 → 24, 30, 40)

### FR-BE-20 — Phân tích yêu cầu: đầu vào lập lịch

- **Mô tả:** Hàm thuần gộp chuyến đi và hồ sơ du lịch thành đầu vào lập lịch, lấy giá trị hiệu lực theo `trip-api.md` §3.3. Không ghi dữ liệu người dùng.
- **Actor:** HT.
- **Module · Endpoint:** `planner` (đọc qua service `trip`, `account`) · không có endpoint — chạy ở stage `analyzing_request` của job.
- **Input/Output:** `Trip` + `TravelProfile` → đầu vào lập lịch (điểm đến theo thứ tự, ngày, số ngày lịch, ngân sách, số người dùng để tính + cờ tạm tính, sở thích hiệu lực, phương tiện hiệu lực, giờ đi/về, thời điểm tạo).
- **AC:**
  - AC-BE-20.1 — Given chuyến đi của người dùng A When phân tích Then đầu vào gắn đúng chuyến đi đó và hồ sơ của A (AC-F12.1).
  - AC-BE-20.2 — Given trường tuỳ chọn của chuyến đi khác hồ sơ Then đầu vào lấy theo chuyến đi (AC-F12.3, F11.4; BRULE-ATP-27).
  - AC-BE-20.3 — Given chuyến đi không nhập sở thích và hồ sơ có `food` Then sở thích hiệu lực = `[food]` (AC-F07.4, F07.3).
  - AC-BE-20.4 — Given cả chuyến đi và hồ sơ không có sở thích Then sở thích hiệu lực rỗng và cờ "dùng địa điểm phổ biến" bật; hệ thống không gán sở thích nào (AC-F07.5, F13.2).
  - AC-BE-20.5 — Given chuyến đi không có phương tiện, hồ sơ có ⇒ phương tiện hiệu lực = của hồ sơ; cả hai trống ⇒ phương tiện hiệu lực rỗng, chặng do FR-BE-29 đề xuất (AC-F13.3, F13.4; BRULE-ATP-07).
  - AC-BE-20.6 — Given `travelerCount = null` Then số người dùng để tính = 1 và cờ tạm tính bật (AC-F13.1, BRULE-ATP-05).
  - AC-BE-20.7 — Given phân tích xong Then dữ liệu chuyến đi và hồ sơ trong CSDL không đổi (AC-F12.2).
- **Business rules áp dụng:** BRULE-ATP-05, 06, 07, 27, 29 · R-BE-08.
- **Phụ thuộc:** FR-BE-07, FR-BE-15, FR-BE-16.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-12, 13, 07 · FR-ATP-12, 13 · `trip-api.md` §3.3.

### FR-BE-21 — Job tạo phương án `[AT-RISK — INT-01]`

- **Mô tả:** `POST` tạo job chạy nền (thread pool trong tiến trình) và trả `202` ngay; App hỏi trạng thái. Mỗi chuyến đi tối đa 1 job đang chạy. Job lưu bền, mở lại chuyến đi thấy được. Job lỗi hoặc huỷ không đổi lịch trình đã lưu.
- **Actor:** ND (yêu cầu) · HT (thực hiện).
- **Module · Endpoint:** `planner` · `POST /planner/trips/{tripId}/plan-jobs` (header `Idempotency-Key`) · `GET /planner/plan-jobs/{jobId}` (`itinerary-api.md` §2.1, §2.2, §1.1).
- **Input/Output:** `{}` → `202 PlanJob` (`status = queued`); `jobId` → `PlanJob` (`status`, `stage`, `optionCount`, `failure`, `cancelReason`).
- **AC:**
  - AC-BE-21.1 — Given chuyến đi của người gọi, không có job đang chạy When `POST plan-jobs` Then `202`, `status = queued`, `kind = initial` (chuyến đi chưa có lịch trình) hoặc `regenerate` (đã có) (`itinerary-api.md` §2.1, §3.1).
  - AC-BE-21.2 — Given chuyến đi đã có job `queued`/`running` When `POST` với key khác Then `409 PLANNER_JOB_ALREADY_RUNNING` có `details.activeJobId`; cùng key ⇒ trả lại cùng job, không gọi AI lần hai (AC-F14.6, R-04).
  - AC-BE-21.3 — Given job đang chạy When `GET` Then `stage` đi theo thứ tự `analyzing_request` → `loading_place_data` → `generating_candidates` → `validating_and_costing`; xong ⇒ `succeeded` + `optionCount` 1–3 (`itinerary-api.md` §3.1).
  - AC-BE-21.4 — Given dịch vụ AI lỗi sau số lần thử lại cho phép When job chạy Then `failed` với `failure.code = PLANNER_AI_UNAVAILABLE`; lịch trình đã lưu của chuyến đi (nếu có) giữ nguyên (AC-F14.4, SOW §9.1).
  - AC-BE-21.5 — Given không có phương án nào (kể cả phương án thay thế) ⇒ `failed` `PLANNER_NO_OPTION`; điểm đến không đủ dữ liệu ⇒ `PLANNER_PLACE_DATA_UNAVAILABLE`; job vượt ngưỡng dừng chờ ⇒ `PLANNER_TIMEOUT` (`itinerary-api.md` §4.2) — ngưỡng ⏳ 55 giây toàn job, đã có ≥1 phương án hợp lệ thì trả các phương án đó `[chờ xác nhận — OQ-22]`.
  - AC-BE-21.6 — Given đang tạo When người dùng đóng app rồi mở lại chuyến đi Then `Trip.planning.jobId` trỏ đúng job; job vẫn chạy tiếp kể cả khi một instance `api` khởi động lại (AC-F14.8). `[derived]` — trạng thái job lưu bền ở CSDL
  - AC-BE-21.7 — Given job `succeeded` còn phương án chờ chọn When tạo job mới Then phương án cũ bị bỏ (`410` khi đọc lại) (AC-F16.5, `itinerary-api.md` §2.1).
- **Business rules áp dụng:** R-04 · R-BE-04, R-BE-05 · BRULE-ATP-01.
- **Phụ thuộc:** FR-BE-20, FR-BE-22 · INT-01 · ⏳ ADR-E02 (bảng `plan_jobs` + thread pool), ADR-E03 · giới hạn số lần tạo mỗi người `[chờ xác nhận — OQ-16]` · tạo cho chuyến đi đã qua ngày đi `[chờ xác nhận — CQ-IT-07]`.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-14 · FR-ATP-20 · NFR-ATP-11 · `_conventions.md` §6 · `itinerary-api.md` §1.1, §2.1, §2.2.

### FR-BE-22 — Pipeline sinh phương án `[AT-RISK — INT-01, INT-02]`

- **Mô tả:** Worker điều phối: lấy ứng viên của các điểm đến → gọi AI qua adapter để **chọn ID** theo ngày/buổi → lọc ID ngoài danh sách → lấy chặng → bộ xếp giờ (FR-BE-23) → bộ kiểm (FR-BE-24) → một lần gọi sửa nếu còn lượt → chi phí (FR-BE-30, 31) → nhịp đi và thứ tự (FR-BE-32) → lưu ≤3 phương án. Không tạo phương án giả.
- **Actor:** HT.
- **Module · Endpoint:** `planner` (orchestrator) + `place`, `routing`, `costing` (qua service) + `integrations/ai` · chạy trong job FR-BE-21; kết quả đọc qua `GET /planner/plan-jobs/{jobId}/options` (FR-BE-33).
- **Input/Output:** đầu vào lập lịch + ứng viên → 0–3 `PlanOption` (`itinerary-api.md` §3.2).
- **AC:**
  - AC-BE-22.1 — Given bộ 20 chuyến mẫu trên 6 điểm đến When tạo lịch trình từng chuyến Then mỗi chuyến nhận ≥1 phương án theo ngày có hoạt động theo ngày và giờ, với ID địa điểm do AI chọn (AC-F14.3, AC-ATP-25) — đo bằng EVAL-05.
  - AC-BE-22.2 — Given đầu ra AI chứa ID không thuộc danh sách ứng viên đã cấp Then ID đó bị loại, lý do ghi vào bản ghi chạy AI, và không xuất hiện trong phương án trả về (AC-F14.5, R-01) — EVAL-03.
  - AC-BE-22.3 — Given số phương án hợp lệ ít hơn 3 Then chỉ trả số thực có; không nhân bản, không tạo phương án giả (AC-F14.1, BRULE-ATP-10).
  - AC-BE-22.4 — Given phương án từ AI Then tính hợp lệ do FR-BE-24 quyết; mọi cờ "hợp lệ" AI tự báo bị bỏ qua (R-06).
  - AC-BE-22.5 — Given ứng viên phương án không qua bộ kiểm và còn lượt sửa Then gọi AI một lần nữa kèm danh sách vi phạm; hết lượt ⇒ giữ làm ứng viên phương án thay thế cho FR-BE-25 (ADR-E03 ⏳ Decision 1.6; số lượt `[chờ xác nhận — OQ-22]`).
  - AC-BE-22.6 — Given danh sách ứng viên gửi AI Then chỉ gồm địa điểm thuộc các điểm đến của chuyến đi, theo thứ tự cố định (`id`) ⟨Δ 28/12 TASK-158, trước đó ghi "sắp theo FR-BE-26" nhưng code chưa làm⟩ (R-01).
  - AC-BE-22.7 — Given cùng đầu vào lập lịch, cùng dữ liệu, cùng đầu ra AI (mock) When chạy lại Then các phương án trả về giống hệt (thứ tự, giờ, chi phí). `[derived]` — phần sau AI là hàm thuần; điều kiện để eval tất định chạy trong CI
  - AC-BE-22.8 — Given đầu ra AI không xếp được phương án nào dù dữ liệu cho phép Then hệ thống gọi AI thêm tối đa một lần và dùng lần hai nếu có phương án (TASK-041, TASK-144). Đầu ra có phương án nhưng ít nhịp hơn dữ liệu cho phép thì trả các nhịp có được; các phương án trùng nhau thì code thay địa điểm (AC-BE-23.15); cả hai trường hợp không gọi AI thêm. Không nhân bản, không cắt một phương án thành hai ⟨Δ 28/12 TASK-144⟩.
  - AC-BE-22.9 — Given điểm đến không đủ địa điểm để làm khác Then các phương án được dùng lại địa điểm của nhau, miễn khác nhịp đi (BRULE-ATP-51, TASK-139).
  - AC-BE-22.10 — Given danh sách ứng viên gửi AI Then chỉ có điểm tham quan, cộng địa điểm của hoạt động giữ lại; mỗi điểm đến tối đa 60 nơi hoặc 12 nơi mỗi ngày ở đó, lấy số lớn hơn; nơi có thời lượng do đội dự án nhập được chọn trước (TASK-158).
- **Business rules áp dụng:** R-01, R-02, R-06 · BRULE-ATP-10 · R-BE-10.
- **Phụ thuộc:** FR-BE-20, 23, 24, 26 → 32 · FR-AI-01 → 04 · INT-01, INT-02 · ⏳ ADR-E03, E04 · ba phương án sinh song song hay một lần gọi: theo spike ADR-E03.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-14 · FR-ATP-20 · OBJ-ATP-02 · ADR-E03 Decision 1 · PRD-GD1 §12 Luồng 1.

### FR-BE-23 — Bộ xếp giờ tất định `[AT-RISK — INT-02]`

- **Mô tả:** Hàm thuần gán giờ bắt đầu/kết thúc cho các địa điểm AI đã chọn theo buổi (thứ tự trong buổi do code sắp theo khoảng cách — TASK-040), dựa trên khung giờ ngày, giờ mở cửa, ngày đóng cửa, thời lượng tham quan và thời gian chặng; chia ngày giữa các điểm đến; địa điểm không xếp được vào lịch có giờ thì đưa vào "gợi ý chưa xếp giờ".
- **Actor:** HT.
- **Module · Endpoint:** `planner` (hàm thuần, không I/O — rule 03 luật 2) · không có endpoint.
- **Input/Output:** ID đã chọn theo ngày/buổi + dữ liệu địa điểm + chặng + đầu vào lập lịch → `Day[]` có `activities` (giờ địa phương) + `unscheduledSuggestions`.
- **Cờ `PLANNER_DAY_SPREAD`** ⟨Δ 29/12 CR-016⟩, mặc định tắt. Cờ tắt: câu đầu của AC-BE-23.1, 23.2, 23.3, 24.4 có hiệu lực, AC-BE-23.16, 23.17 không áp dụng. Cờ bật: phần "Cờ bật" thay câu đầu. Các AC còn lại áp cho cả hai; "cuối khung giờ của ngày" ở AC-BE-23.11 vẫn hiểu là không quá 21:00.
- **AC:**
  - AC-BE-23.1 — Given giờ đi, giờ về để trống When xếp Then mọi hoạt động có giờ nằm trong 08:00–21:00 giờ địa phương (AC-F14.7, BRULE-ATP-45). **Cờ bật:** khung ngày 07:00–22:00; nơi tham quan chỉ trong 08:00–21:00; chỉ bước trải giờ được xếp nơi giải trí, mua sắm, ẩm thực, biển đã biết còn mở vào 21:00–22:00, trừ phương án Thong thả. Số nơi tối đa (AC-BE-23.14) và khung gửi AI tính trên phần 08:00–21:00. Hoạt động giữ lại không bị xét các giới hạn này.
  - AC-BE-23.2 — Given có `departureTime` ⇒ ngày 1 bắt đầu từ giờ đi; có `returnTime` ⇒ ngày cuối kết thúc ở giờ về (AC-F14.7). **Cờ bật:** `departureTime` chỉ cắt chuyến trong ngày; chuyến từ 2 ngày, ngày 1 trải từ sáng. Bữa ăn của ngày 1 (AC-BE-28.1, 30.2) theo cùng khung này. `returnTime` không đổi.
  - AC-BE-23.3 — Given ngày đi là hôm nay, không có giờ đi, tạo lúc 10:07 Then ngày 1 bắt đầu 10:30; tạo lúc 20:15 ⇒ ngày 1 không có hoạt động có giờ, địa điểm của ngày 1 nằm trong `unscheduledSuggestions` với `reason = no_time_slot` (AC-F14.7). **Cờ bật:** áp cả khi chuyến từ 2 ngày có giờ đi; mốc tạo muộn là sau 21:00; lúc tạo phương án, bữa ăn của ngày 1 tính từ giờ tạo đã làm tròn.
  - AC-BE-23.4 — Given điểm tham quan mở 08:00–17:00 Then chỉ được xếp trong 08:00–17:00; địa điểm đóng cả ngày (`isClosed` hoặc `closedDates`) không được xếp vào ngày đó (AC-F18.1, F18.4; AC-ATP-23).
  - AC-BE-23.5 — Given địa điểm thiếu thời lượng (`visitDuration.status = unknown`) Then không vào lịch có giờ, nằm trong `unscheduledSuggestions` với `reason = visit_duration_unknown`; code và AI không tự gán thời lượng; mức theo loại chỉ đến từ dữ liệu đã nạp, gồm cả quán ăn và chỗ ở (CR-012 §5.4), và dùng như thời lượng đã biết (AC-F19.1, F19.3; BRULE-ATP-19, 39; CR-012).
  - AC-BE-23.6 — Given chuyến nhiều điểm đến Then mỗi điểm đến có ≥1 ngày và tổng ngày = số ngày lịch (AC-F10.7, BRULE-ATP-44); tiêu chí đánh dấu "ngày di chuyển liên tỉnh" `[chờ xác nhận — OQ-BE-06]`.
  - AC-BE-23.7 — Given hai hoạt động liên tiếp Then giờ bắt đầu hoạt động sau ≥ giờ kết thúc hoạt động trước + thời gian chặng khi đã biết; chặng chưa xác định thì khoảng đệm `[chờ xác nhận — OQ-BE-03]`.
  - AC-BE-23.8 — Given AI đặt địa điểm vào buổi chiều/tối Then hoạt động bắt đầu không sớm hơn 12:00/17:00 giờ địa phương; mốc buổi là cận dưới, địa điểm buổi trước được tràn sang giờ của buổi sau (Bình chốt 11/12/2026, TASK-039).
  - AC-BE-23.9 — Given các địa điểm AI chọn trong một buổi có đủ toạ độ Then thứ tự đi trong buổi do code sắp theo khoảng cách, không làm giảm số hoạt động có giờ so với thứ tự AI; không chuyển địa điểm sang buổi hay ngày khác (TASK-040).
  - AC-BE-23.10 — Given giữa hai hoạt động có khoảng trống từ 2 giờ (đã trừ thời gian chặng) và AI có đề xuất địa điểm dự phòng vừa giờ mở cửa và hai chặng Then hệ thống chèn địa điểm đó, tối đa 2 địa điểm mỗi ngày, không dời hoạt động khác, không làm các phương án giống nhau hơn, không làm mất 60 phút trống cuối cùng trong 11:00–14:00 (Bình chốt 12/12/2026, TASK-042).
  - AC-BE-23.11 — Given hoạt động cuối của ngày xong trước 17:00, còn từ 2 giờ tới cuối khung giờ của ngày và AI có đề xuất địa điểm dự phòng vừa giờ mở cửa và chặng Then hệ thống chèn địa điểm đó sau hoạt động cuối, tối đa 2 địa điểm chèn mỗi ngày tính chung với AC-BE-23.10, không dời hoạt động khác, không làm các phương án giống nhau hơn, không làm mất 60 phút trống cuối cùng trong 11:00–14:00 và 17:00–21:00 (Bình chốt 25/12/2026, TASK-104).
  - AC-BE-23.12 — Given còn khoảng trống theo AC-BE-23.10 hoặc 23.11 mà địa điểm dự phòng AI đề xuất không lấp được Then hệ thống lấp bằng địa điểm chưa dùng trong danh mục cùng điểm đến, ưu tiên khớp sở thích rồi gần hoạt động trong ngày, giữ mọi điều kiện và giới hạn của hai AC đó, gồm tối đa 2 địa điểm chèn mỗi ngày (Bình đồng ý 25/12/2026, chờ Sang duyệt, TASK-105).
  - AC-BE-23.14 — Given ngày đã đạt số nơi tối đa của nhịp đi Then không chèn thêm theo AC-BE-23.10, 23.11, 23.12, kể cả khi còn khoảng trống (BRULE-ATP-51, TASK-138).
  - AC-BE-23.13 — Given AI chọn lại một địa điểm đã có giờ trong cùng phương án Then lần lặp được thay tại chỗ, thử địa điểm dự phòng AI đề xuất trước rồi tới danh mục; địa điểm thay phải có giờ trong lịch tính theo tuyến thật và không làm mất hoạt động nào khác của ngày, không tính vào giới hạn 2 địa điểm chèn. Hết ứng viên thì bỏ lần lặp. Chỉ giữ lịch cũ còn lặp khi bỏ sẽ làm ngày hết hoạt động, làm mất một địa điểm khác, làm lịch trùng hệt phương án khác, hoặc làm phương án không qua bộ kiểm (BUG-012, TASK-105). Danh mục dùng để thay kể cả khi cờ lấp từ danh mục tắt ⟨Δ 28/12 TASK-144, Sang duyệt, Bình báo lại⟩.
  - AC-BE-23.15 — Given đủ địa điểm để làm khác (CR-015 §5.4) mà hai phương án dùng chung quá nửa số địa điểm của phương án ít nơi hơn Then thay nơi chung bằng địa điểm chưa phương án nào dùng, cùng điểm đến, vừa giờ mở cửa và chặng, không kém khớp sở thích, tới khi không còn quá nửa. Không thay hoạt động giữ lại, không dời hoạt động khác, không đổi số nơi hay nhịp. Hết địa điểm phù hợp thì giữ nguyên (BRULE-ATP-10, TASK-144) ⟨Δ 28/12, Sang duyệt, Bình báo lại⟩. Nguồn tuyến lỗi hoặc hết hạn mức thì dừng thay, giữ lịch đang có ⟨Δ 28/12, Sang duyệt, Bình báo lại⟩.
  - AC-BE-23.16 — **Cờ bật.** Given ngày còn chỗ When xếp giờ Then chừa: ăn sáng 45 phút trước 09:30; trả phòng 30 phút trước 12:00 ở ngày cuối của chuyến từ 2 ngày; ăn trưa 60 phút trong 11:00–14:00; cà phê 45 phút trong 12:30–17:30; nhận phòng và nghỉ 60 phút từ 14:00 ở ngày đầu mỗi điểm đến có qua đêm; ăn tối 60 phút trong 17:00–21:00. Không đủ chỗ thì bỏ lần lượt cà phê, nhận và trả phòng, bữa sáng; không bỏ bữa trưa, bữa tối để lấy chỗ cho nơi tham quan. Hoạt động giữ lại chiếm giờ ăn thì dời bữa trưa trong 10:30–15:30, bữa tối trong 16:30–22:00, không quá cuối khung ngày; khoảng dời cũng hết chỗ thì không chừa. Các quãng này không trả qua API (AC-F14.10, BRULE-ATP-53, TASK-161) ⟨Δ 29/12 CR-016⟩.
  - AC-BE-23.17 — **Cờ bật.** Given các nơi đã chọn của một ngày When xếp giờ Then trải chúng qua sáng, chiều, tối quanh các quãng ở AC-BE-23.16, gồm cả phương án Thong thả; không thêm, không bỏ nơi nào; giữ mốc buổi ở AC-BE-23.8, giờ mở cửa và thời gian chặng; giữ thứ tự đi, chỉ đổi khi giữ thì không xếp được. Hoạt động giữ lại giữ nguyên giờ. Không xếp được, hoặc bản đã trải không qua bộ kiểm hợp lệ, thì giữ giờ cũ của ngày đó (AC-F14.10, BRULE-ATP-53, TASK-161) ⟨Δ 29/12 CR-016⟩.
- **Business rules áp dụng:** BRULE-ATP-04, 13, 19, 39, 44, 45, 53 · R-BE-06, R-BE-08.
- **Phụ thuộc:** FR-BE-29 (chặng) · FR-BE-44 (dữ liệu) · ⏳ ADR-E03, E04.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-14, 18, 19, 10 · AC-F14.7, F18.1, F18.4, F19.1, F19.3, F10.7 · ADR-E03 Decision 1.5.

### FR-BE-24 — Bộ kiểm hợp lệ tất định

- **Mô tả:** Hàm thuần quyết một phương án có là "phương án hợp lệ" theo định nghĩa PRD-GD1 §2; trả danh sách vi phạm `{ activityId, type }` khi không hợp lệ; gắn cảnh báo cho địa điểm thiếu giờ mở cửa.
- **Actor:** HT.
- **Module · Endpoint:** `planner` (hàm thuần) · không có endpoint.
- **Input/Output:** phương án đã xếp giờ + dữ liệu địa điểm + đầu vào lập lịch → `{ isValid, violations[], warnings[] }`.
- **AC:**
  - AC-BE-24.1 — Given phương án có số `days` khác `calendarDays` của chuyến đi Then không hợp lệ (AC-F14.2, BRULE-ATP-03).
  - AC-BE-24.2 — Given hai hoạt động có giờ cùng ngày giao nhau Then không hợp lệ, vi phạm `time_overlap` (AC-F14.2).
  - AC-BE-24.3 — Given hoạt động nằm ngoài giờ mở cửa đã biết hoặc vào ngày đóng cửa Then không hợp lệ, vi phạm `outside_opening_hours` (AC-F14.2, F18.3; FR-ATP-55).
  - AC-BE-24.4 — Given một ngày không có hoạt động có giờ nào Then không hợp lệ — trừ ngày di chuyển liên tỉnh, ngày 1 khi tạo sau 20:00 và ngày có khung giờ còn lại dưới 2 giờ do giờ đi hoặc giờ về (AC-F14.9, BRULE-ATP-45; định nghĩa PRD-GD1 §2) ⟨Δ 01/12: thêm ngoại lệ khung giờ dưới 2 giờ — PRD-GD1 v2.2⟩. **Cờ `PLANNER_DAY_SPREAD` bật** ⟨Δ 29/12 CR-016⟩: được miễn là ngày di chuyển liên tỉnh và ngày còn dưới 2 giờ trong phần 08:00–21:00 do giờ về, do giờ tạo khi đi hôm nay, hoặc do giờ đi của chuyến trong ngày.
  - AC-BE-24.5 — Given địa điểm `openingHours.status = unknown` trong lịch có giờ Then phương án vẫn có thể hợp lệ, hoạt động có cảnh báo `opening_hours_unknown` (AC-F18.2, BRULE-ATP-13).
  - AC-BE-24.6 — Given hoạt động có giờ do hệ thống xếp Then địa điểm của nó có `visitDuration.status = known` (AC-F19.2).
  - AC-BE-24.7 — Given phương án vi phạm bất kỳ điều kiện trên Then không bao giờ được trả với `kind = valid` (R-02) — EVAL-02 đo 100%.
- **Business rules áp dụng:** R-02, R-06 · BRULE-ATP-03, 13, 19 · R-BE-08.
- **Phụ thuộc:** FR-BE-23 · tiêu chí ngày di chuyển liên tỉnh theo OQ-BE-06 (chốt 08/12/2026, Bình).
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-14, 18, 19 · R-06 · ECOSYSTEM-PRD §2 FL-14.

### FR-BE-25 — Phương án thay thế `[AT-RISK — INT-01]`

- **Mô tả:** Khi không có phương án hợp lệ, trả đúng 1 phương án gần nhất: ít vi phạm giờ mở cửa nhất, bằng nhau thì ít trùng giờ nhất; giữ đúng số ngày; liệt kê từng vi phạm.
- **Actor:** HT.
- **Module · Endpoint:** `planner` · kết quả trong `GET /planner/plan-jobs/{jobId}/options` (`PlanOption.kind = alternative`, `violations`).
- **Input/Output:** các ứng viên không hợp lệ → 0–1 phương án thay thế.
- **AC:**
  - AC-BE-25.1 — Given không có phương án hợp lệ và có ≥1 ứng viên giữ đúng số ngày When job xong Then trả đúng 1 phương án `kind = alternative`, `calendarDays` đúng (AC-F17.1, FR-ATP-26).
  - AC-BE-25.2 — Given ứng viên X có 2 vi phạm giờ mở cửa, Y có 1 vi phạm giờ mở cửa + 3 trùng giờ Then chọn Y; bằng số vi phạm giờ mở cửa thì chọn ứng viên ít `time_overlap` hơn (AC-F17.2, BRULE-ATP-34).
  - AC-BE-25.3 — Given phương án thay thế Then `violations` liệt kê từng vi phạm `{ activityId, type }` với `type` ∈ `outside_opening_hours` · `time_overlap` (AC-F17.3).
  - AC-BE-25.4 — Given có ≥1 phương án hợp lệ Then không trả phương án thay thế (AC-F17.4).
  - AC-BE-25.5 — Given hai ứng viên bằng cả hai tiêu chí Then chọn theo thứ tự sinh. `[derived]` — cần để kết quả tất định
- **Business rules áp dụng:** BRULE-ATP-10, 34 · R-02.
- **Phụ thuộc:** FR-BE-22, FR-BE-24.
- **Priority:** Should · Must còn lại (Backend).
- **Nguồn:** F-GD1-17 · FR-ATP-26 · `itinerary-api.md` §3.2.

### FR-BE-26 — Gợi ý điểm tham quan và mức phù hợp sở thích `[AT-RISK — INT-01, INT-02]`

- **Mô tả:** Sắp điểm tham quan ứng viên theo mức phù hợp sở thích (số sở thích hiệu lực khớp nhãn của địa điểm) rồi theo đánh giá; không có sở thích thì theo địa điểm phổ biến. Không cố định số lượng.
- **Actor:** HT.
- **Module · Endpoint:** `planner` (hàm thuần) + `place` · không có endpoint; thứ tự dùng khi chọn nơi gửi AI lúc vượt giới hạn (AC-BE-22.10 ⟨Δ 28/12 TASK-158⟩) và ở `unscheduledSuggestions`.
- **Input/Output:** sở thích hiệu lực + địa điểm loại `attraction` → danh sách đã sắp.
- **AC:**
  - AC-BE-26.1 — Given sở thích hiệu lực `[food, beach]`, địa điểm A nhãn `[beach, food]`, B nhãn `[beach]` đánh giá cao hơn A Then A đứng trước B (AC-F21.1, F21.4; BRULE-ATP-28).
  - AC-BE-26.2 — Given không có sở thích hiệu lực Then sắp theo `rating` giảm dần rồi `ratingCount` giảm dần (AC-F21.2, F13.2; BRULE-ATP-29).
  - AC-BE-26.3 — Given địa điểm `interestTags` rỗng Then mức phù hợp = 0 (AC-F34.6).
  - AC-BE-26.4 — Given địa điểm thiếu `rating` Then đứng sau mọi địa điểm có đánh giá cùng mức phù hợp (ADR-E04 ⏳ "NULL ⇒ không dùng cho xếp hạng phổ biến"). `[derived]`
  - AC-BE-26.5 — Given điểm tham quan thiếu thời lượng Then áp FR-BE-23 (AC-F21.3).
  - AC-BE-26.6 — Given response gửi App Then không có field mức phù hợp (`itinerary-api.md` §3.10).
- **Business rules áp dụng:** BRULE-ATP-06, 28, 29 · R-BE-08.
- **Phụ thuộc:** FR-BE-20, FR-BE-44 · điều khoản lưu đánh giá `[chờ xác nhận — OQ-BE-05]`.
- **Priority:** Must · Luồng AI (Backend).
- **Nguồn:** F-GD1-21 · FR-ATP-23 · AC-F21.1 → F21.4.

### FR-BE-27 — Gợi ý lưu trú `[AT-RISK — INT-01, INT-02]`

- **Mô tả:** Mỗi điểm đến của chuyến đi có tối đa 3 lựa chọn lưu trú, nơi có giá trước, rồi theo mức phù hợp sở thích, đánh giá; lựa chọn 1 dùng để tính chi phí.
- **Actor:** HT.
- **Module · Endpoint:** `planner` + `place` · `PlanOption.lodgingOptions`, `Itinerary.lodgingOptions` (`itinerary-api.md` §3.7).
- **Input/Output:** điểm đến + sở thích hiệu lực → `LodgingOptions { destinationId, choices[≤3] }`.
- **AC:**
  - AC-BE-27.1 — Given mỗi điểm đến có ≥3 nơi lưu trú trong dữ liệu Then `choices` có đúng 3 lựa chọn, `rank` 1–3: nơi có giá trước, rồi theo mức phù hợp, đánh giá (AC-F22.1, BRULE-ATP-28; TASK-141).
  - AC-BE-27.2 — Given dữ liệu lưu trú của điểm đến ít hơn 3 Then chỉ trả số thực có (AC-F22.3).
  - AC-BE-27.3 — Given lựa chọn thiếu giá, toạ độ, đánh giá hoặc khoảng cách Then field là `null` kèm `status = unknown` (AC-F22.2); mốc đo khoảng cách `[chờ xác nhận — CQ-IT-05]`.
  - AC-BE-27.4 — Given 3 lựa chọn Then chỉ `rank = 1` có `isUsedForCost = true` (AC-F22.4, OQ-18).
  - AC-BE-27.5 — Tập lựa chọn do code chọn top 3 (không giao AI): lưu trú theo điểm đến, ăn uống theo ngày; lưu trú có giá trước (giá đã biết, đúng đơn vị; TASK-141, chờ Sang duyệt), rồi xếp theo mức khớp sở thích, rồi đánh giá nếu có nguồn hợp lệ; thiếu dữ liệu để phân hạng ⇒ thứ tự ổn định theo `place.id` và hiện trường thiếu; dưới 3 ứng viên ⇒ trả số thực có (OQ-BE-10, chốt 08/12/2026, Bình; khoá `place.id` chốt cùng ngày ở TASK-028). Ăn uống: ngày sau ưu tiên quán phù hợp chưa gợi ý ở ngày trước cùng điểm đến (TASK-028 §6).
  - AC-BE-27.6 — ⟨Δ 28/12, Sang duyệt theo đề xuất, Bình báo lại 28/12/2026, TASK-157 Q1, Q3⟩ Given nơi lưu trú có giá Then nơi giữ tổng chi phí phương án trong ngân sách đứng trước, theo thứ tự AC-BE-27.5; rồi nơi vượt ngân sách, rẻ trước; nơi chưa có giá đứng cuối. Xét riêng từng phương án; không đổi thứ tự ba phương án (BRULE-ATP-17).
- **Business rules áp dụng:** BRULE-ATP-28 · R-BE-01.
- **Phụ thuộc:** FR-BE-44 · ⏳ ADR-E03.
- **Priority:** Should · Luồng AI (Backend).
- **Nguồn:** F-GD1-22 · FR-ATP-22.

### FR-BE-28 — Gợi ý ăn uống `[AT-RISK — INT-01, INT-02]`

- **Mô tả:** Mỗi ngày của phương án có tối đa 3 lựa chọn ăn uống (món, giá, đánh giá, vị trí); giá thiếu là `null`, không phải 0; lựa chọn 1 dùng tính chi phí.
- **Actor:** HT.
- **Module · Endpoint:** `planner` + `place` · `Day.diningOptions` (`itinerary-api.md` §3.3, §3.7).
- **Input/Output:** ngày + điểm đến của ngày + sở thích hiệu lực → `DiningOption[≤3]`.
- **AC:**
  - AC-BE-28.1 — Given điểm đến đủ quán Then mỗi ngày `diningOptions` có 2 dòng `lunch`, 2 dòng `dinner`, 3 dòng `cafe`, đúng 1, 1, 2 dòng `isSelected = true`; bữa nằm ngoài giờ của ngày đầu, ngày cuối thì không có dòng; thứ tự theo TASK-080 §6 (AC-F23.1; BRULE-ATP-28).
  - AC-BE-28.2 — Given dữ liệu ít hơn 3 Then chỉ trả số thực có (AC-F23.3).
  - AC-BE-28.3 — Given giá không có dữ liệu Then `price.amountVnd = null`, `status = unknown` — không bao giờ 0 (AC-F23.2).
  - AC-BE-28.4 — Given lựa chọn ăn uống của một ngày Then quán trưa và quán tối đang chọn có `isUsedForCost = true`, quán cà phê không bao giờ (AC-F23.4; TASK-080).
  - AC-BE-28.5 — Given ngày thuộc điểm đến X Then mọi lựa chọn ăn uống của ngày thuộc dữ liệu điểm đến X. `[derived]` — R-01
  - AC-BE-28.6 — Mỗi ngày một tập, do code chọn (OQ-BE-10, chốt 08/12/2026, Bình); cách chọn theo AC-BE-28.7 (TASK-043), thay "như AC-BE-27.5".
  - AC-BE-28.7 — Given một ngày của phương án Then gợi ý tính theo địa điểm trong ngày của chính phương án đó; quán ăn đứng trước quán cà phê, tối đa 1 quán cà phê khi đủ quán ăn; trong mỗi nhóm: quán có khớp sở thích, rồi quán trong 3 km, rồi quán chưa gợi ý ở ngày trước, rồi quán không phải quán chay (chỉ bữa trưa, tối), rồi quán có giá thật, giá ước tính theo loại, chưa có giá, rồi quán không vượt mức trần mỗi suất, rồi quán khớp nhiều sở thích hơn, rồi quán đáng tin, rồi quán không phải chuỗi, rồi gần địa điểm trong ngày, rồi đánh giá; quán biết chắc đóng cửa giờ ăn xếp cuối; không còn quán phù hợp thì để thiếu, theo AC-BE-28.8 (TASK-043, Bình chốt 17/12/2026; cách hiểu BRULE-ATP-28 chờ Sang xác nhận; thứ tự này theo TASK-159 §6, thay TASK-141 §6; Sang đồng ý, Bình báo lại 28/12/2026).
  - AC-BE-28.8 — Given quán có loại quán Then bữa trưa, tối không lấy `cafe`, `dessert_drinks`, `bar`; chỗ cà phê lấy `cafe`, `dessert_drinks`; quán chưa có loại thì nhận theo tên. Không có quán ăn phù hợp thì để thiếu bữa đó (TASK-141, chờ Sang duyệt).
  - AC-BE-28.9 — ⟨Δ 28/12, Sang đồng ý, Bình báo lại 28/12/2026, TASK-159⟩ Given ngân sách, số người và số ngày của chuyến Then mức trần mỗi suất = ngân sách × 40% ÷ (số người × số ngày lịch × 3), chỉ dùng để xếp thứ tự; quán đáng tin là quán có giá nhập tay, hoặc từ 4,5 sao và có ít nhất 200 lượt đánh giá; quán chay nhận theo tên, và chỉ được tự chọn cho bữa trưa, tối khi trong 3 km không còn quán khác chưa gợi ý.
- **Business rules áp dụng:** BRULE-ATP-28 · R-01 · R-BE-01.
- **Phụ thuộc:** FR-BE-44 · ⏳ ADR-E03.
- **Priority:** Should · Luồng AI (Backend).
- **Nguồn:** F-GD1-23 · FR-ATP-24.

### FR-BE-29 — Phương tiện và chặng `[AT-RISK — INT-03]`

- **Mô tả:** Mỗi chặng có đúng một phương tiện đúng loại liên tỉnh/nội thành; thời gian, khoảng cách, đường vẽ lấy cùng một lần gọi INT-03 ở Backend; thiếu thì "chưa xác định" và phương án vẫn hợp lệ.
- **Actor:** HT.
- **Module · Endpoint:** `routing` + `integrations` (`RouteProvider`) · `Day.legs` (`itinerary-api.md` §3.6); đường vẽ đọc qua FR-BE-42.
- **Input/Output:** cặp hoạt động liên tiếp / cặp điểm đến + phương tiện hiệu lực → `Leg { scope, transportMode, duration, distance, cost, source, routeStatus }`.
- **AC:**
  - AC-BE-29.1 — Given mỗi chặng của phương án Then có đúng một `transportMode` thuộc danh sách BRULE-ATP-32 đúng `scope` (`intercity`: `plane`, `train`, `coach`, `private_car`; `intracity`: `walking`, `motorbike`, `taxi_ride_hailing`, `private_car`) (AC-F20.1).
  - AC-BE-29.2 — Given chặng thiếu thời gian, khoảng cách hoặc chi phí Then field thiếu có giá trị `null` + `status = unknown` và phương án vẫn hợp lệ (AC-F20.2, BRULE-ATP-33).
  - AC-BE-29.3 — Given phương tiện hiệu lực hợp lệ cho `scope` của chặng Then chặng dùng phương tiện đó (AC-F20.3, F13.3; BRULE-ATP-07).
  - AC-BE-29.4 — Given số liệu chặng từ nguồn ngoài Then `source = { name, isEstimate, updatedAt }` (AC-F20.4, NFR-ATP-05).
  - AC-BE-29.5 — Given chặng nội thành Then đường vẽ, thời gian, khoảng cách lấy từ cùng một lần gọi INT-03 và lưu cùng nhau; INT-03 lỗi ⇒ chặng `unknown`, `routeStatus = unavailable` (AC-F32.4, F32.2).
  - AC-BE-29.6 — Given không có phương tiện hiệu lực nội thành (trống hoặc chỉ phương tiện liên tỉnh) Then chặng nội thành theo quy tắc tất định: tuyến đi bộ < 1.000 m ⇒ `walking`, còn lại ⇒ `taxi_ride_hailing` (AC-F13.4; OQ-BE-11(b) chốt 08/12/2026, TASK-030). Xe máy dùng profile `motor_scooter` của Valhalla (OQ-BE-04 đóng theo ADR-E05 sửa 08/12/2026); từ 09/12/2026 chế độ `vietmap` dùng `motorcycle` của Vietmap (TASK-031). Không có Valhalla ⇒ độ dài tuyến đi bộ để so ngưỡng là ước lượng (ADR-E05 S10).
  - AC-BE-29.7 — Given chặng liên tỉnh Then phương tiện = `intercityTransport` của chuyến đi, thời gian lấy từ bảng `intercity_leg` theo (điểm đến đi, điểm đến tới, phương tiện), cùng nguồn với FR-BE-43; `intercityTransport = null` hoặc không có dòng ⇒ `unknown`, không thay bằng phương tiện khác (ADR-E05 sửa 09/12/2026 lần 2 S15–S17); chi phí chặng liên tỉnh GĐ1 chưa tính: `cost = null` + `unknown`, `CostEstimate` báo qua `excludesIntercityTransport` (AC-BE-31.6; CQ-IT-04 chốt 09/12/2026).
- **Business rules áp dụng:** BRULE-ATP-07, 32, 33 · R-BE-01, R-BE-07.
- **Phụ thuộc:** INT-03 · ⏳ ADR-E05 · FR-BE-44 (bảng chặng liên tỉnh).
- **Priority:** Must · Luồng AI (Backend).
- **Nguồn:** F-GD1-20, 32 · FR-ATP-21 · `itinerary-api.md` §3.6 · `route-api.md` §1.

### FR-BE-30 — Ước tính chi phí: công thức `[AT-RISK — INT-02]`

- **Mô tả:** Hàm thuần tính chi phí ước tính mỗi phương án theo nhóm: lưu trú, ăn uống, vé tham quan, di chuyển, gửi xe, dự phòng; VND số nguyên; mọi số có nhãn ước tính và nguồn.
- **Actor:** HT.
- **Module · Endpoint:** `costing` (hàm thuần) · `PlanOption.costEstimate`, `Itinerary.costEstimate` (`itinerary-api.md` §3.8).
- **Input/Output:** các khoản của phương án + số người dùng để tính + ngân sách → `CostEstimate`.
- **AC:**
  - AC-BE-30.1 — Given phương án Then lưu trú = Σ theo từng điểm đến (giá phòng lựa chọn 1 của điểm đến × số đêm của điểm đến × số phòng); số phòng = ⌈số người ÷ 2⌉; số đêm của điểm đến = số ngày được chia cho điểm đó, điểm đến cuối trừ 1; tổng số đêm = số ngày lịch − 1. Ví dụ: 3 người, 3 ngày lịch (2 đêm), một điểm đến, phòng lựa chọn 1 giá 600.000 VND/đêm ⇒ ⌈3 ÷ 2⌉ = 2 phòng × 2 đêm × 600.000 = 2.400.000 VND (AC-F24.7, F24.8; BRULE-ATP-44, 46) ⟨Δ 01/12: số đêm theo từng điểm đến — PRD-GD1 v2.2⟩.
  - AC-BE-30.2 — Given ăn uống Then = Σ theo từng ngày, số người × (giá quán trưa + giá quán tối + bữa sáng = giá thấp hơn trong hai quán đó); chỉ cộng bữa có giá, thiếu bữa ⇒ `partial`, không bữa nào có giá ⇒ `unknown`; không gồm cà phê (TASK-080) ⟨Δ 25/12 — PRD-GD1 v2.2 hiệu chỉnh⟩; vé tham quan = giá vé × số người; di chuyển nội thành = tổng chi phí chặng tính theo xe (AC-F24.7; `itinerary-api.md` §3.8).
  - AC-BE-30.3 — Given các nhóm đã biết tổng 5.670.000 VND Then dự phòng = 567.000; tổng đã biết 5.671.500 ⇒ dự phòng 567.150 làm tròn lên 568.000 (AC-F24.2, F24.6; BRULE-ATP-38, 47).
  - AC-BE-30.4 — Given mọi số tiền Then là VND số nguyên, `isEstimate = true`, `categories[].sources` có `name` và `updatedAt` khi nguồn cung cấp (AC-F24.5; BRULE-ATP-02, 14; NFR-ATP-05).
  - AC-BE-30.5 — Given phương án không dùng xe máy hoặc ô tô cá nhân Then nhóm `parking` có `status = not_applicable` và không nằm trong `notIncluded` (AC-F24.9); có dùng ⇒ nguồn giá gửi xe `[chờ xác nhận — OQ-BE-08]`.
  - AC-BE-30.6 — Given cùng đầu vào When tính lại Then cùng kết quả (hàm thuần — rule 03 luật 2). Số đêm lưu trú khi chuyến nhiều điểm đến theo AC-BE-30.1 ⟨Δ 01/12: OQ-BE-07 đã đóng theo AC-F24.7⟩.
- **Business rules áp dụng:** BRULE-ATP-02, 14, 38, 46, 47 · R-BE-01, R-BE-08.
- **Phụ thuộc:** FR-BE-27, 28, 29 · FR-BE-44.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-24 · FR-ATP-25 · `itinerary-api.md` §3.8.

### FR-BE-31 — Ước tính chi phí: thiếu giá, tạm tính số người, vượt ngân sách `[AT-RISK — INT-02]`

- **Mô tả:** Thiếu giá thì tổng chỉ cộng khoản có giá, có dòng "chưa gồm" và nhãn "ước tính chưa đủ"; thiếu số người thì tạm tính 1 người; vượt ngân sách thì nêu số tiền vượt.
- **Actor:** HT.
- **Module · Endpoint:** `costing` (hàm thuần) · `CostEstimate` (`itinerary-api.md` §3.8).
- **Input/Output:** như FR-BE-30 → `totalVnd`, `isIncomplete`, `notIncluded[]`, `isOverBudget`, `overBudgetVnd`, `travelerCountUsed`, `isTravelerCountAssumed`.
- **AC:**
  - AC-BE-31.1 — Given phương án có vé tham quan chưa có giá When ước tính Then `totalVnd` chỉ gồm khoản có giá, `notIncluded` chứa `attraction_tickets`, `isIncomplete = true`, nhóm đó `status = partial` hoặc `unknown` (AC-F24.1, AC-ATP-24; BRULE-ATP-37).
  - AC-BE-31.2 — Given `totalVnd` 10.500.000, ngân sách 10.000.000 Then `isOverBudget = true`, `overBudgetVnd = 500.000`; không vượt ⇒ `overBudgetVnd = 0` (AC-F24.3, F15.1; BRULE-ATP-11).
  - AC-BE-31.3 — Given số người dùng để tính là tạm tính Then `travelerCountUsed = 1`, `isTravelerCountAssumed = true` (AC-F24.4, F13.1; BRULE-ATP-05).
  - AC-BE-31.4 — Given nhóm không biết khoản nào Then `amountVnd = null` (không phải 0), `status = unknown` (`_conventions.md` §4; `itinerary-api.md` §3.8).
  - AC-BE-31.5 — Given lịch trình đã lưu When đọc Then chi phí tính theo `budgetVnd`, `travelerCount` **hiện tại** của chuyến đi (AC-F28.8).
  - AC-BE-31.6 — Given phương án hoặc lịch trình có ít nhất một chặng `intercity` với `cost.amountVnd = null` When đọc Then `excludesIntercityTransport = true` và `isIncomplete = true`; `totalVnd`, `overBudgetVnd`, `isOverBudget`, `notIncluded` như khi không có cờ; không có chặng như vậy ⇒ `false`. Cờ tính lúc đọc, áp cả phương án tạo trước v0.7 (CQ-IT-04 chốt 09/12/2026; `itinerary-api.md` v0.7 §3.8).
  - AC-BE-31.7 — ⟨Δ 29/12, Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026, TASK-160⟩ Given phương án khi tạo hoặc tạo lại lịch Then `totalVnd` của `balanced`, `relaxed` không vượt ngân sách và của `packed` không quá 120% ngân sách, khi còn cách giảm. Thứ tự giảm: phòng, quán, điểm có vé; số nơi, `pace`, `rank` và hoạt động người dùng giữ lại không đổi (BRULE-ATP-52).
  - AC-BE-31.8 — ⟨Δ 29/12, Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026, TASK-160⟩ Given đã hết cách giảm mà vẫn quá hạn chi Then vẫn trả phương án với `isOverBudget = true`, `overBudgetVnd` đúng; không thay điểm có giá bằng điểm chưa có giá để giảm tổng.
- **Business rules áp dụng:** BRULE-ATP-05, 11, 37 · R-BE-01.
- **Phụ thuộc:** FR-BE-30.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-24, 13 · FR-ATP-25 · `itinerary-api.md` §3.8.

### FR-BE-32 — Nhịp đi và thứ tự phương án ⟨Δ 27/12 CR-015⟩

- **Mô tả:** Hàm thuần áp trần số nơi mỗi ngày theo nhịp, gắn nhịp theo số nơi thật và đặt `rank` theo thứ tự `packed`, `balanced`, `relaxed`. Ngân sách không tham gia xếp thứ tự; chi phí so với ngân sách nằm ở `CostEstimate`. "Nơi" là hoạt động có giờ tại điểm tham quan, tính cả hoạt động giữ lại.
- **Actor:** HT.
- **Module · Endpoint:** `planner` (hàm thuần) · `PlanOption.pace`, `PlanOption.rank` (`itinerary-api.md` §3.2).
- **Input/Output:** phương án đã xếp giờ + khung giờ từng ngày + hoạt động giữ lại → phương án có `pace`, `rank` 1–3.
- **AC:**
  - ~~AC-BE-32.1 → AC-BE-32.6~~ (xếp theo ngân sách) — bỏ theo CR-015, không tái dùng mã. Mã nguồn vẫn theo các AC này tới khi TASK-140 xong.
  - AC-BE-32.7 — Given phương án mang một nhịp Then không ngày nào có quá số nơi tối đa của nhịp theo CR-015 §5.1 (ngày từ 8 giờ: 4 · 3 · 2), trừ ngày có hoạt động giữ lại vượt số đó (AC-F15.6, F30.5; BRULE-ATP-51). ⏳ Con số chờ Sang xác nhận.
  - AC-BE-32.8 — Given tổng trần cả chuyến của các nhịp là T Then phương án chỉ mang `packed` hoặc `balanced` khi tổng số nơi ≥ trung điểm giữa T của nhịp đó và T của nhịp thưa hơn liền kề, làm tròn lên; hai nhịp cùng T thì chỉ dùng nhịp thưa hơn (AC-F15.7).
  - AC-BE-32.9 — Given phương án không đạt nhịp dự định Then hạ xuống nhịp thưa hơn còn trống và cắt theo trần của nhịp đó; không còn nhịp trống thì bỏ. Mỗi nhịp tối đa một phương án; có ≥1 phương án hợp lệ thì luôn trả ≥1 (AC-F15.9, BRULE-ATP-10). ⏳ chờ Sang (CR-015 S4).
  - AC-BE-32.10 — Given nhiều phương án Then `rank` tăng theo `packed`, `balanced`, `relaxed` và liên tục từ 1, không phụ thuộc `totalVnd` hay `isOverBudget` (AC-F15.8, BRULE-ATP-17).
  - AC-BE-32.11 — Given bộ kiểm thử When tạo lịch trình Then 100% lần có mọi phương án thoả AC-BE-32.7, 32.8, 32.10 (AC-F15.11, OBJ-ATP-20) — eval tất định trong CI, EVAL-01 tự kiểm phần đọc được qua API.
- **Business rules áp dụng:** BRULE-ATP-10, 11, 15, 17, 37, 51 · R-BE-08.
- **Phụ thuộc:** FR-BE-23, FR-BE-24.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-15 · BRULE-ATP-17, 51 · OBJ-ATP-20 · CR-015.

### FR-BE-33 — Danh sách phương án chờ chọn

- **Mô tả:** Trả tối đa 3 phương án của job `succeeded` theo `rank`, đủ ngày, hoạt động, gợi ý chưa xếp giờ, chặng, lưu trú, ăn uống, chi phí. Phương án chờ chọn giữ tới khi chọn, tạo lại hoặc xoá chuyến đi.
- **Actor:** ND.
- **Module · Endpoint:** `planner` · `GET /planner/plan-jobs/{jobId}/options` (`itinerary-api.md` §2.4).
- **Input/Output:** `jobId`, `limit` (1–3), `offset` (0–2) → `PlanOption[]` + `pagination`.
- **AC:**
  - AC-BE-33.1 — Given job `succeeded` có 3 phương án When `GET options` Then trả 3 `PlanOption` theo `rank` tăng dần, tức theo nhịp đi; có ít hơn thì chỉ số đó (AC-F16.1, F14.1; SR-ATP-20) ⟨Δ 27/12 CR-015⟩.
  - AC-BE-33.2 — Given mỗi phương án Then có `costEstimate.totalVnd`, `overBudgetVnd`, `isIncomplete` (AC-F16.2; BRULE-ATP-11, 37).
  - AC-BE-33.3 — Given phương án thay thế Then `kind = alternative` và `violations` không rỗng; phương án hợp lệ `violations = []` (AC-F16.3).
  - AC-BE-33.4 — Given job chưa `succeeded` ⇒ `409 PLANNER_JOB_NOT_COMPLETED`; phương án đã bị bỏ (đã chọn, đã tạo job mới, đã sửa chuyến đi) ⇒ `410 PLANNER_OPTIONS_DISCARDED`; job của tài khoản khác ⇒ `404 PLANNER_JOB_NOT_FOUND` (`itinerary-api.md` §2.4).
  - AC-BE-33.5 — Given người dùng rời đi không chọn When đọc lại sau bất kỳ thời gian nào Then phương án vẫn còn — không có hạn tự xoá (AC-F16.5; `itinerary-api.md` §1.1).
  - AC-BE-33.6 — Given mọi giờ trong phương án Then là `HH:mm` giờ địa phương kèm `timezone` (AC-F14.2, BRULE-ATP-04).
  - AC-BE-33.7 — Given phương án hợp lệ tạo từ v0.14 Then `pace` ∈ `packed` · `balanced` · `relaxed`; phương án thay thế và phương án tạo trước đó thì `pace = null`, `rank` đã lưu giữ nguyên (`itinerary-api.md` §3.2; TASK-140).
- **Business rules áp dụng:** BRULE-ATP-04, 10, 11, 37 · R-BE-05.
- **Phụ thuộc:** FR-BE-21, FR-BE-22.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-16, 14, 17 · `itinerary-api.md` §2.4, §3.2.

### FR-BE-34 — Báo phương án không phù hợp `[AT-RISK — INT-01]`

- **Mô tả:** Lưu báo cáo của người dùng về một phương án do AI tạo, kèm chuyến đi và bản chụp phương án, để đội dự án xem lại. Báo không đổi phương án hay lịch trình.
- **Actor:** ND.
- **Module · Endpoint:** `planner` · `POST /planner/plan-jobs/{jobId}/options/{optionId}/report` (`itinerary-api.md` §2.5), header `Idempotency-Key`.
- **Input/Output:** `{ reason | null }` → `201`/`200 { reportId, tripId, optionId, createdAt }`.
- **AC:**
  - AC-BE-34.1 — Given đang xem phương án When báo Then `201`, báo cáo lưu kèm `tripId` và bản chụp phương án tại thời điểm báo (AC-F40.1).
  - AC-BE-34.2 — Given đã báo Then phương án và lịch trình không đổi (AC-F40.2, BRULE-ATP-01).
  - AC-BE-34.3 — Given báo lại cùng `optionId` (key khác) Then `200` cùng `reportId`, không tạo bản trùng (AC-F40.3). Áp cả khi phương án đã bị bỏ sau lần báo đầu: trả báo cáo cũ (`itinerary-api.md` v0.4 §2.5).
  - AC-BE-34.4 — Given `reason` dài hơn ⏳ 1.000 ký tự Then `422 PLANNER_REPORT_INVALID` với fieldError `PLANNER_REPORT_REASON_TOO_LONG` `[chờ xác nhận — CQ-IT-01]`.
  - AC-BE-34.5 — Given `reason` Then không gửi cho nhà cung cấp AI; báo cáo bị xoá khi xoá tài khoản (`itinerary-api.md` §2.5, §3.11).
  - AC-BE-34.6 — Given phương án đã bị bỏ và tài khoản chưa báo phương án đó ⇒ `410 PLANNER_OPTIONS_DISCARDED`; `optionId` không thuộc người gọi ⇒ `404 PLANNER_OPTION_NOT_FOUND`.
- **Business rules áp dụng:** BRULE-ATP-01 · R-BE-02.
- **Phụ thuộc:** FR-BE-33.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-40 · TR-ATP-01 · DECISIONS 23/10/2026 (v1.5) · `itinerary-api.md` §2.5.

### FR-BE-35 — Tạo lại lịch trình `[AT-RISK — INT-01]`

- **Mô tả:** Job `kind = regenerate` khi chuyến đi đã có lịch trình: hoạt động cố định hoặc đã sửa tay giữ nguyên ngày, giờ, địa điểm; phần còn lại tạo lại theo thông tin chuyến đi hiện tại. Lịch trình cũ chỉ bị thay khi người dùng chọn.
- **Actor:** ND · HT.
- **Module · Endpoint:** `planner` · `POST /planner/trips/{tripId}/plan-jobs` (cùng endpoint FR-BE-21, `itinerary-api.md` §2.1).
- **Input/Output:** chuyến đi + lịch trình hiện có → tối đa 3 phương án mới.
- **AC:**
  - AC-BE-35.1 — Given lịch trình có hoạt động cố định và hoạt động đã sửa tay When tạo lại Then mọi phương án mới chứa các hoạt động đó đúng ngày, giờ, địa điểm; phần còn lại được tạo lại (AC-F30.1, F29.1; BRULE-ATP-12, 15).
  - AC-BE-35.2 — Given job tạo lại `succeeded` Then lịch trình hiện có không đổi cho tới khi người dùng chọn (FR-BE-36) (AC-F30.2).
  - AC-BE-35.3 — Given tạo lại thất bại Then lịch trình hiện có giữ nguyên, job `failed` có `failure` (AC-F30.3).
  - AC-BE-35.4 — Given phương án mới Then tuân thủ FR-BE-22 → 32 (AC-F30.4).
  - AC-BE-35.5 — Given chuyến đi đang lệch (đổi thứ tự điểm đến) When tạo lại Then phương án mới theo thông tin chuyến đi hiện tại, kể cả thứ tự mới (AC-F33.5).
  - AC-BE-35.6 — Given hoạt động đã bỏ cố định và chưa sửa tay When tạo lại Then được tạo lại như phần còn lại (AC-F29.2).
  - AC-BE-35.7 — Given hoạt động cố định/sửa tay rơi vào ngày không còn trong chuyến đi Then dừng tạo lại trước khi gọi AI, job `failed` với `PLANNER_NO_OPTION`, lịch trình cũ giữ nguyên (CQ-IT-06 đường (a), chốt 08/12/2026, Bình).
  - AC-BE-35.8 — Given ngày có số nơi giữ lại vượt số nơi tối đa của nhịp Then mọi nơi đó giữ nguyên ở mọi phương án và không thêm nơi nào vào ngày ấy (AC-F30.5, BRULE-ATP-51; TASK-138).
  - AC-BE-35.9 — Given nơi tự thêm ở ngày đã đổi điểm đến, hoặc cùng ngày với nơi có sẵn được giữ ở điểm đến khác When tạo lại Then chia ngày theo `itinerary-api.md` §2.1, không báo `PLANNER_NO_OPTION` vì nơi tự thêm sai điểm đến (AC-F30.6).
- **Business rules áp dụng:** BRULE-ATP-01, 12, 15.
- **Phụ thuộc:** FR-BE-21, 22, 36, 41 · INT-01.
- **Priority:** Could · Hoàn thiện.
- **Nguồn:** F-GD1-30, 29 · FR-ATP-33, 35 · `itinerary-api.md` §2.1.

### 3.E Lịch trình — module `itinerary`, `place` (F-GD1-16, 26, 28, 29)

### FR-BE-36 — Chọn phương án làm lịch trình

- **Mô tả:** Chỉ phương án được chọn thành lịch trình; các phương án còn lại của job bị bỏ. Khi tạo lại, lịch trình cũ bị thay tại bước này.
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` (gọi service `planner`, `trip`) · `POST /itinerary/trips/{tripId}/itinerary/selection` (`itinerary-api.md` §2.6), header `Idempotency-Key`.
- **Input/Output:** `{ jobId, optionId }` → `201 Itinerary` (hoặc `200` khi đã chọn).
- **AC:**
  - AC-BE-36.1 — Given 3 phương án chờ chọn When chọn phương án 2 Then `201`, lịch trình = phương án 2; phương án 1 và 3 bị bỏ, không lưu (AC-F16.4, F26.1; AC-ATP-31; BRULE-ATP-18).
  - AC-BE-36.2 — Given chuyến đi chưa có lịch trình ⇒ `Itinerary.version = 1`; đang thay lịch trình cũ (tạo lại) ⇒ `version` cũ + 1 (AC-F30.2).
  - AC-BE-36.3 — Given chọn lại cùng `optionId` (key khác) Then `200` lịch trình hiện tại; cùng key ⇒ replay (R-04).
  - AC-BE-36.4 — Given chọn phương án thay thế Then mỗi vi phạm thành cảnh báo trên hoạt động tương ứng, `sourceOptionKind = alternative` (lifecycle PRD-GD1 §9 `[derived]`).
  - AC-BE-36.5 — Given chọn xong Then `Trip.hasItinerary = true`, `itineraryMismatch = false`, `planning = null` (`itinerary-api.md` §2.6).
  - AC-BE-36.6 — Given thiết bị khác đã chọn phương án khác của cùng job ⇒ `410 PLANNER_OPTIONS_DISCARDED`; job chưa xong ⇒ `409 PLANNER_JOB_NOT_COMPLETED`; `optionId` không thuộc `jobId` ⇒ `404 PLANNER_OPTION_NOT_FOUND`.
  - AC-BE-36.7 — Given có dòng `user_added` When chọn phương án mới Then giữ, bỏ, gộp dòng và chọn lại `date` theo bảng ở `itinerary-api.md` §2.6; mỗi nơi chỉ hiện một lần (AC-F30.7).
  - AC-BE-36.8 — Given Chợ Hàn đang ở "Chưa xếp giờ" và phương án mới xếp Chợ Hàn vào ngày 2 When chọn Then Chợ Hàn chỉ còn ở ngày 2 (AC-F30.7).
- **Business rules áp dụng:** BRULE-ATP-01, 18 · R-BE-05.
- **Phụ thuộc:** FR-BE-33.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-16, 26, 30 · FR-ATP-34 · `itinerary-api.md` §2.6.

### FR-BE-37 — Xem lịch trình đã lưu

- **Mô tả:** Trả lịch trình của chuyến đi trên mọi thiết bị; chi phí tính theo ngân sách và số người hiện tại; có cờ lệch khi chuyến đi đã đổi.
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` (gọi `costing`) · `GET /itinerary/trips/{tripId}/itinerary` (`itinerary-api.md` §2.7).
- **Input/Output:** `tripId` → `Itinerary` (§3.9 contract).
- **AC:**
  - AC-BE-37.1 — Given đã lưu lịch trình When đóng rồi mở lại app và `GET` Then trả cùng lịch trình (AC-F26.2, FR-ATP-34).
  - AC-BE-37.2 — Given lịch trình lưu từ thiết bị A When cùng tài khoản `GET` từ thiết bị B Then thấy lịch trình (AC-F26.4).
  - AC-BE-37.3 — Given vừa đổi `travelerCount` từ 2 thành 4 When `GET` Then hoạt động giữ nguyên, `costEstimate` tính với 4 người (AC-F28.8).
  - AC-BE-37.4 — Given chuyến đi đã đổi ngày sau khi có lịch trình When `GET` Then `mismatch.isMismatched = true` với lý do, `days` vẫn theo phương án đã chọn (AC-F27.4, F33.5).
  - AC-BE-37.5 — Given chuyến đi chưa chọn phương án ⇒ `404 ITINERARY_NOT_FOUND`; chuyến đi của người khác ⇒ `404 TRIP_NOT_FOUND` (AC-F26.5).
- **Business rules áp dụng:** BRULE-ATP-09, 36, 48 · R-03.
- **Phụ thuộc:** FR-BE-36, FR-BE-31.
- **Priority:** Must · Luồng AI.
- **Nguồn:** F-GD1-26, 24, 27 · `itinerary-api.md` §2.7, §3.9.

### FR-BE-38 — Lưu chỉnh sửa thủ công: cảnh báo, chặn, xung đột

- **Mô tả:** Một lần lưu thay toàn bộ danh sách hoạt động của mọi ngày, kèm `version`. Chồng giờ hoặc ngoài giờ mở cửa: cảnh báo, vẫn lưu. Giờ bắt đầu sau giờ kết thúc: chặn. Lưu dựa trên bản cũ: báo xung đột. Không tự đổi hoạt động khác.
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` · `PUT /itinerary/trips/{tripId}/itinerary/activities` (`itinerary-api.md` §2.8).
- **Input/Output:** `{ version, days[{ date, activities[{ id|null, placeId, startTime, endTime, isPinned? }] }] }` → `200 Itinerary` (`version` + 1, cảnh báo tính lại).
- **AC:**
  - AC-BE-38.1 — Given đổi giờ một hoạt động When lưu rồi `GET` lại Then giờ mới còn (AC-F28.1, AC-ATP-30).
  - AC-BE-38.2 — Given đổi giờ sang khung đang có hoạt động khác When lưu Then `200`, hoạt động có cảnh báo `time_overlap` với `relatedActivityId` (AC-F28.2, AC-ATP-32).
  - AC-BE-38.3 — Given xếp hoạt động ngoài giờ mở cửa đã biết hoặc vào ngày đóng cửa When lưu Then `200` kèm cảnh báo `outside_opening_hours` (AC-F28.3, BRULE-ATP-35).
  - AC-BE-38.4 — Given `startTime` sau `endTime` When lưu Then `422 ITINERARY_VALIDATION_FAILED` fieldError `ITINERARY_ACTIVITY_TIME_INVALID`, không lưu phần nào (AC-F28.4); `startTime` bằng `endTime` cũng bị chặn như trên, điều kiện lưu là `endTime > startTime` (CQ-IT-02, chốt 08/12/2026, Bình).
  - AC-BE-38.5 — Given `version` cũ hơn bản hiện tại When lưu Then `409 ITINERARY_VERSION_CONFLICT` có `details.currentVersion`, không ghi đè (AC-F28.9, OQ-25).
  - AC-BE-38.6 — Given sửa một hoạt động Then mọi hoạt động khác giữ nguyên; chỉ chặng liền kề và chi phí được tính lại (AC-F28.6, BRULE-ATP-01).
  - AC-BE-38.7 — Given thiếu/thừa/trùng `date` ⇒ fieldError `ITINERARY_DAYS_MISMATCH`; `id` không thuộc lịch trình ⇒ `ITINERARY_ACTIVITY_NOT_FOUND`; `id` lặp ⇒ `ITINERARY_ACTIVITY_DUPLICATED`; sai `HH:mm` ⇒ `ITINERARY_TIME_FORMAT_INVALID` (`itinerary-api.md` §2.8). Thứ tự hoạt động ⏳ theo `startTime` `[chờ xác nhận — CQ-IT-03]`.
- **Business rules áp dụng:** BRULE-ATP-01, 35 · R-BE-05 (version).
- **Phụ thuộc:** FR-BE-37 · FR-BE-24 (dùng chung hàm kiểm giờ, chỉ để cảnh báo).
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-28 · FR-ATP-30 · `itinerary-api.md` §2.8.

### FR-BE-39 — Thêm hoạt động, đưa gợi ý chưa xếp giờ vào lịch, tính lại `[AT-RISK — INT-03]`

- **Mô tả:** Trong cùng lần lưu FR-BE-38: hoạt động mới chọn từ dữ liệu điểm đến hoặc từ "gợi ý chưa xếp giờ"; đưa gợi ý vào lịch có giờ khi người dùng nhập thời lượng; đánh dấu đã sửa tay; tính lại chặng liền kề và chi phí.
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` + `routing`, `costing` · `PUT /itinerary/trips/{tripId}/itinerary/activities` (`itinerary-api.md` §2.8).
- **Input/Output:** hoạt động `id = null` + `placeId` + giờ → hoạt động mới; bỏ khỏi `unscheduledSuggestions` nếu từ đó.
- **AC:**
  - AC-BE-39.1 — Given thêm hoạt động có `placeId` thuộc dữ liệu các điểm đến của chuyến đi hoặc thuộc "gợi ý chưa xếp giờ", hoặc là nơi tự thêm của chính chuyến đó (kể cả nơi đã xoá khỏi lịch) When lưu Then hoạt động mới có `id`, `isManuallyEdited = true` (AC-F28.7).
  - AC-BE-39.2 — Given `placeId` ngoài dữ liệu điểm đến của chuyến đi, hoặc là nơi tự thêm của chuyến khác When lưu Then fieldError `ITINERARY_PLACE_NOT_ALLOWED`, không lưu (AC-F28.7, R-01).
  - AC-BE-39.3 — Given địa điểm trong "gợi ý chưa xếp giờ" đưa vào với `startTime`, `endTime` (App tính từ thời lượng người dùng nhập) When lưu Then thành hoạt động có giờ và bị bỏ khỏi `unscheduledSuggestions` (AC-F28.5, BRULE-ATP-39).
  - AC-BE-39.4 — Given hoạt động có sẵn đổi ngày, giờ hoặc địa điểm Then `isManuallyEdited = true`; hoạt động cố định cũng sửa được, `isPinned` giữ nguyên nếu request vắng field (AC-F29.3; `itinerary-api.md` §2.8).
  - AC-BE-39.5 — Given lưu xong Then chặng giữa các hoạt động liền kề bị ảnh hưởng được lấy lại qua INT-03; INT-03 lỗi ⇒ chặng `unknown`, vẫn lưu (`itinerary-api.md` §2.8).
  - AC-BE-39.6 — Given lưu xong Then `costEstimate` và `overBudgetVnd` tính lại — chỉ là tính hiển thị, không đổi hoạt động nào (AC-F28.8, BRULE-ATP-01).
- **Business rules áp dụng:** BRULE-ATP-01, 39 · R-01.
- **Phụ thuộc:** FR-BE-38, FR-BE-29, FR-BE-30, FR-BE-40.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-28, 29, 19 · FR-ATP-30 · `itinerary-api.md` §2.8.

### FR-BE-40 — Tìm địa điểm của một điểm đến

- **Mô tả:** Trả danh sách `Place` của một điểm đến, lọc theo loại và một phần tên, để người dùng thêm hoạt động. `Place` mang đủ trạng thái dữ liệu thiếu, nguồn và thời điểm cập nhật, đường dẫn nhà cung cấp.
- **Actor:** ND.
- **Module · Endpoint:** `place` · `GET /place/destinations/{destinationId}/places` (`place-api.md` §2.1).
- **Input/Output:** `type`, `q`, `limit`, `offset` → `Place[]` + `pagination`.
- **AC:**
  - AC-BE-40.1 — Given điểm đến hợp lệ When tìm `type = attraction`, `q = "chùa"` Then trả các điểm tham quan có tên khớp một phần, mỗi bản ghi đủ field `place-api.md` §3.1 (AC-F28.7).
  - AC-BE-40.2 — Given bản ghi có số liệu từ nguồn ngoài Then có `source` và `updatedAt` khi nguồn cung cấp (AC-F34.3, NFR-ATP-05).
  - AC-BE-40.3 — Given dữ liệu thiếu (giờ mở cửa, thời lượng, giá, toạ độ) Then `null` + `status = unknown`, không bao giờ 0 (`place-api.md` §3.1).
  - AC-BE-40.4 — Given `destinationId` ngoài 6 điểm đến ⇒ `404 PLACE_DESTINATION_NOT_FOUND`; `q` 1 ký tự hoặc `limit = 0` ⇒ `422 PLACE_QUERY_INVALID`.
  - AC-BE-40.5 — Given địa điểm không có đường dẫn nhà cung cấp Then `providerUrl = null`; có thì là đường dẫn tĩnh, không tham số theo dõi (AC-F25.2, F25.3).
  - AC-BE-40.6 — `q` ⏳ không phân biệt hoa thường và dấu; thứ tự: số lượt đánh giá giảm dần, rồi điểm đánh giá giảm dần, rồi `id`; thiếu số lượt xếp cuối (TASK-186, CQ-PL-01).
- **Business rules áp dụng:** R-BE-01 · BRULE-ATP-14.
- **Phụ thuộc:** FR-BE-44.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-28, 34, 25 · `place-api.md` §2.1, §3.

### FR-BE-58 — Chi tiết địa điểm và nơi gần đó

- **Mô tả:** Trả một địa điểm theo `id` kèm bài giới thiệu, và danh sách nơi trong 15 km.
- **Actor:** ND.
- **Module · Endpoint:** `place` · `GET /place/places/{placeId}` (`place-api.md` §2.2), `GET /place/places/{placeId}/nearby` (§2.3).
- **Input/Output:** `placeId` → `PlaceDetail`; `placeId`, `type`, `limit`, `offset` → `NearbyPlace[]` + `pagination`.
- **AC:**
  - AC-BE-58.1 — Given địa điểm đang dùng Then trả đủ `Place` và `introduction`; chưa có địa chỉ, loại nơi hay bài giới thiệu thì field đó là `null` (AC-F21.5).
  - AC-BE-58.2 — Given không có nơi này, `placeId` sai dạng, hoặc nơi đã ngừng dùng ⇒ `404 PLACE_NOT_FOUND`.
  - AC-BE-58.3 — Given nơi có toạ độ When gọi `nearby` Then chỉ có nơi đang dùng trong 15 km, gần trước, không gồm chính nó và nơi thiếu toạ độ (AC-F21.6).
  - AC-BE-58.4 — Given nơi đang mở không có toạ độ When gọi `nearby` Then `200` với danh sách rỗng.
  - AC-BE-58.5 — Given `limit = 31` hoặc `type` lạ ⇒ `422 PLACE_QUERY_INVALID`.
  - AC-BE-58.6 — Module `place` không gọi `community`; điểm đánh giá của người dùng lấy ở FR-BE-57.
  - AC-BE-58.7 — Given quán ăn có loại quán Then mọi `Place` trả `diningCategory`; Given địa điểm có số điện thoại Then `PlaceDetail` trả `phone`; chưa có thì field đó là `null` (CR-014).
  - AC-BE-58.8 — Given địa điểm có ảnh Then mọi `Place` trả `coverPhoto`, `PlaceDetail` trả `photos` (tối đa 5; `coverPhoto` là bản thu nhỏ 320×320 của ảnh đầu), kèm tác giả và giấy phép; chưa có ảnh thì `null` và danh sách rỗng. Phương án, lịch trình đã lưu không giữ URL ảnh (CR-014).
- **Business rules áp dụng:** BRULE-ATP-50 · R-BE-01.
- **Phụ thuộc:** FR-BE-44.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-21 · BRULE-ATP-50 · CR-013.

### FR-BE-59 — Thêm một nơi vào lịch, bỏ dòng "Chưa xếp giờ" ⟨Δ 29/12 CR-019⟩

- **Mô tả:** Thêm một nơi có sẵn, nơi tự gõ tên hoặc nơi ghim trên bản đồ. Đủ giờ và thời lượng thì thành hoạt động có giờ, thiếu thì vào "Chưa xếp giờ". Bỏ được từng dòng "Chưa xếp giờ".
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` + `routing`, `costing` · `POST /itinerary/trips/{tripId}/itinerary/activities` (`itinerary-api.md` §2.11), `DELETE …/itinerary/unscheduled-suggestions/{suggestionId}` (§2.12).
- **Input/Output:** nơi, ngày, giờ và thời lượng nếu có → `201 ItineraryResult`; `suggestionId`, `version` → `200 Itinerary`.
- **AC:**
  - AC-BE-59.1 — Given nơi có sẵn, `startTime` và thời lượng biết được When thêm Then `201`, hoạt động mới có `isManuallyEdited = true`, `version` tăng 1 (AC-F28.7).
  - AC-BE-59.2 — Given `startTime = null`, hoặc có giờ mà không biết thời lượng When thêm Then nơi vào "Chưa xếp giờ" với `reason = user_added`, `date` đã gửi; thêm lại nơi có sẵn đó thì không có dòng thứ hai (AC-F19.4).
  - AC-BE-59.3 — Given `source = manual` hoặc `pinned` hợp lệ When thêm Then `Place` theo `place-api.md` §3.8, tên trả đúng như đã nhận (AC-F28.10).
  - AC-BE-59.4 — Given đổi ngày nơi tự thêm sang ngày của điểm đến khác When đọc lịch Then `destinationId` theo ngày mới, `id` không đổi (AC-F28.11).
  - AC-BE-59.5 — Given giờ kết thúc quá 23:59 ⇒ `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT`; tên hoặc toạ độ sai, nơi tự gõ gửi kèm toạ độ ⇒ `ITINERARY_CUSTOM_PLACE_INVALID`; thời lượng ngoài 5–1.440 ⇒ `ITINERARY_DURATION_OUT_OF_RANGE`; không lưu phần nào.
  - AC-BE-59.6 — Given gửi lại cùng `Idempotency-Key` Then trả kết quả cũ, không thêm lần hai; `itineraryVersion` cũ ⇒ `409 ITINERARY_VERSION_CONFLICT`.
  - AC-BE-59.7 — Given `suggestionId` đang có When `DELETE` Then dòng đó biến mất, `version` tăng 1; không có ⇒ `404 ITINERARY_SUGGESTION_NOT_FOUND` (AC-F19.4).
- **Business rules áp dụng:** BRULE-ATP-01, 35, 39 · R-01, R-03 · R-BE-01, 02.
- **Phụ thuộc:** FR-BE-38, 39, 29, 30.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-28, 19 · CR-019.

### FR-BE-60 — Riêng tư và xoá nơi tự thêm ⟨Δ 29/12 CR-019⟩

- **Mô tả:** Tên, địa chỉ, toạ độ nơi tự thêm có thể là nhà riêng nên chỉ chủ chuyến thấy. Phải xong trước khi người dùng thêm được nơi tự gõ, nơi ghim.
- **Actor:** HT.
- **Module · Endpoint:** `itinerary`, `planner`, `assistant`, `community`, `routing`, `trip` · không có endpoint riêng.
- **AC:**
  - AC-BE-60.1 — Given lịch có nơi tự thêm When tạo lại lịch hoặc hỏi La Cà Then dữ liệu Backend ghép vào lời gọi AI không có tên, địa chỉ, toạ độ nơi đó; chỉ có khoảng giờ đã bận và nhãn "Nơi tự thêm" (AC-F28.12).
  - AC-BE-60.2 — Given nơi ghim When tính chặng Then nguồn tuyến chỉ nhận toạ độ; tuyến đó không ghi vào `route_cache` (AC-F28.12).
  - AC-BE-60.3 — Given mọi thao tác với nơi tự thêm Then nhật ký không có tên, địa chỉ, toạ độ.
  - AC-BE-60.4 — Given xoá hoạt động là nơi tự thêm When App gửi lại danh sách cũ Then nơi đó trở lại đúng tên, vị trí; Given xoá chuyến hoặc tài khoản Then không còn bản ghi nào của nơi đó (AC-F28.13).
- **Phụ thuộc:** FR-BE-59, 19, 08, 52, 55 · FR-AI-02.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-28 · CR-019 §5.5.

### FR-BE-41 — Đánh dấu hoạt động cố định

- **Mô tả:** Bật/tắt cờ cố định trên một hoạt động, có `version`; không tính là sửa tay. Cờ cố định chỉ ràng buộc AI khi tạo lại.
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` · `PATCH /itinerary/trips/{tripId}/itinerary/activities/{activityId}` (`itinerary-api.md` §2.9).
- **Input/Output:** `{ version, isPinned }` → `200 Itinerary` (`version` + 1).
- **AC:**
  - AC-BE-41.1 — Given hoạt động chưa cố định When `PATCH isPinned = true` với `version` đúng Then `200`, `isPinned = true`, `version` tăng 1, `isManuallyEdited` không đổi (AC-F29.1; `itinerary-api.md` §2.9).
  - AC-BE-41.2 — Given hoạt động cố định When `PATCH isPinned = false` Then `isPinned = false` (AC-F29.2).
  - AC-BE-41.3 — Given `version` cũ ⇒ `409 ITINERARY_VERSION_CONFLICT`; thiếu `version`, hoặc không có field nào để đổi (trước v0.21: thiếu `isPinned`) ⇒ `422 COMMON_VALIDATION_FAILED`.
  - AC-BE-41.4 — Given `activityId` không thuộc lịch trình ⇒ `404 ITINERARY_ACTIVITY_NOT_FOUND`; chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND`.
- **Business rules áp dụng:** BRULE-ATP-12.
- **Phụ thuộc:** FR-BE-37.
- **Priority:** Could · Hoàn thiện.
- **Nguồn:** F-GD1-29 · FR-ATP-35 · `itinerary-api.md` §2.9.

### FR-BE-66 — Ghi chú, ngân sách riêng, nơi dự phòng của hoạt động ⟨Δ 30/12 CR-022⟩

- **Mô tả:** Người dùng gắn vào một hoạt động một ghi chú, một số tiền dự kiến cho cả nhóm, và một nơi dự phòng; đổi sang nơi dự phòng khi cần.
- **Actor:** ND.
- **Module · Endpoint:** `itinerary` + `costing`, `assistant` · `itinerary-api.md` v0.21 §2.6, §2.8, §2.9, §2.13.
- **AC:**
  - AC-BE-66.1 — Given hoạt động chưa có gì When `PATCH` `note`, `budgetVnd` Then `200`, `GET` lại thấy đúng; `version` tăng 1, `isManuallyEdited` không đổi; gửi `null` thì xoá (AC-LT-28.2).
  - AC-BE-66.2 — Given body cũ `{ version, isPinned }` Then chạy như trước v0.21; Given field sai Then không lưu field nào.
  - AC-BE-66.3 — Given xoá một hoạt động có ghi chú, ngân sách, dự phòng When App hoàn tác bằng `PUT` với `id = null` kèm ba giá trị Then nơi trở lại đủ ba giá trị; Given `PUT` có hoạt động cũ kèm hoặc không kèm ba field Then giá trị đang lưu không đổi.
  - AC-BE-66.4 — Given nơi có ghi chú cũng nằm trong phương án mới When chọn Then hoạt động mới giữ đủ ba giá trị; hoạt động đã cố định trước khi tạo lượt không mất; nơi không còn trong phương án thì mất (CQ-IT-12).
  - AC-BE-66.5 — Given hoạt động có dự phòng When đổi sang Then hai nơi đổi chỗ, giờ giữ nguyên, chặng của ngày tính lại; chưa có dự phòng ⇒ `422 ITINERARY_NO_BACKUP` (AC-LT-28.1).
  - AC-BE-66.6 — Given 3 người, đặt 450.000 cho một hoạt động When đọc chi phí Then cộng đúng 450.000, không nhân 3; số xem trước của La Cà dùng cùng phép tính (AC-LT-28.2, CQ-IT-11).
  - AC-BE-66.7 — Given ghi chú, ngân sách, dự phòng When tạo lại lịch, hỏi La Cà, chia sẻ, chép chuyến Then không có ba giá trị này ở dữ liệu gửi đi; nhật ký không có nội dung ghi chú.
- **Ngoài phạm vi:** `version` riêng từng hoạt động, `undoToken`, đổi thứ tự độc lập với giờ (CQ-IT-03: Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026), nhiều nơi dự phòng.
- **Phụ thuộc:** FR-BE-36, 37, 38, 41, 30.
- **Priority:** Could · Hoàn thiện.
- **Nguồn:** FR-LT-28 (bộ RD) · CR-022 · travel-backend issue 114.

### 3.F Bản đồ và thứ tự điểm đến — module `routing` (F-GD1-31, 32, 33)

### FR-BE-42 — Dữ liệu bản đồ và đường vẽ tuyến của lịch trình `[AT-RISK — INT-03]`

- **Mô tả:** Đọc dữ liệu đã có (không gọi INT-03 thêm): điểm theo thứ tự lịch trình, danh sách không định vị được, đoạn tuyến có đường vẽ hoặc `unavailable`.
- **Actor:** ND.
- **Module · Endpoint:** `routing` (đọc qua service `itinerary`) · `GET /routing/trips/{tripId}/itinerary/map` (`route-api.md` §2.1).
- **Input/Output:** `tripId`, `date?` → `ItineraryMap { itineraryVersion, polylineEncoding, days[{ points, unlocatable, segments }] }`.
- **AC:**
  - AC-BE-42.1 — Given ngày có 4 hoạt động có toạ độ và 1 thiếu toạ độ When `GET map` Then `points` có 4 phần tử theo thứ tự lịch trình, `unlocatable` có 1, `order` đánh chung (AC-F31.1, AC-ATP-40).
  - AC-BE-42.2 — Given mọi hoạt động có toạ độ Then đều nằm trong `points` theo đúng thứ tự (AC-F31.2, BR-ATP-40).
  - AC-BE-42.3 — Given chặng có tuyến Then `segments[].status = available` kèm `encodedPolyline` (AC-F32.1).
  - AC-BE-42.4 — Given chặng không lấy được tuyến Then `status = unavailable`, `encodedPolyline = null`, không có tuyến thay thế; các đoạn khác vẫn trả (AC-F32.2, F32.3; FR-ATP-41).
  - AC-BE-42.5 — Given gọi `GET map` Then không có lời gọi INT-03 nào phát sinh; `itineraryVersion` = `Itinerary.version` hiện tại (`route-api.md` §1, §2.1).
  - AC-BE-42.6 — Given `date` không có trong lịch trình ⇒ `422 ROUTING_DATE_NOT_IN_ITINERARY`; chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND`. Đường vẽ `polyline5`, lưu ở chặng cùng phút, mét, không đọc `route_cache` (Bình chốt 09/12/2026, TASK-032); hiện lựa chọn lưu trú/ăn uống chưa xếp lịch `[chờ xác nhận — CQ-RT-01]`.
- **Business rules áp dụng:** R-BE-01.
- **Phụ thuộc:** FR-BE-29, FR-BE-37 · ⏳ ADR-E05.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-31, 32 · FR-ATP-40, 41 · `route-api.md` §2.1, §3.1.

### FR-BE-43 — Đề xuất thứ tự điểm đến `[AT-RISK — INT-01, INT-03]`

- **Mô tả:** Với 2–5 điểm đến và phương tiện liên tỉnh người dùng chọn, đề xuất thứ tự có tổng thời gian di chuyển bằng phương tiện đó không dài hơn thứ tự người dùng nhập. Tất định, không gọi AI. Đề xuất không tự đổi chuyến đi.
- **Actor:** ND.
- **Module · Endpoint:** `routing` · `GET /routing/destination-order` (`route-api.md` §2.2).
- **Input/Output:** `destinationIds` (2–5, theo thứ tự nhập), `intercityTransport` (`plane` · `train` · `coach` · `private_car`) → `DestinationOrderSuggestion`.
- **AC:**
  - AC-BE-43.1 — Given Hà Nội, TP.HCM, Đà Nẵng có đủ dữ liệu thời gian liên tỉnh cho phương tiện đã chọn When đề xuất Then `suggestedTotalTravelMinutes ≤ inputTotalTravelMinutes` (AC-F33.1, FR-ATP-45).
  - AC-BE-43.2 — Given thứ tự nhập đã tối ưu, hoặc thứ tự khác chỉ bằng tổng Then `suggestedOrder` = `inputOrder`; nhiều thứ tự khác cùng tổng nhỏ nhất ⇒ lấy thứ tự gặp trước khi liệt kê hoán vị theo thứ tự nhập (`route-api.md` §2.2, ADR-E05 S18).
  - AC-BE-43.3 — Given 1 điểm đến Then `422 ROUTING_ORDER_NOT_APPLICABLE` (AC-F33.3).
  - AC-BE-43.4 — Given thứ tự nhập thiếu thời gian của một cặp với phương tiện đã chọn Then `status = insufficient_data`, `suggestedOrder = null`, hai tổng `null`; không dùng thời gian phương tiện khác (AC-F33.4, OQ-12 đóng 09/12/2026). Hoán vị có cặp thiếu bị bỏ qua.
  - AC-BE-43.5 — Given gọi đề xuất Then chuyến đi không đổi (BRULE-ATP-01).
  - AC-BE-43.6 — Given id lạ, trùng hoặc >5, hoặc thiếu, sai `intercityTransport` Then `422 ROUTING_QUERY_INVALID`.
  - AC-BE-43.7 — Given gọi đề xuất Then không có lời gọi AI hay dịch vụ tuyến đường nào (giờ ô tô đã có trong bảng từ lúc nạp — ADR-E05 S15).
  - AC-BE-43.8 — Given đủ dữ liệu When đề xuất Then trả số phút từng chặng liền nhau của cả hai thứ tự, cộng lại bằng đúng tổng tương ứng (`route-api.md` v0.3 §3.2).
  - AC-BE-43.9 — Given thứ tự nhập thiếu thời gian của một cặp Then chặng đó `travelMinutes = null`, các chặng khác của thứ tự nhập vẫn có số phút; không có chặng của thứ tự đề xuất.
- **Business rules áp dụng:** BRULE-ATP-01 · R-BE-08.
- **Phụ thuộc:** FR-BE-44 (bảng chặng liên tỉnh `intercity_leg`) · ADR-E05 sửa 09/12/2026 lần 2 S15–S18.
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** F-GD1-33 · FR-ATP-45 · `route-api.md` §2.2.

### 3.G Dữ liệu, chất lượng, vận hành dữ liệu (F-GD1-34, 38, 08, 09)

### FR-BE-44 — Kho dữ liệu 6 điểm đến và lệnh nạp `[AT-RISK — INT-02]`

- **Mô tả:** Dữ liệu địa điểm chuẩn bị trước, lưu trên máy chủ, mỗi số liệu kèm nguồn và thời điểm cập nhật. Lệnh `validate` báo lỗi và độ phủ; lệnh `load` thay toàn bộ một điểm đến trong một giao dịch.
- **Actor:** VH (chạy lệnh) · HT (dùng dữ liệu).
- **Module · Endpoint:** `place` · **không có endpoint** (lệnh vận hành — `place-api.md` §1); tệp ⏳ `afp-backend/data/places/<điểm-đến>.json` (ADR-E04).
- **Input/Output:** tệp dữ liệu một điểm đến → dữ liệu trên máy chủ + báo cáo độ phủ.
- **AC:**
  - AC-BE-44.1 — Given mỗi điểm đến trong 6 điểm đến When tạo lịch trình cho một chuyến hợp lệ Then tạo được ≥1 phương án hợp lệ (AC-F34.1, TR-ATP-02) — EVAL-07.
  - AC-BE-44.2 — Given mỗi số liệu từ nguồn ngoài Then lưu kèm nguồn và thời điểm cập nhật khi nguồn có; thời lượng do đội dự án nhập ghi nguồn `nhập tay`, mức đặt sẵn theo loại (CR-012 §5.1) ghi nguồn `ước tính theo loại địa điểm` (AC-F34.3, F34.5).
  - AC-BE-44.3 — Given chạy `validate` Then báo cáo % giờ mở cửa, % thời lượng điểm tham quan, % giá, % đánh giá, % nhãn theo điểm đến; trước khi nộp xin production mỗi điểm đến ≥80% điểm tham quan có thời lượng, không tính nơi dùng mức theo loại; báo cáo ghi riêng số nơi này (AC-F34.5; CR-012; ADR-E04 ⏳ bước 5).
  - AC-BE-44.4 — Given điểm tham quan hoặc nơi ăn uống không có nhãn sở thích Then `validate` báo, và địa điểm đó có mức phù hợp = 0 (AC-F34.6).
  - AC-BE-44.5 — Given tệp hợp lệ When chạy `load` Then dữ liệu điểm đến đó được thay trong một giao dịch, giữ nguồn và thời điểm; tệp lỗi định dạng ⇒ không nạp phần nào (AC-F34.7).
  - AC-BE-44.6 — Given nạp lại một điểm đến Then địa điểm đã có giữ nguyên `id` (khoá ổn định theo mã nguồn của địa điểm), để lịch trình đã lưu không mất tham chiếu. `[derived]` — địa điểm bị bỏ khỏi dữ liệu khi lịch trình đã lưu hoặc phương án chờ chọn còn tham chiếu: giữ dòng và `id`, ẩn khỏi tìm kiếm và tập ứng viên mới (OQ-BE-12, Bình chốt 08/12/2026; TASK-029)
  - AC-BE-44.7 — Given dữ liệu mẫu 1 điểm đến (⏳ Hà Nội — OQ-03) Then có trên staging trước khi mở closed testing; đủ 6 điểm đến trước khi nộp xin production (AC-F34.4).
  - AC-BE-44.8 — Given tệp có `address` quá 255 ký tự, `introduction.text` quá 1000 ký tự hoặc thiếu `sourceUrl`, `category` ngoài danh sách `place-api.md` §3.1 hoặc gán cho nơi không phải `attraction` Then `validate` báo lỗi và không nạp (AC-F34.8; CR-013).
  - AC-BE-44.9 — Given tệp có `diningCategory` ngoài danh sách `place-api.md` §3.1 hoặc gán cho nơi không phải `dining`, hoặc `phone` sai dạng ở §3.5 Then `validate` báo lỗi và không nạp (CR-014).
  - AC-BE-44.10 — Given tệp ảnh thiếu tác giả, giấy phép hoặc trang nguồn, hoặc giấy phép không cho dùng lại Then báo lỗi và không nạp; Given tệp hợp lệ Then ảnh vào kho trước, CSDL chỉ ghi khi mọi ảnh của tệp đã có ở kho (CR-014).
- **Business rules áp dụng:** BRULE-ATP-08, 14, 19 · R-05 · R-BE-01.
- **Phụ thuộc:** INT-02 · ⏳ ADR-E04 · điều khoản lưu đánh giá `[chờ xác nhận — OQ-BE-05]` · địa điểm thiếu toạ độ vẫn được lưu (§11.4 M-03).
- **Priority:** Must · Luồng AI (1 điểm đến) · Hoàn thiện (đủ 6).
- **Nguồn:** F-GD1-34 · SOW-51 · TR-ATP-02 · NFR-ATP-05 · ADR-E04.

### FR-BE-45 — Bộ đánh giá chất lượng 20 chuyến (EVAL-01)

- **Mô tả:** Bộ 20 chuyến mẫu đóng băng trong `afp-backend/evals/`, chạy bằng một lệnh; phần tất định chấm tự động, phần "phù hợp" do 3 người chấm (chủ dự án + 2 người chấm), lấy đa số.
- **Actor:** CDA, NC · HT.
- **Module · Endpoint:** `evals/` (không phải module runtime) · gọi pipeline qua job như App (FR-BE-21 → 33) · không có endpoint mới.
- **Input/Output:** 20 chuyến mẫu → phương án → phiếu chấm → báo cáo (tỷ lệ phù hợp, tỷ lệ chuyến có phương án, tỷ lệ phương án đúng BRULE-ATP-17, 51).
- **AC:**
  - AC-BE-45.1 — Given bộ 20 chuyến Then rải đủ 6 điểm đến và nhiều mức ngân sách, tối đa 4 chuyến không sở thích, ngày đi tính tương đối so với ngày chạy (AC-F38.1, F38.5, F38.6).
  - AC-BE-45.2 — Given mỗi phương án hiển thị Then kết quả "phù hợp" theo đa số 3 người chấm; "phù hợp" = đúng số ngày lịch + không vi phạm giờ mở cửa đã biết + khớp ≥1 sở thích (chuyến không sở thích: dùng địa điểm phổ biến theo BRULE-ATP-29) (AC-F38.2, F38.5).
  - AC-BE-45.3 — Given chấm xong Then tỷ lệ mỗi chuyến = số phương án phù hợp ÷ số phương án hiển thị; trung bình trên 20 chuyến ≥ 2/3 (AC-F38.3, F38.5; NFR-ATP-20).
  - AC-BE-45.4 — Given một lần chạy Then tự động kiểm 100% chuyến có ≥1 phương án (AC-ATP-25) và 100% phương án có `pace`, `rank` đúng AC-BE-32.7, 32.10 (AC-F38.4) ⟨Δ 27/12 CR-015⟩.
  - AC-BE-45.5 — Given bản build nghiệm thu When chạy 3 lần Then cả 3 lần đạt AC-BE-45.4 (AC-F38.6, DECISIONS 23/10/2026 v1.4); lần chạy dùng để chấm AC-BE-45.3 `[chờ xác nhận — OQ-BE-09]`.
  - AC-BE-45.6 — Given mỗi lần chạy Then báo cáo ghi commit SHA, version prompt, mã mô hình đã ghim, điểm từng chuyến (rule 07).
  - AC-BE-45.7 — Given bộ 20 chuyến Then Sang chốt trước khi chạy đánh giá lần đầu; sau khi chốt chỉ đổi bằng ghi vết trong `evals/README.md` (AC-F38.6).
- **Business rules áp dụng:** BRULE-ATP-17, 29, 51.
- **Phụ thuộc:** FR-BE-21 → 33 · FR-BE-44 · người chấm được mời (PRD-GD1 §5 giả định).
- **Priority:** Must · Luồng AI (khung + bộ chốt) · Hoàn thiện (chạy nghiệm thu).
- **Nguồn:** F-GD1-38 · FR-ATP — SOW-62 · NFR-ATP-20 · rule 07 · `evals/README.md`.

### FR-BE-46 — Xoá bản sao lưu và nhật ký trong tối đa 30 ngày

- **Mô tả:** Sau khi tài khoản bị xoá (trong app hoặc qua web), dữ liệu của tài khoản rời khỏi bản sao lưu và nhật ký trong tối đa 30 ngày; khôi phục sự cố từ bản sao lưu phải áp lại danh sách xoá.
- **Actor:** HT · VH (khi khôi phục sự cố).
- **Module · Endpoint:** hạ tầng + `account` (nhật ký xoá) · không có endpoint.
- **Input/Output:** sự kiện xoá tài khoản → nhật ký xoá (không PII) + chu kỳ sao lưu/nhật ký ≤30 ngày.
- **AC:**
  - AC-BE-46.1 — Given tài khoản bị xoá ngày D Then mọi bản sao lưu CSDL còn chứa dữ liệu của nó hết hạn trước D + 30 ngày (BRULE-ATP-42, NFR-GD1-05; ⏳ ADR-E02: 7 bản hằng ngày + khôi phục theo thời điểm 7 ngày).
  - AC-BE-46.2 — Given log ứng dụng và bản ghi chạy AI Then giữ ≤30 ngày (ADR-E09, E03 ⏳); log không chứa email (NFR-BE-08).
  - AC-BE-46.3 — Given nhật ký xoá Then chỉ có dấu băm định danh và thời điểm, giữ ≤30 ngày (`account-api.md` §2.9 bước 4).
  - AC-BE-46.4 — Given khôi phục CSDL từ bản sao lưu When hoàn tất khôi phục Then trước khi mở lại dịch vụ, mọi tài khoản trong nhật ký xoá còn hiệu lực bị xoá lại. `[derived]` — không làm thì dữ liệu đã xoá quay lại, trái BRULE-ATP-42
  - AC-BE-46.5 — Given yêu cầu khôi phục tài khoản đã xoá từ người dùng Then không thực hiện (AC-F08.5, OQ-11).
- **Business rules áp dụng:** BRULE-ATP-42 · R-BE-13.
- **Phụ thuộc:** FR-BE-08, FR-BE-12 · ⏳ ADR-E02, E09 · RPO/RTO `[chờ xác nhận — OQ-16]`.
- **Priority:** Must · Must còn lại.
- **Nguồn:** F-GD1-08, 09 · NFR-GD1-05 · Q-25 (đóng 23/10/2026) · BRULE-ATP-42.

### 3.H Phần AI — rule `07-ai-project.md` (FR-AI)

### FR-AI-01 — Nhà cung cấp AI sau adapter và phương án dự phòng `[AT-RISK — INT-01]`

- **Mô tả:** Mọi lời gọi AI đi qua một interface `PlannerModel` trong `integrations/`, có bản thật và bản mock tất định. Nhà cung cấp chọn bằng spike theo tiêu chí ADR-E03; nhà cung cấp thứ hai (nếu đạt) bật bằng cấu hình.
- **Actor:** HT.
- **Module:** `integrations/ai` · gọi từ `planner`.
- **AC:**
  - AC-AI-01.1 — Given module nghiệp vụ cần AI Then chỉ gọi qua `PlannerModel`; không module nào ngoài `integrations/` import SDK nhà cung cấp (rule 03 luật 1).
  - AC-AI-01.2 — Given `INTEGRATION_AI = mock` Then đầu ra đọc từ `evals/fixtures/` theo schema FR-AI-02, tất định; prod khởi động thất bại nếu `INTEGRATION_AI = mock` (ADR-E07 ⏳).
  - AC-AI-01.3 — Given cấu hình chạy Then mã mô hình được ghim (không dùng bí danh "latest"); bản ghi chạy AI lưu mã đó (rule 07; ADR-E03 L2).
  - AC-AI-01.4 — Tên nhà cung cấp, mô hình, SDK `[chờ xác nhận — ADR-E03 spike, OQ-01]`; nhà cung cấp dự phòng tắt mặc định, chỉ có khi spike có ≥2 ứng viên đạt (ADR-E03 ⏳).
  - AC-AI-01.5 — Given nhà cung cấp lỗi Then không có thuật toán thay thế trả phương án như do AI tạo; job `failed` theo FR-AI-03 (ADR-E03 ⏳; AC-F14.3, F14.4).
- **Phụ thuộc:** INT-01 · ⏳ ADR-E03, E07 · lưu trữ ngoài Việt Nam `[chờ xác nhận — OQ-BE-02, Q-19]`.
- **Priority:** Must · Luồng AI.
- **Nguồn:** rule 07 "PRD bắt buộc có" · SOW §9 lưu ý 3 · ADR-E03 Decision 1.3, mục "Đường lui".

### FR-AI-02 — Schema vào/ra và dữ liệu gửi nhà cung cấp

- **Mô tả:** Đầu vào AI chỉ gồm dữ liệu chuyến đi cần cho lập lịch và danh sách ứng viên; đầu ra là JSON theo schema, chỉ chứa lựa chọn ID theo ngày/buổi — không chứa giờ, giá, chi phí.
- **Actor:** HT.
- **Module:** `integrations/ai` (Jackson + record, kiểm JSON schema — ⏳ ADR-E02) · `prompts/`.
- **AC:**
  - AC-AI-02.1 — Given payload gửi AI Then chỉ gồm các trường cột "Gửi" của `itinerary-api.md` §3.11; không có email, mã tài khoản, mã danh tính IdP, tuổi, phong cách, lý do báo phương án, dữ liệu tài khoản khác (NFR-AI-02; `_conventions.md` §8).
  - AC-AI-02.2 — Given đầu ra AI Then được kiểm bằng schema: mỗi phương án gồm ngày → buổi (sáng/chiều/tối) → danh sách ID theo thứ tự, và danh sách ID dự phòng của ngày (có thể rỗng hoặc thiếu, TASK-042); sai schema ⇒ xử lý theo FR-AI-03 (ADR-E03 ⏳ Decision 1.3–1.4).
  - AC-AI-02.3 — Given schema đầu ra Then không có field giờ, giá, chi phí, xếp hạng, cờ hợp lệ — các giá trị đó do code tính (rule 07).
  - AC-AI-02.4 — Given dữ liệu địa điểm đưa vào prompt Then được đóng khung là dữ liệu, tách khỏi chỉ dẫn (chống chèn lệnh) (ADR-E03 ⏳ Decision 6).
  - AC-AI-02.5 — Given câu lý do AI trả (nếu schema có) Then chỉ lưu ở bản ghi chạy AI, không trả qua contract vì `PlanOption` không có field này (`itinerary-api.md` §3.2). `[derived]`
  - AC-AI-02.6 — Given lần gọi AI tạo phương án Then địa điểm và điểm đến được gửi bằng mã ngắn riêng của lần gọi đó; đầu ra đổi lại thành ID thật trước khi kiểm; mã lạ xử lý theo AC-BE-22.2 (TASK-117).
  - AC-AI-02.7 — Given lần gọi AI tạo phương án Then mỗi ngày kèm số nơi mục tiêu của ba phương án do code tính; AI không trả tên nhịp, code tự đếm và gắn (R-06, TASK-139).
  - AC-AI-02.8 — Given nơi tự thêm trong dữ liệu gửi AI Then áp AC-BE-60.1 (CR-019).
- **Phụ thuộc:** FR-BE-20 · ⏳ ADR-E03 · lựa chọn lưu trú/ăn uống trong schema `[chờ xác nhận — OQ-BE-10]`.
- **Priority:** Must · Luồng AI.
- **Nguồn:** rule 07 · `itinerary-api.md` §3.11 · ADR-E03.

### FR-AI-03 — Hành vi khi AI lỗi, chậm, bịa `[AT-RISK — INT-01]`

- **Mô tả:** Thử lại có giới hạn, rồi báo lỗi rõ cho người dùng; không trả lịch rỗng giả là hợp lệ. ID bịa bị loại. Phương án sai ràng buộc được sửa một lần hoặc thành ứng viên phương án thay thế.
- **Actor:** HT.
- **Module:** `planner` + `integrations/ai`.
- **AC:**
  - AC-AI-03.1 — Given lỗi mạng, 5xx hoặc sai schema Then thử lại ⏳ 1 lần; vẫn lỗi ⇒ job `failed` `PLANNER_AI_UNAVAILABLE`, lịch trình đã lưu giữ nguyên (AC-F14.4) `[chờ xác nhận — OQ-22]`.
  - AC-AI-03.2 — Given một lần gọi quá ⏳ 25 giây Then huỷ lời gọi và tính là lỗi; toàn job quá ⏳ 55 giây ⇒ áp AC-BE-21.5 `[chờ xác nhận — OQ-22]`.
  - AC-AI-03.3 — Given đầu ra có ID ngoài danh sách Then áp AC-BE-22.2 (R-01).
  - AC-AI-03.4 — Given phương án không qua bộ kiểm Then áp AC-BE-22.5; không bao giờ tin cờ hợp lệ AI tự báo (R-06).
  - AC-AI-03.5 — Given nhà cung cấp có bộ lọc an toàn nội dung Then bật ở mức chặn nội dung có hại (ADR-E03 ⏳ Decision 6).
  - AC-AI-03.6 — Given job `failed` vì AI Then response không chứa phương án nào và không có phương án rỗng giả (rule 07).
- **Phụ thuộc:** FR-BE-21, 22, 24 · ⏳ ADR-E03.
- **Priority:** Must · Luồng AI.
- **Nguồn:** rule 07 · AC-F14.4, F14.5 · ADR-E03 Decision 1.6, 4.

### FR-AI-04 — Bản ghi chạy AI và version prompt

- **Mô tả:** Mỗi job lưu bản ghi chạy AI để chấm EVAL-01 và sửa Bug Type C; bản ghi xoá cùng tài khoản và tự xoá sau ≤30 ngày. Prompt có version; đổi prompt = file version mới + chạy lại eval.
- **Actor:** HT.
- **Module:** `planner` · `prompts/` · `evals/`.
- **AC:**
  - AC-AI-04.1 — Given một job gọi AI Then lưu: version prompt, mã mô hình đã ghim, danh sách ID ứng viên, đầu ra thô, ID bị loại + lý do, vi phạm, độ trễ từng bước (ADR-E03 ⏳ Decision 3).
  - AC-AI-04.2 — Given bản ghi Then gắn chuyến đi, bị xoá khi xoá tài khoản hoặc chuyến đi, tự xoá sau ≤30 ngày (ADR-E03 ⏳; NFR-GD1-05).
  - AC-AI-04.3 — Given bản ghi Then không chứa email, họ tên, mã danh tính IdP (rule 07).
  - AC-AI-04.4 — Given prompt đổi Then là file version mới trong `prompts/`, commit `spec(prompt)`, các eval trong front-matter chạy lại (rule 07; `prompts/README.md`).
  - AC-AI-04.5 — Given log ứng dụng Then không chứa prompt hay đầu ra AI (ADR-E09 ⏳; rule 04).
  - AC-AI-04.6 — Given đổi prompt hoặc mô hình tạo phương án Then chạy EVAL-06 (Gemini thật, không gọi Vietmap) với bản cũ và bản mới, ghi kết quả so sánh trong PR (TASK-116).
- **Phụ thuộc:** FR-BE-22 · ⏳ ADR-E03, E09.
- **Priority:** Must · Luồng AI.
- **Nguồn:** rule 07 · ADR-E03 Decision 3 · ADR-E09.

### 3.I Cộng đồng — module `community` (CR-007, FL-25)

Contract: `community-api.md` v0.1.1. Quy tắc xem chung (§2): chặn hai chiều, không lộ tồn tại, hồ sơ riêng tư, quyền trên chuyến được chia sẻ, không trả trường riêng tư. Không gọi AI. Chi tiết thi công: chain CH-046-community (TASK-046 → 065).

### FR-BE-47 — Trang cá nhân và tên người dùng

- **Mô tả:** Người dùng đặt tên hiển thị, tên người dùng duy nhất, giới thiệu, mức xem hồ sơ; xem hồ sơ người khác theo id hoặc tên người dùng.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.1 (5 endpoint)
- **AC:**
  - AC-BE-47.1 — Given hồ sơ mới Then `profileVisibility = private` (AC-KP-68.4).
  - AC-BE-47.2 — Given tên người dùng đã thuộc người khác, khác hoa thường When lưu Then `409 COMMUNITY_USERNAME_TAKEN`.
  - AC-BE-47.3 — Given hồ sơ `private` When người khác xem Then giới thiệu và số đếm là `null`.
  - AC-BE-47.4 — Given "binh" When tìm người Then có người tên hiển thị "Bình" và người có tên người dùng bắt đầu bằng "binh", đúng thứ tự ở contract §2.1.
  - AC-BE-47.5 — Given hồ sơ `private` When tìm theo tên hiển thị hoặc một phần tên người dùng Then không ra; đúng cả tên người dùng thì ra. Hai người chặn nhau thì không thấy nhau.
  - AC-BE-47.6 — Given quá 60 lượt trong 60 giây Then `429 COMMON_RATE_LIMITED`. Chữ tìm không có trong log.
- **Phụ thuộc:** FR-BE-03 (tài khoản)
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-68, FR-KP-70 · R-12.4 · CR-007.

### FR-BE-48 — Theo dõi một chiều

- **Mô tả:** Theo dõi, bỏ theo dõi không cần người kia đồng ý; danh sách người theo dõi, đang theo dõi.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.2 (4 endpoint)
- **AC:**
  - AC-BE-48.1 — Given theo dõi hai lần Then chỉ đếm một lượt.
  - AC-BE-48.2 — Given hồ sơ `private` When người khác xem danh sách theo dõi Then `403 COMMUNITY_PROFILE_PRIVATE`.
- **Phụ thuộc:** FR-BE-47
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-69 · AC-KP-69.1 · CR-007.

### FR-BE-49 — Chặn và ẩn người đăng

- **Mô tả:** Chặn, bỏ chặn, danh sách đã chặn; ẩn mọi bài của một người khỏi bảng tin của mình.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.3 (5 endpoint phần người)
- **AC:**
  - AC-BE-49.1 — Given A chặn B Then bỏ theo dõi hai chiều (AC-KP-69.2) và hai người không thấy hồ sơ, chuyến, bình luận, đánh giá của nhau (R-12.1).
  - AC-BE-49.2 — Given A chặn B và B theo dõi A cùng lúc Then sau khi cả hai xong không còn dòng theo dõi giữa A và B (NFR-BE-18).
- **Phụ thuộc:** FR-BE-48
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-71 · R-12.1 · CR-007.

### FR-BE-50 — Báo cáo

- **Mô tả:** Báo cáo người, chuyến được chia sẻ, bình luận vào hàng chờ quản trị; người bị báo không biết ai báo.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.4 (1 endpoint)
- **AC:**
  - AC-BE-50.1 — Given cùng người báo cáo cùng đối tượng lần hai Then trả báo cáo cũ, không tạo bản thứ hai.
  - AC-BE-50.2 — Given bình luận người dùng đã báo cáo Then không còn hiện với người đó (RD-09h).
- **Phụ thuộc:** FR-BE-47; xử lý báo cáo ở contract quản trị riêng
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-71 · R-12.2 · FR-ATP-64 · CR-007.

### FR-BE-51 — Chia sẻ chuyến ba mức

- **Mô tả:** Chủ chuyến chọn Riêng tư · Chỉ link · Công khai, bật tắt hiện ngày và chi phí, đổi link; danh sách chuyến đang chia sẻ.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.5 (4 endpoint), §3.12 (trang chờ `/s/{linkToken}`)
- **AC:**
  - AC-BE-51.1 — Given chuyến chưa chia sẻ Then `level = private`, ngày và chi phí tắt (R-08.1).
  - AC-BE-51.2 — Given về `private` hoặc đổi link Then link cũ hết hiệu lực ngay (R-08.3).
  - AC-BE-51.3 — Given chuyến chưa có lịch trình When chọn `link`, `public` Then `409 COMMUNITY_TRIP_NOT_SHAREABLE` (AC-CD-48.5).
  - AC-BE-51.4 — Given bất kỳ `linkToken` nào When mở `/s/{linkToken}` không đăng nhập Then `200`, cùng một trang có "Mở app", "Tải ứng dụng", không có nội dung chuyến (R-08.4, AC-CD-48.6).
  - AC-BE-51.5 — Given token sai dạng Then trang không chứa chuỗi đó, "Mở app" chỉ mở app.
  - AC-BE-51.6 — Then log ứng dụng không có token.
- **Phụ thuộc:** FR-BE-36 (lịch trình)
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-CD-48 · R-08.1 → R-08.4 · CR-007.

### FR-BE-52 — Xem chuyến được chia sẻ

- **Mô tả:** Người có quyền xem chuyến theo id, theo link, hoặc trên trang người đăng; nội dung đọc từ lịch hiện tại.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.6 (3 endpoint)
- **AC:**
  - AC-BE-52.1 — Given chủ sửa lịch Then người xem thấy lịch mới ở lần đọc kế tiếp (R-08.2, AC-CD-48.4).
  - AC-BE-52.2 — Given người đăng tắt ngày, chi phí Then mọi ngày, chi phí là `null`; không bao giờ trả ghi chú, thành viên, từng khoản chi, `version` (R-08.7, AC-CD-48.3).
  - AC-BE-52.3 — Given chưa có số đã chi Then chi phí là ước tính (AC-CD-48.3); "Nghỉ đêm", "Đã chi" chưa có ở v0.1.
  - AC-BE-52.4 — Given chuyến có nơi tự thêm When xem bản chia sẻ Then không có nơi đó trong lịch, số hoạt động, số nơi theo loại (AC-F28.12).
- **Phụ thuộc:** FR-BE-51, FR-BE-37
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-64, FR-KP-70 · FR-CD-48 · CR-007.

### FR-BE-53 — Bảng tin và ẩn bài

- **Mô tả:** Bảng tin hai tab Dành cho bạn, Bạn bè; ẩn một bài khỏi bảng tin của mình.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.7, §2.3 phần bài (3 endpoint)
- **AC:**
  - AC-BE-53.1 — Given tab Bạn bè Then chỉ chuyến `public` của người mình theo dõi, không có chuyến của mình (AC-KP-61.2).
  - AC-BE-53.2 — Given bài đã ẩn, người đã ẩn, chặn hai chiều Then không hiện (AC-KP-61.3).
- **Phụ thuộc:** FR-BE-52, FR-BE-49
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-61 · FR-KP-71 · CR-007.

### FR-BE-54 — Thích và bình luận

- **Mô tả:** Thích bài, thích bình luận, bình luận một tầng trả lời, xoá bình luận.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.8 (7 endpoint)
- **AC:**
  - AC-BE-54.1 — Given trả lời một câu trả lời Then gắn vào bình luận gốc (AC-KP-63.1).
  - AC-BE-54.2 — Given xoá bình luận gốc Then câu trả lời không hiện (AC-KP-63.2).
- **Phụ thuộc:** FR-BE-52
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-63 · CR-007.

### FR-BE-55 — Chép chuyến

- **Mô tả:** Chép nguyên lịch người xem thấy thành chuyến mới của mình với ngày đi, ngân sách mới.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.9 (1 endpoint)
- **AC:**
  - AC-BE-55.1 — Given đã chép Then trả chuyến đã chép, không tạo bản trùng (R-08.5).
  - AC-BE-55.2 — Given chuyến không còn lịch trình When chép lần đầu Then `409 COMMUNITY_COPY_NO_ITINERARY`.
  - AC-BE-55.3 — Given chép Then chỉ mang ngày, hoạt động đã xếp giờ, nơi; lịch mới `sourceOptionKind = valid`.
  - AC-BE-55.4 — Given chuyến gốc có nơi tự thêm When chép Then bản chép không có nơi đó (AC-F28.12).
- **Phụ thuộc:** FR-BE-52, FR-BE-15 (tạo chuyến)
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-64 · R-08.5, R-08.7 · CR-007.

### FR-BE-56 — Đã lưu

- **Mô tả:** Lưu địa điểm kèm ghi chú, lưu chuyến được chia sẻ, xem danh sách đã lưu.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.10 (5 endpoint)
- **AC:**
  - AC-BE-56.1 — Given chuyến đã lưu mất quyền xem Then không hiện ở danh sách (AC-KP-59.3) và lưu, bỏ lưu trả `404`.
- **Phụ thuộc:** FR-BE-52, FR-BE-40
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-59 · FR-ATP-63 · CR-007.

### FR-BE-57 — Chấm sao địa điểm

- **Mô tả:** Chấm 1–5 sao, viết đánh giá; xem đánh giá, điểm trung bình, chuyến công khai có ghé nơi này.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` · §2.11 (5 endpoint)
- **AC:**
  - AC-BE-57.1 — Given chưa ai chấm Then `averageStars = null`, App ghi "Đánh giá: chưa xác định" (AC-KP-60.1).
  - AC-BE-57.2 — Given xoá đánh giá Then điểm chung tính lại (AC-KP-60.2); điểm cộng đồng không gộp vào `Place.rating`.
- **Phụ thuộc:** FR-BE-40, FR-BE-52
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-60 · FR-ATP-62 · AC-ATP-60 · CR-007.

### FR-BE-63 — Ảnh đại diện

- **Mô tả:** Người dùng đặt, đổi, bỏ ảnh đại diện; mọi nơi hiện người đó trả ảnh hiện tại.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` + `media`, `notification` · `PUT`, `DELETE /community/me/profile/avatar` (`community-api.md` v0.2 §2.1).
- **AC:**
  - AC-BE-63.1 — Given ảnh của mình, `kind = avatar`, `ready` When `PUT` Then `200`, `avatar` mới; chưa có tên người dùng vẫn được; gửi lại đúng ảnh đang dùng thì không đổi gì.
  - AC-BE-63.2 — Given ảnh không có hoặc của người khác, sai loại, bị từ chối, chưa sẵn sàng Then `MEDIA_NOT_FOUND`, `MEDIA_KIND_MISMATCH`, `MEDIA_REJECTED`, `MEDIA_NOT_READY`; ảnh đang dùng giữ nguyên.
  - AC-BE-63.3 — Given vừa đổi hoặc bỏ ảnh A When `PUT` lại A trong 24 giờ Then `200`; quá 24 giờ không ai giữ thì A bị xoá trong vòng 7 ngày.
  - AC-BE-63.4 — Given đang hoặc không có ảnh When `DELETE` Then `200`, `avatar = null`.
  - AC-BE-63.5 — Given người khác xem Then hồ sơ, bình luận, đánh giá, chuyến chia sẻ, danh sách người, thông báo trả ảnh hiện tại, kể cả hồ sơ `private`; một bên đã chặn ⇒ `null` (AC-KP-68.5).
  - AC-BE-63.6 — Số truy vấn đọc ảnh không tăng theo số người trong danh sách; URL ký không lưu, không ghi log.
  - AC-BE-63.7 — Given xoá tài khoản Then bản ghi ảnh mất ngay, byte ảnh ở kho xoá trong vòng 7 ngày (`media-api.md` §3.4).
- **Phụ thuộc:** FR-BE-47, FR-BE-49
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-68, AC-KP-68.5 · FR-NN-87 · issue travel-backend #141.

### FR-BE-65 — Bài check-in

- **Mô tả:** Người dùng đăng bài check-in ở một nơi, có ảnh, lời kể, điểm bốn mặt, chi phí, mức xem; người khác đọc, thích, bình luận, lưu.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `community` + `media`, `place`, `itinerary`, `notification` · `community-api.md` v0.3 §2.12, §2.7, §2.8, §2.10.
- **AC:**
  - AC-BE-65.1 — Given ảnh `checkin` đã `ready` của mình When đăng Then `201`, bài có đủ ảnh theo thứ tự; quá 6 ảnh ⇒ `COMMUNITY_PHOTO_LIMIT_EXCEEDED`; một bước hỏng thì không tạo gì (AC-KP-62.1).
  - AC-BE-65.2 — Given lịch trình hôm nay, vị trí hoặc từ khoá When gọi gợi ý Then trả nơi trong lịch hôm nay, nơi trong 2 km, nơi khớp tên; không có vị trí vẫn tìm được (AC-KP-62.2).
  - AC-BE-65.3 — Given vị trí trong 1 km và ngày ghé là hôm nay Then `isVerified = true`; còn lại `false` và vẫn đăng được (AC-KP-62.3). Vị trí không có trong CSDL, log.
  - AC-BE-65.4 — Given nơi không bán đồ ăn When chấm `food` Then `422` (AC-KP-62.4).
  - AC-BE-65.5 — Given lời kể có định dạng khác đậm, nghiêng, danh sách, xuống dòng Then bỏ định dạng, giữ chữ (AC-KP-62.6).
  - AC-BE-65.6 — Given hai thiết bị cùng sửa Then một bên `200`, bên kia `409`; xoá bài ⇒ mất bình luận, lượt thích, lượt lưu, thôi giữ ảnh (AC-KP-62.7).
  - AC-BE-65.7 — Given mức xem `followers` Then chỉ tác giả và người đang theo dõi tác giả xem được; `private` chỉ tác giả; chặn hai chiều ⇒ `404`; áp cho mọi thao tác trên bài.
  - AC-BE-65.8 — Given bảng tin Then chuyến và bài check-in xếp chung theo thời gian, phân trang không trùng, không sót.
  - AC-BE-65.9 — Given xoá tài khoản Then bài, ảnh, bình luận, lượt thích mất ngay.
  - AC-BE-65.10 — Given nơi có ảnh When gọi gợi ý Then `coverPhoto` giống `Place.coverPhoto`; chưa có ảnh ⇒ `null`.
  - AC-BE-65.11 — Given chuyến đã bắt đầu mà người đăng sửa được When đăng kèm chuyến hoặc gắn sau Then ảnh có trong Kỷ niệm, chi phí thành một khoản chi; gửi lại không tạo trùng; chuyến chưa bắt đầu ⇒ `COMMUNITY_TRIP_NOT_STARTED` (AC-KP-62.5, AC-CD-44.3).
  - AC-BE-65.12 — Given bài đang gắn When gỡ chuyến hoặc xoá bài Then chỉ ảnh và khoản chi của bài đó mất, kể cả khoản đã sửa tay (R-09.7, CQ-E07).
  - AC-BE-65.13 — Given sửa chi phí của bài Then khoản chi đổi theo; khoản đã sửa hoặc xoá tay thì để nguyên (CQ-E07).
  - AC-BE-65.14 — Given thành viên của chuyến Then xem được Kỷ niệm; người ngoài `404`; chỉ tác giả thấy bài gắn chuyến nào.
  - AC-BE-65.15 — Given đang đi chuyến có điểm đến của nơi gần nhất và sửa được chuyến Then gợi ý nơi trả `suggestedTripId`.
  - AC-BE-65.16 — Given có vị trí và không có từ khoá When gọi gợi ý Then trả tên phường, xã và tỉnh, thành phố đang đứng, không có số nhà; dịch vụ lỗi, chậm hoặc hết hạn mức ⇒ `currentArea = null`, ba nhóm nơi vẫn đủ.
  - AC-BE-65.17 — Given nơi chưa có trong dữ liệu When đăng bằng `custom.name` Then `201`, bài hiện đúng tên, `placeId = null`, `isVerified = false`; kèm toạ độ thì có điểm đến gần nhất trong 50 km.
  - AC-BE-65.18 — Given bài ở nơi tự thêm Then bảng tin, trang cá nhân, Đã lưu, tin nhắn, Kỷ niệm, Chi tiêu đều đọc được bài và hiện `custom.name`.
  - AC-BE-65.19 — Vị trí người dùng, toạ độ của `custom` và tên nơi tự gõ không có trong log; toạ độ không có trong CSDL; vị trí gửi Vietmap đã làm tròn 3 chữ số.
  - AC-BE-65.20 — Given có vị trí When gọi gợi ý Then `areaPlaces` có tối đa 10 nơi, gần trước, trong 500 m (chưa gõ) hoặc 2 km (đang gõ), không trùng tên với nơi đã có trong dữ liệu; dịch vụ lỗi ⇒ `[]`, các nhóm khác vẫn đủ. Chữ đang gõ không có trong log.
- **Ngoài phạm vi:** tải ảnh thẳng vào Kỷ niệm, tiêu đề và lời kể của ảnh.
- **Phụ thuộc:** FR-BE-53, 54, 56, 63

### FR-BE-67 — Nhắn riêng

- **Mô tả:** Hai người nhắn riêng: chữ, ảnh, nơi đã lưu, bài đăng; trả lời, thu hồi, thả tim, đã đọc, tìm, gửi cho nhiều người.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `chat` + `community`, `media`, `place` · `chat-api.md` v0.1 §2.
- **AC:**
  - AC-BE-67.1 — Given hai người cùng mở cuộc với nhau Then một cuộc duy nhất.
  - AC-BE-67.2 — Given mốc `latestSyncSeq` lần trước When gọi `since` Then nhận mọi tin mới hoặc đổi, không sót, không trùng khi ghép theo `id` (R-12.5, AC-NN-89.2).
  - AC-BE-67.3 — Given gửi lại cùng `Idempotency-Key` hoặc `clientMessageId` Then không tạo tin thứ hai.
  - AC-BE-67.4 — Given hai bên chặn nhau Then cuộc không có ở danh sách, tìm; mọi thao tác `404`; bỏ chặn thì hiện lại (R-12.1).
  - AC-BE-67.5 — Given bài trong tin mà người đọc không xem được Then chỉ báo không xem được, không kèm thông tin bài.
  - AC-BE-67.6 — Given thu hồi Then nội dung bị xoá khỏi CSDL; given xoá tài khoản Then tin còn cho người kia, không còn tên, ảnh người đã xoá.
  - AC-BE-67.7 — Given nơi chưa lưu When gửi Then `CHAT_SHARE_NOT_ALLOWED` (AC-KP-73.1).
  - AC-BE-67.8 — Given từ khoá không dấu Then tìm ra cuộc và tin có dấu.
  - AC-BE-67.9 — Given gửi cho nhiều người mà một người đã chặn Then người khác vẫn nhận.
- **Ngoài phạm vi:** nhóm chuyến, La Cà trong nhóm, WebSocket, đẩy, báo cáo tin (`chat-api.md` §1.2).
- **Phụ thuộc:** FR-BE-49, 53, 65
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-KP-62 · R-09.1, R-09.6.

### FR-BE-68 — Đi cùng nhau

- **Mô tả:** Một chuyến có nhiều thành viên với vai trò; mời bằng tên người dùng, vào bằng mã hoặc link mời có duyệt, mặc định chỉ xem, thêm người chỉ có tên; thành viên xem và sửa cùng một lịch trình.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `collab`, `trip` + `itinerary`, `planner`, `community`, `notification` · `collab-api.md` v0.1 §2.
- **AC:**
  - AC-BE-68.1 — Given chưa nhận lời, đã từ chối hoặc lời mời hết hạn Then mọi đường của chuyến `404` (BRULE-ATP-83).
  - AC-BE-68.2 — Given nhận lời hoặc được duyệt Then vào chuyến đúng một lần, đúng vai trò (AC-CD-45.2, 45.8).
  - AC-BE-68.3 — Given chuyến đủ 10 người Then không thêm được, kể cả khi vào cùng lúc.
  - AC-BE-68.4 — Given Trưởng nhóm đổi mã Then mã cũ không dùng được (AC-CD-45.3).
  - AC-BE-68.5 — Given có mã mà chưa được duyệt Then chỉ biết tên Trưởng nhóm (AC-CD-45.4).
  - AC-BE-68.6 — Given rời hoặc bị đưa ra Then mất quyền ngay (AC-CD-45.7).
  - AC-BE-68.7 — Given Trưởng nhóm xoá tài khoản Then chuyến có Người sửa được giữ cho người đó; không có thì xoá (AC-TK-08.1).
  - AC-BE-68.8 — Given Người sửa Then sửa được lịch trình, không sửa, xoá, chia sẻ chuyến, không tạo hay chọn phương án (R-07.4, OQ-19).
  - AC-BE-68.9 — Given Người xem (mặc định khi vào chuyến) Then chỉ xem; đường sửa trả `403` cho tới khi Trưởng nhóm cấp quyền sửa.
  - AC-BE-68.10 — Given hai thành viên cùng lưu lịch từ một `version` Then một bên `409`, không ghi đè (BRULE-ATP-80, AC-ATP-80).
  - AC-BE-68.11 — Given danh sách chuyến Then gồm chuyến của mình và chuyến được mời, kèm vai trò, số thành viên.
- **Ngoài phạm vi:** bình chọn, nhật ký thay đổi, chia tiền (CR-027 §4).
- **Phụ thuộc:** FR-BE-49, FR-BE-14
- **Priority:** Could · GĐ3, làm sớm.
- **Nguồn:** FL-27, FR-ATP-80, 81 · FR-CD-45.

### FR-BE-69 — Nhóm chat của chuyến

- **Mô tả:** Mỗi chuyến có một nhóm chat gồm các thành viên có tài khoản.
- **Actor:** NC (thành viên chuyến).
- **Module · Endpoint:** `chat` + `trip`, `realtime`, `notification` · `chat-api.md` v0.3 §1.5, §2.12.
- **AC:**
  - AC-BE-69.1 — Given người thứ hai vào chuyến Then có một nhóm đủ thành viên có tài khoản; đi một mình thì có nhóm khi mở (AC-KP-72.5).
  - AC-BE-69.2 — Given người vào sau Then chỉ thấy tin từ lúc vào.
  - AC-BE-69.3 — Given rời hoặc bị đưa ra khỏi chuyến Then không đọc, không nhận tin nữa.
  - AC-BE-69.4 — Given hai thành viên chặn nhau Then nội dung tin của nhau bị che, không thông báo.
  - AC-BE-69.5 — Given gửi nơi Then chỉ nơi đã lưu hoặc nơi trong lịch của chuyến.
  - AC-BE-69.6 — Given xoá chuyến Then nhóm và tin bị xoá.
- **Ngoài phạm vi:** La Cà trong nhóm, gọi `@`, tin hệ thống, bình chọn.
- **Phụ thuộc:** FR-BE-67, FR-BE-68
- **Priority:** Could · Hoàn thiện.
- **Nguồn:** FR-KP-72 · travel-backend issue 162.

### FR-BE-70 — Tour quanh điểm đến

- **Mô tả:** Người dùng xem danh sách và chi tiết tour của một điểm đến; dữ liệu ban đầu là bộ tour mẫu.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `tour` + `place` · `tour-api.md` v0.1 §2.
- **AC:**
  - AC-BE-70.1 — Given 6 điểm đến Then mỗi nơi có tour, đúng thứ tự đã đặt.
  - AC-BE-70.2 — Given tour thiếu giá hoặc thời lượng Then trả `unknown`, không trả 0 (AC-LT-36.1).
  - AC-BE-70.3 — Given tour đã ẩn Then không có trong danh sách, chi tiết `404` (AC-LT-36.4).
  - AC-BE-70.4 — Given tour mẫu Then `isSample = true`, không có liên kết nhà cung cấp.
- **Ngoài phạm vi:** thêm tour vào lịch, chấm điểm, quản trị nhập tour.
- **Phụ thuộc:** FR-BE-40
- **Priority:** Could · Hoàn thiện.
- **Nguồn:** FR-LT-36 · travel-backend issue 117.

### FR-BE-71 — Chi tiêu của chuyến

- **Mô tả:** Thành viên ghi, sửa, xoá khoản chi thực tế; hệ thống tính tổng theo ngày, theo nhóm và so với ngân sách chi tiêu.
- **Actor:** NC (người dùng đã đăng ký).
- **Module · Endpoint:** `expense` + `trip`, `itinerary` · `expense-api.md` v0.1 §2 · `trip-api.md` v0.7 §2.5.
- **AC:**
  - AC-BE-71.1 — Given mô tả trống Then lưu tên nhóm chi; ngày trống lấy hôm nay (AC-CD-54.1).
  - AC-BE-71.2 — Given khoản chi làm tổng vừa chạm 80% hoặc 100% ngân sách Then vẫn lưu và báo ngưỡng đúng một lần (AC-CD-54.2).
  - AC-BE-71.3 — Given chưa đặt ngân sách chi tiêu Then `budget = null`, không trả 0 (AC-CD-54.3).
  - AC-BE-71.4 — Given hoạt động gắn khoản chi không còn trong lịch Then khoản chi vẫn giữ, `activityId = null` (AC-CD-54.4).
  - AC-BE-71.5 — Given Người xem Then chỉ xem; ghi, sửa, xoá nhận `403`.
  - AC-BE-71.6 — Given hai người sửa cùng một khoản Then người sau nhận `409`, không ghi đè.
- **Ngoài phạm vi:** chia tiền, ai đưa ai, Ví, quét hoá đơn, ảnh hoá đơn.
- **Phụ thuộc:** FR-BE-68
- **Priority:** Should · Hoàn thiện.
- **Nguồn:** FR-CD-54 · travel-backend issue 118.

## 4. Non-Functional Requirements

| NFR | Nhóm | Yêu cầu đo được | Cách đo | Áp cho | Nguồn |
|---|---|---|---|---|---|
| NFR-BE-01 | Performance | Job tạo phương án p95 < 60 giây khi nhà cung cấp AI bình thường | 100 lần trên môi trường demo, loại lần dịch vụ ngoài báo lỗi; metric thời gian job theo bước (ADR-E09 ⏳). Cỡ chuyến đi, cấu hình môi trường, định nghĩa "bình thường" `[chờ xác nhận — OQ-15]` | FR-BE-21, 22, 35 | NFR-ATP-11 |
| NFR-BE-02 | Performance | Thao tác thường p95 < 2 giây, không tính AI và dịch vụ ngoài | 100 lần mỗi thao tác trên môi trường demo; metric p95 theo route. Bộ thao tác `[chờ xác nhận — OQ-15]` | Mọi endpoint trừ job | NFR-ATP-10 |
| NFR-BE-03 | Availability | Máy chủ sẵn sàng ≥99,5%/tháng, không tính bảo trì đã báo; đo từ tháng đầu sau khi công khai (không phải tiêu chí cổng) | Uptime check `GET /healthz` prod mỗi 1 phút từ nhiều vùng, bắt đầu từ ngày mở closed testing (ADR-E09 ⏳) | Backend | NFR-ATP-12 |
| NFR-BE-04 | Security | Không nơi nào có mật khẩu dạng đọc được | Dùng một mật khẩu thử, tìm chuỗi trong bản dump CSDL, log máy chủ, công cụ báo lỗi — 0 kết quả | FR-BE-03, 10 | NFR-ATP-01 |
| NFR-BE-05 | Security (authz) | Người dùng chỉ đọc, sửa, xoá dữ liệu của chính mình; tài nguyên người khác trả 404 | Test tích hợp với 2 tài khoản cho mọi endpoint có `{tripId}`, `{jobId}`, `{optionId}`, `{activityId}` | Mọi FR có dữ liệu người dùng | NFR-GD1-03 · R-03 |
| NFR-BE-06 | Security (truyền) | Mọi kết nối App – Backend và trang web dùng HTTPS | Kiểm cấu hình prod/staging; request HTTP bị từ chối hoặc chuyển HTTPS | Toàn hệ | NFR-GD1-10 |
| NFR-BE-07 | Compliance (minh bạch) | Mọi giá, đánh giá, thời gian di chuyển từ nguồn ngoài có nhãn nguồn hoặc ước tính, có thời điểm cập nhật khi nguồn có | Contract test kiểm `source`, `isEstimate`, `updatedAt` | FR-BE-29, 30, 40, 44 | NFR-ATP-05 |
| NFR-BE-08 | Privacy (log) | Log không chứa mật khẩu, token, email, vị trí, prompt hay đầu ra AI; mọi dòng log có `correlationId` | Test bộ lọc log + soát mẫu log staging trước mỗi lần nộp Google Play | Toàn hệ | rule 04 · `_conventions.md` §8 · ADR-E09 ⏳ |
| NFR-BE-09 | Data retention | Dữ liệu đang dùng xoá ngay khi xoá tài khoản; bản sao lưu, nhật ký, bản ghi chạy AI ≤30 ngày | Test tự động đối chiếu danh sách bảng sau xoá; kiểm cấu hình sao lưu, log | FR-BE-08, 12, 46 | NFR-GD1-05 · BRULE-ATP-42 |
| NFR-BE-10 | Concurrency | Gửi lại không tạo bản trùng (giữ khoá ⏳ 24 giờ); sửa từ hai thiết bị báo `409`, không ghi đè | Test song song cùng `Idempotency-Key`; test `version` cũ | FR-BE-03, 15, 18, 21, 34, 36, 38, 41 | NFR-GD1-06 · `[chờ xác nhận — CQ-AC-06]` |
| NFR-BE-11 | Audit trail | Thao tác nào ghi dấu (xoá tài khoản, đặt lại mật khẩu, yêu cầu xoá qua web), giữ bao lâu `[chờ xác nhận — OQ-16]` | — | cắt ngang | NFR-GD1-04 |
| NFR-BE-12 | Backup / recovery | RPO, RTO `[chờ xác nhận — OQ-16]`; đề xuất ⏳ sao lưu hằng ngày giữ 7 bản + khôi phục theo thời điểm 7 ngày (ADR-E02) | Diễn tập khôi phục staging một lần trước khi nộp production `[derived]` | Backend | NFR-GD1-07 |
| NFR-BE-13 | Giới hạn tải | Giới hạn số lần tạo phương án mỗi người; chống lạm dụng đăng ký, đặt lại mật khẩu, gửi lại xác minh, trang xoá — ngưỡng `[chờ xác nhận — OQ-16]`; bộ đếm dùng chung giữa các instance (ADR-E02 ⏳) | Test vượt ngưỡng trả `429` + `Retry-After` | FR-BE-04, 05, 11, 21 | NFR-GD1-08 |
| NFR-BE-14 | Compliance (dữ liệu cá nhân) | Xử lý tuân Luật 91/2025/QH15 và nghị định hướng dẫn `[chờ xác nhận — Q-19]`; vị trí lưu trữ ngoài Việt Nam `[chờ xác nhận — OQ-BE-02]` | Soát trước khi nộp production | Toàn hệ | NFR-GD1-01 |
| NFR-BE-15 | Compliance (Google Play) | Xoá tài khoản có trong app **và** qua web, xoá kèm dữ liệu liên quan | SP-02, SP-03 | FR-BE-08, 11, 12 | NFR-GD1-02 |
| NFR-BE-16 | i18n | `messageVi` tiếng Việt cho mọi mã lỗi; trang web tiếng Việt | Contract test kiểm `messageVi` khác rỗng | Toàn hệ | NFR-GD1-09 · `_conventions.md` §3 |
| NFR-BE-17 | Security (cộng đồng) | Chặn hai chiều, hồ sơ riêng tư, quyền trên chuyến được chia sẻ áp như nhau cho tra theo id và mọi danh sách; đối tượng không được xem trả `404`; người khác không nhận ghi chú, thành viên, từng khoản chi, email, số điện thoại, `version` | Test tích hợp với ≥3 tài khoản mỗi TASK cộng đồng; SP-04, SP-05 | FR-BE-47 → 57 | R-12.1, R-08.7 · `community-api.md` §2 |
| NFR-BE-18 | Concurrency (cộng đồng) | Chặn và theo dõi cùng cặp tài khoản chạy đồng thời không để lại dòng theo dõi; thao tác lặp không tạo dòng trùng | Test tích hợp chạy hai giao dịch song song | FR-BE-48, 49, 54, 55, 56, 57 | AC-KP-69.2 · NFR-BE-10 |
| NFR-AI-01 | Chất lượng AI | ≥ 2/3 phương án hiển thị phù hợp, trung bình trên 20 chuyến | EVAL-01 (người chấm) | FR-BE-22, 45 | NFR-ATP-20 · AC-F38.3 |
| NFR-AI-02 | Quyền riêng tư AI | Chỉ dữ liệu chuyến đi cần cho lập lịch được gửi AI | Test tự động soát payload gửi adapter mock với danh sách cấm (AC-AI-02.1); soát bản ghi chạy AI | FR-AI-02 | TR-ATP-05 · `itinerary-api.md` §3.11 |
| NFR-AI-03 | Độ trễ AI | Mỗi lần gọi ⏳ ≤25 giây; toàn job ⏳ ≤55 giây; mục tiêu chọn nhà cung cấp: toàn pipeline p95 ≤45 giây (ADR-E03 M4) | Metric độ trễ gọi AI (ADR-E09 ⏳) + spike | FR-AI-03 | NFR-ATP-11 · `[chờ xác nhận — OQ-22]` |
| NFR-AI-04 | Tất định sau AI | 100% phương án `kind = valid` qua bộ kiểm; 100% địa điểm thuộc danh sách đã cấp; 100% phương án đúng nhịp và thứ tự BRULE-ATP-17, 51 | EVAL-02, 03 và eval nhịp đi (AC-BE-32.11) trong CI mỗi PR chạm `planner`, `costing`, `prompts/` | FR-BE-22 → 32 | rule 07 · R-01, R-06 · OBJ-ATP-20 |

Checklist NFR bắt buộc (skill `gen-dev-prd`): security → NFR-BE-04, 05, 06, 08 · audit trail → NFR-BE-11 (OQ-16) · retention → NFR-BE-09 · concurrency → NFR-BE-10 · backup/recovery → NFR-BE-12 (OQ-16) · giới hạn tải → NFR-BE-13 (OQ-16).

## 5. Data entities (mức nghiệp vụ)

Mô hình kỹ thuật (bảng, cột, index) ở `docs/specs/architecture.md` §4. Mọi entity dữ liệu người dùng xoá theo khoá tài khoản (⏳ ADR-E02).

| Entity | Thuộc tính chính | Quan hệ | PII / nhạy cảm | Nguồn |
|---|---|---|---|---|
| Tài khoản ATP | mã, mã danh tính IdP, email, phương thức đăng nhập, trạng thái xác minh, thời điểm tạo | 1-1 Đồng ý · 1-1 Hồ sơ · 1-n Chuyến đi | **email: PII** · mã danh tính IdP: định danh | `account-api.md` §3.1 |
| Đồng ý | phiên bản điều khoản, thời điểm đồng ý | 1-1 Tài khoản | gắn PII | AC-F39.2 |
| Phiên bị thu hồi | dấu băm token hoặc mốc phiên hợp lệ, hạn | n-1 Tài khoản | **nhạy cảm** | `account-api.md` §2.6 |
| Hồ sơ du lịch | tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích | 1-1 Tài khoản | **tuổi: PII** · sở thích: dữ liệu cá nhân | FR-ATP-04 |
| Chuyến đi | điểm đến có thứ tự, ngày đi/về, số ngày lịch, ngân sách, giờ đi/về, số người, sở thích, phương tiện, `version`, cờ lệch + lý do | n-1 Tài khoản · 0-1 Lịch trình · 0-n Job | dữ liệu cá nhân (kế hoạch đi lại) | `trip-api.md` §3.4 |
| Job tạo phương án | loại, trạng thái, giai đoạn, số phương án, lỗi, lý do huỷ, thời điểm | n-1 Chuyến đi · 0-3 Phương án | — | `itinerary-api.md` §3.1 |
| Phương án (chờ chọn) | `rank`, loại, vi phạm, ngày, gợi ý chưa xếp giờ, lưu trú, chi phí | n-1 Job | — | `itinerary-api.md` §3.2 |
| Báo cáo phương án | lý do (tuỳ chọn), bản chụp phương án, thời điểm | n-1 Tài khoản · n-1 Chuyến đi | lý do: dữ liệu cá nhân tự do | `itinerary-api.md` §2.5 |
| Lịch trình | `version`, loại phương án gốc, ngày, gợi ý chưa xếp giờ, lưu trú, thời điểm chọn | 1-1 Chuyến đi | dữ liệu cá nhân | `itinerary-api.md` §3.9 |
| Hoạt động | ngày, giờ bắt đầu/kết thúc, địa điểm, cờ cố định, cờ sửa tay, cảnh báo | n-1 Lịch trình (hoặc Phương án) | — | `itinerary-api.md` §3.4 |
| Nơi tự thêm | tên, loại, địa chỉ, toạ độ, cách thêm, điểm đến gần nhất | n-1 Chuyến đi | **PII: có thể là nhà riêng** | `place-api.md` §3.8 · CR-019 |
| Chặng | phạm vi, phương tiện, thời gian, khoảng cách, chi phí (giá trị hoặc chưa xác định), nguồn, có tuyến, đường vẽ | n-1 Ngày | — | `itinerary-api.md` §3.6 · `route-api.md` §3.1 |
| Chi phí ước tính | **tính khi đọc**, không phải bản ghi riêng `[derived]` (AC-F28.8) | 1-1 Phương án / Lịch trình | — | `itinerary-api.md` §3.8 |
| Điểm đến | mã, tên, múi giờ | 1-n Địa điểm | — | `trip-api.md` §3.1 |
| Địa điểm | loại, tên, toạ độ (có thể thiếu), nhãn sở thích, món, giờ mở cửa theo ca, ngày đóng cửa, thời lượng, giá + đơn vị, đánh giá, số lượt, đường dẫn nhà cung cấp, nguồn + thời điểm theo trường | n-1 Điểm đến | — | `place-api.md` §3 · ADR-E04 ⏳ |
| Chặng liên tỉnh tham chiếu | cặp điểm đến, phương tiện, thời gian, nguồn | n-n Điểm đến | — | ADR-E04, E05 ⏳ |
| Yêu cầu xoá qua web | email, mã băm, hạn mã, số lần sai, trạng thái, thời điểm xác minh, hạn hoàn tất | n-1 Tài khoản (có thể không khớp tài khoản nào) | **email: PII** | `web-account-deletion.md` §3 |
| Nhật ký xoá | dấu băm định danh, thời điểm, bước đã xong | — | không PII | `account-api.md` §2.9 |
| Bản ghi chạy AI | version prompt, mô hình, ID ứng viên, đầu ra thô, ID bị loại, vi phạm, độ trễ | n-1 Job | dữ liệu chuyến đi (không PII trực tiếp) | ADR-E03 ⏳ |
| Khoá idempotency | khoá, phạm vi (tài khoản hoặc email/IP), method, path, băm body, response, hạn | — | phạm vi có thể chứa email ⇒ lưu băm `[derived]` | `account-api.md` §4.1 |

### Lifecycle

**Tài khoản ATP** — giữ nguyên PRD-GD1 §9, thêm tầng hệ:

| Từ → tới | Kích hoạt | Tầng |
|---|---|---|
| — → Chưa xác minh | `POST /account/me`, phương thức email | sourced |
| — → Hoạt động (`not_required`) | `POST /account/me`, phương thức Google | sourced (BRULE-ATP-41) |
| Chưa xác minh → Hoạt động (`verified`) | Trang FR-BE-09 áp liên kết hợp lệ | sourced |
| Chưa xác minh / Hoạt động → Đang xoá | `DELETE /account/me` đã xoá dữ liệu nhưng bước IdP lỗi | `[derived]` — `account-api.md` §2.9 |
| Đang xoá → Đã xoá | Gọi lại `DELETE`, bước IdP xong | `[derived]` |
| Chưa xác minh / Hoạt động → Đã xoá | `DELETE /account/me` hoặc FR-BE-12 | sourced |

Không có đường từ "Đã xoá" về trạng thái khác.

**Chuyến đi** — áp nguyên bảng PRD-GD1 §9 (12 chuyển trạng thái). Ánh xạ field: "Chưa có lịch trình" = `hasItinerary = false`, `planning = null` · "Đang tạo phương án" = `planning.jobStatus ∈ {queued, running}` · "Có phương án chờ chọn" = `planning.jobStatus = succeeded`, `optionsPending = true` · "Có lịch trình" = `hasItinerary = true` · "lệch thông tin" = `itineraryMismatch = true`.

**Job tạo phương án** (`itinerary-api.md` §1.1):

| Từ → tới | Kích hoạt | Tầng |
|---|---|---|
| — → `queued` | `POST plan-jobs` | sourced |
| `queued` → `running` | thread pool nhận job | sourced |
| `running` → `succeeded` | ≥1 phương án | sourced |
| `running` → `failed` | AI lỗi · hết giờ · 0 phương án · thiếu dữ liệu | sourced |
| `queued`/`running` → `cancelled` | sửa ngày/điểm đến/ngân sách/số người · xoá chuyến đi · xoá tài khoản | sourced (lifecycle §9) |
| `succeeded` → (phương án bị bỏ) | chọn phương án · tạo job mới · sửa 4 trường trên · xoá chuyến đi | sourced |

Không có huỷ do người dùng bấm — DX-03 không làm ở GĐ1 (§11.1). `user_request` chỉ còn trong CHECK của V6, không đường nào ghi.

**Yêu cầu xoá qua web** (`web-account-deletion.md` §1): `received` → `verified` (mã đúng) → `completed` (FR-BE-12) · `received` → `expired` (hết hạn mã hoặc sai quá số lần). Không có đường khác.

**Lịch trình** — `version` tăng 1 mỗi lần: chọn thay (FR-BE-36), lưu sửa tay (FR-BE-38), đánh dấu cố định (FR-BE-41). Không có chuyển trạng thái nào do hệ thống tự kích hoạt (BRULE-ATP-01).

## 6. Integration points

| INT | Hệ thống ngoài | Chiều | Dữ liệu trao đổi | Sẵn sàng (24/10) | Adapter · mock (ADR-E07 ⏳) | Fallback (nguồn) | FR | ADR |
|---|---|---|---|---|---|---|---|---|
| INT-01 | Dịch vụ AI | Hai chiều | Đầu vào lập lịch + ứng viên → lựa chọn ID | **chưa rõ** — chờ spike | `PlannerModel` · fixtures `evals/fixtures/` | Báo lỗi, giữ lịch trình đã lưu (SOW §9.1); không có đường lui không-AI | FR-BE-21, 22, 25, 27, 28, 34, 35, 43 · FR-AI-01 → 04 | ⏳ E03 |
| INT-02 | Nguồn dữ liệu địa điểm | Nhận vào (lúc nạp) | Địa điểm, giờ mở cửa, thời lượng, giá, đánh giá, toạ độ | **chưa rõ** — chờ spike điều khoản | `PlaceSource` (dùng ở lệnh nạp) | Chuẩn bị trước, lưu máy chủ; thiếu thì cảnh báo, không đoán (SOW §9.1) | FR-BE-23, 26 → 31, 40, 44 | ⏳ E04 |
| INT-03 | Tuyến đường | Nhận vào | Thời gian, khoảng cách, đường vẽ theo chặng | Vietmap Route v4 cho xe máy, taxi, ô tô; đi bộ Valhalla tự dựng hoặc ước lượng (ADR-E05, sửa 09/12/2026) | `RouteProvider` · mock theo cặp địa điểm | Chặng "chưa xác định", đoạn bản đồ "không có dữ liệu" (SOW §9.1) | FR-BE-29, 39, 42, 43 | ⏳ E05 |
| INT-04 | Gửi email | Gửi ra | Thư xác minh, đặt lại mật khẩu, mã xoá qua web, kết quả xoá | **chưa rõ** — chọn trước khi dựng tích hợp thật | `Mailer` · magic `mail-down@mock.atp`, `mock:mail-down` | Cho gửi lại; đăng nhập Google vẫn dùng được (SOW §9.2) | FR-BE-03, 04, 05, 09, 10, 11, 12 | ⏳ E06 |
| INT-05 | Nhà cung cấp danh tính (IdP, ⏳ Firebase Authentication) + Google Sign-In | Hai chiều | Kiểm ID token; tạo/xoá danh tính; áp mã xác minh, đặt mật khẩu | có (Google Sign-In); IdP ⏳ | `IdentityProvider` · token `mock:user-a`, `mock:user-b`, `mock:google-new`, `mock:expired`… | Đăng nhập email vẫn dùng được khi Google lỗi (SOW §9.2) | FR-BE-01, 03, 06, 08, 09, 10 | ⏳ E06 |
| INT-06 | Google Play | — | Backend chỉ cung cấp URL trang chính sách, trang xoá | có (thủ công) | — | — | FR-BE-11, 13 | ⏳ E08 |

## 7. Business rules & edge cases

**Rule BRD áp ở tầng hệ** (nguyên văn BRD v0.8 §9): BRULE-ATP-01 → 15, 17 → 19, 24 → 29, 32 → 39, 41 → 49 — FR áp dụng ghi trong từng khối FR. **Rule PRD-GD1:** R-01 → R-06.

**Rule tầng PRD hệ**

| Mã | Rule | Áp cho | Tầng · Nguồn |
|---|---|---|---|
| R-BE-01 | Thiếu ≠ 0: dữ liệu không biết là `null` + `status`, không thay bằng 0 hay giá trị đoán | Mọi FR có số liệu địa điểm, chặng, chi phí | sourced — `_conventions.md` §4 · rule 04 · BRULE-ATP-13, 19, 33, 37 |
| R-BE-02 | Idempotency: phạm vi khoá = tài khoản (hoặc email/IP) + method + path; cùng key + cùng body ⇒ trả lại status + body đầu kèm `Idempotent-Replayed: true`, không ghi, không gọi AI; cùng key khác body ⇒ `422 COMMON_IDEMPOTENCY_KEY_MISMATCH`; lần đầu chưa xong ⇒ `409 COMMON_IDEMPOTENCY_IN_PROGRESS`; thiếu key ⇒ `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` | Mọi POST tạo dữ liệu hoặc gọi AI | sourced — `account-api.md` §4.1 · `_conventions.md` §5 |
| R-BE-03 | Tài nguyên không thuộc người gọi trả `404 *_NOT_FOUND`, không trả 403 | Mọi endpoint có id trong path | sourced — `account-api.md` §4.1 |
| R-BE-04 | Mỗi chuyến đi tối đa 1 job `queued`/`running` | FR-BE-21, 35 | sourced — `itinerary-api.md` §1.1 |
| R-BE-05 | Phương án chờ chọn không có hạn tự xoá; bị bỏ khi chọn phương án, tạo job mới, sửa ngày/điểm đến/ngân sách/số người, xoá chuyến đi | FR-BE-18, 19, 21, 33, 36 | sourced — `itinerary-api.md` §1.1 · AC-F16.5 |
| R-BE-06 | Giờ hoạt động là giờ địa phương `Asia/Ho_Chi_Minh`; "hôm nay" tính theo múi giờ này; thời điểm lưu UTC | FR-BE-15, 23, 24 | sourced — BRULE-ATP-04 · `_conventions.md` §4 · `trip-api.md` §2.2 |
| R-BE-07 | Chỉ `integrations/` gọi dịch vụ ngoài | Toàn hệ | sourced — rule 03 luật 1 |
| R-BE-08 | Kiểm ràng buộc, xếp giờ, tính chi phí, xếp hạng, sắp gợi ý là hàm thuần, test bằng dữ liệu cố định | FR-BE-20, 23, 24, 26, 30 → 32, 43 | sourced — rule 03 luật 2 · rule 07 |
| R-BE-09 | Magic value của mock chỉ có tác dụng khi dịch vụ là `mock`; prod khởi động thất bại nếu có dịch vụ `mock` | Toàn hệ | sourced — mục §5 mọi contract · ADR-E07 ⏳ |
| R-BE-10 | AI chỉ chọn ID từ danh sách đã cấp; giờ, chi phí, xếp hạng, hợp lệ do code | FR-BE-22 → 32 · FR-AI | sourced — rule 07 · R-01, R-06 |
| R-BE-11 | Đường dẫn API theo `/api/{surface}/v1/{domain}/{resource}`, gom một chỗ, không hardcode rải rác | Toàn hệ | sourced — `_conventions.md` §2 · rule 03 luật 6 |
| R-BE-12 | Endpoint không đăng nhập (đặt lại mật khẩu, xoá qua web) báo rõ khi email không có tài khoản; bù bằng giới hạn tần suất theo email và địa chỉ IP (NFR-BE-13, OQ-16) | FR-BE-05, 11 | `account-api.md` v0.2 §2.5, `web-account-deletion.md` v0.2 §2.1 · chủ dự án 26/10/2026 (đóng CQ-AC-03, CQ-WD-01) |
| R-BE-13 | Xoá tài khoản xoá ngay dữ liệu đang dùng theo một khoá tài khoản; nhật ký xoá không PII | FR-BE-08, 12, 46 | sourced — BRULE-ATP-42 · `account-api.md` §2.9 |

**Edge case** (đã có hướng xử lý ở AC, liệt kê để agent không bỏ sót):

- Chuyến 1 ngày lịch: khung 08:00–21:00 (cờ `PLANNER_DAY_SPREAD` bật: 07:00–22:00) cắt theo giờ đi/về (PRD-GD1 §11). Giờ về trước giờ đi: `[chờ xác nhận — CQ-TR-06]`.
- Ngày đi là hôm nay, tạo sau 20:00 (cờ `PLANNER_DAY_SPREAD` bật: sau 21:00): ngày 1 chỉ có gợi ý chưa xếp giờ, được miễn điều kiện ≥1 hoạt động có giờ (AC-F14.7, F14.9).
- Giờ đi muộn hoặc giờ về sớm làm khung giờ còn lại của ngày đầu/ngày cuối dưới 2 giờ: ngày đó được miễn điều kiện ≥1 hoạt động có giờ (AC-F14.9, BRULE-ATP-45) ⟨Δ 01/12⟩.
- Kết quả AI về sau khi job đã huỷ (sửa, xoá chuyến đi): bỏ, không ghi (lifecycle §9).
- Hai thiết bị cùng chọn hai phương án khác nhau của một job: thiết bị sau nhận `410` (`itinerary-api.md` §2.6).
- Đổi ngày khi đang có job: huỷ job, bỏ phương án (AC-BE-18.5).
- Xoá tài khoản khi đang có yêu cầu xoá qua web chờ xử lý: FR-BE-12 đóng yêu cầu, vẫn gửi email (AC-BE-12.3).
- Lịch trình tham chiếu địa điểm bị bỏ ở lần nạp dữ liệu mới: giữ bản ghi và `id`, ẩn khỏi tìm kiếm và tập ứng viên lập lịch mới (OQ-BE-12, chốt 08/12/2026, Bình; triển khai ở TASK-029).
- Tạo phương án cho chuyến đi đã qua ngày đi: `[chờ xác nhận — CQ-IT-07]`.

## 8. Scope & Phasing

Nguồn phân kỳ: PRD-GD1 §13 (nhóm việc theo `docs/specflow/WORKFLOW.md` §16). Danh sách TASK theo nhóm việc: `sprints/SPRINT-0.md` §Backlog.

| Nhóm việc | FR-BE / FR-AI |
|---|---|
| Nền | FR-BE-01, 02, 03, 06 (khung đăng nhập) · 11, 13 (trang Google Play) · 14, 15 (khung tạo chuyến đi) |
| Luồng AI | FR-BE-07, 08, 12, 16, 17, 20 → 24, 26 → 33, 36, 37, 44 (1 điểm đến), 45 (khung + bộ chốt) · FR-AI-01 → 04 |
| Must còn lại | FR-BE-05, 10, 18, 19, 25, 34, 38, 39, 40, 42, 46 |
| Hoàn thiện | FR-BE-04, 09, 35, 41, 43 · FR-BE-44 (đủ 6 điểm đến) · FR-BE-45 (chạy nghiệm thu 3 lần) · đo NFR-BE-01, 02 |
| UAT | Nghiệm thu cổng M1 |

Khi trễ (SOW §10): lùi Could (FR-BE-35, 41) rồi Should (FR-BE-04, 09, 25, 27, 28, 43) sang GĐ2 bằng CR; không lùi Must.

## 9. Coverage nguồn ràng buộc (chiều ngược)

### 9a. PRD-GD1 v2.0 — 40 feature chi tiết

| F-GD1 | Bề mặt (PRD-GD1 §7.10) | AC-F được phủ ở Backend | FR-BE / FR-AI | Trạng thái |
|---|---|---|---|---|
| F-GD1-01 | App + Backend | F01.1, F01.4, F01.6 · F01.2, F01.3, F01.5 do IdP/App (`account-api.md` §1) | FR-BE-03 | Đã cover |
| F-GD1-02 | Backend + App | F02.1 → F02.7 | FR-BE-03, 04, 09 | Đã cover · chờ OQ-20 |
| F-GD1-03 | App + Backend | F03.1, F03.5 · F03.4 chờ CQ-AC-01 · F03.2, F03.3 phía App/IdP | FR-BE-01 | Đã cover · chờ CQ-AC-01 |
| F-GD1-04 | App + Backend | F04.1, F04.3, F04.5 · F04.2, F04.4 phía App/IdP | FR-BE-01, 03 | Đã cover · chờ CQ-AC-01 |
| F-GD1-05 | Backend + App | F05.1 → F05.6, F01.5 | FR-BE-05, 10 | Đã cover · chờ OQ-20 |
| F-GD1-06 | App + Backend | F06.1 → F06.3 | FR-BE-06 | Đã cover |
| F-GD1-07 | App + Backend | F07.1 → F07.6 | FR-BE-07, 20 | Đã cover |
| F-GD1-08 | App + Backend | F08.1, F08.3 (App không gọi), F08.4, F08.5 · F08.2 nội dung màn App | FR-BE-08, 46 | Đã cover · chờ CQ-AC-04, OQ-27 |
| F-GD1-09 | Backend (web) | F09.1 → F09.5 | FR-BE-11, 12 | Đã cover |
| F-GD1-10 | App + Backend | F10.1 → F10.8 | FR-BE-14, 15, 23 | Đã cover |
| F-GD1-11 | App + Backend | F11.1 → F11.4 | FR-BE-16, 20 | Đã cover |
| F-GD1-12 | Backend | F12.1 → F12.3 | FR-BE-20 | Đã cover |
| F-GD1-13 | Backend + App | F13.1 → F13.4 | FR-BE-18, 20, 26, 29, 31 | Đã cover |
| F-GD1-14 | Backend + App | F14.1 → F14.10 | FR-BE-17, 21 → 24, 33 · FR-AI-01 → 04 | Đã cover · chờ OQ-22, OQ-BE-06 |
| F-GD1-15 | Backend | F15.1 → F15.5 | FR-BE-32 | Đã cover |
| F-GD1-16 | App + Backend | F16.1 → F16.5 | FR-BE-33, 36 | Đã cover |
| F-GD1-17 | Backend + App | F17.1 → F17.4 | FR-BE-25 | Đã cover |
| F-GD1-18 | Backend + App | F18.1 → F18.4 | FR-BE-23, 24 | Đã cover |
| F-GD1-19 | Backend + App | F19.1 → F19.3 | FR-BE-23, 24 | Đã cover |
| F-GD1-20 | Backend + App | F20.1 → F20.4 | FR-BE-29 · FR-BE-31 (AC-BE-31.6) | Đã cover (CQ-IT-04 chốt 09/12/2026: chi phí liên tỉnh `unknown` + cờ `excludesIntercityTransport`) |
| F-GD1-21 | Backend + App | F21.1 → F21.6 | FR-BE-26, 58 | Đã cover |
| F-GD1-22 | Backend + App | F22.1 → F22.4 | FR-BE-27 | Đã cover · chờ OQ-BE-10, CQ-IT-05 |
| F-GD1-23 | Backend + App | F23.1 → F23.4 | FR-BE-28 | Đã cover · chờ OQ-BE-10 |
| F-GD1-24 | Backend + App | F24.1 → F24.9 | FR-BE-30, 31 | Đã cover · chờ OQ-BE-08 ⟨Δ 01/12: OQ-BE-07 đã đóng⟩ |
| F-GD1-25 | App | F25.2, F25.3 (dữ liệu `providerUrl`) · F25.1 phía App | FR-BE-40, 44 | Một phần — bề mặt App |
| F-GD1-26 | App + Backend | F26.1 → F26.5 | FR-BE-17, 36, 37 | Đã cover |
| F-GD1-27 | App + Backend | F27.1 → F27.4 | FR-BE-17, 18, 19 | Đã cover |
| F-GD1-28 | App + Backend | F28.1 → F28.9 | FR-BE-18, 38, 39, 40 | Đã cover · chờ CQ-IT-02, 03 |
| F-GD1-29 | App + Backend | F29.1 → F29.3 | FR-BE-35, 39, 41 | Đã cover |
| F-GD1-30 | Backend + App | F30.1 → F30.4 | FR-BE-35, 36 | Đã cover · chờ CQ-IT-06 |
| F-GD1-31 | App | F31.1, F31.2 (dữ liệu bản đồ) · F31.3 phía App | FR-BE-42 | Một phần — bề mặt App |
| F-GD1-32 | Backend + App | F32.1 → F32.4 | FR-BE-29, 42 | Đã cover |
| F-GD1-33 | Backend + App | F33.1 → F33.5 | FR-BE-18, 35, 43 | Đã cover |
| F-GD1-34 | Backend | F34.1 → F34.8 | FR-BE-14, 44, 62 | Đã cover · chờ OQ-BE-05, 12 |
| F-GD1-35 | App | — | — | Không cover — không có phần Backend (PRD-GD1 §7.10) |
| F-GD1-36 | Backend + App | F36.1 → F36.3 | FR-BE-02, 13 | Đã cover · chờ Q-19, OQ-27 |
| F-GD1-37 | App + vận hành | F37.2, F37.5 (Backend cung cấp danh sách dữ liệu, nhà cung cấp cho khai báo) | FR-BE-13 · NFR-BE-08 | Một phần — vận hành |
| F-GD1-38 | Backend + vận hành | F38.1 → F38.6 | FR-BE-45 | Đã cover · chờ OQ-BE-09 |
| F-GD1-39 | App + Backend | F39.1, F39.2, F39.3 · F39.4 chờ Q-19 | FR-BE-02, 03, 13 | Đã cover |
| F-GD1-40 | App + Backend | F40.1 → F40.3 | FR-BE-34 | Đã cover |

**Mục chưa cover đầy đủ:** F-GD1-35 (không có phần Backend); F-GD1-25, 31, 37 chỉ có phần dữ liệu ở Backend. NFR PRD-GD1 §8 → NFR-BE/NFR-AI ở §4 (đủ 16 dòng).

### 9b. Contract — 29 endpoint của `registry.md`

| # | Endpoint | FR |
|---|---|---|
| 1 | `GET /account/legal` | FR-BE-02 |
| 2 | `POST /account/me` | FR-BE-03 |
| 3 | `GET /account/me` | FR-BE-01 |
| 4 | `POST /account/me/email-verification` | FR-BE-04 |
| 5 | `POST /account/password-reset-requests` | FR-BE-05 |
| 6 | `POST /account/sign-out` | FR-BE-06 |
| 7 | `GET /account/me/travel-profile` | FR-BE-07 |
| 8 | `PUT /account/me/travel-profile` | FR-BE-07 |
| 9 | `DELETE /account/me` | FR-BE-08 |
| 10 | `POST /api/web/v1/account/deletion-requests` | FR-BE-11 |
| 11 | `POST /api/web/v1/account/deletion-requests/{requestId}/verification` | FR-BE-11 |
| 12 | `GET /trip/destinations` | FR-BE-14, 62 |
| 13 | `POST /trip/trips` | FR-BE-15, 16 |
| 14 | `GET /trip/trips` | FR-BE-17 |
| 15 | `GET /trip/trips/{tripId}` | FR-BE-17 |
| 16 | `PATCH /trip/trips/{tripId}` | FR-BE-16, 18 |
| 17 | `DELETE /trip/trips/{tripId}` | FR-BE-19 |
| 18 | `GET /place/destinations/{destinationId}/places` | FR-BE-40 |
| 19 | `POST /planner/trips/{tripId}/plan-jobs` | FR-BE-21, 35 |
| 20 | `GET /planner/plan-jobs/{jobId}` | FR-BE-21 |
| 21 | ~~`POST /planner/plan-jobs/{jobId}/cancel`~~ | Đã gỡ khỏi contract (v0.10) — DX-03 không làm ở GĐ1 (§11.1) |
| 22 | `GET /planner/plan-jobs/{jobId}/options` | FR-BE-33 (nội dung: FR-BE-22 → 32) |
| 23 | `POST /planner/plan-jobs/{jobId}/options/{optionId}/report` | FR-BE-34 |
| 24 | `POST /itinerary/trips/{tripId}/itinerary/selection` | FR-BE-36 |
| 25 | `GET /itinerary/trips/{tripId}/itinerary` | FR-BE-37 |
| 26 | `PUT /itinerary/trips/{tripId}/itinerary/activities` | FR-BE-38, 39 |
| 27 | `PATCH /itinerary/trips/{tripId}/itinerary/activities/{activityId}` | FR-BE-41 |
| 28 | `GET /routing/trips/{tripId}/itinerary/map` | FR-BE-42 |
| 29 | `GET /routing/destination-order` | FR-BE-43 |

Thêm sau bảng này: `GET /place/places/{placeId}` và `GET /place/places/{placeId}/nearby` thuộc FR-BE-58 (CR-013); `POST /itinerary/trips/{tripId}/itinerary/activities` và `DELETE …/unscheduled-suggestions/{suggestionId}` thuộc FR-BE-59 (CR-019).

Ngoài contract (không phải JSON API): trang HTML FR-BE-09, 10, 11 (phần trang), 13 · lệnh vận hành FR-BE-12, 44 · `/healthz` (`_conventions.md` §2, NFR-BE-03).

### 9c. FR không có endpoint

FR-BE-12 (xử lý yêu cầu xoá) · FR-BE-20 (phân tích yêu cầu) · FR-BE-22 (pipeline) · FR-BE-23 (bộ xếp giờ) · FR-BE-24 (bộ kiểm) · FR-BE-25 → 32 (thể hiện trong response FR-BE-33) · FR-BE-44 (nạp dữ liệu) · FR-BE-45 (evals) · FR-BE-46 (sao lưu, nhật ký) · FR-AI-01 → 04 · trang web FR-BE-09, 10, 13.

## 10. Open Questions

> Agent **không tự trả lời**. Task chạm dòng mở ⇒ dừng, hỏi người quyết (rule `00-authority.md` §0). Câu đã có mã ở nguồn khác chỉ trỏ tới, không chép lại nội dung.

### 10a. Câu hỏi đã có mã, chạm Backend

| Mã | Ở đâu | Block FR | Trạng thái |
|---|---|---|---|
| OQ-12 | PRD-GD1 §14 | FR-BE-43 | đóng 09/12/2026 — AC-BE-43.4 |
| OQ-15 | PRD-GD1 §14 | NFR-BE-01, 02 | mở · hạn trước nhóm Hoàn thiện |
| OQ-16 | PRD-GD1 §14 | NFR-BE-11, 12, 13 · FR-BE-04, 05, 11, 12, 21 (ngưỡng `429`) | mở · hạn trước nhóm Must còn lại |
| OQ-20 | PRD-GD1 §14 | FR-BE-04, 05, 09, 10 | mở · hạn trước nhóm Must còn lại |
| OQ-22 | PRD-GD1 §14 | FR-BE-21, 22 · FR-AI-03 · NFR-AI-03 | mở · hạn trước nhóm Luồng AI |
| OQ-27 | PRD-GD1 §14 | FR-BE-13 · AC-F08.2 (App) | mở · gắn ADR-E03, E06 |
| OQ-01, OQ-03, OQ-04 | `OPEN-QUESTIONS-TRACKER.md` | FR-AI-01 · FR-BE-44 | mở |
| Q-19 | BRD §17 | FR-BE-13 · NFR-BE-14 | mở · hạn trước khi nộp production |
| DX-03 | PRD-GD1 §16 | endpoint `cancel` | **Đã chốt 18/12/2026 (Bình):** không làm ở GĐ1, gỡ endpoint |
| CQ-AC-01 → 06 | `account-api.md` §7 | FR-BE-01, 03, 05, 07, 08 · NFR-BE-10 | CQ-AC-01 đóng 18/12/2026 (v1.1, TASK-066); 02 → 06 mở |
| CQ-TR-01 → 07 | `trip-api.md` §7 | FR-BE-15, 16, 17, 18, 19 | mở |
| CQ-IT-01 → 07 | `itinerary-api.md` §7 | FR-BE-21, 27, 29, 34, 35, 38 | mở |
| CQ-PL-01, 02 | `place-api.md` §7 | FR-BE-40, 23 | mở |
| CQ-RT-01, 02 | `route-api.md` §7 | FR-BE-42 | mở |
| CQ-WD-02 → 04 | `web-account-deletion.md` §7 (CQ-WD-01 đã đóng 26/10/2026) | FR-BE-11, 12 | mở |
| DQ-03, DQ-11, DQ-18 | `afp-design/app/MASTER.md` §11 | FR-BE-09, 10, 11, 13 | mở |

### 10b. Câu hỏi mới phát sinh ở PRD hệ

| Mã | Câu hỏi | Block | Nguồn gây mơ hồ | Đề xuất người quyết · tạm |
|---|---|---|---|---|
| OQ-BE-01 | Tên miền chính thức cho trang web (chính sách, xoá tài khoản, xác minh, đặt lại) và địa chỉ gửi thư? | FR-BE-02, 04, 05, 09 → 13 | ADR-E06, E10 "Cần OQ mới" | Sang · tạm tên miền phụ do nhà cung cấp VPS/DNS động cấp, cần để có HTTPS (ADR-E10 ⏳ mục 6) — hạn trước khi mở closed testing |
| OQ-BE-02 | Có phải lưu dữ liệu người dùng tại Việt Nam / lập hồ sơ chuyển dữ liệu ra nước ngoài khi máy chủ, AI, log đặt ngoài Việt Nam? | NFR-BE-14 · FR-AI-01 · hạ tầng (ADR-E02 Decision 4) | ADR-E02, E03, E09 "Cần OQ mới" | Sang · hạn trước khi nộp production |
| OQ-BE-03 | **Đã chốt 08/12/2026 (Bình):** giữ đệm 15 phút (`app.planner.unknown-leg-buffer-minutes`) khi chưa biết thời gian chặng; chặng vẫn `unknown`; có thời gian chặng thì dùng giá trị đó. Câu hỏi gốc: Chặng chưa có thời gian di chuyển: bộ xếp giờ chừa khoảng đệm bao nhiêu phút giữa hai hoạt động? | FR-BE-23 (AC-BE-23.7) | ADR-E04, E05 "Cần OQ mới" · BRULE-ATP-33 | Sang + Bình · hạn trước khi viết bộ xếp giờ |
| OQ-BE-04 | **Đã đóng 08/12/2026:** tuyến chuyển sang Valhalla tự dựng có profile `motor_scooter` (ADR-E05 sửa 08/12/2026 S2, TASK-030). Câu hỏi cũ: chặng xe máy khi dịch vụ tuyến không hỗ trợ xe máy | FR-BE-29 | ADR-E05 "Cần OQ mới" | Sang |
| OQ-BE-05 | Điều khoản nguồn chỉ cho dùng đánh giá lúc gọi (không lưu): chấp nhận lệch SOW §9.1 cho riêng trường đánh giá? | FR-BE-26, 44 | ADR-E04 "Cần OQ mới" | Sang · hạn trước khi dựng nguồn dữ liệu địa điểm |
| OQ-BE-06 | **Đã chốt 08/12/2026 (Bình):** ngày liên tỉnh = ngày có chặng `intercity` với điểm đi khác điểm tới và điểm tới trùng điểm đến của ngày (như code hiện tại); ngày đó miễn ≥1 hoạt động có giờ. Câu hỏi gốc: Tiêu chí một ngày là "ngày di chuyển liên tỉnh" (được miễn ≥1 hoạt động có giờ): ngày có chặng liên tỉnh bất kỳ, hay chỉ khi chặng chiếm quá ngưỡng thời gian, hay khi thời gian chặng chưa xác định? Không chốt thì bộ xếp giờ có thể đánh dấu tuỳ ý để lách AC-F14.9 | FR-BE-23, 24 · EVAL-02 | PRD-GD1 §2 định nghĩa "phương án hợp lệ" không nêu tiêu chí | Sang · hạn trước khi viết bộ xếp giờ |
| OQ-BE-07 | **Đã đóng 26/10/2026** theo AC-F24.7 (PRD-GD1 v2.2 hiệu chỉnh): số đêm tính theo từng điểm đến — xem AC-BE-30.1. Câu hỏi gốc: chuyến nhiều điểm đến: số đêm lưu trú tính theo từng điểm đến (đêm thuộc điểm đến của ngày đó) hay một lựa chọn cho cả chuyến? Công thức AC-F24.7 chỉ nêu "số đêm = ngày lịch − 1" | FR-BE-30 | AC-F24.7 · BRULE-ATP-46 | Sang |
| OQ-BE-08 | **Đã chốt 08/12/2026 (Bình):** dùng xe máy/ô tô cá nhân và thiếu giá ⇒ ghi "chưa gồm: gửi xe"; phương án khác ⇒ `not_applicable` (AC-BE-30.5). Câu hỏi gốc: Khoản gửi xe khi phương án dùng xe máy/ô tô cá nhân lấy giá từ đâu (dữ liệu `Place` không có giá gửi xe)? Không có nguồn thì luôn "chưa gồm: gửi xe"? | FR-BE-30, 31 | AC-F24.9 chỉ nêu ca không áp dụng · `place-api.md` §3.4 | Sang |
| OQ-BE-09 | EVAL-01 chấm "≥2/3 phù hợp" trên lần chạy nào trong 3 lần nghiệm thu (lần 1, cả 3 lấy trung bình, hay lần thấp nhất)? AC-F38.6 chỉ buộc 3 lần đạt AC-F38.4 | FR-BE-45 | AC-F38.3, F38.6 | Sang · tạm đề xuất: chấm lần 1 |
| OQ-BE-10 | **Đã chốt 08/12/2026 (Bình):** code chọn top 3 (không giao AI): lưu trú theo điểm đến, ăn uống theo ngày; xếp theo mức khớp sở thích, rồi đánh giá nếu có nguồn hợp lệ; thiếu dữ liệu để phân hạng ⇒ thứ tự ổn định theo `place.id` và hiện trường thiếu; dưới 3 ứng viên ⇒ trả số thực có. Lệch ADR-E03 Decision 1.3, đã ghi bổ sung ở ADR và `DECISIONS.md`. Câu hỏi gốc: 3 lựa chọn lưu trú / ăn uống do code chọn top 3 theo BRULE-ATP-28 (⏳ đường 1 — tất định, test được) hay AI chọn tập rồi code sắp lại (đường 2 — theo ADR-E03 Decision 1.3)? | FR-BE-27, 28 · FR-AI-02 | BRULE-ATP-28 ↔ ADR-E03 | Bình + Sang · hạn trước khi viết `planner` |
| OQ-BE-11 | (a) Mô hình xác thực: Backend chỉ kiểm ID token IdP (contract `account-api.md` §1.1) hay Backend là cổng đăng ký/đăng nhập, đếm sai, phát custom token (ADR-E06 Decision 1)? (b) **Đã chốt 08/12/2026 (Bình):** quy tắc tất định — đi bộ < 1.000 m ⇒ `walking`, còn lại ⇒ `taxi_ride_hailing` (TASK-030) | (a) FR-BE-01, 03, 06 · AC-F03.4, F04.5 · (b) FR-BE-29 | (a) contract ↔ ADR-E06 (§11.4 M-01) · (b) AC-F13.4 | (a) Bình khi chốt ADR-E06 — đổi thì contract bump minor + `CASC-E` · (b) Sang |
| OQ-BE-12 | **Đã chốt 08/12/2026 (Bình):** giữ bản ghi và `id` khi địa điểm còn được lịch trình đã lưu hoặc phương án chờ chọn tham chiếu; ẩn khỏi tìm kiếm và tập ứng viên mới. Cần phiếu triển khai riêng trước khi nạp 5 điểm đến còn lại. Câu hỏi gốc: Lần nạp dữ liệu mới bỏ một địa điểm đang có trong lịch trình đã lưu: giữ bản ghi địa điểm ẩn khỏi tìm kiếm, hay xoá và gắn cảnh báo trên hoạt động? | FR-BE-44 · FR-BE-37 | AC-F34.7 "thay thế dữ liệu" ↔ lịch trình lưu tới khi người dùng xoá (BRULE-ATP-36) | Bình + Sang · hạn trước khi nạp 5 điểm đến còn lại |

## 11. Các mục điều kiện

### 11.1 Ngoài scope nguồn ràng buộc — chờ xác nhận

| Mục | Ở đâu | Xử lý ở PRD hệ |
|---|---|---|
| Huỷ lượt tạo do người dùng bấm — ~~`POST /planner/plan-jobs/{jobId}/cancel`~~ | DX-03 (DECISIONS 18/12/2026) | **Không làm ở GĐ1** (Bình chốt 18/12/2026); endpoint đã gỡ khỏi `itinerary-api.md` v0.10 và `registry.md`. Logic huỷ nội bộ (`trip_changed`) có ở FR-BE-18, 19, 08. Contract test CT-21 bỏ |
| Worker "dọn phương án chờ chọn" | ADR-E02 Decision 1 | Chỉ dọn phương án **đã bị bỏ**; phương án chờ chọn không có hạn tự xoá (R-BE-05, AC-F16.5) |

### 11.2 Đề xuất bổ sung — chờ xác nhận (không có nguồn, không thành FR)

| Mã | Đề xuất | Lý do |
|---|---|---|
| DX-BE-01 | Cảnh báo cho đội vận hành khi yêu cầu xoá qua web còn ≤1 ngày tới `completeBy` | Hạn 7 ngày là cam kết với Google Play; xử lý thủ công dễ quên |
| DX-BE-02 | Dọn danh tính IdP mồ côi (có danh tính, không đồng ý 18+) sau N ngày | CQ-AC-02 chưa có câu trả lời; Data safety |
| DX-BE-03 | Màn hình đọc báo cáo phương án (F-GD1-40) cho đội dự án | ADR-E03 nói "xem hằng tuần" nhưng không có FR; tạm đọc bằng truy vấn vận hành |

### 11.3 Giả định

Không chạy escape hatch — không có giả định ngầm. Mọi quyết định tạm ghi `⏳` kèm mã câu hỏi.

**AC** `[derived]` **tầng hệ** (gom để người duyệt quét một lượt): AC-BE-01.5, 02.3, 05.6, 10.5, 12.2, 12.3, 12.5, 13.3, 18.5, 19.2, 21.6, 22.7, 25.5, 26.4, 28.5, 36.4, 44.6, 46.4 · AC-AI-02.5 · ưu tiên nhóm Luồng AI của FR-BE-12.

### 11.4 Mâu thuẫn nguồn phát hiện khi viết

| # | Chỗ vênh | PRD hệ chọn | Lý do |
|---|---|---|---|
| M-01 | `account-api.md` §1.1: App ↔ IdP trực tiếp, Backend chỉ kiểm ID token ↔ ADR-E06 Decision 1: Backend là cổng đăng ký/đăng nhập, đếm sai, phát custom token, từ chối token không phải `custom` | Theo contract (signed); ghi OQ-BE-11(a), CQ-AC-01 | Contract > PRD hệ; ADR còn Proposed. ADR Accepted như bản soạn ⇒ contract bump + Δ PRD hệ |
| M-02 | `account-api.md` §2.9 ⏳ không bắt xác thực lại khi xoá ↔ ADR-E06 "Xoá trong app: Xác thực lại → …" | Theo contract; CQ-AC-04 | Như trên |
| M-03 | ADR-E04: địa điểm thiếu toạ độ "không đưa vào kho" ↔ AC-F31.1 (1 địa điểm thiếu toạ độ trong lịch trình), `place-api.md` `coordinates` nullable, mock `…e0105` | Cho phép địa điểm thiếu toạ độ (FR-BE-44, 42) | PRD-GD1 > contract > ADR Proposed |
| M-04 | ADR-E02 job nền "dọn phương án chờ chọn" ↔ `itinerary-api.md` §1.1 "không có hạn tự xoá", AC-F16.5 | Không tự xoá phương án chờ chọn (R-BE-05) | Contract + PRD-GD1 |
| M-05 | ADR-E03 Decision 3, Consequences: gửi nhóm tuổi / "trường hồ sơ dùng cho lập lịch" cho AI ↔ `itinerary-api.md` §3.11 "không gửi tuổi và phong cách" | Không gửi tuổi, phong cách (AC-AI-02.1) | Contract; Data safety phải khai đúng |
| M-06 | ADR-E03: AI trả "một câu lý do" ↔ `PlanOption` không có field lý do | Chỉ lưu ở bản ghi chạy AI (AC-AI-02.5) | Rule 09: field không có trong contract thì không trả |
| M-07 | ADR-E03 Decision 1.3: AI chọn lưu trú, ăn uống ↔ BRULE-ATP-28 thứ tự tất định theo mức phù hợp + đánh giá | Code chọn (OQ-BE-10 chốt 08/12/2026) | Tất định, test được; ADR-E03 ghi bổ sung |
| M-08 | Rule 07 + `evals/README.md` v0.1: "phiếu chấm của 2 người đánh giá", "người soạn bộ chuyến khác người chấm" ↔ AC-F38.2: đa số **3** người chấm (chủ dự án + 2), AC-F38.6: Sang chốt bộ | Theo PRD-GD1: 3 người chấm, Sang vừa chốt bộ vừa chấm; 2 người chấm còn lại không soạn bộ (khuyến nghị) | PRD-GD1 > rule hệ. Đề nghị TL sửa câu chữ rule 07 (file này không sửa `.claude/`) |
| M-09 | `registry.md` từng liệt kê `cancel` (DX-03) | Đã gỡ 18/12/2026 (DX-03 không làm ở GĐ1) | PRD-GD1 §16 |
| M-10 | `afp-design/app/MASTER.md` DQ-04 ↔ `account-api.md` §2.5: **đã đóng 26/10/2026** — bỏ AC-F05.3 che email, contract v0.2 theo AC-F05.5 (báo rõ lý do) | Theo contract v0.2 (R-BE-12) | Chủ dự án chốt |
| M-11 | ADR-E04 bước 1: ≥9 nơi lưu trú "đủ 3 lựa chọn cho mỗi phong cách" (ngụ ý chọn lưu trú theo phong cách) ↔ đầu vào lập lịch F-GD1-12 không có phong cách; contract không gửi phong cách | Phong cách không dùng trong lập lịch GĐ1 | PRD-GD1 §7.10 F-GD1-12 |
| M-12 | Khung PRD hệ v0.1 "7 mục cố định theo SpecFlow" ↔ DECISIONS 24/10/2026: PRD hệ theo DEV-PRD-1.1 | DEV-PRD-1.1 (bản này) | DECISIONS thắng |
| M-13 | `OPEN-QUESTIONS-TRACKER.md` OQ-07 "hôm nay thì từ lúc tạo + di chuyển" ↔ AC-F14.7 / DECISIONS v1.4 "giờ tạo làm tròn lên mốc 30 phút" | Theo AC-F14.7 (AC-BE-23.3) | DECISIONS thắng (đã ghi ở MASTER M7) |
| M-14 | Rule 03 bảng module: `web` phủ "FL-03, 34" ↔ DECISIONS v1.3: `web` còn phục vụ trang xác minh email, đặt lại mật khẩu (FL-01) | `web` phục vụ cả 4 trang (FR-BE-09, 10, 11, 13) | DECISIONS. Đề nghị TL cập nhật rule 03 khi audit harness |
| M-15 | `.claude/rules/04-conventions.md` "Xoá tài khoản: bản sao lưu theo chu kỳ Q-25" (Q-25 lúc đó mở) ↔ Q-25 đã đóng: tối đa 30 ngày | 30 ngày (FR-BE-46) | DECISIONS 23/10/2026 v1.2 |
| M-16 | ADR-E06: Backend kiểm "≥8 ký tự" khi đăng ký ↔ contract: đăng ký và độ dài mật khẩu do App ↔ IdP | Backend chỉ kiểm ≥8 ký tự ở trang đặt mật khẩu mới (FR-BE-10); đăng ký theo OQ-BE-11(a) | Contract |
| M-17 | `afp-app/docs/specs/PRD.md` khung NFR-AP-02 "huỷ được" ↔ DX-03 (chốt 18/12/2026: không làm ở GĐ1) | Backend không mở huỷ do người dùng | Đã ghi ở MASTER M1; App TL xử lý phía app |
| M-18 | `trip-api.md` §1 nói F-GD1-12 "không có endpoint" và itinerary §3.1 `stage` là `[derived]` — khớp; ADR-E02 nêu thêm việc định kỳ "hết hạn yêu cầu xoá qua web" không có trong contract | Có ở FR-BE-12 (AC-BE-12.4), suy từ lifecycle PRD-GD1 §9 | Không mâu thuẫn, chỉ là chỗ contract để ngoài |

---

## Phản biện và ký

|                                         |                                                                                                                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Người soạn                              | Agent `Backend Architect` theo schema DEV-PRD-1.1 (skill `gen-dev-prd`), 24/10/2026                                                                                              |
| Checkpoint `gen-dev-prd`                | Chờ Bình (Backend TL) duyệt coverage §9, danh sách `[derived]` §11.3, OQ-BE §10b, mâu thuẫn §11.4 — **hiệu lực khi PR** `(backend) spec(PRD): …` **merge** (rule 09: merge = ký) |
| Người đối trọng                         | Đề xuất: agent `Senior Project Manager` hoặc Mobile TL (Nhi) cho phần contract consumer                                                                                          |
| Cần chủ dự án quyết trước nhóm Luồng AI | OQ-BE-01, 03, 05, 06, 10 · OQ-22                                                                                                                                         |
