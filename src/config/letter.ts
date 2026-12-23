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
  dateLabel: '[Date — e.g. December 2026]',
  salutation: 'My dearest [Name],',
  paragraphs: [
    '[Opening paragraph — Edit src/config/letter.ts to write your personal opening line. Nothing here is auto-generated, so every word belongs completely to you.]',
    '[Second paragraph — Share why you built these three little worlds and what the ocean, the sunflower garden, and the Smiskis mean to the two of you.]',
    '[Third paragraph — Add any favorite memories, quiet moments, or things you admire and cherish about her.]',
    '[Closing paragraph — End with your own heartfelt words about the bouquet and everything ahead of you.]',
  ],
  closing: 'With all my love,',
  signature: '[Your Name]',
};
