import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
/*export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
})
*/

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'https://apis.allsoft.co', changeOrigin: true },
    },
  },
  //test: { environment: 'jsdom', globals: true },
});