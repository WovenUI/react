import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { Topbar } from '@wovenui/react/components/topbar';

export default function TopbarExample() {
  const [toggleCount, setToggleCount] = useState(0);
  const toggleSidebar = () => {
    setToggleCount((value) => value + 1);
  };

  return (
    <Topbar
      onToggle={toggleSidebar}
      userName="Jane Doe"
      userRole="Admin"
      brand={<span className="wu-title sm">UI Kit</span>}
      actions={
        <>
          <span className="wu-text sm muted">Toggled {toggleCount} times</span>
          <Button size="xs" text="Action" />
        </>
      }
    />
  );
}
