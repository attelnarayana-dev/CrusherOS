import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startVoiceInputOverlay } from './voice/VoiceInputOverlay'
import './voice/voice.css'

window.addEventListener('DOMContentLoaded', () => {
  startVoiceInputOverlay()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
