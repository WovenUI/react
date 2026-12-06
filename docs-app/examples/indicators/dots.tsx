import { Dot } from '@wovenui/react/components/dot';

export default function DotsExample() {
  return (
    <>
      <span className="woven-row">
        <Dot aria-hidden="true" />
        <span className="wu-text sm">Default</span>
      </span>
      <span className="woven-row">
        <Dot variant="brand" aria-hidden="true" />
        <span className="wu-text sm">Brand</span>
      </span>
      <span className="woven-row">
        <Dot variant="success" aria-hidden="true" />
        <span className="wu-text sm">Success</span>
      </span>
      <span className="woven-row">
        <Dot variant="warning" aria-hidden="true" />
        <span className="wu-text sm">Warning</span>
      </span>
      <span className="woven-row">
        <Dot variant="danger" aria-hidden="true" />
        <span className="wu-text sm">Danger</span>
      </span>
      <span className="woven-row">
        <Dot variant="info" aria-hidden="true" />
        <span className="wu-text sm">Info</span>
      </span>
    </>
  );
}
