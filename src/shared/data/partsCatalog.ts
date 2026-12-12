import type { ComponentGuide } from '../../domain/vehicle/models';

export const PARTS_CATALOG: ComponentGuide[] = [
  // --- MOTORCYCLE & SCOOTER ---
  {
    id: 'moto_engine_oil',
    vehicleType: 'motorcycle',
    name: 'Engine Oil',
    defaultIntervalKm: 1500,
    defaultIntervalMonths: 2,
    maintenanceSteps: [
      'Park on a flat surface using the center stand and let the engine cool for 3–5 minutes.',
      'Unscrew the dipstick, wipe it clean, re-insert without screwing it in, and check the oil level.',
      'Ensure oil sits between the lower and upper crosshatch marks and looks amber/brown, not milky or gritty.',
      'Clean or replace the oil strainer/filter screen during every oil change.'
    ],
    commonIssues: [
      {
        symptom: 'Engine runs hotter than usual or sounds louder/rougher',
        likelyCause: 'Low oil level or degraded oil viscosity',
        whatToDo: 'Check dipstick immediately. Top up if low, or drain and replace if overdue.',
        severity: 'service_soon'
      },
      {
        symptom: 'Milky, creamy white oil on the dipstick',
        likelyCause: 'Water or coolant contamination in the crankcase',
        whatToDo: 'Do not ride. Have a mechanic flush the engine and inspect seals/gaskets.',
        severity: 'stop_riding'
      }
    ]
  },
  {
    id: 'moto_gear_oil',
    vehicleType: 'motorcycle',
    name: 'Gear Oil (Scooter)',
    defaultIntervalKm: 3000,
    defaultIntervalMonths: 4,
    maintenanceSteps: [
      'Replace gear oil every second engine oil change (typically every 3,000–4,000 km).',
      'Inspect the rear wheel hub area for any fresh oil leaks around the drain or fill bolts.',
      'Always use the viscosity grade specified in your manual (commonly 10W-30 or 80W-90).'
    ],
    commonIssues: [
      {
        symptom: 'Whining or humming noise coming from the rear wheel when coasting',
        likelyCause: 'Worn final drive bearings or low/old gear oil',
        whatToDo: 'Drain and inspect gear oil for metal shavings; have rear gearbox bearings checked.',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'moto_cvt_belt',
    vehicleType: 'motorcycle',
    name: 'CVT / Drive Belt & Rollers',
    defaultIntervalKm: 10000,
    defaultIntervalMonths: 12,
    maintenanceSteps: [
      'Have the CVT housing opened and cleaned of belt dust every 5,000–6,000 km.',
      'Inspect the V-belt for cracks, fraying edges, or glazing on the inner teeth.',
      'Check flyball rollers for flat spots and inspect clutch lining thickness.'
    ],
    commonIssues: [
      {
        symptom: 'Shuddering or dragging vibration when accelerating from a stop',
        likelyCause: 'Glazed clutch shoes, dirty clutch bell, or flat-spotted rollers',
        whatToDo: 'Schedule a CVT cleaning and deglaze the clutch pads with fine sandpaper.',
        severity: 'monitor'
      },
      {
        symptom: 'Engine revs high but the scooter barely moves forward',
        likelyCause: 'Snapped drive belt',
        whatToDo: 'Pull over safely immediately—do not rev the engine further; replace the belt.',
        severity: 'stop_riding'
      }
    ]
  },
  {
    id: 'moto_brake_pads',
    vehicleType: 'motorcycle',
    name: 'Brake Pads & Shoes',
    defaultIntervalKm: 8000,
    defaultIntervalMonths: 12,
    maintenanceSteps: [
      'Shine a flashlight into the brake caliper to check remaining pad friction material (replace if under 2mm).',
      'Check the brake fluid sight glass on the handlebar—fluid should be clear/light amber, not dark brown.',
      'Test front and rear levers separately before riding to ensure firm engagement.'
    ],
    commonIssues: [
      {
        symptom: 'High-pitched squealing when braking',
        likelyCause: 'Brake dust buildup or glazed pad surface',
        whatToDo: 'Clean rotor and caliper with brake cleaner; if squeal continues, check pad thickness.',
        severity: 'monitor'
      },
      {
        symptom: 'Metallic grinding sound or spongy brake lever',
        likelyCause: 'Completely worn pads scraping the disc or air/moisture in brake fluid',
        whatToDo: 'Stop riding and replace pads immediately to avoid ruining the brake rotor.',
        severity: 'stop_riding'
      }
    ]
  },
  {
    id: 'moto_air_filter',
    vehicleType: 'motorcycle',
    name: 'Air Filter',
    defaultIntervalKm: 6000,
    defaultIntervalMonths: 6,
    maintenanceSteps: [
      'Inspect the air filter element more frequently if you ride through dusty roads or heavy traffic.',
      'Viscous paper filters should be replaced—do not wash them with water or blow with high-pressure air.',
      'Check the airbox drain tube at the bottom and empty any accumulated moisture or oil residue.'
    ],
    commonIssues: [
      {
        symptom: 'Sluggish acceleration and noticeably worse fuel consumption',
        likelyCause: 'Clogged air filter restricting airflow into the throttle body',
        whatToDo: 'Inspect and replace the air filter element.',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'moto_tires',
    vehicleType: 'motorcycle',
    name: 'Tires & Tire Pressure',
    defaultIntervalKm: 12000,
    defaultIntervalMonths: 18,
    maintenanceSteps: [
      'Check tire pressure weekly while tires are cold (typically ~29 psi front / ~33 psi rear—verify sticker on swingarm).',
      'Inspect tread grooves for embedded nails, glass, or uneven wear.',
      'Check the Tread Wear Indicator (TWI) bars inside the grooves; replace tires once tread reaches the bar.'
    ],
    commonIssues: [
      {
        symptom: 'Handlebars feel heavy or bike drifts/wobbles in corners',
        likelyCause: 'Underinflated front or rear tire',
        whatToDo: 'Check and inflate to recommended PSI immediately; inspect for slow punctures.',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'moto_battery',
    vehicleType: 'motorcycle',
    name: 'Battery',
    defaultIntervalKm: 15000,
    defaultIntervalMonths: 18,
    maintenanceSteps: [
      'Keep battery terminals clean and tight to prevent voltage drops.',
      'If your dashboard displays voltage, healthy resting voltage should be ~12.4V–12.8V and ~13.5V–14.4V while running.',
      'Avoid leaving headlights or accessories on while the engine is off.'
    ],
    commonIssues: [
      {
        symptom: 'Slow cranking, clicking sound on start, or flickering panel lights',
        likelyCause: 'Weak/dying battery or loose terminal screws',
        whatToDo: 'Tighten terminal screws first; if voltage drops below 12V on start, replace the battery.',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'moto_spark_plug',
    vehicleType: 'motorcycle',
    name: 'Spark Plug',
    defaultIntervalKm: 8000,
    defaultIntervalMonths: 12,
    maintenanceSteps: [
      'Check the spark plug cap to ensure it snaps firmly onto the plug.',
      'Inspect electrode tip color during major tune-ups: light tan/gray is healthy; black/sooty indicates rich mixture.',
      'Replace at recommended intervals to keep cold starts crisp and fuel burn efficient.'
    ],
    commonIssues: [
      {
        symptom: 'Hard starting in the morning or engine misfiring/hesitating under throttle',
        likelyCause: 'Fouled spark plug or worn electrode gap',
        whatToDo: 'Replace with the exact OEM heat-range spark plug.',
        severity: 'service_soon'
      }
    ]
  },

  // --- CAR / SUV ---
  {
    id: 'car_engine_oil',
    vehicleType: 'car',
    name: 'Engine Oil & Oil Filter',
    defaultIntervalKm: 5000,
    defaultIntervalMonths: 6,
    maintenanceSteps: [
      'Park on level ground with the engine cool, pull the dipstick, wipe clean, and re-insert to check level.',
      'Confirm oil sits between the MIN and MAX dots and is not pitch-black or sludgy.',
      'Always replace the spin-on or cartridge oil filter whenever changing engine oil.'
    ],
    commonIssues: [
      {
        symptom: 'Red oil can warning light flickers or stays on while idling',
        likelyCause: 'Low oil level, failing oil pressure sensor, or worn oil pump',
        whatToDo: 'Pull over safely and shut off the engine immediately; check dipstick before restarting.',
        severity: 'stop_riding'
      }
    ]
  },
  {
    id: 'car_filters',
    vehicleType: 'car',
    name: 'Engine & Cabin Air Filters',
    defaultIntervalKm: 15000,
    defaultIntervalMonths: 12,
    maintenanceSteps: [
      'Unclip the engine airbox and check pleats for trapped leaves, dust, or oil residue.',
      'Access the cabin filter behind the glovebox and tap out loose dust or replace if dark gray.'
    ],
    commonIssues: [
      {
        symptom: 'Weak aircon blower airflow or musty smell when turning on A/C',
        likelyCause: 'Clogged cabin air filter',
        whatToDo: 'Swap in a fresh cabin filter (usually takes under 5 minutes without tools).',
        severity: 'monitor'
      }
    ]
  },
  {
    id: 'car_brakes',
    vehicleType: 'car',
    name: 'Brake Pads & Fluid',
    defaultIntervalKm: 25000,
    defaultIntervalMonths: 24,
    maintenanceSteps: [
      'Look through the wheel spokes to check outer brake pad thickness (replace around 3mm or less).',
      'Check the brake fluid reservoir under the hood—fluid should stay near MAX and remain clear/light yellow.'
    ],
    commonIssues: [
      {
        symptom: 'Steering wheel shakes or pulses when braking at highway speeds',
        likelyCause: 'Warped front brake rotors or uneven pad deposits',
        whatToDo: 'Have rotors measured and resurfaced or replaced along with new pads.',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'car_battery',
    vehicleType: 'car',
    name: 'Car Battery',
    defaultIntervalKm: 40000,
    defaultIntervalMonths: 24,
    maintenanceSteps: [
      'Check battery terminals for white or greenish powdery corrosion and ensure clamps are tight.',
      'Watch the battery eye indicator (if equipped) and replace batteries older than 2–3 years proactively.'
    ],
    commonIssues: [
      {
        symptom: 'Slow, heavy engine cranking on startup or dimming interior lights',
        likelyCause: 'Weak battery charge or corroded terminal connection',
        whatToDo: 'Clean terminal posts and have charging voltage tested (should read ~13.8V–14.4V running).',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'car_tires',
    vehicleType: 'car',
    name: 'Tires & Rotation',
    defaultIntervalKm: 10000,
    defaultIntervalMonths: 6,
    maintenanceSteps: [
      'Check cold tire pressure monthly against the driver-side door jamb sticker (commonly 30–33 PSI).',
      'Rotate front and rear tires every 10,000 km so all four wear evenly.',
      'Inspect inner and outer tread shoulders for uneven cupping or feathering.'
    ],
    commonIssues: [
      {
        symptom: 'Car pulls steadily to the left or right on a flat road',
        likelyCause: 'Uneven tire pressure or wheel alignment out of spec',
        whatToDo: 'Equalize PSI first; if pulling continues, schedule a wheel alignment.',
        severity: 'service_soon'
      }
    ]
  },
  {
    id: 'car_coolant',
    vehicleType: 'car',
    name: 'Engine Coolant',
    defaultIntervalKm: 40000,
    defaultIntervalMonths: 24,
    maintenanceSteps: [
      'Never open the radiator cap while hot—check the translucent overflow tank level when the engine is cold.',
      'Inspect upper and lower radiator hoses for soft bulges, cracks, or dried coolant crust at clamps.'
    ],
    commonIssues: [
      {
        symptom: 'Temperature gauge climbs past halfway in traffic',
        likelyCause: 'Low coolant, stuck thermostat, or failing radiator cooling fan',
        whatToDo: 'Turn off A/C, pull over safely, let engine cool completely, and inspect coolant level.',
        severity: 'stop_riding'
      }
    ]
  },
  {
    id: 'car_wipers',
    vehicleType: 'car',
    name: 'Wiper Blades',
    defaultIntervalKm: 12000,
    defaultIntervalMonths: 12,
    maintenanceSteps: [
      'Wipe the rubber squeegee edge with a damp microfiber cloth every car wash to remove road grit.',
      'Inspect rubber edges for splits or hardening caused by sun exposure.'
    ],
    commonIssues: [
      {
        symptom: 'Streaking water films or loud chattering across the windshield',
        likelyCause: 'Hardened or torn wiper blade rubber',
        whatToDo: 'Replace wiper blades before heavy rainy season driving.',
        severity: 'monitor'
      }
    ]
  }
];
