import type {
  VehicleModelOption,
  VehicleTypeOption,
} from '../../domain/vehicle/models';

export const VEHICLE_TYPES: VehicleTypeOption[] = [
  // Two-Wheelers & Three-Wheelers
  { id: 'scooter', label: 'Scooter / Maxi-Scooter', group: 'Two-Wheelers & Three-Wheelers', template: 'scooter' },
  { id: 'underbone', label: 'Underbone', group: 'Two-Wheelers & Three-Wheelers', template: 'chain_moto' },
  { id: 'backbone', label: 'Standard / Naked / Backbone', group: 'Two-Wheelers & Three-Wheelers', template: 'chain_moto' },
  { id: 'sport_adventure', label: 'Sportbike / Cruiser / Adventure', group: 'Two-Wheelers & Three-Wheelers', template: 'chain_moto' },
  { id: 'tricycle', label: 'Tricycle / Three-Wheeler', group: 'Two-Wheelers & Three-Wheelers', template: 'chain_moto' },
  { id: 'ebike', label: 'E-Bike / Light Electric Vehicle', group: 'Two-Wheelers & Three-Wheelers', template: 'scooter' },

  // Passenger Cars & Family
  { id: 'sedan', label: 'Sedan', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'hatchback', label: 'Hatchback', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'crossover', label: 'Crossover (CUV)', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'suv', label: 'SUV', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'mpv', label: 'MPV / AUV', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'van', label: 'Van / Minivan', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'coupe', label: 'Coupe / Convertible', group: 'Passenger Cars & Family', template: 'car' },
  { id: 'wagon', label: 'Station Wagon', group: 'Passenger Cars & Family', template: 'car' },

  // Utility & Commercial
  { id: 'pickup', label: 'Pickup Truck', group: 'Utility & Commercial', template: 'car' },
  { id: 'multicab', label: 'Multicab / Kei Truck', group: 'Utility & Commercial', template: 'car' },
  { id: 'delivery_van', label: 'Light Delivery Van / L300', group: 'Utility & Commercial', template: 'car' },
  { id: 'truck_bus', label: 'Heavy Truck / Bus', group: 'Utility & Commercial', template: 'car' },
];

export const MANUFACTURERS_BY_CATEGORY: Record<'motorcycle' | 'car', string[]> = {
  motorcycle: [
    'Yamaha', 'Honda', 'Suzuki', 'Kawasaki', 'Kymco', 'SYM', 'Bristol',
    'CFMOTO', 'MotorStar', 'Rusi', 'TVS', 'Bajaj', 'Royal Enfield',
    'Benelli', 'KTM', 'Husqvarna', 'Vespa', 'Aprilia', 'BMW Motorrad',
    'Ducati', 'Triumph', 'Yadea', 'NIU', 'Other',
  ],
  car: [
    'Toyota', 'Mitsubishi', 'Honda', 'Suzuki', 'Nissan', 'Ford', 'Hyundai',
    'Kia', 'Mazda', 'Isuzu', 'Chevrolet', 'Subaru', 'MG', 'Geely', 'Chery',
    'GAC', 'BYD', 'Foton', 'JAC', 'Changan', 'Jetour', 'Volkswagen',
    'Peugeot', 'BMW', 'Mercedes-Benz', 'Lexus', 'Other',
  ],
};

const makeMotoSvg = (label: string, accent = '#244C3A') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
      <rect width="320" height="180" rx="14" fill="#F2F4F0"/>
      <line x1="36" y1="152" x2="284" y2="152" stroke="#D5DDD3" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="96" cy="126" r="24" fill="#FFFFFF" stroke="${accent}" stroke-width="4.5"/>
      <circle cx="96" cy="126" r="8" fill="#D88A35"/>
      <circle cx="224" cy="126" r="24" fill="#FFFFFF" stroke="${accent}" stroke-width="4.5"/>
      <circle cx="224" cy="126" r="8" fill="#D88A35"/>
      <path d="M96 126 L136 86 L194 86 L224 126 M136 86 L120 66 L102 66 M184 86 L202 68" fill="none" stroke="#252C29" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="160" y="34" text-anchor="middle" fill="#5A655F" font-family="system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1">${label}</text>
    </svg>`
  )}`;

const makeCarSvg = (label: string, accent = '#244C3A') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
      <rect width="320" height="180" rx="14" fill="#F2F4F0"/>
      <line x1="32" y1="146" x2="288" y2="146" stroke="#D5DDD3" stroke-width="2" stroke-dasharray="6 6"/>
      <path d="M58 118 L76 80 L134 70 L196 70 L244 90 L264 118 Z" fill="#FFFFFF" stroke="#252C29" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M136 72 L136 96 M192 72 L192 96" stroke="#D5DDD3" stroke-width="3"/>
      <circle cx="102" cy="122" r="20" fill="#FFFFFF" stroke="${accent}" stroke-width="4.5"/>
      <circle cx="102" cy="122" r="7" fill="#D88A35"/>
      <circle cx="222" cy="122" r="20" fill="#FFFFFF" stroke="${accent}" stroke-width="4.5"/>
      <circle cx="222" cy="122" r="7" fill="#D88A35"/>
      <text x="160" y="34" text-anchor="middle" fill="#5A655F" font-family="system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1">${label}</text>
    </svg>`
  )}`;

export const VEHICLE_CATALOG: VehicleModelOption[] = [
  // Scooters
  {
  id: 'yamaha-aerox',
  manufacturer: 'Yamaha',
  vehicleTypeId: 'scooter',
  name: 'Aerox 155',
  subtitle: 'Maxi-Scooter',
  imageUrl: '/vehicles/aerox-v2-s-matte-black.png',
  versions: [
    'V1 Standard',
    'V1 S',
    'V2 Standard',
    'V2 S (ABS)',
    'V3 Standard',
    'V3 SP',
  ],
  colorVariantsByVersion: {
    'V1 Standard': [
      { name: 'Race Blu', hex: '#1B4FA8', imageUrl: '/vehicles/aerox-v2-std-black-raven.png' },
      { name: 'Vibrant Orange', hex: '#E05A1E', imageUrl: '/vehicles/aerox-v2-std-black-raven.png' },
      { name: 'Black Raven', hex: '#1D2022', imageUrl: '/vehicles/aerox-v2-std-black-raven.png' },
    ],
    'V1 S': [
      { name: 'Matte Blue', hex: '#26436E', imageUrl: '/vehicles/aerox-v2-std-black-raven.png' },
      { name: 'White', hex: '#F3F4F0', imageUrl: '/vehicles/aerox-v2-std-black-raven.png' },
    ],
    'V2 Standard': [
      { name: 'Race Blu', hex: '#1B4FA8', imageUrl: '/vehicles/aerox-v2-std-race-blu.png' },
      { name: 'Red', hex: '#B92522', imageUrl: '/vehicles/aerox-v2-std-red.png' },
      { name: 'Dark Gray', hex: '#43484A', imageUrl: '/vehicles/aerox-v2-std-matte-grey.png' },
      { name: 'Black Raven', hex: '#1D2022', imageUrl: '/vehicles/aerox-v2-std-black-raven.png' },
      { name: 'Matte Grey', hex: '#6F7578', imageUrl: '/vehicles/aerox-v2-std-matte-grey.png' },
      { name: 'Cyan Storm', hex: '#29A8B8', imageUrl: '/vehicles/aerox-v2-std-cyan-storm.png' },
    ],
    'V2 S (ABS)': [
      { name: 'Matte Black', hex: '#1A1D1B', imageUrl: '/vehicles/aerox-v2-s-matte-black.png' },
      { name: 'Premium White', hex: '#F4F5F1', imageUrl: '/vehicles/aerox-v2-s-matte-black.png' },
    ],
    'V3 Standard': [
      { name: 'Race Blu', hex: '#1B4FA8', imageUrl: '/vehicles/aerox-v3-std-race-blu.webp' },
      { name: 'Glaze Blue', hex: '#DCE7EE', imageUrl: '/vehicles/aerox-v3-std-glaze-blue.webp' },
      { name: 'Yamaha Black', hex: '#181A1B', imageUrl: '/vehicles/aerox-v3-std-black.png' },
      { name: 'Premier Purple', hex: '#6D43A4', imageUrl: '/vehicles/aerox-v3-std-premier-purple.webp' },
    ],
    'V3 SP': [
      { name: 'Matte Blue', hex: '#24416B', imageUrl: '/vehicles/aerox-v3-sp-matte-blue.webp' },
    ],
  },
},
  { id: 'yamaha-nmax', manufacturer: 'Yamaha', vehicleTypeId: 'scooter', name: 'NMAX 155', subtitle: 'Maxi-Scooter', imageUrl: makeMotoSvg('YAMAHA • 155CC') },
  { id: 'yamaha-mio-i125', manufacturer: 'Yamaha', vehicleTypeId: 'scooter', name: 'Mio i 125', subtitle: 'Scooter', imageUrl: makeMotoSvg('YAMAHA • 125CC') },
  { id: 'yamaha-fazzio', manufacturer: 'Yamaha', vehicleTypeId: 'scooter', name: 'Mio Fazzio', subtitle: 'Hybrid Scooter', imageUrl: makeMotoSvg('YAMAHA • 125CC') },
  { id: 'honda-click125', manufacturer: 'Honda', vehicleTypeId: 'scooter', name: 'Click 125i', subtitle: 'Scooter', imageUrl: makeMotoSvg('HONDA • 125CC') },
  { id: 'honda-click160', manufacturer: 'Honda', vehicleTypeId: 'scooter', name: 'Click 160', subtitle: 'Scooter', imageUrl: makeMotoSvg('HONDA • 160CC') },
  { id: 'honda-pcx160', manufacturer: 'Honda', vehicleTypeId: 'scooter', name: 'PCX 160', subtitle: 'Maxi-Scooter', imageUrl: makeMotoSvg('HONDA • 160CC') },
  { id: 'honda-adv160', manufacturer: 'Honda', vehicleTypeId: 'scooter', name: 'ADV 160', subtitle: 'Adventure Scooter', imageUrl: makeMotoSvg('HONDA • 160CC') },
  { id: 'suzuki-burgman', manufacturer: 'Suzuki', vehicleTypeId: 'scooter', name: 'Burgman Street', subtitle: 'Maxi-Scooter', imageUrl: makeMotoSvg('SUZUKI • 125CC') },
  { id: 'kymco-like150', manufacturer: 'Kymco', vehicleTypeId: 'scooter', name: 'Like 150i', subtitle: 'Classic Scooter', imageUrl: makeMotoSvg('KYMCO • 150CC') },

  // Underbone & Backbone
  { id: 'yamaha-sniper155', manufacturer: 'Yamaha', vehicleTypeId: 'underbone', name: 'Sniper 155', subtitle: 'Underbone', imageUrl: makeMotoSvg('YAMAHA • 155CC') },
  { id: 'suzuki-raider150', manufacturer: 'Suzuki', vehicleTypeId: 'underbone', name: 'Raider R150 FI', subtitle: 'Underbone', imageUrl: makeMotoSvg('SUZUKI • 150CC') },
  { id: 'suzuki-smash115', manufacturer: 'Suzuki', vehicleTypeId: 'underbone', name: 'Smash 115', subtitle: 'Underbone', imageUrl: makeMotoSvg('SUZUKI • 115CC') },
  { id: 'honda-winnerx', manufacturer: 'Honda', vehicleTypeId: 'underbone', name: 'Winner X', subtitle: 'Underbone', imageUrl: makeMotoSvg('HONDA • 150CC') },
  { id: 'honda-tmx125', manufacturer: 'Honda', vehicleTypeId: 'backbone', name: 'TMX 125 Alpha', subtitle: 'Backbone', imageUrl: makeMotoSvg('HONDA • 125CC') },
  { id: 'yamaha-mt15', manufacturer: 'Yamaha', vehicleTypeId: 'backbone', name: 'MT-15', subtitle: 'Naked Bike', imageUrl: makeMotoSvg('YAMAHA • 155CC') },
  { id: 'kawasaki-barako', manufacturer: 'Kawasaki', vehicleTypeId: 'backbone', name: 'Barako II 175', subtitle: 'Backbone', imageUrl: makeMotoSvg('KAWASAKI • 175CC') },

  // Sedans & Hatchbacks
  { id: 'toyota-vios', manufacturer: 'Toyota', vehicleTypeId: 'sedan', name: 'Toyota Vios', subtitle: 'Sedan', imageUrl: makeCarSvg('TOYOTA • SEDAN') },
  { id: 'honda-city', manufacturer: 'Honda', vehicleTypeId: 'sedan', name: 'Honda City', subtitle: 'Sedan', imageUrl: makeCarSvg('HONDA • SEDAN') },
  { id: 'suzuki-dzire', manufacturer: 'Suzuki', vehicleTypeId: 'sedan', name: 'Suzuki Dzire', subtitle: 'Sedan', imageUrl: makeCarSvg('SUZUKI • SEDAN') },
  { id: 'mitsubishi-mirage-g4', manufacturer: 'Mitsubishi', vehicleTypeId: 'sedan', name: 'Mirage G4', subtitle: 'Sedan', imageUrl: makeCarSvg('MITSUBISHI • SEDAN') },
  { id: 'toyota-wigo', manufacturer: 'Toyota', vehicleTypeId: 'hatchback', name: 'Toyota Wigo', subtitle: 'Hatchback', imageUrl: makeCarSvg('TOYOTA • HATCHBACK') },
  { id: 'honda-brio', manufacturer: 'Honda', vehicleTypeId: 'hatchback', name: 'Honda Brio', subtitle: 'Hatchback', imageUrl: makeCarSvg('HONDA • HATCHBACK') },
  { id: 'suzuki-spresso', manufacturer: 'Suzuki', vehicleTypeId: 'hatchback', name: 'Suzuki S-Presso', subtitle: 'Hatchback', imageUrl: makeCarSvg('SUZUKI • HATCHBACK') },

  // Crossovers, SUVs, MPVs & Pickups
  { id: 'toyota-raize', manufacturer: 'Toyota', vehicleTypeId: 'crossover', name: 'Toyota Raize', subtitle: 'Crossover', imageUrl: makeCarSvg('TOYOTA • CUV') },
  { id: 'toyota-fortuner', manufacturer: 'Toyota', vehicleTypeId: 'suv', name: 'Toyota Fortuner', subtitle: 'SUV', imageUrl: makeCarSvg('TOYOTA • SUV') },
  { id: 'mitsubishi-montero', manufacturer: 'Mitsubishi', vehicleTypeId: 'suv', name: 'Montero Sport', subtitle: 'SUV', imageUrl: makeCarSvg('MITSUBISHI • SUV') },
  { id: 'toyota-innova', manufacturer: 'Toyota', vehicleTypeId: 'mpv', name: 'Toyota Innova', subtitle: 'MPV', imageUrl: makeCarSvg('TOYOTA • MPV') },
  { id: 'mitsubishi-xpander', manufacturer: 'Mitsubishi', vehicleTypeId: 'mpv', name: 'Xpander', subtitle: 'MPV', imageUrl: makeCarSvg('MITSUBISHI • MPV') },
  { id: 'suzuki-ertiga', manufacturer: 'Suzuki', vehicleTypeId: 'mpv', name: 'Suzuki Ertiga', subtitle: 'MPV', imageUrl: makeCarSvg('SUZUKI • MPV') },
  { id: 'toyota-hilux', manufacturer: 'Toyota', vehicleTypeId: 'pickup', name: 'Toyota Hilux', subtitle: 'Pickup', imageUrl: makeCarSvg('TOYOTA • PICKUP') },
  { id: 'ford-ranger', manufacturer: 'Ford', vehicleTypeId: 'pickup', name: 'Ford Ranger', subtitle: 'Pickup', imageUrl: makeCarSvg('FORD • PICKUP') },
];

export function getSavedVehicleImageUrl(vehicle: {
  imageUrl?: string;
  name: string;
  manufacturer?: string;
}): string | undefined {
  if (vehicle.imageUrl?.trim()) return vehicle.imageUrl.trim();
  return VEHICLE_CATALOG.find(
    (item) =>
      item.name.toLowerCase() === vehicle.name.trim().toLowerCase() &&
      (!vehicle.manufacturer ||
        item.manufacturer.toLowerCase() === vehicle.manufacturer.trim().toLowerCase())
  )?.imageUrl;
}