/**
 * Real multi-page browser navigation helper with optional smooth fade veil.
 */
export function navigateTo(url: string, delayMs = 380): void {
  const veil = document.querySelector('.page-veil') as HTMLElement | null;
  if (veil) {
    veil.classList.add('is-active');
    window.setTimeout(() => {
      window.location.assign(url);
    }, delayMs);
  } else {
    window.location.assign(url);
  }
}

export function getHomeUrl(): string {
  return '/';
}
