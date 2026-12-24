---
title: Dựng blog kỹ thuật bằng Astro và GitHub Pages
description: Cách blog này hoạt động, từ một file Markdown đến trang web chạy trên GitHub Pages, và lý do chọn từng phần.
date: 2026-12-24
tags: [Astro, GitHub Actions]
---

Blog này là một trang tĩnh. Mỗi bài là một file Markdown nằm trong Git, không có cơ sở dữ liệu và không có máy chủ phải trông. Bài này đi qua các phần chính để bạn có thể tự dựng một trang tương tự.

## Vì sao là trang tĩnh

Một bài viết không đổi theo từng người đọc, nên không cần tạo lại trang ở mỗi lượt truy cập. Build một lần rồi phục vụ file HTML có sẵn sẽ nhanh hơn, và cũng bớt đi nhiều thứ có thể hỏng.

GitHub Pages lưu trữ loại trang này miễn phí cho repo công khai. Nếu repo có tên dạng `username.github.io`, trang sẽ nằm ngay ở `https://username.github.io`.

## Vì sao là Astro

GitHub Pages hỗ trợ sẵn Jekyll, nhưng Jekyll cần Ruby. Với máy đã có Node.js, Astro bớt được một bộ công cụ phải cài. Ngoài ra còn hai điểm hợp với blog kỹ thuật:

- Mặc định trang không gửi JavaScript xuống trình duyệt. Blog này chỉ có vài đoạn nhỏ cho nút đổi màu nền và nút sao chép code.
- Code được tô màu lúc build, nên người đọc không phải tải thêm thư viện.

## Kiểm tra bài viết ngay lúc build

Phần thông tin ở đầu mỗi file Markdown rất dễ viết sai: thiếu mô tả, sai định dạng ngày. Astro cho phép khai báo cấu trúc bắt buộc:

```ts
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});
```

Bài nào thiếu `title` thì build dừng và báo tên file. Lỗi bị chặn trước khi lên mạng, thay vì để người đọc phát hiện.

## Tự động deploy

Khi có commit mới trên nhánh `main`, GitHub Actions build trang rồi đưa kết quả lên Pages:

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: withastro/action@v6

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
    steps:
      - uses: actions/deploy-pages@v5
```

Workflow cần quyền `pages: write` và `id-token: write`. Trong phần cài đặt của repo, mục **Pages → Source** phải chọn **GitHub Actions**; nếu quên bước này, job deploy sẽ báo lỗi dù build thành công.

## Viết một bài mới

Quy trình còn lại khá ngắn:

1. Tạo một file `.md` trong `src/content/blog`.
2. Chạy `npm run dev` để xem thử.
3. Commit rồi push.

Bài đang viết dở thì đặt `draft: true`. Bài đó vẫn hiện khi chạy trên máy nhưng không có mặt trong bản build.
