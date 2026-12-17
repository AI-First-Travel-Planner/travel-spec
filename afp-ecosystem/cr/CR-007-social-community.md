# CR-007 · Phạm vi Social & Community cho FL-25

> Đề xuất nội bộ từ Backend để PM/BA thẩm định theo [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Backend TL đã thẩm định và chốt phạm vi kỹ thuật v0.1 ngày 17/12/2026 (§3, §5); contract đi cùng PR này. Mở cổng thi công: chờ Sang duyệt khi merge.

| Trường | Nội dung |
|---|---|
| Ngày lập đề xuất | 15/12/2026 |
| Người lập (BA/PM) | Chờ P5 tiếp nhận và thẩm định độc lập |
| Người yêu cầu | Nội bộ Backend |
| Sức ép thời gian | Đã có nhánh triển khai trước PRD hệ. Chưa có hạn riêng được xác nhận. FL-25 thuộc M3. |
| Nấc vào | L1 cho phần mở rộng ngoài FR đã chốt. L3 cho đặc tả hệ và contract của FR hiện hữu sau khi đủ điều kiện GĐ3. |
| Hệ bị chạm | Backend, App, Design |
| Contract đổi? | Có: thêm [`community-api.md`](../api-contracts/community-api.md) v0.1 (27 endpoint, additive), CASC-E-023. Không đổi contract cũ. |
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
| TL thẩm định | **Bình (Backend TL), 17/12/2026.** Module `social` mới sở hữu bảng cộng đồng; đọc Trip, Itinerary, Place qua service của module đó, không đọc thẳng bảng (rule 03 luật 4). Chưa có quyền admin (báo cáo, kiểm duyệt để sau Q-08). Migration đánh số lại theo `main` lúc làm TASK. Code nhánh `social-clean` không merge thẳng: dùng làm điểm xuất phát, làm lại theo TASK để sửa các lỗi review 17/12 (đọc thẳng `ItineraryRepository`, `LocalDateTime` thay UTC, mã lỗi sai mẫu, phân trang `page/size`, thiếu `Idempotency-Key`, bảng `vote`/`report` thừa). |
| Người đối trọng | Chờ P5 thẩm định độc lập theo [phân vai](../../docs/specflow/ROLES-AND-AGENTS.md#L29). |
| Cổng M1/M2/M3 | Giữ FL-25 ở M3. Chưa đề nghị đổi mốc. Kiểm tra design, export và PRD giai đoạn theo WORKFLOW §5. |
| Contract / cascade | Contract, registry, changelog, CASC-E-023 đi cùng PR phiếu này. Additive ⇒ App ACK hậu kiểm. |
| Google Play | Rà soát Data safety đối với ảnh, thông tin công khai, dữ liệu đã lưu, báo cáo và xóa tài khoản. Chưa kết luận cần quyền thiết bị mới. |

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
| Phương án chọn | **A rút gọn**: các FR Should FR-ATP-60, 61, 62 và FR-ATP-63 (thích, lưu, theo dõi), bình luận một tầng, hồ sơ tối thiểu `displayName` + `bio`. **Hoãn** báo cáo, kiểm duyệt (FR-ATP-64) tới khi chốt Q-08; ảnh tới khi có ADR lưu ảnh; phần OnDetour (OFL-01, 24–28, 32) cần CR riêng. Chi tiết: `community-api.md` v0.1 |
| Người quyết · ngày | Bình chốt phạm vi kỹ thuật và 6 điểm dưới đây, 17/12/2026 · Sang duyệt mở cổng khi merge PR |
| Delta hồ sơ | Tùy phương án, cập nhật BRD/feature list nếu mở rộng, PRD-GD3, thiết kế, PRD hệ, contract, TASK và TEST_PLAN |
| Branch / PR | `ecosystem/spec/cr-007-community-api` (gồm commit gốc của nhánh `ecosystem/spec/cr-007-social-community`) |
| Đã ghi DECISIONS | Có, dòng 17/12/2026 |

### 6 điểm Bình chốt 17/12/2026

1. Xoá tài khoản xoá bài, bình luận, đánh giá, thích, lượt lưu và quan hệ theo dõi của tài khoản đó.
2. Bài chụp bản sao phần lịch trình được phép chia sẻ lúc bấm Đăng. Sửa lịch riêng thì bài giữ nội dung cũ tới khi người dùng bấm "Cập nhật bài". Chuyển bài về riêng tư hoặc xoá chuyến thì bài ngừng hiện với người khác. Lý do: tránh tự công bố điểm dừng vừa thêm vào lịch riêng.
3. Bài mặc định công khai sau khi bấm Đăng; chuyến mới vẫn riêng tư. Ngày đi và chi phí mặc định tắt; khi tắt, API bỏ cả ngày cụ thể của từng hoạt động và các trường chi phí. Ba mức xem: công khai, người theo dõi, chỉ mình tôi.
4. "Người theo dõi" là theo dõi một chiều (như Threads), không cần theo dõi lẫn nhau.
5. Điểm đánh giá cộng đồng để riêng, không gộp vào `Place.rating`.
6. Hồ sơ v0.1 chỉ có `displayName` và `bio`. Tên người dùng, ảnh đại diện, liên kết mạng xã hội thêm sau bằng thay đổi additive, kèm CR.

Lịch sử Backend có commit triển khai trước commit test. Giữ nguyên lịch sử và đề nghị TL xác định cách tiếp nhận phần đã viết. Chỉ trình PR thi công khi có căn cứ review và pin spec tương ứng.
