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
    {"src": "/cars/volvo-ex40/hero.webp", "kind": "hero", "alt": "Volvo EX40 exterior view", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_(2025)_(54848375749).jpg"},
    {"src": "/cars/volvo-ex40/exterior.webp", "kind": "exterior", "alt": "Volvo EX40 exterior", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_Ultra_Twin_Motor_(ZAA-XE400AXCE2)_front.jpg"},
    {"src": "/cars/volvo-ex40/rear.webp", "kind": "rear", "alt": "Volvo EX40 rear view", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_Ultra_Twin_Motor_(ZAA-XE400AXCE2)_rear.jpg"},
    {"src": "/cars/volvo-ex40/interior.webp", "kind": "interior", "alt": "Volvo EX40 interior and dashboard", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_XC40_RECHARGE_Ultimate_Twin_Motor_(ZAA-XE400AXCE)_interior.jpg"},
    {"src": "/cars/volvo-ex40/cutout.webp", "kind": "cutout", "alt": "Volvo EX40 with the background removed", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons (background removed)", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_(2025)_(54848375749).jpg"},
  ],
  'porsche-911': [
    {"src": "/cars/porsche-911/cutout.webp", "kind": "cutout", "alt": "911, front three-quarter view", "credit": "Image: Porsche", "license": "Manufacturer image, rights with Porsche", "source": "https://newsroom.porsche.com/en/press-kits/911.html"},
  ],
  'skoda-octavia-rs': [
    {"src": "/cars/skoda-octavia-rs/cutout.webp", "kind": "cutout", "alt": "Octavia RS, front three-quarter view", "credit": "Image: Skoda", "license": "Manufacturer image, rights with Skoda", "source": "https://www.skoda-auto.co.in/models/octavia-rs/octavia-rs"},
  ],
}
