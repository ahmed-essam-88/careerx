import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '@/components/markdown-html';

describe('renderMarkdown', () => {
  it('escapes raw html from model output', () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)">');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('renders bold, code, links and lists', () => {
    const html = renderMarkdown('**Strong** and `code`\n\n- one\n- two\n\n[site](https://example.com)');
    expect(html).toContain('<strong>Strong</strong>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain('<li>one</li>');
    expect(html).toContain('href="https://example.com"');
  });

  it('refuses javascript urls', () => {
    const html = renderMarkdown('[click](javascript:alert(1))');
    expect(html).not.toContain('href="javascript:');
  });

  it('renders tables', () => {
    const html = renderMarkdown('| a | b |\n| --- | --- |\n| 1 | 2 |');
    expect(html).toContain('<th>a</th>');
    expect(html).toContain('<td>2</td>');
  });
});
