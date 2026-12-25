import '@fontsource/cinzel/latin-600.css'
import './index.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

// Development tool only. The production build does not contain it.
const CardPreview = import.meta.env.DEV ? lazy(() => import('./dev/CardPreview')) : null
const showPreview = new URLSearchParams(location.search).get('preview') === 'cards'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {CardPreview && showPreview ? (
      <Suspense>
        <CardPreview />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
