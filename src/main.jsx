import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './virtual-readers.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)