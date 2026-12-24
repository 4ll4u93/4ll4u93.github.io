import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/site';

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [sitemap()],
  redirects: {
    '/blog/dung-blog-bang-astro-va-github-pages/': '/blog/',
    '/blog/building-a-technical-blog-with-astro/': '/blog/',
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
});
