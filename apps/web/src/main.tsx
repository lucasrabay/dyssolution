import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App.tsx'
import './ui/styles.css'

// `?check=1` opens the core pair's estimator check instead of the app. It is
// loaded on demand, so the app itself does not carry the gaze estimators.
const EstimatorCheck = lazy(() => import('./features/session/EstimatorCheck.tsx'))
const showCheck = new URLSearchParams(window.location.search).get('check') === '1'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showCheck ? (
      <Suspense fallback={null}>
        <EstimatorCheck />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
