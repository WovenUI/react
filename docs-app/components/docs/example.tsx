import type { ComponentType, ReactNode } from 'react';
// Expressive Code CSS and copy-button script, once for every listing (highlight.mjs).
import 'virtual:highlight/styles.css';
import 'virtual:highlight/script.js';

const LAYOUTS = ['row', 'stack', 'block'];

// One file per example: the module is the preview, its highlighted source is the code.
const key = (path: string) => path.slice('../../examples/'.length).replace(/\.\w+$/, '');
const index = <T,>(modules: Record<string, T>) =>
  Object.fromEntries(Object.entries(modules).map(([path, value]) => [key(path), value]));
const modules = index(import.meta.glob<{ default: ComponentType }>('../../examples/**/*.tsx', { eager: true }));
const sources = index(
  import.meta.glob<string>('../../examples/**/*.{tsx,ts,jsx,scss,css,html}', {
    eager: true,
    query: '?highlight',
    import: 'default',
  }),
);

// The build-time Expressive Code markup of one example file.
export function Listing({ example }: { example: string }) {
  const html = sources[example];
  return html ? <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

interface ExampleProps {
  example?: string;
  title?: string;
  note?: ReactNode;
  layout?: string;
  code?: string;
  // Preview content for an example file with no module (styles, markup).
  children?: ReactNode;
}

// Live preview followed by its source; not part of the shipped kit.
export function Example({ example, title, note, layout, code, children }: ExampleProps) {
  const Preview = example ? modules[example]?.default : undefined;
  const listing = example ? sources[example] : undefined;
  const hasCode = Boolean(listing ?? code);
  const previewClasses = [
    'woven-example__preview',
    `m-${layout && LAYOUTS.includes(layout) ? layout : 'row'}`,
    hasCode && 'has-code',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="woven-example" data-test-woven-example="">
      {title && <h3 className="woven-subtitle">{title}</h3>}
      {note && <p className="woven-note">{note}</p>}
      <div className={previewClasses} data-test-woven-example-preview="">
        {Preview ? <Preview /> : children}
      </div>
      {listing ? (
        <Listing example={example!} />
      ) : code ? (
        <div className="wu-code-block woven-example__code">
          <pre className="wu-code-block__content" data-test-woven-example-code="">
            {code}
          </pre>
        </div>
      ) : null}
    </div>
  );
}
