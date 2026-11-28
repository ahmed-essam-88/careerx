import { renderMarkdown } from './markdown-html';

export function Markdown({ text }: { text: string }) {
  return <div className="prose-ai text-sm text-slate-700" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />;
}
