import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const wpTarget = env.VITE_WP_PROXY_TARGET || 'http://localhost'

  const proxy = {
    '/wp-json': {
      target: wpTarget,
      changeOrigin: true,
    },
    '/wp-content': {
      target: wpTarget,
      changeOrigin: true,
    },
  }

  return {
    plugins: [react()],
    server: {
      proxy,
    },
    preview: {
      proxy,
    },
  }
})
