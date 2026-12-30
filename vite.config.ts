import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' يجعل الملفات نسبية، فيعمل الموقع على أي استضافة أو مسار فرعي (GitHub Pages مثلاً)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
