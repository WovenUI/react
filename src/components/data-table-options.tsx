'use client';

import { Button } from './button';
import { Checkbox } from './checkbox';
import { Icon } from './icon';
import { Popover } from './popover';

export interface DataTableOption {
  key: string;
  name: string;
  visible: boolean;
}

interface DataTableOptionsProps {
  columns: DataTableOption[];
  onToggle: (key: string) => void;
  onReset?: () => void;
  size?: string;
}

// Column picker for DataTable; rendered by the table, not used on its own.
export function DataTableOptions({ columns, onToggle, onReset, size }: DataTableOptionsProps) {
  return (
    <Popover
      title="Columns"
      placement="bottom"
      align="end"
      trigger={(toggle) => (
        <Button variant="subtle" size={size || 'md'} icon="sliders-horizontal" onClick={toggle} data-test-wu-data-table-options="">
          Table options
        </Button>
      )}
      body={
        <>
          <div className="data-table-options" data-test-wu-data-table-columns="">
            {columns.map((option) => (
              <Checkbox
                key={option.key}
                className="wu-dropdown-item"
                label={option.name}
                checked={option.visible}
                onChange={() => onToggle(option.key)}
                data-test-wu-data-table-column-toggle={option.key}
              />
            ))}
          </div>
          {onReset && (
            <>
              <hr className="wu-dropdown-separator" />
              <button type="button" className="wu-dropdown-item" data-test-wu-data-table-reset="" onClick={onReset}>
                <span className="wu-dropdown-icon" aria-hidden="true">
                  <Icon icon="arrow-counter-clockwise" />
                </span>
                <span className="wu-dropdown-label">Reset columns</span>
              </button>
            </>
          )}
        </>
      }
    />
  );
}
