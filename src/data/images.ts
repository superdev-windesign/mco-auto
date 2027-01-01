// Generated: licensed real-car photos for every model (see public/cars/manifest.csv).
// Only CC0 / public domain / CC BY / CC BY-SA files from Wikimedia Commons. Show the credit line near each photo.
// First item per slug is the best hero. Models with no entry: show the drawn placeholder.

/** One paint. `roof` is set on two-tone cars. */
export interface CarColour { file: string; name: string; hex: string; roof?: string }

export interface CarImage { src: string; kind: 'hero'|'exterior'|'side'|'rear'|'interior'|'cutout'; alt: string; credit: string; license: string; source: string; colour?: CarColour }

export const CAR_IMAGES: Record<string, CarImage[]> = {
  'volkswagen-virtus': [
    {"src": "/cars/volkswagen-virtus/cutout.webp", "kind": "cutout", "alt": "Virtus, front three-quarter view", "credit": "Image: Volkswagen", "license": "Manufacturer image, rights with Volkswagen", "source": "https://www.volkswagen.co.in/en/models/virtus.html"},
  ],
  'nissan-magnite': [
    {"src": "/cars/nissan-magnite/cutout.webp", "kind": "cutout", "alt": "Magnite, front three-quarter view", "credit": "Image: Nissan", "license": "Manufacturer image, rights with Nissan", "source": "https://www.nissan.in/vehicles/new/nissan-magnite.html"},
  ],
  'citroen-basalt': [
    {"src": "/cars/citroen-basalt/hero.webp", "kind": "hero", "alt": "Citroen Basalt exterior view", "credit": "Photo: Just a Man, CC BY 4.0, via Wikimedia Commons", "license": "CC BY 4.0", "source": "https://commons.wikimedia.org/wiki/File:Citro%C3%ABn_Basalt_1.6_VTi_Feel_2026.jpg"},
    {"src": "/cars/citroen-basalt/rear.webp", "kind": "rear", "alt": "Citroen Basalt rear view", "credit": "Photo: Celica21gtfour, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:CitroenBasaltCC26PuretechGIIAS25RR.jpg"},
    {"src": "/cars/citroen-basalt/interior.webp", "kind": "interior", "alt": "Citroen Basalt interior and dashboard", "credit": "Photo: Celica21gtfour, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Citro%C3%ABn_BasaltCC26PuretechGIIAS25Interior.jpg"},
    {"src": "/cars/citroen-basalt/cutout.webp", "kind": "cutout", "alt": "Citroen Basalt with the background removed", "credit": "Photo: Just a Man, CC BY 4.0, via Wikimedia Commons (background removed)", "license": "CC BY 4.0", "source": "https://commons.wikimedia.org/wiki/File:Citro%C3%ABn_Basalt_1.6_VTi_Feel_2026.jpg"},
  ],
  'bmw-3-series': [
    {"src": "/cars/bmw-3-series/cutout.webp", "kind": "cutout", "alt": "3 Series LWB, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/50-years-of-the-bmw-3-series-celebrating-the-iconic-legacy-with-limited-editions-of-bmw-3-series-long-wheelbase-and-bmw-m340i/"},
  ],
  'bmw-x1': [
    {"src": "/cars/bmw-x1/cutout.webp", "kind": "cutout", "alt": "X1, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/when-head-and-heart-agree-the-new-bmw-x1-long-wheelbase/"},
  ],
  'mercedes-benz-c-class': [
    {"src": "/cars/mercedes-benz-c-class/cutout.webp", "kind": "cutout", "alt": "C-Class, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/a8f59617-0078-4f79-a45e-4529bd498567"},
  ],
  'mercedes-benz-gla': [
    {"src": "/cars/mercedes-benz-gla/cutout.webp", "kind": "cutout", "alt": "GLA, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/df476918-d4c0-4677-bd4c-4c18daffe317"},
  ],
  'mercedes-benz-eqs-suv': [
    {"src": "/cars/mercedes-benz-eqs-suv/cutout.webp", "kind": "cutout", "alt": "EQS SUV, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/fb9ab396-11a5-41b8-ba10-02f2d67cdfae"},
  ],
  'audi-q3': [
    {"src": "/cars/audi-q3/cutout.webp", "kind": "cutout", "alt": "Q3, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-q3-suv-2867"},
  ],
  'audi-a4': [
    {"src": "/cars/audi-a4/cutout.webp", "kind": "cutout", "alt": "A4, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-a4-sedan-until-2024-1439"},
  ],
  'volvo-ex40': [
    {"src": "/cars/volvo-ex40/cutout.webp", "kind": "cutout", "alt": "EX40, front three-quarter view", "credit": "Photo: Alexander-93, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_Auto_Zuerich_2024_DSC_6718.jpg"},
  ],
  'porsche-911': [
    {"src": "/cars/porsche-911/cutout.webp", "kind": "cutout", "alt": "911, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/press-kits/911.html"},
  ],
  'skoda-octavia-rs': [
    {"src": "/cars/skoda-octavia-rs/cutout.webp", "kind": "cutout", "alt": "Octavia RS, front three-quarter view", "credit": "Image: Skoda", "license": "Manufacturer image, rights with Skoda", "source": "https://www.skoda-auto.co.in/models/octavia-rs/octavia-rs"},
  ],
  'citroen-c3': [
    {"src": "/cars/citroen-c3/cutout.webp", "kind": "cutout", "alt": "C3 X, front three-quarter view", "credit": "Image: Citroën", "license": "Manufacturer image, rights with Citroën", "source": "https://www.citroen.in/models/c3.html"},
  ],
  'citroen-ec3': [
    {"src": "/cars/citroen-ec3/cutout.webp", "kind": "cutout", "alt": "e-C3 X, front three-quarter view", "credit": "Image: Citroën", "license": "Manufacturer image, rights with Citroën", "source": "https://www.citroen.in/models/new-e-c3.html"},
  ],
  'citroen-c5-aircross': [
    {"src": "/cars/citroen-c5-aircross/cutout.webp", "kind": "cutout", "alt": "C5 Aircross, front three-quarter view", "credit": "Image: Citroën", "license": "Manufacturer image, rights with Citroën", "source": "https://www.citroen.in/models/c5-aircross.html"},
  ],
  'citroen-aircross': [
    {"src": "/cars/citroen-aircross/cutout.webp", "kind": "cutout", "alt": "Aircross X, front three-quarter view", "credit": "Image: Citroën", "license": "Manufacturer image, rights with Citroën", "source": "https://www.citroen.in/models/aircross.html"},
  ],
  'force-urbania': [
    {"src": "/cars/force-urbania/cutout.webp", "kind": "cutout", "alt": "Urbania, front three-quarter view", "credit": "Image: Force Motors", "license": "Manufacturer image, rights with Force Motors", "source": "https://forceurbania.co.in/"},
  ],
  'toyota-fortuner-legender': [
    {"src": "/cars/toyota-fortuner-legender/cutout.webp", "kind": "cutout", "alt": "Fortuner Legender, front three-quarter view", "credit": "Image: Toyota", "license": "Manufacturer image, rights with Toyota", "source": "https://www.toyotabharat.com/showroom/fortuner/index-legender.html"},
  ],
  'skoda-kodiaq-rs': [
    {"src": "/cars/skoda-kodiaq-rs/cutout.webp", "kind": "cutout", "alt": "Kodiaq RS, front three-quarter view", "credit": "Image: Skoda", "license": "Manufacturer image, rights with Skoda", "source": "https://www.skoda-auto.com/models/range/kodiaq"},
  ],
  'lexus-es-350h': [
    {"src": "/cars/lexus-es-350h/cutout.webp", "kind": "cutout", "alt": "ES 350h, front three-quarter view", "credit": "Image: Lexus", "license": "Manufacturer image, rights with Lexus", "source": "https://www.lexusindia.co.in/models/es-350h/"},
  ],
  'lexus-es-500e': [
    {"src": "/cars/lexus-es-500e/cutout.webp", "kind": "cutout", "alt": "ES 500e, front three-quarter view", "credit": "Image: Lexus", "license": "Manufacturer image, rights with Lexus", "source": "https://www.lexusindia.co.in/models/es-500e/"},
  ],
  'lexus-lm': [
    {"src": "/cars/lexus-lm/cutout.webp", "kind": "cutout", "alt": "LM, front three-quarter view", "credit": "Image: Lexus", "license": "Manufacturer image, rights with Lexus", "source": "https://www.lexusindia.co.in/models/lm-350h/"},
  ],
  'lexus-lx': [
    {"src": "/cars/lexus-lx/cutout.webp", "kind": "cutout", "alt": "LX, front three-quarter view", "credit": "Image: Lexus", "license": "Manufacturer image, rights with Lexus", "source": "https://www.lexusindia.co.in/models/lx-500d/"},
  ],
  'lexus-nx': [
    {"src": "/cars/lexus-nx/cutout.webp", "kind": "cutout", "alt": "NX, front three-quarter view", "credit": "Image: Lexus", "license": "Manufacturer image, rights with Lexus", "source": "https://www.lexusindia.co.in/models/nx-350h/"},
  ],
  'lexus-rx': [
    {"src": "/cars/lexus-rx/cutout.webp", "kind": "cutout", "alt": "RX, front three-quarter view", "credit": "Image: Lexus", "license": "Manufacturer image, rights with Lexus", "source": "https://www.lexusindia.co.in/models/rx-350h/"},
  ],
  'nissan-x-trail': [
    {"src": "/cars/nissan-x-trail/cutout.webp", "kind": "cutout", "alt": "X-Trail, front three-quarter view", "credit": "Image: Nissan", "license": "Manufacturer image, rights with Nissan", "source": "https://www.nissan.in/vehicles/new/x-trail.html"},
  ],
  'vinfast-vf-mpv-7': [
    {"src": "/cars/vinfast-vf-mpv-7/cutout.webp", "kind": "cutout", "alt": "VF MPV 7, front three-quarter view", "credit": "Image: VinFast", "license": "Manufacturer image, rights with VinFast", "source": "https://vinfastauto.com/vn_vi/dat-coc-xe-vf-mpv7"},
  ],
  'tesla-model-y': [
    {"src": "/cars/tesla-model-y/cutout.webp", "kind": "cutout", "alt": "Model Y, front three-quarter view", "credit": "Image: Tesla", "license": "Manufacturer image, rights with Tesla", "source": "https://www.tesla.cn/modely"},
  ],
  'tesla-model-y-l': [
    {"src": "/cars/tesla-model-y-l/cutout.webp", "kind": "cutout", "alt": "Model Y L, front three-quarter view", "credit": "Image: Tesla", "license": "Manufacturer image, rights with Tesla", "source": "https://www.tesla.cn/modely"},
  ],
  'isuzu-v-cross': [
    {"src": "/cars/isuzu-v-cross/cutout.webp", "kind": "cutout", "alt": "D-Max V-Cross, front three-quarter view", "credit": "Image: Isuzu", "license": "Manufacturer image, rights with Isuzu", "source": "https://www.isuzu.in/vcross.html"},
  ],
  'mercedes-benz-amg-c43': [
    {"src": "/cars/mercedes-benz-amg-c43/cutout.webp", "kind": "cutout", "alt": "AMG C43, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/edb3c983-e78c-4b29-b7b0-df4e21c5e9a2"},
  ],
  'mercedes-benz-amg-e-53': [
    {"src": "/cars/mercedes-benz-amg-e-53/cutout.webp", "kind": "cutout", "alt": "AMG E 53, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/1acf1ee4-1b0d-49b0-9077-2b13dd770d2b"},
  ],
  'mercedes-benz-amg-glc-43': [
    {"src": "/cars/mercedes-benz-amg-glc-43/cutout.webp", "kind": "cutout", "alt": "AMG GLC 43, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/41558dc5-a10e-4d6a-90dd-e7c8b2409066"},
  ],
  'mercedes-benz-amg-gt-4-door-coupe': [
    {"src": "/cars/mercedes-benz-amg-gt-4-door-coupe/cutout.webp", "kind": "cutout", "alt": "AMG GT 4 Door Coupe, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/7c446b6b-be21-4fc2-b8b7-0548a536c681"},
  ],
  'mercedes-benz-amg-s-63': [
    {"src": "/cars/mercedes-benz-amg-s-63/cutout.webp", "kind": "cutout", "alt": "AMG S 63, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/f202f8fd-462b-4c5a-907f-25b2bf974e02"},
  ],
  'mercedes-benz-cla-electric': [
    {"src": "/cars/mercedes-benz-cla-electric/cutout.webp", "kind": "cutout", "alt": "CLA Electric, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/bd022fd1-6460-437f-87c9-cc60666a4ce4"},
  ],
  'mercedes-benz-e-class': [
    {"src": "/cars/mercedes-benz-e-class/cutout.webp", "kind": "cutout", "alt": "E-Class, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/3cde958b-be26-400e-ae4e-d0dbb6dad480"},
  ],
  'mercedes-benz-g-class-electric': [
    {"src": "/cars/mercedes-benz-g-class-electric/cutout.webp", "kind": "cutout", "alt": "G-Class Electric, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/b289602e-792c-491c-b419-7510b7474c94"},
  ],
  'mercedes-benz-glc-electric': [
    {"src": "/cars/mercedes-benz-glc-electric/cutout.webp", "kind": "cutout", "alt": "GLC Electric, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/452ab229-1c44-41d0-a026-52c96ef03aa2"},
  ],
  'mercedes-benz-gls': [
    {"src": "/cars/mercedes-benz-gls/cutout.webp", "kind": "cutout", "alt": "GLS, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/11c23fab-c5dd-4db3-b724-83bb096c5886"},
  ],
  'mercedes-benz-maybach-gls': [
    {"src": "/cars/mercedes-benz-maybach-gls/cutout.webp", "kind": "cutout", "alt": "Maybach GLS, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/11c23fab-c5dd-4db3-b724-83bb096c5886"},
  ],
  'mercedes-benz-maybach-sl-680': [
    {"src": "/cars/mercedes-benz-maybach-sl-680/cutout.webp", "kind": "cutout", "alt": "Maybach SL 680, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/ae48355d-6eca-4ce9-88dd-84fe0f74e46d"},
  ],
  'mercedes-benz-v-class': [
    {"src": "/cars/mercedes-benz-v-class/cutout.webp", "kind": "cutout", "alt": "V-Class, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/33e42655-6865-486a-ae87-2416a8fa6706"},
  ],
  'audi-q5': [
    {"src": "/cars/audi-q5/cutout.webp", "kind": "cutout", "alt": "Q5, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-q5-until-2024-1631"},
  ],
  'audi-q8': [
    {"src": "/cars/audi-q8/cutout.webp", "kind": "cutout", "alt": "Q8, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-q8-suv-1202"},
  ],
  'audi-s5-sportback': [
    {"src": "/cars/audi-s5-sportback/cutout.webp", "kind": "cutout", "alt": "S5 Sportback, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-s5-sportback-tdi-until-2024-1514"},
  ],
  'bmw-7-series': [
    {"src": "/cars/bmw-7-series/cutout.webp", "kind": "cutout", "alt": "7 Series, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/a-tribute-to-dedication-the-new-bmw-7-series-range-launched/"},
  ],
  'bmw-i5': [
    {"src": "/cars/bmw-i5/cutout.webp", "kind": "cutout", "alt": "i5, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/a-higher-power-the-first-ever-all-electric-bmw-i5-m60-xdrive-launched-in-india/"},
  ],
  'bmw-i7': [
    {"src": "/cars/bmw-i7/cutout.webp", "kind": "cutout", "alt": "i7, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/a-tribute-to-dedication-the-new-bmw-7-series-range-launched/"},
  ],
  'bmw-ix1': [
    {"src": "/cars/bmw-ix1/cutout.webp", "kind": "cutout", "alt": "iX1 LWB, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/its-big-its-an-suv-its-an-ev-its-a-bmw-the-made-in-india-first-ever-bmw-x1-long-wheelbase-all-electric-debuts-in-india/"},
  ],
  'bmw-m340i': [
    {"src": "/cars/bmw-m340i/cutout.webp", "kind": "cutout", "alt": "M340i, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-new-bmw-m340i-xdrive-launched-in-india_20260727094257001/"},
  ],
  'bmw-m4-cs': [
    {"src": "/cars/bmw-m4-cs/cutout.webp", "kind": "cutout", "alt": "M4 CS, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/exclusivity-for-the-racetrack-and-the-road-the-all-new-bmw-m4-cs-launched-in-india/"},
  ],
  'bmw-m5': [
    {"src": "/cars/bmw-m5/cutout.webp", "kind": "cutout", "alt": "M5, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/duality-untamed-the-all-new-bmw-m5-launched-in-india/"},
  ],
  'bmw-x3': [
    {"src": "/cars/bmw-x3/cutout.webp", "kind": "cutout", "alt": "X3, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/master-every-moment-the-all-new-bmw-x3-launched-in-india/"},
  ],
  'bmw-x6': [
    {"src": "/cars/bmw-x6/cutout.webp", "kind": "cutout", "alt": "X6, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-beast-the-new-bmw-x6-m60i-xdrive-launched-in-india/"},
  ],
  'bmw-xm': [
    {"src": "/cars/bmw-xm/cutout.webp", "kind": "cutout", "alt": "XM, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-first-ever-bmw-xm-label-arrives-in-india/"},
  ],
  'mini-cooper-s': [
    {"src": "/cars/mini-cooper-s/cutout.webp", "kind": "cutout", "alt": "Cooper S, front three-quarter view", "credit": "Image: MINI", "license": "Manufacturer image, rights with MINI", "source": "https://newsroom.bmwgroup.com/apac/en-in/modern-digital-and-unmistakable-the-new-mini-family-debuts-in-india-with-charismatic-simplicity/"},
  ],
  'mini-countryman-c': [
    {"src": "/cars/mini-countryman-c/cutout.webp", "kind": "cutout", "alt": "Countryman C, front three-quarter view", "credit": "Image: MINI", "license": "Manufacturer image, rights with MINI", "source": "https://newsroom.bmwgroup.com/apac/en-in/modern-digital-and-unmistakable-the-new-mini-family-debuts-in-india-with-charismatic-simplicity/"},
  ],
  'mini-countryman-jcw': [
    {"src": "/cars/mini-countryman-jcw/cutout.webp", "kind": "cutout", "alt": "Countryman JCW, front three-quarter view", "credit": "Image: MINI", "license": "Manufacturer image, rights with MINI", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-most-powerful-mini-ever-the-new-mini-john-cooper-works-countryman-all4-launched-in-india/"},
  ],
  'vinfast-limo-green': [
    {"src": "/cars/vinfast-limo-green/cutout.webp", "kind": "cutout", "alt": "Limo Green, front three-quarter view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:VinFast_Limo_Green_Limo_Silver_01.jpg"},
  ],
  'volvo-ex30': [
    {"src": "/cars/volvo-ex30/cutout.webp", "kind": "cutout", "alt": "EX30, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX30_DSC_2725.jpg"},
  ],
  'volvo-ex90': [
    {"src": "/cars/volvo-ex90/cutout.webp", "kind": "cutout", "alt": "EX90, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX90_IAA_2025_DSC_1520.jpg"},
  ],
  'volvo-xc90': [
    {"src": "/cars/volvo-xc90/cutout.webp", "kind": "cutout", "alt": "XC90, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2025_Volvo_XC90_II_autoMOBIL_T%C3%BCbingen_2025_DSC_2767.jpg"},
  ],
  'aston-martin-vantage': [
    {"src": "/cars/aston-martin-vantage/cutout.webp", "kind": "cutout", "alt": "Vantage, front three-quarter view", "credit": "Image: Aston Martin", "license": "Manufacturer image, rights with Aston Martin", "source": "https://www.astonmartin.com/en/models/vantage-coupe"},
  ],
  'denza-d9': [
    {"src": "/cars/denza-d9/cutout.webp", "kind": "cutout", "alt": "D9, front three-quarter view", "credit": "Image: Denza", "license": "Manufacturer image, rights with Denza", "source": "https://www.denza.com/in/car/d9"},
  ],
  'ferrari-12cilindri': [
    {"src": "/cars/ferrari-12cilindri/cutout.webp", "kind": "cutout", "alt": "12Cilindri, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-EN/auto/ferrari-12cilindri"},
  ],
  'ferrari-296-gts': [
    {"src": "/cars/ferrari-296-gts/cutout.webp", "kind": "cutout", "alt": "296 GTS, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-IN/auto/296-gts"},
  ],
  'ferrari-amalfi': [
    {"src": "/cars/ferrari-amalfi/cutout.webp", "kind": "cutout", "alt": "Amalfi, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-EN/auto/ferrari-amalfi"},
  ],
  'ferrari-purosangue': [
    {"src": "/cars/ferrari-purosangue/cutout.webp", "kind": "cutout", "alt": "Purosangue, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-EN/auto/ferrari-purosangue"},
  ],
  'lamborghini-urus': [
    {"src": "/cars/lamborghini-urus/cutout.webp", "kind": "cutout", "alt": "Urus SE, front three-quarter view", "credit": "Image: Lamborghini", "license": "Manufacturer image, rights with Lamborghini", "source": "https://www.lamborghini.com/en-en/models/urus/urus-se"},
  ],
  'land-rover-discovery-sport': [
    {"src": "/cars/land-rover-discovery-sport/cutout.webp", "kind": "cutout", "alt": "Discovery Sport, front three-quarter view", "credit": "Image: Land Rover", "license": "Manufacturer image, rights with Land Rover", "source": "https://www.landrover.in/discovery/discovery-sport/index.html"},
  ],
  'land-rover-range-rover-evoque': [
    {"src": "/cars/land-rover-range-rover-evoque/cutout.webp", "kind": "cutout", "alt": "Range Rover Evoque, front three-quarter view", "credit": "Image: Land Rover", "license": "Manufacturer image, rights with Land Rover", "source": "https://www.landrover.in/range-rover/range-rover-evoque/index.html"},
  ],
  'land-rover-range-rover-velar': [
    {"src": "/cars/land-rover-range-rover-velar/cutout.webp", "kind": "cutout", "alt": "Range Rover Velar, front three-quarter view", "credit": "Image: Land Rover", "license": "Manufacturer image, rights with Land Rover", "source": "https://www.landrover.in/range-rover/range-rover-velar/index.html"},
  ],
  'lotus-emeya': [
    {"src": "/cars/lotus-emeya/cutout.webp", "kind": "cutout", "alt": "Emeya, front three-quarter view", "credit": "Image: Lotus", "license": "Manufacturer image, rights with Lotus", "source": "https://www.lotuscars.com/en-IN/emeya"},
  ],
  'porsche-cayenne': [
    {"src": "/cars/porsche-cayenne/cutout.webp", "kind": "cutout", "alt": "Cayenne, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/press-kits/cayenne.html"},
  ],
  'porsche-cayenne-electric': [
    {"src": "/cars/porsche-cayenne-electric/cutout.webp", "kind": "cutout", "alt": "Cayenne Electric, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/2026/products/porsche-the-new-cayenne-s-electric-41864.html"},
  ],
  'porsche-macan-ev': [
    {"src": "/cars/porsche-macan-ev/cutout.webp", "kind": "cutout", "alt": "Macan Electric, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/press-kits/the-new-porsche-macan.html"},
  ],
  'porsche-taycan': [
    {"src": "/cars/porsche-taycan/cutout.webp", "kind": "cutout", "alt": "Taycan, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/2026/products/porsche-model-year-innovations-taycan-42641.html"},
  ],
  'rolls-royce-ghost': [
    {"src": "/cars/rolls-royce-ghost/cutout.webp", "kind": "cutout", "alt": "Ghost, front three-quarter view", "credit": "Image: Rolls-Royce", "license": "Manufacturer image, rights with Rolls-Royce", "source": "https://newsroom.rolls-roycemotorcars.com/ghost-series-ii-the-most-advanced-driver-focused-v12-rolls-royce-ever-created/"},
  ],
  'rolls-royce-spectre': [
    {"src": "/cars/rolls-royce-spectre/cutout.webp", "kind": "cutout", "alt": "Spectre, front three-quarter view", "credit": "Image: Rolls-Royce", "license": "Manufacturer image, rights with Rolls-Royce", "source": "https://newsroom.rolls-roycemotorcars.com/rolls-royce-presents-spectre-series-ii-the-relentless-pursuit-of-perfection-continues/"},
  ],
  'isuzu-hi-lander': [
    {"src": "/cars/isuzu-hi-lander/cutout.webp", "kind": "cutout", "alt": "Hi-Lander, front three-quarter view", "credit": "Image: Isuzu", "license": "Manufacturer image, rights with Isuzu", "source": "https://www.isuzu.in/hilander.html"},
  ],
  'isuzu-mu-x': [
    {"src": "/cars/isuzu-mu-x/cutout.webp", "kind": "cutout", "alt": "MU-X, front three-quarter view", "credit": "Image: Isuzu", "license": "Manufacturer image, rights with Isuzu", "source": "https://www.isuzu.in/mux.html"},
  ],
  'mercedes-benz-amg-c-63': [
    {"src": "/cars/mercedes-benz-amg-c-63/cutout.webp", "kind": "cutout", "alt": "AMG C 63, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/8b49ec4f-8645-4b26-81a1-d3bfd8026ba3"},
  ],
  'mercedes-benz-amg-cle-53': [
    {"src": "/cars/mercedes-benz-amg-cle-53/cutout.webp", "kind": "cutout", "alt": "AMG CLE 53, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/6dbf73ee-39f1-49dc-b00b-eb8f55270bea"},
  ],
  'mercedes-benz-amg-eqs': [
    {"src": "/cars/mercedes-benz-amg-eqs/cutout.webp", "kind": "cutout", "alt": "AMG EQS, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/b0d2f29f-f59b-4cd9-8b5e-847a3f497cc4"},
  ],
  'mercedes-benz-amg-gle-53': [
    {"src": "/cars/mercedes-benz-amg-gle-53/cutout.webp", "kind": "cutout", "alt": "AMG GLE 53, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/8d4ac5ae-6684-4c8c-b1ee-383721a634c2"},
  ],
  'mercedes-benz-amg-gt-coupe': [
    {"src": "/cars/mercedes-benz-amg-gt-coupe/cutout.webp", "kind": "cutout", "alt": "AMG GT Coupe, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/a2d225e1-816a-462c-b78a-071ae23a6031"},
  ],
  'mercedes-benz-amg-sl': [
    {"src": "/cars/mercedes-benz-amg-sl/cutout.webp", "kind": "cutout", "alt": "AMG SL, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/5dfef547-6204-4ea0-ae7d-a48ae9a4e0d2"},
  ],
  'mercedes-benz-cle-cabriolet': [
    {"src": "/cars/mercedes-benz-cle-cabriolet/cutout.webp", "kind": "cutout", "alt": "CLE Cabriolet, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/03dce67a-d134-4bd1-9a30-1bb9509e23f6"},
  ],
  'mercedes-benz-eqs': [
    {"src": "/cars/mercedes-benz-eqs/cutout.webp", "kind": "cutout", "alt": "EQS, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/e74de1a0-96ba-4354-bc1c-e05e032488de"},
  ],
  'mercedes-benz-glc': [
    {"src": "/cars/mercedes-benz-glc/cutout.webp", "kind": "cutout", "alt": "GLC, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/5f7375a9-0932-4ccd-bfa9-d53285048991"},
  ],
  'mercedes-benz-gle': [
    {"src": "/cars/mercedes-benz-gle/cutout.webp", "kind": "cutout", "alt": "GLE, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/8d4ac5ae-6684-4c8c-b1ee-383721a634c2"},
  ],
  'mercedes-benz-maybach-eqs-suv': [
    {"src": "/cars/mercedes-benz-maybach-eqs-suv/cutout.webp", "kind": "cutout", "alt": "Maybach EQS SUV, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/77b84178-fd43-4bee-bef5-7d8dc99a9505"},
  ],
  'mercedes-benz-maybach-s-class': [
    {"src": "/cars/mercedes-benz-maybach-s-class/cutout.webp", "kind": "cutout", "alt": "Maybach S-Class, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/d06ea42a-cdb4-4cbe-9fc3-0d87977bfc82"},
  ],
  'mercedes-benz-s-class': [
    {"src": "/cars/mercedes-benz-s-class/cutout.webp", "kind": "cutout", "alt": "S-Class, front three-quarter view", "credit": "Image: Mercedes-Benz", "license": "Manufacturer image, rights with Mercedes-Benz", "source": "https://media.mercedes-benz.com/article/9fef5cfc-70e7-4a48-a9c1-2cea0376d9a5"},
  ],
  'audi-a6': [
    {"src": "/cars/audi-a6/cutout.webp", "kind": "cutout", "alt": "A6, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-a6-sedan-until-2025-2285"},
  ],
  'audi-q7': [
    {"src": "/cars/audi-q7/cutout.webp", "kind": "cutout", "alt": "Q7, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/media-releases/strong-in-design-comfort-and-technologythe-revised-audi-q7-15849"},
  ],
  'audi-rs-q8': [
    {"src": "/cars/audi-rs-q8/cutout.webp", "kind": "cutout", "alt": "RS Q8, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-rs-q8-suv-performance-2551"},
  ],
  'audi-sq8': [
    {"src": "/cars/audi-sq8/cutout.webp", "kind": "cutout", "alt": "SQ8, front three-quarter view", "credit": "Image: Audi", "license": "Manufacturer image, rights with Audi", "source": "https://www.audi.com/en/images/album/audi-sq8-suv-tfsi-1636"},
  ],
  'bmw-5-series': [
    {"src": "/cars/bmw-5-series/cutout.webp", "kind": "cutout", "alt": "5 Series, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/ascend-to-the-fifth-dimension-the-all-new-bmw-5-series-long-wheelbase-debuts-in-india-featuring-unparalleled-space-and-luxurious-comfort/"},
  ],
  'bmw-i4': [
    {"src": "/cars/bmw-i4/cutout.webp", "kind": "cutout", "alt": "i4, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/global/the-new-bmw-i4-and-the-new-bmw-4-series-gran-coupe/"},
  ],
  'bmw-i5-lwb': [
    {"src": "/cars/bmw-i5-lwb/cutout.webp", "kind": "cutout", "alt": "i5 LWB, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-calm-to-your-storm-the-first-ever-bmw-i5-long-wheelbase-launched-in-india/"},
  ],
  'bmw-ix': [
    {"src": "/cars/bmw-ix/cutout.webp", "kind": "cutout", "alt": "iX, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/global/the-new-bmw-ix---additional-media-assets/"},
  ],
  'bmw-m2': [
    {"src": "/cars/bmw-m2/cutout.webp", "kind": "cutout", "alt": "M2, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/sensational-obsession-the-new-bmw-m2-debuts-in-india/"},
  ],
  'bmw-m4-competition': [
    {"src": "/cars/bmw-m4-competition/cutout.webp", "kind": "cutout", "alt": "M4 Competition, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-new-bmw-m4-competition-m-xdrive-arrives-in-india/"},
  ],
  'bmw-m440i': [
    {"src": "/cars/bmw-m440i/cutout.webp", "kind": "cutout", "alt": "M440i, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-joy-of-being-irresistible-the-all-new-bmw-m440i-xdrive-convertible-launched-in-india/"},
  ],
  'bmw-x1-lwb': [
    {"src": "/cars/bmw-x1-lwb/cutout.webp", "kind": "cutout", "alt": "X1 LWB, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/when-head-and-heart-agree-the-new-bmw-x1-long-wheelbase/"},
  ],
  'bmw-x5': [
    {"src": "/cars/bmw-x5/cutout.webp", "kind": "cutout", "alt": "X5, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-boss-in-a-new-avatar-bmw-india-launches-the-updated-bmw-x5/"},
  ],
  'bmw-x7': [
    {"src": "/cars/bmw-x7/cutout.webp", "kind": "cutout", "alt": "X7, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-new-bmw-x7-signature-edition-debuts-in-india/"},
  ],
  'mini-cooper-convertible': [
    {"src": "/cars/mini-cooper-convertible/cutout.webp", "kind": "cutout", "alt": "Cooper Convertible, front three-quarter view", "credit": "Image: MINI", "license": "Manufacturer image, rights with MINI", "source": "https://newsroom.bmwgroup.com/apac/en-in/open-for-fun-the-all-new-mini-convertible-launched-in-india/"},
  ],
  'mini-cooper-se': [
    {"src": "/cars/mini-cooper-se/cutout.webp", "kind": "cutout", "alt": "Cooper SE, front three-quarter view", "credit": "Image: MINI", "license": "Manufacturer image, rights with MINI", "source": "https://newsroom.bmwgroup.com/apac/en-in/the-new-all-electric-mini-cooper-launched-in-india/"},
  ],
  'mini-countryman-electric': [
    {"src": "/cars/mini-countryman-electric/cutout.webp", "kind": "cutout", "alt": "Countryman Electric, front three-quarter view", "credit": "Image: MINI", "license": "Manufacturer image, rights with MINI", "source": "https://newsroom.bmwgroup.com/apac/en-in/all-wheel-all-electric-all-adventure-the-new-mini-countryman-se-all4-debuts-in-india/"},
  ],
  'mercedes-benz-g-class': [
    {"src": "/cars/mercedes-benz-g-class/cutout.webp", "kind": "cutout", "alt": "G-Class, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_W465_DSC_8927.jpg"},
  ],
  'volvo-ec40': [
    {"src": "/cars/volvo-ec40/cutout.webp", "kind": "cutout", "alt": "EC40, front three-quarter view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EC40_Crystal_White_Pearl_-_front.jpg"},
  ],
  'volvo-xc60': [
    {"src": "/cars/volvo-xc60/cutout.webp", "kind": "cutout", "alt": "XC60, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2026_Volvo_XC60_(SPA)_autoMOBIL_T%C3%BCbingen_2025_DSC_2771.jpg"},
  ],
  'aston-martin-db12': [
    {"src": "/cars/aston-martin-db12/cutout.webp", "kind": "cutout", "alt": "DB12, front three-quarter view", "credit": "Image: Aston Martin", "license": "Manufacturer image, rights with Aston Martin", "source": "https://www.astonmartin.com/en/models/db12"},
  ],
  'aston-martin-vanquish': [
    {"src": "/cars/aston-martin-vanquish/cutout.webp", "kind": "cutout", "alt": "Vanquish, front three-quarter view", "credit": "Image: Aston Martin", "license": "Manufacturer image, rights with Aston Martin", "source": "https://media.astonmartin.com/aston-martin-vanquish-an-icon-returns-to-reign-supreme/"},
  ],
  'bentley-bentayga': [
    {"src": "/cars/bentley-bentayga/cutout.webp", "kind": "cutout", "alt": "Bentayga, front three-quarter view", "credit": "Image: Bentley", "license": "Manufacturer image, rights with Bentley", "source": "https://www.bentleymedia.com/en/models/bentayga"},
  ],
  'denza-z9-gt': [
    {"src": "/cars/denza-z9-gt/cutout.webp", "kind": "cutout", "alt": "Z9 GT, front three-quarter view", "credit": "Image: Denza", "license": "Manufacturer image, rights with Denza", "source": "https://www.denza.com/in/car/z9gt"},
  ],
  'ferrari-296-gtb': [
    {"src": "/cars/ferrari-296-gtb/cutout.webp", "kind": "cutout", "alt": "296 GTB, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-IN/auto/296-gtb"},
  ],
  'ferrari-849-testarossa': [
    {"src": "/cars/ferrari-849-testarossa/cutout.webp", "kind": "cutout", "alt": "849 Testarossa, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-IN/auto/849-testarossa"},
  ],
  'ferrari-amalfi-spider': [
    {"src": "/cars/ferrari-amalfi-spider/cutout.webp", "kind": "cutout", "alt": "Amalfi Spider, front three-quarter view", "credit": "Image: Ferrari", "license": "Manufacturer image, rights with Ferrari", "source": "https://www.ferrari.com/en-EN/auto/ferrari-amalfi-spider"},
  ],
  'lamborghini-revuelto': [
    {"src": "/cars/lamborghini-revuelto/cutout.webp", "kind": "cutout", "alt": "Revuelto, front three-quarter view", "credit": "Image: Lamborghini", "license": "Manufacturer image, rights with Lamborghini", "source": "https://www.lamborghini.com/en-en/models/revuelto"},
  ],
  'land-rover-discovery': [
    {"src": "/cars/land-rover-discovery/cutout.webp", "kind": "cutout", "alt": "Discovery, front three-quarter view", "credit": "Image: Land Rover", "license": "Manufacturer image, rights with Land Rover", "source": "https://www.landrover.in/discovery/discovery/index.html"},
  ],
  'land-rover-range-rover': [
    {"src": "/cars/land-rover-range-rover/cutout.webp", "kind": "cutout", "alt": "Range Rover, front three-quarter view", "credit": "Image: Land Rover", "license": "Manufacturer image, rights with Land Rover", "source": "https://www.landrover.in/range-rover/range-rover/index.html"},
  ],
  'lotus-eletre': [
    {"src": "/cars/lotus-eletre/cutout.webp", "kind": "cutout", "alt": "Eletre, front three-quarter view", "credit": "Image: Lotus", "license": "Manufacturer image, rights with Lotus", "source": "https://wlt-p-001.sitecorecontenthub.cloud/collections/eletre"},
  ],
  'lotus-emira': [
    {"src": "/cars/lotus-emira/cutout.webp", "kind": "cutout", "alt": "Emira, front three-quarter view", "credit": "Image: Lotus", "license": "Manufacturer image, rights with Lotus", "source": "https://www.lotuscars.com/en-IN/emira"},
  ],
  'porsche-cayenne-coupe': [
    {"src": "/cars/porsche-cayenne-coupe/cutout.webp", "kind": "cutout", "alt": "Cayenne Coupe, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/press-kits/cayenne.html"},
  ],
  'porsche-macan': [
    {"src": "/cars/porsche-macan/cutout.webp", "kind": "cutout", "alt": "Macan, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/2021/products/porsche-new-macan-models-25177.html"},
  ],
  'porsche-panamera': [
    {"src": "/cars/porsche-panamera/cutout.webp", "kind": "cutout", "alt": "Panamera, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/2024/products/porsche-new-panamera-e-hybrid-variants-35285.html"},
  ],
  'rolls-royce-cullinan': [
    {"src": "/cars/rolls-royce-cullinan/cutout.webp", "kind": "cutout", "alt": "Cullinan, front three-quarter view", "credit": "Image: Rolls-Royce", "license": "Manufacturer image, rights with Rolls-Royce", "source": "https://newsroom.rolls-roycemotorcars.com/rolls-royce-presents-cullinan-series-ii-a-bold-evolution-of-the-worlds-pre-eminent-super-luxury-suv"},
  ],
  'rolls-royce-phantom': [
    {"src": "/cars/rolls-royce-phantom/cutout.webp", "kind": "cutout", "alt": "Phantom, front three-quarter view", "credit": "Image: Rolls-Royce", "license": "Manufacturer image, rights with Rolls-Royce", "source": "https://newsroom.rolls-roycemotorcars.com/rolls-royce-phantom-100-years-of-perfection"},
  ],
  'maserati-grancabrio': [
    {"src": "/cars/maserati-grancabrio/cutout.webp", "kind": "cutout", "alt": "GranCabrio, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Maserati_GranCabrio_II_IMG_6154.jpg"},
  ],
  'maserati-granturismo': [
    {"src": "/cars/maserati-granturismo/cutout.webp", "kind": "cutout", "alt": "GranTurismo, front three-quarter view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Maserati_GranTurismo_Trofeo_in_Grigio_Cangiante,_front_right.jpg"},
  ],
  'maserati-granturismo-folgore': [
    {"src": "/cars/maserati-granturismo-folgore/cutout.webp", "kind": "cutout", "alt": "GranTurismo Folgore, front three-quarter view", "credit": "Photo: MrWalkr, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2023_Maserati_GranTurismo_Folgore.jpg"},
  ],
  'maserati-grecale': [
    {"src": "/cars/maserati-grecale/cutout.webp", "kind": "cutout", "alt": "Grecale, front three-quarter view", "credit": "Photo: Mr.choppers, CC BY-SA 3.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:2023_Maserati_Grecale_Modena_in_Bianco,_front_right.jpg"},
  ],
  'maserati-grecale-folgore': [
    {"src": "/cars/maserati-grecale-folgore/cutout.webp", "kind": "cutout", "alt": "Grecale Folgore, front three-quarter view", "credit": "Photo: Alexander Migl, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2026_Maserati_Grecale_Folgore_Auto_Zuerich_2026_IMG_8832.jpg"},
  ],
  'maserati-gt2-stradale': [
    {"src": "/cars/maserati-gt2-stradale/cutout.webp", "kind": "cutout", "alt": "GT2 Stradale, front three-quarter view", "credit": "Photo: Mr.choppers, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2025_Maserati_MC20_GT2_Stradale_in_Nero_Essenza,_front_left.jpg"},
  ],
  'maserati-mcpura': [
    {"src": "/cars/maserati-mcpura/cutout.webp", "kind": "cutout", "alt": "MCPura, front three-quarter view", "credit": "Photo: Calreyn88, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Maserati_MCPura_2025_1.jpg"},
  ],
  'mclaren-750s': [
    {"src": "/cars/mclaren-750s/cutout.webp", "kind": "cutout", "alt": "750S, front three-quarter view", "credit": "Photo: MrWalkr, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:McLaren_750S.jpg"},
  ],
  'mclaren-artura': [
    {"src": "/cars/mclaren-artura/cutout.webp", "kind": "cutout", "alt": "Artura, front three-quarter view", "credit": "Photo: Mr.choppers, CC BY-SA 3.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 3.0", "source": "https://commons.wikimedia.org/wiki/File:2023_McLaren_Artura_in_Supernova_Silver,_front_left.jpg"},
  ],
  'mclaren-gts': [
    {"src": "/cars/mclaren-gts/cutout.webp", "kind": "cutout", "alt": "GTS, front three-quarter view", "credit": "Photo: Calreyn88, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:McLaren_GTS_2025_2.jpg"},
  ],
  'bmw-2-series-gran-coupe': [
    {"src": "/cars/bmw-2-series-gran-coupe/cutout.webp", "kind": "cutout", "alt": "2 Series Gran Coupe, front three-quarter view", "credit": "Image: BMW", "license": "Manufacturer image, rights with BMW", "source": "https://newsroom.bmwgroup.com/apac/en-in/leave-boring-behind-the-new-bmw-2-series-gran-coupe-launched-in-india/"},
  ],
  'aston-martin-dbx': [
    {"src": "/cars/aston-martin-dbx/cutout.webp", "kind": "cutout", "alt": "DBX 707, front three-quarter view", "credit": "Image: Aston Martin", "license": "Manufacturer image, rights with Aston Martin", "source": "https://www.astonmartin.com/en/models/dbx707"},
  ],
  'land-rover-range-rover-sport': [
    {"src": "/cars/land-rover-range-rover-sport/cutout.webp", "kind": "cutout", "alt": "Range Rover Sport, front three-quarter view", "credit": "Image: Land Rover", "license": "Manufacturer image, rights with Land Rover", "source": "https://www.landrover.in/range-rover/range-rover-sport/index.html"},
  ],
}
