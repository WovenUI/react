import { Divider } from '@wovenui/react/components/divider';

export default function VerticalExample() {
  return (
    <div className="woven-row woven-row--full-height">
      <span className="wu-text sm">Start</span>
      <Divider vertical />
      <span className="wu-text sm">End</span>
    </div>
  );
}
