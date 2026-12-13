import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const wpTarget = env.VITE_WP_PROXY_TARGET || 'http://127.0.0.1:80'


  const proxyConf = {
    target: wpTarget,
    changeOrigin: true,
    secure: false,
    cookieDomainRewrite: 'localhost',
  }


  // const proxy = {
  //   '/wp-json': {
  //     target: wpTarget,
  //     changeOrigin: true,
  //   },
  //   '/wp-content': {
  //     target: wpTarget,
  //     changeOrigin: true,
  //   },
  // }


  const proxy = {
    '/wp-json': proxyConf,
    '/wp-content': proxyConf,
    '/wp-admin': proxyConf,
    '/wp-login.php': proxyConf,
    '/wp-includes': proxyConf,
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
