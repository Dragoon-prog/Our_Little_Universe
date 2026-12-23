export type SpeciesCategory = 'whale' | 'shark' | 'creature';

export type SpeciesBodyPlan =
  | 'blue_whale'
  | 'humpback'
  | 'sperm_whale'
  | 'orca'
  | 'beluga'
  | 'narwhal'
  | 'fin_whale'
  | 'minke_whale'
  | 'great_white'
  | 'whale_shark'
  | 'hammerhead'
  | 'tiger_shark'
  | 'bull_shark'
  | 'mako_shark'
  | 'basking_shark'
  | 'sea_turtle'
  | 'manta_ray'
  | 'jellyfish'
  | 'dolphin'
  | 'fish_school';

export interface OceanSpecies {
  id: string;
  commonName: string;
  scientificName: string;
  category: SpeciesCategory;
  bodyPlan: SpeciesBodyPlan;
  primaryColor: number;
  secondaryColor: number;
  accentColor?: number;
  lengthScale: number;
  swimSpeed: number;
  swimRadius: number;
  depthY: number;
  phaseOffset: number;
  sizeSummary: string;
  habitat: string;
  description: string;
  facts: string[];
  callFrequency: number;
}

export const OCEAN_SPECIES: OceanSpecies[] = [
  // === 8 Whales ===
  {
    id: 'blue-whale',
    commonName: 'Blue Whale',
    scientificName: 'Balaenoptera musculus',
    category: 'whale',
    bodyPlan: 'blue_whale',
    primaryColor: 0x3b6588,
    secondaryColor: 0x89aac4,
    accentColor: 0x26445f,
    lengthScale: 1.85,
    swimSpeed: 0.085,
    swimRadius: 34,
    depthY: 9.5,
    phaseOffset: 0.2,
    sizeSummary: 'Up to 30 m (98 ft)',
    habitat: 'Open oceans worldwide',
    description:
      'The largest animal ever known to have lived on Earth. Even in the vastest ocean, its slow, steady presence feels calm and unhurried.',
    facts: [
      'A blue whale’s heart is roughly the size of a small bumper car and beats slowly during deep dives.',
      'Its low-frequency calls can travel hundreds of miles across open water.',
      'Despite its size, it feeds almost exclusively on tiny krill.',
    ],
    callFrequency: 118,
  },
  {
    id: 'humpback-whale',
    commonName: 'Humpback Whale',
    scientificName: 'Megaptera novaeangliae',
    category: 'whale',
    bodyPlan: 'humpback',
    primaryColor: 0x2b3e52,
    secondaryColor: 0xd0d8de,
    lengthScale: 1.38,
    swimSpeed: 0.11,
    swimRadius: 24,
    depthY: 6.2,
    phaseOffset: 1.4,
    sizeSummary: '12–16 m (40–52 ft)',
    habitat: 'Global coastal & pelagic waters',
    description:
      'Recognizable by its sweeping pectoral fins and hauntingly musical songs that echo for miles beneath the waves.',
    facts: [
      'Its pectoral fins can grow up to one-third of its entire body length.',
      'Humpbacks compose complex songs that slowly evolve over seasons.',
      'Every individual has a unique black-and-white pattern on the underside of its tail fluke.',
    ],
    callFrequency: 196,
  },
  {
    id: 'sperm-whale',
    commonName: 'Sperm Whale',
    scientificName: 'Physeter macrocephalus',
    category: 'whale',
    bodyPlan: 'sperm_whale',
    primaryColor: 0x4b5159,
    secondaryColor: 0x6f757e,
    lengthScale: 1.42,
    swimSpeed: 0.092,
    swimRadius: 30,
    depthY: 2.5,
    phaseOffset: 2.5,
    sizeSummary: '11–18 m (36–59 ft)',
    habitat: 'Deep ocean canyons worldwide',
    description:
      'A quiet deep-sea explorer with a distinctive boxy head, capable of diving into the midnight zone for over an hour.',
    facts: [
      'It possesses the largest brain of any animal on Earth.',
      'Sperm whales communicate using rhythmic series of clicks known as codas.',
      'They sometimes sleep drifting vertically just beneath the surface.',
    ],
    callFrequency: 132,
  },
  {
    id: 'orca',
    commonName: 'Orca',
    scientificName: 'Orcinus orca',
    category: 'whale',
    bodyPlan: 'orca',
    primaryColor: 0x151920,
    secondaryColor: 0xf0f4f7,
    lengthScale: 1.05,
    swimSpeed: 0.17,
    swimRadius: 21,
    depthY: 8.1,
    phaseOffset: 3.4,
    sizeSummary: '6–9 m (20–30 ft)',
    habitat: 'Every ocean from poles to tropics',
    description:
      'Actually the largest member of the dolphin family, striking in stark monochrome and deeply loyal to its family pod.',
    facts: [
      'Orcas live in tight-knit matriarchal pods and stay with their families for life.',
      'Each pod shares its own vocal dialect passed down across generations.',
      'The white patch behind each eye helps confuse prey and outline their graceful profile.',
    ],
    callFrequency: 310,
  },
  {
    id: 'beluga-whale',
    commonName: 'Beluga Whale',
    scientificName: 'Delphinapterus leucas',
    category: 'whale',
    bodyPlan: 'beluga',
    primaryColor: 0xe6eff5,
    secondaryColor: 0xcde0ec,
    lengthScale: 0.78,
    swimSpeed: 0.135,
    swimRadius: 16,
    depthY: 7.4,
    phaseOffset: 4.3,
    sizeSummary: '4–5.5 m (13–18 ft)',
    habitat: 'Arctic & sub-Arctic waters',
    description:
      'Nicknamed the canary of the sea for its bright chirps and gentle smile, moving with a soft pearly glow through cool blue water.',
    facts: [
      'Unlike most whales, belugas have unfused neck vertebrae so they can nod and turn their heads.',
      'Their rounded forehead, called a melon, changes shape when they echolocate.',
      'They lack a dorsal fin, allowing them to glide easily beneath drifting sea ice.',
    ],
    callFrequency: 420,
  },
  {
    id: 'narwhal',
    commonName: 'Narwhal',
    scientificName: 'Monodon monoceros',
    category: 'whale',
    bodyPlan: 'narwhal',
    primaryColor: 0x6f7f8c,
    secondaryColor: 0xdbe3e8,
    accentColor: 0xe9e1ce,
    lengthScale: 0.82,
    swimSpeed: 0.13,
    swimRadius: 19,
    depthY: 11.2,
    phaseOffset: 5.1,
    sizeSummary: '4–5.5 m (plus 2–3 m tusk)',
    habitat: 'Arctic waters of Greenland & Canada',
    description:
      'A mythical-looking Arctic whale carrying a long ivory spiral tusk packed with sensory nerves.',
    facts: [
      'The tusk is actually an elongated spiral left canine tooth with up to 10 million nerve endings.',
      'Narwhals are mottled silver-grey that grows paler as they age.',
      'They can dive deeper than 1,500 meters during winter.',
    ],
    callFrequency: 365,
  },
  {
    id: 'fin-whale',
    commonName: 'Fin Whale',
    scientificName: 'Balaenoptera physalus',
    category: 'whale',
    bodyPlan: 'fin_whale',
    primaryColor: 0x3b4958,
    secondaryColor: 0xc9d2d8,
    lengthScale: 1.56,
    swimSpeed: 0.145,
    swimRadius: 31,
    depthY: 12.6,
    phaseOffset: 0.9,
    sizeSummary: '20–26 m (65–85 ft)',
    habitat: 'Deep offshore waters globally',
    description:
      'Sleek and famously fast for its size, earning the nickname greyhound of the sea.',
    facts: [
      'The fin whale is the second-largest animal on Earth after the blue whale.',
      'Its lower jaw has asymmetrical coloration: dark on the left, bright white on the right.',
      'It can cruise effortlessly at speeds over 23 mph in short bursts.',
    ],
    callFrequency: 145,
  },
  {
    id: 'minke-whale',
    commonName: 'Minke Whale',
    scientificName: 'Balaenoptera acutorostrata',
    category: 'whale',
    bodyPlan: 'minke_whale',
    primaryColor: 0x344656,
    secondaryColor: 0xdfe6ea,
    lengthScale: 0.95,
    swimSpeed: 0.16,
    swimRadius: 17,
    depthY: 4.8,
    phaseOffset: 5.8,
    sizeSummary: '7–10 m (23–33 ft)',
    habitat: 'Temperate and polar oceans',
    description:
      'A curious, nimble baleen whale recognized by the crisp white band decorating each flipper.',
    facts: [
      'Minke whales are known to approach drifting boats out of sheer curiosity.',
      'Their pointed snout slices cleanly through the water as they lunge-feed.',
      'They produce rhythmic sounds researchers playfully call “boings” and “star wars” calls.',
    ],
    callFrequency: 260,
  },

  // === 7 Sharks ===
  {
    id: 'great-white-shark',
    commonName: 'Great White Shark',
    scientificName: 'Carcharodon carcharias',
    category: 'shark',
    bodyPlan: 'great_white',
    primaryColor: 0x566471,
    secondaryColor: 0xeaf0f4,
    lengthScale: 0.86,
    swimSpeed: 0.21,
    swimRadius: 23,
    depthY: 3.4,
    phaseOffset: 0.5,
    sizeSummary: '4.5–6 m (15–20 ft)',
    habitat: 'Cool coastal & offshore seas',
    description:
      'Powerfully sculpted and remarkably calm in open water, gliding forward with effortless crescent tail strokes.',
    facts: [
      'Great whites can regulate their body temperature slightly warmer than the surrounding sea.',
      'Their countershaded dark back and pale belly make them blend seamlessly from above or below.',
      'They can detect tiny electrical pulses from a heartbeat meters away.',
    ],
    callFrequency: 98,
  },
  {
    id: 'whale-shark',
    commonName: 'Whale Shark',
    scientificName: 'Rhincodon typus',
    category: 'shark',
    bodyPlan: 'whale_shark',
    primaryColor: 0x2f4d62,
    secondaryColor: 0xd9e8f0,
    accentColor: 0xf4fbff,
    lengthScale: 1.32,
    swimSpeed: 0.095,
    swimRadius: 26,
    depthY: 10.4,
    phaseOffset: 2.1,
    sizeSummary: '9–12 m (30–40 ft)',
    habitat: 'Warm tropical oceans',
    description:
      'The gentle giant of the shark family, wearing a constellation of pale spots and stripes across its broad back.',
    facts: [
      'Each whale shark’s spot pattern is as distinctive as a human fingerprint.',
      'It is the largest known fish species and feeds softly on plankton.',
      'Whale sharks can live between 70 and 100 years.',
    ],
    callFrequency: 112,
  },
  {
    id: 'hammerhead-shark',
    commonName: 'Hammerhead Shark',
    scientificName: 'Sphyrna mokarran',
    category: 'shark',
    bodyPlan: 'hammerhead',
    primaryColor: 0x627074,
    secondaryColor: 0xdce4e6,
    lengthScale: 0.8,
    swimSpeed: 0.2,
    swimRadius: 18,
    depthY: 2.8,
    phaseOffset: 3.1,
    sizeSummary: '3.5–5 m (11–16 ft)',
    habitat: 'Warm coastal shelves & reefs',
    description:
      'Instantly unmistakable for its wide T-shaped head, giving it full panoramic vision across the reef.',
    facts: [
      'Its wide-set eyes grant 360-degree vertical vision.',
      'Its broad cephalofoil works like a hydrofoil for sharp, graceful turns.',
      'Scalloped hammerheads often gather in peaceful daytime schools.',
    ],
    callFrequency: 155,
  },
  {
    id: 'tiger-shark',
    commonName: 'Tiger Shark',
    scientificName: 'Galeocerdo cuvier',
    category: 'shark',
    bodyPlan: 'tiger_shark',
    primaryColor: 0x4b5c62,
    secondaryColor: 0xd8e0df,
    accentColor: 0x263136,
    lengthScale: 0.82,
    swimSpeed: 0.175,
    swimRadius: 22,
    depthY: 1.9,
    phaseOffset: 4.1,
    sizeSummary: '3.5–4.5 m (11–15 ft)',
    habitat: 'Tropical & subtropical waters',
    description:
      'Named for the soft vertical stripes along its sides that fade subtly into sleek silver-blue as it matures.',
    facts: [
      'Young tiger sharks show bold vertical bars that serve as sunlit camouflage.',
      'Its broad blunt nose helps it glide steadily along sandy seafloors.',
      'They migrate thousands of miles each year across warm ocean corridors.',
    ],
    callFrequency: 108,
  },
  {
    id: 'bull-shark',
    commonName: 'Bull Shark',
    scientificName: 'Carcharhinus leucas',
    category: 'shark',
    bodyPlan: 'bull_shark',
    primaryColor: 0x677276,
    secondaryColor: 0xe3e8ea,
    lengthScale: 0.72,
    swimSpeed: 0.19,
    swimRadius: 14,
    depthY: 1.6,
    phaseOffset: 4.9,
    sizeSummary: '2.5–3.5 m (8–11 ft)',
    habitat: 'Warm coasts, estuaries & rivers',
    description:
      'Sturdy and rounded in profile, remarkably adaptable between sunlit reefs and freshwater rivers.',
    facts: [
      'It is one of the few shark species able to thrive in both saltwater and freshwater.',
      'Its broad shoulders give it strong, steady momentum in shallow currents.',
      'Bull sharks use subtle swimming posture changes to communicate space.',
    ],
    callFrequency: 124,
  },
  {
    id: 'mako-shark',
    commonName: 'Mako Shark',
    scientificName: 'Isurus oxyrinchus',
    category: 'shark',
    bodyPlan: 'mako_shark',
    primaryColor: 0x26598a,
    secondaryColor: 0xeaf3f8,
    lengthScale: 0.78,
    swimSpeed: 0.27,
    swimRadius: 27,
    depthY: 5.5,
    phaseOffset: 1.8,
    sizeSummary: '3–4 m (10–13 ft)',
    habitat: 'Offshore temperate & tropical seas',
    description:
      'A gleaming metallic-blue bullet, built like a dart and famed as the fastest shark in the ocean.',
    facts: [
      'Shortfin makos can swim in bursts up to 46 mph (74 km/h).',
      'Their shimmering indigo back glows brightly when catching sunbeams near the surface.',
      'They can leap astonishingly high clear out of the water.',
    ],
    callFrequency: 174,
  },
  {
    id: 'basking-shark',
    commonName: 'Basking Shark',
    scientificName: 'Cetorhinus maximus',
    category: 'shark',
    bodyPlan: 'basking_shark',
    primaryColor: 0x575d60,
    secondaryColor: 0xaab0b3,
    lengthScale: 1.18,
    swimSpeed: 0.088,
    swimRadius: 29,
    depthY: 8.8,
    phaseOffset: 5.5,
    sizeSummary: '7–9 m (23–30 ft)',
    habitat: 'Cool temperate surface waters',
    description:
      'The second-largest living shark, drifting slowly with its wide mouth open to gently sieve sunlit plankton.',
    facts: [
      'Basking sharks filter roughly 2,000 tons of seawater every hour while feeding.',
      'Despite their imposing silhouette, they are completely gentle filter feeders.',
      'They earn their name from lazily cruising near the bright ocean surface.',
    ],
    callFrequency: 102,
  },

  // === Additional Marine Creatures ===
  {
    id: 'green-sea-turtle',
    commonName: 'Green Sea Turtle',
    scientificName: 'Chelonia mydas',
    category: 'creature',
    bodyPlan: 'sea_turtle',
    primaryColor: 0x55754f,
    secondaryColor: 0xc2b98f,
    lengthScale: 0.72,
    swimSpeed: 0.14,
    swimRadius: 12,
    depthY: 2.2,
    phaseOffset: 0.7,
    sizeSummary: '0.9–1.2 m (3–4 ft)',
    habitat: 'Seagrass beds & coral reefs',
    description:
      'Gliding patiently over the reef like a miniature wing in slow motion, carrying centuries of calm ocean heritage.',
    facts: [
      'Sea turtles can hold their breath for hours while resting tucked under coral ledges.',
      'Females often return to the exact same beach where they hatched to nest.',
      'Their name comes from the soft greenish tint of their inner fat, from eating seagrass.',
    ],
    callFrequency: 290,
  },
  {
    id: 'manta-ray',
    commonName: 'Giant Oceanic Manta Ray',
    scientificName: 'Mobula birostris',
    category: 'creature',
    bodyPlan: 'manta_ray',
    primaryColor: 0x1f2d3e,
    secondaryColor: 0xedf2f6,
    lengthScale: 1.05,
    swimSpeed: 0.125,
    swimRadius: 20,
    depthY: 5.0,
    phaseOffset: 2.9,
    sizeSummary: 'Wingspan up to 7 m (23 ft)',
    habitat: 'Open tropical & subtropical reefs',
    description:
      'Flies effortlessly underwater with broad scalloped wings, banking in slow, graceful arcs through shafts of sunlight.',
    facts: [
      'Manta rays have the largest brain-to-body ratio of all fish.',
      'They must keep gliding gently forward to breathe through their gills.',
      'Unique belly markings let scientists recognize individuals across decades.',
    ],
    callFrequency: 228,
  },
  {
    id: 'moon-jellyfish',
    commonName: 'Moon Jellyfish',
    scientificName: 'Aurelia aurita',
    category: 'creature',
    bodyPlan: 'jellyfish',
    primaryColor: 0xb7d9f8,
    secondaryColor: 0xe6c8f5,
    lengthScale: 0.9,
    swimSpeed: 0.06,
    swimRadius: 9,
    depthY: 4.5,
    phaseOffset: 1.1,
    sizeSummary: '25–40 cm (10–16 in)',
    habitat: 'Sheltered bays & sunlit seas',
    description:
      'A translucent lantern pulsing quietly through the current, shimmering soft lavender-blue in passing rays.',
    facts: [
      'Moon jellies are roughly 95% water and have no brain or heart.',
      'The four faint horseshoe rings inside their bell are their signature glow.',
      'Their gentle pulse is one of the most energy-efficient motions in nature.',
    ],
    callFrequency: 528,
  },
  {
    id: 'bottlenose-dolphin',
    commonName: 'Bottlenose Dolphin',
    scientificName: 'Tursiops truncatus',
    category: 'creature',
    bodyPlan: 'dolphin',
    primaryColor: 0x6f8fa8,
    secondaryColor: 0xe4eef4,
    lengthScale: 0.65,
    swimSpeed: 0.23,
    swimRadius: 15,
    depthY: 6.8,
    phaseOffset: 3.9,
    sizeSummary: '2–3.8 m (6.5–12.5 ft)',
    habitat: 'Temperate & tropical coastlines',
    description:
      'Playful, expressive, and bright-spirited—weaving effortlessly between whales and sunbeams.',
    facts: [
      'Each dolphin invents its own unique signature whistle, much like a name.',
      'They rest one hemisphere of their brain at a time so they can keep swimming.',
      'Their arched dorsal fin curves gracefully when gliding near the surface.',
    ],
    callFrequency: 640,
  },
];
