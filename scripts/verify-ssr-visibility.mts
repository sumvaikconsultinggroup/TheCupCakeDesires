/**
 * Local acceptance checks for opacity / intro SSR visibility.
 * Run: pnpm exec tsx scripts/verify-ssr-visibility.mts
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fadeInMotion, fadeUpMotion } from '../src/hooks/useAllowMotion'

const root = process.cwd()

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

// Helper contract
assert(fadeUpMotion(false).initial === false, 'fadeUpMotion(false) must use initial:false')
assert(!('whileInView' in fadeUpMotion(false)), 'fadeUpMotion(false) must not set whileInView')
assert(fadeUpMotion(true).initial?.opacity === 0, 'fadeUpMotion(true) animates from opacity 0')
assert(fadeInMotion(false).initial === false, 'fadeInMotion(false) must use initial:false')

const listed = [
  'src/components/HomePage/_shared.tsx',
  'src/components/HomePage/HeroSection.tsx',
  'src/components/HomePage/HeroCollage.tsx',
  'src/components/HomePage/TrustStrip.tsx',
  'src/components/HomePage/BrandPromise.tsx',
  'src/components/HomePage/Newsletter.tsx',
  'src/components/HomePage/CollectionsShowcase.tsx',
  'src/components/HomePage/CategoryShowcase.tsx',
  'src/components/HomePage/CombosDeals.tsx',
  'src/components/HomePage/InstagramGallery.tsx',
  'src/components/HomePage/ProductShowcase.tsx',
  'src/components/HomePage/WhyGibbon.tsx',
  'src/components/IntroLoader.tsx',
]

for (const rel of listed) {
  const src = readFileSync(join(root, rel), 'utf8')
  if (rel.endsWith('IntroLoader.tsx')) {
    assert(src.includes('useState(false)'), `${rel}: mounted must start false for SSR null`)
    assert(src.includes('if (!mounted || done) return null'), `${rel}: must return null before mount`)
    continue
  }
  const bad = /initial=\{\{\s*[^}]*opacity:\s*0/.test(src)
  assert(!bad, `${rel}: still has initial={{ opacity: 0 }}`)
  assert(src.includes('useAllowMotion'), `${rel}: missing useAllowMotion`)
}

console.log('verify-ssr-visibility: OK')
