/**
 * Pure helper to determine the app root pathname for both root domains ("/")
 * and subpath deployments like GitHub Pages ("/our-little-universe/").
 */
export function getAppRootPath(pathname: string, baseUrl = '/'): string {
  const trimmedBase = (baseUrl || '/').trim();
  if (trimmedBase.startsWith('/')) {
    return trimmedBase.endsWith('/') ? trimmedBase : `${trimmedBase}/`;
  }

  // Relative base ("./"): infer root from current browser pathname
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0];
  const worldsIdx = cleanPath.indexOf('/worlds/');
  if (worldsIdx !== -1) {
    return `${cleanPath.slice(0, worldsIdx)}/`;
  }

  const normalized = cleanPath.endsWith('/')
    ? cleanPath
    : cleanPath.slice(0, cleanPath.lastIndexOf('/') + 1) || '/';
  return normalized.startsWith('/') ? normalized : `/${normalized}`;
}

/**
 * Pure helper to join an app-relative route (e.g. "/worlds/ocean/", "/?surprise=1")
 * onto a resolved app root prefix.
 */
export function joinAppUrl(appRoot: string, path: string): string {
  const root = appRoot.endsWith('/') ? appRoot : `${appRoot}/`;
  const clean = path.replace(/^\/+/, '');
  if (!clean) {
    return root;
  }
  if (clean.startsWith('?') || clean.startsWith('#')) {
    return `${root}${clean}`;
  }
  return `${root}${clean}`;
}

function readRuntimeBaseUrl(): string {
  try {
    return import.meta.env?.BASE_URL || '/';
  } catch {
    return '/';
  }
}

export function resolveAppUrl(path: string): string {
  if (/^(https?:|mailto:|tel:)/i.test(path)) {
    return path;
  }
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const appRoot = getAppRootPath(pathname, readRuntimeBaseUrl());
  return joinAppUrl(appRoot, path);
}

/**
 * Real multi-page browser navigation helper with optional smooth fade veil.
 */
export function navigateTo(url: string, delayMs = 380): void {
  const target = resolveAppUrl(url);
  const veil = document.querySelector('.page-veil') as HTMLElement | null;
  if (veil) {
    veil.classList.add('is-active');
    window.setTimeout(() => {
      window.location.assign(target);
    }, delayMs);
  } else {
    window.location.assign(target);
  }
}

export function getHomeUrl(): string {
  return resolveAppUrl('/');
}
