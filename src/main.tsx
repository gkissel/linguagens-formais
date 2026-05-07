import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app.tsx'
import { FiniteAutomateProvider } from './finite-automate/context'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FiniteAutomateProvider>
      <App />
    </FiniteAutomateProvider>
  </StrictMode>,
)
