import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
import {
  SITE_URL,
  toSlug,
  estimateReadingTime,
  formatPostDate,
  resolveCoverImage,
  resolveCoverSrc,
  buildArticleJsonLd,
} from "./blog.js";

const require = createRequire(import.meta.url);
const serverBlogUtils = require("../../server/utils/blog.js");

describe("Frontend blog helpers", () => {
  it("generates clean SEO-friendly slugs", () => {
    expect(toSlug("My Journey into Software Development!")).toBe(
      "my-journey-into-software-development"
    );
    expect(toSlug("  Building MERN   Stack Apps (2026)  ")).toBe(
      "building-mern-stack-apps-2026"
    );
    expect(toSlug("Café & Résumé")).toBe("cafe-resume");
  });

  it("estimates reading time with a 1-minute minimum", () => {
    expect(estimateReadingTime("Short post.")).toBe(1);
    const words = Array.from({ length: 450 }, (_, i) => `word${i}`).join(" ");
    expect(estimateReadingTime(words)).toBe(3);
  });

  it("formats dates cleanly and handles invalid values", () => {
    expect(formatPostDate("2026-12-20T00:00:00.000Z")).toMatch(/2026/);
    expect(formatPostDate("")).toBe("");
    expect(formatPostDate("not-a-date")).toBe("");
  });

  it("resolves absolute and relative cover image URLs", () => {
    expect(resolveCoverImage("")).toBe(`${SITE_URL}/og-image.png`);
    expect(resolveCoverImage("/projects/portfolio.webp")).toBe(
      `${SITE_URL}/projects/portfolio.webp`
    );
    expect(resolveCoverImage("https://res.cloudinary.com/demo/image.webp")).toBe(
      "https://res.cloudinary.com/demo/image.webp"
    );
    expect(resolveCoverSrc("")).toBe("");
    expect(resolveCoverSrc("projects/a.png")).toBe("/projects/a.png");
  });

  it("builds valid BlogPosting JSON-LD structured data", () => {
    const jsonLd = buildArticleJsonLd({
      title: "Test Article",
      slug: "test-article",
      excerpt: "Short summary",
      coverImage: "/projects/portfolio.webp",
      category: "Full-Stack",
      tags: ["React", "Node.js"],
      publishedAt: "2026-12-20T10:00:00.000Z",
      updatedAt: "2026-12-20T12:00:00.000Z",
      seoTitle: "SEO Test Article",
      seoDescription: "SEO description",
    });

    expect(jsonLd["@type"]).toBe("BlogPosting");
    expect(jsonLd.headline).toBe("SEO Test Article");
    expect(jsonLd.description).toBe("SEO description");
    expect(jsonLd.url).toBe(`${SITE_URL}/blog/test-article`);
    expect(jsonLd.image[0]).toBe(`${SITE_URL}/projects/portfolio.webp`);
    expect(jsonLd.keywords).toBe("React, Node.js");
    expect(buildArticleJsonLd(null)).toBeNull();
  });
});

describe("Backend blog security utilities", () => {
  it("sanitizes unsafe HTML and javascript URLs while preserving code blocks", () => {
    const dirty = [
      "Hello <script>alert(1)</script> world",
      '<img src="x" onerror="alert(2)" />',
      "[click](javascript:alert(3))",
      "```html",
      "<script>console.log('example inside code fence')</script>",
      "```",
    ].join("\n");

    const clean = serverBlogUtils.sanitizeMarkdown(dirty);
    expect(clean).not.toMatch(/alert\(1\)/);
    expect(clean).not.toMatch(/onerror=/i);
    expect(clean).not.toMatch(/javascript:alert\(3\)/i);
    expect(clean).toContain("<script>console.log('example inside code fence')</script>");
  });

  it("validates image buffers using magic bytes and MIME type", () => {
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    expect(
      serverBlogUtils.validateImageFile({
        buffer: pngBuffer,
        mimetype: "image/png",
        originalname: "cover.png",
      }).valid
    ).toBe(true);

    // Spoofed extension / content
    const fakeBuffer = Buffer.from("<html><script>alert(1)</script></html>");
    expect(
      serverBlogUtils.validateImageFile({
        buffer: fakeBuffer,
        mimetype: "image/png",
        originalname: "cover.png",
      }).valid
    ).toBe(false);

    // Disallowed MIME type (SVG)
    expect(
      serverBlogUtils.validateImageFile({
        buffer: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>"),
        mimetype: "image/svg+xml",
        originalname: "cover.svg",
      }).valid
    ).toBe(false);
  });

  it("escapes XML special characters safely for sitemaps", () => {
    expect(serverBlogUtils.escapeXml('a&b<c>"d\'')).toBe(
      "a&amp;b&lt;c&gt;&quot;d&apos;"
    );
  });

  it("normalizes and deduplicates tags", () => {
    expect(serverBlogUtils.normalizeTags([" React ", "react", "Node.js", "", "  "])).toEqual([
      "React",
      "Node.js",
    ]);
  });
});
