import { useState } from 'react';
import { Button } from '@wovenui/react/components/button';
import { ListItem } from '@wovenui/react/components/list-item';

const units = [
  { id: 'unit-204', name: 'Unit 204, Riverside Tower', tenant: 'Carlos Rivera', rent: '$8,500/mo' },
  { id: 'unit-512', name: 'Unit 512, City Views', tenant: 'Aiko Tanaka', rent: '$11,200/mo' },
  { id: 'unit-118', name: 'Unit 118, Maple Residence', tenant: 'Vacant', rent: '$6,900/mo' },
];

export default function ListItemExample() {
  const [selectedId, setSelectedId] = useState('unit-204');

  return (
    <>
      {units.map((unit, index) => (
        <ListItem
          key={index}
          main={
            <div>
              <p className="wu-text sm">{unit.name}</p>
              <p className="wu-text sm muted">
                {unit.tenant} · {unit.rent}
              </p>
            </div>
          }
          actions={
            <Button
              variant={selectedId === unit.id ? 'brand' : undefined}
              size="sm"
              text={selectedId === unit.id ? 'Selected' : 'Select'}
              onClick={() => setSelectedId(unit.id)}
            />
          }
        />
      ))}
    </>
  );
}
