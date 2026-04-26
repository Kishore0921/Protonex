import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { StageProvider } from './context/StageContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StageProvider>
      <App />
    </StageProvider>
  </StrictMode>,
)
