import './style.css'
import AOS from 'aos'
import gsap from 'gsap'

/**
 * Escapes HTML special characters to prevent markup injection when rendering JSON data.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Validates href values to allow only safe navigation schemes and relative anchors/paths.
 * @param {string} rawHref
 * @returns {string}
 */
function sanitizeHref(rawHref) {
  const value = String(rawHref ?? '').trim()
  if (!value) return '#'
  if (value.startsWith('#') || value.startsWith('./') || value.startsWith('/')) {
    return value
  }
  const normalized = /^www\./i.test(value) ? `https://${value}` : value
  try {
    const parsed = new URL(normalized)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return normalized
    }
  } catch {
    return '#'
  }
  return '#'
}

/**
 * Validates base64 image data URLs for profile photos.
 * @param {string} rawUrl
 * @returns {string}
 */
function sanitizePhotoDataUrl(rawUrl) {
  const value = String(rawUrl ?? '').trim()
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) {
    return value
  }
  return ''
}

/**
 * Returns fine Lucide-style stroke SVG icons (1.75px stroke).
 * @param {string} type
 * @param {string} [extraClass]
 * @returns {string}
 */
function getIconSvg(type, extraClass = 'h-4 w-4 shrink-0') {
  const baseAttrs = `class="${extraClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"`
  const icons = {
    location: `<svg ${baseAttrs}><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`,
    email: `<svg ${baseAttrs}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    linkedin: `<svg ${baseAttrs}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`,
    website: `<svg ${baseAttrs}><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    print: `<svg ${baseAttrs}><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>`,
    menu: `<svg ${baseAttrs}><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
    close: `<svg ${baseAttrs}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    external: `<svg ${baseAttrs}><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>`,
    sun: `<svg ${baseAttrs}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    moon: `<svg ${baseAttrs}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    user: `<svg ${baseAttrs}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    briefcase: `<svg ${baseAttrs}><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>`,
    graduationCap: `<svg ${baseAttrs}><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>`,
    award: `<svg ${baseAttrs}><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></svg>`,
    languages: `<svg ${baseAttrs}><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
    compass: `<svg ${baseAttrs}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    contact: `<svg ${baseAttrs}><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="M19 16v6"/><path d="M16 19h6"/></svg>`,
  }
  return icons[type] ?? ''
}

function renderSectionHeading(sectionMeta, iconKey) {
  return `
    <div class="mb-6 flex items-center gap-3.5 border-b border-[#e7e5e4] pb-4 dark:border-[#262a36] print:mb-4 print:border-[#d6d3d1] print:pb-2.5">
      <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#dbeafe] bg-[#eff6ff] text-[#1e3a5f] dark:border-[#1e3a5f] dark:bg-[#172554]/50 dark:text-[#93c5fd] print:border-[#d6d3d1] print:bg-white print:text-[#1e3a5f]">
        ${getIconSvg(iconKey, 'h-5 w-5 shrink-0')}
      </span>
      <div class="flex flex-col gap-0.5">
        <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1e3a5f] dark:text-[#93c5fd] print:text-[#44403c]">
          ${escapeHtml(sectionMeta.eyebrow)}
        </p>
        <h2 id="${escapeHtml(sectionMeta.id)}-titre" class="text-xl font-bold tracking-tight text-[#1c1917] dark:text-[#f5f5f4] sm:text-2xl print:text-[#1c1917]">
          ${escapeHtml(sectionMeta.title)}
        </h2>
      </div>
    </div>
  `
}

function renderNavbar(ui, header) {
  const navLinksDesktop = ui.sectionNav
    .map(
      (item) => `
        <li>
          <a
            href="#${escapeHtml(item.id)}"
            data-nav-link="${escapeHtml(item.id)}"
            class="inline-flex items-center rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#44403c] transition-colors hover:bg-[#f5f5f4] hover:text-[#1c1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:text-[#d6d3d1] dark:hover:bg-[#1f2430] dark:hover:text-white dark:focus-visible:outline-[#93c5fd]"
          >
            ${escapeHtml(item.label)}
          </a>
        </li>
      `,
    )
    .join('')

  const navLinksMobile = ui.sectionNav
    .map(
      (item) => `
        <li>
          <a
            href="#${escapeHtml(item.id)}"
            data-mobile-nav-link="${escapeHtml(item.id)}"
            class="block rounded-lg px-3 py-2.5 text-base font-medium text-[#292524] transition-colors hover:bg-[#f5f5f4] hover:text-[#1c1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:text-[#e7e5e4] dark:hover:bg-[#1f2430] dark:hover:text-white"
          >
            ${escapeHtml(item.label)}
          </a>
        </li>
      `,
    )
    .join('')

  return `
    <a
      href="#contenu-principal"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[#1e3a5f] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#93c5fd] print:hidden"
    >
      ${escapeHtml(ui.skipLink)}
    </a>

    <nav
      aria-label="${escapeHtml(ui.mainNavAria)}"
      class="fixed inset-x-0 top-0 z-50 border-b border-[#e7e5e4]/90 bg-[#fafaf9]/92 backdrop-blur-md dark:border-[#262a36]/90 dark:bg-[#0f1115]/92 print:hidden"
    >
      <div class="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#${escapeHtml(header.id)}"
          class="inline-flex items-center gap-2.5 rounded-lg py-1 text-sm font-bold tracking-tight text-[#1c1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:text-[#f5f5f4]"
        >
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f] text-xs font-bold tracking-wider text-white dark:bg-[#254b7a]">
            ${escapeHtml(ui.brandMonogram)}
          </span>
          <span class="truncate">${escapeHtml(header.name)}</span>
        </a>

        <ul class="hidden items-center gap-0.5 lg:flex">
          ${navLinksDesktop}
        </ul>

        <div class="flex items-center gap-2">
          <button
            type="button"
            id="theme-toggle-btn"
            aria-label="Basculer entre le mode clair et le mode sombre"
            aria-pressed="false"
            title="Mode sombre / clair"
            class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d6d3d1] bg-white text-[#44403c] transition-colors hover:border-[#a8a29e] hover:bg-[#f5f5f4] hover:text-[#1c1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:border-[#2e3444] dark:bg-[#181b22] dark:text-[#d6d3d1] dark:hover:border-[#475569] dark:hover:bg-[#1f2430] dark:hover:text-white dark:focus-visible:outline-[#93c5fd]"
          >
            <span id="theme-icon-moon">${getIconSvg('moon', 'h-4 w-4')}</span>
            <span id="theme-icon-sun" class="hidden">${getIconSvg('sun', 'h-4 w-4')}</span>
          </button>

          <button
            type="button"
            id="print-cv-btn"
            aria-label="${escapeHtml(ui.printButtonAria)}"
            class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1e3a5f] px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:bg-[#254b7a] dark:hover:bg-[#1e3a5f] dark:focus-visible:outline-[#93c5fd] sm:px-3.5 sm:text-sm"
          >
            ${getIconSvg('print')}
            <span>${escapeHtml(ui.printButton)}</span>
          </button>

          <button
            type="button"
            id="mobile-menu-toggle"
            aria-expanded="false"
            aria-controls="mobile-menu-panel"
            aria-label="${escapeHtml(ui.menuOpenLabel)}"
            class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#d6d3d1] bg-white p-2 text-[#292524] transition-colors hover:bg-[#f5f5f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:border-[#2e3444] dark:bg-[#181b22] dark:text-[#e7e5e4] dark:hover:bg-[#1f2430] lg:hidden"
          >
            <span id="mobile-menu-icon-open">${getIconSvg('menu', 'h-5 w-5')}</span>
            <span id="mobile-menu-icon-close" class="hidden">${getIconSvg('close', 'h-5 w-5')}</span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu-panel"
        aria-label="${escapeHtml(ui.mobileNavAria)}"
        class="hidden border-t border-[#e7e5e4] bg-white px-4 pb-4 pt-2 shadow-lg dark:border-[#262a36] dark:bg-[#181b22] lg:hidden"
      >
        <ul class="grid grid-cols-2 gap-1 sm:grid-cols-4">
          ${navLinksMobile}
        </ul>
      </div>
    </nav>
  `
}

function renderHeader(header) {
  const safePhoto = sanitizePhotoDataUrl(header.photo)
  const photoHtml = safePhoto
    ? `
      <div data-hero-animate class="shrink-0">
        <img
          src="${escapeHtml(safePhoto)}"
          alt="${escapeHtml(header.photoAlt || header.name)}"
          class="h-24 w-24 rounded-2xl border border-[#e7e5e4] object-cover shadow-xs ring-2 ring-[#eff6ff] dark:border-[#2e3444] dark:ring-[#1e3a5f]/50 sm:h-28 sm:w-28 print:h-24 print:w-24 print:ring-0"
        />
      </div>
    `
    : ''

  const linksHtml = (header.links || [])
    .map((link) => {
      const targetAttr = link.external ? 'target="_blank" rel="noopener noreferrer"' : ''
      const externalIcon = link.external ? getIconSvg('external', 'h-3.5 w-3.5 shrink-0 opacity-75') : ''
      const safeHref = sanitizeHref(link.href)
      return `
        <a
          href="${escapeHtml(safeHref)}"
          ${targetAttr}
          aria-label="${escapeHtml(link.ariaLabel || link.label)}"
          class="inline-flex items-center gap-2 rounded-lg border border-[#d6d3d1] bg-[#fafaf9] px-3.5 py-2 text-sm font-medium text-[#1c1917] transition-colors hover:border-[#1e3a5f]/40 hover:bg-[#eff6ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:border-[#2e3444] dark:bg-[#11141a] dark:text-[#f5f5f4] dark:hover:border-[#60a5fa]/40 dark:hover:bg-[#172554]/40 dark:focus-visible:outline-[#93c5fd] print:border-[#d6d3d1] print:bg-white print:px-2.5 print:py-1 print:text-xs"
        >
          <span class="text-[#1e3a5f] dark:text-[#93c5fd] print:text-[#1e3a5f]">${getIconSvg(link.type)}</span>
          <span>${escapeHtml(link.label)}</span>
          ${externalIcon}
        </a>
      `
    })
    .join('')

  const highlightsHtml = (header.highlights || [])
    .map(
      (item) => `
        <div class="rounded-xl border border-[#e7e5e4] bg-[#fafaf9] px-4 py-3 dark:border-[#262a36] dark:bg-[#11141a] print:rounded-lg print:border-[#d6d3d1] print:bg-white print:px-3 print:py-2">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-[#57534e] dark:text-[#a8a29e] print:text-[#57534e]">${escapeHtml(item.label)}</dt>
          <dd class="mt-0.5 text-sm font-semibold text-[#1c1917] dark:text-[#f5f5f4] print:text-[#1c1917]">${escapeHtml(item.value)}</dd>
        </div>
      `,
    )
    .join('')

  return `
    <header
      id="${escapeHtml(header.id)}"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:border-b print:border-[#d6d3d1] print:bg-white print:p-0 print:pb-5 print:shadow-none"
    >
      <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex flex-col gap-3">
            <p
              data-hero-animate
              class="inline-flex w-fit items-center gap-2 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#1e3a5f] dark:border-[#1e3a5f] dark:bg-[#172554]/60 dark:text-[#bfdbfe] print:border-[#d6d3d1] print:bg-white print:text-[#1e3a5f]"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-[#1e3a5f] dark:bg-[#60a5fa]" aria-hidden="true"></span>
              <span>${escapeHtml(header.availabilityBadge)}</span>
            </p>

            <h1
              data-hero-animate
              class="text-3xl font-extrabold tracking-tight text-[#1c1917] dark:text-[#f5f5f4] sm:text-4xl print:text-3xl print:text-[#1c1917]"
            >
              ${escapeHtml(header.name)}
            </h1>

            <p
              data-hero-animate
              class="text-base font-semibold leading-snug text-[#1e3a5f] dark:text-[#93c5fd] sm:text-lg print:text-[#1e3a5f]"
            >
              ${escapeHtml(header.title)}
            </p>

            <p
              data-hero-animate
              class="max-w-3xl text-sm leading-relaxed text-[#44403c] dark:text-[#d6d3d1] sm:text-base print:text-[#292524]"
            >
              ${escapeHtml(header.tagline)}
            </p>
          </div>
          ${photoHtml}
        </div>

        <div data-hero-animate class="flex flex-wrap items-center gap-2.5">
          ${linksHtml}
        </div>

        <dl data-hero-animate class="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3 print:grid-cols-3 print:gap-2">
          ${highlightsHtml}
        </dl>
      </div>
    </header>
  `
}

function renderProfile(sectionMeta, profile) {
  const keywordsHtml = (profile.keywords || [])
    .map(
      (kw) => `
        <li class="rounded-lg border border-[#e7e5e4] bg-[#fafaf9] px-3 py-1 text-xs font-medium text-[#292524] dark:border-[#262a36] dark:bg-[#11141a] dark:text-[#e7e5e4] print:border-[#d6d3d1] print:bg-white print:text-[#1c1917]">
          ${escapeHtml(kw)}
        </li>
      `,
    )
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'user')}
      <p class="text-sm leading-relaxed text-[#44403c] dark:text-[#d6d3d1] sm:text-base print:text-[#292524]">
        ${escapeHtml(profile.summary)}
      </p>
      ${
        keywordsHtml
          ? `<ul class="mt-4 flex flex-wrap gap-2 print:mt-3">${keywordsHtml}</ul>`
          : ''
      }
    </section>
  `
}

function renderExperiences(sectionMeta, experiences) {
  const itemsHtml = experiences
    .map((exp, idx) => {
      const highlightsHtml = (exp.highlights || [])
        .map(
          (line) => `
            <li class="flex items-start gap-2.5 text-sm leading-relaxed text-[#44403c] dark:text-[#d6d3d1] print:text-[#292524]">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1e3a5f] dark:bg-[#60a5fa] print:bg-[#1e3a5f]" aria-hidden="true"></span>
              <span>${escapeHtml(line)}</span>
            </li>
          `,
        )
        .join('')

      return `
        <article
          data-aos="fade-up"
          data-aos-delay="${Math.min(idx * 60, 240)}"
          class="relative rounded-xl border border-[#e7e5e4] bg-[#fafaf9]/80 p-5 transition-colors hover:border-[#d6d3d1] dark:border-[#262a36] dark:bg-[#11141a]/80 dark:hover:border-[#3b4254] print:rounded-lg print:border-[#d6d3d1] print:bg-white print:p-4"
        >
          <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 class="text-base font-bold text-[#1c1917] dark:text-[#f5f5f4] sm:text-lg print:text-[#1c1917]">
                ${escapeHtml(exp.role)}
              </h3>
              <p class="text-sm font-semibold text-[#1e3a5f] dark:text-[#93c5fd] print:text-[#1e3a5f]">
                ${escapeHtml(exp.organization)}
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
              ${
                exp.type
                  ? `<span class="rounded-full border border-[#d6d3d1] bg-white px-2.5 py-0.5 text-xs font-medium text-[#44403c] dark:border-[#2e3444] dark:bg-[#181b22] dark:text-[#d6d3d1] print:bg-white print:text-[#292524]">${escapeHtml(exp.type)}</span>`
                  : ''
              }
              <span class="rounded-full bg-[#1e3a5f] px-3 py-0.5 text-xs font-semibold text-white dark:bg-[#254b7a] print:border print:border-[#1e3a5f] print:bg-white print:text-[#1e3a5f]">
                ${escapeHtml(exp.period)}
              </span>
            </div>
          </div>
          <ul class="mt-3 space-y-1.5">
            ${highlightsHtml}
          </ul>
        </article>
      `
    })
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'briefcase')}
      <div class="space-y-4 print:space-y-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderEducation(sectionMeta, education) {
  const itemsHtml = education
    .map(
      (edu, idx) => `
        <article
          data-aos="fade-up"
          data-aos-delay="${Math.min(idx * 60, 180)}"
          class="rounded-xl border border-[#e7e5e4] bg-[#fafaf9]/80 p-5 dark:border-[#262a36] dark:bg-[#11141a]/80 print:rounded-lg print:border-[#d6d3d1] print:bg-white print:p-4"
        >
          <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 class="text-base font-bold text-[#1c1917] dark:text-[#f5f5f4] print:text-[#1c1917]">
                ${escapeHtml(edu.degree)}
              </h3>
              <p class="text-sm font-semibold text-[#1e3a5f] dark:text-[#93c5fd] print:text-[#1e3a5f]">
                ${escapeHtml(edu.institution)}
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
              ${
                edu.badge
                  ? `<span class="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-xs font-semibold text-[#1e3a5f] dark:border-[#1e3a5f] dark:bg-[#172554]/60 dark:text-[#bfdbfe] print:border-[#d6d3d1] print:bg-white print:text-[#1e3a5f]">${escapeHtml(edu.badge)}</span>`
                  : ''
              }
              <span class="rounded-full bg-[#1e3a5f] px-3 py-0.5 text-xs font-semibold text-white dark:bg-[#254b7a] print:border print:border-[#1e3a5f] print:bg-white print:text-[#1e3a5f]">
                ${escapeHtml(edu.period)}
              </span>
            </div>
          </div>
          ${
            edu.details
              ? `<p class="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#44403c] dark:text-[#d6d3d1] print:text-[#292524]">${escapeHtml(edu.details)}</p>`
              : ''
          }
        </article>
      `,
    )
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'graduationCap')}
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderSkills(sectionMeta, skills) {
  const itemsHtml = skills
    .map((skill, idx) => {
      const percent = Math.max(0, Math.min(100, Number(skill.levelPercent) || 0))
      return `
        <article
          data-aos="fade-up"
          data-aos-delay="${Math.min(idx * 50, 200)}"
          class="rounded-xl border border-[#e7e5e4] bg-[#fafaf9]/80 p-4 dark:border-[#262a36] dark:bg-[#11141a]/80 print:rounded-lg print:border-[#d6d3d1] print:bg-white print:p-3.5"
        >
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="text-sm font-bold text-[#1c1917] dark:text-[#f5f5f4] sm:text-base print:text-[#1c1917]">
              ${escapeHtml(skill.name)}
            </h3>
            <span class="shrink-0 text-xs font-semibold text-[#1e3a5f] dark:text-[#93c5fd] print:text-[#1e3a5f]">
              ${escapeHtml(skill.levelLabel)} · ${percent}%
            </span>
          </div>
          <div
            class="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e7e5e4] dark:bg-[#262a36] print-exact print:bg-[#e7e5e4]"
            role="progressbar"
            aria-label="${escapeHtml(skill.name)} : ${escapeHtml(skill.levelLabel)}"
            aria-valuenow="${percent}"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full bg-[#1e3a5f] dark:bg-[#60a5fa] print-exact print:bg-[#1e3a5f]"
              style="width: ${percent}%"
            ></div>
          </div>
          <p class="mt-2 text-xs leading-relaxed text-[#44403c] dark:text-[#d6d3d1] sm:text-sm print:text-[#292524]">
            ${escapeHtml(skill.details)}
          </p>
        </article>
      `
    })
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'award')}
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderLanguages(sectionMeta, languages) {
  const itemsHtml = languages
    .map((lang, idx) => {
      const percent = Math.max(0, Math.min(100, Number(lang.percent) || 0))
      return `
        <article
          data-aos="fade-up"
          data-aos-delay="${Math.min(idx * 60, 180)}"
          class="rounded-xl border border-[#e7e5e4] bg-[#fafaf9]/80 p-4 dark:border-[#262a36] dark:bg-[#11141a]/80 print:rounded-lg print:border-[#d6d3d1] print:bg-white print:p-3.5"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-bold text-[#1c1917] dark:text-[#f5f5f4] print:text-[#1c1917]">${escapeHtml(lang.name)}</h3>
              <p class="text-sm text-[#44403c] dark:text-[#d6d3d1] print:text-[#292524]">${escapeHtml(lang.level)}</p>
            </div>
            <span class="rounded-lg bg-[#1e3a5f] px-2.5 py-1 text-xs font-bold text-white dark:bg-[#254b7a] print:border print:border-[#1e3a5f] print:bg-white print:text-[#1e3a5f]">
              ${escapeHtml(lang.cefr)}
            </span>
          </div>
          <div
            class="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e7e5e4] dark:bg-[#262a36] print-exact print:bg-[#e7e5e4]"
            role="progressbar"
            aria-label="${escapeHtml(lang.name)} : ${escapeHtml(lang.level)} (${escapeHtml(lang.cefr)})"
            aria-valuenow="${percent}"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full bg-[#1e3a5f] dark:bg-[#60a5fa] print-exact print:bg-[#1e3a5f]"
              style="width: ${percent}%"
            ></div>
          </div>
        </article>
      `
    })
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'languages')}
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderProjects(sectionMeta, projects) {
  const itemsHtml = projects
    .map(
      (proj, idx) => `
        <article
          data-aos="fade-up"
          data-aos-delay="${Math.min(idx * 60, 180)}"
          class="rounded-xl border border-[#e7e5e4] bg-[#fafaf9]/80 p-5 dark:border-[#262a36] dark:bg-[#11141a]/80 print:rounded-lg print:border-[#d6d3d1] print:bg-white print:p-4"
        >
          <div class="flex flex-col gap-1">
            <h3 class="text-base font-bold text-[#1c1917] dark:text-[#f5f5f4] print:text-[#1c1917]">${escapeHtml(proj.title)}</h3>
            <p class="text-sm font-semibold text-[#1e3a5f] dark:text-[#93c5fd] print:text-[#1e3a5f]">
              ${escapeHtml(proj.partner)}
            </p>
          </div>
          <p class="mt-2.5 text-sm leading-relaxed text-[#44403c] dark:text-[#d6d3d1] print:text-[#292524]">
            ${escapeHtml(proj.description)}
          </p>
        </article>
      `,
    )
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'compass')}
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderContact(sectionMeta, contact) {
  const itemsHtml = contact.items
    .map((item) => {
      const targetAttr = item.external ? 'target="_blank" rel="noopener noreferrer"' : ''
      const externalIcon = item.external ? getIconSvg('external', 'h-3.5 w-3.5 shrink-0 opacity-75') : ''
      const safeHref = item.href ? sanitizeHref(item.href) : null
      const content = safeHref
        ? `
          <a
            href="${escapeHtml(safeHref)}"
            ${targetAttr}
            aria-label="${escapeHtml(item.ariaLabel || item.value)}"
            class="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e3a5f] underline decoration-[#93c5fd] underline-offset-4 hover:text-[#172554] hover:decoration-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:text-[#93c5fd] dark:decoration-[#1e3a5f] dark:hover:text-white print:text-[#1c1917] print:no-underline"
          >
            <span>${escapeHtml(item.value)}</span>
            ${externalIcon}
          </a>
        `
        : `<p class="mt-1 text-sm font-semibold text-[#1c1917] dark:text-[#f5f5f4] print:text-[#1c1917]">${escapeHtml(item.value)}</p>`

      return `
        <div class="flex items-start gap-3 rounded-xl border border-[#e7e5e4] bg-[#fafaf9]/80 p-4 dark:border-[#262a36] dark:bg-[#11141a]/80 print:rounded-lg print:border-[#d6d3d1] print:bg-white print:p-3">
          <span class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1e3a5f] text-white dark:bg-[#254b7a] print:border print:border-[#1e3a5f] print:bg-white print:text-[#1e3a5f]">
            ${getIconSvg(item.type)}
          </span>
          <div class="min-w-0">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-[#57534e] dark:text-[#a8a29e] print:text-[#57534e]">${escapeHtml(item.label)}</p>
            ${content}
          </div>
        </div>
      `
    })
    .join('')

  return `
    <section
      id="${escapeHtml(sectionMeta.id)}"
      aria-labelledby="${escapeHtml(sectionMeta.id)}-titre"
      data-aos="fade-up"
      class="scroll-mt-24 rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-xs dark:border-[#262a36] dark:bg-[#181b22] sm:p-8 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta, 'contact')}
      <p class="mb-5 text-sm leading-relaxed text-[#44403c] dark:text-[#d6d3d1] sm:text-base print:mb-3 print:text-[#292524]">
        ${escapeHtml(contact.intro)}
      </p>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function setupThemeToggle() {
  const btn = document.getElementById('theme-toggle-btn')
  const iconMoon = document.getElementById('theme-icon-moon')
  const iconSun = document.getElementById('theme-icon-sun')
  if (!btn || !iconMoon || !iconSun) return

  const syncUi = (isDark) => {
    btn.setAttribute('aria-pressed', String(isDark))
    btn.setAttribute('aria-label', isDark ? 'Activer le mode clair' : 'Activer le mode sombre')
    iconMoon.classList.toggle('hidden', isDark)
    iconSun.classList.toggle('hidden', !isDark)
  }

  syncUi(document.documentElement.classList.contains('dark'))

  btn.addEventListener('click', () => {
    const isDark = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem('mon-cv-theme', isDark ? 'dark' : 'light')
    } catch {
      // ignore storage failure
    }
    syncUi(isDark)
  })
}

function setupInteractions(ui) {
  setupThemeToggle()

  const printBtn = document.getElementById('print-cv-btn')
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print()
    })
  }

  const menuToggle = document.getElementById('mobile-menu-toggle')
  const menuPanel = document.getElementById('mobile-menu-panel')
  const iconOpen = document.getElementById('mobile-menu-icon-open')
  const iconClose = document.getElementById('mobile-menu-icon-close')

  const setMenuState = (open) => {
    if (!menuToggle || !menuPanel || !iconOpen || !iconClose) return
    menuToggle.setAttribute('aria-expanded', String(open))
    menuToggle.setAttribute('aria-label', open ? ui.menuCloseLabel : ui.menuOpenLabel)
    menuPanel.classList.toggle('hidden', !open)
    iconOpen.classList.toggle('hidden', open)
    iconClose.classList.toggle('hidden', !open)
  }

  if (menuToggle && menuPanel) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true'
      setMenuState(!isExpanded)
    })

    menuPanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false))
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false)
        menuToggle.focus()
      }
    })
  }

  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'))
  const sectionIds = ui.sectionNav.map((item) => item.id)
  const observedSections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean)

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('data-nav-link') === activeId
      link.classList.toggle('bg-[#1e3a5f]', isActive)
      link.classList.toggle('text-white', isActive)
      link.classList.toggle('hover:bg-[#172554]', isActive)
      link.classList.toggle('hover:text-white', isActive)
      link.classList.toggle('dark:bg-[#254b7a]', isActive)
      link.classList.toggle('dark:text-white', isActive)

      link.classList.toggle('text-[#44403c]', !isActive)
      link.classList.toggle('hover:bg-[#f5f5f4]', !isActive)
      link.classList.toggle('hover:text-[#1c1917]', !isActive)
      link.classList.toggle('dark:text-[#d6d3d1]', !isActive)
      link.classList.toggle('dark:hover:bg-[#1f2430]', !isActive)

      if (isActive) {
        link.setAttribute('aria-current', 'location')
      } else {
        link.removeAttribute('aria-current')
      }
    })
  }

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    setActiveNav(observedSections[0].id)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id)
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0,
      },
    )

    observedSections.forEach((section) => observer.observe(section))
  }
}

function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  AOS.init({
    once: true,
    duration: 550,
    easing: 'ease-out-cubic',
    offset: 36,
    disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  })

  if (!prefersReducedMotion) {
    const heroItems = document.querySelectorAll('[data-hero-animate]')
    if (heroItems.length > 0) {
      gsap.from(heroItems, {
        opacity: 0,
        y: 14,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }
  }
}

function bootstrap() {
  const dataEl = document.getElementById('cv-data')
  const appEl = document.getElementById('app')
  if (!dataEl || !appEl) return

  const data = JSON.parse(dataEl.textContent || '{}')
  const { ui, header, profile, experiences, education, skills, languages, projects, contact, footer } = data

  appEl.innerHTML = `
    ${renderNavbar(ui, header)}

    <main id="contenu-principal" class="mx-auto max-w-5xl space-y-6 px-4 pb-16 pt-24 sm:px-6 lg:px-8 print:max-w-none print:space-y-5 print:px-0 print:pb-0 print:pt-0">
      ${renderHeader(header)}
      ${renderProfile(ui.sections.profile, profile)}
      ${renderExperiences(ui.sections.experiences, experiences)}
      ${renderEducation(ui.sections.education, education)}
      ${renderSkills(ui.sections.skills, skills)}
      ${renderLanguages(ui.sections.languages, languages)}
      ${renderProjects(ui.sections.projects, projects)}
      ${renderContact(ui.sections.contact, contact)}
    </main>

    <footer class="border-t border-[#e7e5e4] bg-white py-6 text-center text-xs text-[#57534e] dark:border-[#262a36] dark:bg-[#181b22] dark:text-[#a8a29e] print:hidden">
      <div class="mx-auto flex max-w-5xl flex-col items-center justify-center gap-2 px-4 sm:flex-row sm:gap-4 sm:px-6 lg:px-8">
        <p>${escapeHtml(footer?.text || '')}</p>
        ${
          footer?.legalLabel && footer?.legalHref
            ? `<a href="${escapeHtml(sanitizeHref(footer.legalHref))}" class="font-medium text-[#1e3a5f] underline decoration-[#93c5fd] underline-offset-4 hover:text-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a5f] dark:text-[#93c5fd] dark:hover:text-white">${escapeHtml(footer.legalLabel)}</a>`
            : ''
        }
      </div>
    </footer>
  `

  setupInteractions(ui)
  initAnimations()
}

bootstrap()
