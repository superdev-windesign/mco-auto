import { ThemeProvider } from '@agenticuix/react'
import { Route, Routes } from 'react-router-dom'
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

/** Every page of the site. The browser (main.tsx) and the page builder (prerender.tsx) both render this, inside a router. */
export default function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey={null} accentStorageKey={null} defaultAccent="#0a6fab">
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
    </ThemeProvider>
  )
}
