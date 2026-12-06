// Shared by the Cell* components: what DataTable passes to a column's `cell`.
export interface CellColumn {
  name?: string;
  valuePath?: string;
  cellArgs?: Record<string, unknown>;
}

export interface CellBaseProps {
  value?: unknown;
  row?: object;
  column?: CellColumn;
}

// Ember's `(or (eq v null) (eq v undefined) (eq v ""))`: zero and false are values.
export function isBlank(value: unknown): value is null | undefined | '' {
  return value === null || value === undefined || value === '';
}

export function cellArg(column: CellColumn | undefined, key: string): unknown {
  return column?.cellArgs?.[key];
}
