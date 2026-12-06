import type { ReactNode } from 'react';

// One titled section of a docs page; the id is its in-page anchor.
export function Section({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <section className="woven-section" id={id} data-test-woven-section={id}>
      <h2 className="woven-section__title">{title}</h2>
      {children}
    </section>
  );
}
