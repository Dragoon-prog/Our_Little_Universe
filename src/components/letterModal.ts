import { BOUQUET_MEANING_SUMMARY, GERBERA_COLOR_ORDER } from '../config/flowers';
import { FINAL_LETTER } from '../config/letter';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface LetterModalHandle {
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
}

export function mountLetterModal(root: HTMLElement, onClose?: () => void): LetterModalHandle {
  const overlay = document.createElement('div');
  overlay.className = 'letter-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Personal letter');
  overlay.setAttribute('data-testid', 'final-letter-modal');

  const paragraphsHtml = FINAL_LETTER.paragraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');

  const symbolismHtml = GERBERA_COLOR_ORDER.map(
    (c) => `
      <div class="symbolism-item">
        <span class="symbolism-swatch" style="background:${c.hex};border:1px solid rgba(60,40,20,0.2);" aria-hidden="true"></span>
        <span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.meaning)}</span>
      </div>
    `,
  ).join('');

  overlay.innerHTML = `
    <article class="letter-sheet">
      <button type="button" class="letter-close-btn" aria-label="Close letter">Close</button>
      <p class="letter-date">${escapeHtml(FINAL_LETTER.dateLabel)}</p>
      <h2 class="letter-salutation">${escapeHtml(FINAL_LETTER.salutation)}</h2>
      <div class="letter-paragraphs">
        ${paragraphsHtml}
      </div>
      <div class="letter-signoff">
        <div>${escapeHtml(FINAL_LETTER.closing)}</div>
        <div class="letter-signoff-name">${escapeHtml(FINAL_LETTER.signature)}</div>
      </div>
      <section class="letter-symbolism" aria-label="Gerbera daisy color meanings">
        <p style="margin:0 0 6px;color:#3d3024;font-style:italic;">“${escapeHtml(BOUQUET_MEANING_SUMMARY)}”</p>
        <div class="letter-symbolism-grid">${symbolismHtml}</div>
      </section>
    </article>
  `;

  root.appendChild(overlay);

  const closeBtn = overlay.querySelector('.letter-close-btn') as HTMLButtonElement;

  const close = () => {
    overlay.classList.remove('is-open');
    onClose?.();
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      close();
    }
  });

  return {
    open: () => {
      overlay.classList.add('is-open');
      closeBtn.focus();
    },
    close,
    isOpen: () => overlay.classList.contains('is-open'),
  };
}
