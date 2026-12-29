import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The browser sees one origin, so the session cookie works without CORS. xfwd passes on the visitor's IP address.
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', xfwd: true } } },
});
