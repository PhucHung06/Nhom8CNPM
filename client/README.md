# 💻 BlueMoon Frontend (`client/`)

Giao diện web SPA cho **Hệ thống Quản lý Chung cư BlueMoon v1.0** (Nhóm 8 — IT3180, SoICT, HUST).

> Xem tài liệu tổng quan dự án, phân công thành viên, kiến trúc Backend và hướng dẫn khởi chạy toàn bộ hệ thống tại [../README.md](../README.md).

## 🛠️ Công nghệ sử dụng

- **React 19** + **Vite 8** (`@vitejs/plugin-react`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router v7** (`react-router-dom`)
- **Axios v1** (tự động gắn Bearer JWT token, timeout 60s hỗ trợ cold-start backend trên Render)
- **Lucide React** & **Framer Motion**

## ⚙️ Cấu hình môi trường

Sao chép `.env.example` thành `.env` (khi chạy local trỏ vào backend khác mặc định):

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

## 🚀 Lệnh thường dùng

```bash
# Cài đặt dependencies
npm install

# Chạy môi trường phát triển (http://localhost:5173)
npm run dev

# Kiểm tra lint (ESLint)
npm run lint

# Build bản production ra thư mục dist/
npm run build

# Xem trước bản build local
npm run preview
```

## ☁️ Triển khai (Deploy)

- **Firebase Hosting:** Cấu hình tại [firebase.json](./firebase.json) (public dir: `dist`, SPA rewrite `** -> /index.html`). Tự động build & deploy khi push lên nhánh `main` qua GitHub Actions ([../.github/workflows/cd.yml](../.github/workflows/cd.yml)) sử dụng secret `VITE_API_BASE_URL`, `FIREBASE_SERVICE_ACCOUNT`, `FIREBASE_PROJECT_ID`.
- **Render Static (dự phòng):** Đã khai báo trong [../render.yaml](../render.yaml).
