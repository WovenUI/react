import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';

export default function LoadingExample() {
  const [loading, setLoading] = useState(false);
  const toggle = () => {
    setLoading(!loading);
  };

  return <Button variant="brand" loading={loading} text={loading ? 'Saving' : 'Click to load'} onClick={toggle} />;
}
