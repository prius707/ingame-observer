import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted fonts (no third-party requests): Archivo variable (weight +
// width axes) for everything, Instrument Serif italic for quotes, IBM Plex
// Mono for broadcast-style labels.
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import App from './App.tsx'
import { DISCORD_INVITE } from './data'
import { stripBase } from './paths'

/** /discord is a static redirect page; if the SPA still loads, bounce out. */
function redirectDiscordIfNeeded() {
  const path = stripBase(window.location.pathname).replace(/\/+$/, '') || '/'
  if (path !== '/discord') return false
  window.location.replace(DISCORD_INVITE)
  return true
}

if (!redirectDiscordIfNeeded()) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
