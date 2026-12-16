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
  try {
    const parsed = new URL(value)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return value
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
 * Returns an inline decorative SVG icon for supported link/contact types.
 * @param {string} type
 * @returns {string}
 */
function getIconSvg(type) {
  const icons = {
    location:
      '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    email:
      '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    linkedin:
      '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
    print:
      '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
    menu:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    close:
      '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    external:
      '<svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    website:
      '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  }
  return icons[type] ?? ''
}

function renderSectionHeading(sectionMeta) {
  return `
    <div class="mb-6 flex flex-col gap-1 border-b border-slate-200 pb-3 print:mb-4 print:pb-2">
      <p class="text-xs font-semibold uppercase tracking-widest text-sky-800 print:text-slate-700">
        ${escapeHtml(sectionMeta.eyebrow)}
      </p>
      <h2 id="${escapeHtml(sectionMeta.id)}-titre" class="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
        ${escapeHtml(sectionMeta.title)}
      </h2>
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
            class="inline-flex items-center rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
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
            class="block rounded-lg px-3 py-2.5 text-base font-medium text-slate-800 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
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
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-sky-500 print:hidden"
    >
      ${escapeHtml(ui.skipLink)}
    </a>

    <nav
      aria-label="${escapeHtml(ui.mainNavAria)}"
      class="fixed inset-x-0 top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur print:hidden"
    >
      <div class="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#${escapeHtml(header.id)}"
          class="inline-flex items-center gap-2.5 rounded-md py-1 text-sm font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-wider text-white">
            ${escapeHtml(ui.brandMonogram)}
          </span>
          <span class="truncate">${escapeHtml(header.name)}</span>
        </a>

        <ul class="hidden items-center gap-1 lg:flex">
          ${navLinksDesktop}
        </ul>

        <div class="flex items-center gap-2">
          <button
            type="button"
            id="print-cv-btn"
            aria-label="${escapeHtml(ui.printButtonAria)}"
            class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:px-3.5 sm:text-sm"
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
            class="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 lg:hidden"
          >
            <span id="mobile-menu-icon-open">${getIconSvg('menu')}</span>
            <span id="mobile-menu-icon-close" class="hidden">${getIconSvg('close')}</span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu-panel"
        aria-label="${escapeHtml(ui.mobileNavAria)}"
        class="hidden border-t border-slate-200 bg-white px-4 pb-4 pt-2 shadow-lg lg:hidden"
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
          class="h-24 w-24 rounded-2xl border border-slate-200 object-cover shadow-xs sm:h-28 sm:w-28 print:h-24 print:w-24"
        />
      </div>
    `
    : ''

  const linksHtml = (header.links || [])
    .map((link) => {
      const targetAttr = link.external ? 'target="_blank" rel="noopener noreferrer"' : ''
      const externalIcon = link.external ? getIconSvg('external') : ''
      const safeHref = sanitizeHref(link.href)
      return `
        <a
          href="${escapeHtml(safeHref)}"
          ${targetAttr}
          aria-label="${escapeHtml(link.ariaLabel || link.label)}"
          class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 print:border-slate-300 print:px-2.5 print:py-1 print:text-xs"
        >
          <span class="text-sky-800 print:text-slate-700">${getIconSvg(link.type)}</span>
          <span>${escapeHtml(link.label)}</span>
          ${externalIcon}
        </a>
      `
    })
    .join('')

  const highlightsHtml = (header.highlights || [])
    .map(
      (item) => `
        <div class="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 print:rounded-lg print:bg-white print:px-3 print:py-2">
          <dt class="text-xs font-semibold uppercase tracking-wider text-slate-600">${escapeHtml(item.label)}</dt>
          <dd class="mt-0.5 text-sm font-semibold text-slate-900">${escapeHtml(item.value)}</dd>
        </div>
      `,
    )
    .join('')

  return `
    <header
      id="${escapeHtml(header.id)}"
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:border-b print:border-slate-300 print:p-0 print:pb-5 print:shadow-none"
    >
      <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex flex-col gap-3">
            <p
              data-hero-animate
              class="inline-flex w-fit items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900 print:border-slate-300 print:bg-white print:text-slate-800"
            >
              ${escapeHtml(header.availabilityBadge)}
            </p>

            <h1
              data-hero-animate
              class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl print:text-3xl"
            >
              ${escapeHtml(header.name)}
            </h1>

            <p
              data-hero-animate
              class="text-base font-semibold leading-snug text-sky-900 sm:text-lg print:text-slate-800"
            >
              ${escapeHtml(header.title)}
            </p>

            <p
              data-hero-animate
              class="max-w-3xl text-sm leading-relaxed text-slate-700 sm:text-base"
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
        <li class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800 print:bg-white">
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
      <p class="text-sm leading-relaxed text-slate-700 sm:text-base">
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
    .map((exp) => {
      const highlightsHtml = (exp.highlights || [])
        .map(
          (line) => `
            <li class="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-800 print:bg-slate-700" aria-hidden="true"></span>
              <span>${escapeHtml(line)}</span>
            </li>
          `,
        )
        .join('')

      return `
        <article class="relative rounded-xl border border-slate-200 bg-slate-50/50 p-5 transition-colors hover:border-slate-300 print:rounded-lg print:border-slate-300 print:bg-white print:p-4">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 class="text-base font-bold text-slate-900 sm:text-lg">
                ${escapeHtml(exp.role)}
              </h3>
              <p class="text-sm font-semibold text-sky-900 print:text-slate-800">
                ${escapeHtml(exp.organization)}
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
              ${
                exp.type
                  ? `<span class="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">${escapeHtml(exp.type)}</span>`
                  : ''
              }
              <span class="rounded-full bg-slate-900 px-3 py-0.5 text-xs font-semibold text-white print:border print:border-slate-400 print:bg-white print:text-slate-900">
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
      <div class="space-y-4 print:space-y-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderEducation(sectionMeta, education) {
  const itemsHtml = education
    .map(
      (edu) => `
        <article class="rounded-xl border border-slate-200 bg-slate-50/50 p-5 print:rounded-lg print:border-slate-300 print:bg-white print:p-4">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 class="text-base font-bold text-slate-900">
                ${escapeHtml(edu.degree)}
              </h3>
              <p class="text-sm font-semibold text-sky-900 print:text-slate-800">
                ${escapeHtml(edu.institution)}
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
              ${
                edu.badge
                  ? `<span class="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-900 print:border-slate-300 print:bg-white print:text-slate-800">${escapeHtml(edu.badge)}</span>`
                  : ''
              }
              <span class="rounded-full bg-slate-900 px-3 py-0.5 text-xs font-semibold text-white print:border print:border-slate-400 print:bg-white print:text-slate-900">
                ${escapeHtml(edu.period)}
              </span>
            </div>
          </div>
          ${
            edu.details
              ? `<p class="mt-2.5 text-sm leading-relaxed text-slate-700">${escapeHtml(edu.details)}</p>`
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderSkills(sectionMeta, skills) {
  const itemsHtml = skills
    .map((skill) => {
      const percent = Math.max(0, Math.min(100, Number(skill.levelPercent) || 0))
      return `
        <article class="rounded-xl border border-slate-200 bg-slate-50/50 p-4 print:rounded-lg print:border-slate-300 print:bg-white print:p-3.5">
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="text-sm font-bold text-slate-900 sm:text-base">
              ${escapeHtml(skill.name)}
            </h3>
            <span class="shrink-0 text-xs font-semibold text-sky-900 print:text-slate-800">
              ${escapeHtml(skill.levelLabel)} · ${percent}%
            </span>
          </div>
          <div
            class="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 print-exact"
            role="progressbar"
            aria-label="${escapeHtml(skill.name)} : ${escapeHtml(skill.levelLabel)}"
            aria-valuenow="${percent}"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full bg-slate-900 print-exact"
              style="width: ${percent}%"
            ></div>
          </div>
          <p class="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderLanguages(sectionMeta, languages) {
  const itemsHtml = languages
    .map((lang) => {
      const percent = Math.max(0, Math.min(100, Number(lang.percent) || 0))
      return `
        <article class="rounded-xl border border-slate-200 bg-slate-50/50 p-4 print:rounded-lg print:border-slate-300 print:bg-white print:p-3.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-bold text-slate-900">${escapeHtml(lang.name)}</h3>
              <p class="text-sm text-slate-700">${escapeHtml(lang.level)}</p>
            </div>
            <span class="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white print:border print:border-slate-400 print:bg-white print:text-slate-900">
              ${escapeHtml(lang.cefr)}
            </span>
          </div>
          <div
            class="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 print-exact"
            role="progressbar"
            aria-label="${escapeHtml(lang.name)} : ${escapeHtml(lang.level)} (${escapeHtml(lang.cefr)})"
            aria-valuenow="${percent}"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full bg-sky-800 print-exact"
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function renderProjects(sectionMeta, projects) {
  const itemsHtml = projects
    .map(
      (proj) => `
        <article class="rounded-xl border border-slate-200 bg-slate-50/50 p-5 print:rounded-lg print:border-slate-300 print:bg-white print:p-4">
          <div class="flex flex-col gap-1">
            <h3 class="text-base font-bold text-slate-900">${escapeHtml(proj.title)}</h3>
            <p class="text-sm font-semibold text-sky-900 print:text-slate-800">
              ${escapeHtml(proj.partner)}
            </p>
          </div>
          <p class="mt-2.5 text-sm leading-relaxed text-slate-700">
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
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
      const externalIcon = item.external ? getIconSvg('external') : ''
      const safeHref = item.href ? sanitizeHref(item.href) : null
      const content = safeHref
        ? `
          <a
            href="${escapeHtml(safeHref)}"
            ${targetAttr}
            aria-label="${escapeHtml(item.ariaLabel || item.value)}"
            class="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-900 underline decoration-sky-300 underline-offset-4 hover:text-slate-900 hover:decoration-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 print:text-slate-900 print:no-underline"
          >
            <span>${escapeHtml(item.value)}</span>
            ${externalIcon}
          </a>
        `
        : `<p class="mt-1 text-sm font-semibold text-slate-900">${escapeHtml(item.value)}</p>`

      return `
        <div class="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 print:rounded-lg print:border-slate-300 print:bg-white print:p-3">
          <span class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white print:border print:border-slate-400 print:bg-white print:text-slate-900">
            ${getIconSvg(item.type)}
          </span>
          <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-600">${escapeHtml(item.label)}</p>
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
      class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      ${renderSectionHeading(sectionMeta)}
      <p class="mb-5 text-sm leading-relaxed text-slate-700 sm:text-base print:mb-3">
        ${escapeHtml(contact.intro)}
      </p>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-3">
        ${itemsHtml}
      </div>
    </section>
  `
}

function setupInteractions(ui) {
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
      link.classList.toggle('bg-slate-900', isActive)
      link.classList.toggle('text-white', isActive)
      link.classList.toggle('hover:bg-slate-800', isActive)
      link.classList.toggle('hover:text-white', isActive)
      link.classList.toggle('text-slate-700', !isActive)
      link.classList.toggle('hover:bg-slate-100', !isActive)
      link.classList.toggle('hover:text-slate-900', !isActive)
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
    duration: 500,
    easing: 'ease-out-cubic',
    offset: 40,
    disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  })

  if (!prefersReducedMotion) {
    const heroItems = document.querySelectorAll('[data-hero-animate]')
    if (heroItems.length > 0) {
      gsap.from(heroItems, {
        opacity: 0,
        y: 12,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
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

    <footer class="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-600 print:hidden">
      <div class="mx-auto flex max-w-5xl flex-col items-center justify-center gap-2 px-4 sm:flex-row sm:gap-4 sm:px-6 lg:px-8">
        <p>${escapeHtml(footer?.text || '')}</p>
        ${
          footer?.legalLabel && footer?.legalHref
            ? `<a href="${escapeHtml(sanitizeHref(footer.legalHref))}" class="font-medium text-sky-900 underline decoration-sky-300 underline-offset-4 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700">${escapeHtml(footer.legalLabel)}</a>`
            : ''
        }
      </div>
    </footer>
  `

  setupInteractions(ui)
  initAnimations()
}

bootstrap()
