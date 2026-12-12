import type { Handle, RemixNode } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { absoluteUrl, site } from '../site.ts'
import { CelebrationBanner, SiteFooter, SiteHeader, type NavSection } from './layout.tsx'

export interface OpenGraph {
  title: string
  type: 'website' | 'article'
  image: { path: string; alt: string }
  /** ISO date (YYYY-MM-DD) for article:published_time. */
  publishedDate?: string
}

export interface DocumentProps {
  /** Site-relative canonical path, e.g. /posts/foo. */
  path?: string
  /** Full <title> text. */
  title: string
  description?: string
  og?: OpenGraph
  jsonLd?: object
  noindex?: boolean
  /** Show the reading progress bar. */
  progress?: boolean
  nav?: NavSection
  /** Extra tags at the end of <head>. */
  head?: RemixNode
  children?: RemixNode
}

// Applied before first paint so a saved theme never flashes, and a closed banner stays closed.
const themeScript = `try{const t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem("celebration-closed")===${JSON.stringify(site.celebration.id)})document.documentElement.dataset.celebrationClosed=""}catch{}`

// Prerenders a page when a reader hovers its link, so the click feels instant. Browsers without
// speculation rules ignore this. Only HTML pages qualify: the feed and sitemap stay out.
const speculationRules = JSON.stringify({
  prerender: [
    {
      where: { or: [{ href_matches: '/' }, { href_matches: '/posts/*' }] },
      eagerness: 'moderate',
    },
  ],
})

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { path, title, description, og, jsonLd, noindex, progress, nav, head, children } = handle.props
    let url = path == null ? undefined : absoluteUrl(path)

    return (
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          {noindex ? <meta name="robots" content="noindex" /> : null}
          {description ? <meta name="description" content={description} /> : null}
          {noindex ? null : <meta name="author" content={site.name} />}
          <meta name="color-scheme" content="light dark" />
          {noindex ? null : (
            <>
              <meta name="theme-color" content="#FBFAF7" media="(prefers-color-scheme: light)" />
              <meta name="theme-color" content="#14171B" media="(prefers-color-scheme: dark)" />
            </>
          )}
          {/* .ico and PNG for browsers and search engines that skip SVG icons (Safari, Google). */}
          <link rel="icon" href="/favicon.ico" sizes="48x48" />
          <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          {noindex ? null : <link rel="apple-touch-icon" href="/apple-touch-icon.png" />}
          {url ? <link rel="canonical" href={url} /> : null}
          {noindex ? null : (
            <link rel="alternate" type="application/atom+xml" title={site.name} href="/feed.xml" />
          )}
          {og && url ? <OpenGraphTags og={og} url={url} description={description} /> : null}
          {jsonLd ? <JsonLd value={jsonLd} /> : null}
          <script innerHTML={unsafeHTML(themeScript)} />
          {noindex ? null : (
            <script type="speculationrules" innerHTML={unsafeHTML(speculationRules)} />
          )}
          {path?.startsWith('/posts/') ? (
            <script innerHTML={unsafeHTML(cleanUrlScript(path))} />
          ) : null}
          <link rel="stylesheet" href="/assets/site.css" />
          <script src="/assets/site.js" defer />
          <script data-goatcounter={site.analytics.endpoint} async src={site.analytics.script} />
          {head}
        </head>
        <body>
          <a class="skip" href="#content">
            Skip to content
          </a>
          {progress ? (
            <div class="progress" aria-hidden="true">
              <span />
            </div>
          ) : null}
          <CelebrationBanner />
          <SiteHeader current={nav} />
          {children}
          <SiteFooter />
        </body>
      </html>
    )
  }
}

function OpenGraphTags(handle: Handle<{ og: OpenGraph; url: string; description?: string }>) {
  return () => {
    let { og, url, description } = handle.props
    let image = absoluteUrl(og.image.path)
    return (
      <>
        <meta property="og:site_name" content={site.name} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:title" content={og.title} />
        {description ? <meta property="og:description" content={description} /> : null}
        <meta property="og:type" content={og.type} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={og.image.alt} />
        {og.publishedDate ? (
          <>
            <meta property="article:published_time" content={isoTimestamp(og.publishedDate)} />
            <meta property="article:author" content={absoluteUrl('/')} />
          </>
        ) : null}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:creator" content={`@${site.twitterHandle}`} />
        <meta name="twitter:title" content={og.title} />
        {description ? <meta name="twitter:description" content={description} /> : null}
        <meta name="twitter:image" content={image} />
      </>
    )
  }
}

function JsonLd(handle: Handle<{ value: object }>) {
  return () => {
    // Escape "<" so post text can never close the script element early.
    let json = JSON.stringify(handle.props.value, null, 2).replace(/</g, '\\u003c')
    return <script type="application/ld+json" innerHTML={unsafeHTML(json)} />
  }
}

/**
 * GitHub Pages can't redirect, and it serves a post at both /posts/<slug> and the old
 * /posts/<slug>.html. This swaps the old URL in the address bar for the canonical one,
 * without a reload, so copied and shared links are clean.
 */
function cleanUrlScript(path: string): string {
  let target = JSON.stringify(path)
  return `if(location.pathname===${target}+".html")history.replaceState(history.state,"",${target}+location.search+location.hash)`
}

export function isoTimestamp(date: string): string {
  return `${date}T00:00:00Z`
}
