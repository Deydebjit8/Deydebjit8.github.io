import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { RootBoundary } from './components/RootBoundary'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <RootBoundary>
      <App />
    </RootBoundary>
  </StrictMode>
)

// The production build ships with the page already drawn into #root (scripts/prerender.mjs): attach to it.
// The dev server sends an empty #root, so there the page is rendered from scratch.
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)
