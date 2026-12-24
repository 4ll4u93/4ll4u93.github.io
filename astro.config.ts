import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE, hasPlaceholders } from './src/site';

if (process.env.CI && hasPlaceholders()) {
  throw new Error('src/site.ts vẫn còn thông tin mẫu trong ngoặc vuông hoặc "your-username". Điền xong rồi deploy lại.');
}

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
});
