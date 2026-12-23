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
    title: '[Message Title 01 — Sunflower]',
    message:
      'Edit this message in src/config/messages.ts.\n\nThis golden sunflower is the centerpiece of the garden. Replace this text with your own note about warmth, brightness, and what makes her smile.',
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
    title: '[Message Title 02 — Blush Peony]',
    message:
      'Edit this message in src/config/messages.ts.\n\nSave a gentle note here for the first blush-pink peony—perhaps a favorite quiet memory you share together.',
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
    title: '[Message Title 03 — Blush Peony]',
    message:
      'Edit this message in src/config/messages.ts.\n\nA place for something you deeply admire about her kindness, patience, or laugh.',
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
    title: '[Message Title 04 — Blush Peony]',
    message:
      'Edit this message in src/config/messages.ts.\n\nWrite down one of the little everyday things you love noticing about her.',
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
    title: '[Message Title 05 — Blush Peony]',
    message:
      'Edit this message in src/config/messages.ts.\n\nLeave a small promise or wish for all the seasons still ahead of you both.',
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
