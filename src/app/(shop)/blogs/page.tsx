import Footer from '@/components/Footer'
import { DEFAULT_OG_IMAGE } from '@/lib/site-url'
import Header from '@/components/Header/Header'
import HolidayClosureNotice from '@/components/HomePage/HolidayClosureNotice'
import AsideSidebarNavigation from '@/components/aside-sidebar-navigation'
import AsideSidebarCart from '@/components/aside-sidebar-cart'
import JsonLd from '@/components/SE0/JsonLd'
import connectDb from '@/lib/mongodb'
import { applyPageSEOMetadata } from '@/lib/pageSEO'
import { generateBreadcrumbSchema, siteConfig } from '@/lib/seo'
import { KEYWORD_BLOGS } from '@/data/keyword-blogs'
import BlogCategory from '@/models/BlogCategory'
import BlogPost from '@/models/BlogPost'
import { Metadata } from 'next'
import BakeBlogList from './BakeBlogList'

// Use ISR - revalidate every 60 seconds for fresh blog content
// Removed force-dynamic as it conflicts with revalidate and prevents caching
export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const baseMetadata: Metadata = {
    title: 'Stories from the Kitchen | The Cupcake Desire',
    description:
      'Notes from our bakery — flavor experiments, ingredient sourcing, customer stories, and the small joys of running a cupcake shop.',
    keywords: [
      'cupcake blog',
      'bakery stories',
      'flavor notes',
      'baking tips',
      'cupcake recipes',
      'bakery behind the scenes',
      'gift box ideas',
      'dessert blog',
      'eggless baking',
      'vegan baking',
    ],
    alternates: {
      canonical: '/blogs',
    },
    openGraph: {
      images: [DEFAULT_OG_IMAGE],
      type: 'website',
      title: 'Stories from the Kitchen | The Cupcake Desire',
      description: 'Notes from our bakery — flavor experiments, customer stories, the small joys.',
      url: `${siteConfig.url}/blogs`,
      siteName: 'The Cupcake Desire',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Stories from the Kitchen | The Cupcake Desire',
      description: 'Notes from our bakery — flavor experiments, customer stories, the small joys.',
    },
  }
  
  return await applyPageSEOMetadata('blog', baseMetadata)
}

function mapKeywordPost(post: (typeof KEYWORD_BLOGS)[number]) {
  return {
    _id: post.slug,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    category: post.category,
    publishedAt: post.publishedAt,
    readingTime: post.readingTime,
    featuredImage: post.featuredImage,
    author: { name: 'The Cupcake Desire' },
  }
}

function byPublishedAtDesc(
  a: { publishedAt?: string | Date | null },
  b: { publishedAt?: string | Date | null }
) {
  return new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime()
}

async function getBlogData() {
  try {
    await connectDb()

    const now = new Date()

    const [posts, categories, featuredPosts] = await Promise.all([
      BlogPost.find({
        status: 'published',
        $or: [{ publishedAt: { $lte: now } }, { publishedAt: { $exists: false } }],
      })
        .sort({ publishedAt: -1 })
        .select('title slug excerpt featuredImage author category tags publishedAt readingTime viewCount')
        .lean(),
      BlogCategory.find({ isActive: true }).sort({ order: 1 }).lean(),
      BlogPost.find({
        status: 'published',
        isFeatured: true,
        $or: [{ publishedAt: { $lte: now } }, { publishedAt: { $exists: false } }],
      })
        .sort({ publishedAt: -1 })
        .limit(3)
        .select('title slug excerpt featuredImage author category publishedAt readingTime')
        .lean(),
    ])

    const dbPosts = posts.map((p: any) => ({ ...p, _id: p._id.toString() }))
    const seen = new Set(dbPosts.map((p: { slug?: string }) => p.slug))
    const staticPosts = KEYWORD_BLOGS.filter((post) => !seen.has(post.slug)).map(mapKeywordPost)
    const merged = [...staticPosts, ...dbPosts].sort(byPublishedAtDesc)

    const featured = featuredPosts.map((p: any) => ({ ...p, _id: p._id.toString() }))
    // No CMS-flagged featured post → newest in the merged list
    const featuredResolved = featured.length > 0 ? featured : merged.slice(0, 1)

    return {
      posts: merged,
      categories: categories.map((c: any) => ({ ...c, _id: c._id.toString() })),
      featuredPosts: featuredResolved,
    }
  } catch (error) {
    console.error('Error fetching blog data:', error)
    const posts = KEYWORD_BLOGS.map(mapKeywordPost).sort(byPublishedAtDesc)
    return {
      posts,
      categories: [],
      featuredPosts: posts.slice(0, 1),
    }
  }
}

export default async function BlogPage() {
  const { posts, categories, featuredPosts } = await getBlogData()

  // Generate breadcrumb schema
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Blog', url: `${siteConfig.url}/blogs` },
  ])

  // Blog listing schema — merged into the global @graph script by <JsonLd />
  const blogListSchema = {
    '@type': 'Blog',
    '@id': `${siteConfig.url}/blogs#blog`,
    name: 'The Cupcake Desire — Stories from the Kitchen',
    description:
      'Notes from our bakery — flavour experiments, recipe stories, gift-planning guides, and the small things we learn from running a tiny shop in Melbourne.',
    url: `${siteConfig.url}/blogs`,
    isPartOf: { '@id': `${siteConfig.url}/#website` },
    publisher: { '@id': `${siteConfig.url}/#organization` },
    blogPost: posts.slice(0, 10).map((post: any) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      url: `${siteConfig.url}/blogs/${post.slug}`,
      datePublished: post.publishedAt,
      author: {
        '@type': 'Organization',
        name: 'The Cupcake Desire',
        logo: {
          '@type': 'ImageObject',
          url: `${siteConfig.url}/og-image.png`,
        },
      },
    })),
  }

  return (
    <>
      <JsonLd data={[breadcrumbSchema, blogListSchema]} />
      <Header />
      <HolidayClosureNotice />
      <BakeBlogList
        initialPosts={posts as any}
        categories={categories as any}
        featuredPosts={featuredPosts as any}
      />
      <Footer />

      {/* ASIDES */}
      <AsideSidebarNavigation />
      <AsideSidebarCart />
    </>
  )
}
