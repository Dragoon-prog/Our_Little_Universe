/**
 * Editable Final Letter Content
 * -----------------------------
 * Edit this entire file freely without modifying any 3D, envelope,
 * or animation code. Keep or add as many paragraphs as you like.
 * Line breaks inside a paragraph are preserved.
 */

export interface FinalLetterConfig {
  dateLabel: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export const FINAL_LETTER: FinalLetterConfig = {
  dateLabel: 'December 24, 2026',
  salutation: 'My Pretty Gorjus bebe gurl,',
  paragraphs: [
    'Merry Christmas, my love! I hope this letter finds you well and fills your heart with warmth and joy. As we celebrate this special season together, I wanted to take a moment to express my deepest feelings for you.',
    'The three little worlds I built for you represent the unique places and experiences that are meaningful to us. The ocean symbolizes the vastness of our love, the sunflower garden represents the growth and beauty we share, and the Smiskis embody the joy and laughter we create together.',
    'I cherish the quiet moments we spend together, the adventures we embark on, and the way you make even ordinary days feel extraordinary.',
    'As we look forward to what lies ahead, I am grateful for your presence in my life and excited about all the wonderful memories we will continue to create.',
  ],
  closing: 'With all my love,',
  signature: 'Your babyboy mattunah',
};
