import DOMPurify from 'dompurify';
import { marked } from 'marked';

/**
 * Safely parse markdown to sanitized HTML.
 * Prevents XSS from user-generated or AI-generated content.
 */
export function safeMarkdown(text: string): string {
  const rawHtml = marked.parse(text) as string;
  return DOMPurify.sanitize(rawHtml);
}
