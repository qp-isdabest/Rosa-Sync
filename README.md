# 🌹 RosaSync — Nền Tảng AI Tối Ưu Hóa Điều Phối & Giảm Thiểu Tổn Thất Chuỗi Lạnh Hoa Tươi Xuất Khẩu

> **Đề án tham dự Cuộc thi:** AI in Economics 2026  
> **Đơn vị:** Trường Đại học Sư phạm Kỹ thuật TP. Hồ Chí Minh (HCM-UTE)  
> **Nhóm tác giả:** DORAEMON  

---

<p align="center">
  <img src="public/logo.png" alt="RosaSync Logo" width="128" height="128" style="border-radius: 24px; box-shadow: 0 8px 32px rgba(6, 182, 212, 0.25);" />
</p>

<p align="center">
  <strong>Giải pháp Trí tuệ Nhân tạo hỗ trợ ra quyết định thu hoạch và điều phối xe tải lạnh đa đội xe theo thời gian thực — Tuyến huyết mạch: HTX Hoa Trại Mát (Đà Lạt) ➔ Sân bay Quốc tế Tân Sơn Nhất (SGN) ➔ Thị trường Tokyo Narita (Nhật Bản).</strong>
</p>

<p align="center">
  <a href="#-tổng-quan-đề-án">Tổng Quan</a> •
  <a href="#-cơ-sở-khoa-học--mô-hình-kinh-tế">Mô Hình Khoa Học</a> •
  <a href="#-kiến-trúc-hệ-thống--tính-năng">Tính Năng Cốt Lõi</a> •
  <a href="#-phân-quyền-người-dùng--danh-mục-tài-khoản">Phân Quyền</a> •
  <a href="#-cơ-sở-dữ-liệu-excel-hai-tầng">Cơ Sở Dữ Liệu</a> •
  <a href="#-hướng-dẫn-cài-đặt--khởi-chạy">Cài Đặt</a>
</p>

---

## 👥 Danh Sách Nhóm Nghiên Cứu (Team DORAEMON)

| STT | Họ và Tên | Mã Số Sinh Viên | Vai Trò Đảm Nhiệm Trong Dự Án |
| :---: | :--- | :---: | :--- |
| 1 | **Nguyễn Nhật Lập** | **24132095** | **Trưởng nhóm / Giám đốc điều hành (ADMIN)** — Kiến trúc hệ thống & Mô hình kinh tế |
| 2 | **Phạm Hữu Thọ** | **24132169** | **Điều phối viên Chuỗi lạnh 3PL (COORDINATOR)** — Điều độ xe & Xử lý sự cố |
| 3 | **Lê Đàm Nguyên** | **24110040** | **Kỹ thuật viên Nông trại (FARM_TECH)** — Thị giác máy tính AI & Tiêu chuẩn nụ BSI |
| 4 | **Nguyễn Thành Lâm** | **24132094** | **Chuyên viên Khảo sát & Giám sát (VIEWER)** — Kiểm định chất lượng & Thống kê |
| 5 | **Phan Thế Quân** | **24110050** | **Tài xế Xe lạnh 3PL (GUEST)** — Báo cáo thực địa, Check-in trạm & Đồng bộ vi khí hậu |

---

## 🎯 Tổng Quan Đề Án

### 1. Bối cảnh thực tiễn & Nỗi đau kinh tế (The Economic Problem)
* **Đối tượng nghiên cứu:** Hoa **Lan Hồ Điệp (Phalaenopsis Orchid)** cắt cành phẩm cấp cao tại Đà Lạt, định hướng xuất khẩu sang thị trường khó tính Nhật Bản (Tokyo Narita / Haneda).
* **Nút thắt logistics:** Quãng đường 305 km dọc Quốc lộ 20 từ cao nguyên Đà Lạt xuống đồng bằng TP.HCM phải vượt qua **Đèo Bảo Lộc** và **Đèo Chuối** — những cung đường thường xuyên chịu rủi ro sạt lở, tắc đường và dao động nhiệt độ môi trường lên tới $32^\circ\text{C} - 35^\circ\text{C}$.
* **Hậu quả kinh tế:** Khi dàn lạnh thùng xe trục trặc hoặc kẹt đèo, nhiệt độ thùng nhảy vọt từ $14^\circ\text{C}$ lên $22^\circ\text{C} - 25^\circ\text{C}$. Theo sinh lý thực vật, tốc độ hô hấp tăng vọt, tiêu hao đường dự trữ làm hoa nở sớm hoặc héo rũ, dẫn đến trễ giờ cắt máng (**Cut-off time**) hàng không. Tỷ lệ tổn thất truyền thống lên tới **20% – 35% giá trị lô hàng** (tương đương 40 – 70 triệu VNĐ/chuyến xe).

### 2. Giải pháp RosaSync (The Solution)
RosaSync là nền tảng quản trị chuỗi lạnh tích hợp đa tầng:
1. **Trước vận chuyển:** Ứng dụng AI Vision (YOLOv8-Seg) đánh giá độ nở nụ hoa **BSI (Bud Stage Index)** và quét kiểm dịch bệnh hại theo tiêu chuẩn Bộ NN&PTNT trước khi cấp tem QR.
2. **Trong vận chuyển:** Đồng hồ sinh học **Rosa Clock** liên tục tính toán tổn hao theo hệ số $Q_{10}$; hệ thống giám sát hành trình theo **Trạm Mốc QL20 (Milestones)** khắc phục triệt để vùng mất sóng GPS đường đèo.
3. **Khi đứt gãy chuỗi lạnh:** **AI Decision Engine** kích hoạt tự động, tính toán trade-off tài chính giữa 3 phương án để bảo toàn tối đa **82% – 85% giá trị thương mại** lô hàng.

---

## 🔬 Cơ Sở Khoa Học & Mô Hình Kinh Tế

### 1. Mô hình suy giảm sinh học — Hệ số nhiệt động học $Q_{10}$
Tốc độ hô hấp của hoa Lan Hồ Điệp biến thiên phi tuyến theo nhiệt độ thùng xe. Tốc độ lão hóa tương đối ($\text{Aging Rate Multiplier}$) so với nhiệt độ chuẩn $14^\circ\text{C}$ được xác định:

$$\text{Aging Multiplier} = Q_{10}^{\frac{T_{\text{current}} - T_{\text{ref}}}{10}}$$

*Trong đó:*
* $Q_{10} = 2.2$ (Hệ số nhạy nhiệt độ thực vật cho dòng hoa cao cấp họ *Orchidaceae*).
* $T_{\text{ref}} = 14^\circ\text{C}$ (Nhiệt độ tối ưu bảo quản Lan Hồ Điệp xuất khẩu).
* $T_{\text{current}}$: Nhiệt độ vi khí hậu thực tế đo được từ cảm biến thùng xe.

Khi nhiệt độ tăng lên $22.5^\circ\text{C}$, tốc độ lão hóa tăng **$2.8$ lần**, khiến mỗi giờ kẹt xe làm tiêu hao tương đương gần 3 giờ tuổi thọ cành hoa.

### 2. Thuật toán Lập lịch Ngược (Backward Logistics Scheduling)
Nhằm đảm bảo hoa xuất bến Tân Sơn Nhất đúng giờ bay sang Tokyo Narita lúc 23:00:

$$t_{\text{Harvest}} = t_{\text{Flight}} - \Delta t_{\text{Airport Buffer}} - \Delta t_{\text{Transit}} - \Delta t_{\text{Pass Risk Buffer}} - \Delta t_{\text{Precooling}} - \Delta t_{\text{Packaging}}$$

* Giờ cất cánh ($t_{\text{Flight}}$): `23:00`
* Giờ cắt máng ($t_{\text{Cut-off}}$): `20:00`
* Thời gian xuất phát tối đa: `10:30` sáng tại Đà Lạt
* Thời gian thu hoạch vàng: `06:30` sáng (khi nhiệt độ mô hoa còn mát).

### 3. Ma trận Đánh giá Đánh đổi Kinh tế 3 Phương Án (Trade-off Matrix)

| Tiêu Chí Phân Tích | Phương Án 1 (Giữ lịch cũ) | Phương Án 2 (Đổi bay đêm + Bù lạnh) 🌟 | Phương Án 3 (Hạ bán nội địa) |
| :--- | :---: | :---: | :---: |
| **Chiến lược điều chuyển** | Tiếp tục chạy khi thông đèo | Dừng trạm Madaguôi bù lạnh + Đổi chuyến bay đêm (JL758) | Quay đầu bán xả chợ đầu mối Thủ Đức |
| **Tổn thất sinh học** | 65% (Nở toan, hỏng cánh) | **18% (Bảo quản tối ưu)** | 40% (Mất giá thị trường) |
| **Chi phí phát sinh** | 0 VNĐ | 12.000.000 VNĐ | 5.000.000 VNĐ |
| **Doanh thu xuất khẩu** | 70.000.000 VNĐ | **164.000.000 VNĐ** | 90.000.000 VNĐ |
| **Tỷ lệ bảo toàn giá trị** | 35% | **82% (Khuyến nghị AI)** | 45% |

---

## 🚀 Kiến Trúc Hệ Thống & Tính Năng

```mermaid
graph TD
    A["Vườn Ươm RosaFarm<br/>(Trại Mát, Đà Lạt)"] -->|"AI Vision YOLOv8<br/>BSI Level 2 & Sạch bệnh"| B["Tem QR Lot ID<br/>& Niêm Phong Lạnh"]
    B --> C["Đội Xe Lạnh 3PL<br/>(49C-188.42 · 49C-205.19 · 49C-312.88)"]
    C -->|"Milestones Check-in<br/>9 Trạm Mốc QL20"| D["Bản Đồ Điều Hành Hành Trình<br/>(Không phụ thuộc GPS)"]
    C -->|"Cảm Biến Thùng Xe<br/>Nhiệt Độ & Độ Ẩm"| E["Đồng Hồ Rosa Clock<br/>Mô Hình Q10"]
    D & E --> F{"Phát hiện Sự Cố?<br/>(Nhiệt > 15°C / Trễ đèo)"}
    F -->|"Bình thường"| G["Đến Sân Bay TSN (SGN)<br/>Soi chiếu & Cất cánh Narita"]
    F -->|"Có sự cố"| H["AI Incident Decision Engine"]
    H -->|"So sánh PA1 - PA2 - PA3"| I["Lệnh Điều Phối Ký Duyệt SHA-256"]
    I -->|"Đồng bộ tức thời"| C
    I -->|"Ghi vết toàn vẹn"| J["Cơ Sở Dữ Liệu Excel<br/>rosasync_database.xlsx"]
```

### Các phân hệ chính:
1. **Trung Tâm Điều Hành (Control Tower):**
   * Giám sát đa đội xe (*Multi-Fleet Logistics*): Xe 01 (`49C-188.42`), Xe 02 (`49C-205.19`), Xe 03 (`49C-312.88`).
   * Bản đồ hành trình QL20 tương tác: 9 trạm mốc (Trại Mát ➔ Khe Sanh ➔ Đèo Prenn ➔ Di Linh ➔ Bảo Lộc ➔ Đèo Bảo Lộc ➔ Madaguôi ➔ Dầu Giây ➔ Tân Sơn Nhất).
   * Biểu đồ vi khí hậu thời gian thực (*Live Time-Series Chart*) đồng bộ liên tục từng giây.
2. **Cổng Giám Sát Thu Hoạch (RosaFarm App):**
   * Đánh giá chất lượng nụ hoa (*Bud Stage Index 1-5*).
   * Chẩn đoán bệnh hại thực vật theo chuẩn kiểm dịch xuất khẩu MAFF (Nhật Bản).
   * Cấp và in tem nhãn kiểm định QR Code chuẩn công nghiệp.
3. **Phòng Điều Phối Sự Cố (Incident Decision Room):**
   * Tự động kích hoạt khi tài xế báo SOS hoặc nhiệt độ thùng xe vượt ngưỡng $15^\circ\text{C}$.
   * Cơ chế phê duyệt phương án có chữ ký số điện tử của Admin / Điều phối viên.
4. **Cổng Dữ Liệu Khảo Sát & Kiểm Định (Surveyor Dashboard):**
   * Sổ cái dữ liệu vi khí hậu (*Audit Logs*).
   * Xuất báo cáo dữ liệu định dạng chuẩn Excel/CSV.
   * Cấp chứng thư chuỗi lạnh xuất khẩu Narita.
5. **Cổng Đối Tác Tài Xế 3PL (Driver Portal):**
   * Giao diện tối ưu thao tác trên di động cho bác tài đường đèo.
   * Báo cáo sự cố khẩn cấp (SOS), điều chỉnh nhiệt độ thùng lạnh và check-in trạm mốc.

---

## 🔐 Phân Quyền Người Dùng & Danh Mục Tài Khoản

Hệ thống triển khai phân quyền nghiêm ngặt theo mô hình **RBAC (Role-Based Access Control)**:

| Tên Đăng Nhập | Mật Khẩu | Họ và Tên | Vai Trò (Role) | Chức Năng Cho Phép |
| :--- | :--- | :--- | :--- | :--- |
| `admin` | `admin123` | **Nguyễn Nhật Lập** | **ADMIN** | Toàn quyền kiểm soát, phê duyệt phương án sự cố, quản trị tài chính. |
| `coordinator` | `coord123` | **Phạm Hữu Thọ** | **COORDINATOR** | Điều hành Control Tower, phê duyệt điều phối, gọi tài xế. |
| `farmtech` | `farm123` | **Lê Đàm Nguyên** | **FARM_TECH** | Giám sát vườn thu hoạch RosaFarm, chấm điểm BSI, in tem QR. |
| `viewer` | `view123` | **Nguyễn Thành Lâm** | **VIEWER** | Cổng dữ liệu kiểm định, xuất báo cáo CSV/Excel, cấp chứng thư. |
| `guest` | `guest123` | **Phan Thế Quân** | **GUEST** *(Tài xế 1)* | Quản lý **Xe 01 (`49C-188.42`)**, check-in trạm, báo SOS sự cố. |
| `driver_trong` | `trong123` | **Trần Đình Trọng** | **GUEST** *(Tài xế 2)* | Quản lý **Xe 02 (`49C-205.19`)**, kiểm soát nhiệt độ chặng Dầu Giây. |
| `driver_nam` | `nam123` | **Lê Hoàng Nam** | **GUEST** *(Tài xế 3)* | Quản lý **Xe 03 (`49C-312.88`)**, check-in khâu xếp dỡ Trại Mát. |

---

## 📊 Cơ Sở Dữ Liệu Excel Hai Tầng (Dual-Layer Excel Sync)

Hệ thống lưu trữ và đồng bộ trạng thái thực địa trực tiếp vào tệp `data/rosasync_database.xlsx`:
* **Sheet `Users`:** Hồ sơ danh tính và tài khoản mã hóa của toàn bộ nhân sự và tài xế.
* **Sheet `FleetStatus`:** Quản lý đội xe chuyên dụng (Biển số xe, tài xế, mã chuyến, chuyến bay kết nối, nhiệt độ/độ ẩm trực tiếp, trạm dừng hiện thời).
* **Sheet `FlowerLots`:** Master data lô hoa Lan Hồ Điệp (Số lượng cành, BSI level, chủ vườn, giá trị hợp đồng).
* **Sheet `SystemState`:** Bảng trạng thái vận hành thời gian thực lưu trữ đầy đủ tham số vi khí hậu và kịch bản điều phối.
* **Sheet `IncidentLogs`:** Nhật ký kiểm toán (*Audit Trail*) ghi lại từng hành động phê duyệt, báo cáo từ tài xế với mốc thời gian chi tiết.

> [!NOTE]
> **Cơ chế Chống Khóa Tệp (File-Lock Resilience):** Khi người dùng mở tệp `rosasync_database.xlsx` bằng Microsoft Excel trên Windows, hệ điều hành sẽ khóa ghi (`EBUSY`). RosaSync tự động chuyển hướng ghi vào tệp đồng bộ trực tiếp `data/rosasync_database_live.xlsx` mà không làm gián đoạn hệ thống.

---

## 💻 Hướng Dẫn Cài Đặt & Khởi Chạy

### Yêu cầu hệ thống:
* **Node.js:** Phiên bản 18.x trở lên (khuyến nghị 20.x LTS hoặc 22.x).
* **Trình quản lý gói:** `npm`, `yarn` hoặc `pnpm`.

### Các bước cài đặt:

1. **Clone repository về máy cục bộ:**
   ```bash
   git clone https://github.com/qpisdabest/Rosa-Sync.git
   cd Rosa-Sync
   ```

2. **Cài đặt các gói phụ thuộc (Dependencies):**
   ```bash
   npm install
   ```

3. **Khởi chạy máy chủ phát triển (Development Server):**
   ```bash
   npm run dev
   ```

4. **Truy cập hệ thống:**
   * Mở trình duyệt tại: [http://localhost:3000](http://localhost:3000)
   * Sử dụng danh mục tài khoản ở bảng trên để đăng nhập trải nghiệm các vai trò khác nhau.

5. **Kiểm tra biên dịch Type-safety:**
   ```bash
   npx tsc --noEmit
   ```

---

## 🛠️ Ngăn Xếp Công Nghệ (Tech Stack)

* **Khung ứng dụng:** [Next.js](https://nextjs.org/) (App Router, React 19, Turbopack)
* **Ngôn ngữ:** [TypeScript](https://www.typescriptlang.org/) (100% Type-safe)
* **Tạo kiểu & Giao diện:** [Tailwind CSS](https://tailwindcss.com/) & [Lucide Icons](https://lucide.dev/)
* **Biểu đồ thời gian thực:** [Recharts](https://recharts.org/) (Real-time Area & Line Charts)
* **Xử lý bảng tính & CSDL:** [SheetJS (xlsx)](https://sheetjs.com/)
* **Trí tuệ Nhân tạo:** Gemini AI / Decision Engine Rule-based Algorithm

---

## 📜 Bản Quyền & Trích Dẫn Đề Án

Đề án được xây dựng và phát triển bởi **Team DORAEMON — Trường Đại học Sư phạm Kỹ thuật TP.HCM** phục vụ nghiên cứu và tranh tài tại cuộc thi **AI in Economics 2026**.

Mọi sao chép hoặc trích dẫn dữ liệu vui lòng ghi rõ nguồn:  
*DORAEMON (2026). RosaSync: Nền Tảng AI Tối Ưu Hóa Điều Phối & Giảm Thiểu Tổn Thất Chuỗi Lạnh Hoa Tươi Xuất Khẩu (Lan Hồ Điệp Đà Lạt ➔ Tokyo). Cuộc thi AI in Economics 2026, HCM-UTE.*
