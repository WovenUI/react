import { Link } from 'react-router';
import { version } from '../../../package.json';
import { docsPath, type NavItem } from '../../nav';

// Foot of a docs page, as Starlight's footer on wovenui.com: previous and next pages, then the source links.
const SOURCE = [
  { label: 'React on GitHub', href: 'https://github.com/WovenUI/react' },
  { label: 'Components on GitHub', href: 'https://github.com/WovenUI/components' },
  { label: '@wovenui/react', href: 'https://www.npmjs.com/package/@wovenui/react' },
  { label: '@wovenui/components', href: 'https://www.npmjs.com/package/@wovenui/components' },
];

export function DocsFooter({ previous, next }: { previous?: NavItem | null; next?: NavItem | null }) {
  return (
    <footer className="docs-footer">
      {(previous || next) && (
        <nav className="pagination-links" aria-label="Pages">
          {previous && (
            <Link to={docsPath(previous.path)} rel="prev">
              <span>Previous</span>
              <span className="link-title">{previous.label}</span>
            </Link>
          )}
          {next && (
            <Link to={docsPath(next.path)} rel="next">
              <span>Next</span>
              <span className="link-title">{next.label}</span>
            </Link>
          )}
        </nav>
      )}
      <nav className="docs-source-links" aria-label="Source">
        <span>React {version}</span>
        {SOURCE.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
