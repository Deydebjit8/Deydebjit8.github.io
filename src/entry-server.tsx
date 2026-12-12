import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { RootBoundary } from './components/RootBoundary'

/** Build-time render. scripts/prerender.mjs writes this markup into dist/index.html. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <RootBoundary>
        <App />
      </RootBoundary>
    </StrictMode>,
  )
}
