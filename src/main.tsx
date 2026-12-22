import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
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
import { NewsArticle, NewsList, PriceChanges } from './pages/News'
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

// HashRouter keeps every page working on any static host (and inside the preview).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey={null} accentStorageKey={null} defaultAccent="#0a6fab">
    <HashRouter>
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
          <Route path="/news" element={<NewsList />} />
          <Route path="/news/:slug" element={<NewsArticle />} />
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
    </HashRouter>
    </ThemeProvider>
  </StrictMode>,
)
