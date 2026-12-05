export interface CitySystemItem {
  id: string;
  title: string;
  subtitle: string;
  year2026: string;
  year2126: string;
  metricLabel: string;
  metricValue: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
}

export const CITY_SYSTEMS: CitySystemItem[] = [
  {
    id: 'sky-transit',
    title: 'Flying Public Transportation',
    subtitle: 'Autonomous mag-lift aerial corridors',
    year2026: 'Ground highways, diesel buses, congested commuter rail corridors.',
    year2126: 'Quiet zero-emission electric tilt-pods cruising dedicated 3D aerial sky-lanes.',
    metricLabel: 'Transit Speed',
    metricValue: '420 km/h',
    cameraPos: [9, 6.5, 11],
    targetPos: [0, 3.8, 0],
  },
  {
    id: 'arcology',
    title: 'Extremely Tall Smart Buildings',
    subtitle: 'Self-healing carbon-graphene superstructures',
    year2026: 'Steel-and-concrete towers dependent on external power and water grids.',
    year2126: 'Kilometer-scale arcologies generating solar skin power and recycling 96% of water.',
    metricLabel: 'Peak Elevation',
    metricValue: '1,480 m',
    cameraPos: [7.5, 9.2, 10],
    targetPos: [0, 4.5, 0],
  },
  {
    id: 'vertical-forest',
    title: 'Vertical Forests & Rooftop Gardens',
    subtitle: 'Living ecological facades and microclimates',
    year2026: 'Isolated street parks and ornamental rooftop planters.',
    year2126: 'Multi-level botanical terraces cooling urban air by 4.5 °C and supplying fresh produce.',
    metricLabel: 'Canopy Density',
    metricValue: '68% Facade',
    cameraPos: [-8.5, 6.2, 9.5],
    targetPos: [-2.2, 3.2, -0.5],
  },
  {
    id: 'ocean-city',
    title: 'Floating Ocean Cities',
    subtitle: 'Buoyant modular marine habitats',
    year2026: 'Experimental offshore rigs and vulnerable coastal seawalls.',
    year2126: 'Hexagonal self-stabilizing marine districts harvesting tidal energy and desalinating water.',
    metricLabel: 'Marine Districts',
    metricValue: '140 Hubs',
    cameraPos: [10.5, 4.8, 12.5],
    targetPos: [5.5, 0.8, 4.2],
  },
  {
    id: 'underground',
    title: 'Underground Transportation',
    subtitle: 'Vacuum-tube continental freight & express',
    year2026: 'Shallow metro tunnels limited to 80–110 km/h.',
    year2126: 'Subterranean maglev vacuum tubes linking coastal megacities in under 25 minutes.',
    metricLabel: 'Tube Velocity',
    metricValue: '1,120 km/h',
    cameraPos: [-6.5, 2.8, 12.5],
    targetPos: [0, -0.4, 4.8],
  },
  {
    id: 'ai-grid',
    title: 'AI-Managed City Infrastructure',
    subtitle: 'Predictive civic orchestration',
    year2026: 'Reactive traffic lights and manual utility dispatch.',
    year2126: 'Distributed civic AI balancing water pressure, autonomous traffic, and thermal loads in real time.',
    metricLabel: 'Grid Efficiency',
    metricValue: '99.4%',
    cameraPos: [12, 8.5, 13],
    targetPos: [0, 2.5, 0],
  },
  {
    id: 'smart-energy',
    title: 'Smart Energy Systems',
    subtitle: 'Compact fusion + perovskite solar skins',
    year2026: 'Fossil baseload supplemented by intermittent solar and wind farms.',
    year2126: 'Every window pane harvests photons while micro-fusion nodes supply continuous clean baseload.',
    metricLabel: 'Carbon Footprint',
    metricValue: 'Net Negative',
    cameraPos: [-10, 7.8, 11],
    targetPos: [2.4, 3.4, -1.6],
  },
];

export interface HumanLifeHotspot {
  id: string;
  label: string;
  title: string;
  summary: string;
  detail: string;
  pinX: number; // percentage
  pinY: number; // percentage
  spec: string;
}

export const HUMAN_LIFE_HOTSPOTS: HumanLifeHotspot[] = [
  {
    id: 'smart-home',
    label: '01',
    title: 'Intelligent Smart Homes',
    summary: 'Adaptive bioclimatic living walls that regulate oxygen, acoustics, and circadian daylight.',
    detail: 'Windows dynamically tint based on solar glare while acoustic metamaterial panels silence urban noise to library calm.',
    pinX: 24,
    pinY: 32,
    spec: '21.5 °C · 21.4% O₂ · Zero Grid Draw',
  },
  {
    id: 'holo-comms',
    label: '02',
    title: 'Holographic Communication',
    summary: 'Volumetric light-field calls rendering lifelike presence across continents and Mars relays.',
    detail: 'Photonic tables project crisp 3D spatial figures with tactile ultrasonic air-feedback, replacing flat 2D screens.',
    pinX: 55,
    pinY: 71,
    spec: '8K Light-Field · Sub-2ms Earth Latency',
  },
  {
    id: 'robot-helper',
    label: '03',
    title: 'Robotic Household Helpers',
    summary: 'Dexterous domestic companions handling culinary prep, repairs, and elder care.',
    detail: 'Tactile-skin actuators allow robots to fold delicate fabrics, tend indoor hydroponics, and assist mobility safely.',
    pinX: 16,
    pinY: 54,
    spec: 'Solid-State Cell · 72h Continuous Duty',
  },
  {
    id: 'ai-assistant',
    label: '04',
    title: 'AI Personal Assistants',
    summary: 'Private local-first cognitive partners orchestrating schedules, nutrition, and research.',
    detail: 'Your personal intelligence runs on encrypted home silicon, negotiating logistics and summarizing global science.',
    pinX: 44,
    pinY: 48,
    spec: 'Local Quantum-Resistant Enclave',
  },
  {
    id: 'virtual-classroom',
    label: '05',
    title: 'Virtual Classrooms & Careers',
    summary: 'Shared spatial laboratories where students dissect stars or molecules alongside global mentors.',
    detail: 'Careers center around ecological engineering, orbital logistics, AI ethics, and deep-sea restoration.',
    pinX: 78,
    pinY: 38,
    spec: 'Global Spatial Campus · Any Language',
  },
  {
    id: 'healthcare',
    label: '06',
    title: 'Advanced Healthcare',
    summary: 'Continuous molecular diagnostics and cellular longevity therapies inside the home.',
    detail: 'Mirror-integrated spectral scanners detect biomarkers weeks before symptoms appear, synthesizing personalized peptides.',
    pinX: 66,
    pinY: 52,
    spec: 'Preventive Bio-Scan · 118 yr Avg Lifespan',
  },
];

export interface MarsZone {
  id: string;
  name: string;
  category: string;
  description: string;
  metrics: { label: string; value: string }[];
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
}

export const MARS_ZONES: MarsZone[] = [
  {
    id: 'biodomes',
    name: 'Transparent Biodomes',
    category: 'Jezero Crater · Sector 01',
    description:
      'Triple-layered aerogel and sintered Martian silica domes shield thriving forest gardens and agricultural terraces from cosmic radiation while admitting natural sunlight.',
    metrics: [
      { label: 'Internal Pressure', value: '101.3 kPa' },
      { label: 'Crop Yield', value: '42 Tons/yr' },
    ],
    cameraPos: [4.2, 3.8, 9.2],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'habitats',
    name: 'Oxygen-Controlled Habitats',
    category: 'Pressurized Regolith Modules',
    description:
      'Interlocking basalt-printed habitat cylinders convert atmospheric CO₂ directly into breathable oxygen via solid-oxide electrolysis, housing 18,400 permanent residents.',
    metrics: [
      { label: 'O₂ Recovery', value: '99.1%' },
      { label: 'Population', value: '18,400' },
    ],
    cameraPos: [-6.8, 3.4, 7.6],
    targetPos: [-3.2, 1.0, -1.2],
  },
  {
    id: 'spaceport',
    name: 'Interplanetary Spacecraft & Tourism',
    category: 'Ares Orbital Transit Pad',
    description:
      'Fusion-plasma liners complete Earth–Mars crossings in 38 days, carrying both orbital researchers and civilian space-tourism travelers.',
    metrics: [
      { label: 'Transit Time', value: '38 Days' },
      { label: 'Propulsion', value: 'D-He3 Fusion' },
    ],
    cameraPos: [8.6, 4.6, 6.2],
    targetPos: [4.6, 1.4, -2.5],
  },
  {
    id: 'orbital-moon',
    name: 'Space Stations & Moon Colonies',
    category: 'Cislunar & Phobos Network',
    description:
      'Lunar South Pole research colonies refine helium-3 and water ice, feeding rotating orbital shipyard stations that assemble deep-space vessels.',
    metrics: [
      { label: 'Lunar Outposts', value: '12 Bases' },
      { label: 'Orbital Rings', value: '4 Stations' },
    ],
    cameraPos: [2.5, 9.5, 16.5],
    targetPos: [0, 3.5, -2],
  },
];

export interface EarthScenarioData {
  id: 'restored' | 'challenged';
  title: string;
  subtitle: string;
  image: string;
  summary: string;
  pillars: { title: string; detail: string }[];
  metrics: { label: string; value: string; delta: string }[];
  tempCurve: number[]; // 2026..2126 normalized points
}

export const EARTH_SCENARIOS: Record<'restored' | 'challenged', EarthScenarioData> = {
  restored: {
    id: 'restored',
    title: 'Future 1 — Restored Earth',
    subtitle: 'Planetary Stewardship & Ecological Regeneration',
    image: '/src/assets/images/restored_earth_2126_1796476149407.jpg',
    summary:
      'A century of atmospheric carbon drawdown, ocean plastic bio-remediation, and dense vertical agriculture allows 45% of continental landmass to return to self-sustaining wilderness.',
    pillars: [
      {
        title: 'Reforestation & Wild Corridors',
        detail: '2.1 trillion drone-seeded native trees restore tropical and boreal carbon sinks.',
      },
      {
        title: 'Cleaner Oceans',
        detail: 'Autonomous solar skimmers and engineered marine microbes clear microplastics from gyres.',
      },
      {
        title: 'Smart Environmental Monitoring',
        detail: 'Orbital lidar and soil bio-sensors prevent wildfires and track biodiversity hourly.',
      },
      {
        title: 'Vertical Agriculture & Renewables',
        detail: 'Indoor aeroponic towers cut farmland water usage by 92% while tidal & fusion grids power cities.',
      },
    ],
    metrics: [
      { label: 'Global Temp Delta', value: '+1.15 °C', delta: '-0.45 °C peak recovery' },
      { label: 'Atmospheric CO₂', value: '312 ppm', delta: 'Pre-2000 equilibrium' },
      { label: 'Clean Energy Share', value: '99.4%', delta: 'Zero coal/oil grid' },
    ],
    tempCurve: [1.3, 1.48, 1.55, 1.45, 1.32, 1.22, 1.15],
  },
  challenged: {
    id: 'challenged',
    title: 'Future 2 — Challenged Earth',
    subtitle: 'High-Adaptation Coastal Survival & Geo-Shielding',
    image: '/src/assets/images/challenged_earth_2126_1796476150446.jpg',
    summary:
      'Delayed decarbonization drives rising oceans and volatile superstorms, forcing humanity to construct monumental coastal seawalls and climate-controlled geodesic habitat enclaves.',
    pillars: [
      {
        title: 'Rising Sea Levels',
        detail: '1.8-meter ocean rise reshapes coastlines, turning historic ports into fortified tidal basins.',
      },
      {
        title: 'Extreme Climate Conditions',
        detail: 'Equatorial heat domes shift agriculture toward high-latitude subterranean greenhouses.',
      },
      {
        title: 'Protected Human Habitats',
        detail: 'Pressurized coastal biodomes maintain filtered air and stable temperatures amid storm fronts.',
      },
      {
        title: 'Climate Adaptation Technology',
        detail: 'Dynamic storm barriers, atmospheric aerosol shields, and closed-loop desalination keep cities viable.',
      },
    ],
    metrics: [
      { label: 'Global Temp Delta', value: '+3.10 °C', delta: '+1.8 °C above 2026' },
      { label: 'Mean Sea Rise', value: '+1.84 m', delta: '42 coastal seawalls active' },
      { label: 'Domed Population', value: '38%', delta: 'Climate-shielded zones' },
    ],
    tempCurve: [1.3, 1.65, 2.05, 2.4, 2.75, 2.95, 3.1],
  },
};

export interface TechModule {
  id: string;
  title: string;
  category: string;
  description: string;
  statLabel: string;
  statValue: string;
  radarScores: [number, number, number, number, number, number]; // Autonomy, Bio-Sync, Energy, Speed, Scale, Safety
}

export const TECH_MODULES: TechModule[] = [
  {
    id: 'agi',
    title: 'Advanced Artificial Intelligence',
    category: 'Cognitive Infrastructure',
    description:
      'Explainable photonic-neural architectures collaborate with human scientists to model protein folding, fusion plasma stability, and planetary climate physics in seconds.',
    statLabel: 'Photonic Compute',
    statValue: '10²⁴ FLOPS',
    radarScores: [96, 70, 82, 99, 98, 92],
  },
  {
    id: 'holography',
    title: 'Holographic Interfaces',
    category: 'Spatial Light-Field',
    description:
      'Glasses-free volumetric wave-guide displays project crisp interactive schematics into mid-air with ultrasonic haptic resistance.',
    statLabel: 'Voxel Density',
    statValue: '1.2B / cm³',
    radarScores: [65, 78, 88, 94, 86, 95],
  },
  {
    id: 'robotics',
    title: 'Intelligent Robotics',
    category: 'Autonomous Actuation',
    description:
      'Soft-muscle biomimetic robots repair deep-sea cables, assemble orbital habitats, and perform hazardous disaster rescue alongside human crews.',
    statLabel: 'Tactile Precision',
    statValue: '0.02 mm',
    radarScores: [92, 68, 84, 86, 91, 94],
  },
  {
    id: 'medtech',
    title: 'AI-Assisted Medical Systems',
    category: 'Regenerative Medicine',
    description:
      'Cellular nanocarriers and AI-guided surgical suites repair damaged organs in situ and eradicate hereditary genetic disorders.',
    statLabel: 'Diagnostic Lead',
    statValue: '14 Weeks Early',
    radarScores: [85, 99, 90, 88, 82, 98],
  },
  {
    id: 'bci',
    title: 'Brain-Computer Interfaces',
    category: 'Non-Invasive Neural Link',
    description:
      'Optical transcranial sensors restore speech and motor control to injured patients and enable instant silent collaboration with design tools.',
    statLabel: 'Signal Bandwidth',
    statValue: '4.8 Gbps',
    radarScores: [72, 98, 93, 95, 76, 96],
  },
  {
    id: 'labs-transit',
    title: 'Labs & Future Transit Networks',
    category: 'Cryo-Maglev & Orbital Links',
    description:
      'Automated synthesis laboratories discover room-temperature superconductors that power continental maglev networks and orbital mass drivers.',
    statLabel: 'Network Uptime',
    statValue: '99.998%',
    radarScores: [94, 62, 95, 97, 99, 93],
  },
];

export interface ComparisonDomain {
  id: string;
  domain: string;
  y2026: {
    headline: string;
    detail: string;
    metric: string;
  };
  y2126: {
    headline: string;
    detail: string;
    metric: string;
  };
}

export const COMPARISON_DOMAINS: ComparisonDomain[] = [
  {
    id: 'transportation',
    domain: 'Transportation',
    y2026: {
      headline: 'Asphalt Highways & Jetliners',
      detail: 'Fossil-fuel vehicles transitioning toward early EVs; commercial aviation takes 14+ hours cross-ocean.',
      metric: '900 km/h Max Commercial',
    },
    y2126: {
      headline: 'Subterranean Vac-Tubes & Sky Pods',
      detail: 'Autonomous aerial shuttles and continental maglev vacuum tubes connect cities silently in minutes.',
      metric: '1,120 km/h Ground · Sub-Orbital Hop',
    },
  },
  {
    id: 'education',
    domain: 'Education',
    y2026: {
      headline: 'Lecture Halls & 2D Video Courses',
      detail: 'Standardized curricula delivered via classrooms and flat-screen remote video calls.',
      metric: 'Fixed 4-Year Degrees',
    },
    y2126: {
      headline: 'Spatial Holographic Apprenticeship',
      detail: 'Lifelong adaptive AI mentors guide hands-on holographic simulations shared across Earth and Mars.',
      metric: 'Continuous Neural & Lab Mastery',
    },
  },
  {
    id: 'communication',
    domain: 'Communication',
    y2026: {
      headline: 'Smartphones & Flat Screens',
      detail: 'Text, voice, and 2D video conferencing constrained to pocket glass displays.',
      metric: '2D Audio-Visual Packets',
    },
    y2126: {
      headline: 'Ambient Light-Field Presence',
      detail: 'Real-time holographic rooms with zero-lag neural language translation bridge every culture.',
      metric: 'Full Spatial Volumetric Presence',
    },
  },
  {
    id: 'healthcare',
    domain: 'Healthcare',
    y2026: {
      headline: 'Reactive Symptom Treatment',
      detail: 'Hospital visits after illness emerges; generalized pharmaceuticals and invasive surgeries.',
      metric: '~73 Years Global Life Expectancy',
    },
    y2126: {
      headline: 'Predictive Cellular Regeneration',
      detail: 'Continuous home bio-telemetry and custom mRNA/nanocarrier repair prevent chronic disease.',
      metric: '118+ Years Healthy Lifespan',
    },
  },
  {
    id: 'agriculture',
    domain: 'Agriculture',
    y2026: {
      headline: 'Open-Field Monoculture',
      detail: 'Weather-dependent horizontal farming consuming 70% of global freshwater withdrawals.',
      metric: '1 Harvest Cycle / Season',
    },
    y2126: {
      headline: 'Closed-Loop Vertical Aeroponics',
      detail: 'AI-tuned indoor botanical towers harvest year-round inside cities using 92% less water.',
      metric: '12+ Harvest Cycles / Year',
    },
  },
  {
    id: 'architecture',
    domain: 'Architecture',
    y2026: {
      headline: 'Concrete & Glass Heat Islands',
      detail: 'High-carbon Portland cement towers radiating heat and relying on centralized fossil power.',
      metric: 'Net Carbon Emitter',
    },
    y2126: {
      headline: 'Living Carbon-Negative Arcologies',
      detail: 'Graphene-timber skyscrapers wrapped in vertical forests generate clean energy and purify city air.',
      metric: 'Self-Sustaining Eco-Towers',
    },
  },
  {
    id: 'civilization',
    domain: 'Human Civilization',
    y2026: {
      headline: 'Single-Planet Resource Competition',
      detail: '8.2 billion people navigating geopolitical fragmentation and rising ecological strain.',
      metric: '1 Habitable World',
    },
    y2126: {
      headline: 'Interplanetary Cooperative Steward',
      detail: '10.4 billion humans connected by abundant clean fusion energy, automated labor, and shared planetary care.',
      metric: 'Earth · Orbit · Luna · Mars',
    },
  },
  {
    id: 'space',
    domain: 'Space Exploration',
    y2026: {
      headline: 'Early Reusable Rockets & LEO Stations',
      detail: 'Brief crewed lunar return missions and small orbital outposts for government astronauts.',
      metric: '< 15 Humans in Space',
    },
    y2126: {
      headline: 'Permanent Biodomes & Fusion Liners',
      detail: 'Thriving Martian cities, lunar research bases, and civilian orbital tourism corridors.',
      metric: '25,000+ Off-World Residents',
    },
  },
];

export interface SignalPreset {
  id: string;
  label: string;
  frequency: string;
  sector: string;
  cipher: string;
  decoded: string;
  coordinates: string;
  note: string;
}

export const INITIAL_SIGNALS: SignalPreset[] = [
  {
    id: 'primary',
    label: 'Signal Alpha · 2126 Orbit',
    frequency: '1420.405 MHz',
    sector: 'Lagrange Relay L2',
    cipher: '◈ ⌖7Ξ ⋮ ⋈04 ⊹ ⟡9Ψ ⌖ ⌬2Ω ⋮ ⊹8Λ ◈',
    decoded: 'We are not alone in this universe.',
    coordinates: 'RA 18h 36m · Dec +38° 47′',
    note: 'Hydrogen-line narrowband carrier repeating in prime-number intervals since 2126.04.',
  },
  {
    id: 'beta',
    label: 'Signal Beta · Deep Heliosphere',
    frequency: '4462.180 MHz',
    sector: 'Kuiper Acoustic Buoy 09',
    cipher: '⌬ 8Φ⊹ ⋮ ⌖3Σ ⋈ ⟡1Δ ⋮ 7Ξ◈ ⊹ Ω5Ψ ⌬',
    decoded: 'Your century chose survival. Keep building the bridges between stars.',
    coordinates: 'RA 05h 55m · Dec +07° 24′',
    note: 'Temporal echo signature exhibiting phase-locked quantum entanglement drift.',
  },
];
