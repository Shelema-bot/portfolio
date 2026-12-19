import { useEffect } from "react";

const SITE_URL = "https://shelemaageri.vercel.app";
const DEFAULT_TITLE =
  "Shelema Ageri | Shelema Dev — Full-Stack MERN Web Developer";
const DEFAULT_DESCRIPTION =
  "Shelema Ageri (Shelema Dev) — Aspiring Full-Stack Web Developer & Computer Science student building apps with MERN Stack, React, Node.js, Express.js & MongoDB.";
const DEFAULT_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

function setMetaTag(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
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
 * Open Graph, and Twitter tags for the active SPA route.
 */
export function useDocumentSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  robots = DEFAULT_ROBOTS,
} = {}) {
  useEffect(() => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;

    document.title = title;
    setMetaTag("name", "description", description);
    setMetaTag("name", "robots", robots);
    setCanonical(canonicalUrl);

    setMetaTag("property", "og:title", title);
    setMetaTag("property", "og:description", description);
    setMetaTag("property", "og:url", canonicalUrl);

    setMetaTag("name", "twitter:title", title);
    setMetaTag("name", "twitter:description", description);
    setMetaTag("name", "twitter:url", canonicalUrl);
  }, [title, description, path, robots]);
}

export default useDocumentSEO;
