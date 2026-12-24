/**
 * Editable Flower Messages Configuration
 * --------------------------------------
 * Customize each flower's display name, message title, personal message,
 * and petal colors right here without touching any 3D or animation code.
 */

export type FlowerId =
  | 'sunflower-main'
  | 'peony-1'
  | 'peony-2'
  | 'peony-3'
  | 'peony-4';

export interface FlowerMessageConfig {
  id: FlowerId;
  species: 'sunflower' | 'peony';
  name: string;
  title: string;
  message: string;
  primaryColor: string;
  secondaryColor: string;
  centerColor: string;
  /** Relative position in the central arrangement (X, Z) and stem height */
  offsetX: number;
  offsetZ: number;
  stemHeight: number;
  tiltX: number;
  tiltZ: number;
  bloomDelaySec: number;
}

export const FLOWER_MESSAGES: FlowerMessageConfig[] = [
  {
    id: 'sunflower-main',
    species: 'sunflower',
    name: 'Golden Sunflower',
    title: 'Im yours 01 — Sunflower',
    message:
      'Im yours, 1000000000000000000000000000000000000% yours, youve completely and utterly blown me away, I genuinely didnt think it was possible for people to be this good, and yet here i am, absolutely head over heels for the most incredible human to walk this earth. i felt like ive hit the jackpot',
    primaryColor: '#f2b71d',
    secondaryColor: '#e28b12',
    centerColor: '#3f2614',
    offsetX: 0,
    offsetZ: -0.15,
    stemHeight: 3.1,
    tiltX: 0.16,
    tiltZ: 0.0,
    bloomDelaySec: 0,
  },
  {
    id: 'peony-1',
    species: 'peony',
    name: 'Blush Peony I',
    title: 'Im yours 02 — Blush Peony',
    message:
      'Im yours, my love, my heart, my everything. You are the sunshine that brightens my days and the warmth that fills my soul. I am forever grateful for your love and devotion.',
    primaryColor: '#f2b8c6',
    secondaryColor: '#fae0e6',
    centerColor: '#e8c45e',
    offsetX: -1.15,
    offsetZ: 0.45,
    stemHeight: 2.35,
    tiltX: 0.24,
    tiltZ: 0.22,
    bloomDelaySec: 0.5,
  },
  {
    id: 'peony-2',
    species: 'peony',
    name: 'Blush Peony II',
    title: 'luck 03 — Blush Peony',
    message:
      'I think about you constantly, and I am so grateful for the love and happiness you bring into my life. You are my rock, my confidant, and my best friend. I love you more than words can express. I truly believe Lady Luck gave me her greatest gift when she brought you into my life.',
    primaryColor: '#e89eb3',
    secondaryColor: '#f8d5de',
    centerColor: '#ebc868',
    offsetX: 1.12,
    offsetZ: 0.42,
    stemHeight: 2.42,
    tiltX: 0.22,
    tiltZ: -0.24,
    bloomDelaySec: 1.0,
  },
  {
    id: 'peony-3',
    species: 'peony',
    name: 'Blush Peony III',
    title: 'My fire 04 — Blush Peony',
    message:
      'You are my fire, my fuel, my passion. You ignite a flame within me that burns brighter than anything I have ever known. I am endlessly grateful for your love and the warmth you bring into my life.',
    primaryColor: '#f5c7d2',
    secondaryColor: '#fff0f3',
    centerColor: '#e5be55',
    offsetX: -0.78,
    offsetZ: -0.92,
    stemHeight: 2.6,
    tiltX: 0.14,
    tiltZ: 0.16,
    bloomDelaySec: 1.45,
  },
  {
    id: 'peony-4',
    species: 'peony',
    name: 'Blush Peony IV',
    title: 'My safespace 05 — Blush Peony',
    message:
      'You are my safe space, my sanctuary, my home. In your arms, I find comfort and solace, and I am endlessly grateful for the love and support you provide. You are my everything, and I love you so muchhhhhhhhieeee',
    primaryColor: '#eda8bc',
    secondaryColor: '#fbe2e9',
    centerColor: '#e8c45e',
    offsetX: 0.82,
    offsetZ: -0.88,
    stemHeight: 2.55,
    tiltX: 0.15,
    tiltZ: -0.18,
    bloomDelaySec: 1.9,
  },
];
