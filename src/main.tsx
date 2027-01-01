import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { startAnalytics } from './lib/analytics'
import { getDB, loadAccount } from './lib/store'

void loadAccount()

// Addresses used to look like /#/car/tata-nexon. Links that people saved or shared still open the right page.
const fromOldLink = () => {
  if (!window.location.hash.startsWith('#/')) return
  window.history.replaceState(null, '', window.location.hash.slice(1))
  window.dispatchEvent(new PopStateEvent('popstate'))
}
fromOldLink()
window.addEventListener('hashchange', fromOldLink)

const { user, stateCode, lang } = getDB()
startAnalytics({ signedIn: !!user, admin: user?.role === 'admin', state: stateCode, lang })

// The server sends most pages ready to read (src/prerender.tsx). This takes over from that HTML and shows the visitor's own state, shortlist and language.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
