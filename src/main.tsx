import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// The two font stylesheets are preloaded in index.html so they never block
// first paint; this makes each one a stylesheet now that the page is parsed
// (site-gates G2-1). The usual inline onload handler is not an option here:
// the page's Content Security Policy allows no inline script.
for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="style"]')) link.rel = 'stylesheet'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
