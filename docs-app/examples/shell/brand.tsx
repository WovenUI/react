import { Sidebar } from '@wovenui/react/components/sidebar';
import { SidebarLink } from '@wovenui/react/components/sidebar-link';

export default function BrandExample() {
  return (
    <div className="woven-shell-demo">
      <Sidebar
        label="Brand block demo"
        brand={
          <>
            <svg width="36" height="36" viewBox="0 0 36 36" role="img" aria-label="Acme logo">
              <rect width="36" height="36" rx="8" fill="currentColor" />
            </svg>
            <span className="wu-title sm">Acme</span>
          </>
        }
      >
        <ul className="wu-sidebar-list">
          <li>
            <SidebarLink icon="▤" label="Units" active />
          </li>
        </ul>
      </Sidebar>
    </div>
  );
}
