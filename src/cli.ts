#!/usr/bin/env node

/**
 * SEO Audit CLI 🔍
 * Comprehensive SEO analysis for websites.
 */

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { SEOAudit, AuditResult, Issue } from './index.js';

const program = new Command();

program
  .name('seo-audit')
  .description('🔍 SEO audit tool. Check meta tags, headings, images, links. Generate actionable reports.')
  .version('1.0.0');

// ============================================
// AUDIT COMMAND (default)
// ============================================

program
  .argument('<url>', 'URL to audit')
  .option('-j, --json', 'Output as JSON')
  .option('-v, --verbose', 'Show all details including passed checks')
  .option('--timeout <ms>', 'Request timeout in milliseconds', '30000')
  .action(async (url: string, options) => {
    const spinner = ora(`Auditing ${url}...`).start();

    try {
      const auditor = new SEOAudit({
        timeout: parseInt(options.timeout, 10),
      });

      const result = await auditor.audit(url);

      spinner.stop();

      if (options.json) {
        console.log(JSON.stringify(result, null, 2));
        return;
      }

      printReport(result, options.verbose);

    } catch (error: any) {
      spinner.fail(`Audit failed: ${error.message}`);
      process.exit(1);
    }
  });

// ============================================
// REPORT PRINTER
// ============================================

function printReport(result: AuditResult, verbose: boolean = false): void {
  console.log();
  console.log(chalk.bold('═══════════════════════════════════════════════════════'));
  console.log(chalk.bold(`  🔍 SEO AUDIT REPORT`));
  console.log(chalk.bold('═══════════════════════════════════════════════════════'));
  console.log();
  console.log(chalk.dim(`  URL: ${result.url}`));
  console.log(chalk.dim(`  Fetched: ${result.fetchedAt}`));
  console.log(chalk.dim(`  Load time: ${result.loadTimeMs}ms`));
  console.log();

  // Overall score
  const scoreColor = result.overallScore >= 80 ? chalk.green :
                     result.overallScore >= 60 ? chalk.yellow : chalk.red;
  
  console.log(chalk.bold('  OVERALL SCORE'));
  console.log(`  ${scoreColor(getScoreBar(result.overallScore))} ${scoreColor(result.overallScore + '/100')}`);
  console.log();

  // Category scores
  console.log(chalk.bold('  CATEGORY SCORES'));
  printScoreRow('Meta Tags', result.metaScore);
  printScoreRow('Headings', result.headingsScore);
  printScoreRow('Images', result.imagesScore);
  printScoreRow('Links', result.linksScore);
  printScoreRow('Content', result.contentScore);
  printScoreRow('Technical', result.technicalScore);
  console.log();

  // Issues
  if (result.issues.length > 0) {
    console.log(chalk.bold.red(`  ❌ CRITICAL ISSUES (${result.issues.length})`));
    result.issues.forEach(issue => printIssue(issue));
    console.log();
  }

  // Warnings
  if (result.warnings.length > 0) {
    console.log(chalk.bold.yellow(`  ⚠️  WARNINGS (${result.warnings.length})`));
    result.warnings.forEach(issue => printIssue(issue));
    console.log();
  }

  // Passed (only in verbose mode)
  if (verbose && result.passed.length > 0) {
    console.log(chalk.bold.green(`  ✅ PASSED (${result.passed.length})`));
    result.passed.forEach(issue => printIssue(issue));
    console.log();
  }

  // Quick stats
  console.log(chalk.bold('  QUICK STATS'));
  console.log(chalk.dim(`  ├── Title: ${result.meta.title?.slice(0, 50) || '(missing)'}${result.meta.title && result.meta.title.length > 50 ? '...' : ''}`));
  console.log(chalk.dim(`  ├── H1: ${result.headings.h1Text[0]?.slice(0, 50) || '(missing)'}${result.headings.h1Text[0]?.length > 50 ? '...' : ''}`));
  console.log(chalk.dim(`  ├── Word count: ${result.content.wordCount}`));
  console.log(chalk.dim(`  ├── Images: ${result.images.total} (${result.images.withoutAlt} missing alt)`));
  console.log(chalk.dim(`  ├── Links: ${result.links.internal} internal, ${result.links.external} external`));
  console.log(chalk.dim(`  └── Structured data: ${result.content.hasStructuredData ? result.content.structuredDataTypes.join(', ') : 'none'}`));
  console.log();

  // Summary
  const totalIssues = result.issues.length + result.warnings.length;
  if (totalIssues === 0) {
    console.log(chalk.green('  ✨ No issues found! Great job.'));
  } else {
    console.log(chalk.dim(`  Found ${result.issues.length} critical issue(s) and ${result.warnings.length} warning(s).`));
    console.log(chalk.dim('  Run with --verbose to see all checks.'));
  }
  console.log();
}

function printScoreRow(label: string, score: number): void {
  const color = score >= 80 ? chalk.green : score >= 60 ? chalk.yellow : chalk.red;
  const bar = getScoreBar(score, 15);
  console.log(`  ${label.padEnd(12)} ${color(bar)} ${color(score.toString().padStart(3))}`);
}

function getScoreBar(score: number, width: number = 20): string {
  const filled = Math.round((score / 100) * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

function printIssue(issue: Issue): void {
  const icon = issue.severity === 'error' ? chalk.red('●') :
               issue.severity === 'warning' ? chalk.yellow('●') :
               issue.severity === 'pass' ? chalk.green('●') : chalk.blue('●');
  
  console.log(`  ${icon} ${chalk.dim(`[${issue.category}]`)} ${issue.message}`);
  
  if (issue.details) {
    console.log(chalk.dim(`      Details: ${issue.details.slice(0, 100)}${issue.details.length > 100 ? '...' : ''}`));
  }
  
  if (issue.recommendation && issue.severity !== 'pass') {
    console.log(chalk.cyan(`      → ${issue.recommendation}`));
  }
}

program.parse();
