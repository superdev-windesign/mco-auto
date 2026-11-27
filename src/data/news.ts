// Sample editorial content written for the MCO Auto demo. Replace or edit from Admin › News.
export type NewsCat = 'Launch' | 'Price update' | 'Facelift' | 'Sales' | 'EV' | 'Spy shots' | 'Upcoming' | 'Tips'

export interface Article {
  slug: string
  title: string
  date: string // ISO
  cat: NewsCat
  summary: string
  body: string[]
  cars: string[]
  author: string
}

export const SEED_NEWS: Article[] = [
  {
    slug: 'maruti-e-vitara-launched-price-range',
    title: 'Maruti e Vitara launched: prices, battery options and range explained',
    date: '2026-11-26', cat: 'Launch', author: 'MCO Desk',
    summary: 'Maruti\'s first electric SUV arrives with two battery packs and a claimed range of up to 500 km. Here is what each variant gets.',
    body: [
      'Maruti Suzuki has opened the price list for the e Vitara, its first mass-market electric SUV. Two battery packs are on offer, and the larger pack is claimed to cover up to 500 km on a full charge.',
      'Seven airbags are standard across the range. The top trim adds Level-2 driver assistance, a panoramic sunroof and ventilated front seats.',
      'MCO view: the e Vitara\'s real advantage is Maruti\'s service network. If your daily run is under 80 km and you can charge at home, it deserves a test drive against the Creta Electric and BE 6.',
    ],
    cars: ['maruti-e-vitara', 'hyundai-creta-electric', 'mahindra-be-6'],
  },
  {
    slug: 'tata-sierra-returns-variant-guide',
    title: 'Tata Sierra is back: which variant should you buy?',
    date: '2026-11-25', cat: 'Launch', author: 'MCO Desk',
    summary: 'The revived Sierra gets petrol and diesel engines, a 622-litre boot and a triple-screen dashboard. We break down the four trims.',
    body: [
      'The Sierra name returns as a five-seat mid-size SUV with naturally aspirated petrol, turbo petrol and diesel options.',
      'Our pick is the Adventure trim with the diesel automatic. It gets the big touchscreen, six airbags and a powered tailgate without the top trim\'s price jump.',
      'Bookings are open at Tata dealers, and the brand says deliveries start next month.',
    ],
    cars: ['tata-sierra', 'hyundai-creta', 'kia-seltos'],
  },
  {
    slug: 'hyundai-venue-new-gen-first-look',
    title: 'New-generation Hyundai Venue: five things that changed',
    date: '2026-11-24', cat: 'Facelift', author: 'Ritika S.',
    summary: 'Bigger screens, Level-2 ADAS and a more upright design. The Venue grows up to take on the Nexon and Sonet again.',
    body: [
      'Hyundai has updated the Venue with dual 12.3-inch screens, a fresh dashboard and a new set of driver-assistance features.',
      'The 1.2 petrol, 1.0 turbo petrol and 1.5 diesel carry on. The turbo now pairs with a 7-speed DCT and the diesel with a 6-speed torque converter.',
      'Prices have gone up slightly at the base, but the mid trims now include six airbags, a sunroof and rear AC vents.',
    ],
    cars: ['hyundai-venue', 'kia-sonet', 'tata-nexon'],
  },
  {
    slug: 'innova-hycross-price-hike-november',
    title: 'Toyota Innova Hycross gets a price revision this month',
    date: '2026-11-22', cat: 'Price update', author: 'MCO Desk',
    summary: 'The hybrid MPV costs a little more across most trims. Check the new on-road price in your state.',
    body: [
      'Toyota has revised prices of the Innova Hycross. The strong-hybrid variants see the largest change.',
      'The hike is blamed on input costs. The equipment list stays the same.',
      'Use the MCO on-road price tool to see the updated cost with your state\'s road tax and insurance.',
    ],
    cars: ['toyota-innova-hycross', 'kia-carens', 'mahindra-xuv700'],
  },
  {
    slug: 'october-sales-wrap-hatchbacks-still-rule',
    title: 'October sales wrap: hatchbacks still top the chart, SUVs grab the volume',
    date: '2026-11-20', cat: 'Sales', author: 'Aman K.',
    summary: 'A small hatchback was the single best-seller, but SUVs took over half of all sales. See the full MCO sales report.',
    body: [
      'Festive demand kept dealer dispatches strong in October. The best-selling single model was again an affordable Maruti hatchback.',
      'SUVs as a body type accounted for more than half of all passenger-vehicle sales. Compact SUVs below four metres made up the largest slice.',
      'Our Sales Report page has model-wise and brand-wise tables, with year-on-year change for each.',
    ],
    cars: ['maruti-wagon-r', 'maruti-brezza', 'tata-nexon'],
  },
  {
    slug: 'mahindra-be-6-real-range-test',
    title: 'Mahindra BE 6 range: what owners are actually getting',
    date: '2026-11-18', cat: 'EV', author: 'Ritika S.',
    summary: 'Owner reports put city range well above 400 km on the larger battery. Highway range drops as expected above 100 km/h.',
    body: [
      'We collected range reports from BE 6 owners who submitted them on MCO Auto. The larger 79 kWh pack averages around 470 km in mixed city use.',
      'Highway range at a steady 100–110 km/h drops to around 400 km, which is still among the best in the segment.',
      'Add your own EV range report from the car page. It helps other buyers see real numbers, not just certified claims.',
    ],
    cars: ['mahindra-be-6', 'mahindra-xev-9e', 'tata-curvv-ev'],
  },
  {
    slug: 'creta-next-gen-spied-testing',
    title: 'Next-generation Hyundai Creta spotted testing',
    date: '2026-11-16', cat: 'Spy shots', author: 'MCO Desk',
    summary: 'A heavily camouflaged test car hints at a boxier design and a possible hybrid. Launch is still some time away.',
    body: [
      'A test mule believed to be the next Creta was spotted under heavy camouflage. The proportions look squarer, with a flatter bonnet.',
      'Industry reports suggest a hybrid powertrain could join the line-up to fight the Grand Vitara and Hyryder.',
      'We do not expect a launch before 2027. The current Creta remains on sale unchanged.',
    ],
    cars: ['hyundai-creta', 'maruti-grand-vitara', 'toyota-hyryder'],
  },
  {
    slug: 'upcoming-cars-early-2027',
    title: 'Upcoming cars in early 2027: EVs, a hybrid 7-seater and more',
    date: '2026-11-14', cat: 'Upcoming', author: 'Aman K.',
    summary: 'From a compact Hyundai EV to a three-row Maruti hybrid, here are the launches we are watching.',
    body: [
      'Hyundai is expected to bring a locally built compact electric SUV positioned below the Creta Electric.',
      'Maruti is working on a three-row SUV with its strong-hybrid powertrain, aimed at families who want XUV 7XO space with Maruti running costs.',
      'Tata\'s Avinya, a premium EV on a dedicated platform, is planned for later in the year.',
    ],
    cars: ['hyundai-ioniq-p', 'maruti-compact-suv-7', 'tata-avinya'],
  },
  {
    slug: 'cng-vs-petrol-2026',
    title: 'CNG or petrol in 2026? The break-even, in plain numbers',
    date: '2026-11-12', cat: 'Tips', author: 'MCO Desk',
    summary: 'A CNG kit costs about ₹95,000 more. At 1,000 km a month, it pays for itself in roughly two years.',
    body: [
      'CNG is cheaper per kilometre, but the factory kit adds to the purchase price and takes away boot space in most cars.',
      'At 12,000 km a year in the city, a CNG hatchback saves roughly ₹40,000–50,000 a year in fuel versus petrol. The kit premium is recovered in about two years.',
      'Try our Ownership Cost tool to plug in your own running and city fuel prices.',
    ],
    cars: ['maruti-wagon-r', 'tata-punch', 'hyundai-exter'],
  },
  {
    slug: 'skoda-octavia-rs-limited-run',
    title: 'Skoda Octavia RS arrives as a limited run',
    date: '2026-11-10', cat: 'Launch', author: 'Ritika S.',
    summary: 'The 261 bhp sports sedan returns in limited numbers with a 7-speed DSG and a 600-litre boot.',
    body: [
      'Skoda has brought back the Octavia RS as a limited-run import. It uses a 2.0 TSI turbo petrol making 261 bhp.',
      'Ten airbags, adaptive dampers and a 600-litre boot make it a practical performance car.',
      'Only a small number of units are allocated for India, so expect them to sell out fast.',
    ],
    cars: ['skoda-octavia-rs', 'volkswagen-virtus'],
  },
  {
    slug: 'nexon-price-cut-diesel',
    title: 'Tata Nexon diesel variants get cheaper',
    date: '2026-11-08', cat: 'Price update', author: 'MCO Desk',
    summary: 'Select diesel trims of the Nexon see a price drop. Here are the trims that changed.',
    body: [
      'Tata has cut prices of select Nexon diesel variants. The change applies to the Creative and Fearless trims.',
      'Petrol and CNG prices stay the same.',
      'If you saved a search on MCO Auto with a budget alert, you would have been notified about this drop.',
    ],
    cars: ['tata-nexon', 'mahindra-xuv-3xo', 'kia-sonet'],
  },
  {
    slug: 'thar-roxx-waiting-period',
    title: 'Thar Roxx waiting period: city-wise snapshot',
    date: '2026-11-06', cat: 'Tips', author: 'Aman K.',
    summary: 'Diesel automatic 4x4 variants still have the longest wait. Petrol variants are easier to get.',
    body: [
      'Demand for the five-door Thar remains high. The diesel 4x4 automatic has the longest waiting period in most metros.',
      'The petrol automatic and rear-wheel-drive diesel manual are the quickest to get.',
      'Book a test drive from the car page to get a dealer call-back with current availability.',
    ],
    cars: ['mahindra-thar-roxx', 'mahindra-thar', 'maruti-jimny'],
  },
  {
    slug: 'pdi-checklist-why-it-matters',
    title: 'Taking delivery soon? Do this 20-minute PDI first',
    date: '2026-11-04', cat: 'Tips', author: 'MCO Desk',
    summary: 'Check the VIN, odometer, paint and every electric before you sign. Our interactive checklist makes it easy.',
    body: [
      'A pre-delivery inspection (PDI) lets you catch transit damage or a mismatched car before it is registered in your name.',
      'Check the manufacturing month on the VIN plate, make sure the odometer reads under 100 km, and look along each panel in daylight.',
      'Use the interactive MCO PDI checklist on your phone at the dealership. It saves your progress as you tick items.',
    ],
    cars: [],
  },
  {
    slug: 'windsor-ev-battery-rental-explained',
    title: 'Battery rental explained: is the per-km plan worth it?',
    date: '2026-11-02', cat: 'EV', author: 'Ritika S.',
    summary: 'Battery-as-a-service lowers the sticker price but adds a per-kilometre charge. We do the maths for typical users.',
    body: [
      'Some EVs are sold with an option to rent the battery, which lowers the upfront price by several lakh.',
      'You then pay a per-kilometre fee on top of electricity. For low-mileage users this can be cheaper over five years.',
      'For anyone driving over 15,000 km a year, buying the battery outright usually works out cheaper.',
    ],
    cars: ['mg-windsor-ev', 'mg-comet-ev', 'mg-zs-ev'],
  },
]
