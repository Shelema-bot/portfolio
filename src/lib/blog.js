export const SITE_URL = "https://shelemaageri.vercel.app";

export function toSlug(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "")
    .slice(0, 140);
}

export function estimateReadingTime(markdown = "") {
  const plain = String(markdown)
    .replace(/```[\s\S]*?```/g, (block) =>
      block.replace(/```[a-zA-Z0-9_-]*\n?/, "").replace(/```/, "")
    )
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ")
    .trim();

  const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatPostDate(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function resolveCoverImage(coverImage) {
  if (!coverImage) return `${SITE_URL}/og-image.png`;
  if (coverImage.startsWith("http://") || coverImage.startsWith("https://")) {
    return coverImage;
  }
  const path = coverImage.startsWith("/") ? coverImage : `/${coverImage}`;
  return `${SITE_URL}${path}`;
}

export function resolveCoverSrc(coverImage) {
  if (!coverImage) return "";
  if (coverImage.startsWith("http://") || coverImage.startsWith("https://")) {
    return coverImage;
  }
  return coverImage.startsWith("/") ? coverImage : `/${coverImage}`;
}

export function buildArticleJsonLd(post) {
  if (!post || !post.slug) return null;
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const imageUrl = resolveCoverImage(post.coverImage);
  const description = post.seoDescription || post.excerpt || post.title;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: post.seoTitle || post.title,
    description,
    image: [imageUrl],
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: post.author?.name || "Shelema Ageri",
      url: `${SITE_URL}/`,
    },
    publisher: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Shelema Ageri",
      url: `${SITE_URL}/`,
    },
    articleSection: post.category || "General",
    keywords: Array.isArray(post.tags) ? post.tags.join(", ") : undefined,
    url: canonicalUrl,
    inLanguage: "en",
  };
}
