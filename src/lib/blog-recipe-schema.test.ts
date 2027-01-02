/**
 *   pnpm test:blog-recipe
 */
import assert from 'node:assert/strict'
import { VANILLA_CUPCAKES_POST } from '../data/blog-how-to-make-vanilla-cupcakes'
import { generateBlogRecipeSchema } from './blog-recipe-schema'

const handle = 'how-to-make-vanilla-cupcakes'
const post = {
  url: `https://thecupcakedesire.com.au/blogs/${handle}`,
  handle,
  content: VANILLA_CUPCAKES_POST.content,
  excerpt: VANILLA_CUPCAKES_POST.excerpt,
  image: 'https://example.com/header.webp',
  author: 'Rupal Mahajan',
  publishedAt: '2026-12-15T07:12:55.294Z',
}

const recipe = generateBlogRecipeSchema(post) as any
assert.ok(recipe, 'the vanilla guide must produce recipe data')
assert.equal(recipe['@type'], 'Recipe')
assert.equal(recipe.recipeIngredient.length, 14)
assert.equal(recipe.recipeInstructions.length, 11)
assert.equal(recipe.recipeInstructions[0].url, `${post.url}#1-prepare-your-oven-and-tin`)
for (const key of ['aggregateRating', 'review', 'nutrition']) {
  assert.equal(key in recipe, false, `${key} is not on the page`)
}

// The page passes sanitized HTML, where characters such as ° and ½ are encoded.
const encoded = post.content.replace(/[^\x00-\x7f]/g, (c) => `&#x${c.codePointAt(0)!.toString(16)};`)
assert.ok(encoded.includes('&#xbd;'))
assert.deepEqual(generateBlogRecipeSchema({ ...post, content: encoded }), recipe)

// Nothing is emitted when the page no longer prints the recipe as recorded here.
assert.equal(
  generateBlogRecipeSchema({ ...post, content: post.content.replaceAll('150g plain flour', '160g plain flour') }),
  null
)
assert.equal(generateBlogRecipeSchema({ ...post, content: post.content.replace('id="9-bake"', '') }), null)
assert.equal(generateBlogRecipeSchema({ ...post, image: undefined }), null)
assert.equal(generateBlogRecipeSchema({ ...post, handle: 'vanilla-cupcake-recipe' }), null)
assert.equal(generateBlogRecipeSchema({ ...post, handle: 'constructor' }), null)

console.log('blog-recipe-schema: ok')
