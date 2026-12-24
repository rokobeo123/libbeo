import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function prefixPublicAssets(base: string): Plugin {
  const normalized = base.endsWith('/') ? base : `${base}/`;
  const rewrite = (code: string) =>
    code.replace(
      /(["'(`])\/(images|audio|videos|fonts)\//g,
      (_m, prefix: string, dir: string) => `${prefix}${normalized}${dir}/`
    );

  return {
    name: 'prefix-public-assets',
    enforce: 'pre',
    transformIndexHtml(html) {
      return normalized === '/' ? html : rewrite(html);
    },
    transform(code, id) {
      if (normalized === '/') return null;
      if (id.includes('node_modules')) return null;
      if (!/\.(tsx?|jsx?|css)$/.test(id)) return null;
      const next = rewrite(code);
      return next === code ? null : { code: next, map: null };
    },
  };
}

const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
  plugins: [react(), prefixPublicAssets(base)],
  build: { target: 'es2022' },
});
