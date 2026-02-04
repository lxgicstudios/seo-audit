# 🔍 SEO Audit

[![npm version](https://img.shields.io/npm/v/seo-audit.svg)](https://www.npmjs.com/package/seo-audit)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)

**Comprehensive SEO audit tool for websites.** Check meta tags, headings, images, links. Generate actionable reports. Zero config.

```bash
npx seo-audit example.com
```

---

## 🚀 Quick Start

```bash
# Audit any website
npx seo-audit example.com

# Output as JSON
npx seo-audit example.com --json

# Show all checks (including passed)
npx seo-audit example.com --verbose
```

---

## ✨ Features

### 📊 Comprehensive Analysis

| Category | What We Check |
|----------|--------------|
| **Meta Tags** | Title, description, OG tags, Twitter cards, canonical, robots |
| **Headings** | H1 count, heading hierarchy, proper structure |
| **Images** | Alt text, missing attributes, optimization opportunities |
| **Links** | Internal/external ratio, empty hrefs, nofollow usage |
| **Content** | Word count, reading time, structured data (JSON-LD) |
| **Technical** | HTTPS, viewport, doctype, lang, favicon, manifest |

### 📈 Scoring System

Each category is scored 0-100, with an overall weighted score:

- **80-100**: Excellent ✅
- **60-79**: Needs improvement ⚠️
- **0-59**: Critical issues ❌

### 📝 Actionable Recommendations

Every issue includes a specific recommendation:

```
❌ [Meta] Missing meta description
   → Add a compelling meta description (120-160 characters)
```

---

## 📖 Usage

### CLI

```bash
# Basic audit
npx seo-audit https://example.com

# JSON output (for scripting)
npx seo-audit example.com --json

# Verbose output (show passed checks)
npx seo-audit example.com --verbose

# Custom timeout
npx seo-audit example.com --timeout 60000
```

### Programmatic

```typescript
import { SEOAudit } from 'seo-audit';

const auditor = new SEOAudit();
const result = await auditor.audit('https://example.com');

console.log(`Overall Score: ${result.overallScore}/100`);
console.log(`Issues: ${result.issues.length}`);
console.log(`Warnings: ${result.warnings.length}`);

// Access detailed data
console.log(result.meta.title);
console.log(result.headings.h1Count);
console.log(result.content.wordCount);
```

---

## 📊 Sample Output

```
═══════════════════════════════════════════════════════
  🔍 SEO AUDIT REPORT
═══════════════════════════════════════════════════════

  URL: https://example.com
  Fetched: 2024-01-15T10:30:00.000Z
  Load time: 245ms

  OVERALL SCORE
  ████████████████░░░░ 78/100

  CATEGORY SCORES
  Meta Tags    ███████████████░ 90
  Headings     ████████████░░░░ 75
  Images       ██████████░░░░░░ 60
  Links        █████████████░░░ 80
  Content      ███████████████░ 85
  Technical    ████████████░░░░ 70

  ❌ CRITICAL ISSUES (1)
  ● [Images] 3 image(s) missing alt text
      → Add descriptive alt text to all images

  ⚠️  WARNINGS (2)
  ● [Meta] Title too long (68 chars)
      → Shorten title to under 60 characters
  ● [Technical] Missing HTML lang attribute
      → Add lang attribute to <html> tag (e.g., lang="en")

  QUICK STATS
  ├── Title: Example Domain - Your Complete Guide to...
  ├── H1: Welcome to Example
  ├── Word count: 1,234
  ├── Images: 12 (3 missing alt)
  ├── Links: 45 internal, 8 external
  └── Structured data: Organization, WebPage
```

---

## 🔧 Configuration

### Options

| Option | Description | Default |
|--------|-------------|---------|
| `--json` | Output raw JSON | false |
| `--verbose` | Show passed checks | false |
| `--timeout <ms>` | Request timeout | 30000 |

### Programmatic Options

```typescript
const auditor = new SEOAudit({
  timeout: 60000,
  userAgent: 'MyBot/1.0',
});
```

---

## 📋 What Gets Checked

### Meta Tags
- ✅ Title exists and length (30-60 chars optimal)
- ✅ Meta description exists and length (120-160 chars)
- ✅ Open Graph tags (og:title, og:description, og:image)
- ✅ Twitter Card tags
- ✅ Canonical URL
- ✅ Robots meta tag
- ✅ Viewport meta tag

### Headings
- ✅ Exactly one H1 tag
- ✅ Proper heading hierarchy (no skipping levels)
- ✅ H2 subheadings present

### Images
- ✅ Alt text on all images
- ✅ No empty alt attributes (unless decorative)

### Links
- ✅ Internal linking structure
- ✅ External links present
- ✅ No empty href attributes
- ✅ HTTPS usage

### Content
- ✅ Sufficient word count (300+ recommended)
- ✅ Structured data (JSON-LD schema.org)

### Technical
- ✅ DOCTYPE declaration
- ✅ HTML lang attribute
- ✅ Character encoding (UTF-8)
- ✅ Favicon present
- ✅ Mobile-responsive (viewport)
- ✅ HTTPS enabled

---

## 🤝 Use Cases

### Pre-Launch Checklist
```bash
npx seo-audit https://staging.mysite.com --verbose
```

### CI/CD Integration
```bash
# Fail if score below 70
SCORE=$(npx seo-audit mysite.com --json | jq '.overallScore')
if [ "$SCORE" -lt 70 ]; then exit 1; fi
```

### Competitor Analysis
```bash
npx seo-audit competitor.com --json > competitor-audit.json
```

### Bulk Auditing
```bash
for url in $(cat urls.txt); do
  npx seo-audit "$url" --json >> audits.jsonl
done
```

---

## 📄 License

MIT License - see [LICENSE](./LICENSE)

---

## 🔗 Links

- [GitHub](https://github.com/lxgicstudios/seo-audit)
- [npm](https://www.npmjs.com/package/seo-audit)
- [LXGIC Studios](https://lxgicstudios.com)

---

<p align="center">
  <b>Built by <a href="https://lxgicstudios.com">LXGIC Studios</a></b><br>
  Audit smarter. Rank higher. 🔍
</p>
