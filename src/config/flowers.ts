/**
 * Editable Flower Colors & Gerbera Bouquet Symbolism
 * --------------------------------------------------
 * Defines the six harmonious gerbera daisy colors, their meanings,
 * and curated bouquet stem placements for the final homepage surprise.
 */

export type GerberaColorId = 'red' | 'pink' | 'yellow' | 'orange' | 'white' | 'purple';

export interface GerberaColorSpec {
  id: GerberaColorId;
  label: string;
  hex: string;
  innerHex: string;
  centerHex: string;
  meaning: string;
}

export const GERBERA_COLORS: Record<GerberaColorId, GerberaColorSpec> = {
  red: {
    id: 'red',
    label: 'Red',
    hex: '#c92f3b',
    innerHex: '#e6555c',
    centerHex: '#3c2119',
    meaning: 'Deep love, devotion, and affection.',
  },
  pink: {
    id: 'pink',
    label: 'Pink',
    hex: '#ee8cab',
    innerHex: '#f8bdd0',
    centerHex: '#4f351e',
    meaning: 'Tenderness, admiration, and appreciation.',
  },
  yellow: {
    id: 'yellow',
    label: 'Yellow',
    hex: '#f4c735',
    innerHex: '#fbe06e',
    centerHex: '#593b16',
    meaning: 'Happiness, warmth, and joy.',
  },
  orange: {
    id: 'orange',
    label: 'Orange',
    hex: '#f07c2e',
    innerHex: '#f9a95c',
    centerHex: '#462614',
    meaning: 'Enthusiasm, energy, and the excitement of having someone special in your life.',
  },
  white: {
    id: 'white',
    label: 'White',
    hex: '#f6f2ea',
    innerHex: '#fffaf0',
    centerHex: '#7d6229',
    meaning: 'Sincerity, honesty, and genuine intentions.',
  },
  purple: {
    id: 'purple',
    label: 'Purple',
    hex: '#925cc0',
    innerHex: '#bc91de',
    centerHex: '#3b242e',
    meaning: 'Admiration, enchantment, and the preciousness of the person receiving the bouquet.',
  },
};

export const GERBERA_COLOR_ORDER: GerberaColorSpec[] = [
  GERBERA_COLORS.red,
  GERBERA_COLORS.pink,
  GERBERA_COLORS.yellow,
  GERBERA_COLORS.orange,
  GERBERA_COLORS.white,
  GERBERA_COLORS.purple,
];

export const BOUQUET_MEANING_SUMMARY =
  'I love you dearly, I admire you, I appreciate you, and I cherish everything that makes you who you are.';

export interface GerberaPlacement {
  color: GerberaColorId;
  x: number;
  y: number;
  z: number;
  scale: number;
  tiltX: number;
  tiltZ: number;
  /** Direction vector nudge when flowers gently part to reveal the envelope */
  partX: number;
  partZ: number;
}

/**
 * Curated asymmetric arrangement leaving a natural nestled pocket
 * in the center-front for the hidden wax-sealed envelope.
 */
export const GERBERA_PLACEMENTS: GerberaPlacement[] = [
  // Tall back crown
  { color: 'red', x: -0.45, y: 2.85, z: -0.92, scale: 1.08, tiltX: 0.25, tiltZ: 0.18, partX: -0.4, partZ: -0.6 },
  { color: 'yellow', x: 0.52, y: 2.95, z: -0.85, scale: 1.05, tiltX: 0.22, tiltZ: -0.16, partX: 0.45, partZ: -0.6 },
  { color: 'purple', x: 0.0, y: 3.12, z: -1.18, scale: 1.02, tiltX: 0.18, tiltZ: 0.04, partX: 0.0, partZ: -0.8 },
  { color: 'white', x: -1.18, y: 2.55, z: -0.58, scale: 0.98, tiltX: 0.34, tiltZ: 0.42, partX: -0.9, partZ: -0.35 },
  { color: 'pink', x: 1.24, y: 2.62, z: -0.52, scale: 1.0, tiltX: 0.3, tiltZ: -0.44, partX: 0.9, partZ: -0.35 },

  // Mid ring flanking the envelope pocket
  { color: 'orange', x: -1.48, y: 2.18, z: 0.18, scale: 0.96, tiltX: 0.52, tiltZ: 0.55, partX: -1.15, partZ: 0.2 },
  { color: 'red', x: 1.46, y: 2.24, z: 0.12, scale: 1.0, tiltX: 0.48, tiltZ: -0.54, partX: 1.15, partZ: 0.2 },
  { color: 'pink', x: -0.94, y: 2.48, z: 0.36, scale: 0.95, tiltX: 0.55, tiltZ: 0.28, partX: -1.25, partZ: 0.45 },
  { color: 'purple', x: 0.96, y: 2.42, z: 0.38, scale: 0.95, tiltX: 0.54, tiltZ: -0.28, partX: 1.25, partZ: 0.45 },
  { color: 'white', x: 0.48, y: 2.58, z: -0.18, scale: 0.92, tiltX: 0.35, tiltZ: -0.18, partX: 0.9, partZ: -0.3 },
  { color: 'yellow', x: -0.62, y: 2.6, z: -0.22, scale: 0.94, tiltX: 0.36, tiltZ: 0.2, partX: -0.9, partZ: -0.3 },

  // Front lower skirt framing the wax seal
  { color: 'orange', x: 0.88, y: 1.88, z: 0.98, scale: 0.9, tiltX: 0.78, tiltZ: -0.28, partX: 1.0, partZ: 0.9 },
  { color: 'yellow', x: -0.86, y: 1.84, z: 0.96, scale: 0.9, tiltX: 0.82, tiltZ: 0.3, partX: -1.0, partZ: 0.9 },
  { color: 'white', x: -0.04, y: 1.34, z: 1.24, scale: 0.84, tiltX: 1.15, tiltZ: 0.04, partX: 0.0, partZ: 1.2 },
  { color: 'red', x: -1.32, y: 1.72, z: 0.68, scale: 0.88, tiltX: 0.72, tiltZ: 0.52, partX: -1.05, partZ: 0.65 },
  { color: 'pink', x: 1.32, y: 1.74, z: 0.64, scale: 0.88, tiltX: 0.74, tiltZ: -0.5, partX: 1.05, partZ: 0.65 },
  { color: 'purple', x: -1.06, y: 2.74, z: -1.02, scale: 0.92, tiltX: 0.22, tiltZ: 0.36, partX: -0.6, partZ: -0.5 },
  { color: 'orange', x: 1.04, y: 2.78, z: -0.98, scale: 0.93, tiltX: 0.2, tiltZ: -0.35, partX: 0.6, partZ: -0.5 },
];
