import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig } from 'vite'

// `npm run dev:phone` serves over https on your network so a phone can use the camera.
export default defineConfig({
  plugins: [react(), ...(process.env.HTTPS === '1' ? [basicSsl()] : [])],
})
