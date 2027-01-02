import Footer from '@/components/Footer'
import Header from '@/components/Header/Header'
import HolidayClosureNotice from '@/components/HomePage/HolidayClosureNotice'
import AsideSidebarNavigation from '@/components/aside-sidebar-navigation'
import AsideSidebarCart from '@/components/aside-sidebar-cart'
import JsonLd from '@/components/SE0/JsonLd'
import connectDb from '@/lib/mongodb'
import { generateBlogRecipeSchema } from '@/lib/blog-recipe-schema'
import { sanitizeCmsHtml } from '@/lib/sanitize-cms-html'
import { generateArticleSchema, generateBreadcrumbSchema, siteConfig } from '@/lib/seo'
import { getBlogPostPage, getPublishedBlogBySlug } from '@/lib/storefront-catalog'
import BlogPost from '@/models/BlogPost'
import { getKeywordBlog, KEYWORD_BLOGS } from '@/data/keyword-blogs'
import {
  CORPORATE_GIFTING_POST,
  CORPORATE_GIFTING_SLUG,
} from '@/data/blog-corporate-gifting-ideas'
import KeywordBlogArticle from '@/components/seo/KeywordBlogArticle'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BakeBlogPost from './BakeBlogPost'

// Use ISR instead of force-dynamic so pages are pre-rendered and revalidated
export const revalidate = 3600 // Revalidate every hour

interface PageProps {
  params: Promise<{ handle: string }>
}

function getCorporateGiftingPost(handle: string) {
  return handle === CORPORATE_GIFTING_SLUG ? CORPORATE_GIFTING_POST : null
}

// Pre-render published posts when DB is reachable; never fail the Vercel build
// if Atlas TLS/network flakes during `next build`.
export async function generateStaticParams() {
  const handles = new Set(KEYWORD_BLOGS.map((post) => post.slug))
  handles.add(CORPORATE_GIFTING_SLUG)
  try {
    await connectDb()
    const posts = await BlogPost.find({ status: 'published' }).select('slug').lean()
    for (const post of posts as { slug?: string }[]) {
      if (post.slug) handles.add(post.slug)
    }
  } catch (error) {
    console.error('[blogs/[handle]] generateStaticParams skipped:', error)
  }
  return Array.from(handles).map((handle) => ({ handle }))
}

/**
 * Several guides targeted the same "cupcake delivery Melbourne" query as the
 * homepage and /collections/all-items, splitting rankings. Each now leads with
 * its own angle; the shop pages own the transactional query.
 */
const BLOG_TITLE_OVERRIDES: Record<string, string> = {
  'best-cupcakes-delivery-melbourne': 'Best Cupcake Flavours for Every Occasion: A Melbourne Guide',
  'order-cupcakes-online-melbourne': 'How to Order Cupcakes Online: A Checklist Before You Pay',
  'cupcake-delivery-melbourne-choose-right-cupcakes': 'How to Choose Cupcakes for Your Occasion: Size & Quantity Guide',
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params
  const keywordPost = getKeywordBlog(handle)
  if (keywordPost) {
    const { withBrand } = await import('@/lib/seo-title')
    return {
      title: withBrand(keywordPost.title),
      description: keywordPost.description,
      ...(keywordPost.author?.name ? { authors: [{ name: keywordPost.author.name }] } : {}),
      alternates: { canonical: `/blogs/${handle}` },
      openGraph: {
        type: 'article',
        title: withBrand(keywordPost.title),
        description: keywordPost.description,
        url: `${siteConfig.url}/blogs/${handle}`,
        siteName: 'The Cupcake Desire',
        images: keywordPost.featuredImage?.url
          ? [{ url: keywordPost.featuredImage.url, alt: keywordPost.featuredImage.alt || keywordPost.title }]
          : undefined,
      },
    }
  }
  // Code-sourced corporate gifting post wins over any CMS row with the same handle.
  const corporateGifting = getCorporateGiftingPost(handle)
  if (corporateGifting) {
    const title = corporateGifting.seo.metaTitle || corporateGifting.title
    const description = corporateGifting.seo.metaDescription || corporateGifting.excerpt
    const image = corporateGifting.seo.ogImage || corporateGifting.featuredImage.url
    return {
      title,
      description,
      keywords: corporateGifting.seo.keywords || corporateGifting.tags,
      authors: [{ name: corporateGifting.author.name }],
      alternates: { canonical: corporateGifting.seo.canonicalUrl || `/blogs/${handle}` },
      openGraph: {
        type: 'article',
        title,
        description,
        url: `${siteConfig.url}/blogs/${handle}`,
        siteName: 'The Cupcake Desire',
        images: [{ url: image, width: 1200, height: 630, alt: corporateGifting.featuredImage.alt || title }],
        authors: [corporateGifting.author.name],
        section: corporateGifting.category || 'Bakery',
        tags: corporateGifting.tags,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    }
  }
  // No try/catch around the DB read: errors throw so ISR keeps the last good page.
  const post = (await getPublishedBlogBySlug(handle)) as any

  if (!post) {
    // Never emit a title-only "Post Not Found" head that ISR could cache.
    notFound()
  }

    const title = BLOG_TITLE_OVERRIDES[handle] || post.seo?.metaTitle || post.title
    const description = post.seo?.metaDescription || post.excerpt || post.content?.slice(0, 160)
    const image = post.featuredImage?.url || `${siteConfig.url}/og-image.png`

    // Get robots settings from post or use defaults
    const robotsConfig = post.seo?.robots || { index: true, follow: true }

    // Get canonical URL
    const canonicalUrl = post.seo?.canonicalUrl || `/blogs/${handle}`

    const authorName =
      (typeof post.author === 'string' ? post.author : post.author?.name) || 'The Cupcake Desire'

    return {
      title: title,
      description: description,
      keywords: post.tags || [],
      authors: [{ name: authorName }],
      robots: {
        index: robotsConfig.index !== false,
        follow: robotsConfig.follow !== false,
        noarchive: robotsConfig.noarchive || false,
        nosnippet: robotsConfig.nosnippet || false,
        noimageindex: robotsConfig.noimageindex || false,
        googleBot: {
          index: robotsConfig.index !== false,
          follow: robotsConfig.follow !== false,
          noarchive: robotsConfig.noarchive || false,
          nosnippet: robotsConfig.nosnippet || false,
          noimageindex: robotsConfig.noimageindex || false,
        },
      },
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: 'article',
        title: title,
        description: description,
        url: `${siteConfig.url}/blogs/${handle}`,
        siteName: 'The Cupcake Desire',
        images: [{ url: image, width: 1200, height: 630, alt: post.title }],
        publishedTime: post.publishedAt?.toISOString(),
        modifiedTime: post.updatedAt?.toISOString(),
        authors: [authorName],
        section: post.category || 'Bakery',
        tags: post.tags,
      },
      twitter: {
        card: 'summary_large_image',
        title: title,
        description: description,
        images: [image],
      },
    }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { handle } = await params
  const keywordPost = getKeywordBlog(handle)
  if (keywordPost) {
    const articleSchema = generateArticleSchema({
      title: keywordPost.title,
      handle: keywordPost.slug,
      excerpt: keywordPost.excerpt,
      content: keywordPost.sections.map((section) => section.paragraphs.join(' ')).join(' '),
      image: keywordPost.featuredImage?.url,
      author: keywordPost.author?.name || 'Rupal Mahajan',
      publishedAt: keywordPost.publishedAt,
      updatedAt: keywordPost.updatedAt ?? keywordPost.publishedAt,
    })
    const breadcrumbSchema = generateBreadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Blog', url: `${siteConfig.url}/blogs` },
      { name: keywordPost.title, url: `${siteConfig.url}/blogs/${handle}` },
    ])
    return (
      <>
        <JsonLd data={[articleSchema, breadcrumbSchema]} />
        <Header />
        <HolidayClosureNotice />
        <KeywordBlogArticle slug={handle} />
        <Footer />
        <AsideSidebarNavigation />
        <AsideSidebarCart />
      </>
    )
  }
  const corporateGifting = getCorporateGiftingPost(handle)
  if (corporateGifting) {
    const contentHtml = sanitizeCmsHtml(corporateGifting.content, corporateGifting.title)
    const articleSchema = generateArticleSchema({
      title: corporateGifting.title,
      handle: corporateGifting.slug,
      content: corporateGifting.content,
      excerpt: corporateGifting.excerpt,
      image: corporateGifting.featuredImage.url,
      author: corporateGifting.author.name,
      publishedAt: corporateGifting.publishedAt,
      updatedAt: corporateGifting.updatedAt,
    })
    const breadcrumbSchema = generateBreadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Blog', url: `${siteConfig.url}/blogs` },
      { name: corporateGifting.title, url: `${siteConfig.url}/blogs/${handle}` },
    ])
    return (
      <>
        <JsonLd data={[articleSchema, breadcrumbSchema]} />
        <Header />
        <HolidayClosureNotice />
        <BakeBlogPost
          post={
            {
              _id: `code:${corporateGifting.slug}`,
              title: corporateGifting.title,
              slug: corporateGifting.slug,
              excerpt: corporateGifting.excerpt,
              content: corporateGifting.content,
              contentHtml,
              featuredImage: corporateGifting.featuredImage,
              author: corporateGifting.author,
              category: corporateGifting.category,
              tags: corporateGifting.tags,
              publishedAt: corporateGifting.publishedAt,
            } as any
          }
          related={[]}
        />
        <Footer />
        <AsideSidebarNavigation />
        <AsideSidebarCart />
      </>
    )
  }
  const data = await getBlogPostPage(handle)

  if (!data) {
    notFound()
  }

  const post = data.post
  const contentHtml = sanitizeCmsHtml(post.content, post.title)

  // Generate Article Schema
  const articleSchema = generateArticleSchema({
    title: post.title,
    handle: post.slug,
    content: post.content,
    excerpt: post.excerpt,
    image: post.featuredImage?.url,
    author: typeof post.author === 'string' ? post.author : post.author?.name,
    publishedAt: post.publishedAt?.toISOString?.() || post.publishedAt,
    updatedAt: post.updatedAt?.toISOString?.() || post.updatedAt,
  })

  // Generate Breadcrumb Schema
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Blog', url: `${siteConfig.url}/blogs` },
    { name: post.title, url: `${siteConfig.url}/blogs/${handle}` },
  ])

  // Recipe data, only for posts that print a full recipe
  const recipeSchema = generateBlogRecipeSchema({
    url: `${siteConfig.url}/blogs/${post.slug}`,
    handle: post.slug,
    content: contentHtml,
    excerpt: post.excerpt,
    image: post.featuredImage?.url,
    author: typeof post.author === 'string' ? post.author : post.author?.name,
    publishedAt: post.publishedAt?.toISOString?.() || post.publishedAt,
  })

  return (
    <>
      <JsonLd
        data={recipeSchema ? [articleSchema, breadcrumbSchema, recipeSchema] : [articleSchema, breadcrumbSchema]}
      />
      <Header />
      <HolidayClosureNotice />
      <BakeBlogPost
        post={{ ...post, contentHtml } as any}
        related={data.related as any}
      />
      <Footer />

      {/* ASIDES */}
      <AsideSidebarNavigation />
      <AsideSidebarCart />
    </>
  )
}
