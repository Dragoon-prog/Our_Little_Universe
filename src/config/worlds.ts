export type WorldId = 'ocean' | 'sunflower' | 'smiski';

export interface WorldConfig {
  id: WorldId;
  order: string;
  name: string;
  planetLabel: string;
  url: string;
  shortDescription: string;
  accentColor: string;
  atmosphereColor: number;
  orbitRadius: number;
  orbitSpeed: number;
  orbitAngle: number;
  radius: number;
}

export const SITE_META = {
  title: 'Our Little Universe',
  subtitle: 'Three little worlds, countless little things to discover.',
  completionMessage: "You've explored every little world.",
  completionArrowMessage: "There's one more thing waiting for you.",
};

export const WORLDS: Record<WorldId, WorldConfig> = {
  ocean: {
    id: 'ocean',
    order: '01',
    name: 'Ocean World',
    planetLabel: 'Ocean Planet',
    url: '/worlds/ocean/',
    shortDescription: 'A calm deep-blue sea filled with whales, sharks, coral reefs, and drifting light.',
    accentColor: '#5cb5f0',
    atmosphereColor: 0x4ca8f5,
    orbitRadius: 7.4,
    orbitSpeed: 0.045,
    orbitAngle: 0.65,
    radius: 1.55,
  },
  sunflower: {
    id: 'sunflower',
    order: '02',
    name: 'Sunflower Garden',
    planetLabel: 'Sunflower Planet',
    url: '/worlds/sunflower/',
    shortDescription: 'A golden meadow where a sunflower and four blush peonies wait to bloom for you.',
    accentColor: '#e6b84c',
    atmosphereColor: 0xf7c957,
    orbitRadius: 9.6,
    orbitSpeed: 0.036,
    orbitAngle: 2.75,
    radius: 1.65,
  },
  smiski: {
    id: 'smiski',
    order: '03',
    name: 'Smiski World',
    planetLabel: 'Smiski Planet',
    url: '/worlds/smiski/',
    shortDescription: 'A quiet, cozy corner glowing softly green with tiny friends and hidden notes.',
    accentColor: '#8fd98a',
    atmosphereColor: 0x7fd87d,
    orbitRadius: 11.4,
    orbitSpeed: 0.03,
    orbitAngle: 4.9,
    radius: 1.45,
  },
};

export const WORLD_LIST: WorldConfig[] = [WORLDS.ocean, WORLDS.sunflower, WORLDS.smiski];
