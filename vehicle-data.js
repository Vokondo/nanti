// =====================================================================
//  Nanti vehicles: the 12 models shown on the listing, and the actual
//  cars available under each model (shown on vehicle.html?id=<model>).
//  Prices are GH₵ per day with a driver.
//  Photos: images/vehicle-<model>.jpg for the model (1600 × 1000),
//  images/vehicle-<model>-<n>.jpg for each car (n = 1, 2, 3 … in list order).
//  A car without its own photo shows the model photo.
// =====================================================================

// The WhatsApp number that receives bookings is set in config.js (NANTI_WHATSAPP).

// transmission applies to every car of a model (sample values: check them).
const VEHICLES = [
  { id: 'corolla',  name: 'Toyota Corolla',       type: 'car',     typeLabel: 'Saloon car',     seats: 4,  bags: 2,  ac: true, price: 600,  tag: 'Airport favourite', best: 'Airport pickups, business trips and errands around town.', transmission: 'Automatic' },
  { id: 'prado',    name: 'Toyota Prado',          type: 'suv',     typeLabel: 'SUV',            seats: 7,  bags: 4,  ac: true, price: 1800, tag: 'Executive',         best: 'VIP guests, wedding couples and trips on rough roads.', transmission: 'Automatic' },
  { id: 'hiace',    name: 'Toyota Hiace',          type: 'minibus', typeLabel: 'Minibus',        seats: 15, bags: 10, ac: true, price: 1400, tag: 'Most booked',       best: 'Family outings, church groups and airport group transfers.', transmission: 'Manual' },
  { id: 'sprinter', name: 'Mercedes Sprinter',     type: 'minibus', typeLabel: 'Executive van',  seats: 18, bags: 12, ac: true, price: 1900, tag: null,                best: 'Conferences, corporate shuttles and wedding guests.', transmission: 'Automatic' },
  { id: 'coaster',  name: 'Toyota Coaster',        type: 'bus',     typeLabel: 'Midi bus',       seats: 30, bags: 20, ac: true, price: 2500, tag: null,                best: 'Organization trips, large church events and staff outings.', transmission: 'Manual' },
  { id: 'coach',    name: 'Yutong Coach',          type: 'bus',     typeLabel: 'Coach',          seats: 50, bags: 40, ac: true, price: 4500, tag: 'Long distance',     best: 'Inter-city tours and big conference delegations.', transmission: 'Automatic' },
  // The home page shows the first 6 above; the full list is on vehicles.html.
  { id: 'elantra',  name: 'Hyundai Elantra',       type: 'car',     typeLabel: 'Saloon car',     seats: 4,  bags: 2,  ac: true, price: 650,  tag: null,                best: 'Everyday hire, shopping runs and short city trips.', transmission: 'Automatic' },
  { id: 'camry',    name: 'Toyota Camry',          type: 'car',     typeLabel: 'Executive car',  seats: 4,  bags: 3,  ac: true, price: 900,  tag: 'Executive',         best: 'Client pickups, business meetings and hotel transfers.', transmission: 'Automatic' },
  { id: 'fortuner', name: 'Toyota Fortuner',       type: 'suv',     typeLabel: 'SUV',            seats: 7,  bags: 4,  ac: true, price: 1500, tag: null,                best: 'Family trips and journeys outside the city.', transmission: 'Automatic' },
  { id: 'landcruiser', name: 'Toyota Land Cruiser V8', type: 'suv', typeLabel: 'Luxury SUV',     seats: 7,  bags: 5,  ac: true, price: 2800, tag: 'VIP',               best: 'Dignitaries, bridal cars and premium airport arrivals.', transmission: 'Automatic' },
  { id: 'urvan',    name: 'Nissan Urvan',          type: 'minibus', typeLabel: 'Minibus',        seats: 15, bags: 10, ac: true, price: 1300, tag: null,                best: 'Staff shuttles, youth groups and day trips.', transmission: 'Manual' },
  { id: 'rosa',     name: 'Mitsubishi Rosa',       type: 'bus',     typeLabel: 'Midi bus',       seats: 29, bags: 20, ac: true, price: 2400, tag: null,                best: 'Wedding guests, organization outings and church events.', transmission: 'Manual' },
];

// The actual cars under each model. Sample entries: replace with the real cars.
// The listing shows each model's price above as "from"; keep each car's price at or above it.
const UNITS = {
  corolla: [{ year: 2019, colour: 'Silver', area: 'East Legon', price: 600 }, { year: 2020, colour: 'White', area: 'Airport Residential', price: 650 }, { year: 2018, colour: 'Grey', area: 'Spintex', price: 620 }],
  prado: [{ year: 2021, colour: 'Black', area: 'Cantonments', price: 1900 }, { year: 2019, colour: 'White', area: 'East Legon', price: 1800 }, { year: 2018, colour: 'Silver', area: 'Airport Residential', price: 1850 }],
  hiace: [{ year: 2020, colour: 'White', area: 'Madina', price: 1400 }, { year: 2019, colour: 'Silver', area: 'Kasoa', price: 1420 }, { year: 2021, colour: 'White', area: 'Spintex', price: 1550 }],
  sprinter: [{ year: 2021, colour: 'Silver', area: 'Airport Residential', price: 1950 }, { year: 2019, colour: 'White', area: 'Tema', price: 1900 }],
  coaster: [{ year: 2019, colour: 'White', area: 'Achimota', price: 2500 }, { year: 2018, colour: 'White', area: 'Tema', price: 2550 }, { year: 2020, colour: 'Silver', area: 'Adenta', price: 2600 }],
  coach: [{ year: 2020, colour: 'White', area: 'Kaneshie', price: 4500 }, { year: 2019, colour: 'White', area: 'Tema', price: 4700 }],
  elantra: [{ year: 2019, colour: 'Blue', area: 'Osu', price: 650 }, { year: 2020, colour: 'White', area: 'Dansoman', price: 680 }, { year: 2018, colour: 'Grey', area: 'Madina', price: 700 }],
  camry: [{ year: 2021, colour: 'Black', area: 'Cantonments', price: 950 }, { year: 2020, colour: 'Silver', area: 'East Legon', price: 900 }, { year: 2019, colour: 'White', area: 'Labone', price: 920 }],
  fortuner: [{ year: 2020, colour: 'White', area: 'East Legon', price: 1500 }, { year: 2019, colour: 'Grey', area: 'Spintex', price: 1550 }],
  landcruiser: [{ year: 2022, colour: 'Black', area: 'Cantonments', price: 2900 }, { year: 2020, colour: 'White', area: 'Airport Residential', price: 2800 }],
  urvan: [{ year: 2019, colour: 'White', area: 'Madina', price: 1300 }, { year: 2020, colour: 'Silver', area: 'Achimota', price: 1350 }, { year: 2018, colour: 'White', area: 'Kasoa', price: 1380 }],
  rosa: [{ year: 2019, colour: 'White', area: 'Tema', price: 2400 }, { year: 2020, colour: 'White', area: 'Adenta', price: 2450 }],
};


const cedi = n => 'GH₵ ' + Number(n).toLocaleString('en-GH');
