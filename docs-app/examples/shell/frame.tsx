import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Sidebar } from '@wovenui/react/components/sidebar';
import { SidebarLink } from '@wovenui/react/components/sidebar-link';
import { Topbar } from '@wovenui/react/components/topbar';

const links = [
  { id: 'units', icon: '▤', label: 'Units' },
  { id: 'leases', icon: '▥', label: 'Leases' },
  { id: 'tenants', icon: '☺', label: 'Tenants' },
];

export default function ShellFrame() {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('units');

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  const toggleOpen = () => {
    setOpen(!open);
  };

  const closeSidebar = () => {
    setOpen(false);
  };

  const pick = (id: string) => {
    setActive(id);
    setOpen(false);
  };

  return (
    <>
      <div className="woven-shell-demo">
        <Sidebar
          label="Demo"
          collapsed={collapsed}
          animated
          open={open}
          dismissible
          onDismiss={closeSidebar}
          brandTitle="WovenUI"
          brandSubtitle="React kit"
          footer={<span className="wu-text sm muted">{links.length} pages</span>}
        >
          <div className="wu-sidebar-section">
            <p className="wu-sidebar-heading">Property</p>
            <ul className="wu-sidebar-list">
              {links.map((link, index) => (
                <li key={index}>
                  <SidebarLink
                    icon={link.icon}
                    label={link.label}
                    active={active === link.id}
                    onClick={() => pick(link.id)}
                  />
                </li>
              ))}
            </ul>
          </div>
        </Sidebar>
        <div className="woven-shell-demo__main">
          <Topbar brand="Property" onToggle={toggleOpen} />
          <p className="woven-shell-demo__body wu-text sm muted">Current page: {active}</p>
        </div>
      </div>
      <div className="flex wrap x-center gap-3">
        <Button size="sm" text="Toggle the collapsed rail" onClick={toggleCollapsed} />
        <Button size="sm" text="Toggle mobile sidebar" onClick={toggleOpen} />
        <span className="wu-text sm muted">
          Collapsed: {collapsed}, open: {open}
        </span>
      </div>
    </>
  );
}
