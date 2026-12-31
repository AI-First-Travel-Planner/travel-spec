# CR-012 · Đặt sẵn thời lượng tham quan theo loại địa điểm

> Phiếu Change Request — [Lối A](../../docs/specflow/NEW-FEATURE-WORKFLOW.md). Đề xuất sửa BRULE-ATP-19. Đã duyệt 25/12/2026; BRD, PRD, contract sửa theo §6. Dữ liệu nhập ở phiếu riêng.

| Trường | Nội dung |
|---|---|
| **Ngày lập** | 25/12/2026 |
| **Người lập** (BA/PM) | Backend (chờ P5 tiếp nhận) |
| **Người yêu cầu** | Nội bộ: Bình, 25/12/2026 |
| **Sức ép thời gian** (deadline thật, vì sao) | Chưa có hạn riêng |
| **Nấc vào** (`WORKFLOW.md` §8) | L1 — đổi quy tắc nghiệp vụ trong BRD |
| **Hệ bị chạm** | backend (dữ liệu) · app (hiện nhãn ước tính) |
| **Contract đổi?** | Có nếu chọn B: `place-api.md` đổi mô tả `VisitDuration`, không thêm hay bớt field |
| **Feature / mã BRD liên quan** | FL-11, FL-14 · F-GD1-19, F-GD1-34 · BRULE-ATP-19, 39 · AC-ATP-23 |

## 1. Cần gì

Điểm tham quan chưa có thời lượng vẫn được xếp vào lịch có giờ, bằng một mức đặt sẵn theo loại địa điểm và có ghi rõ là ước tính. Mục đích là lịch trải đều hơn trong ngày.

## 2. Vì sao

- **Độ phủ chưa đạt.** AC-F34.5 yêu cầu ít nhất 80% điểm tham quan mỗi điểm đến có thời lượng. Hiện chung là 112/181 (62%), chỉ Hà Nội đạt:

| Điểm đến | Đã có thời lượng | Tỉ lệ | Còn thiếu để đạt 80% |
|---|---|---|---|
| Hà Nội | 24/25 | 96% | 0 |
| Hội An | 19/29 | 66% | 5 |
| TP.HCM | 20/32 | 63% | 6 |
| Đà Nẵng | 17/32 | 53% | 9 |
| Đà Lạt | 17/33 | 52% | 10 |
| Vũng Tàu | 15/30 | 50% | 9 |

- **Lịch hết sớm.** Nơi thiếu thời lượng không được xếp giờ. Lượt EVAL-01 `20261217-1808-lan1` có 42 ngày hết lịch từ 15:00 trở về trước; 27 trong 43 địa điểm bị rớt ở các ngày đó là do thiếu thời lượng.
- **Dồn vào ít nơi.** Trong lượt đó AI chọn nơi thiếu thời lượng 52 lần. Sáu nơi dưới đây chiếm 43 lần; Di San Vô Giá nay đã có số:

| Địa điểm | Số lần AI chọn | Hiện nay |
|---|---|---|
| Phố đi bộ đêm Kỳ đài Quang Trung | 11 | thiếu; gần như đã ngừng hoạt động ([Báo Văn Hóa, 17/04/2026](https://baovanhoa.vn/du-lich/bai-1-tu-tram-hoa-khoe-sac-den-som-no-toi-tan-220121.html)), đề xuất bỏ khỏi dữ liệu |
| Chợ đêm Nguyễn Hoàng | 9 | thiếu |
| Cầu Nguyễn Văn Trỗi | 9 | thiếu |
| Di San Vô Giá | 7 | đã có 60 phút |
| Chợ đêm Helio | 4 | thiếu |
| Cầu Thuận Phước | 3 | thiếu |

- **Không làm:** người dùng vẫn tự nhập thời lượng cho từng nơi ở mục "gợi ý chưa xếp giờ" (BRULE-ATP-39), và buổi tối hay bị trống.

## 3. Thẩm định

| | |
|---|---|
| **TL thẩm định** | Backend, 25/12/2026, rà `travel-backend` `main` `209f5b1` |
| **Người đối trọng** (bắt buộc nếu TL kiêm người đề xuất) | Chờ P5 |
| **Ảnh hưởng cổng M1/M2/M3** | Không gắn cổng. Giúp đạt AC-F34.5 |
| **Ảnh hưởng code backend** | Không cần sửa để nạp: mức đặt sẵn nằm trong tệp dữ liệu, `PlaceFileValidator` nhận nguồn có tên khác "nhập tay" mà không cần đường dẫn |
| **Ảnh hưởng App** | Màn chi tiết địa điểm cần hiện nhãn nguồn. App hiện chỉ đọc `minutes` và `status`, chưa đọc `source` |
| **Ảnh hưởng contract / cascade** | B: `place-api.md` §3.3 đổi mô tả, thêm một `CASC-E`, App cần ACK |
| **Ảnh hưởng Google Play** | Không |

## 4. Phương án

| | Nội dung | Lịch | Công | Rủi ro |
|---|---|---|---|---|
| **A** | Giữ BRULE-ATP-19. Tìm nguồn và nhập tay cho ít nhất 39 nơi để mọi điểm đến đạt 80% | Làm được ngay, không cần duyệt | Tìm nguồn từng nơi | Nơi ít người biết có thể không có nguồn. Vũng Tàu và Đà Lạt có thể vẫn chưa đạt |
| **B** (đề xuất) | Làm A cho nơi khách hay đi trước. Nơi còn lại thuộc loại ở §5.1 thì dùng mức đặt sẵn, ghi nguồn "ước tính theo loại địa điểm". Loại khác vẫn để trống | Phần A làm ngay; phần còn lại chờ duyệt | Như A nhưng ít nơi phải tìm nguồn hơn, thêm việc hiện nhãn ở App | Số ước tính có thể lệch thực tế, làm giờ các nơi sau lệch theo. Giảm bằng nhãn ước tính, và người dùng sửa được giờ |
| **C** | Backend tự gán một mức cho mọi nơi thiếu thời lượng | Chờ duyệt | Sửa bộ xếp giờ và test | Lệch nhiều: nhóm không rõ loại đang từ 10 đến 180 phút. Nơi không đáng đi cũng được đưa vào lịch |

## 5. Chi tiết phương án B

### 5.1 Mức đặt sẵn

Lấy trung vị của các nơi cùng loại đã có thời lượng, làm tròn tới 15 phút. Loại được chia tạm theo tên địa điểm; khi nhập phải có người xem lại từng nơi.

| Loại | Nơi đã có số | Khoảng | Trung vị | Mức đề xuất | Nơi đang thiếu |
|---|---|---|---|---|---|
| Bảo tàng, phòng trưng bày | 24 | 30–150 phút | 90 | **90 phút** | 7 |
| Chùa, đền, nhà thờ, hội quán | 27 | 20–120 phút | 45 | **45 phút** | 11 |
| Công viên, vườn, hồ | 13 | 30–240 phút | 90 | **90 phút** | 3 |
| Bãi biển | 8 | 45–120 phút | 82,5 | **90 phút** | 2 |
| Cầu | 2 | 30 phút | 30 | **30 phút** | 7 |
| Chợ | 3 | 60–90 phút | 60 | **60 phút** | 1 |
| Chợ đêm, phố đi bộ | 1 | 45 phút | — | Không đặt sẵn: chỉ có 1 mẫu, tìm nguồn riêng | 3 |
| Loại khác | 34 | 10–180 phút | 60 | Không đặt sẵn: chênh lệch quá lớn | 35 |

### 5.2 Quy tắc dùng

1. Có nguồn riêng thì luôn dùng số của nguồn, không dùng mức đặt sẵn.
2. Mức đặt sẵn ghi vào tệp dữ liệu, `source.name` = "ước tính theo loại địa điểm". Hệ thống không tự tính lúc chạy, AI không được đưa ra thời lượng.
3. Không ghi "nhập tay" cho số ước tính, để phân biệt với số có nguồn.
4. Độ phủ 80% của AC-F34.5: đề xuất chỉ đếm nơi có nguồn, không đếm nơi dùng mức đặt sẵn (§7 Q2).
5. Nơi không phải điểm tham quan thật (tour, câu lạc bộ, quán) thì xem lại loại hoặc bỏ khỏi dữ liệu, không gán mức.

### 5.3 Kết quả dự kiến

Mức đặt sẵn áp được cho 31 nơi. Cộng 2 chợ đêm tìm nguồn riêng và bỏ Phố đi bộ đêm Kỳ đài Quang Trung khỏi dữ liệu, số điểm tham quan có thời lượng từ 112/181 (62%) lên 145/180 (81%). Đà Lạt vẫn khoảng 64% và Vũng Tàu khoảng 77%, cần tìm nguồn thêm.

Phiếu này chỉ giúp địa điểm không bị rớt khỏi lịch. Lấp khoảng trống cuối ngày là TASK-104. AI đưa địa điểm dự phòng trùng là phiếu khác. Mức giảm số ngày hết sớm chưa đo; đo bằng EVAL-01 sau khi nạp dữ liệu.

### 5.4 Bổ sung 31/12/2026: quán ăn và chỗ ở (TASK-217)

Issue travel-backend 117 mục 6 cần thời lượng cho quán ăn và chỗ ở để thêm vào lịch mà không phải tự chọn số phút. Áp dụng phương án B với các mức dưới đây; đây là mức do đội dự án đặt, chưa có mẫu đo như §5.1.

| Loại | Mức |
|---|---|
| Nhà hàng, quán chưa rõ loại | 60 phút |
| Hải sản | 75 phút |
| Cà phê | 45 phút |
| Ăn vặt, tráng miệng và đồ uống | 30 phút |
| Quán bar | 90 phút |
| Chỗ ở (nhận phòng, cất đồ) | 30 phút |

Quy tắc §5.2 giữ nguyên: chỉ điền nơi đang trống, ghi nhãn "ước tính theo loại địa điểm", không tính lúc chạy. Bộ tạo lịch vẫn dùng giờ ăn, giờ nhận và trả phòng riêng của nó, không dùng số này.

## 6. Câu sửa đề xuất nếu chọn B

| Nơi | Hiện tại | Đề xuất |
|---|---|---|
| BRD BRULE-ATP-19 | "Địa điểm thiếu thời lượng tham quan không được xếp vào lịch có giờ; hệ thống không tự ước tính thời lượng." | "Địa điểm thiếu thời lượng tham quan không được xếp vào lịch có giờ. Thời lượng lấy từ nguồn dữ liệu; nơi không tìm được nguồn thì đội dự án được đặt mức theo loại địa điểm đã duyệt, ghi nhãn ước tính và cho người dùng thấy. Hệ thống và AI không tự ước tính lúc tạo lịch trình." |
| BRD §17 Q-10 | "không có thời lượng mặc định" | "không có thời lượng mặc định do hệ thống tự gán; mức theo loại địa điểm theo CR-012" |
| PRD-GD1 mục ngoài phạm vi, F-GD1-19 (mô tả, AC-F19.3) | Không gán thời lượng mặc định hay ước tính | Không tự gán lúc tạo lịch trình; mức theo loại trong dữ liệu là hợp lệ khi có nhãn ước tính |
| PRD-GD1 AC-F34.5 | Nguồn "nhập tay" | Thêm nguồn "ước tính theo loại địa điểm", không tính vào độ phủ 80% (theo §7 Q2) |
| PRD backend §1, AC-BE-23.5 | "không gán thời lượng mặc định hay ước tính" | Như AC-F19.3 |
| `place-api.md` §3.3 | `minutes` "không có giá trị mặc định hay ước tính" | `source` có thể là "ước tính theo loại địa điểm"; App hiện nhãn này cạnh thời lượng |

BRULE-ATP-39 và AC-ATP-23 giữ nguyên: nơi vẫn thiếu thời lượng thì nằm ở "gợi ý chưa xếp giờ".

## 7. Câu hỏi cho chủ dự án

- **Q1.** Chọn A, B hay C? Đề xuất B. Bình chọn B, Sang đồng ý 25/12/2026.
- **Q2.** Nơi dùng mức đặt sẵn có được tính vào độ phủ 80% không? Đề xuất không, để con số 80% vẫn phản ánh dữ liệu có nguồn.
- **Q3.** Đồng ý các mức ở §5.1 không?

## 8. Kết cục

| | |
|---|---|
| **Phương án chọn** | B |
| **Người quyết · ngày** | Bình và Sang, 25/12/2026 (Bình báo lại). Q2, Q3 theo đề xuất |
| **Delta hồ sơ** | Nếu chọn B: BRD · PRD-GD1 · PRD backend · `place-api.md` + `CASC-E` · phiếu dữ liệu backend · phiếu hiện nhãn ở App |
| **Branch / PR** | `ecosystem/spec/cr-012-thoi-luong-theo-loai` |
| **Đã ghi DECISIONS** | 25/12/2026 |
