import { useEffect } from "react";

export const SITE_URL = "https://nareshsanjeev.netlify.app";
const DEFAULT_TITLE =
  "Naresh Sanjeev | MERN Stack Developer | React & Node.js Developer";
const DEFAULT_DESCRIPTION =
  "I'm Naresh Sanjeev (Sanjeevappa Gari Naresh), a MERN Stack Developer specializing in React.js, Redux Toolkit, Node.js, Express.js, MongoDB, and AWS EC2. Explore my projects, technical skills, certifications, and professional experience.";
const DEFAULT_KEYWORDS =
  "Naresh Sanjeev, Sanjeevappa Gari Naresh, Naresh Sanjeev Portfolio, MERN Stack Developer, React.js Developer, Node.js Developer, Full Stack Developer Bengaluru, Redux Toolkit, RTK Query, MongoDB, Express.js, JWT, AWS EC2, AlterSquare";
const DEFAULT_OG_IMAGE = `${SITE_URL}/naresh-og.jpg`;

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function resolvePublicImage(image) {
  if (!image) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/") && !image.startsWith("/assets/")) {
    return `${SITE_URL}${image}`;
  }
  return DEFAULT_OG_IMAGE;
}

export default function PageMeta({
  title,
  description,
  path,
  image,
  keywords,
  type = "website",
  noindex = false,
  schema,
}) {
  useEffect(() => {
    const cleanPath =
      path ||
      (typeof window !== "undefined" ? window.location.pathname : "/") ||
      "/";
    const normalizedPath = cleanPath === "/" ? "/" : cleanPath.replace(/\/+$/, "");
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;

    const fullTitle = title ? `${title} | Naresh Sanjeev` : DEFAULT_TITLE;
    const metaDesc = description || DEFAULT_DESCRIPTION;
    const metaKeywords = keywords || DEFAULT_KEYWORDS;
    const ogImage = resolvePublicImage(image);
    const robotsValue = noindex ? "noindex, nofollow" : "index, follow";
    const googlebotValue = noindex
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large, max-snippet:-1";

    document.title = fullTitle;
    upsertCanonical(canonicalUrl);

    upsertMeta("name", "description", metaDesc);
    upsertMeta("name", "keywords", metaKeywords);
    upsertMeta("name", "robots", robotsValue);
    upsertMeta("name", "googlebot", googlebotValue);

    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", metaDesc);
    upsertMeta("property", "og:image", ogImage);

    upsertMeta("name", "twitter:url", canonicalUrl);
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", metaDesc);
    upsertMeta("name", "twitter:image", ogImage);

    const existingSchema = document.head.querySelector(
      'script[data-page-seo="true"]'
    );
    if (existingSchema) {
      existingSchema.remove();
    }

    if (schema) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-page-seo", "true");
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }

    return () => {
      const injected = document.head.querySelector(
        'script[data-page-seo="true"]'
      );
      if (injected) injected.remove();
    };
  }, [title, description, path, image, keywords, type, noindex, schema]);

  return null;
}
