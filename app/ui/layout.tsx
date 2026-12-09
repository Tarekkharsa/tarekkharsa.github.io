import type { Handle } from 'remix/component'

import { postPath, seriesIndex } from '../content/posts.ts'
import { routes } from '../routes.ts'
import { site } from '../site.ts'
import { MoonIcon, SunIcon, SyrianFlag } from './icons.tsx'

export type NavSection = 'writing' | 'series'

export function SiteHeader(handle: Handle<{ current?: NavSection }>) {
  return () => {
    let { current } = handle.props
    let currentFor = (section: NavSection) => (current === section ? 'page' : undefined)

    return (
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" href={routes.home.href()}>
            tarek<span class="accent">.</span>kharsa
          </a>
          <nav class="nav" aria-label="Main">
            <a href={`${routes.home.href()}#open-source`}>code</a>
            <a href={postPath(seriesIndex)} aria-current={currentFor('series')}>
              lessons
            </a>
            <a href={`${routes.home.href()}#writing`} aria-current={currentFor('writing')}>
              writing
            </a>
            <button class="theme-toggle" type="button" aria-label="Toggle dark mode">
              <SunIcon />
              <MoonIcon />
            </button>
          </nav>
        </div>
      </header>
    )
  }
}

/** The banner for `site.celebration`. Reads fine without JavaScript; site.js wires the close button. */
export function CelebrationBanner() {
  return () => {
    let c = site.celebration
    if (!c.show) return null
    return (
      <aside class="celebration" aria-label={c.title} data-celebration={c.id}>
        <div class="celebration-inner">
          <SyrianFlag class="celebration-flag" />
          <p>
            <strong>{c.title}</strong>
            <span class="celebration-date">{c.date}</span>
            <span class="celebration-ar" lang="ar" dir="rtl">
              {c.arabic}
            </span>
          </p>
          <span class="celebration-stars" aria-hidden="true">
            <span>★</span>
            <span>★</span>
            <span>★</span>
          </span>
          <button class="celebration-close" type="button" aria-label="Close banner" hidden>
            ×
          </button>
        </div>
      </aside>
    )
  }
}

export function SiteFooter() {
  return () => (
    <footer class="site-footer">
      <span>{`© ${site.copyrightYear} ${site.name}`}</span>
      <nav aria-label="Footer">
        <a href={site.social.github}>github</a>
        <a href={site.social.twitter}>twitter</a>
        <a href={routes.feed.href()}>rss</a>
        <a href={site.sourceUrl}>source</a>
      </nav>
    </footer>
  )
}
