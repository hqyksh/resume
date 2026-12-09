import type { Metadata } from "next";
import type { Locale } from "@/types";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://portfolio.wxappdev.top";
export const SITE_NAME = "Evan Zhou";
export const DEFAULT_OG_IMAGE = "/bg3.jpg";
export const DEFAULT_OG_IMAGE_WIDTH = 800;
export const DEFAULT_OG_IMAGE_HEIGHT = 450;
export const GITHUB_URL = "https://github.com/hqyksh";

const SITE_TITLE: Record<Locale, string> = {
  en: "Evan Zhou — Full-stack Engineer",
  zh: "Evan Zhou — 全栈工程师",
};

const SITE_DESCRIPTION: Record<Locale, string> = {
  en: "Portfolio of Evan Zhou, a full-stack engineer specializing in React, Next.js and Node.js. Explore projects, work experience, education and technical writing.",
  zh: "Evan Zhou 的个人作品集，全栈工程师，专注于 React、Next.js 与 Node.js。查看项目经历、工作经历、教育背景与技术文章。",
};

const SITE_KEYWORDS: Record<Locale, string[]> = {
  en: [
    "Evan Zhou",
    "full-stack engineer",
    "frontend engineer",
    "React",
    "Next.js",
    "Node.js",
    "TypeScript",
    "Vue.js",
    "portfolio",
    "web developer",
  ],
  zh: [
    "Evan Zhou",
    "全栈工程师",
    "前端工程师",
    "个人作品集",
    "简历",
    "React",
    "Next.js",
    "Node.js",
    "TypeScript",
    "Vue.js",
  ],
};

type PageKey =
  | "home"
  | "blog"
  | "project"
  | "experience"
  | "education"
  | "resume";

interface PageSeo {
  title?: string;
  description: string;
  keywords: string[];
}

const PAGE_SEO: Record<Locale, Record<PageKey, PageSeo>> = {
  en: {
    home: {
      description:
        "Portfolio of Evan Zhou, a full-stack engineer with 10+ years in front-end development and 3 years in Node.js. Explore projects, work experience, education and technical writing.",
      keywords: [],
    },
    blog: {
      title: "Blog",
      description:
        "Technical notes and deep dives on React, Next.js, Node.js and building products.",
      keywords: [
        "blog",
        "front-end engineering",
        "React",
        "Next.js",
        "Node.js",
        "web development",
      ],
    },
    project: {
      title: "Projects",
      description:
        "Selected projects by Evan Zhou — from low-code platforms and enterprise management systems to full-stack web applications.",
      keywords: [
        "projects",
        "low-code platform",
        "enterprise systems",
        "full-stack",
        "React",
        "Next.js",
        "Vue.js",
        "Node.js",
      ],
    },
    experience: {
      title: "Experience",
      description:
        "Professional experience of Evan Zhou across internet companies, covering front-end and full-stack engineering.",
      keywords: [
        "work experience",
        "career",
        "front-end engineer",
        "full-stack engineer",
        "Vue.js",
        "React",
        "Node.js",
      ],
    },
    education: {
      title: "Education",
      description:
        "Education background and certificates of Evan Zhou — Bachelor's degree in E-Commerce from Sichuan Agricultural University.",
      keywords: [
        "education",
        "Sichuan Agricultural University",
        "bachelor degree",
        "certificate",
        "E-Commerce",
      ],
    },
    resume: {
      title: "Resume",
      description:
        "Download and view the latest resume of Evan Zhou, full-stack engineer.",
      keywords: [
        "resume",
        "CV",
        "download resume",
        "Evan Zhou resume",
        "full-stack engineer resume",
      ],
    },
  },
  zh: {
    home: {
      description:
        "Evan Zhou 的个人作品集。拥有 10 年+ 前端开发经验与 3 年 Node.js 开发经验的全栈工程师，涵盖项目经历、工作经历、教育背景与技术文章。",
      keywords: [],
    },
    blog: {
      title: "技术文章",
      description:
        "记录 React、Next.js、Node.js 与产品开发中的实践经验与技术思考。",
      keywords: [
        "博客",
        "技术文章",
        "前端开发",
        "React",
        "Next.js",
        "Node.js",
        "TypeScript",
      ],
    },
    project: {
      title: "项目经历",
      description:
        "Evan Zhou 的项目经历，涵盖低代码开发平台、企业管理系统与全栈 Web 应用。",
      keywords: [
        "项目经历",
        "作品集",
        "低代码平台",
        "企业管理系统",
        "全栈开发",
        "React",
        "Next.js",
        "Vue.js",
        "Node.js",
      ],
    },
    experience: {
      title: "工作经历",
      description:
        "Evan Zhou 在互联网公司的工作经历，涵盖前端与全栈工程开发。",
      keywords: [
        "工作经历",
        "职业经历",
        "前端工程师",
        "全栈工程师",
        "Vue.js",
        "React",
        "Node.js",
      ],
    },
    education: {
      title: "教育经历",
      description:
        "Evan Zhou 的教育经历与证书——四川农业大学电子商务专业学士学位。",
      keywords: [
        "教育经历",
        "四川农业大学",
        "学士学位",
        "毕业证书",
        "电子商务",
      ],
    },
    resume: {
      title: "在线简历",
      description: "查看并下载 Evan Zhou 的最新简历。",
      keywords: ["简历", "在线简历", "PDF 简历", "Evan Zhou 简历"],
    },
  },
};

export function normalizeLocale(value: string | undefined): Locale {
  return value === "zh" ? "zh" : "en";
}

export function localePath(lang: Locale, path: string): string {
  const normalized = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${lang}${normalized}`;
}

export function absoluteUrl(lang: Locale, path: string): string {
  return `${SITE_URL}${localePath(lang, path)}`;
}

function languageAlternates(path: string) {
  return {
    en: absoluteUrl("en", path),
    "zh-CN": absoluteUrl("zh", path),
    "x-default": absoluteUrl("en", path),
  };
}

/** 生成全站默认 metadata（用于根 layout） */
export function buildSiteMetadata(lang: Locale): Metadata {
  const locale = lang === "zh" ? "zh_CN" : "en_US";
  const alternateLocale = lang === "zh" ? "en_US" : "zh_CN";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: SITE_TITLE[lang],
      template: `%s | ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION[lang],
    keywords: SITE_KEYWORDS[lang],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    applicationName: `${SITE_NAME} Portfolio`,
    category: "technology",
    alternates: {
      canonical: absoluteUrl(lang, "/"),
      languages: languageAlternates("/"),
    },
    openGraph: {
      type: "website",
      url: absoluteUrl(lang, "/"),
      title: SITE_TITLE[lang],
      description: SITE_DESCRIPTION[lang],
      siteName: SITE_NAME,
      locale,
      alternateLocale,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: DEFAULT_OG_IMAGE_WIDTH,
          height: DEFAULT_OG_IMAGE_HEIGHT,
          alt: SITE_TITLE[lang],
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_TITLE[lang],
      description: SITE_DESCRIPTION[lang],
      images: [DEFAULT_OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon.ico",
    },
  };
}

/** 生成单个页面的 TDK + 社交分享信息 */
export function buildPageMetadata(options: {
  lang: Locale;
  path: string;
  page: PageKey;
  title?: string;
  description?: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const { lang, path, page } = options;
  const seo = PAGE_SEO[lang][page];
  const title = options.title ?? seo.title;
  const description = options.description ?? seo.description;
  const keywords = Array.from(
    new Set([...SITE_KEYWORDS[lang], ...seo.keywords, ...(options.keywords ?? [])])
  );
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_TITLE[lang];
  const locale = lang === "zh" ? "zh_CN" : "en_US";
  const alternateLocale = lang === "zh" ? "en_US" : "zh_CN";
  const url = absoluteUrl(lang, path);

  const openGraph =
    options.type === "article"
      ? {
          type: "article" as const,
          url,
          title: fullTitle,
          description,
          siteName: SITE_NAME,
          locale,
          alternateLocale,
          publishedTime: options.publishedTime,
          modifiedTime: options.modifiedTime ?? options.publishedTime,
          images: [
            {
              url: DEFAULT_OG_IMAGE,
              width: DEFAULT_OG_IMAGE_WIDTH,
              height: DEFAULT_OG_IMAGE_HEIGHT,
              alt: fullTitle,
            },
          ],
        }
      : {
          type: "website" as const,
          url,
          title: fullTitle,
          description,
          siteName: SITE_NAME,
          locale,
          alternateLocale,
          images: [
            {
              url: DEFAULT_OG_IMAGE,
              width: DEFAULT_OG_IMAGE_WIDTH,
              height: DEFAULT_OG_IMAGE_HEIGHT,
              alt: fullTitle,
            },
          ],
        };

  return {
    ...(title ? { title } : {}),
    description,
    keywords,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

/** 全站结构化数据：Person + WebSite */
export function buildSiteJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: SITE_NAME,
        url: SITE_URL,
        jobTitle: lang === "zh" ? "全栈工程师" : "Full-stack Engineer",
        knowsAbout: ["React", "Next.js", "Node.js", "TypeScript", "Vue.js"],
        sameAs: [GITHUB_URL],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_TITLE[lang],
        description: SITE_DESCRIPTION[lang],
        inLanguage: ["en", "zh-CN"],
        publisher: { "@id": `${SITE_URL}/#person` },
      },
    ],
  };
}

/** 序列化 JSON-LD，转义 < 避免被注入执行 */
export function stringifyJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
