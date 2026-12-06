import { useState } from 'react';
import { Badge } from '@wovenui/react/components/badge';
import { Sidebar } from '@wovenui/react/components/sidebar';
import { SidebarLink } from '@wovenui/react/components/sidebar-link';

export default function SidebarLinks() {
  const [active, setActive] = useState('units');

  return (
    <div className="woven-shell-demo">
      <Sidebar label="Sidebar link demo">
        <ul className="wu-sidebar-list">
          <li>
            <SidebarLink icon="▤" label="Units" active={active === 'units'} onClick={() => setActive('units')} />
          </li>
          <li>
            <details className="wu-sidebar-group" open>
              <summary className="wu-sidebar-toggle">Properties</summary>
              <ul className="wu-sidebar-list">
                <li>
                  <SidebarLink
                    icon="▥"
                    label="Leases"
                    active={active === 'leases'}
                    onClick={() => setActive('leases')}
                  />
                </li>
              </ul>
            </details>
          </li>
          <li>
            <SidebarLink icon="☰" active={active === 'requests'} onClick={() => setActive('requests')}>
              Requests <Badge count variant="danger" value={3} />
            </SidebarLink>
          </li>
        </ul>
      </Sidebar>
    </div>
  );
}
