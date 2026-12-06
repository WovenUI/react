import { useState } from 'react';

const chips = ['Parking', 'Pool', 'Gym', 'Balcony', 'Furnished'];

export default function ChipsExample() {
  const [selected, setSelected] = useState(['Pool']);

  const isSelected = (chip: string) => selected.includes(chip);

  const toggle = (chip: string) => {
    setSelected(selected.includes(chip) ? selected.filter((c) => c !== chip) : [...selected, chip]);
  };

  return (
    <>
      {chips.map((chip, index) => (
        <button
          key={index}
          type="button"
          className="wu-tag"
          aria-pressed={isSelected(chip) ? 'true' : 'false'}
          onClick={() => toggle(chip)}
        >
          {chip}
        </button>
      ))}
    </>
  );
}
