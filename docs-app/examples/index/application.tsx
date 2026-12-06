import type { ReactNode } from 'react';
import { WovenProvider } from '@wovenui/react/components/woven-provider';

// The root of the app. WovenProvider creates the services, then renders the four hosts after your content:
// ToastRegion, LayerHost, TooltipHost and DialogHost.
export default function Root({ children }: { children?: ReactNode }) {
  return <WovenProvider>{children}</WovenProvider>;
}
