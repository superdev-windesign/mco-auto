// Generated: licensed real-car photos for every model (see public/cars/manifest.csv).
// Only CC0 / public domain / CC BY / CC BY-SA files from Wikimedia Commons. Show the credit line near each photo.
// First item per slug is the best hero. Models with no entry: show the drawn placeholder.

/** One paint. `roof` is set on two-tone cars. */
export interface CarColour { file: string; name: string; hex: string; roof?: string }

export interface CarImage { src: string; kind: 'hero'|'exterior'|'side'|'rear'|'interior'|'cutout'; alt: string; credit: string; license: string; source: string; colour?: CarColour }

export const CAR_IMAGES: Record<string, CarImage[]> = {
  'toyota-fortuner': [
    {"src": "/cars/toyota-fortuner/hero.webp", "kind": "hero", "alt": "Toyota Fortuner exterior view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Toyota_Fortuner_GUN165_FL_2.4_V_4x2_Gray_Metallic.jpg"},
    {"src": "/cars/toyota-fortuner/exterior.webp", "kind": "exterior", "alt": "Toyota Fortuner exterior", "credit": "Photo: Chanokchon, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2022_Toyota_Fortuner_2.8_Legender_4WD_60th_Anniversary.jpg"},
    {"src": "/cars/toyota-fortuner/rear.webp", "kind": "rear", "alt": "Toyota Fortuner rear view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Toyota_Fortuner_2.4_G_4x2_in_Gray_Metallic,_rear_right,_06-27-2024.jpg"},
    {"src": "/cars/toyota-fortuner/interior.webp", "kind": "interior", "alt": "Toyota Fortuner interior and dashboard", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Toyota_Fortuner_GUN165_2.4_G_4x2_MT_-_interior_view.jpg"},
    {"src": "/cars/toyota-fortuner/cutout.webp", "kind": "cutout", "alt": "Toyota Fortuner with the background removed", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Toyota_Fortuner_GUN165_FL_2.4_V_4x2_Gray_Metallic.jpg"},
  ],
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
    {"src": "/cars/bmw-3-series/hero.webp", "kind": "hero", "alt": "BMW 3 Series LWB exterior view", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_BMW_330Li_M-Sport_front.jpg"},
    {"src": "/cars/bmw-3-series/exterior.webp", "kind": "exterior", "alt": "BMW 3 Series LWB exterior", "credit": "Photo: Chanokchon, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2023_BMW_3-Series_Gran_Sedan_330Li_M_Sport.jpg"},
    {"src": "/cars/bmw-3-series/rear.webp", "kind": "rear", "alt": "BMW 3 Series LWB rear view", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_BMW_330Li_M-Sport_rear.jpg"},
    {"src": "/cars/bmw-3-series/cutout.webp", "kind": "cutout", "alt": "BMW 3 Series LWB with the background removed", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_BMW_330Li_M-Sport_front.jpg"},
  ],
  'bmw-x1': [
    {"src": "/cars/bmw-x1/hero.webp", "kind": "hero", "alt": "BMW X1 exterior view", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2023_BMW_X1_XDrive20I_FLZ94V.jpg"},
    {"src": "/cars/bmw-x1/exterior.webp", "kind": "exterior", "alt": "BMW X1 exterior", "credit": "Photo: Wikisympathisant, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2023-02_BMW_U11_w-side.jpg"},
    {"src": "/cars/bmw-x1/exterior-2.webp", "kind": "exterior", "alt": "BMW X1 exterior", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2026_BMW_X1_xDrive20i_682RK2_front_-_my_rental_car_for_QLD.jpg"},
    {"src": "/cars/bmw-x1/rear.webp", "kind": "rear", "alt": "BMW X1 rear view", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2026_BMW_X1_xDrive20i_682RK2_rear_-_my_rental_car_for_QLD.jpg"},
    {"src": "/cars/bmw-x1/interior.webp", "kind": "interior", "alt": "BMW X1 interior and dashboard", "credit": "Photo: Pixelatedfacealex, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:BMW_X1_U11_Interior1.jpg"},
    {"src": "/cars/bmw-x1/cutout.webp", "kind": "cutout", "alt": "BMW X1 with the background removed", "credit": "Photo: LuvsMG481, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2023_BMW_X1_XDrive20I_FLZ94V.jpg"},
  ],
  'mercedes-benz-c-class': [
    {"src": "/cars/mercedes-benz-c-class/hero.webp", "kind": "hero", "alt": "Mercedes-Benz C-Class exterior view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Mercedes-Benz_W206_C180_Avantgarde_in_Mojave_Silver,_front_right,_07-10-2024.jpg"},
    {"src": "/cars/mercedes-benz-c-class/rear.webp", "kind": "rear", "alt": "Mercedes-Benz C-Class rear view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Mercedes-Benz_W206_C180_Avantgarde_in_Mojave_Silver,_rear_right,_07-10-2024.jpg"},
    {"src": "/cars/mercedes-benz-c-class/interior.webp", "kind": "interior", "alt": "Mercedes-Benz C-Class interior and dashboard", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_C_200_AVANTGARDE_(W206)_interior.jpg"},
    {"src": "/cars/mercedes-benz-c-class/cutout.webp", "kind": "cutout", "alt": "Mercedes-Benz C-Class with the background removed", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Mercedes-Benz_W206_C180_Avantgarde_in_Mojave_Silver,_front_right,_07-10-2024.jpg"},
  ],
  'mercedes-benz-gla': [
    {"src": "/cars/mercedes-benz-gla/hero.webp", "kind": "hero", "alt": "Mercedes-Benz GLA exterior view", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_GLA_200d_4MATIC_(H247)_front.jpg"},
    {"src": "/cars/mercedes-benz-gla/exterior.webp", "kind": "exterior", "alt": "Mercedes-Benz GLA exterior", "credit": "Photo: Fiver, der Hellseher, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_GLA_250_e_Plug-in-Hybrid_(side)_an_der_E-Tankstelle_Museum_der_Westlausitz_Kamenz.jpg"},
    {"src": "/cars/mercedes-benz-gla/rear.webp", "kind": "rear", "alt": "Mercedes-Benz GLA rear view", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_GLA_200_d_4MATIC_Night_Edition_(H247)_rear.jpg"},
    {"src": "/cars/mercedes-benz-gla/cutout.webp", "kind": "cutout", "alt": "Mercedes-Benz GLA with the background removed", "credit": "Photo: Fiver, der Hellseher, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_GLA_250_e_Plug-in-Hybrid_(side)_an_der_E-Tankstelle_Museum_der_Westlausitz_Kamenz.jpg"},
  ],
  'mercedes-benz-eqs-suv': [
    {"src": "/cars/mercedes-benz-eqs-suv/hero.webp", "kind": "hero", "alt": "Mercedes-Benz EQS SUV exterior view", "credit": "Photo: Chanokchon, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Mercedes-Benz_EQS_450_SUV_4MATIC_AMG_Dynamic.jpg"},
    {"src": "/cars/mercedes-benz-eqs-suv/exterior.webp", "kind": "exterior", "alt": "Mercedes-Benz EQS SUV exterior", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_EQS_450_4MATIC_SUV_(X296)_front.jpg"},
    {"src": "/cars/mercedes-benz-eqs-suv/rear.webp", "kind": "rear", "alt": "Mercedes-Benz EQS SUV rear view", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_EQS_450_4MATIC_SUV_(X296)_rear.jpg"},
    {"src": "/cars/mercedes-benz-eqs-suv/interior.webp", "kind": "interior", "alt": "Mercedes-Benz EQS SUV interior and dashboard", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_EQS_450_4MATIC_SUV_(X296)_interior.jpg"},
    {"src": "/cars/mercedes-benz-eqs-suv/cutout.webp", "kind": "cutout", "alt": "Mercedes-Benz EQS SUV with the background removed", "credit": "Photo: Chanokchon, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Mercedes-Benz_EQS_450_SUV_4MATIC_AMG_Dynamic.jpg"},
  ],
  'audi-q3': [
    {"src": "/cars/audi-q3/hero.webp", "kind": "hero", "alt": "Audi Q3 exterior view", "credit": "Photo: Ethan Llamas, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2024_Audi_Q3_1.4_TFSI_S-Tronic,_06-02-2024.jpg"},
    {"src": "/cars/audi-q3/side.webp", "kind": "side", "alt": "Audi Q3 side profile", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2019_Audi_Q3_S_Line_35_TDi_S-A_2.0_Side.jpg"},
    {"src": "/cars/audi-q3/rear.webp", "kind": "rear", "alt": "Audi Q3 rear view", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2019_Audi_Q3_TFSi_35_Rear.jpg"},
    {"src": "/cars/audi-q3/interior.webp", "kind": "interior", "alt": "Audi Q3 interior and dashboard", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2019_Audi_Q3_TFSi_35_Interior.jpg"},
    {"src": "/cars/audi-q3/cutout.webp", "kind": "cutout", "alt": "Audi Q3 with the background removed", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2019_Audi_Q3_S_Line_35_TDi_S-A_2.0_Side.jpg"},
  ],
  'audi-a4': [
    {"src": "/cars/audi-a4/hero.webp", "kind": "hero", "alt": "Audi A4 exterior view", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2020_Audi_A4_S_Line_35_TDi_S-A_facelift_2.0_Front.jpg"},
    {"src": "/cars/audi-a4/exterior.webp", "kind": "exterior", "alt": "Audi A4 exterior", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2019_Audi_A4_S_Line_40_TDi_Quattro_S-Tronic_facelift_2.0_Front.jpg"},
    {"src": "/cars/audi-a4/rear.webp", "kind": "rear", "alt": "Audi A4 rear view", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2020_Audi_A4_S_Line_35_TDi_S-A_2.0_facelift_Rear.jpg"},
    {"src": "/cars/audi-a4/interior.webp", "kind": "interior", "alt": "Audi A4 interior and dashboard", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2019_Audi_A4_S_Line_40_TDi_Quattro_S-Tronic_facelift_2.0_Interior.jpg"},
    {"src": "/cars/audi-a4/cutout.webp", "kind": "cutout", "alt": "Audi A4 with the background removed", "credit": "Photo: Vauxford, CC BY-SA 4.0, via Wikimedia Commons (background removed)", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:2020_Audi_A4_S_Line_35_TDi_S-A_facelift_2.0_Front.jpg"},
  ],
  'volvo-xc40': [
    {"src": "/cars/volvo-xc40/hero.webp", "kind": "hero", "alt": "Volvo EX40 exterior view", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_(2025)_(54848375749).jpg"},
    {"src": "/cars/volvo-xc40/exterior.webp", "kind": "exterior", "alt": "Volvo EX40 exterior", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_Ultra_Twin_Motor_(ZAA-XE400AXCE2)_front.jpg"},
    {"src": "/cars/volvo-xc40/rear.webp", "kind": "rear", "alt": "Volvo EX40 rear view", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_Ultra_Twin_Motor_(ZAA-XE400AXCE2)_rear.jpg"},
    {"src": "/cars/volvo-xc40/interior.webp", "kind": "interior", "alt": "Volvo EX40 interior and dashboard", "credit": "Photo: Tokumeigakarinoaoshima, CC BY-SA 4.0, via Wikimedia Commons", "license": "CC BY-SA 4.0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_XC40_RECHARGE_Ultimate_Twin_Motor_(ZAA-XE400AXCE)_interior.jpg"},
    {"src": "/cars/volvo-xc40/cutout.webp", "kind": "cutout", "alt": "Volvo EX40 with the background removed", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons (background removed)", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Volvo_EX40_(2025)_(54848375749).jpg"},
  ],
  'porsche-911': [
    {"src": "/cars/porsche-911/hero.webp", "kind": "hero", "alt": "Porsche 911 exterior view", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Porsche_911_Carrera_(992.2,_2025)_(54872769145).jpg"},
    {"src": "/cars/porsche-911/rear.webp", "kind": "rear", "alt": "Porsche 911 rear view", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Porsche_911_Carrera_(992.2,_2025)_(54872469641).jpg"},
    {"src": "/cars/porsche-911/rear-2.webp", "kind": "rear", "alt": "Porsche 911 rear view", "credit": "Photo: TTTNIS (CC0), via Wikimedia Commons", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:2025_Porsche_911_Carrera_S_rear.jpg"},
    {"src": "/cars/porsche-911/cutout.webp", "kind": "cutout", "alt": "Porsche 911 with the background removed", "credit": "Photo: Charles from Port Chester, New York (CC0), via Wikimedia Commons (background removed)", "license": "CC0", "source": "https://commons.wikimedia.org/wiki/File:Porsche_911_Carrera_(992.2,_2025)_(54872769145).jpg"},
  ],
  'skoda-octavia-rs': [
    {"src": "/cars/skoda-octavia-rs/cutout.webp", "kind": "cutout", "alt": "Octavia RS, front three-quarter view", "credit": "Image: Skoda", "license": "Manufacturer image, rights with Skoda", "source": "https://www.skoda-auto.co.in/models/octavia-rs/octavia-rs"},
  ],
}
