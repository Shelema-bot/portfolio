import { useEffect } from "react";

const SITE_URL = "https://shelemaageri.vercel.app";
const DEFAULT_TITLE =
  "Shelema Ageri | Shelema Dev — Full-Stack MERN Web Developer";
const DEFAULT_DESCRIPTION =
  "Shelema Ageri (Shelema Dev) — Aspiring Full-Stack Web Developer & Computer Science student building apps with MERN Stack, React, Node.js, Express.js & MongoDB.";
const DEFAULT_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
const DYNAMIC_JSONLD_ID = "dynamic-route-jsonld";

function setMetaTag(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function removeMetaTag(attrName, attrValue) {
  const tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (tag) tag.remove();
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/**
 * Updates document title, meta description, robots, canonical URL,
 * Open Graph, Twitter tags, and optional route-specific JSON-LD structured data.
 */
export function useDocumentSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  robots = DEFAULT_ROBOTS,
  image = DEFAULT_IMAGE,
  imageAlt = title,
  type = "website",
  publishedTime = null,
  modifiedTime = null,
  author = "Shelema Ageri",
  jsonLd = null,
} = {}) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const resolvedImage =
      image && (image.startsWith("http://") || image.startsWith("https://"))
        ? image
        : image
        ? `${SITE_URL}${image.startsWith("/") ? image : `/${image}`}`
        : DEFAULT_IMAGE;

    document.title = title;
    setMetaTag("name", "description", description);
    setMetaTag("name", "robots", robots);
    setMetaTag("name", "author", author);
    setCanonical(canonicalUrl);

    setMetaTag("property", "og:type", type);
    setMetaTag("property", "og:title", title);
    setMetaTag("property", "og:description", description);
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:image", resolvedImage);
    setMetaTag("property", "og:image:secure_url", resolvedImage);
    setMetaTag("property", "og:image:alt", imageAlt || title);

    setMetaTag("name", "twitter:title", title);
    setMetaTag("name", "twitter:description", description);
    setMetaTag("name", "twitter:url", canonicalUrl);
    setMetaTag("name", "twitter:image", resolvedImage);
    setMetaTag("name", "twitter:image:alt", imageAlt || title);

    if (publishedTime) {
      setMetaTag("property", "article:published_time", publishedTime);
    } else {
      removeMetaTag("property", "article:published_time");
    }
    if (modifiedTime) {
      setMetaTag("property", "article:modified_time", modifiedTime);
    } else {
      removeMetaTag("property", "article:modified_time");
    }

    const existingScript = document.getElementById(DYNAMIC_JSONLD_ID);
    if (serializedJsonLd) {
      const script = existingScript || document.createElement("script");
      script.id = DYNAMIC_JSONLD_ID;
      script.type = "application/ld+json";
      script.textContent = serializedJsonLd;
      if (!existingScript) document.head.appendChild(script);
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const activeScript = document.getElementById(DYNAMIC_JSONLD_ID);
      if (activeScript) activeScript.remove();
      removeMetaTag("property", "article:published_time");
      removeMetaTag("property", "article:modified_time");
    };
  }, [
    title,
    description,
    path,
    robots,
    image,
    imageAlt,
    type,
    publishedTime,
    modifiedTime,
    author,
    serializedJsonLd,
  ]);
}

export default useDocumentSEO;
