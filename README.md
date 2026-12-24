# Blog

Blog kỹ thuật viết bằng [Astro](https://astro.build), chạy trên GitHub Pages.

```sh
npm install
npm run dev      # xem thử tại http://localhost:4321, có cả bài nháp
npm run check    # kiểm tra kiểu
npm run build    # tạo bản chính thức trong dist/
```

- Thông tin cá nhân và dự án: `src/site.ts`
- Bài viết: `src/content/blog/*.md`, tên file là địa chỉ của bài
- Màu sắc, kiểu chữ: `src/styles/global.css`

Đầu mỗi bài:

```yaml
---
title: Tiêu đề
description: Một câu tóm tắt, hiện ở danh sách bài và kết quả tìm kiếm
date: 2026-01-31
tags: [Docker, Linux]
draft: true # bỏ dòng này khi muốn đăng
---
```

Push lên nhánh `main` là tự deploy. Lần đầu, vào **Settings → Pages → Source** của repo và chọn **GitHub Actions**.

> Repo này công khai: `draft: true` chỉ ẩn bài khỏi trang web, ai cũng đọc được file nháp trong repo. Bài chưa được phép công khai thì đừng commit.
