import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './css/general.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { TimelineProvider } from './context/TimelineContext.jsx'
import { FollowProvider } from './context/FollowContext.jsx'
import { SavedProvider } from './context/SavedContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <TimelineProvider>
            <FollowProvider>
              <SavedProvider>
                <App />
              </SavedProvider>
            </FollowProvider>
          </TimelineProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
