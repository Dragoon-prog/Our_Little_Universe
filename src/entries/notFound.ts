import '../styles/shared.css';
import { resolveAppUrl } from '../core/navigation';

document.querySelectorAll<HTMLAnchorElement>('a[data-app-href]').forEach((link) => {
  const target = link.getAttribute('data-app-href');
  if (target) {
    link.href = resolveAppUrl(target);
  }
});
