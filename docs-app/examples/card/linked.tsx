import { Card } from '@wovenui/react/components/card';
import { Button } from '@wovenui/react/components/button';

export default function LinkedExample() {
  return (
    <Card
      body={
        <>
          <h3 className="wu-card-title">
            <a className="wu-card-link" href="#card-slots">
              Riverside Tower
            </a>
          </h3>
          <p className="wu-text sm muted">The whole card is one link target.</p>
        </>
      }
      footer={<Button size="sm" text="Save to shortlist" />}
    />
  );
}
