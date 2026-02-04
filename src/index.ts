/**
 * SEO Audit 🔍
 * Comprehensive SEO analysis for websites.
 * Check meta tags, headings, images, links. Generate actionable reports.
 */

import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import { URL } from 'url';

// ============================================
// TYPES
// ============================================

export interface AuditResult {
  url: string;
  fetchedAt: string;
  statusCode: number;
  loadTimeMs: number;
  
  // Scores (0-100)
  overallScore: number;
  metaScore: number;
  headingsScore: number;
  imagesScore: number;
  linksScore: number;
  contentScore: number;
  technicalScore: number;
  
  // Detailed findings
  meta: MetaAudit;
  headings: HeadingsAudit;
  images: ImagesAudit;
  links: LinksAudit;
  content: ContentAudit;
  technical: TechnicalAudit;
  
  // Issues
  issues: Issue[];
  warnings: Issue[];
  passed: Issue[];
}

export interface Issue {
  category: string;
  severity: 'error' | 'warning' | 'info' | 'pass';
  message: string;
  details?: string;
  recommendation?: string;
}

export interface MetaAudit {
  title: string | null;
  titleLength: number;
  description: string | null;
  descriptionLength: number;
  canonical: string | null;
  robots: string | null;
  viewport: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  twitterCard: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage: string | null;
}

export interface HeadingsAudit {
  h1Count: number;
  h1Text: string[];
  h2Count: number;
  h3Count: number;
  h4Count: number;
  h5Count: number;
  h6Count: number;
  hierarchy: { level: number; text: string }[];
  hasProperHierarchy: boolean;
}

export interface ImagesAudit {
  total: number;
  withAlt: number;
  withoutAlt: number;
  withEmptyAlt: number;
  missingAltImages: string[];
  largeSrcImages: string[];
}

export interface LinksAudit {
  internal: number;
  external: number;
  nofollow: number;
  broken: string[];
  emptyHref: number;
  hasHttpsRedirect: boolean;
}

export interface ContentAudit {
  wordCount: number;
  paragraphCount: number;
  avgWordsPerParagraph: number;
  readingTimeMinutes: number;
  hasStructuredData: boolean;
  structuredDataTypes: string[];
}

export interface TechnicalAudit {
  hasDoctype: boolean;
  htmlLang: string | null;
  charset: string | null;
  hasFavicon: boolean;
  hasAppleTouchIcon: boolean;
  hasManifest: boolean;
  hasServiceWorker: boolean;
  isResponsive: boolean;
  usesHttps: boolean;
}

// ============================================
// MAIN CLASS
// ============================================

export class SEOAudit {
  private timeout: number;
  private userAgent: string;

  constructor(options: { timeout?: number; userAgent?: string } = {}) {
    this.timeout = options.timeout || 30000;
    this.userAgent = options.userAgent || 'SEOAudit/1.0 (+https://github.com/lxgicstudios/seo-audit)';
  }

  /**
   * Run a full SEO audit on a URL
   */
  async audit(url: string): Promise<AuditResult> {
    const startTime = Date.now();
    
    // Normalize URL
    if (!url.startsWith('http')) {
      url = `https://${url}`;
    }
    
    // Fetch page with timeout using AbortController
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);
    
    const response = await fetch(url, {
      headers: { 'User-Agent': this.userAgent },
      redirect: 'follow',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    const html = await response.text();
    const loadTimeMs = Date.now() - startTime;
    const $ = cheerio.load(html);
    const baseUrl = new URL(url);
    
    // Run all audits
    const meta = this.auditMeta($);
    const headings = this.auditHeadings($);
    const images = this.auditImages($, baseUrl);
    const links = this.auditLinks($, baseUrl);
    const content = this.auditContent($);
    const technical = this.auditTechnical($, url);
    
    // Calculate scores
    const metaScore = this.calculateMetaScore(meta);
    const headingsScore = this.calculateHeadingsScore(headings);
    const imagesScore = this.calculateImagesScore(images);
    const linksScore = this.calculateLinksScore(links);
    const contentScore = this.calculateContentScore(content);
    const technicalScore = this.calculateTechnicalScore(technical);
    
    const overallScore = Math.round(
      (metaScore * 0.25) +
      (headingsScore * 0.15) +
      (imagesScore * 0.15) +
      (linksScore * 0.15) +
      (contentScore * 0.15) +
      (technicalScore * 0.15)
    );
    
    // Generate issues
    const { issues, warnings, passed } = this.generateIssues(
      meta, headings, images, links, content, technical
    );
    
    return {
      url,
      fetchedAt: new Date().toISOString(),
      statusCode: response.status,
      loadTimeMs,
      overallScore,
      metaScore,
      headingsScore,
      imagesScore,
      linksScore,
      contentScore,
      technicalScore,
      meta,
      headings,
      images,
      links,
      content,
      technical,
      issues,
      warnings,
      passed,
    };
  }

  // ============================================
  // AUDIT METHODS
  // ============================================

  private auditMeta($: cheerio.CheerioAPI): MetaAudit {
    const title = $('title').text() || null;
    const description = $('meta[name="description"]').attr('content') || null;
    
    return {
      title,
      titleLength: title?.length || 0,
      description,
      descriptionLength: description?.length || 0,
      canonical: $('link[rel="canonical"]').attr('href') || null,
      robots: $('meta[name="robots"]').attr('content') || null,
      viewport: $('meta[name="viewport"]').attr('content') || null,
      ogTitle: $('meta[property="og:title"]').attr('content') || null,
      ogDescription: $('meta[property="og:description"]').attr('content') || null,
      ogImage: $('meta[property="og:image"]').attr('content') || null,
      twitterCard: $('meta[name="twitter:card"]').attr('content') || null,
      twitterTitle: $('meta[name="twitter:title"]').attr('content') || null,
      twitterDescription: $('meta[name="twitter:description"]').attr('content') || null,
      twitterImage: $('meta[name="twitter:image"]').attr('content') || null,
    };
  }

  private auditHeadings($: cheerio.CheerioAPI): HeadingsAudit {
    const h1Elements = $('h1');
    const h1Text: string[] = [];
    h1Elements.each((_, el) => {
      h1Text.push($(el).text().trim());
    });
    
    const hierarchy: { level: number; text: string }[] = [];
    $('h1, h2, h3, h4, h5, h6').each((_, el) => {
      const tag = el.tagName.toLowerCase();
      const level = parseInt(tag[1], 10);
      hierarchy.push({ level, text: $(el).text().trim().slice(0, 100) });
    });
    
    // Check for proper hierarchy (no skipping levels)
    let hasProperHierarchy = true;
    let lastLevel = 0;
    for (const h of hierarchy) {
      if (h.level > lastLevel + 1 && lastLevel !== 0) {
        hasProperHierarchy = false;
        break;
      }
      lastLevel = h.level;
    }
    
    return {
      h1Count: h1Elements.length,
      h1Text,
      h2Count: $('h2').length,
      h3Count: $('h3').length,
      h4Count: $('h4').length,
      h5Count: $('h5').length,
      h6Count: $('h6').length,
      hierarchy,
      hasProperHierarchy,
    };
  }

  private auditImages($: cheerio.CheerioAPI, baseUrl: URL): ImagesAudit {
    const images = $('img');
    const missingAltImages: string[] = [];
    const largeSrcImages: string[] = [];
    let withAlt = 0;
    let withoutAlt = 0;
    let withEmptyAlt = 0;
    
    images.each((_, el) => {
      const $img = $(el);
      const alt = $img.attr('alt');
      const src = $img.attr('src') || '';
      
      if (alt === undefined) {
        withoutAlt++;
        missingAltImages.push(src.slice(0, 100));
      } else if (alt === '') {
        withEmptyAlt++;
      } else {
        withAlt++;
      }
      
      // Check for potentially large images (no srcset, large dimensions)
      const width = parseInt($img.attr('width') || '0', 10);
      const height = parseInt($img.attr('height') || '0', 10);
      if ((width > 1000 || height > 1000) && !$img.attr('srcset')) {
        largeSrcImages.push(src.slice(0, 100));
      }
    });
    
    return {
      total: images.length,
      withAlt,
      withoutAlt,
      withEmptyAlt,
      missingAltImages: missingAltImages.slice(0, 10),
      largeSrcImages: largeSrcImages.slice(0, 10),
    };
  }

  private auditLinks($: cheerio.CheerioAPI, baseUrl: URL): LinksAudit {
    const links = $('a[href]');
    let internal = 0;
    let external = 0;
    let nofollow = 0;
    let emptyHref = 0;
    
    links.each((_, el) => {
      const $link = $(el);
      const href = $link.attr('href') || '';
      const rel = $link.attr('rel') || '';
      
      if (!href || href === '#' || href.startsWith('javascript:')) {
        emptyHref++;
        return;
      }
      
      try {
        const linkUrl = new URL(href, baseUrl);
        if (linkUrl.hostname === baseUrl.hostname) {
          internal++;
        } else {
          external++;
        }
      } catch {
        internal++; // Relative URL
      }
      
      if (rel.includes('nofollow')) {
        nofollow++;
      }
    });
    
    return {
      internal,
      external,
      nofollow,
      broken: [], // Would require async checking
      emptyHref,
      hasHttpsRedirect: baseUrl.protocol === 'https:',
    };
  }

  private auditContent($: cheerio.CheerioAPI): ContentAudit {
    // Get text content (excluding scripts, styles)
    $('script, style, noscript').remove();
    const text = $('body').text().replace(/\s+/g, ' ').trim();
    const words = text.split(/\s+/).filter(w => w.length > 0);
    
    const paragraphs = $('p');
    const paragraphCount = paragraphs.length;
    
    // Check for structured data
    const structuredDataTypes: string[] = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const json = JSON.parse($(el).html() || '{}');
        if (json['@type']) {
          structuredDataTypes.push(json['@type']);
        }
      } catch {}
    });
    
    return {
      wordCount: words.length,
      paragraphCount,
      avgWordsPerParagraph: paragraphCount > 0 ? Math.round(words.length / paragraphCount) : 0,
      readingTimeMinutes: Math.ceil(words.length / 200),
      hasStructuredData: structuredDataTypes.length > 0,
      structuredDataTypes,
    };
  }

  private auditTechnical($: cheerio.CheerioAPI, url: string): TechnicalAudit {
    const html = $.html();
    
    return {
      hasDoctype: html.toLowerCase().includes('<!doctype'),
      htmlLang: $('html').attr('lang') || null,
      charset: $('meta[charset]').attr('charset') || 
               $('meta[http-equiv="Content-Type"]').attr('content')?.match(/charset=([^;]+)/)?.[1] || null,
      hasFavicon: $('link[rel*="icon"]').length > 0,
      hasAppleTouchIcon: $('link[rel="apple-touch-icon"]').length > 0,
      hasManifest: $('link[rel="manifest"]').length > 0,
      hasServiceWorker: html.includes('serviceWorker') || html.includes('service-worker'),
      isResponsive: $('meta[name="viewport"]').length > 0,
      usesHttps: url.startsWith('https'),
    };
  }

  // ============================================
  // SCORING METHODS
  // ============================================

  private calculateMetaScore(meta: MetaAudit): number {
    let score = 0;
    const maxScore = 100;
    
    // Title (25 points)
    if (meta.title) {
      score += 15;
      if (meta.titleLength >= 30 && meta.titleLength <= 60) score += 10;
      else if (meta.titleLength > 0) score += 5;
    }
    
    // Description (25 points)
    if (meta.description) {
      score += 15;
      if (meta.descriptionLength >= 120 && meta.descriptionLength <= 160) score += 10;
      else if (meta.descriptionLength > 0) score += 5;
    }
    
    // Open Graph (25 points)
    if (meta.ogTitle) score += 8;
    if (meta.ogDescription) score += 8;
    if (meta.ogImage) score += 9;
    
    // Other (25 points)
    if (meta.canonical) score += 10;
    if (meta.viewport) score += 10;
    if (meta.robots !== 'noindex') score += 5;
    
    return Math.min(score, maxScore);
  }

  private calculateHeadingsScore(headings: HeadingsAudit): number {
    let score = 0;
    
    // H1 (40 points)
    if (headings.h1Count === 1) score += 40;
    else if (headings.h1Count > 1) score += 20;
    
    // Hierarchy (30 points)
    if (headings.hasProperHierarchy) score += 30;
    else score += 10;
    
    // H2s exist (20 points)
    if (headings.h2Count > 0) score += 20;
    
    // Good structure (10 points)
    if (headings.h2Count >= 2 && headings.h3Count >= 1) score += 10;
    
    return Math.min(score, 100);
  }

  private calculateImagesScore(images: ImagesAudit): number {
    if (images.total === 0) return 100; // No images to audit
    
    const altRatio = images.withAlt / images.total;
    return Math.round(altRatio * 100);
  }

  private calculateLinksScore(links: LinksAudit): number {
    let score = 70; // Base score
    
    if (links.internal > 0) score += 10;
    if (links.external > 0) score += 10;
    if (links.hasHttpsRedirect) score += 10;
    if (links.emptyHref === 0) score += 5;
    else score -= Math.min(links.emptyHref * 2, 20);
    
    return Math.max(0, Math.min(score, 100));
  }

  private calculateContentScore(content: ContentAudit): number {
    let score = 0;
    
    // Word count (40 points)
    if (content.wordCount >= 1000) score += 40;
    else if (content.wordCount >= 500) score += 30;
    else if (content.wordCount >= 300) score += 20;
    else if (content.wordCount >= 100) score += 10;
    
    // Paragraphs (20 points)
    if (content.paragraphCount >= 5) score += 20;
    else if (content.paragraphCount >= 3) score += 10;
    
    // Structured data (40 points)
    if (content.hasStructuredData) score += 40;
    
    return Math.min(score, 100);
  }

  private calculateTechnicalScore(technical: TechnicalAudit): number {
    let score = 0;
    
    if (technical.hasDoctype) score += 15;
    if (technical.htmlLang) score += 15;
    if (technical.charset) score += 10;
    if (technical.hasFavicon) score += 10;
    if (technical.isResponsive) score += 20;
    if (technical.usesHttps) score += 20;
    if (technical.hasManifest) score += 5;
    if (technical.hasAppleTouchIcon) score += 5;
    
    return Math.min(score, 100);
  }

  // ============================================
  // ISSUE GENERATION
  // ============================================

  private generateIssues(
    meta: MetaAudit,
    headings: HeadingsAudit,
    images: ImagesAudit,
    links: LinksAudit,
    content: ContentAudit,
    technical: TechnicalAudit
  ): { issues: Issue[]; warnings: Issue[]; passed: Issue[] } {
    const issues: Issue[] = [];
    const warnings: Issue[] = [];
    const passed: Issue[] = [];
    
    // Meta issues
    if (!meta.title) {
      issues.push({
        category: 'Meta',
        severity: 'error',
        message: 'Missing page title',
        recommendation: 'Add a unique, descriptive title tag (30-60 characters)',
      });
    } else if (meta.titleLength < 30) {
      warnings.push({
        category: 'Meta',
        severity: 'warning',
        message: `Title too short (${meta.titleLength} chars)`,
        recommendation: 'Expand title to 30-60 characters',
      });
    } else if (meta.titleLength > 60) {
      warnings.push({
        category: 'Meta',
        severity: 'warning',
        message: `Title too long (${meta.titleLength} chars)`,
        recommendation: 'Shorten title to under 60 characters',
      });
    } else {
      passed.push({
        category: 'Meta',
        severity: 'pass',
        message: 'Title length is optimal',
      });
    }
    
    if (!meta.description) {
      issues.push({
        category: 'Meta',
        severity: 'error',
        message: 'Missing meta description',
        recommendation: 'Add a compelling meta description (120-160 characters)',
      });
    } else if (meta.descriptionLength < 120) {
      warnings.push({
        category: 'Meta',
        severity: 'warning',
        message: `Meta description too short (${meta.descriptionLength} chars)`,
        recommendation: 'Expand to 120-160 characters',
      });
    } else if (meta.descriptionLength > 160) {
      warnings.push({
        category: 'Meta',
        severity: 'warning',
        message: `Meta description too long (${meta.descriptionLength} chars)`,
        recommendation: 'Shorten to under 160 characters',
      });
    } else {
      passed.push({
        category: 'Meta',
        severity: 'pass',
        message: 'Meta description length is optimal',
      });
    }
    
    if (!meta.ogTitle || !meta.ogDescription || !meta.ogImage) {
      warnings.push({
        category: 'Meta',
        severity: 'warning',
        message: 'Missing Open Graph tags',
        recommendation: 'Add og:title, og:description, and og:image for better social sharing',
      });
    } else {
      passed.push({
        category: 'Meta',
        severity: 'pass',
        message: 'Open Graph tags present',
      });
    }
    
    // Headings issues
    if (headings.h1Count === 0) {
      issues.push({
        category: 'Headings',
        severity: 'error',
        message: 'Missing H1 heading',
        recommendation: 'Add exactly one H1 tag with your main keyword',
      });
    } else if (headings.h1Count > 1) {
      warnings.push({
        category: 'Headings',
        severity: 'warning',
        message: `Multiple H1 tags found (${headings.h1Count})`,
        recommendation: 'Use only one H1 per page',
      });
    } else {
      passed.push({
        category: 'Headings',
        severity: 'pass',
        message: 'Single H1 tag present',
      });
    }
    
    if (!headings.hasProperHierarchy) {
      warnings.push({
        category: 'Headings',
        severity: 'warning',
        message: 'Heading hierarchy skips levels',
        recommendation: 'Use headings in order (H1 → H2 → H3) without skipping',
      });
    }
    
    // Images issues
    if (images.withoutAlt > 0) {
      issues.push({
        category: 'Images',
        severity: 'error',
        message: `${images.withoutAlt} image(s) missing alt text`,
        details: images.missingAltImages.join(', '),
        recommendation: 'Add descriptive alt text to all images',
      });
    } else if (images.total > 0) {
      passed.push({
        category: 'Images',
        severity: 'pass',
        message: 'All images have alt text',
      });
    }
    
    // Links issues
    if (links.emptyHref > 0) {
      warnings.push({
        category: 'Links',
        severity: 'warning',
        message: `${links.emptyHref} link(s) with empty or invalid href`,
        recommendation: 'Remove or fix links with empty href attributes',
      });
    }
    
    if (links.internal === 0) {
      warnings.push({
        category: 'Links',
        severity: 'warning',
        message: 'No internal links found',
        recommendation: 'Add internal links to improve site navigation',
      });
    }
    
    // Content issues
    if (content.wordCount < 300) {
      warnings.push({
        category: 'Content',
        severity: 'warning',
        message: `Thin content (${content.wordCount} words)`,
        recommendation: 'Aim for at least 300-500 words for better SEO',
      });
    } else {
      passed.push({
        category: 'Content',
        severity: 'pass',
        message: `Good content length (${content.wordCount} words)`,
      });
    }
    
    if (!content.hasStructuredData) {
      warnings.push({
        category: 'Content',
        severity: 'warning',
        message: 'No structured data (JSON-LD) found',
        recommendation: 'Add schema.org structured data for rich snippets',
      });
    } else {
      passed.push({
        category: 'Content',
        severity: 'pass',
        message: `Structured data present: ${content.structuredDataTypes.join(', ')}`,
      });
    }
    
    // Technical issues
    if (!technical.usesHttps) {
      issues.push({
        category: 'Technical',
        severity: 'error',
        message: 'Site not using HTTPS',
        recommendation: 'Enable HTTPS for security and SEO benefits',
      });
    } else {
      passed.push({
        category: 'Technical',
        severity: 'pass',
        message: 'HTTPS enabled',
      });
    }
    
    if (!technical.isResponsive) {
      issues.push({
        category: 'Technical',
        severity: 'error',
        message: 'Missing viewport meta tag',
        recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">',
      });
    } else {
      passed.push({
        category: 'Technical',
        severity: 'pass',
        message: 'Viewport configured for mobile',
      });
    }
    
    if (!technical.htmlLang) {
      warnings.push({
        category: 'Technical',
        severity: 'warning',
        message: 'Missing HTML lang attribute',
        recommendation: 'Add lang attribute to <html> tag (e.g., lang="en")',
      });
    }
    
    if (!technical.hasFavicon) {
      warnings.push({
        category: 'Technical',
        severity: 'warning',
        message: 'Missing favicon',
        recommendation: 'Add a favicon for better branding',
      });
    }
    
    return { issues, warnings, passed };
  }
}

export default SEOAudit;
