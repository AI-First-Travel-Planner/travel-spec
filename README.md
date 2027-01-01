<div align="center">

# AI Travel Planner · Đặc tả

**Nguồn đặc tả chung của ứng dụng lập kế hoạch du lịch trong nước bằng AI**

Yêu cầu nghiệp vụ · Hợp đồng API · Quyết định kiến trúc · Thiết kế giao diện

[![Android](https://img.shields.io/badge/App-Flutter-02569B?logo=flutter&logoColor=white)](https://github.com/AI-First-Travel-Planner/travel-connect)
[![Backend](https://img.shields.io/badge/Backend-Spring_Boot-6DB33F?logo=springboot&logoColor=white)](https://github.com/AI-First-Travel-Planner/travel-backend)
[![Hợp đồng API](https://img.shields.io/badge/API-Hợp_đồng-0B5FD3)](afp-ecosystem/api-contracts/registry.md)
[![Quy trình](https://img.shields.io/badge/Quy_trình-SpecFlow-444444)](docs/specflow/WORKFLOW.md)

[Sản phẩm](#sản-phẩm) · [Ba kho mã](#ba-kho-mã) · [Cấu trúc](#cấu-trúc) · [Bắt đầu đọc](#bắt-đầu-đọc) · [Hợp đồng API](#hợp-đồng-api) · [Quyết định kiến trúc](#quyết-định-kiến-trúc) · [Đóng góp](#đóng-góp)

</div>

---

## Sản phẩm

AI Travel Planner (tên trên điện thoại là **Travel Connect**) giúp người dùng đi từ ý tưởng đến một lịch trình từng ngày. Từ điểm đến, ngày đi, ngân sách và sở thích, hệ thống tạo tối đa ba phương án theo ba nhịp đi để người dùng so sánh, chọn và chỉnh sửa.

Ba nguyên tắc xuyên suốt đặc tả:

- **AI đề xuất, người dùng quyết định.** Lịch trình chỉ đổi khi người dùng đồng ý.
- **Chương trình kiểm lại kết quả của AI.** Địa điểm phải có trong dữ liệu. Giờ mở cửa, thời gian di chuyển và chi phí do mã tất định tính.
- **Nói rõ phần còn thiếu.** Dữ liệu chưa có thì ghi "chưa xác định" hoặc "chưa gồm", không thay bằng số 0.

Phạm vi địa lý hiện tại: Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP. Hồ Chí Minh và Vũng Tàu. Ứng dụng đang được hoàn thiện, chưa phát hành trên Google Play.

## Ba kho mã

```mermaid
flowchart LR
    S["travel-spec<br/>yêu cầu, hợp đồng API,<br/>thiết kế"]
    B["travel-backend<br/>máy chủ và AI"]
    A["travel-connect<br/>ứng dụng Android"]
    S -- "ghim bằng submodule" --> B
    S -- "ghim bằng submodule" --> A
    A -- "gọi API theo hợp đồng" --> B
```

| Kho | Vai trò | Công nghệ chính |
|---|---|---|
| **travel-spec** (kho này) | Nguồn yêu cầu và hợp đồng API cho hai kho còn lại | Markdown |
| [travel-backend](https://github.com/AI-First-Travel-Planner/travel-backend) | API, lập lịch bằng AI, dữ liệu địa điểm | Java 21, Spring Boot, PostgreSQL và PostGIS |
| [travel-connect](https://github.com/AI-First-Travel-Planner/travel-connect) | Ứng dụng cho người dùng | Flutter, Riverpod |

Hai kho mã ghim một commit cụ thể của kho này, nên mỗi phiên bản mã luôn đi kèm đúng phiên bản hợp đồng.

## Cấu trúc

```text
travel-spec/
├── Docs-BA/            Nghiệp vụ: BRD, danh sách tính năng, SOW, kế hoạch tổng thể
├── afp-ecosystem/      Phần dùng chung của cả hệ thống
│   ├── prd/              Yêu cầu sản phẩm
│   ├── api-contracts/    Hợp đồng API và sổ đăng ký endpoint
│   ├── ecosystem-adrs/   Quyết định kiến trúc
│   ├── cr/               Phiếu thay đổi yêu cầu
│   └── progress/         Quyết định, trạng thái, thay đổi liên hệ thống
├── afp-backend/        Đặc tả và phiếu công việc của máy chủ
├── afp-app/            Đặc tả và phiếu công việc của ứng dụng
├── afp-design/         Hệ thống thiết kế, đặc tả từng màn, bản xuất hình
└── docs/specflow/      Quy trình làm việc
```

## Bắt đầu đọc

| Bạn muốn | Mở |
|---|---|
| Hiểu bài toán và phạm vi | [BRD](Docs-BA/BRD-ai-travel-planner.md), [Danh sách tính năng](Docs-BA/feature-list.md) |
| Biết phần nào do hệ nào làm | [PRD toàn hệ thống](afp-ecosystem/prd/ECOSYSTEM-PRD.md) |
| Nối hoặc hiện thực một API | [Sổ đăng ký endpoint](afp-ecosystem/api-contracts/registry.md), [Quy ước chung](afp-ecosystem/api-contracts/_conventions.md) |
| Xem thiết kế một màn hình | [Hệ thống thiết kế](afp-design/app/MASTER.md), [Đặc tả từng màn](afp-design/app/pages) |
| Biết vì sao chọn một giải pháp | [Quyết định kiến trúc](#quyết-định-kiến-trúc), [Sổ quyết định](afp-ecosystem/progress/DECISIONS.md) |
| Bắt đầu làm việc trong nhóm | [Quy trình](docs/specflow/WORKFLOW.md), [Hướng dẫn người mới](afp-ecosystem/ONBOARDING-GUIDE.md) |

## Hợp đồng API

Mỗi miền có một tệp hợp đồng. Trạng thái của từng endpoint chỉ ghi ở [`registry.md`](afp-ecosystem/api-contracts/registry.md).

| Nhóm | Hợp đồng |
|---|---|
| Tài khoản và chuyến đi | [account](afp-ecosystem/api-contracts/account-api.md) · [trip](afp-ecosystem/api-contracts/trip-api.md) · [collab](afp-ecosystem/api-contracts/collab-api.md) · [expense](afp-ecosystem/api-contracts/expense-api.md) |
| Lập kế hoạch | [itinerary](afp-ecosystem/api-contracts/itinerary-api.md) · [route](afp-ecosystem/api-contracts/route-api.md) · [place](afp-ecosystem/api-contracts/place-api.md) · [tour](afp-ecosystem/api-contracts/tour-api.md) · [assistant](afp-ecosystem/api-contracts/assistant-api.md) |
| Cộng đồng và liên lạc | [community](afp-ecosystem/api-contracts/community-api.md) · [chat](afp-ecosystem/api-contracts/chat-api.md) · [realtime](afp-ecosystem/api-contracts/realtime-api.md) · [notification](afp-ecosystem/api-contracts/notification-api.md) · [media](afp-ecosystem/api-contracts/media-api.md) |

## Quyết định kiến trúc

Mỗi ADR ghi bối cảnh, các phương án và lý do chọn. Trạng thái hiện hành nằm ở đầu từng tệp.

| Chủ đề | ADR |
|---|---|
| Nền tảng | [E01 Ứng dụng Android](afp-ecosystem/ecosystem-adrs/ADR-E01-android-app-stack.md) · [E02 Máy chủ, cơ sở dữ liệu, hàng đợi](afp-ecosystem/ecosystem-adrs/ADR-E02-backend-stack-db-queue.md) |
| AI và dữ liệu | [E03 Dịch vụ AI](afp-ecosystem/ecosystem-adrs/ADR-E03-ai-adapter-generation-provider-spike.md) · [E04 Dữ liệu địa điểm](afp-ecosystem/ecosystem-adrs/ADR-E04-place-data-sources-verification.md) · [E13 Dự báo thời tiết](afp-ecosystem/ecosystem-adrs/ADR-E13-du-bao-thoi-tiet.md) |
| Tích hợp | [E05 Bản đồ và tuyến đường](afp-ecosystem/ecosystem-adrs/ADR-E05-maps-and-routing.md) · [E06 Đăng nhập](afp-ecosystem/ecosystem-adrs/ADR-E06-identity-google-signin-email.md) · [E07 Bản giả lập dịch vụ ngoài](afp-ecosystem/ecosystem-adrs/ADR-E07-mock-first-integrations.md) · [E11 Kho ảnh](afp-ecosystem/ecosystem-adrs/ADR-E11-kho-anh-cloudinary.md) |
| Thông báo và tin nhắn | [E12 Thông báo đẩy](afp-ecosystem/ecosystem-adrs/ADR-E12-thong-bao-day-fcm.md) · [E14 WebSocket](afp-ecosystem/ecosystem-adrs/ADR-E14-websocket-cho-nhan-rieng.md) |
| Vận hành và phát hành | [E08 Google Play](afp-ecosystem/ecosystem-adrs/ADR-E08-google-play-account-closed-testing.md) · [E09 Giám sát](afp-ecosystem/ecosystem-adrs/ADR-E09-observability-crash-logs-monitoring.md) · [E10 Môi trường, CI/CD, ký ứng dụng](afp-ecosystem/ecosystem-adrs/ADR-E10-environments-cicd-app-signing.md) |

## Đóng góp

Nguyên tắc gốc: **hồ sơ đổi trước, mã đổi sau, và mọi thay đổi đều để lại vết.**

```mermaid
flowchart LR
    Y["Yêu cầu"] --> C["Hợp đồng API<br/>và thiết kế"] --> P["Phiếu công việc"] --> M["Mã nguồn<br/>và kiểm thử"] --> D["Nghiệm thu"]
```

1. Tạo nhánh theo mẫu `{hệ}/{loại}/{mô-tả}`, ví dụ `app/spec/task-021-trip-form`.
2. Commit theo [quy ước tiền tố](docs/specflow/TRACEABILITY.md#4-git). Thay đổi đặc tả nằm ở commit `spec(...)` riêng, không trộn với mã.
3. Mở pull request có tiêu đề bắt đầu bằng `(app)`, `(backend)`, `(ecosystem)`, `(design)` hoặc `(ba)`. Không push thẳng lên `main`.

Những điểm dễ sai:

- **Đổi hợp đồng API** thì tăng phiên bản, ghi lịch sử thay đổi và báo cho hệ bị ảnh hưởng. Thay đổi phá vỡ tương thích phải được hệ đó xác nhận trước khi merge.
- **Phiếu công việc đã hoàn thành thì không sửa.** Cần đổi thì tạo phiếu mới, xem [quy trình thay đổi](docs/specflow/NEW-FEATURE-WORKFLOW.md).
- **Gặp chỗ thiếu hoặc mâu thuẫn thì dừng và hỏi.** Khi các tài liệu không khớp, nguồn đứng trước được ưu tiên: [sổ quyết định](afp-ecosystem/progress/DECISIONS.md), `Docs-BA/`, PRD giai đoạn, hợp đồng API, PRD của từng hệ, phiếu công việc.
- **Không đưa bí mật hay chi phí dự án vào kho này.** Kho đang để công khai.

Chi tiết từng vai trò và người duyệt: [Vai trò](docs/specflow/ROLES-AND-AGENTS.md).
