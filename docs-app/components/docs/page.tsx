import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { PageHeader } from '@wovenui/react/components/page-header';

// What the prerender writes into a page's head: the tab title, the description and the share image heading.
export interface PageHead {
  title?: string;
  description?: string;
  heading?: string;
}

// Given only by the prerender (server.tsx); the browser renders without it.
export const PageHeadContext = createContext<PageHead | null>(null);

const tabTitle = (title: string) => `${title} | WovenUI`;

// The title of the browser tab, in the "page | site" order of the Ember docs.
export function usePageTitle(title: string, meta: Omit<PageHead, 'title'> = {}) {
  const head = useContext(PageHeadContext);
  if (head) Object.assign(head, { ...meta, title: tabTitle(title) });
  useEffect(() => {
    document.title = tabTitle(title);
  }, [title]);
}

interface PageProps {
  id: string;
  title: string;
  subtitle?: string;
  // Comma-separated component names, rendered as code chips under the title.
  components?: string;
  pageTitle: string;
  children?: ReactNode;
}

// Documentation page frame for the /docs routes; not part of the shipped kit.
export function Page({ id, title, subtitle, components, pageTitle, children }: PageProps) {
  usePageTitle(pageTitle, { description: subtitle, heading: title });
  const names = String(components ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        bordered
        className="woven-doc__header"
        data-test-woven-doc-header=""
        meta={
          names.length
            ? names.map((name) => (
                <code key={name} className="wu-code" data-test-woven-doc-component="">
                  {name}
                </code>
              ))
            : undefined
        }
      />
      <div className="woven-doc" data-test-woven-doc={id}>
        {children}
      </div>
    </>
  );
}
