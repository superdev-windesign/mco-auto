import type { CarModel, FeatureKey } from './cars'
import { variantsOf } from '../lib/calc'
import { lakh } from '../lib/format'
import { mcoScore } from '../lib/score'
import { featureOn } from '../lib/specs'

export interface BestList {
  slug: string
  title: string
  blurb: string
  intro: string
  filter: (c: CarModel) => boolean
  sort?: (a: CarModel, b: CarModel) => number
  metric?: (c: CarModel) => string
}

const live = (c: CarModel) => c.status !== 'upcoming'
const byScore = (a: CarModel, b: CarModel) => mcoScore(b) - mcoScore(a)
const autoAvailable = (c: CarModel) => c.trans.some((t) => t !== 'Manual')

/** Price of the cheapest variant that is confirmed to have a feature. */
const priceWith = (c: CarModel, key: FeatureKey) => variantsOf(c).find((v) => featureOn(c, v, key) === true)?.price ?? Infinity
const autoPrice = (c: CarModel) => variantsOf(c).find((v) => v.trans !== 'Manual')?.price ?? Infinity
/** Some makers publish no figure for a car. */
const claim = (n: number | undefined, unit: string) => (n ? `${n} ${unit}` : 'No claimed figure yet')
const isSuv = (c: CarModel) => c.body === 'suv' || c.body === 'compact-suv'

export const BEST_LISTS: BestList[] = [
  { slug: 'best-cars-under-10-lakh', title: 'Best cars under ₹10 lakh', blurb: 'Hatchbacks, sedans and compact SUVs that start below ₹10 lakh.', intro: 'Every car here starts below ₹10 lakh ex-showroom. We rank them by the Cosmo score, which weighs safety, real-world efficiency, space and value.', filter: (c) => live(c) && c.price[0] <= 10 },
  { slug: 'best-suv-under-15-lakh', title: 'Best SUVs under ₹15 lakh', blurb: 'Compact and mid-size SUVs with the best balance of safety, space and price.', intro: 'SUVs and compact SUVs whose base variant is below ₹15 lakh, ranked by Cosmo score.', filter: (c) => live(c) && (c.body === 'suv' || c.body === 'compact-suv') && c.price[0] <= 15 },
  { slug: 'best-cng-cars', title: 'Best CNG cars', blurb: 'Factory-fitted CNG cars ranked by efficiency and practicality.', intro: 'Factory CNG keeps your warranty intact. These are ranked by claimed CNG efficiency, with Cosmo score as the tie-breaker.', filter: (c) => live(c) && c.fuels.includes('CNG'), sort: (a, b) => (b.mileage.CNG ?? 0) - (a.mileage.CNG ?? 0), metric: (c) => claim(c.mileage.CNG, 'km/kg claimed') },
  { slug: 'best-7-seater-cars', title: 'Best 7-seater cars', blurb: 'MPVs and SUVs with a usable third row.', intro: 'Seven or more seats, ranked by Cosmo score. Check third-row space in person if adults will sit there often.', filter: (c) => live(c) && c.seats >= 7 },
  { slug: 'best-mileage-petrol-cars', title: 'Highest-mileage petrol cars', blurb: 'Petrol and hybrid cars that go furthest on a litre.', intro: 'Ranked by claimed efficiency for petrol and strong-hybrid powertrains.', filter: (c) => live(c) && (c.fuels.includes('Petrol') || c.fuels.includes('Hybrid')) && c.price[0] < 40, sort: (a, b) => Math.max(b.mileage.Hybrid ?? 0, b.mileage.Petrol ?? 0) - Math.max(a.mileage.Hybrid ?? 0, a.mileage.Petrol ?? 0), metric: (c) => `${Math.max(c.mileage.Hybrid ?? 0, c.mileage.Petrol ?? 0)} kmpl claimed` },
  { slug: 'best-family-cars-under-12-lakh', title: 'Best family cars under ₹12 lakh', blurb: 'Safe, roomy cars with big boots for a family of four or five.', intro: 'Five seats or more, at least 300 litres of boot space and six airbags or a 4-star rating, starting below ₹12 lakh.', filter: (c) => live(c) && c.price[0] <= 12 && c.seats >= 5 && c.boot >= 300 && (c.airbags >= 6 || c.ncap >= 4) },
  { slug: 'best-electric-cars', title: 'Best electric cars', blurb: 'EVs ranked by range for the money.', intro: 'Ranked by claimed range per lakh of starting price, so long-range affordable EVs rise to the top.', filter: (c) => live(c) && c.fuels.includes('Electric'), sort: (a, b) => (b.mileage.Electric ?? 0) / b.price[0] - (a.mileage.Electric ?? 0) / a.price[0], metric: (c) => claim(c.mileage.Electric, 'km claimed range') },
  { slug: 'safest-cars-under-15-lakh', title: 'Safest cars under ₹15 lakh', blurb: '5-star crash-tested cars that start below ₹15 lakh.', intro: 'Every car here has a 5-star Global NCAP or Bharat NCAP rating and starts below ₹15 lakh.', filter: (c) => live(c) && c.ncap === 5 && c.price[0] <= 15 },
  { slug: 'best-automatic-cars-under-10-lakh', title: 'Best automatic cars under ₹10 lakh', blurb: 'AMT, CVT, DCT and torque-converter cars for traffic-heavy cities.', intro: 'Cars that offer a two-pedal gearbox and start below ₹10 lakh. The automatic variant will cost more than the base price shown.', filter: (c) => live(c) && autoAvailable(c) && c.price[0] <= 10 },
  { slug: 'best-hybrid-cars', title: 'Best hybrid cars', blurb: 'Strong hybrids that cut fuel bills without range anxiety.', intro: 'Strong-hybrid cars, ranked by claimed efficiency.', filter: (c) => live(c) && Boolean(c.mileage.Hybrid), sort: (a, b) => (b.mileage.Hybrid ?? 0) - (a.mileage.Hybrid ?? 0), metric: (c) => claim(c.mileage.Hybrid, 'kmpl claimed') },
  { slug: 'best-cars-under-8-lakh', title: 'Best cars under ₹8 lakh', blurb: 'First cars and city cars that start below ₹8 lakh.', intro: 'Cars whose base variant is below ₹8 lakh ex-showroom, ranked by Cosmo score. On-road, add roughly 10 to 20% depending on your state.', filter: (c) => live(c) && c.price[0] <= 8 },
  { slug: 'best-cars-under-15-lakh', title: 'Best cars under ₹15 lakh', blurb: 'Hatchbacks, sedans, SUVs and EVs that start below ₹15 lakh.', intro: 'Every body type whose base variant is below ₹15 lakh ex-showroom, ranked by Cosmo score.', filter: (c) => live(c) && c.price[0] <= 15 },
  { slug: 'best-suv-under-10-lakh', title: 'Best SUVs under ₹10 lakh', blurb: 'Compact SUVs you can buy without crossing ₹10 lakh.', intro: 'SUVs and compact SUVs whose base variant is below ₹10 lakh ex-showroom, ranked by Cosmo score.', filter: (c) => live(c) && isSuv(c) && c.price[0] <= 10 },
  { slug: 'best-suv-under-20-lakh', title: 'Best SUVs under ₹20 lakh', blurb: 'Mid-size and seven-seat SUVs that start between ₹10 and ₹20 lakh.', intro: 'SUVs that start between ₹10 lakh and ₹20 lakh ex-showroom, ranked by Cosmo score. For cheaper ones, see the list under ₹10 lakh.', filter: (c) => live(c) && isSuv(c) && c.price[0] > 10 && c.price[0] <= 20 },
  { slug: 'best-diesel-cars', title: 'Best diesel cars', blurb: 'Diesel cars for long highway runs, starting below ₹40 lakh.', intro: 'Diesel makes sense if you drive a lot of highway kilometres. Ranked by claimed diesel mileage.', filter: (c) => live(c) && c.fuels.includes('Diesel') && Boolean(c.mileage.Diesel) && c.price[0] < 40, sort: (a, b) => (b.mileage.Diesel ?? 0) - (a.mileage.Diesel ?? 0), metric: (c) => `${c.mileage.Diesel} kmpl claimed` },
  { slug: 'best-automatic-suv-under-15-lakh', title: 'Best automatic SUVs under ₹15 lakh', blurb: 'SUVs whose automatic variant itself costs less than ₹15 lakh.', intro: 'Here the automatic variant, not just the base car, is below ₹15 lakh ex-showroom. Ranked by Cosmo score.', filter: (c) => live(c) && isSuv(c) && autoPrice(c) <= 15, metric: (c) => `Automatic from ${lakh(autoPrice(c))}` },
  { slug: 'cars-with-sunroof-under-10-lakh', title: 'Cars with a sunroof under ₹10 lakh', blurb: 'The cheapest variants that really come with a sunroof.', intro: 'The variant with the sunroof, not just the base car, is below ₹10 lakh ex-showroom. Cheapest first.', filter: (c) => live(c) && priceWith(c, 'sunroof') <= 10, sort: (a, b) => priceWith(a, 'sunroof') - priceWith(b, 'sunroof'), metric: (c) => `Sunroof from ${lakh(priceWith(c, 'sunroof'))}` },
  { slug: 'cars-with-adas-under-20-lakh', title: 'Cars with ADAS under ₹20 lakh', blurb: 'The cheapest variants with driver-assistance features.', intro: 'The variant with ADAS, not just the base car, is below ₹20 lakh ex-showroom. Cheapest first. Features differ, so check which ones a variant has.', filter: (c) => live(c) && priceWith(c, 'adas') <= 20, sort: (a, b) => priceWith(a, 'adas') - priceWith(b, 'adas'), metric: (c) => `ADAS from ${lakh(priceWith(c, 'adas'))}` },
]

export const sortList = (l: BestList) => l.sort ?? byScore

export interface ArticleGuide {
  slug: string
  title: string
  blurb: string
  group: 'Delivery & buying' | 'Running costs' | 'Real mileage'
  date: string
  sections: { h: string; p: string[] }[]
  tool?: [string, string]
}

export const ARTICLE_GUIDES: ArticleGuide[] = [
  {
    slug: 'car-pdi-checklist', title: 'New car PDI checklist: what to check on delivery day', blurb: 'An interactive 40-point list for delivery day. Your ticks are saved on this device.', group: 'Delivery & buying', date: '2026-11-04',
    sections: [{ h: 'Why do a PDI', p: ['A pre-delivery inspection is your last chance to catch transit damage, an old stock car or missing accessories before the car is registered in your name. Ask the dealer for 30 minutes with the car in daylight, before you make the final payment.'] }],
  },
  {
    slug: 'how-on-road-price-is-calculated', title: 'How on-road price is calculated in India', blurb: 'Ex-showroom, road tax, registration, insurance, TCS and FASTag, explained.', group: 'Delivery & buying', date: '2026-12-31',
    tool: ['Check on-road price', '/on-road-price'],
    sections: [
      { h: 'Ex-showroom price', p: ['This is the price the dealer charges for the car, including GST and compensation cess. Brands publish it, and it is the same across a state in most cases.'] },
      { h: 'Road tax (RTO)', p: ['Each state charges a one-time road tax as a percentage of the ex-showroom price. Rates vary from about 3% in some north-eastern states to over 18% in Karnataka and Telangana for expensive cars. Diesel cars attract extra tax in a few states, and most states waive or reduce road tax for EVs. Karnataka and Kerala now charge it on electric cars too.'] },
      { h: 'Registration and number plate', p: ['A fixed fee for registration, the smart-card RC and the high-security number plate (HSRP). Expect ₹2,500 to ₹4,000.'] },
      { h: 'Insurance', p: ['New cars must carry 3 years of third-party cover plus at least 1 year of own-damage cover. Dealers bundle a policy, but you can buy your own and save.'] },
      { h: 'TCS and FASTag', p: ['Tax collected at source is 1% on cars above ₹10 lakh ex-showroom. You can claim it back when you file your income tax return. FASTag is mandatory and costs about ₹500.'] },
      { h: 'Charges you can question', p: ['Handling charges, compulsory accessory packs and extended warranty are optional. Ask for an itemised quote and remove what you do not want.'] },
    ],
  },
  {
    slug: 'car-loan-tips', title: 'Car loan tips: get a lower EMI without traps', blurb: 'How to lower your car loan EMI: down payment, tenure, flat vs reducing interest rate, and pre-closure charges explained.', group: 'Delivery & buying', date: '2026-10-20',
    tool: ['Open EMI calculator', '/tools/emi'],
    sections: [
      { h: 'Pay at least 20% down', p: ['A bigger down payment lowers both the EMI and the total interest. It also protects you from owing more than the car is worth in the first two years.'] },
      { h: 'Compare reducing-balance rates', p: ['Some offers quote a flat rate, which looks lower but costs more. Always compare the reducing-balance rate (the APR).'] },
      { h: 'Keep tenure at 5 years or less', p: ['A 7-year loan cuts the EMI but adds a lot of interest. If the EMI only works at 7 years, consider a cheaper variant.'] },
      { h: 'Check pre-closure charges', p: ['Floating-rate loans usually have no foreclosure fee. Fixed-rate loans can charge 2% to 5% of the outstanding amount.'] },
    ],
  },
  {
    slug: 'cng-vs-petrol-which-is-cheaper', title: 'CNG vs petrol: which is cheaper over 5 years?', blurb: 'How many km a month you must drive before a CNG car saves money over petrol, with a calculator for your own numbers.', group: 'Running costs', date: '2026-12-28',
    tool: ['Compare in Ownership cost tool', '/tools/ownership-cost'],
    sections: [
      { h: 'The upfront premium', p: ['Factory CNG adds roughly ₹80,000 to ₹1 lakh over the equivalent petrol variant. You also lose some boot space unless the car uses twin cylinders.'] },
      { h: 'Running cost', p: ['At Delhi prices in December 2026 and real-road mileage, CNG costs about ₹3–4.5 per km in a small car, against ₹5.5–7.5 per km for petrol.'] },
      { h: 'Break-even', p: ['At 1,000 km a month, the saving of about ₹2,000–3,500 a month repays the premium in roughly two to four years. Below 500 km a month, petrol may be the simpler choice.'] },
    ],
  },
  {
    slug: 'ev-vs-petrol-5-year-cost', title: 'EV vs petrol SUV: the 5-year cost', blurb: 'When an electric SUV pays back its higher price over petrol: purchase gap, running cost per km and who should buy one.', group: 'Running costs', date: '2026-12-31',
    tool: ['Run your own numbers', '/tools/ownership-cost'],
    sections: [
      { h: 'The gap at purchase', p: ['A compact electric SUV typically costs ₹3–5 lakh more than a comparable petrol automatic. No road tax in many states narrows that gap on the on-road price. Karnataka, Kerala and a few others now charge EVs too, so check your state first.'] },
      { h: 'Running cost', p: ['Home charging at about ₹8–9 per unit works out to roughly ₹1.2–1.5 per km, against ₹7–9 per km for a petrol SUV in city traffic, at Delhi prices in December 2026.'] },
      { h: 'Who should buy an EV', p: ['If you can charge at home and drive more than 1,000 km a month, an EV usually recovers its premium within 4 to 5 years. Without home charging, the maths gets much weaker.'] },
    ],
  },
  {
    slug: 'claimed-vs-real-mileage', title: 'Claimed vs real mileage: why the numbers differ', blurb: 'What ARAI and MIDC mileage figures mean, why real roads give less, and how to read owner reports.', group: 'Real mileage', date: '2026-10-08',
    sections: [
      { h: 'Certified figures', p: ['ARAI (for fuel cars) and MIDC (for EVs) test cars in a lab on a fixed cycle. The numbers are useful for comparing cars, but they rarely match real roads.'] },
      { h: 'What changes the real number', p: ['Traffic, AC use, tyre pressure, load, driving style and terrain all matter. City mileage is typically 25–35% below the claim, and highway mileage is closer to it.'] },
      { h: 'How owner reports work', p: ['Owners submit city and highway figures from their own cars. We approve reports after a basic check and show the average once a car has enough of them.'] },
    ],
  },
]

export interface PdiSection {
  h: string
  items: string[]
}

export const PDI: PdiSection[] = [
  { h: 'Documents', items: ['Invoice matches the variant, colour and price agreed', 'VIN on invoice matches the VIN plate and windscreen', 'Manufacturing month on VIN plate is recent (ideally within 3 months)', 'Insurance policy shows correct name, VIN and engine number', 'Owner\'s manual, service book and warranty card present', 'Temporary registration or RTO receipt in hand'] },
  { h: 'Exterior', items: ['Walk around in daylight and check every panel for dents and scratches', 'Look along each side for colour mismatch (repaint signs)', 'Panel gaps are even on doors, bonnet and boot', 'Windscreen and windows have no chips or cracks', 'All four tyres are the same brand with recent manufacture date (DOT code)', 'Spare wheel, jack and toolkit are present', 'Alloy wheels have no kerb marks'] },
  { h: 'Interior', items: ['Odometer reads under 100 km', 'Seats, roof liner and carpets are clean and undamaged', 'All seat adjustments work, including rear recline if offered', 'Seat belts lock and retract on every seat', 'Plastic covers are only now being removed (not already worn)', 'Number of keys matches what was promised'] },
  { h: 'Electricals & features', items: ['Headlamps, low and high beam, DRLs and fog lamps work', 'Indicators, hazard lights, brake and reverse lights work', 'Touchscreen boots, pairs with your phone and Android Auto / CarPlay connect', 'All speakers play', 'AC cools quickly on all fan speeds, and rear vents blow', 'Power windows, mirrors and sunroof operate smoothly', 'Reversing camera and parking sensors work', 'Horn, wipers and washer work', 'USB and wireless charger work'] },
  { h: 'Under the bonnet', items: ['No oil or coolant leaks under the car', 'Engine oil and coolant at the right level', 'Battery terminals are clean, battery date is recent', 'No unusual noises at idle'] },
  { h: 'Short drive', items: ['Engine starts quickly and idles smoothly', 'Gears shift smoothly (or automatic shifts without jerks)', 'Brakes feel firm and the car stops straight', 'Steering is centred when driving straight', 'No rattles over bumps', 'No warning lights on the cluster after start-up'] },
  { h: 'Accessories & handover', items: ['Accessories paid for are fitted (mats, mud flaps, guards)', 'Floor mats fit and do not obstruct pedals', 'FASTag is stuck and linked to your account'] },
]
