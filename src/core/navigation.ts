/**
 * Pure helper to determine the app root pathname for both root domains ("/")
 * and subpath deployments like GitHub Pages ("/our-little-universe/").
 *
 * Checks scriptUrl (import.meta.url in production bundles under /assets/) first,
 * so subpath resolution stays accurate even when the user lands on a repo URL
 * without a trailing slash (e.g. "/my-repo").
 */
export function getAppRootPath(pathname: string, baseUrl = '/', scriptUrl?: string): string {
  if (scriptUrl) {
    try {
      const scriptPath = new URL(scriptUrl, 'http://localhost').pathname;
      const assetsIdx = scriptPath.lastIndexOf('/assets/');
      if (assetsIdx !== -1) {
        return `${scriptPath.slice(0, assetsIdx)}/`;
      }
    } catch {
      // ignore malformed URL and continue to fallbacks
    }
  }

  const trimmedBase = (baseUrl || '/').trim();
  if (trimmedBase.startsWith('/') && trimmedBase !== '/') {
    return trimmedBase.endsWith('/') ? trimmedBase : `${trimmedBase}/`;
  }

  const cleanPath = (pathname || '/').split('?')[0].split('#')[0];
  const worldsIdx = cleanPath.indexOf('/worlds/');
  if (worldsIdx !== -1) {
    return `${cleanPath.slice(0, worldsIdx)}/`;
  }

  if (trimmedBase === '/') {
    return '/';
  }

  // Relative base ("./"): infer root from current browser pathname.
  // Treat extensionless paths like "/my-repo" as directories, not files.
  if (cleanPath.endsWith('/')) {
    return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  }
  const lastSegment = cleanPath.split('/').pop() || '';
  if (lastSegment && !lastSegment.includes('.')) {
    const dir = `${cleanPath}/`;
    return dir.startsWith('/') ? dir : `/${dir}`;
  }

  const parent = cleanPath.slice(0, cleanPath.lastIndexOf('/') + 1) || '/';
  return parent.startsWith('/') ? parent : `/${parent}`;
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
  return `${root}${clean}`;
}

function readRuntimeBaseUrl(): string {
  try {
    return import.meta.env.BASE_URL || '/';
  } catch {
    return '/';
  }
}

function readScriptUrl(): string | undefined {
  try {
    return typeof import.meta !== 'undefined' ? import.meta.url : undefined;
  } catch {
    return undefined;
  }
}

export function resolveAppUrl(path: string): string {
  if (/^(https?:|mailto:|tel:)/i.test(path)) {
    return path;
  }
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const appRoot = getAppRootPath(pathname, readRuntimeBaseUrl(), readScriptUrl());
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
