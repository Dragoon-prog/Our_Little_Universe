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
    'Merry Christmas, my love!',
    'I hope this letter fills your heart with warmth and reminds you just how much you mean to me.',
    'The three little worlds I built for you represent things that are meaningful to us. The ocean symbolizes the depth and vastness of my love for you, the sunflower garden represents the growth and beauty we share, and the Smiskis embody the joy, laughter, and comfort we find in each other.',
    "I hope you know how genuinely happy I am to have you in my life. You've become such an important part of my everyday, and honestly, even the most ordinary moments feel special when I get to share them with you. I love doing life with you. You're easily one of the best parts of my year, and I hope you know how incredibly proud I am of you. Mwa.",
    "I'll always choose us, you, and of course, myself too. I'm still getting better day by day, improving and growing. Muehehehe.",
    "I will keep loving you because I choose to, and because I'm really stubborn. Muehehehe. Sarap mo kaya mahalin.",
    'I cherish the quiet moments we spend together, the adventures we go on, and even the simplest conversations we have. Being with you makes ordinary days feel a little more beautiful.',
    "As we look forward to what lies ahead, I'm grateful for your presence in my life and excited about all the wonderful memories we have yet to create.",
    'Thank you for being my fire, my safe space, and my love. Simply having you in my life has already helped me grow so much as a person.',
    "I'm the happiest version of myself when I'm with you, and I'd love to continue growing alongside you. Ehe.",
    'You matter, my love. My pookie, my cutie patootie.',
  ],
  closing: 'With all my love,',
  signature: 'Your baby boy,\nMattunah',
};
