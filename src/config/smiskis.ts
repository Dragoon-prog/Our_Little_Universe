export type SmiskiPose =
  | 'sitting'
  | 'peeking'
  | 'lounging'
  | 'stargazing'
  | 'lifting'
  | 'reading'
  | 'sleeping';

export interface SmiskiConfig {
  id: string;
  name: string;
  area: string;
  pose: SmiskiPose;
  position: [number, number, number];
  rotationY: number;
  isHidden?: boolean;
  hoverHint: string;
  secretTitle: string;
  secretMessage: string;
}

export const SMISKI_CHARACTERS: SmiskiConfig[] = [
  {
    id: 'shelf-peeker',
    name: 'Pip the Shelf Peeker',
    area: 'Bookshelf Ledge',
    pose: 'peeking',
    position: [-2.65, 2.52, -3.55],
    rotationY: 0.25,
    hoverHint: 'Shyly watching from the shelf',
    secretTitle: 'A quiet lookout',
    secretMessage:
      'Pip keeps watch over the top shelf because the best little things are often tucked slightly out of sight—just like quiet inside jokes.',
  },
  {
    id: 'mug-lounger',
    name: 'Miso the Lounger',
    area: 'Low Coffee Table',
    pose: 'lounging',
    position: [-0.95, 0.72, 0.45],
    rotationY: 0.6,
    hoverHint: 'Relaxing beside the warm mug',
    secretTitle: 'Slow afternoons',
    secretMessage:
      'Miso believes doing absolutely nothing next to your favorite person is the finest kind of plan.',
  },
  {
    id: 'pillow-sleeper',
    name: 'Nori the Napper',
    area: 'Cozy Rug Cushion',
    pose: 'sleeping',
    position: [2.28, 0.22, 1.0],
    rotationY: -0.9,
    hoverHint: 'Curled up and dreaming softly',
    secretTitle: 'Safe and warm',
    secretMessage:
      'Even when the lights go out, Nori glows brightest just knowing someone is resting nearby.',
  },
  {
    id: 'lamp-lifter',
    name: 'Boba the Helper',
    area: 'Side Table',
    pose: 'lifting',
    position: [3.2, 1.24, -2.32],
    rotationY: -0.55,
    hoverHint: 'Trying very hard to hold up the night',
    secretTitle: 'Little efforts',
    secretMessage:
      'Boba might be tiny, yet he insists on carrying the heavy corner of the lamp. Small acts of care always mean the most.',
  },
  {
    id: 'corner-reader',
    name: 'Yuzu the Reader',
    area: 'Window Seat',
    pose: 'reading',
    position: [-3.15, 0.58, 1.35],
    rotationY: 1.15,
    hoverHint: 'Reading by gentle moonlight',
    secretTitle: 'Favorite chapters',
    secretMessage:
      'Yuzu keeps folding the corner of page 42 because some memories are worth returning to again and again.',
  },
  {
    id: 'window-stargazer',
    name: 'Kumo the Stargazer',
    area: 'Floor Cushion',
    pose: 'stargazing',
    position: [0.35, 0.04, -2.6],
    rotationY: 0.05,
    hoverHint: 'Looking up at the quiet ceiling',
    secretTitle: 'Wishing quietly',
    secretMessage:
      'Kumo counts the glowing specks in the dark and wonders how one little universe ended up feeling so much like home.',
  },
  {
    id: 'hidden-drawer',
    name: 'Sora the Secret Keeper',
    area: 'Hidden Beside the Books',
    pose: 'sitting',
    position: [-2.12, 1.28, -3.55],
    rotationY: 0.25,
    isHidden: true,
    hoverHint: 'You found someone tucked away',
    secretTitle: 'Hidden Discovery',
    secretMessage:
      'You looked a little closer in the quiet corner and found Sora! Not every surprise announces itself—sometimes you just have to switch off the lights and look carefully.',
  },
];
