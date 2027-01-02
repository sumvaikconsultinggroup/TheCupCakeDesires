/**
 * Recipe structured data for blog posts that print a full recipe.
 *
 * Every line below is copied from the live post. The post itself lives in the
 * database and can be edited there, so nothing is emitted unless each line is
 * still on the page: if the recipe text changes, this data drops out instead of
 * telling search engines something visitors don't see.
 */

interface BlogRecipe {
  name: string
  recipeYield: string
  /** ISO 8601 durations. */
  prepTime: string
  cookTime: string
  recipeCategory: string
  /** "At a glance" lines that back up the yield and the times. */
  facts: string[]
  ingredients: string[]
  steps: { name: string; anchor: string; lines: string[] }[]
}

export const BLOG_RECIPES: Record<string, BlogRecipe> = {
  'how-to-make-vanilla-cupcakes': {
    name: 'Vanilla Cupcakes',
    recipeYield: '12 standard cupcakes',
    prepTime: 'PT20M',
    // The post says 17 to 20 minutes: the upper figure is used.
    cookTime: 'PT20M',
    recipeCategory: 'Dessert',
    facts: ['Makes: 12 standard cupcakes', 'Prep: About 20 minutes', 'Bake: About 17–20 minutes'],
    ingredients: [
      '150g plain flour',
      '1½ teaspoons baking powder',
      '¼ teaspoon fine salt',
      '115g unsalted butter, softened',
      '150g caster sugar',
      '2 tablespoons neutral-flavoured vegetable or canola oil',
      '2 large eggs, at room temperature',
      '2 teaspoons good-quality vanilla extract',
      '120ml full-cream milk, at room temperature',
      '150g unsalted butter, softened',
      '300g icing sugar, sifted if lumpy',
      '1½ teaspoons vanilla extract',
      '1–2 tablespoons milk',
      'Small pinch of salt',
    ],
    steps: [
      {
        name: 'Prepare your oven and tin',
        anchor: '1-prepare-your-oven-and-tin',
        lines: [
          'Preheat the oven to 180°C conventional or 160°C fan-forced.',
          'Line a standard 12-hole cupcake tin with paper cases.',
        ],
      },
      {
        name: 'Combine the dry ingredients',
        anchor: '2-combine-the-dry-ingredients',
        lines: [
          'In a medium bowl, whisk together:',
          '150g plain flour',
          '1½ teaspoons baking powder',
          '¼ teaspoon salt',
          'Set the bowl aside.',
        ],
      },
      {
        name: 'Cream the butter and sugar',
        anchor: '3-cream-the-butter-and-sugar',
        lines: [
          'Place the softened butter and caster sugar in a large mixing bowl.',
          'Using an electric hand mixer or stand mixer, beat for around 2–3 minutes, until the mixture looks paler and noticeably fluffier.',
        ],
      },
      {
        name: 'Beat in the oil',
        anchor: '4-beat-in-the-oil',
        lines: ['Add the two tablespoons of oil and beat briefly until incorporated.'],
      },
      {
        name: 'Add the eggs gradually',
        anchor: '5-add-the-eggs-gradually',
        lines: [
          'Beat in one egg at a time.',
          'Allow the first egg to mostly disappear into the mixture before adding the second.',
          'Scrape down the sides and bottom of the bowl as needed.',
        ],
      },
      {
        name: 'Add the vanilla',
        anchor: '6-add-the-vanilla',
        lines: ['Mix in two teaspoons of vanilla extract.'],
      },
      {
        name: 'Add flour and milk without overmixing',
        anchor: '7-add-flour-and-milk-without-overmixing',
        lines: [
          'Add approximately one-third of the dry ingredients and mix on low speed just until incorporated.',
          'Add half the milk.',
          'Repeat with another third of the flour, the remaining milk and finally the remaining flour.',
          'Stop mixing as soon as the batter looks combined.',
        ],
      },
      {
        name: 'Fill the cupcake cases',
        anchor: '8-fill-the-cupcake-cases',
        lines: [
          'Divide the batter evenly among the 12 cases.',
          'Aim for approximately two-thirds full rather than filling each case to the top.',
        ],
      },
      {
        name: 'Bake',
        anchor: '9-bake',
        lines: [
          'Bake on the middle shelf for approximately 17–20 minutes.',
          'Start checking at the earlier end of the range because ovens vary.',
        ],
      },
      {
        name: 'Cool properly',
        anchor: '10-cool-properly',
        lines: [
          'Leave the cupcakes in the tin for about five minutes, then move them to a wire rack.',
          'Let them cool completely before icing.',
        ],
      },
      {
        name: 'How to Make Vanilla Buttercream',
        anchor: 'how-to-make-vanilla-buttercream',
        lines: [
          'Beat the softened butter for 2–3 minutes until smooth and noticeably paler.',
          'Add the icing sugar gradually rather than all at once.',
          'Add the vanilla, salt and one tablespoon of milk.',
          'Beat again until light and creamy.',
        ],
      },
    ],
  },
}

/** Visible text of sanitized post HTML, which arrives with characters such as ° and ½ entity-encoded. */
function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]{1,5});/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d{1,6});/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
}

/** Recipe entity for a post, or null when it has none or the page text no longer matches. */
export function generateBlogRecipeSchema(post: {
  url: string
  handle: string
  content?: string
  excerpt?: string
  image?: string
  author?: string
  publishedAt?: string
}): Record<string, unknown> | null {
  const recipe = Object.prototype.hasOwnProperty.call(BLOG_RECIPES, post.handle)
    ? BLOG_RECIPES[post.handle]
    : undefined
  const content = post.content || ''
  if (!recipe || !content || !post.image) return null

  const text = plainText(content)
  const printed = [...recipe.facts, ...recipe.ingredients, ...recipe.steps.flatMap((s) => [s.name, ...s.lines])]
  if (!printed.every((line) => text.includes(line))) return null
  if (!recipe.steps.every((s) => content.includes(`id="${s.anchor}"`))) return null

  return {
    '@type': 'Recipe',
    '@id': `${post.url}#recipe`,
    name: recipe.name,
    url: post.url,
    mainEntityOfPage: post.url,
    image: post.image,
    ...(post.excerpt ? { description: post.excerpt } : {}),
    ...(post.author ? { author: { '@type': 'Person', name: post.author } } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    recipeYield: recipe.recipeYield,
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    recipeCategory: recipe.recipeCategory,
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.steps.map((s) => ({
      '@type': 'HowToStep',
      name: s.name,
      text: s.lines.join(' '),
      url: `${post.url}#${s.anchor}`,
    })),
  }
}
