/** Reels from the Motor Cosmo channel. Covers are the channel's own, saved in public/reels. */
export interface Reel {
  code: string
  title: string
  views: string
  slugs: string[]
}

/** View counts as shown on Instagram on 22 December 2026. */
export const REELS: Reel[] = [
  { code: 'DgxRe_4SiO7', title: '₹23 lakh ki 7-seater EV: Tomahawk vs XEV 9S', views: '71.2K views', slugs: ['mahindra-xev-9e'] },
  { code: 'DhLPQe7y55I', title: '4 compact SUV, 6 points: Nexon, Brezza, Venue, XUV 3XO', views: '54.4K views', slugs: ['tata-nexon', 'maruti-brezza'] },
  { code: 'DhIdl_vI2GJ', title: 'Creta ya Seltos: zyada kaun deta hai?', views: '50.7K views', slugs: ['hyundai-creta', 'kia-seltos'] },
  { code: 'DhF2B-Oy2Ma', title: 'Roz 5 km? Diesel mein DPF light kyun aati hai', views: '18.6K views', slugs: ['tata-nexon'] },
  { code: 'Dghw5KPJ4aB', title: 'Combat ya Fortuner?', views: '11.5K views', slugs: ['toyota-fortuner'] },
  { code: 'DgnGJOoO-1t', title: 'XUV 3XO: kaunsa variant lein?', views: '10.8K views', slugs: ['mahindra-xuv-3xo'] },
  { code: 'DhNyMAUSD-e', title: 'Brezza ya Venue: extra kismein?', views: '3.9K views', slugs: ['maruti-brezza', 'hyundai-venue'] },
  { code: 'Dg-Lv3Qy-rd', title: '₹18 lakh, kaunsi EV? Nexon, Curvv, Windsor', views: '2.7K views', slugs: ['tata-nexon-ev', 'mg-windsor-ev'] },
  { code: 'DhAu34kym7r', title: 'Tumhari salary, kaunsi car?', views: '2.6K views', slugs: ['maruti-swift', 'hyundai-creta'] },
  { code: 'Dgz5aRcya4B', title: '₹20 lakh: EV ya hybrid?', views: '2.1K views', slugs: ['maruti-e-vitara', 'maruti-grand-vitara'] },
  { code: 'Dg3Bl1PIrUU', title: 'Nexon: EV ya CNG?', views: '2.1K views', slugs: ['tata-nexon-ev', 'tata-nexon'] },
  { code: 'DhH04WhSv-z', title: 'Mahindra Beacon: kya pakka, kya nahi?', views: '2.1K views', slugs: ['mahindra-xev-9e'] },
  { code: 'Dg7dSjrSAqs', title: '₹24 lakh 7-seater: Hycross ya XEV 9S?', views: '1.8K views', slugs: ['toyota-innova-hycross'] },
]

export const reelUrl = (code: string) => `https://www.instagram.com/reel/${code}/`
export const reelCover = (code: string) => `/reels/${code}.webp`
