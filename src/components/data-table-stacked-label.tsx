interface StackedLabelProps {
  column: { name: string; stackedLabel?: boolean };
}

// The kit `wu-table-label`, shown only in `stacked` rows; `stackedLabel: false` skips it.
export function StackedLabel({ column }: StackedLabelProps) {
  if (column.stackedLabel === false) return null;
  return <span className="wu-table-label">{column.name}</span>;
}
