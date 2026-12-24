import { SITE_META, WORLD_LIST, type WorldId } from '../config/worlds';
import { getVisitedCount, isAllWorldsVisited, type UniverseProgress } from './progression';
import type { UniverseAudio } from './audio';
import { getHomeUrl, navigateTo, resolveAppUrl } from './navigation';

export interface HudActionButton {
  id: string;
  label: string;
  ariaLabel?: string;
  onClick: () => void;
  active?: boolean;
}

export interface WorldHudOptions {
  root: HTMLElement;
  currentPage: 'home' | WorldId;
  title: string;
  subtitle: string;
  audio: UniverseAudio;
  progress: UniverseProgress;
  extraActions?: HudActionButton[];
  showHomeButton?: boolean;
}

export interface WorldHudHandle {
  hideLoader: () => void;
  updateTooltip: (visible: boolean, x: number, y: number, title: string, desc?: string) => void;
  openInfoPanel: (content: {
    kicker?: string;
    title: string;
    latin?: string;
    description: string;
    facts?: string[];
    isPaper?: boolean;
  }) => void;
  closeInfoPanel: () => void;
  isInfoPanelOpen: () => boolean;
  showCompletionBanner: (progress: UniverseProgress) => void;
  setExtraActionLabel: (id: string, label: string, active?: boolean) => void;
  setProgress: (progress: UniverseProgress) => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mountWorldHud(options: WorldHudOptions): WorldHudHandle {
  const { root, currentPage, title, subtitle, audio, extraActions = [], showHomeButton = false } = options;
  let currentProgress = options.progress;

  // Loading Screen
  const loader = document.createElement('div');
  loader.className = 'universe-loader';
  loader.setAttribute('role', 'status');
  loader.innerHTML = `
    <div class="loader-ring" aria-hidden="true"></div>
    <p class="font-display" style="margin:0;font-size:1.35rem;letter-spacing:0.02em;">${escapeHtml(title)}</p>
    <p style="margin:0;font-size:0.84rem;color:rgba(246,244,239,0.58);">Preparing this little world...</p>
  `;
  root.appendChild(loader);

  // Page exit fade veil
  const veil = document.createElement('div');
  veil.className = 'page-veil';
  veil.setAttribute('aria-hidden', 'true');
  root.appendChild(veil);

  // Top Header
  const header = document.createElement('header');
  header.className = 'hud-header';
  const visitedCount = getVisitedCount(currentProgress);

  header.innerHTML = `
    <div class="hud-title-block">
      <h1 class="hud-title">${escapeHtml(title)}</h1>
      <p class="hud-subtitle">${escapeHtml(subtitle)}</p>
    </div>
    <div class="hud-header-right">
      <span data-testid="world-progress-label" style="font-size:0.8rem;color:rgba(246,244,239,0.7);text-shadow:0 1px 12px rgba(0,0,0,0.6);" class="tabular-nums">
        ${visitedCount} / 3 worlds explored
      </span>
      ${
        showHomeButton
          ? `<a href="${resolveAppUrl('/?from=world')}" class="hud-link-btn" data-nav-home="true" aria-label="Return to Our Little Universe homepage">&larr; Home</a>`
          : ''
      }
    </div>
  `;
  root.appendChild(header);

  const progressLabel = header.querySelector('[data-testid="world-progress-label"]') as HTMLElement;
  const homeBtn = header.querySelector('[data-nav-home="true"]') as HTMLAnchorElement | null;
  if (homeBtn) {
    homeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('/?from=world', 360);
    });
  }

  // Hover Tooltip
  const tooltip = document.createElement('div');
  tooltip.className = 'world-tooltip';
  tooltip.setAttribute('aria-hidden', 'true');
  tooltip.innerHTML = `
    <p class="world-tooltip-title"></p>
    <p class="world-tooltip-desc"></p>
  `;
  root.appendChild(tooltip);
  const tooltipTitle = tooltip.querySelector('.world-tooltip-title') as HTMLElement;
  const tooltipDesc = tooltip.querySelector('.world-tooltip-desc') as HTMLElement;

  // Info / Story Panel
  const infoPanel = document.createElement('aside');
  infoPanel.className = 'info-panel';
  infoPanel.setAttribute('aria-live', 'polite');
  infoPanel.innerHTML = `
    <div class="info-panel-header">
      <div>
        <p class="info-panel-kicker"></p>
        <h2 class="info-panel-title"></h2>
        <p class="info-panel-latin"></p>
      </div>
      <button type="button" class="info-panel-close" aria-label="Close panel">&times;</button>
    </div>
    <div class="info-panel-body"></div>
  `;
  root.appendChild(infoPanel);

  const panelKicker = infoPanel.querySelector('.info-panel-kicker') as HTMLElement;
  const panelTitle = infoPanel.querySelector('.info-panel-title') as HTMLElement;
  const panelLatin = infoPanel.querySelector('.info-panel-latin') as HTMLElement;
  const panelBody = infoPanel.querySelector('.info-panel-body') as HTMLElement;
  const panelClose = infoPanel.querySelector('.info-panel-close') as HTMLButtonElement;

  const closeInfoPanel = () => {
    infoPanel.classList.remove('is-open');
  };
  panelClose.addEventListener('click', closeInfoPanel);

  // Completion Banner (shown ONLY on world pages once all 3 worlds are visited)
  const completionHost = document.createElement('div');
  root.appendChild(completionHost);

  const renderCompletionBanner = (progress: UniverseProgress) => {
    if (currentPage === 'home' || !isAllWorldsVisited(progress)) {
      completionHost.innerHTML = '';
      return;
    }
    completionHost.innerHTML = `
      <div class="completion-banner" data-testid="completion-banner">
        <p class="completion-line">${escapeHtml(SITE_META.completionMessage)}</p>
        <a href="${resolveAppUrl('/?surprise=1')}" class="completion-arrow-link" data-testid="return-arrow-link" aria-label="Return to homepage for final surprise">
          <span>${escapeHtml(SITE_META.completionArrowMessage)}</span>
          <span aria-hidden="true" style="font-size:1.15rem;">&rarr;</span>
        </a>
      </div>
    `;
    const arrow = completionHost.querySelector('[data-testid="return-arrow-link"]') as HTMLAnchorElement | null;
    if (arrow) {
      arrow.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('/?surprise=1', 420);
      });
    }
  };

  renderCompletionBanner(currentProgress);

  // Collapsible Bottom Dock
  const dockWrap = document.createElement('div');
  dockWrap.className = 'bottom-dock-wrap';

  const dockToggle = document.createElement('button');
  dockToggle.type = 'button';
  dockToggle.className = 'dock-toggle-btn';
  dockToggle.setAttribute('aria-expanded', 'true');
  dockToggle.textContent = 'Hide controls';
  dockWrap.appendChild(dockToggle);

  const dock = document.createElement('nav');
  dock.className = 'bottom-dock';
  dock.setAttribute('aria-label', 'Universe navigation and controls');
  dockWrap.appendChild(dock);

  const toggleDock = () => {
    const collapsed = dockWrap.classList.toggle('is-collapsed');
    dockToggle.setAttribute('aria-expanded', String(!collapsed));
    dockToggle.textContent = collapsed ? 'Show controls' : 'Hide controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      toggleDock();
    } else if (e.key === 'Escape') {
      closeInfoPanel();
    }
  });

  // World navigation links (real MPA links)
  const updateNavLinks = () => {
    // remove existing nav anchors before re-render if needed
  };
  updateNavLinks();

  const homeNav = document.createElement('a');
  homeNav.href = currentPage === 'home' ? getHomeUrl() : resolveAppUrl('/?from=world');
  homeNav.className = `dock-btn${currentPage === 'home' ? ' is-active' : ''}`;
  homeNav.textContent = 'Universe';
  homeNav.addEventListener('click', (e) => {
    if (currentPage === 'home') {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    navigateTo('/?from=world', 360);
  });
  dock.appendChild(homeNav);

  const worldNavMap = new Map<WorldId, HTMLAnchorElement>();
  for (const w of WORLD_LIST) {
    const a = document.createElement('a');
    a.href = resolveAppUrl(w.url);
    a.className = `dock-btn${currentPage === w.id ? ' is-active' : ''}`;
    a.setAttribute('data-world-link', w.id);
    const isVisited =
      (w.id === 'ocean' && currentProgress.oceanVisited) ||
      (w.id === 'sunflower' && currentProgress.sunflowerVisited) ||
      (w.id === 'smiski' && currentProgress.smiskiVisited);
    a.innerHTML = `<span>${escapeHtml(w.name)}</span>${isVisited ? '<span aria-label="Visited" style="opacity:0.75;font-size:0.75rem;">&#10003;</span>' : ''}`;
    a.addEventListener('click', (e) => {
      if (currentPage === w.id) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      navigateTo(w.url, 380);
    });
    dock.appendChild(a);
    worldNavMap.set(w.id, a);
  }

  // Page-specific extra action buttons
  const extraBtnMap = new Map<string, HTMLButtonElement>();
  if (extraActions.length > 0) {
    const div1 = document.createElement('span');
    div1.className = 'dock-divider';
    div1.setAttribute('aria-hidden', 'true');
    dock.appendChild(div1);

    for (const act of extraActions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dock-btn${act.active ? ' is-active' : ''}`;
      btn.textContent = act.label;
      if (act.ariaLabel) btn.setAttribute('aria-label', act.ariaLabel);
      btn.setAttribute('data-action-id', act.id);
      btn.addEventListener('click', () => {
        audio.unlockAndStart();
        act.onClick();
      });
      dock.appendChild(btn);
      extraBtnMap.set(act.id, btn);
    }
  }

  // Audio controls
  const div2 = document.createElement('span');
  div2.className = 'dock-divider';
  div2.setAttribute('aria-hidden', 'true');
  dock.appendChild(div2);

  const audioWrap = document.createElement('div');
  audioWrap.className = 'audio-controls';

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'dock-btn';
  const syncMuteBtn = () => {
    const muted = audio.isMuted();
    muteBtn.textContent = muted ? 'Muted' : 'Sound';
    muteBtn.setAttribute('aria-label', muted ? 'Unmute background music' : 'Mute background music');
  };
  syncMuteBtn();

  const volInput = document.createElement('input');
  volInput.type = 'range';
  volInput.min = '0';
  volInput.max = '1';
  volInput.step = '0.05';
  volInput.value = String(audio.getVolume());
  volInput.className = 'volume-slider';
  volInput.setAttribute('aria-label', 'Background music volume');

  muteBtn.addEventListener('click', () => {
    if (!audio.hasStarted()) {
      audio.unlockAndStart();
      audio.setMuted(false);
    } else {
      audio.setMuted(!audio.isMuted());
    }
    syncMuteBtn();
  });

  volInput.addEventListener('input', () => {
    const v = parseFloat(volInput.value);
    audio.setVolume(v);
    syncMuteBtn();
  });

  audioWrap.appendChild(muteBtn);
  audioWrap.appendChild(volInput);
  dock.appendChild(audioWrap);

  root.appendChild(dockWrap);

  // Unlock Web Audio cleanly on first pointer interaction anywhere on the page
  const unlockOnce = () => {
    audio.unlockAndStart();
    window.removeEventListener('pointerdown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });

  return {
    hideLoader: () => {
      loader.classList.add('is-hidden');
    },
    updateTooltip: (visible, x, y, tTitle, tDesc = '') => {
      if (!visible) {
        tooltip.classList.remove('is-visible');
        return;
      }
      tooltipTitle.textContent = tTitle;
      tooltipDesc.textContent = tDesc;
      tooltipDesc.style.display = tDesc ? 'block' : 'none';
      const clampedX = Math.max(130, Math.min(window.innerWidth - 130, x));
      const clampedY = Math.max(96, Math.min(window.innerHeight - 100, y));
      tooltip.style.left = `${clampedX}px`;
      tooltip.style.top = `${clampedY}px`;
      tooltip.classList.add('is-visible');
    },
    openInfoPanel: ({ kicker = '', title: pTitle, latin = '', description, facts = [], isPaper = false }) => {
      infoPanel.classList.toggle('is-paper', isPaper);
      panelKicker.textContent = kicker;
      panelKicker.style.display = kicker ? 'block' : 'none';
      panelTitle.textContent = pTitle;
      panelLatin.textContent = latin;
      panelLatin.style.display = latin ? 'block' : 'none';

      const paragraphs = description
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `<p>${escapeHtml(line)}</p>`)
        .join('');

      const factsHtml =
        facts.length > 0
          ? `<ul class="info-panel-facts">${facts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>`
          : '';

      panelBody.innerHTML = paragraphs + factsHtml;
      infoPanel.classList.add('is-open');
    },
    closeInfoPanel,
    isInfoPanelOpen: () => infoPanel.classList.contains('is-open'),
    showCompletionBanner: (progress) => {
      currentProgress = progress;
      renderCompletionBanner(progress);
    },
    setExtraActionLabel: (id, label, active) => {
      const btn = extraBtnMap.get(id);
      if (!btn) return;
      btn.textContent = label;
      if (typeof active === 'boolean') {
        btn.classList.toggle('is-active', active);
      }
    },
    setProgress: (progress) => {
      currentProgress = progress;
      progressLabel.textContent = `${getVisitedCount(progress)} / 3 worlds explored`;
      for (const w of WORLD_LIST) {
        const a = worldNavMap.get(w.id);
        if (!a) continue;
        const isVisited =
          (w.id === 'ocean' && progress.oceanVisited) ||
          (w.id === 'sunflower' && progress.sunflowerVisited) ||
          (w.id === 'smiski' && progress.smiskiVisited);
        a.innerHTML = `<span>${escapeHtml(w.name)}</span>${isVisited ? '<span aria-label="Visited" style="opacity:0.75;font-size:0.75rem;">&#10003;</span>' : ''}`;
      }
      renderCompletionBanner(progress);
    },
  };
}
