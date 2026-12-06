import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@wovenui/react/components/button';
import { Dropdown } from '@wovenui/react/components/dropdown';

const sortChoices = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'rent', label: 'Highest rent' },
];

export default function MenuBlockExample() {
  const [sortOrder, setSortOrder] = useState('newest');
  const [openCount, setOpenCount] = useState(0);
  const noteOpen = () => {
    setOpenCount((value) => value + 1);
  };

  return (
    <>
      <Dropdown
        onOpen={noteOpen}
        trigger={(toggle, isOpen) => (
          <Button
            text="Sort"
            onClick={toggle}
            className="caret"
            aria-haspopup="menu"
            aria-expanded={isOpen ? 'true' : 'false'}
          />
        )}
        menu={(close) => (
          <div role="group" aria-label="Sort">
            {sortChoices.map((choice, index) => (
              <button
                key={index}
                type="button"
                className="wu-dropdown-item"
                role="menuitemradio"
                aria-checked={sortOrder === choice.value ? 'true' : 'false'}
                tabIndex={-1}
                onClick={() => setSortOrder(choice.value)}
              >
                {choice.label}
              </button>
            ))}
            <hr className="wu-dropdown-separator" />
            <Link to="/docs/" className="wu-dropdown-item" role="menuitem" tabIndex={-1}>
              Overview page
            </Link>
            <button type="button" className="wu-dropdown-item" role="menuitem" tabIndex={-1} onClick={close}>
              Close
            </button>
          </div>
        )}
      />
      <span className="wu-text sm muted">
        Sort: {sortOrder}, opened {openCount} times
      </span>
    </>
  );
}
