import { setVisitor, track } from './analytics'
import { useDB, update } from './store'

const HI: Record<string, string> = {
  Home: 'होम',
  'New cars': 'नई कारें',
  Brands: 'ब्रांड',
  Compare: 'तुलना',
  'On-road price': 'ऑन-रोड कीमत',
  News: 'खबरें',
  Blog: 'ब्लॉग',
  'From the blog': 'ब्लॉग से',
  'Sales report': 'सेल्स रिपोर्ट',
  Guides: 'गाइड',
  Tools: 'टूल्स',
  'Car Match': 'कार मैच',
  'EMI calculator': 'EMI कैलकुलेटर',
  'Ownership cost': 'खर्च कैलकुलेटर',
  'Sign in': 'लॉग इन',
  'My Garage': 'मेरा गैराज',
  Search: 'खोजें',
  'Search cars, brands…': 'कार या ब्रांड खोजें…',
  'Find your car': 'अपनी कार खोजें',
  Budget: 'बजट',
  Fuel: 'फ्यूल',
  Brand: 'ब्रांड',
  'Body type': 'बॉडी टाइप',
  'Show cars': 'कारें दिखाएं',
  'Just launched': 'अभी लॉन्च हुईं',
  Upcoming: 'आने वाली',
  'Popular comparisons': 'लोकप्रिय तुलना',
  'Latest news': 'ताज़ा खबरें',
  'All brands': 'सभी ब्रांड',
  'View all': 'सभी देखें',
  'Ex-showroom': 'एक्स-शोरूम',
  'On-road': 'ऑन-रोड',
  onwards: 'से शुरू',
  'Book test drive': 'टेस्ट ड्राइव बुक करें',
  'Get best price': 'बेस्ट प्राइस पाएं',
  'WhatsApp us': 'WhatsApp करें',
  Variants: 'वेरिएंट',
  Specifications: 'स्पेसिफिकेशन',
  Colours: 'रंग',
  'Real mileage': 'असली माइलेज',
  Verdict: 'हमारी राय',
  'Select state': 'राज्य चुनें',
  About: 'हमारे बारे में',
  Contact: 'संपर्क',
  Privacy: 'प्राइवेसी',
  'Price changes': 'कीमत में बदलाव',
  Admin: 'एडमिन',
  'Best cars': 'बेस्ट कारें',
  Shortlist: 'शॉर्टलिस्ट',
  Saved: 'सेव किया',
}

export function useT() {
  const lang = useDB((d) => d.lang)
  return (s: string) => (lang === 'hi' ? HI[s] ?? s : s)
}

export const useLang = () => useDB((d) => d.lang)
export const setLang = (l: 'en' | 'hi') => {
  setVisitor({ site_language: l })
  track('select_language', { language: l })
  update((d) => void (d.lang = l))
}
