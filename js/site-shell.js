/**
 * WWZ.iM Studio Shell
 *
 * Features:
 * 1. Fixed Floating-to-Frosted Navigation Bar with Single Mobile Drawer Brand Anchor.
 * 2. Pure Inline SVG Icon Engine (Zero External Font Awesome CDN Dependencies).
 * 3. Dark/Light Mode Switcher with Smooth Rotation & System Sync.
 * 4. Top Loading Progress Bar & Zero-Flicker Same-Origin PJAX Navigation.
 * 5. Viewport-Aware Idle-Sleeping Cursor Eye Tracking & Interactive Hero Stage.
 * 6. Video Cinema Modal, Works/Videos/Blog Filters, and Specular Card Glow.
 */

(function () {
  'use strict';

  const getRoot = () => {
    const customRoot = document.body?.dataset?.contentRoot;
    if (typeof customRoot === 'string') return customRoot;
    if (location.pathname.includes('/articles/')) return '../../';
    if (location.pathname.includes('/videos/') || location.pathname.includes('/lab/') || location.pathname.includes('/topics/')) return '../';
    return '';
  };

  const getRouteKey = (pathname) => {
    if (pathname === '/' || (pathname.endsWith('/index.html') && !/\/(videos|articles|projects|topics|lab)\//.test(pathname))) {
      return 'home';
    }
    if (pathname.includes('/works')) return 'works';
    if (pathname.includes('/videos')) return 'videos';
    if (pathname.includes('/blog') || pathname.includes('/articles') || pathname.includes('/article') || pathname.includes('/topics') || pathname.includes('/lab')) {
      return 'blog';
    }
    if (pathname.includes('/about') || pathname.includes('/team')) return 'about';
    if (pathname.includes('/now')) return 'now';
    return 'home';
  };

  // Pure Inline SVG Icon Dictionary (1.85px stroke icons + minimal brand marks)
  const SVG_ICONS = {
    'fa-arrow-down': '<path d="M12 5v14m0 0l7-7m-7 7l-7-7"/>',
    'fa-arrow-left': '<path d="M19 12H5m0 0l7 7m-7-7l7-7"/>',
    'fa-arrow-right': '<path d="M5 12h14m0 0l-7-7m7 7l-7 7"/>',
    'fa-arrow-up': '<path d="M12 19V5m0 0l-7 7m7-7l7 7"/>',
    'fa-arrow-up-right-from-square': '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3"/>',
    'fa-bolt': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    'fa-book': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    'fa-book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'fa-box-archive': '<rect x="2" y="3" width="20" height="5" rx="1.5"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><line x1="10" y1="12" x2="14" y2="12"/>',
    'fa-camera': '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    'fa-chart-line': '<path d="M3 3v18h18"/><path d="M19 9l-5 5-4-4-3 3"/>',
    'fa-check': '<polyline points="20 6 9 17 4 12"/>',
    'fa-check-double': '<path d="M18 6L7 17l-5-5"/><path d="M22 10l-7.5 7.5L13 16"/>',
    'fa-chevron-down': '<polyline points="6 9 12 15 18 9"/>',
    'fa-chevron-right': '<polyline points="9 18 15 12 9 6"/>',
    'fa-clock': '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    'fa-cloud-arrow-down': '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M12 12v9m0 0l-3.5-3.5M12 21l3.5-3.5"/>',
    'fa-code-branch': '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    'fa-compass': '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    'fa-copy': '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    'fa-cube': '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
    'fa-cubes': '<path d="M12 2l4 2.3v4.6L12 11.2 8 8.9V4.3L12 2z"/><path d="M6 12.5l4 2.3v4.6L6 21.7l-4-2.3v-4.6l4-2.3z"/><path d="M18 12.5l4 2.3v4.6l-4 2.3-4-2.3v-4.6l4-2.3z"/>',
    'fa-diagram-project': '<rect x="2" y="3" width="6" height="5" rx="1"/><rect x="16" y="3" width="6" height="5" rx="1"/><rect x="9" y="16" width="6" height="5" rx="1"/><path d="M8 5.5h8M12 5.5V16"/>',
    'fa-download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    'fa-envelope': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
    'fa-film': '<rect x="2" y="3" width="20" height="18" rx="2"/><line x1="7" y1="3" x2="7" y2="21"/><line x1="17" y1="3" x2="17" y2="21"/><line x1="2" y1="9" x2="7" y2="9"/><line x1="2" y1="15" x2="7" y2="15"/><line x1="17" y1="9" x2="22" y2="9"/><line x1="17" y1="15" x2="22" y2="15"/>',
    'fa-flask': '<path d="M9 3h6m-5 0v5.2L4.7 17.6A2 2 0 0 0 6.4 20.5h11.2a2 2 0 0 0 1.7-2.9L14 8.2V3"/>',
    'fa-flask-vial': '<path d="M9 3h6m-5 0v5.2L4.7 17.6A2 2 0 0 0 6.4 20.5h11.2a2 2 0 0 0 1.7-2.9L14 8.2V3"/>',
    'fa-font': '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    'fa-house': '<path d="M3 10l9-7 9 7v11a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    'fa-icons': '<circle cx="8" cy="8" r="4"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><polygon points="8 14 13 21 3 21"/><circle cx="17.5" cy="17.5" r="3.5"/>',
    'fa-language': '<path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/>',
    'fa-layer-group': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>',
    'fa-link': '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    'fa-magnifying-glass': '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>',
    'fa-memory': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6V3m5 3V3m5 3V3M7 21v-3m5 3v-3m5 3v-3"/>',
    'fa-microchip': '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 6V2m6 4V2M9 22v-4m6 4v-4M6 9H2m4 6H2m20-6h-4m4 6h-4"/>',
    'fa-moon': '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    'fa-note-sticky': '<path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9l7-7V5a2 2 0 0 0-2-2z"/><polyline points="14 21 14 14 21 14"/>',
    'fa-palette': '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10" r="1"/><circle cx="15.5" cy="14" r="1"/>',
    'fa-paper-plane': '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    'fa-play': { filled: true, body: '<polygon points="6 4 20 12 6 20 6 4"/>' },
    'fa-rotate-left': '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    'fa-screwdriver-wrench': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'fa-shapes': '<polygon points="12 3 19 14 5 14"/><circle cx="8.5" cy="17.5" r="3"/><rect x="14" y="15" width="6" height="6" rx="1"/>',
    'fa-sliders': '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/>',
    'fa-sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/>',
    'fa-terminal': '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    'fa-thumbtack': '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    'fa-toolbox': '<path d="M2 12h20"/><rect x="2" y="7" width="20" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    'fa-triangle-exclamation': '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="0.8" fill="currentColor"/>',
    'fa-user': '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'fa-user-astronaut': '<circle cx="12" cy="9" r="5"/><path d="M5 20a7 7 0 0 1 14 0"/><circle cx="12" cy="9" r="2.2"/>',
    'fa-wand-magic-sparkles': '<path d="M15 4l5 5L8 21l-5-5L15 4z"/><path d="M12 7l5 5M5 3v3M3.5 4.5h3M19 15v3M17.5 16.5h3"/>',
    'fa-wrench': '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'fa-xmark': '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    // Clean minimal Brand Glyphs (filled)
    'fa-github': { filled: true, body: '<path d="M12 2C6.48 2 2 6.59 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49v-1.72c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.67.35-1.12.64-1.38-2.22-.26-4.55-1.14-4.55-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.85c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9v2.82c0 .27.18.59.69.49A10.27 10.27 0 0 0 22 12.25C22 6.59 17.52 2 12 2z"/>' },
    'fa-youtube': { filled: true, body: '<path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.2 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77c.28-1.57.42-3.18.42-4.81s-.14-3.24-.42-4.81zM10 15V9l5.2 3L10 15z"/>' },
    'fa-x-twitter': { filled: true, body: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>' },
    'fa-vimeo-v': { filled: true, body: '<path d="M21.9 7.1c-.1 2.1-1.6 5-4.4 8.7C14.6 19.6 12.1 21.5 10.1 21.5c-1.2 0-2.3-1.1-3.1-3.4l-1.7-6.2c-.6-2.3-1.3-3.4-2-3.4-.2 0-.7.3-1.6 1L.7 8.2C1.7 7.3 2.7 6.4 3.6 5.5c1.3-1.1 2.3-1.7 3-1.8 1.6-.2 2.5.9 2.9 3.3.4 2.5.7 4.1.8 4.7.5 2.2 1 3.3 1.6 3.3.5 0 1.1-.7 2-2.2.9-1.4 1.4-2.5 1.5-3.3.1-1.3-.4-1.9-1.5-1.9-.5 0-1.1.1-1.6.4 1.1-3.5 3.1-5.2 6.1-5.1 2.2.1 3.3 1.5 3.5 4.2z"/>' },
    'fa-apple': { filled: true, body: '<path d="M16.37 12.63c-.02-2.1 1.72-3.11 1.8-3.16-.98-1.43-2.51-1.63-3.05-1.65-1.3-.13-2.54.76-3.2.76-.66 0-1.68-.74-2.77-.72-1.42.02-2.74.83-3.47 2.1-1.48 2.57-.38 6.38 1.06 8.46.71 1.02 1.55 2.17 2.66 2.13 1.07-.04 1.47-.69 2.76-.69 1.29 0 1.65.69 2.77.67 1.15-.02 1.88-1.04 2.58-2.07.82-1.19 1.15-2.34 1.17-2.4-.03-.01-2.29-.88-2.31-3.47zM14.28 6.46c.59-.71.99-1.7.88-2.69-.85.03-1.88.57-2.49 1.28-.55.63-1.03 1.64-.9 2.61.95.07 1.92-.48 2.51-1.2z"/>' },
    'fa-windows': { filled: true, body: '<path d="M3 5.5l8-1.2v7.2H3V5.5zm9-1.3L21 3v8.5h-9V4.2zM3 12.5h8v7.2l-8-1.2v-6zm9 0h9V21l-9-1.3v-7.2z"/>' },
    'fa-android': { filled: true, body: '<path d="M6.5 9.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-1v2.5a1 1 0 0 1-2 0v-2.5h-5v2.5a1 1 0 0 1-2 0v-2.5h-1A1.5 1.5 0 0 1 5 17v-6a1.5 1.5 0 0 1 1.5-1.5zM8 8.5a4 4 0 0 1 8 0H8zm1.5-5l-1-1.5m7 1.5l1-1.5"/>' }
  };

  const renderIconSVG = (iconName, extraClass = '', inlineStyle = '') => {
    const def = SVG_ICONS[iconName];
    if (!def) return '';
    const isFilled = typeof def === 'object' && def.filled;
    const body = isFilled ? def.body : def;
    const attrs = isFilled
      ? 'fill="currentColor"'
      : 'fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"';
    const cls = extraClass ? `wwz-ico ${extraClass}` : 'wwz-ico';
    const styleAttr = inlineStyle ? ` style="${inlineStyle}"` : '';
    return `<svg class="${cls}" viewBox="0 0 24 24" width="16" height="16" ${attrs} aria-hidden="true"${styleAttr}>${body}</svg>`;
  };

  const hydrateIcons = (scope = document) => {
    scope.querySelectorAll('i[class*="fa-"]').forEach(el => {
      const classes = [...el.classList];
      const iconClass = classes.find(c => SVG_ICONS[c]);
      if (!iconClass) return;
      const keep = classes.filter(c => !/^fa-(?:solid|regular|brands|light|thin|duotone)$/.test(c) && c !== iconClass);
      const markup = renderIconSVG(iconClass, keep.join(' '), el.getAttribute('style') || '');
      if (!markup) return;
      const wrap = document.createElement('span');
      wrap.innerHTML = markup;
      const svg = wrap.firstElementChild;
      if (svg) el.replaceWith(svg);
    });
  };
  window.WWZShellHydrateIcons = hydrateIcons;

  // SVGs for Theme Toggle
  const ICON_MOON = renderIconSVG('fa-moon', 'theme-icon-svg');
  const ICON_SUN = renderIconSVG('fa-sun', 'theme-icon-svg');

  const ensureProgressBar = () => {
    let bar = document.getElementById('apple-progress-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'apple-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      document.body.prepend(bar);
    }
    return bar;
  };

  const getThemeMeta = () => {
    if (window.WWZTheme && typeof window.WWZTheme.getState === 'function') {
      return window.WWZTheme.getState();
    }
    const mode = document.documentElement.dataset.themeMode || 'system';
    const theme = document.documentElement.dataset.theme || 'light';
    return { mode, theme };
  };

  const buildNavHTML = (activeKey) => {
    const root = getRoot();
    const { mode, theme } = getThemeMeta();
    const isDark = theme === 'dark';
    const themeIcon = isDark ? ICON_SUN : ICON_MOON;
    const themeLabel = mode === 'system'
      ? `Auto (${isDark ? 'Dark' : 'Light'}) — Click to switch`
      : `${isDark ? 'Dark' : 'Light'} Mode — Click to switch`;

    const videoCount = window.WWZ_CONTENT?.videos?.length || 21;
    const worksCount = (Array.isArray(window.WWZ_WORKS) && window.WWZ_WORKS.length) || 81;
    const postCount = window.WWZ_CONTENT?.posts?.length || 8;

    const mobileItems = [
      { key: 'home', href: `${root}index.html`, label: 'Home', sub: 'Studio Overview', icon: 'fa-house' },
      { key: 'videos', href: `${root}videos/`, label: 'Videos', sub: `${videoCount} Commercial Films`, icon: 'fa-film' },
      { key: 'works', href: `${root}works.html`, label: 'Works', sub: `${worksCount} Visual Works`, icon: 'fa-icons' },
      { key: 'blog', href: `${root}blog.html`, label: 'Blog', sub: `${postCount} Technical Guides`, icon: 'fa-book-open' },
      { key: 'about', href: `${root}about.html`, label: 'About', sub: 'Bio & Stack', icon: 'fa-user' }
    ];

    return `
      <div class="apple-nav-inner">
        <a href="${root}index.html" class="apple-brand" data-shell-nav="home">
          <img src="${root}favicon.png" alt="WWZ Logo" width="24" height="24">
          <span>WWZ.iM</span>
        </a>
        <nav class="apple-links" aria-label="Primary navigation">
          <a href="${root}index.html" class="apple-link ${activeKey === 'home' ? 'active' : ''}" data-shell-nav="home" ${activeKey === 'home' ? 'aria-current="page"' : ''}>Home</a>
          <a href="${root}videos/" class="apple-link ${activeKey === 'videos' ? 'active' : ''}" data-shell-nav="videos" ${activeKey === 'videos' ? 'aria-current="page"' : ''}>Videos</a>
          <a href="${root}works.html" class="apple-link ${activeKey === 'works' ? 'active' : ''}" data-shell-nav="works" ${activeKey === 'works' ? 'aria-current="page"' : ''}>Works</a>
          <a href="${root}blog.html" class="apple-link ${activeKey === 'blog' ? 'active' : ''}" data-shell-nav="blog" ${activeKey === 'blog' ? 'aria-current="page"' : ''}>Blog</a>
          <a href="${root}about.html" class="apple-link ${activeKey === 'about' ? 'active' : ''}" data-shell-nav="about" ${activeKey === 'about' ? 'aria-current="page"' : ''}>About</a>
        </nav>
        <div class="apple-controls">
          <button class="apple-icon-btn" type="button" data-shell-theme aria-label="${themeLabel}" title="${themeLabel}">
            ${themeIcon}<span class="theme-auto-dot" aria-hidden="true"></span>
          </button>
          <button class="apple-menu-toggle" type="button" id="appleMenuToggle" aria-label="Open mobile menu" aria-expanded="false" aria-controls="appleMobileDrawer">
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
      <div class="apple-mobile-drawer" id="appleMobileDrawer" aria-hidden="true">
        <nav class="apple-mobile-nav" aria-label="Mobile navigation">
          ${mobileItems.map(item => {
            const isActive = activeKey === item.key;
            return `
              <a href="${item.href}" class="apple-mobile-link ${isActive ? 'active' : ''}" data-shell-nav="${item.key}" ${isActive ? 'aria-current="page"' : ''}>
                <span class="mobile-link-main">
                  <span class="mobile-link-icon" aria-hidden="true">${renderIconSVG(item.icon)}</span>
                  <span class="mobile-link-text">
                    <strong>${item.label}</strong>
                    <small>${item.sub}</small>
                  </span>
                </span>
                <span class="active-dot">${renderIconSVG('fa-chevron-right')}</span>
              </a>`;
          }).join('')}
        </nav>
        <div class="apple-mobile-appearance">
          <span class="apple-mobile-app-label">Appearance</span>
          <div class="mobile-theme-seg" role="group" aria-label="Theme appearance">
            <button type="button" class="mobile-theme-opt ${mode === 'system' ? 'is-active' : ''}" data-set-theme="system" aria-pressed="${mode === 'system'}">Auto</button>
            <button type="button" class="mobile-theme-opt ${mode === 'light' ? 'is-active' : ''}" data-set-theme="light" aria-pressed="${mode === 'light'}">Light</button>
            <button type="button" class="mobile-theme-opt ${mode === 'dark' ? 'is-active' : ''}" data-set-theme="dark" aria-pressed="${mode === 'dark'}">Dark</button>
          </div>
        </div>
        <div class="apple-mobile-footer">
          <span>WWZ.iM · Wang Wenzhi</span>
          <a href="https://github.com/wangwenzhiwwz" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </div>
    `;
  };

  const updateThemeIcons = (pulse = false) => {
    const { mode, theme } = getThemeMeta();
    const isDark = theme === 'dark';
    const icon = isDark ? ICON_SUN : ICON_MOON;
    const label = mode === 'system'
      ? `Auto (${isDark ? 'Dark' : 'Light'}) — Click to switch`
      : `${isDark ? 'Dark' : 'Light'} Mode — Click to switch`;

    document.querySelectorAll('[data-shell-theme]').forEach(btn => {
      btn.innerHTML = `${icon}<span class="theme-auto-dot" aria-hidden="true"></span>`;
      btn.setAttribute('aria-label', label);
      btn.title = label;
      if (pulse) {
        btn.classList.add('icon-pulse');
        setTimeout(() => btn.classList.remove('icon-pulse'), 400);
      }
    });

    document.querySelectorAll('.mobile-theme-opt[data-set-theme]').forEach(opt => {
      const match = opt.dataset.setTheme === mode;
      opt.classList.toggle('is-active', match);
      opt.setAttribute('aria-pressed', String(match));
    });
  };

  window.WWZShellSyncTheme = () => updateThemeIcons(false);

  const TAB_ORDER = ['home', 'videos', 'works', 'blog', 'about'];

  const buildTabBarHTML = (activeKey) => {
    const root = getRoot();
    const items = [
      { key: 'home', href: `${root}index.html`, label: 'Home', icon: 'fa-house' },
      { key: 'videos', href: `${root}videos/`, label: 'Videos', icon: 'fa-film' },
      { key: 'works', href: `${root}works.html`, label: 'Works', icon: 'fa-icons' },
      { key: 'blog', href: `${root}blog.html`, label: 'Blog', icon: 'fa-book-open' },
      { key: 'about', href: `${root}about.html`, label: 'About', icon: 'fa-user' }
    ];
    const activeIndex = Math.max(0, TAB_ORDER.indexOf(activeKey));
    const hasMatch = TAB_ORDER.includes(activeKey);
    return `
      <div class="ios-tabbar-track${hasMatch ? '' : ' is-unmatched'}" style="--active-tab-index: ${activeIndex};">
        <span class="ios-tabbar-indicator" aria-hidden="true"></span>
        ${items.map(item => {
          const isActive = activeKey === item.key;
          return `
            <a href="${item.href}" class="ios-tab-item ${isActive ? 'active' : ''}" data-shell-nav="${item.key}" ${isActive ? 'aria-current="page"' : ''}>
              <span class="ios-tab-icon" aria-hidden="true">${renderIconSVG(item.icon)}</span>
              <span class="ios-tab-label">${item.label}</span>
            </a>`;
        }).join('')}
      </div>
    `;
  };

  const updateNavRelativePaths = (scope = document) => {
    const root = getRoot();
    const img = scope.querySelector('.apple-brand img');
    if (img) img.setAttribute('src', `${root}favicon.png`);
    const routeMap = {
      home: `${root}index.html`,
      videos: `${root}videos/`,
      works: `${root}works.html`,
      blog: `${root}blog.html`,
      about: `${root}about.html`
    };
    scope.querySelectorAll('[data-shell-nav]').forEach(link => {
      const target = routeMap[link.dataset.shellNav];
      if (target) link.setAttribute('href', target);
    });
  };

  let closeDrawerFn = null;

  const mountNav = () => {
    ensureProgressBar();
    let header = document.getElementById('wwz-header');
    let tabbar = document.getElementById('wwz-tabbar');
    const pageKey = document.body.dataset.activePage || getRouteKey(location.pathname);
    const activeKey = (pageKey === 'lab' || pageKey === 'article' || pageKey === 'topic') ? 'blog' : pageKey;

    if (!header) {
      header = document.createElement('header');
      header.id = 'wwz-header';
      header.className = 'apple-nav';
      header.setAttribute('role', 'banner');
      header.innerHTML = buildNavHTML(activeKey);
      document.body.prepend(header);
    } else {
      updateNavRelativePaths(header);
      updateActiveNavLinks(activeKey);
      updateThemeIcons(false);
    }

    if (!tabbar) {
      tabbar = document.createElement('nav');
      tabbar.id = 'wwz-tabbar';
      tabbar.className = 'ios-tabbar';
      tabbar.setAttribute('aria-label', 'Mobile navigation');
      tabbar.innerHTML = buildTabBarHTML(activeKey);
      document.body.appendChild(tabbar);
    } else {
      updateNavRelativePaths(tabbar);
      updateActiveNavLinks(activeKey);
    }

    if (!tabbar.dataset.bound) {
      tabbar.dataset.bound = 'true';
      tabbar.addEventListener('click', (e) => {
        const link = e.target.closest('.ios-tab-item');
        if (!link) return;
        if (link.classList.contains('active') && window.scrollY > 80) {
          e.preventDefault();
          e.stopPropagation();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, true);
    }

    if (!header.dataset.brandBlurBound) {
      header.dataset.brandBlurBound = 'true';
      header.addEventListener('click', (e) => {
        const navLink = e.target.closest('.apple-brand, .apple-link, .apple-mobile-link');
        if (navLink && e.detail > 0) navLink.blur();
      });
    }

    const menuToggle = header.querySelector('#appleMenuToggle');
    const mobileDrawer = header.querySelector('#appleMobileDrawer');

    if (menuToggle && mobileDrawer && !menuToggle.dataset.bound) {
      menuToggle.dataset.bound = 'true';
      const closeDrawer = (restoreFocus = false) => {
        if (!mobileDrawer.classList.contains('is-open')) return;
        mobileDrawer.classList.remove('is-open');
        mobileDrawer.setAttribute('aria-hidden', 'true');
        header.classList.remove('is-menu-open');
        menuToggle.classList.remove('is-active');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open mobile menu');
        document.documentElement.classList.remove('drawer-locked');
        document.body.classList.remove('drawer-locked');
        document.body.style.overflow = '';
        if (restoreFocus) menuToggle.focus();
      };
      closeDrawerFn = closeDrawer;

      const openDrawer = () => {
        mobileDrawer.classList.add('is-open');
        mobileDrawer.setAttribute('aria-hidden', 'false');
        header.classList.add('is-menu-open');
        menuToggle.classList.add('is-active');
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Close mobile menu');
        document.documentElement.classList.add('drawer-locked');
        document.body.classList.add('drawer-locked');
        document.body.style.overflow = 'hidden';
      };

      menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (mobileDrawer.classList.contains('is-open')) closeDrawer();
        else openDrawer();
      });

      mobileDrawer.querySelectorAll('.apple-mobile-link').forEach(link => {
        link.addEventListener('click', () => closeDrawer(false));
      });

      document.addEventListener('click', (e) => {
        if (mobileDrawer.classList.contains('is-open') && !header.contains(e.target)) {
          closeDrawer(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          closeDrawer(true);
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && mobileDrawer.classList.contains('is-open')) {
          closeDrawer(false);
        }
      });
    }

    if (!header.dataset.scrollBound) {
      header.dataset.scrollBound = 'true';
      let ticking = false;
      const updateHeaderScroll = () => {
        const currentY = Math.max(0, window.scrollY || 0);
        header.classList.toggle('is-scrolled', currentY > 16);
        const tb = document.getElementById('wwz-tabbar');
        if (tb) tb.classList.toggle('is-scrolled', currentY > 24);
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(updateHeaderScroll);
          ticking = true;
        }
      }, { passive: true });
      updateHeaderScroll();
    }

    header.querySelectorAll('[data-shell-theme]').forEach(btn => {
      if (!btn.dataset.bound) {
        btn.dataset.bound = 'true';
        btn.addEventListener('click', () => {
          if (window.WWZTheme && typeof window.WWZTheme.cycle === 'function') {
            window.WWZTheme.cycle();
            updateThemeIcons(true);
            return;
          }
          const isDark = document.documentElement.dataset.theme === 'dark';
          const newTheme = isDark ? 'light' : 'dark';
          const bg = newTheme === 'dark' ? '#000000' : '#f7f7f5';
          document.documentElement.dataset.theme = newTheme;
          document.documentElement.dataset.themeMode = newTheme;
          document.documentElement.style.colorScheme = newTheme;
          document.documentElement.style.backgroundColor = bg;
          document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
          try { localStorage.setItem('wwz-theme-mode', newTheme); } catch (_) {}
          updateThemeIcons(true);
        });
      }
    });

    header.querySelectorAll('.mobile-theme-opt[data-set-theme]').forEach(opt => {
      if (!opt.dataset.bound) {
        opt.dataset.bound = 'true';
        opt.addEventListener('click', () => {
          const targetMode = opt.dataset.setTheme;
          if (window.WWZTheme && typeof window.WWZTheme.setMode === 'function') {
            window.WWZTheme.setMode(targetMode, true);
            updateThemeIcons(false);
          }
        });
      }
    });

    document.querySelectorAll('.sidebar, .wwz-topbar:not(#wwz-header)').forEach(el => el.remove());
  };

  const updateActiveNavLinks = (activeKey) => {
    document.querySelectorAll('[data-shell-nav]').forEach(link => {
      const match = link.dataset.shellNav === activeKey;
      link.classList.toggle('active', match);
      if (match) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const track = document.querySelector('#wwz-tabbar .ios-tabbar-track');
    if (track) {
      const idx = TAB_ORDER.indexOf(activeKey);
      track.classList.toggle('is-unmatched', idx === -1);
      if (idx >= 0) track.style.setProperty('--active-tab-index', String(idx));
    }
  };

  // Interactive 3D Tilt & Dynamic Specular Spotlight (rAF-throttled, cached rect, desktop hover-only)
  const initInteractiveSpecular = () => {
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
    const tiltCards = document.querySelectorAll('.bento-card, .bento-hero-film, .film-card, .interactive-card');
    const glowOnlyCards = document.querySelectorAll('.tool-card, .note-row, .work-tile, .social-pill');
    const bindPointer = (card, allowTilt) => {
      if (card.dataset.specularBound) return;
      card.dataset.specularBound = 'true';
      let cachedRect = null;
      let rafId = 0;
      let latestX = 0;
      let latestY = 0;

      card.addEventListener('mouseenter', () => {
        cachedRect = card.getBoundingClientRect();
      }, { passive: true });

      card.addEventListener('mousemove', (e) => {
        latestX = e.clientX;
        latestY = e.clientY;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const rect = cachedRect || card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = latestX - rect.left;
          const y = latestY - rect.top;
          card.style.setProperty('--mx', `${x.toFixed(1)}px`);
          card.style.setProperty('--my', `${y.toFixed(1)}px`);

          if (allowTilt) {
            const isLarge = rect.width > 560;
            const strength = isLarge ? 1.2 : 2.4;
            const halfW = rect.width * 0.5;
            const halfH = rect.height * 0.5;
            const rotateX = ((y - halfH) / halfH) * -strength;
            const rotateY = ((x - halfW) / halfW) * strength;
            card.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
            card.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
          }
        });
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        cachedRect = null;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
        if (allowTilt) {
          card.style.setProperty('--rx', '0deg');
          card.style.setProperty('--ry', '0deg');
        }
      }, { passive: true });
    };
    tiltCards.forEach(c => bindPointer(c, true));
    glowOnlyCards.forEach(c => bindPointer(c, false));
  };

  let sectionRailObserver = null;
  const initSectionRail = () => {
    const rail = document.getElementById('sectionRail');
    if (!rail) return;
    if (sectionRailObserver) {
      sectionRailObserver.disconnect();
      sectionRailObserver = null;
    }
    const isHome = document.body?.dataset?.activePage === 'home';
    rail.style.display = isHome ? '' : 'none';
    if (!isHome) return;

    const links = [...rail.querySelectorAll('.rail-dot')];
    const sections = links.map(a => document.getElementById(a.dataset.railTarget)).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const setActive = (id) => {
      links.forEach(a => a.classList.toggle('is-active', a.dataset.railTarget === id));
    };

    sectionRailObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target?.id) setActive(visible[0].target.id);
    }, { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] });

    sections.forEach(sec => sectionRailObserver.observe(sec));

    // Gentle scroll parallax for hero ambient spheres
    const spheres = document.querySelector('.hero-spheres');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (spheres && !prefersReduced && !spheres.dataset.parallaxBound) {
      spheres.dataset.parallaxBound = 'true';
      let ticking = false;
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY || 0, 900);
          spheres.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  };

  let activeHeroCleanup = null;

  // Hero Motion Controller with Viewport & Convergence Idle Sleep
  const initHeroKinetic = () => {
    if (typeof activeHeroCleanup === 'function') {
      activeHeroCleanup();
      activeHeroCleanup = null;
    }

    const stage = document.getElementById('heroStage');
    const illo = document.getElementById('heroIllo');
    const bubbleWrap = document.getElementById('heroBubbleWrap');
    const bubbleView = document.getElementById('heroBubbleView');
    const slides = document.querySelectorAll('#heroBubbleSlides .qj-bubble-slide');
    const dots = document.querySelectorAll('#heroBubbleDots .qj-dot');
    const captionEl = document.getElementById('heroBubbleCaption');
    const counterEl = document.getElementById('heroBubbleCounter');
    const guideCards = document.querySelectorAll('.qj-guide-card[data-guide-slide]');

    if (!stage) return;

    const cleanups = [];

    if (illo) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          illo.classList.add('is-ready');
        }, 220);
      });

      // Interactive mood bubbles, happy eyes, combo hop & focus highlight sync
      const petBubble = document.getElementById('petBubble');
      const moods = ['Hi!', 'Meow~', 'Purrr', 'Cinema?', '3D Lab!', 'AI Ready', 'Ship it!'];
      let moodIdx = 0;
      let tapCount = 0;
      let tapResetTimer = null;
      let moodTimer = null;
      let happyTimer = null;

      const showMood = (text, ms = 1400) => {
        if (!petBubble) return;
        petBubble.textContent = text;
        petBubble.setAttribute('aria-hidden', 'false');
        petBubble.classList.add('is-visible');
        clearTimeout(moodTimer);
        moodTimer = setTimeout(() => {
          petBubble.classList.remove('is-visible');
          petBubble.setAttribute('aria-hidden', 'true');
        }, ms);
      };

      const onPetClick = () => {
        tapCount++;
        clearTimeout(tapResetTimer);
        tapResetTimer = setTimeout(() => { tapCount = 0; }, 1200);

        const isCombo = tapCount >= 3;
        if (isCombo) tapCount = 0;

        illo.classList.remove('is-booped', 'is-excited', 'is-happy');
        void illo.offsetWidth;
        illo.classList.add(isCombo ? 'is-excited' : 'is-booped', 'is-happy');

        clearTimeout(happyTimer);
        happyTimer = setTimeout(() => illo.classList.remove('is-happy'), isCombo ? 1400 : 950);

        if (isCombo) {
          showMood('✦ Super happy!', 1800);
        } else {
          showMood(moods[moodIdx % moods.length], 1350);
          moodIdx++;
        }

        if (slides.length) {
          const activeDot = [...dots].findIndex(d => d.classList.contains('is-active'));
          const target = dots[(activeDot + 1) % slides.length];
          if (target) target.click();
        }
      };
      illo.addEventListener('click', onPetClick);
      cleanups.push(() => {
        illo.removeEventListener('click', onPetClick);
        clearTimeout(tapResetTimer);
        clearTimeout(moodTimer);
        clearTimeout(happyTimer);
      });

      // Idle-sleeping eye + head tilt lerp tracking (works with mouse AND touch!)
      const clampVal = (v, min, max) => Math.min(max, Math.max(min, v));
      let tEyeX = 0, tEyeY = 0, cEyeX = 0, cEyeY = 0;
      let rafId = null;
      let isHeroVisible = true;

      const tickEyes = () => {
        rafId = null;
        if (!document.body.contains(illo) || !isHeroVisible) return;

        const dx = tEyeX - cEyeX;
        const dy = tEyeY - cEyeY;

        if (Math.abs(dx) <= 0.008 && Math.abs(dy) <= 0.008) {
          cEyeX = tEyeX;
          cEyeY = tEyeY;
        } else {
          cEyeX += dx * 0.14;
          cEyeY += dy * 0.14;
        }

        illo.style.setProperty('--eye-x', `${(cEyeX * 4.2).toFixed(2)}px`);
        illo.style.setProperty('--eye-y', `${(cEyeY * 3.1).toFixed(2)}px`);
        illo.style.setProperty('--head-x', `${(cEyeX * 3.5).toFixed(2)}px`);
        illo.style.setProperty('--head-y', `${(cEyeY * 2.2).toFixed(2)}px`);
        illo.style.setProperty('--head-px-x', `${((cEyeX * 3.5) / 180 * 100).toFixed(3)}%`);
        illo.style.setProperty('--head-px-y', `${((cEyeY * 2.2) / 180 * 100).toFixed(3)}%`);
        illo.style.setProperty('--head-rot', `${(cEyeX * 5.2).toFixed(2)}deg`);

        if (Math.abs(dx) > 0.008 || Math.abs(dy) > 0.008) {
          rafId = requestAnimationFrame(tickEyes);
        }
      };

      const wakeEyes = () => {
        if (!rafId && isHeroVisible && document.body.contains(illo)) {
          rafId = requestAnimationFrame(tickEyes);
        }
      };

      const updateGaze = (clientX, clientY) => {
        if (!isHeroVisible) return;
        const r = stage.getBoundingClientRect();
        if (!r.width || !r.height) return;
        tEyeX = clampVal(((clientX - r.left) / r.width) * 2 - 1, -1, 1);
        tEyeY = clampVal(((clientY - r.top) / r.height) * 2 - 1, -1, 1);
        wakeEyes();
      };

      const onPointerMove = (e) => updateGaze(e.clientX, e.clientY);
      const onTouchMove = (e) => {
        const t = e.touches && e.touches[0];
        if (t) updateGaze(t.clientX, t.clientY);
      };

      const onPointerLeave = () => {
        tEyeX = 0;
        tEyeY = 0;
        wakeEyes();
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      stage.addEventListener('touchmove', onTouchMove, { passive: true });
      stage.addEventListener('touchend', onPointerLeave, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);
      cleanups.push(() => {
        window.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('touchmove', onTouchMove);
        stage.removeEventListener('touchend', onPointerLeave);
        window.removeEventListener('pointerleave', onPointerLeave);
        if (rafId) cancelAnimationFrame(rafId);
      });

      if ('IntersectionObserver' in window) {
        const heroSection = stage.closest('.qj-hero') || stage;
        const io = new IntersectionObserver((entries) => {
          isHeroVisible = entries[0]?.isIntersecting ?? true;
          if (isHeroVisible) wakeEyes();
        }, { threshold: 0.02 });
        io.observe(heroSection);
        cleanups.push(() => io.disconnect());
      }
    }

    // Expandable Speech-Bubble Slides + Dot Controls + Guide Card Sync
    if (slides.length && bubbleView) {
      const captions = [
        '01 · Commercial Direction',
        '02 · Photography & CGI',
        '03 · AI & Field Notes',
        '04 · Apps & Tools'
      ];
      let currentSlide = 0;
      let autoplayTimer = null;
      const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const goSlide = (nextIdx) => {
        const targetIdx = ((nextIdx % slides.length) + slides.length) % slides.length;
        currentSlide = targetIdx;
        slides.forEach((s, i) => s.classList.toggle('is-active', i === targetIdx));
        dots.forEach((d, i) => {
          const active = i === targetIdx;
          d.classList.toggle('is-active', active);
          d.setAttribute('aria-selected', String(active));
        });
        guideCards.forEach((c, i) => c.classList.toggle('is-selected', i === targetIdx));
        if (captionEl) captionEl.textContent = captions[targetIdx] || '';
        if (counterEl) counterEl.textContent = `${String(targetIdx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      };

      const scheduleAuto = () => {
        if (prefersReduced) return;
        if (autoplayTimer) clearInterval(autoplayTimer);
        autoplayTimer = setInterval(() => {
          if (!bubbleWrap?.classList.contains('is-hovered')) {
            goSlide(currentSlide + 1);
          }
        }, 5500);
      };
      cleanups.push(() => {
        if (autoplayTimer) clearInterval(autoplayTimer);
      });

      dots.forEach((dot) => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          goSlide(parseInt(dot.dataset.slide || '0', 10));
          scheduleAuto();
        });
      });

      guideCards.forEach((card) => {
        const idx = parseInt(card.dataset.guideSlide || '0', 10);
        card.addEventListener('click', () => {
          goSlide(idx);
          scheduleAuto();
        });
        card.addEventListener('mouseenter', () => {
          goSlide(idx);
        });
      });

      if (bubbleWrap) {
        if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
          let hoverOn = false;
          const setHover = (on) => {
            if (on === hoverOn) return;
            hoverOn = on;
            bubbleWrap.classList.toggle('is-hovered', on);
          };
          const onBubbleHoverMove = (e) => {
            if (!document.body.contains(bubbleView)) return;
            const r = bubbleView.getBoundingClientRect();
            const pad = hoverOn ? 12 : 0;
            setHover(
              e.clientX >= r.left - pad &&
              e.clientX <= r.right + pad &&
              e.clientY >= r.top - pad &&
              e.clientY <= r.bottom + pad
            );
          };
          const onDocLeave = () => setHover(false);
          window.addEventListener('pointermove', onBubbleHoverMove, { passive: true });
          document.addEventListener('mouseleave', onDocLeave);
          cleanups.push(() => {
            window.removeEventListener('pointermove', onBubbleHoverMove);
            document.removeEventListener('mouseleave', onDocLeave);
          });
        }

        let pointerStartX = null;
        bubbleView.addEventListener('pointerdown', (e) => {
          if (e.target.closest('.qj-dot')) return;
          pointerStartX = e.clientX;
        });
        bubbleView.addEventListener('pointerup', (e) => {
          if (e.target.closest('.qj-dot') || pointerStartX === null) return;
          const dx = e.clientX - pointerStartX;
          pointerStartX = null;
          if (Math.abs(dx) > 36) {
            goSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
          } else {
            goSlide(currentSlide + 1);
          }
          scheduleAuto();
        });
        bubbleView.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            goSlide(currentSlide + 1);
            scheduleAuto();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goSlide(currentSlide - 1);
            scheduleAuto();
          }
        });
      }

      goSlide(0);
      scheduleAuto();
    }

    activeHeroCleanup = () => cleanups.forEach(fn => fn());
  };

  // Shared Videos Page Year Filter
  const initVideoFilters = () => {
    const filters = document.getElementById('videoFilters');
    const grid = document.getElementById('videoGrid');
    const count = document.getElementById('videoCount');
    if (!filters || !grid || filters.dataset.bound) return;
    filters.dataset.bound = 'true';

    const cards = grid.querySelectorAll('.film-card');
    filters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      const year = btn.dataset.year;
      filters.querySelectorAll('.filter-pill').forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      let visible = 0;
      cards.forEach(c => {
        const match = year === 'all' || c.dataset.year === year;
        c.style.display = match ? 'flex' : 'none';
        if (match) visible++;
      });
      if (count) {
        count.textContent = `${visible} ${visible === 1 ? 'commercial film' : 'commercial films'}` + (year !== 'all' ? ` · ${year}` : '');
      }
    });
  };

  // Shared Blog Page Category & Search Filter
  const initBlogFilters = () => {
    const filters = document.getElementById('blogFilters');
    const grid = document.getElementById('blogGrid');
    const search = document.getElementById('blogSearch');
    const empty = document.getElementById('blogEmpty');
    if (!grid || (!filters && !search) || grid.dataset.bound) return;
    grid.dataset.bound = 'true';

    const cards = grid.querySelectorAll('.editorial-card');
    let currentCat = 'all';
    let currentQuery = '';

    const applyFilters = () => {
      let visibleCount = 0;
      cards.forEach(card => {
        const catMatch = currentCat === 'all' || card.dataset.category === currentCat;
        const text = ((card.textContent || '') + ' ' + (card.dataset.keywords || '')).toLowerCase();
        const queryMatch = !currentQuery || text.includes(currentQuery);
        const isVisible = catMatch && queryMatch;
        card.style.display = isVisible ? 'flex' : 'none';
        if (isVisible) visibleCount++;
      });
      if (empty) empty.style.display = visibleCount === 0 ? 'block' : 'none';
    };

    filters?.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      currentCat = btn.dataset.cat;
      filters.querySelectorAll('.filter-chip').forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      applyFilters();
    });

    search?.addEventListener('input', (e) => {
      currentQuery = (e.target.value || '').trim().toLowerCase();
      applyFilters();
    });
  };

  // Directional Scroll Reveal (Auto-tags below-the-fold sections & cards sitewide with smooth stagger)
  let revealObserver = null;

  const AUTO_REVEAL_SELECTOR = [
    '.section-head',
    '.film-card',
    '.work-tile',
    '.note-row',
    '.app-spotlight',
    '.tool-card',
    '.editorial-card',
    '.project-card',
    '.about-pillar-card',
    '.about-step-card',
    '.closing-cta',
    '.wwz-practical-panel',
    '.social-pill'
  ].join(', ');

  const initScrollReveals = (scope = document.getElementById('page-content') || document) => {
    if (!scope) return;

    // Progressively tag below-the-fold elements without hurting initial LCP or above-the-fold paint
    const vh = window.innerHeight || 800;
    const autoTargets = scope.querySelectorAll(AUTO_REVEAL_SELECTOR);
    const parentCounters = new WeakMap();
    autoTargets.forEach((el) => {
      if (el.hasAttribute('data-reveal') || el.closest('.qj-hero')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.94) return;
      const parent = el.parentElement || document.body;
      const idx = parentCounters.get(parent) || 0;
      parentCounters.set(parent, idx + 1);
      el.setAttribute('data-reveal', 'up');
      if (!el.style.getPropertyValue('--reveal-delay')) {
        el.style.setProperty('--reveal-delay', `${Math.min(idx % 4, 4) * 55}ms`);
      }
    });

    const items = scope.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (!items.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    }

    items.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.98) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });
  };
  window.WWZObserveReveals = initScrollReveals;

  let notionTocObserver = null;

  const initNotionArticleLayout = () => {
    const layout = document.querySelector('.editorial-layout');
    const body = layout?.querySelector('.editorial-body');
    const header = layout?.querySelector('.editorial-header');
    if (!layout || !body || !header || layout.dataset.notionEnhanced === 'true') return;
    layout.dataset.notionEnhanced = 'true';

    if (notionTocObserver) {
      notionTocObserver.disconnect();
      notionTocObserver = null;
    }

    const titleEl = header.querySelector('.editorial-title');
    const coverEl = header.querySelector('.editorial-cover');
    if (coverEl) header.classList.add('has-cover');

    // 1. Pop leading emoji out of H1 into overlapping Notion page icon tile
    if (titleEl && !header.querySelector('.notion-page-icon')) {
      const rawTitle = titleEl.textContent.trim();
      const emojiMatch = rawTitle.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s+(.+)$/u);
      const iconGlyph = emojiMatch ? emojiMatch[1] : '📄';
      if (emojiMatch) titleEl.textContent = emojiMatch[2];
      const iconTile = document.createElement('div');
      iconTile.className = 'notion-page-icon';
      iconTile.setAttribute('aria-hidden', 'true');
      iconTile.textContent = iconGlyph;
      header.prepend(iconTile);
    }

    // 2. Transform back pill + metadata into Notion breadcrumb bar & structured properties strip
    const backLink = layout.querySelector(':scope > .editorial-back');
    const metaEl = header.querySelector('.editorial-meta');
    const badgeText = metaEl?.querySelector('.editorial-badge')?.textContent.trim() || 'Article';
    const metaSpans = metaEl
      ? [...metaEl.querySelectorAll('span:not(.editorial-badge)')].map(s => s.textContent.trim()).filter(Boolean)
      : [];
    const readTimeText = metaSpans.find(s => /MIN READ/i.test(s)) || '';

    if (backLink && !layout.querySelector('.notion-topbar')) {
      const topbar = document.createElement('div');
      topbar.className = 'notion-topbar';

      const crumb = document.createElement('div');
      crumb.className = 'notion-breadcrumb';
      backLink.innerHTML = `${renderIconSVG('fa-arrow-left')} <span>Blog</span>`;

      const sep1 = document.createElement('span');
      sep1.className = 'notion-crumb-sep';
      sep1.textContent = '/';

      const catSpan = document.createElement('span');
      catSpan.className = 'notion-crumb-cat';
      catSpan.textContent = badgeText.split('·')[0].trim();

      const sep2 = document.createElement('span');
      sep2.className = 'notion-crumb-sep';
      sep2.textContent = '/';

      const currentSpan = document.createElement('span');
      currentSpan.className = 'notion-crumb-current';
      currentSpan.textContent = titleEl ? titleEl.textContent.trim() : document.title;

      crumb.append(backLink, sep1, catSpan, sep2, currentSpan);
      topbar.append(crumb);

      if (readTimeText) {
        const topMeta = document.createElement('span');
        topMeta.className = 'notion-topbar-meta';
        topMeta.textContent = readTimeText;
        topbar.append(topMeta);
      }

      layout.prepend(topbar);
    }

    if (metaEl && !header.querySelector('.notion-properties')) {
      const props = document.createElement('div');
      props.className = 'notion-properties';
      const items = [{ key: 'Category', value: badgeText, badge: true }];
      const extraLabels = [];
      metaSpans.forEach((val, idx) => {
        if (/^\d{4}-\d{2}-\d{2}/.test(val)) {
          items.push({ key: 'Date', value: val });
        } else if (/min\s*read/i.test(val)) {
          items.push({ key: 'Read', value: val });
        } else {
          extraLabels.push(val);
        }
      });
      if (extraLabels.length === 1) {
        items.push({ key: 'Author', value: extraLabels[0] });
      } else if (extraLabels.length >= 2) {
        items.push({ key: 'Section', value: extraLabels[0] });
        items.push({ key: 'Author', value: extraLabels[extraLabels.length - 1] });
      }

      items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'notion-prop';
        const k = document.createElement('span');
        k.className = 'notion-prop-key';
        k.textContent = item.key;
        const v = document.createElement('span');
        v.className = item.badge ? 'editorial-badge' : 'notion-prop-val';
        v.textContent = item.value;
        row.append(k, v);
        props.append(row);
      });
      metaEl.replaceWith(props);
    }

    // 3. Build symmetric Notion workspace (Left Floating TOC + Centered Main Column + Right Mirror Spacer)
    if (!body.closest('.notion-workspace')) {
      const workspace = document.createElement('div');
      workspace.className = 'notion-workspace';

      const centerCol = document.createElement('div');
      centerCol.className = 'notion-center-col';

      const footerEl = layout.querySelector(':scope > .editorial-footer');
      header.parentNode.insertBefore(workspace, header);
      centerCol.append(header, body);
      if (footerEl) centerCol.append(footerEl);

      const headings = [...body.querySelectorAll('h2, h3')];
      if (headings.length >= 2) {
        const toc = document.createElement('aside');
        toc.className = 'notion-toc';
        toc.setAttribute('aria-label', 'Table of contents');

        const label = document.createElement('div');
        label.className = 'notion-toc-label';
        label.textContent = 'On this page';
        toc.append(label);

        const list = document.createElement('ul');
        list.className = 'notion-toc-list';

        const linkMap = new Map();
        headings.forEach((h, idx) => {
          const id = h.id || h.closest('section')?.id || `section-${idx + 1}`;
          if (!h.id) h.id = id;
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.className = h.tagName === 'H3' ? 'notion-toc-link is-sub' : 'notion-toc-link';
          a.href = `#${id}`;
          a.textContent = h.textContent.trim();
          li.append(a);
          list.append(li);
          linkMap.set(h, a);
        });

        toc.append(list);

        const rightSpacer = document.createElement('div');
        rightSpacer.className = 'notion-rail-spacer';
        rightSpacer.setAttribute('aria-hidden', 'true');

        workspace.append(toc, centerCol, rightSpacer);

        const setActive = (targetHeading) => {
          linkMap.forEach((a, h) => a.classList.toggle('is-active', h === targetHeading));
        };
        setActive(headings[0]);

        notionTocObserver = new IntersectionObserver((entries) => {
          const visible = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length) {
            setActive(visible[0].target);
          }
        }, { rootMargin: '-96px 0px -65% 0px', threshold: 0.1 });

        headings.forEach(h => notionTocObserver.observe(h));
      } else {
        workspace.classList.add('is-single');
        workspace.append(centerCol);
      }
    }
  };

  // About Page Sliding Discipline Tabs + Horizontal Carousel Track
  const initPipelineShowcase = () => {
    const shell = document.getElementById('pipelineShowcase');
    if (!shell || shell.dataset.bound) return;
    shell.dataset.bound = 'true';

    const tabs = [...shell.querySelectorAll('[data-pipe-tab]')];
    const panels = [...shell.querySelectorAll('[data-pipe-panel]')];
    if (!tabs.length || !panels.length) return;

    const activate = (index) => {
      tabs.forEach((tab, idx) => {
        const isActive = idx === index;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      panels.forEach((panel, idx) => {
        const isActive = idx === index;
        panel.hidden = !isActive;
        panel.classList.toggle('is-active', isActive);
      });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(idx));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = (idx + 1) % tabs.length;
          activate(next);
          tabs[next].focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = (idx - 1 + tabs.length) % tabs.length;
          activate(prev);
          tabs[prev].focus();
        }
      });
    });

    activate(0);
  };

  const initAboutSlider = () => {
    const shell = document.getElementById('aboutSliderShell');
    if (!shell || shell.dataset.bound) return;
    shell.dataset.bound = 'true';

    const tabs = [...shell.querySelectorAll('.about-tab-btn')];
    const glider = shell.querySelector('.about-tab-glider');
    const track = shell.querySelector('.about-slider-track');
    const panels = [...shell.querySelectorAll('.about-slide-panel')];
    if (!tabs.length || !track || !panels.length) return;

    const updateGlider = (btn) => {
      if (!glider || !btn) return;
      glider.style.setProperty('--glider-w', `${btn.offsetWidth}px`);
      glider.style.setProperty('--glider-x', `${btn.offsetLeft - 5}px`);
    };

    const setSlide = (idx) => {
      const safe = Math.max(0, Math.min(panels.length - 1, idx));
      track.style.transform = `translateX(-${safe * 100}%)`;
      tabs.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === safe)));
      panels.forEach((panel, i) => panel.setAttribute('aria-hidden', String(i !== safe)));
      updateGlider(tabs[safe]);
    };

    tabs.forEach((btn, idx) => {
      btn.addEventListener('click', () => setSlide(idx));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = (idx + 1) % tabs.length;
          setSlide(next);
          tabs[next].focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = (idx - 1 + tabs.length) % tabs.length;
          setSlide(prev);
          tabs[prev].focus();
        }
      });
    });

    window.addEventListener('resize', () => {
      const active = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
      updateGlider(active);
    });

    requestAnimationFrame(() => setSlide(0));
  };

  const copyToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand('copy');
      temp.remove();
      return !!ok;
    } catch (_) {
      return false;
    }
  };

  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const parseDatePriority = (raw) => {
    const str = String(raw || '').trim();
    if (!str) return 0;
    const ym = str.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
    if (ym) return Date.UTC(Number(ym[1]), Number(ym[2]) - 1, Number(ym[3] || 1));
    if (/^\d{4}$/.test(str)) return Date.UTC(Number(str), 11, 1);
    const parsed = Date.parse(str);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const workCategoryLabel = (cat) => {
    const map = { '摄影': 'PHOTOGRAPHY', '三维': '3D CGI', '视频': 'VIDEO', '平面': 'DESIGN', 'AI': 'AI VISUAL' };
    return map[cat] || String(cat || 'WORK').toUpperCase();
  };

  // Sync homepage Film / Works / Notes grids: pinned/featured first, then newest first
  const syncHomeContent = () => {
    if (document.body?.dataset?.activePage !== 'home') return;
    const root = getRoot();
    const resolveAsset = (path) => {
      if (!path || /^(?:[a-z]+:|\/\/)/i.test(path)) return path || '';
      return `${root}${String(path).replace(/^\//, '')}`;
    };

    const filmGrid = document.querySelector('#films .film-grid');
    const videos = window.WWZ_CONTENT?.videos;
    const featuredVideoId = window.WWZ_CONTENT?.featuredVideoId;
    if (filmGrid && Array.isArray(videos) && videos.length) {
      const sortedVideos = videos
        .map((v, idx) => ({ v, idx, pinned: Boolean(v.pinned || (featuredVideoId && v.id === featuredVideoId)), ts: parseDatePriority(v.year) }))
        .sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || (b.ts - a.ts) || (a.idx - b.idx))
        .slice(0, 3);

      filmGrid.classList.add('film-bento');
      filmGrid.innerHTML = sortedVideos.map(({ v, pinned }, i) => {
        const desc = v.homeDesc || (v.description === 'Commercial Film' && v.summary ? v.summary : v.description);
        if (i === 0) {
          return `
        <div class="film-card film-card--hero js-video" data-video="${escapeHtml(v.embed)}" role="button" tabindex="0" aria-label="Play ${escapeHtml(v.title)}">
          <div class="film-thumb">
            <img src="${escapeHtml(resolveAsset(v.image))}" alt="${escapeHtml(v.title)}" loading="lazy" decoding="async" width="800" height="450">
            <div class="film-hero-scrim" aria-hidden="true"></div>
            <div class="film-hero-overlay">
              <div class="film-hero-top">
                ${pinned ? `<span class="film-pin-badge"><i class="fa-solid fa-thumbtack"></i> Pinned</span>` : `<span class="film-year-chip">${escapeHtml(v.year)}</span>`}
                <span class="film-hero-kicker">FEATURED · ${escapeHtml(v.year)}</span>
              </div>
              <div class="film-hero-bottom">
                <div class="film-hero-copy">
                  <h3>${escapeHtml(v.title)}</h3>
                  <p>${escapeHtml(desc)}</p>
                </div>
                <span class="film-play-pill"><i class="fa-solid fa-play"></i> Watch Film</span>
              </div>
            </div>
          </div>
        </div>`;
        }
        return `
        <div class="film-card film-card--side js-video" data-video="${escapeHtml(v.embed)}" role="button" tabindex="0" aria-label="Play ${escapeHtml(v.title)}">
          <div class="film-thumb">
            ${pinned ? `<span class="film-pin-badge"><i class="fa-solid fa-thumbtack"></i> Pinned</span>` : ''}
            <img src="${escapeHtml(resolveAsset(v.image))}" alt="${escapeHtml(v.title)}" loading="lazy" decoding="async" width="400" height="225">
            <span class="film-play-btn"><i class="fa-solid fa-play"></i> Watch</span>
          </div>
          <div class="film-info">
            <div class="film-meta">
              <span>COMMERCIAL</span>
              <span>${escapeHtml(v.year)}</span>
            </div>
            <h3>${escapeHtml(v.title)}</h3>
            <p>${escapeHtml(desc)}</p>
          </div>
        </div>`;
      }).join('');
    }

    const worksGrid = document.querySelector('#works .works-grid');
    const works = window.WWZ_WORKS;
    if (worksGrid && Array.isArray(works) && works.length) {
      const sortedWorks = works
        .map((w, idx) => ({ w, idx, pinned: Boolean(w.pinned), ts: parseDatePriority(w.date) }))
        .sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || (b.ts - a.ts) || (a.idx - b.idx))
        .slice(0, 3);

      worksGrid.classList.add('works-mosaic');
      worksGrid.innerHTML = sortedWorks.map(({ w, pinned }, i) => `
        <a href="${escapeHtml(root)}works.html" class="work-tile ${i === 0 ? 'work-tile--lead' : 'work-tile--sub'}">
          <img src="${escapeHtml(resolveAsset(w.image))}" alt="${escapeHtml(w.title)}" loading="lazy" decoding="async" width="520" height="390">
          <div class="work-tile-scrim" aria-hidden="true"></div>
          <div class="work-tile-overlay">
            <div class="work-tile-top">
              ${pinned ? `<span class="film-pin-badge"><i class="fa-solid fa-thumbtack"></i> Pinned</span>` : '<span></span>'}
              <span class="work-tile-cat">${escapeHtml(workCategoryLabel(w.category))}</span>
            </div>
            <div class="work-tile-bottom">
              <div>
                <h3>${escapeHtml(w.title)}</h3>
                <p>${escapeHtml([w.subcategory || w.category, w.date].filter(Boolean).join(' · '))}</p>
              </div>
              <span class="work-tile-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>
            </div>
          </div>
        </a>`).join('');
    }

    const blogGrid = document.querySelector('#notes .blog-grid');
    const posts = window.WWZ_CONTENT?.posts;
    if (blogGrid && Array.isArray(posts) && posts.length) {
      const sortedPosts = posts
        .map((p, idx) => ({ p, idx, tier: p.pinned ? 2 : (p.featured ? 1 : 0), ts: parseDatePriority(p.date) }))
        .sort((a, b) => (b.tier - a.tier) || (b.ts - a.ts) || (a.idx - b.idx))
        .slice(0, 4);

      const renderNoteCard = (p, isLead) => {
        const title = p.enTitle || p.title;
        const excerpt = p.enExcerpt || p.excerpt;
        const readTime = String(p.readTime || '5 min').toUpperCase() + (/READ/i.test(String(p.readTime || '')) ? '' : ' READ');
        if (isLead) {
          return `
        <a href="${escapeHtml(resolveAsset(p.href))}" class="blog-card blog-card--lead">
          <div class="blog-card-media">
            ${p.pinned ? `<span class="film-pin-badge"><i class="fa-solid fa-thumbtack"></i> Pinned</span>` : ''}
            <img src="${escapeHtml(resolveAsset(p.image))}" alt="${escapeHtml(title)}" loading="lazy" decoding="async">
          </div>
          <div class="blog-card-body">
            <div class="blog-card-meta">
              <span>${escapeHtml(String(p.category || 'GUIDE').toUpperCase())} · ZH</span>
              <span>${escapeHtml(readTime)}</span>
            </div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(excerpt)}</p>
            <div class="blog-card-footer">
              <span>Read Guide</span>
              <i class="fa-solid fa-arrow-right"></i>
            </div>
          </div>
        </a>`;
        }
        return `
        <a href="${escapeHtml(resolveAsset(p.href))}" class="note-row">
          <div class="note-row-thumb">
            <img src="${escapeHtml(resolveAsset(p.image))}" alt="${escapeHtml(title)}" loading="lazy" decoding="async">
          </div>
          <div class="note-row-copy">
            <div class="note-row-meta">
              <span>${escapeHtml(String(p.category || 'GUIDE').toUpperCase())} · ZH</span>
              <span>${escapeHtml(readTime)}</span>
            </div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(excerpt)}</p>
          </div>
          <span class="note-row-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></span>
        </a>`;
      };

      const [lead, ...rest] = sortedPosts;
      blogGrid.classList.add('notes-magazine');
      blogGrid.innerHTML = `${renderNoteCard(lead.p, true)}<div class="notes-index-list">${rest.map(item => renderNoteCard(item.p, false)).join('')}</div>`;
    }
  };

  const initPageComponents = () => {
    syncHomeContent();
    hydrateIcons(document);

    // 1. Contact Copy Buttons, Quick Brief Composer & Direct Email Pills
    const getStatusEl = (el) => {
      const container = el.closest('.contact-copy, section, .contact-box') || document;
      return container.querySelector('.js-contact-status') || document.getElementById('contactStatus');
    };

    const flashStatus = (statusEl, msg, duration = 3400) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      clearTimeout(statusEl._timer);
      if (msg) {
        statusEl._timer = setTimeout(() => { statusEl.textContent = ''; }, duration);
      }
    };

    document.querySelectorAll('.js-copy-email').forEach(copyBtn => {
      if (copyBtn.dataset.bound) return;
      copyBtn.dataset.bound = 'true';
      copyBtn.addEventListener('click', async () => {
        const email = copyBtn.dataset.email || 'wwz.im@outlook.com';
        const success = await copyToClipboard(email);
        const statusEl = getStatusEl(copyBtn);
        flashStatus(statusEl, success ? `Copied ${email} to clipboard!` : `Email address: ${email}`);
        copyBtn.innerHTML = success
          ? `${renderIconSVG('fa-check')} Copied`
          : `${renderIconSVG('fa-copy')} Copy Email`;
        clearTimeout(copyBtn._resetTimer);
        copyBtn._resetTimer = setTimeout(() => {
          copyBtn.innerHTML = `${renderIconSVG('fa-copy')} Copy Email`;
        }, 2600);
      });
    });

    // 2. Video Cinema Modal
    const videoModal = document.getElementById('videoModal');
    const videoFrame = document.getElementById('videoFrame');
    const modalClose = document.getElementById('modalClose');
    const modalPoster = document.getElementById('modalPoster');
    const modalPosterImg = document.getElementById('modalPosterImg');
    const modalSpinnerText = document.querySelector('#modalSpinner .modal-spinner-text, #modalSpinner span');
    let lastFocusedElement = null;
    let posterTimer = null;
    let slowTimer = null;
    let idleTimer = null;
    let qualityTimers = [];
    let activeLoadHandler = null;

    const clearModalTimers = () => {
      if (posterTimer) { clearTimeout(posterTimer); posterTimer = null; }
      if (slowTimer) { clearTimeout(slowTimer); slowTimer = null; }
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
      while (qualityTimers.length) clearTimeout(qualityTimers.pop());
      if (activeLoadHandler && videoFrame) {
        videoFrame.removeEventListener('load', activeLoadHandler);
        activeLoadHandler = null;
      }
    };

    const requestHighestVideoQuality = (frame, src) => {
      if (!frame || !frame.contentWindow) return;
      try {
        if (src.includes('vimeo.com')) {
          frame.contentWindow.postMessage(JSON.stringify({ method: 'setQuality', value: '4k' }), 'https://player.vimeo.com');
        } else {
          frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com');
          frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setPlaybackQualityRange', args: ['highres', 'highres'] }), 'https://www.youtube.com');
          frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setPlaybackQuality', args: ['highres'] }), 'https://www.youtube.com');
        }
      } catch (_) {}
    };

    const wakeModalControls = () => {
      if (!videoModal) return;
      videoModal.classList.remove('is-idle');
      if (idleTimer) clearTimeout(idleTimer);
      if (videoModal.classList.contains('open')) {
        idleTimer = setTimeout(() => {
          videoModal.classList.add('is-idle');
        }, 2200);
      }
    };

    const closeVideo = () => {
      if (!videoModal || !videoFrame) return;
      clearModalTimers();
      videoModal.classList.remove('open', 'is-idle');
      videoFrame.removeAttribute('src');
      if (modalPoster) modalPoster.classList.remove('is-hidden');
      if (modalPosterImg) modalPosterImg.removeAttribute('src');
      if (modalSpinnerText) modalSpinnerText.textContent = 'Loading film…';
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
        lastFocusedElement = null;
      }
    };

    if (videoModal && videoFrame) {
      document.querySelectorAll('.js-video, [data-video]').forEach(btn => {
        if (!btn.dataset.videoBound) {
          btn.dataset.videoBound = 'true';
          btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              btn.click();
            }
          });
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            const src = btn.dataset.video;
            if (!src) return;
            clearModalTimers();
            lastFocusedElement = btn;

            const thumbImg = btn.querySelector('img');
            const posterSrc = btn.dataset.img || (thumbImg ? thumbImg.src : '');
            if (modalSpinnerText) modalSpinnerText.textContent = 'Loading film…';
            if (modalPoster && modalPosterImg) {
              if (posterSrc) {
                modalPosterImg.src = posterSrc;
                modalPosterImg.style.display = 'block';
              } else {
                modalPosterImg.style.display = 'none';
              }
              modalPoster.classList.remove('is-hidden');
            }

            const join = src.includes('?') ? '&' : '?';
            const isVimeo = src.includes('vimeo.com');
            const originParam = (!isVimeo && location.origin && location.origin !== 'null')
              ? `&origin=${encodeURIComponent(location.origin)}`
              : '';
            const params = isVimeo
              ? 'autoplay=1&quality=4k&dnt=1&playsinline=1&title=0&byline=0&portrait=0&badge=0&transparent=0&autopause=0'
              : `autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&cc_load_policy=0&color=white&fs=1&vq=hd2160&enablejsapi=1${originParam}`;

            let ready = false;
            const onIframeLoaded = () => {
              if (ready) return;
              ready = true;
              clearModalTimers();
              requestHighestVideoQuality(videoFrame, src);
              qualityTimers.push(setTimeout(() => requestHighestVideoQuality(videoFrame, src), 450));
              qualityTimers.push(setTimeout(() => requestHighestVideoQuality(videoFrame, src), 1200));
              setTimeout(() => {
                if (modalPoster && videoModal.classList.contains('open')) {
                  modalPoster.classList.add('is-hidden');
                }
                wakeModalControls();
              }, 180);
            };

            activeLoadHandler = onIframeLoaded;
            videoFrame.addEventListener('load', onIframeLoaded);
            slowTimer = setTimeout(() => {
              if (!ready && modalSpinnerText) {
                modalSpinnerText.textContent = 'Connecting stream…';
              }
            }, 1300);
            posterTimer = setTimeout(onIframeLoaded, 2400);

            videoFrame.src = src + join + params;
            videoModal.classList.add('open');
            wakeModalControls();
            document.body.style.overflow = 'hidden';
            modalClose?.focus();
          });
        }
      });

      if (modalClose && !modalClose.dataset.bound) {
        modalClose.dataset.bound = 'true';
        modalClose.addEventListener('click', closeVideo);
      }

      if (!videoModal.dataset.bound) {
        videoModal.dataset.bound = 'true';
        videoModal.addEventListener('mousemove', wakeModalControls, { passive: true });
        videoModal.addEventListener('touchstart', wakeModalControls, { passive: true });
        videoModal.addEventListener('click', (e) => {
          if (e.target === videoModal) closeVideo();
        });
        window.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && videoModal.classList.contains('open')) closeVideo();
        });
      }
    }

    // 3. Dynamic Year & Registry Content Counts
    document.querySelectorAll('#year, [data-copyright-year]').forEach(el => {
      el.textContent = String(new Date().getFullYear());
    });
    const registryCounts = {
      videos: window.WWZ_CONTENT?.videos?.length,
      posts: window.WWZ_CONTENT?.posts?.length,
      works: Array.isArray(window.WWZ_WORKS) ? window.WWZ_WORKS.length : undefined
    };
    document.querySelectorAll('[data-content-count]').forEach(el => {
      const val = registryCounts[el.dataset.contentCount];
      if (typeof val === 'number' && val > 0) el.textContent = String(val);
    });

    if (!document.documentElement.dataset.filterBlurBound) {
      document.documentElement.dataset.filterBlurBound = 'true';
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-pill, .filter-chip, .projects-filter, .btn, .copy-btn');
        if (btn && e.detail > 0) btn.blur();
      }, true);
    }

    // Precision anchor jump: measures live header height & section padding, smooth rAF ease-out-quint, instant user cancel
    if (!document.documentElement.dataset.hashScrollBound) {
      document.documentElement.dataset.hashScrollBound = 'true';
      let activeScrollRaf = null;
      let hashReleaseTimer = null;

      const cancelSmoothJump = () => {
        if (activeScrollRaf) {
          cancelAnimationFrame(activeScrollRaf);
          activeScrollRaf = null;
        }
        document.documentElement.classList.remove('is-hash-jumping');
      };

      window.addEventListener('wheel', cancelSmoothJump, { passive: true });
      window.addEventListener('touchstart', cancelSmoothJump, { passive: true });

      const getAnchorDestY = (target, hash) => {
        if (hash === '#home' || hash === '#page-content') return 0;
        const headerEl = document.getElementById('wwz-header');
        const isMobile = window.innerWidth <= 768;
        // On mobile measure exact live bar height (includes Dynamic Island / notch safe-area-inset-top).
        // On desktop target scrolled bar height (64px).
        const headerBottom = isMobile
          ? (headerEl ? headerEl.getBoundingClientRect().height : 44)
          : 64;
        const visualTarget = target.querySelector('.section-head, .kicker, h2, h1') || target;
        const rect = visualTarget.getBoundingClientRect();
        const breathingGap = isMobile ? 22 : 28;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        return Math.min(maxScroll, Math.max(0, window.scrollY + rect.top - headerBottom - breathingGap));
      };

      const runSmoothScroll = (target, hash) => {
        cancelSmoothJump();
        const root = document.documentElement;
        root.classList.add('is-hash-jumping');

        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const startY = window.scrollY;
        const destY = getAnchorDestY(target, hash);
        const dist = Math.abs(destY - startY);

        const finish = () => {
          activeScrollRaf = null;
          const finalDest = getAnchorDestY(target, hash);
          if (Math.abs(window.scrollY - finalDest) > 4) {
            window.scrollTo({ top: finalDest, behavior: 'auto' });
          }
          clearTimeout(hashReleaseTimer);
          hashReleaseTimer = setTimeout(() => root.classList.remove('is-hash-jumping'), 120);
          if (hash !== '#home' && hash !== '#page-content') {
            target.classList.remove('is-anchor-arrived');
            void target.offsetWidth;
            target.classList.add('is-anchor-arrived');
            setTimeout(() => target.classList.remove('is-anchor-arrived'), 520);
          }
        };

        try { history.replaceState(history.state, '', hash); } catch (_) {}

        if (prefersReduced || dist < 12) {
          window.scrollTo({ top: destY, behavior: 'auto' });
          finish();
          return;
        }

        const duration = Math.min(760, Math.max(460, dist * 0.22));
        const startTime = performance.now();
        // Smooth Apple-like ease-out-quint
        const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

        const step = (now) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / duration);
          const liveDest = getAnchorDestY(target, hash);
          const nextY = startY + (liveDest - startY) * easeOutQuint(t);
          window.scrollTo({ top: nextY, behavior: 'auto' });
          if (t < 1) {
            activeScrollRaf = requestAnimationFrame(step);
          } else {
            finish();
          }
        };

        activeScrollRaf = requestAnimationFrame(step);
      };

      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;
        const hash = link.getAttribute('href');
        if (!hash || hash === '#') return;
        const target = document.getElementById(hash.slice(1));
        if (!target) return;

        e.preventDefault();
        runSmoothScroll(target, hash);
      });
    }

    // 4. Shared Filters, Scroll Reveals, Notion Article Layout, About Slider, Specular & Hero Kinetic
    initVideoFilters();
    initBlogFilters();
    initScrollReveals();
    initNotionArticleLayout();
    initAboutSlider();
    initPipelineShowcase();
    initInteractiveSpecular();
    initHeroKinetic();
    initSectionRail();

    // 5. Works Gallery Initializer
    if (window.WWZWorksInit && typeof window.WWZWorksInit === 'function') {
      window.WWZWorksInit();
    }

    // 6. Article Code Block Copy & Back-to-Top Floating Button
    document.querySelectorAll('.copy-btn').forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = 'true';
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const codeBlock = btn.parentElement.querySelector('code') || btn.closest('pre')?.querySelector('code');
        if (!codeBlock) return;
        const text = codeBlock.innerText;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          const feedback = btn.parentElement.querySelector('.copy-feedback');
          if (feedback) feedback.classList.add('show');
          const orig = btn.innerHTML;
          btn.innerHTML = renderIconSVG('fa-check');
          setTimeout(() => {
            if (feedback) feedback.classList.remove('show');
            btn.innerHTML = orig;
          }, 2000);
        } catch (_) {}
      });
    });

    const fab = document.getElementById('back-to-top');
    if (fab && !fab.dataset.bound) {
      fab.dataset.bound = 'true';
      window.addEventListener('scroll', () => {
        fab.classList.toggle('visible', window.scrollY > 300);
      }, { passive: true });
      fab.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Re-run hydrate after dynamic scripts (like works.js / article-nav.js)
    hydrateIcons(document);
  };

  // Zero-Flicker Same-Origin PJAX Transition Engine
  let pjaxController = null;
  let pjaxBound = false;

  const loadScriptOnce = (src) =>
    new Promise((resolve) => {
      const existing = document.querySelector(`script[src="${src}"], script[data-pjax-src="${src}"]`);
      if (existing && existing.dataset.loaded === 'true') {
        resolve(true);
        return;
      }
      if (existing) existing.remove();
      const s = document.createElement('script');
      s.src = src;
      s.dataset.pjaxSrc = src;
      s.onload = () => {
        s.dataset.loaded = 'true';
        resolve(true);
      };
      s.onerror = () => {
        s.remove();
        resolve(false);
      };
      document.head.appendChild(s);
    });

  const pjaxCache = new Map();
  const isPjaxEligible = (link) => {
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || /^(?:mailto:|tel:|javascript:)/i.test(rawHref)) return null;
    let dest;
    try { dest = new URL(link.href, location.href); } catch (_) { return null; }
    if (dest.origin !== location.origin) return null;
    if (/\/projects(?:\/|$)/i.test(dest.pathname)) return null;
    if (dest.pathname === location.pathname && dest.search === location.search) return null;
    return dest;
  };

  const prefetchPjax = (href) => {
    if (!href || pjaxCache.has(href)) return;
    if (pjaxCache.size >= 12) {
      const oldestKey = pjaxCache.keys().next().value;
      if (oldestKey) pjaxCache.delete(oldestKey);
    }
    const p = fetch(href, { headers: { 'X-WWZ-PJAX': '1' } })
      .then(res => (res.ok ? res.text() : null))
      .catch(() => null);
    pjaxCache.set(href, p);
  };

  const navigatePjax = async (urlStr, pushState = true) => {
    const currentMain = document.getElementById('page-content') || document.querySelector('main');
    if (!currentMain) {
      location.href = urlStr;
      return;
    }

    const bar = ensureProgressBar();
    if (pjaxController) pjaxController.abort();
    pjaxController = new AbortController();

    bar.classList.add('is-loading');
    bar.style.width = '28%';
    if (typeof closeDrawerFn === 'function') closeDrawerFn();
    currentMain.classList.add('page-fade-out');

    try {
      const targetUrl = new URL(urlStr, location.href);
      const cached = pjaxCache.get(targetUrl.href);
      const htmlPromise = cached
        ? cached.then(txt => txt ?? fetch(targetUrl.href, { signal: pjaxController.signal, headers: { 'X-WWZ-PJAX': '1' } }).then(r => (r.ok ? r.text() : null)))
        : fetch(targetUrl.href, { signal: pjaxController.signal, headers: { 'X-WWZ-PJAX': '1' } }).then(r => (r.ok ? r.text() : null));

      const [html] = await Promise.all([
        htmlPromise,
        new Promise(r => setTimeout(r, 80))
      ]);
      if (!html) throw new Error('PJAX fetch failed');

      bar.style.width = '72%';
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextMain = doc.getElementById('page-content') || doc.querySelector('main');
      if (!nextMain || doc.querySelector('meta[http-equiv="refresh"]')) {
        location.href = targetUrl.href;
        return;
      }

      // Sync body attributes & class
      document.title = doc.title || document.title;
      document.body.className = doc.body.className || '';
      if (typeof doc.body.dataset.contentRoot === 'string') {
        document.body.dataset.contentRoot = doc.body.dataset.contentRoot;
      } else {
        delete document.body.dataset.contentRoot;
      }
      if (doc.body.dataset.activePage) {
        document.body.dataset.activePage = doc.body.dataset.activePage;
      } else {
        delete document.body.dataset.activePage;
      }

      // Sync page-level inline styles cleanly
      document.querySelectorAll('style[data-pjax-style]').forEach(s => s.remove());
      doc.querySelectorAll('head > style:not([data-theme-startup])').forEach(st => {
        const clone = document.createElement('style');
        clone.dataset.pjaxStyle = 'true';
        clone.textContent = st.textContent;
        document.head.appendChild(clone);
      });

      // Swap main container & any modal if present cleanly
      currentMain.replaceWith(document.importNode(nextMain, true));
      const newMain = document.getElementById('page-content') || document.querySelector('main');
      const existingModal = document.getElementById('videoModal');
      const nextModal = doc.getElementById('videoModal');
      if (nextModal && !existingModal) {
        document.body.appendChild(document.importNode(nextModal, true));
      }

      if (pushState) {
        history.pushState({ url: targetUrl.href }, '', targetUrl.href);
      }

      const nextRoot = getRoot();
      if (nextMain.querySelector('#portfolioGrid') || nextMain.querySelector('#works .works-grid')) {
        if (!window.WWZ_WORKS) {
          await loadScriptOnce(`${nextRoot}data/works-data.js`);
        }
      }
      if (nextMain.querySelector('#portfolioGrid') && !window.WWZWorksInit) {
        await loadScriptOnce(`${nextRoot}js/works.js`);
      }

      if (window.WWZTheme && typeof window.WWZTheme.refresh === 'function') {
        window.WWZTheme.refresh();
      }
      mountNav();
      initPageComponents();

      if (targetUrl.hash) {
        const anchor = document.querySelector(targetUrl.hash);
        if (anchor) anchor.scrollIntoView({ behavior: 'auto' });
        else window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      window.dispatchEvent(new Event('scroll'));

      newMain?.classList.remove('page-fade-out');
      newMain?.classList.add('page-fade-in');
      bar.style.width = '100%';
      setTimeout(() => {
        bar.classList.remove('is-loading');
        bar.style.width = '0%';
      }, 220);
    } catch (err) {
      if (err.name === 'AbortError') return;
      bar.classList.remove('is-loading');
      bar.style.width = '0%';
      location.href = urlStr;
    }
  };

  const initPjax = () => {
    if (pjaxBound) return;
    pjaxBound = true;

    const handlePrefetch = (e) => {
      const link = e.target.closest?.('a[href]');
      const dest = isPjaxEligible(link);
      if (dest) prefetchPjax(dest.href);
    };
    document.addEventListener('pointerenter', handlePrefetch, { capture: true, passive: true });
    document.addEventListener('touchstart', handlePrefetch, { capture: true, passive: true });

    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a[href]');
      const dest = isPjaxEligible(link);
      if (!dest) return;

      e.preventDefault();
      navigatePjax(dest.href, true);
    });

    window.addEventListener('popstate', () => {
      navigatePjax(location.href, false);
    });
  };

  const onReady = () => {
    mountNav();
    initPageComponents();
    updateThemeIcons(false);
    initPjax();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
