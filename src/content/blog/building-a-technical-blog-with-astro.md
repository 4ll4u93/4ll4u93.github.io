---
title: Building a technical blog with Astro and GitHub Pages
description: How this blog works, from a Markdown file to a page on GitHub Pages, and why each part was chosen.
date: 2026-12-24
tags: [Astro, GitHub Actions]
---

This blog is a static site. Each post is a Markdown file in Git, with no database and no server to look after. This post walks through the main parts so you can build something similar.

## Why a static site

A post is the same for every reader, so there is no need to generate the page on each visit. Building it once and serving the finished HTML is faster, and leaves far less to break or attack.

GitHub Pages hosts this kind of site for free from a public repository. If the repository is named `username.github.io`, the site is served from `https://username.github.io`.

## Why Astro

GitHub Pages supports Jekyll out of the box, but Jekyll needs Ruby. On a machine that already has Node.js, Astro means one less toolchain to install. Two other things suit a technical blog:

- Pages ship no JavaScript by default. The scripts here are small and written by hand, for things like the terminal on the home page and the copy button.
- Code is highlighted at build time, so readers do not download a highlighting library.

## Checking posts at build time

The metadata at the top of a Markdown file is easy to get wrong: a missing description, a malformed date. Astro lets you declare the structure it must follow:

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

If a post has no `title`, the build stops and names the file. The mistake is caught before it goes live.

## Deploying automatically

When a commit lands on `main`, GitHub Actions builds the site and publishes the result to Pages:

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

The workflow needs the `pages: write` and `id-token: write` permissions. In the repository settings, **Pages → Source** must be set to **GitHub Actions**.

## Writing a new post

What remains is short:

1. Create a `.md` file in `src/content/blog`.
2. Run `npm run dev` to preview it.
3. Commit and push.

Setting `draft: true` keeps an unfinished post out of the published site. In a public repository the file itself is still readable, so anything confidential should stay out of Git altogether.
