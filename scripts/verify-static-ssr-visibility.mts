/**
 * Standalone SSR visibility check for PolicyShell (4 policy routes), /about-us
 * and /blogs (BakeBlogList). No Mongo, Clerk or JWT needed.
 *
 * Run: pnpm exec tsx scripts/verify-static-ssr-visibility.mts
 *
 * Kept as a new filename so it does not conflict with
 * scripts/verify-ssr-visibility.mts (PR #144) or
 * scripts/verify-gf-ssr-visibility.mts (GF visibility patch).
 */
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import React from 'react'
import { renderToString } from 'react-dom/server'
import AboutUsModule from '../src/app/(shop)/(other-pages)/about-us/page'
import BakeBlogListModule from '../src/app/(shop)/blogs/BakeBlogList'
import PolicyShellModule from '../src/components/policy/PolicyShell'

const interop = <T,>(m: any): T => (m && m.default ? m.default : m) as T

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

function hiddenInline(html: string): string[] {
  const out: string[] = []
  for (const m of html.matchAll(/style="([^"]*)"/g)) {
    if (/(^|;)\s*opacity:\s*0(\.0+)?\s*(;|$)/.test(m[1])) out.push(m[1])
    if (/(^|;)\s*visibility:\s*hidden\s*(;|$)/.test(m[1])) out.push(m[1])
  }
  return out
}

function h1Hidden(html: string): string | null {
  const m = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)
  if (!m || m.index === undefined) return 'no H1 in SSR'
  const start = m.index
  // Walk opening tags before the H1 (and the H1 itself) for a hidden inline style.
  const pre = html.slice(0, start + m[0].length)
  const opens = [...pre.matchAll(/<([a-zA-Z0-9]+)([^>]*?)(\/)?>/g)]
  const stack: string[] = []
  for (const t of opens) {
    const tag = t[1].toLowerCase()
    const self = Boolean(t[3]) || /^(img|br|hr|input|meta|link|source)$/.test(tag)
    if (tag.startsWith('/') ) continue
    const style = (t[2].match(/style="([^"]*)"/) || [])[1] || ''
    if (!self) stack.push(style)
  }
  // Also the H1 opening tag
  const h1open = m[0].match(/^<h1\b([^>]*)>/i)
  const styles = [...stack, (h1open && (h1open[1].match(/style="([^"]*)"/) || [])[1]) || '']
  for (const st of styles) {
    if (/(^|;)\s*opacity:\s*0(\.0+)?\s*(;|$)/.test(st)) return `H1 ancestor or self has ${st}`
    if (/(^|;)\s*visibility:\s*hidden\s*(;|$)/.test(st)) return `H1 ancestor or self has ${st}`
  }
  return null
}

const stubRouter: any = {
  back() {},
  forward() {},
  refresh() {},
  push() {},
  replace() {},
  prefetch() {},
}
const wrap = (el: React.ReactElement) =>
  React.createElement(AppRouterContext.Provider, { value: stubRouter }, el)

const PolicyShell = interop<React.ComponentType<any>>(PolicyShellModule)
const policyHtml = renderToString(
  wrap(
    React.createElement(PolicyShell, {
      eyebrow: 'Policy',
      title: 'Refunds',
      titleAccent: 'fairly',
      intro: 'A short intro for the verify script.',
      lastUpdated: '1 Jan 2026',
      sections: [
        { id: 'one', label: 'One', body: React.createElement('p', null, 'Section one body.') },
      ],
    })
  )
)
const policyHidden = hiddenInline(policyHtml)
assert((policyHtml.match(/<h1[\s>]/g) || []).length === 1, 'policy: expected exactly one H1')
assert(policyHtml.includes('Refunds'), 'policy: H1 title missing in SSR')
assert(h1Hidden(policyHtml) === null, `policy: ${h1Hidden(policyHtml)}`)
assert(
  policyHidden.length === 0,
  `policy: ${policyHidden.length} hidden inline style(s): ${policyHidden.join(' | ')}`
)
console.log(`PolicyShell SSR (4 policy routes share this shell): OK (${policyHtml.length} bytes, 0 hidden, 1 H1)`)

const About = interop<React.ComponentType>(AboutUsModule)
const aboutHtml = renderToString(wrap(React.createElement(About)))
const aboutHidden = hiddenInline(aboutHtml)
assert((aboutHtml.match(/<h1[\s>]/g) || []).length === 1, 'about-us: expected exactly one H1')
assert(h1Hidden(aboutHtml) === null, `about-us: ${h1Hidden(aboutHtml)}`)
assert(
  aboutHidden.length === 0,
  `about-us: ${aboutHidden.length} hidden inline style(s): ${aboutHidden.join(' | ')}`
)
console.log(`about-us SSR: OK (${aboutHtml.length} bytes, 0 hidden, 1 H1)`)

const Blog = interop<React.ComponentType<any>>(BakeBlogListModule)
const posts = [
  {
    _id: '1',
    title: 'What is the difference between a cupcake and a muffin',
    slug: 'difference-between-cupcake-and-muffin',
    excerpt: 'A short excerpt.',
    category: 'Guides',
    publishedAt: '2026-11-25',
    readingTime: 13,
    featuredImage: { url: '/images/gluten-free-cupcakes-1.webp', alt: 'fake' },
  },
  {
    _id: '2',
    title: 'How long can cupcakes last',
    slug: 'how-long-can-cupcakes-last',
    excerpt: 'Another excerpt.',
    category: 'Guides',
    publishedAt: '2026-11-20',
    readingTime: 8,
  },
]
const blogHtml = renderToString(
  wrap(React.createElement(Blog, { initialPosts: posts, featuredPosts: [posts[0]], categories: [] }))
)
const blogHidden = hiddenInline(blogHtml)
assert((blogHtml.match(/<h1[\s>]/g) || []).length === 1, 'blogs: expected exactly one H1')
assert(h1Hidden(blogHtml) === null, `blogs: ${h1Hidden(blogHtml)}`)
assert(
  blogHidden.length === 0,
  `blogs: ${blogHidden.length} hidden inline style(s): ${blogHidden.join(' | ')}`
)
console.log(`BakeBlogList SSR (/blogs H1 + main text): OK (${blogHtml.length} bytes, 0 hidden, 1 H1)`)
