import { useState } from 'react';
import { SplitButton } from '@wovenui/react/components/split-button';

const choices = [
  { value: 'csv', label: 'Export CSV' },
  { value: 'xlsx', label: 'Export XLSX' },
  { value: 'template', label: 'Download sample file' },
];

export default function SplitExample() {
  const [last, setLast] = useState('Nothing chosen yet.');

  const runImport = () => {
    setLast('Primary action: Import.');
  };

  const pick = (value: string, close: () => void) => {
    setLast(`Menu action: ${value}.`);
    close();
  };

  return (
    <>
      <SplitButton
        label="Import"
        icon="upload-simple"
        menuLabel="Import and export"
        onClick={runImport}
        menu={(close) => (
          <div role="group" aria-label="Import and export">
            {choices.map((choice, index) => (
              <button
                key={index}
                type="button"
                className="wu-dropdown-item"
                role="menuitem"
                tabIndex={-1}
                onClick={() => pick(choice.value, close)}
              >
                {choice.label}
              </button>
            ))}
          </div>
        )}
      />
      <p className="woven-note">{last}</p>
    </>
  );
}
