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
    enforce: 'post',
    transformIndexHtml(html) {
      return normalized === '/' ? html : rewrite(html);
    },
    generateBundle(_options, bundle) {
      if (normalized === '/') return;
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'chunk') {
          chunk.code = rewrite(chunk.code);
        } else if (chunk.type === 'asset' && typeof chunk.source === 'string') {
          chunk.source = rewrite(chunk.source);
        }
      }
    },
  };
}

const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
  plugins: [react(), prefixPublicAssets(base)],
  build: { target: 'es2022' },
});
