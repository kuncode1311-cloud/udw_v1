# Trang Giới Thiệu Cá Nhân — Lê Minh Trí

Dự án thực hành môn **Ứng dụng Web**, xây dựng giao diện giới thiệu sinh viên trên nền tảng **React + Vite**, giữ bố cục tinh gọn mặc định của Vite kết hợp các hiệu ứng chuyển động hiện đại, mượt mà trên cả máy tính và điện thoại.

> **Demo trực tuyến (GitHub Pages):** https://kuncode1311-cloud.github.io/udw_v1/

---

## Thông tin sinh viên

| Thuộc tính | Thông tin |
| :--- | :--- |
| **Họ và tên** | Lê Minh Trí |
| **Mã số sinh viên (MSSV)** | `501240045` |
| **Số thứ tự (STT)** | `32` |
| **Lớp** | `CD24CT2` |
| **Ngành học** | Công nghệ thông tin |

---

## Tính năng & Hiệu ứng nổi bật

- **Giữ cấu trúc chuẩn React + Vite:** Giữ khối logo 3D React + Vite ở trung tâm (có hiệu ứng nghiêng 3D theo chuột và logo React xoay phát sáng), kết hợp bố cục 2 cột thông tin phía dưới.
- **Chữ đa sắc lấp lánh & tương tác:** Họ tên hiển thị dải màu cầu vồng chuyển động, sao 4 cánh lấp lánh xung quanh và từng chữ cái nảy mượt khi rê chuột.
- **Viền LED chạy màu tối ưu GPU:** Các thẻ thông tin (`MSSV`, `STT`, `Lớp`, `Ngành`), nút đếm năng lượng và thanh kỹ năng sử dụng viền LED xoay mượt trên nền đặc độ tương phản cao, đảm bảo chữ luôn sắc nét, dễ đọc.
- **Đàn trỏ chuột & render chữ khi cuộn:** Khi mới mở trang giữ gọn nhẹ; khi cuộn chuột xuống hoặc lên, các trỏ chuột nhiều màu bay tới từng mục, gõ nhãn chữ dần kèm thanh terminal mini ở góc dưới trái.
- **Cuộn trang mượt & responsive:** Tích hợp **Lenis** làm mượt cuộn chuột, thanh tiến trình LED phía trên, hai chế độ **Cyber (Tối)** / **Sáng** và giao diện tối ưu cho màn hình điện thoại.
- **Sao chép nhanh & Pháo hoa:** Nhấn vào thẻ `MSSV`, `Lớp` hoặc nút `Chép toàn bộ thông tin` để sao chép nhanh kèm hiệu ứng pháo hoa.

---

## Công nghệ sử dụng

- **React 19** & **Vite 8** — Xây dựng giao diện và đóng gói nhanh với HMR.
- **Motion** — Hiệu ứng nghiêng 3D, lò xo tương tác chữ và thanh tiến trình cuộn.
- **Lenis** — Làm mượt thao tác cuộn bánh xe chuột.
- **Lucide React** — Bộ icon gọn nhẹ, sắc nét.
- **Canvas Confetti** & **HTML5 Canvas** — Hiệu ứng pháo hoa và đàn trỏ chuột bám theo thao tác người dùng.
- **Google Fonts** (`Be Vietnam Pro`, `Space Grotesk`, `JetBrains Mono`) — Hiển thị chuẩn tiếng Việt có dấu.

---

## Hướng dẫn cài đặt và chạy local

Yêu cầu máy đã cài **Node.js** (khuyến nghị phiên bản 18 trở lên).

```bash
# 1. Di chuyển vào thư mục dự án
cd trikun

# 2. Cài đặt các thư viện phụ thuộc
npm install

# 3. Chạy môi trường phát triển (dev server)
npm run dev

# 4. Kiểm tra lỗi mã nguồn với ESLint
npm run lint

# 5. Đóng gói bản build production (thư mục dist/)
npm run build
```

---

## Cấu trúc thư mục chính

```text
trikun/
├── docs/              # Bản build phát hành lên GitHub Pages
├── public/            # Tài nguyên tĩnh (favicon, icons.svg)
├── src/
│   ├── assets/        # Hình ảnh & logo React/Vite
│   ├── App.jsx        # Giao diện chính & Canvas hiệu ứng trỏ chuột
│   ├── App.css        # Style LED, hiệu ứng quét chữ & responsive
│   ├── index.css      # Biến màu Sáng/Tối & cấu hình font chữ
│   └── main.jsx       # Điểm khởi chạy ứng dụng React
├── index.html         # Khai báo thẻ meta & Google Fonts tiếng Việt
├── package.json       # Danh sách thư viện và script chạy dự án
└── vite.config.js     # Cấu hình base path '/udw_v1/' cho GitHub Pages
```
