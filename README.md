# 4ll4u93.github.io

Personal site and technical blog, built with [Astro](https://astro.build) and hosted on GitHub Pages: <https://4ll4u93.github.io>

```sh
npm install
npm run dev      # preview at http://localhost:4321, drafts included
npm run check    # type check
npm run build    # production build in dist/
```

- Profile, experience, skills and certificates: `src/site.ts`
- Badges: `public/badges`, named in `src/site.ts`. They are trademarks of their issuers.
- Certificate scans: `src/assets/certificates/<id>.png` (or jpg, webp), using the `id` from `src/site.ts`
- Posts: `src/content/blog/*.md`; the file name becomes the address
- Colours and type: `src/styles/global.css`

Pushing to `main` deploys the site.

> This repository is public. `draft: true` hides a post from the site, but the file can still be read here.
