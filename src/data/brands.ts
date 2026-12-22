export type BrandTier = 'mass' | 'premium' | 'luxury' | 'super'

export interface Brand {
  slug: string
  name: string
  short: string // monogram text for the badge
  color: string
  country: string
  tier: BrandTier
  about: string
}

// Maker logos live in public/brands/<slug>.webp and belong to their owners.
export const BRANDS: Brand[] = [
  { slug: 'maruti-suzuki', name: 'Maruti Suzuki', short: 'MS', color: '#1d4fa3', country: 'India / Japan', tier: 'mass', about: 'India\'s largest carmaker, known for frugal petrol and CNG cars and the widest service network in the country.' },
  { slug: 'tata', name: 'Tata', short: 'TA', color: '#244a8f', country: 'India', tier: 'mass', about: 'Home-grown maker with strong crash-test ratings and the broadest electric range in the mass market.' },
  { slug: 'mahindra', name: 'Mahindra', short: 'MM', color: '#a3141c', country: 'India', tier: 'mass', about: 'SUV specialist, from rugged body-on-frame off-roaders to feature-rich electric SUVs.' },
  { slug: 'hyundai', name: 'Hyundai', short: 'HY', color: '#0a3d7a', country: 'South Korea', tier: 'mass', about: 'Feature-loaded hatchbacks and SUVs with turbo petrol, diesel and DCT options.' },
  { slug: 'kia', name: 'Kia', short: 'KI', color: '#111111', country: 'South Korea', tier: 'mass', about: 'Design-led SUVs and MPVs with premium cabins and long equipment lists.' },
  { slug: 'toyota', name: 'Toyota', short: 'TY', color: '#c4161c', country: 'Japan', tier: 'mass', about: 'Reliability and resale benchmark, with strong-hybrid tech across the range.' },
  { slug: 'honda', name: 'Honda', short: 'HO', color: '#c8102e', country: 'Japan', tier: 'mass', about: 'Refined petrol engines, spacious sedans and a smooth e:HEV hybrid.' },
  { slug: 'skoda', name: 'Skoda', short: 'SK', color: '#0e7a3a', country: 'Czech Republic', tier: 'mass', about: 'European driving dynamics, TSI turbo engines and 5-star rated sedans and SUVs.' },
  { slug: 'volkswagen', name: 'Volkswagen', short: 'VW', color: '#1b3d6d', country: 'Germany', tier: 'mass', about: 'Solid build quality and punchy TSI engines shared with Skoda.' },
  { slug: 'mg', name: 'MG', short: 'MG', color: '#9b1c20', country: 'UK / China', tier: 'mass', about: 'Tech-heavy SUVs and EVs, including battery-as-a-service ownership plans.' },
  { slug: 'renault', name: 'Renault', short: 'RE', color: '#d4a20a', country: 'France', tier: 'mass', about: 'Value-for-money hatchbacks, compact SUVs and a flexible 7-seater.' },
  { slug: 'nissan', name: 'Nissan', short: 'NI', color: '#5c5c5c', country: 'Japan', tier: 'mass', about: 'Compact SUVs focused on space and value.' },
  { slug: 'citroen', name: 'Citroen', short: 'CI', color: '#7a1f2b', country: 'France', tier: 'mass', about: 'Comfort-first suspension tuning and quirky styling.' },
  { slug: 'byd', name: 'BYD', short: 'BY', color: '#2a2a2a', country: 'China', tier: 'premium', about: 'One of the world\'s biggest EV makers, with Blade battery tech.' },
  { slug: 'jeep', name: 'Jeep', short: 'JE', color: '#4b5320', country: 'USA', tier: 'premium', about: 'Off-road-capable SUVs with 4x4 options.' },
  { slug: 'bmw', name: 'BMW', short: 'BM', color: '#1c69d4', country: 'Germany', tier: 'luxury', about: 'Driver-focused luxury sedans and SUVs, many assembled in Chennai.' },
  { slug: 'mercedes-benz', name: 'Mercedes-Benz', short: 'MB', color: '#333333', country: 'Germany', tier: 'luxury', about: 'India\'s best-selling luxury brand, from compact sedans to electric flagships.' },
  { slug: 'audi', name: 'Audi', short: 'AU', color: '#6b6b6b', country: 'Germany', tier: 'luxury', about: 'Quattro all-wheel drive and tech-rich cabins.' },
  { slug: 'volvo', name: 'Volvo', short: 'VO', color: '#2b4c7e', country: 'Sweden', tier: 'luxury', about: 'Safety-first luxury SUVs and EVs.' },
  { slug: 'land-rover', name: 'Land Rover', short: 'LR', color: '#005a2b', country: 'UK', tier: 'luxury', about: 'Luxury off-roaders, from Defender to Range Rover.' },
  { slug: 'porsche', name: 'Porsche', short: 'PO', color: '#8a6d1f', country: 'Germany', tier: 'super', about: 'Sports cars and performance SUVs.' },
  { slug: 'lamborghini', name: 'Lamborghini', short: 'LB', color: '#b38f00', country: 'Italy', tier: 'super', about: 'V8 and V12 hybrid supercars and the Urus super-SUV.' },
  { slug: 'vinfast', name: 'VinFast', short: 'VF', color: '#1464f4', country: 'Vietnam', tier: 'mass', about: 'Electric-only maker with family SUVs and seven-seaters built in Tamil Nadu.' },
  { slug: 'force', name: 'Force', short: 'FO', color: '#c8102e', country: 'India', tier: 'mass', about: 'Pune maker of the Gurkha off-roader and the Urbania people mover.' },
  { slug: 'isuzu', name: 'Isuzu', short: 'IS', color: '#c8102e', country: 'Japan', tier: 'premium', about: 'Diesel pick-ups and SUVs built for hard use.' },
  { slug: 'jsw', name: 'JSW', short: 'JS', color: '#12357a', country: 'India', tier: 'premium', about: 'The JSW group\'s own car brand, selling new-energy SUVs.' },
  { slug: 'tesla', name: 'Tesla', short: 'TE', color: '#cc0000', country: 'USA', tier: 'luxury', about: 'Imported electric cars sold online and through its own showrooms.' },
  { slug: 'lexus', name: 'Lexus', short: 'LX', color: '#1a1a1a', country: 'Japan', tier: 'luxury', about: 'Toyota\'s luxury arm: quiet hybrids with a careful finish.' },
  { slug: 'mini', name: 'Mini', short: 'MI', color: '#1c1c1c', country: 'UK', tier: 'luxury', about: 'Small premium cars with go-kart handling.' },
  { slug: 'jaguar', name: 'Jaguar', short: 'JA', color: '#0b3d2e', country: 'UK', tier: 'luxury', about: 'British luxury name moving to an all-electric range.' },
  { slug: 'denza', name: 'Denza', short: 'DZ', color: '#20302f', country: 'China', tier: 'luxury', about: 'BYD\'s premium electric brand.' },
  { slug: 'bentley', name: 'Bentley', short: 'BE', color: '#1f3d2b', country: 'UK', tier: 'super', about: 'Hand-finished grand tourers and SUVs.' },
  { slug: 'rolls-royce', name: 'Rolls-Royce', short: 'RR', color: '#3a2a5c', country: 'UK', tier: 'super', about: 'The quietest and most bespoke cars on sale.' },
  { slug: 'ferrari', name: 'Ferrari', short: 'FE', color: '#d40000', country: 'Italy', tier: 'super', about: 'Mid-engined and V12 sports cars from Maranello.' },
  { slug: 'aston-martin', name: 'Aston Martin', short: 'AM', color: '#00594f', country: 'UK', tier: 'super', about: 'British grand tourers and the DBX SUV.' },
  { slug: 'maserati', name: 'Maserati', short: 'MA', color: '#0c2340', country: 'Italy', tier: 'super', about: 'Italian grand tourers and SUVs with a sporting edge.' },
  { slug: 'mclaren', name: 'McLaren', short: 'MC', color: '#ff8000', country: 'UK', tier: 'super', about: 'Light, mid-engined supercars from a Formula 1 name.' },
  { slug: 'lotus', name: 'Lotus', short: 'LO', color: '#0f5c3a', country: 'UK', tier: 'super', about: 'From the light Emira to fast electric SUVs.' },
]

export const brandBySlug = (slug: string) => BRANDS.find((b) => b.slug === slug)
