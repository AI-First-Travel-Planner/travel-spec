# CR-007 · Phạm vi Social & Community cho FL-25

> Đề xuất nội bộ từ Backend để PM/BA thẩm định theo [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Backend TL thẩm định 17/12/2026: phạm vi lấy theo nghiệp vụ RD (`travel-connect/docs/rd-spec/PRD.md` v0.7, Sang duyệt 15/12/2026, nhóm E và FR-CD-48), phần không cần ảnh (§3, §5); contract đi cùng PR này. **Cổng thi công đã mở 17/12/2026**: Sang uỷ quyền Bình duyệt thay; Bình duyệt, PR #81 merge (`ccd1800`). TASK: TASK-046 → TASK-065 (CH-046-community).

| Trường | Nội dung |
|---|---|
| Ngày lập đề xuất | 15/12/2026 |
| Người lập (BA/PM) | Chờ P5 tiếp nhận và thẩm định độc lập |
| Người yêu cầu | Nội bộ Backend |
| Sức ép thời gian | Đã có nhánh triển khai trước PRD hệ. Chưa có hạn riêng được xác nhận. FL-25 thuộc M3. |
| Nấc vào | L1 cho phần mở rộng ngoài FR đã chốt. L3 cho đặc tả hệ và contract của FR hiện hữu sau khi đủ điều kiện GĐ3. |
| Hệ bị chạm | Backend, App, Design |
| Contract đổi? | Có: thêm [`community-api.md`](../api-contracts/community-api.md) v0.1 (43 endpoint, additive), CASC-E-023. Không đổi contract cũ. |
| Feature / BRD | [FL-25](../../Docs-BA/feature-list.md#L65) · [BR-ATP-60, FR-ATP-60–64](../../Docs-BA/BRD-ai-travel-planner.md#L188) · BRULE-ATP-60–62 · AC-ATP-60/61 · SOW-72 |

## 1. Cần gì

Người dùng muốn chia sẻ chuyến đi, xem và lưu lịch trình tham khảo, đánh giá địa điểm và báo cáo nội dung vi phạm. Giữ ưu tiên Should của FR-ATP-60, 61, 62, 64 và Could của FR-ATP-63.

Đề nghị quyết định riêng về hồ sơ Social công khai, danh sách người theo dõi, bình luận và trả lời. Cần xác định ai xem được tên, ảnh, tiểu sử và quan hệ theo dõi. Nếu không duyệt, loại các phần này khỏi phạm vi tích hợp. FL-26 và bình chọn nhóm FL-27 có phạm vi riêng.

## 2. Vì sao

[Nhánh Backend tại 87484e5](https://github.com/AI-First-Travel-Planner/travel-backend/tree/87484e50eeb416caab2206866d180fb034c59dfb) có 27 endpoint và migration V17. Backend ghim specs tại `beea110`. Khi kiểm tra [main của travel-spec](https://github.com/AI-First-Travel-Planner/travel-spec/tree/621e42ed9b4ef3470f65c0aee7ee99f3053b39c0), PRD hệ hiện chỉ bao phủ GĐ1. Chưa có PRD-GD3, contract Social và TASK tương ứng. Nếu tích hợp ngay, App có thể phụ thuộc vào dữ liệu chưa được duyệt và người dùng chưa có luồng báo cáo hoàn chỉnh.

### Phần nhánh hiện có chưa đáp ứng

- FR-ATP-60/61. URL ảnh và ID lịch trình chưa cung cấp luồng tải ảnh hay lịch theo ngày để tham khảo. Chốt dữ liệu được phép công khai, cách cập nhật khi nguồn thay đổi và quyền đọc sau khi chuyển riêng tư, gỡ bài hoặc xóa tài khoản.
- FR-ATP-62. Đã có sao và nhận xét, còn thiếu chi phí. Xác định tính bắt buộc và ý nghĩa chi phí VND. Giữ ca AC-ATP-60 bắt đầu với 4 sao.
- FR-ATP-63. Lưu lịch trình và lưu địa điểm là hai thao tác riêng. Nhánh hiện thiếu lưu địa điểm.
- FR-ATP-64. Bảng report chưa đủ để báo cáo bài và xử lý ẩn/gỡ. Chốt Q-08 trước PRD GĐ3. AC-ATP-61 cần kiểm tra lại mọi đường đọc sau khi gỡ.
- Đối chiếu SCR-APP-36 đến 41 với BA vì các màn dùng mã FR-ATP2. Chưa coi chấm sao bài viết, chặn người dùng và điều khoản đăng bài là phạm vi đã duyệt.

## 3. Thẩm định

| Mục | Đánh giá ban đầu cần xác nhận |
|---|---|
| TL thẩm định | **Bình (Backend TL), 17/12/2026.** Nguồn nghiệp vụ: RD PRD v0.7 nhóm E thay cho mô tả FL-25 của BRD (RD bỏ chia giai đoạn, Mục 8). Module `community` mới (cùng tên segment đường dẫn `/community`, rule 03 luật 6; bản đầu gọi `social`) sở hữu bảng cộng đồng; đọc Trip, Itinerary, Place qua service của module đó (rule 03 luật 4). Quản trị (AD-02 → AD-04) viết contract riêng; v0.1 chỉ nhận báo cáo. Migration đánh số lại theo `main` lúc làm TASK. Code nhánh `social-clean` không merge thẳng: dùng làm điểm xuất phát, làm lại theo TASK, sửa lỗi review 17/12 (đọc thẳng `ItineraryRepository`, `LocalDateTime` thay UTC, mã lỗi sai mẫu, phân trang `page/size`, thiếu `Idempotency-Key`, bảng `vote` thừa, bài viết tự do thay vì dựng từ chuyến). |
| Người đối trọng | Chờ P5 thẩm định độc lập theo [phân vai](../../docs/specflow/ROLES-AND-AGENTS.md#L29). |
| Cổng M1/M2/M3 | *Bối cảnh cũ (phiếu gốc 15/12, theo BRD):* giữ FL-25 ở M3. Thẩm định 17/12: RD PRD v0.7 bỏ chia giai đoạn (Mục 8), nên không gắn cổng; mở cho người dùng theo điều kiện bật ở `community-api.md` §1.3. |
| Contract / cascade | Contract, registry, changelog, CASC-E-023 đi cùng PR phiếu này. Additive ⇒ App ACK hậu kiểm. |
| Phát hành | *Bối cảnh cũ:* phiếu gốc nhắc Google Play Data safety. Dự án không phát hành lên Google Play (CR-001); không áp. Vẫn giữ: xoá tài khoản xoá mọi dữ liệu cộng đồng (Luật 91/2025). |

### Đề xuất chia TASK cho 27 endpoint đã có

Các tên dưới đây dùng để thẩm định phạm vi. Số API đếm theo HTTP method và route trong ba controller tại commit trên. Chưa cấp mã TASK hoặc cam kết hợp đồng API. Ước lượng tính cho việc đối chiếu, sửa và kiểm thử từng nhóm sau khi có spec.

| Nhóm | Nguồn / phụ thuộc | API | Giờ | Lớp chính | Ba ca kiểm thử tối thiểu |
|---|---|---:|---:|---|---|
| Hồ sơ cá nhân và công khai | Mở rộng, Account | 3 | 5 | SocialProfileController, SocialProfileService | Tạo hồ sơ, sửa dữ liệu của mình, giới hạn trường người khác thấy |
| Theo dõi và bỏ theo dõi | FR-63, Account | 2 | 4 | SocialFollowService, SocialFollowRepository | Tự theo dõi, lặp thao tác, bỏ theo dõi |
| Danh sách quan hệ | Mở rộng, quyền xem | 2 | 4 | SocialProfileController, SocialFollowService | Đúng chiều, phân trang, giới hạn quyền xem |
| Tạo, sửa, gỡ bài | FR-60, Trip và Itinerary | 3 | 8 | CommunityPostService, SocialAccessPolicy | Mặc định công khai, lịch của người khác, sửa trái quyền |
| Feed, bài cá nhân và chi tiết | BR-60, FR-60, bài đăng | 3 | 6 | CommunityPostRepository, CommunityPostController | Feed công khai, chủ xem bài riêng, người khác bị từ chối |
| Duyệt lịch trình chia sẻ | FR-61, bài đăng | 1 | 5 | CommunityPostService, CommunityPostResponse | Bài có lịch, loại bài thường, loại bài riêng |
| Lưu, bỏ lưu và danh sách | FR-61, quyền đọc lịch | 3 | 7 | PostInteractionService, SavedItineraryRepository | Lưu lặp, bỏ lưu lặp, nguồn bị thu hồi |
| Thích và bỏ thích | FR-63, quyền xem bài | 2 | 4 | PostInteractionService, PostLikeRepository | Thích lặp, bỏ thích lặp, bài riêng |
| Đọc, viết và trả lời bình luận | Mở rộng, quyền xem bài | 2 | 5 | PostInteractionService, PostCommentRepository | Phân trang, trả lời khác bài, bài riêng |
| Sửa và xóa bình luận | Mở rộng, bình luận | 2 | 4 | PostInteractionService, CommunityPostController | Chủ sửa, người khác xóa, bài chuyển riêng tư |
| Tạo, sửa, xóa đánh giá | FR-62, AC-60, Place | 3 | 8 | ReviewController, ReviewService, ReviewRequest | 4 sao rồi gửi trùng và sửa, sai thang điểm, xóa trái quyền |
| Xem đánh giá địa điểm | FR-62, Place | 1 | 4 | ReviewController, ReviewRepository | Địa điểm thiếu, danh sách rỗng, phân trang |

Đưa các phần còn thiếu ở §2 vào danh sách riêng sau khi chốt phạm vi. Không gộp chúng vào 27 API trên. Kiểm tra xuyên suốt các nhóm về Idempotency-Key, lỗi, UTC, quyền sở hữu bảng, cascade xóa và dữ liệu riêng tư. Tách phụ thuộc dùng chung nếu vượt ngân sách.

**Rà soát sơ bộ theo task-review — BLOCKED.** Chưa có FR-BE/US-BE, contract, SP, danh sách file §12 và kiểm tra xung đột. Sau khi duyệt cách chia, mỗi TASK cần FRS theo template, AC EARS và ít nhất ba ca kiểm thử. Kiểm tra lại giới hạn 8 giờ, 24 file, 6 FR-T, 3 endpoint, 2 màn và chạy task-collision trước khi kết luận về làm song song.

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| A | Ưu tiên các FR Should, gồm kiểm duyệt. Tách tương tác Could và phần mở rộng để duyệt sau. | M3, sau Q-08 | 38 giờ cho 6 nhóm hiện hữu, cộng phần thiếu ở §2 chưa ước lượng | Cần tách phụ thuộc hồ sơ, tương tác khỏi bài đăng |
| B | Xem xét cả 12 nhóm, bổ sung FR cho các mở rộng được chọn và hoàn thiện phần thiếu | M3, cần TL đánh giá lại lịch | 64 giờ cho 12 nhóm hiện hữu, cộng phần thiếu ở §2 | Tăng phạm vi quyền riêng tư và kiểm duyệt |
| C | Giữ nhánh tham khảo riêng, hoãn tích hợp đến khi đủ hồ sơ | Cần đánh giá tác động M3 và FL-26 | Chưa có ước lượng đồng bộ lại | Nhánh lệch main và thiếu dữ liệu cộng đồng cho FL-26 |

## 5. Kết cục

| Mục | Trạng thái |
|---|---|
| Phương án chọn | **Theo RD, phần không cần ảnh**: trang cá nhân có tên người dùng, theo dõi một chiều, chặn, ẩn, báo cáo (FR-KP-71 Must), chia sẻ chuyến 3 mức Riêng tư · Chỉ link · Công khai (FR-CD-48), bảng tin, thích, bình luận, chép chuyến, đã lưu, chấm sao. Hồ sơ mặc định riêng tư; một kiểm tra quyền chung cho chuyến chia sẻ; chép chuyến hỏi ngày và ngân sách mới. Mở `public` khi có contract quản trị, mở `link` khi có trang web chờ. **Sau**: check-in và ảnh (chờ ADR ảnh), nhờ AI chỉnh chuyến chia sẻ, trang web của link, quản trị, chat. Chi tiết: `community-api.md` v0.1 §1 |
| Người quyết · ngày | Bình chốt phạm vi kỹ thuật và các điểm dưới đây, 17/12/2026 · Sang uỷ quyền Bình duyệt thay; Bình duyệt, PR #81 merge 17/12/2026 ⇒ cổng thi công mở |
| TASK | Chain CH-046-community, 20 phiếu, mỗi phiếu ≤ 3 endpoint (tách lại sau `/task-review` 17/12/2026): 046 → 051 người (hồ sơ, theo dõi, chặn, ẩn người, báo cáo, xem hồ sơ, danh sách theo dõi) · 052 → 060 chia sẻ, xem, bảng tin, bình luận, thích, chép · 061 → 063 đã lưu · 064, 065 chấm sao |
| Delta hồ sơ | Tùy phương án, cập nhật BRD/feature list nếu mở rộng, PRD-GD3, thiết kế, PRD hệ, contract, TASK và TEST_PLAN |
| Branch / PR | `ecosystem/spec/cr-007-community-api` (PR #81, gồm commit gốc của PR #72) |
| Đã ghi DECISIONS | Có, dòng 17/12/2026 |

### Các điểm Bình chốt 17/12/2026

1. Nguồn nghiệp vụ là RD PRD v0.7 nhóm E và FR-CD-48 (Sang duyệt 15/12/2026). Phần mô tả FL-25 trong BRD chỉ dùng để đối chiếu.
2. Bài chia sẻ chuyến dựng thẳng từ chuyến, luôn khớp lịch trình hiện tại (R-08.2), không chụp bản sao. App nhắc "Chuyến này đang chia sẻ, người xem sẽ thấy thay đổi" khi sửa lịch một chuyến đang chia sẻ.
3. Chuyến mới riêng tư (R-08.1). Ngày đi và chi phí mặc định tắt; khi tắt, API bỏ cả ngày của từng hoạt động và mọi trường chi phí.
4. Theo dõi một chiều. "Bạn bè" ở mức xem check-in (v0.2) là người đang theo dõi người đăng.
5. Điểm chấm sao của người dùng app để riêng, không gộp vào `Place.rating`.
6. Xoá tài khoản xoá mọi dữ liệu cộng đồng của tài khoản đó.
7. Hồ sơ mới riêng tư: người khác chỉ thấy tên, tên người dùng; theo dõi không cần duyệt.
8. Đăng công khai chỉ bật khi có contract quản trị (AD-02, AD-03) và thông báo kết quả báo cáo; Chỉ link chỉ bật khi có trang web chờ.
9. Chưa làm phần cần ảnh tới khi có ADR lưu trữ và xử lý ảnh; thêm sau bằng thay đổi additive.

Lịch sử Backend có commit triển khai trước commit test. Giữ nguyên lịch sử và đề nghị TL xác định cách tiếp nhận phần đã viết. Chỉ trình PR thi công khi có căn cứ review và pin spec tương ứng.
