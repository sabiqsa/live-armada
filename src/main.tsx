import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/pt-sans/400.css'
import '@fontsource/pt-sans/700.css'
import '@/styles/index.css'
import '@/styles/global.scss'
import { App } from '@/app/App'

const root = document.getElementById('root')
if (!root) throw new Error('Elemen #root tidak ditemukan di index.html')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
