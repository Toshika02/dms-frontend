import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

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
      "/api": { target: "https://apis.allsoft.co", changeOrigin: true },
      "/files": {
        target: "https://allsoft-consulting.s3.ap-south-1.amazonaws.com",
        changeOrigin: true, // sends S3's Host header, which the signature requires
        rewrite: (p) => p.replace(/^\/files/, ""),
      },
    },
  },
  //test: { environment: 'jsdom', globals: true },
});
