import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { ThemeProvider } from '@agenticuix/react'
import Layout from './components/Layout'
import Home from './pages/Home'
import Cars from './pages/Cars'
import { BrandPage, BrandsPage } from './pages/Brands'
import CarDetail from './pages/CarDetail'
import CityPrice from './pages/CityPrice'
import Compare from './pages/Compare'
import OnRoadPrice from './pages/OnRoadPrice'
import { ArticlePage, ArticlesPage } from './pages/Articles'
import PriceChanges from './pages/PriceChanges'
import SalesReport from './pages/SalesReport'
import { GuidePage, GuidesList } from './pages/Guides'
import CarMatch from './pages/tools/CarMatch'
import Ownership from './pages/tools/Ownership'
import EmiTool from './pages/tools/Emi'
import { Login } from './pages/account/Auth'
import Account from './pages/account/Account'
import Admin from './pages/admin/Admin'
import { About, Contact, Privacy } from './pages/Static'
import NotFound from './pages/NotFound'
import { loadAccount } from './lib/store'

void loadAccount()

// Addresses used to look like /#/car/tata-nexon. Links that people saved or shared still open the right page.
const fromOldLink = () => {
  if (!window.location.hash.startsWith('#/')) return
  window.history.replaceState(null, '', window.location.hash.slice(1))
  window.dispatchEvent(new PopStateEvent('popstate'))
}
fromOldLink()
window.addEventListener('hashchange', fromOldLink)

// Every address is a real one, so the web server must answer unknown addresses with index.html (server/nginx.conf).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey={null} accentStorageKey={null} defaultAccent="#0a6fab">
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/brand/:slug" element={<BrandPage />} />
          <Route path="/car/:slug" element={<CarDetail />} />
          <Route path="/car/:slug/price-in/:city" element={<CityPrice />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/compare/:pair" element={<Compare />} />
          <Route path="/on-road-price" element={<OnRoadPrice />} />
          <Route path="/news" element={<ArticlesPage key="news" section="news" />} />
          <Route path="/news/:slug" element={<ArticlePage section="news" />} />
          <Route path="/blog" element={<ArticlesPage key="blog" section="blog" />} />
          <Route path="/blog/:slug" element={<ArticlePage section="blog" />} />
          <Route path="/price-changes" element={<PriceChanges />} />
          <Route path="/sales-report" element={<SalesReport />} />
          <Route path="/guides" element={<GuidesList />} />
          <Route path="/guides/:slug" element={<GuidePage />} />
          <Route path="/tools/car-match" element={<CarMatch />} />
          <Route path="/tools/ownership-cost" element={<Ownership />} />
          <Route path="/tools/emi" element={<EmiTool />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Login />} />
          <Route path="/account" element={<Account />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
