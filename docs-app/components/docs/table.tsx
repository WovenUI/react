import { docs } from './docs';

type Row = Record<string, unknown>;
interface Column {
  key: string;
  label: string;
  code?: boolean;
}

// Column presets keyed by kind; cells flagged `code` render in a wu-code span.
const ARGS: Column[] = [
  { key: 'name', label: 'Name', code: true },
  { key: 'type', label: 'Type' },
  { key: 'default', label: 'Default', code: true },
  { key: 'description', label: 'Description' },
];
const API: Column[] = [
  { key: 'name', label: 'Member', code: true },
  { key: 'signature', label: 'Signature', code: true },
  { key: 'description', label: 'Description' },
];
const KINDS: Record<string, Column[]> = {
  args: ARGS,
  callbacks: [
    { key: 'name', label: 'Callback', code: true },
    { key: 'signature', label: 'Arguments', code: true },
    { key: 'description', label: 'Description' },
  ],
  blocks: [
    { key: 'name', label: 'Block', code: true },
    { key: 'description', label: 'Description' },
  ],
  classes: [
    { key: 'name', label: 'Class', code: true },
    { key: 'description', label: 'Description' },
  ],
  attributes: [
    { key: 'name', label: 'Attribute', code: true },
    { key: 'type', label: 'Values' },
    { key: 'default', label: 'Default', code: true },
    { key: 'description', label: 'Description' },
  ],
  states: [
    { key: 'name', label: 'State', code: true },
    { key: 'description', label: 'Description' },
  ],
  api: API,
  methods: API,
};

// Backticked spans in generated descriptions render as code.
const parts = (value: unknown) =>
  String(value ?? '')
    .split('`')
    .map((text, index) => ({ text, code: index % 2 === 1 }))
    .filter((part) => part.text);

interface TableProps {
  kind: string;
  // Reads the generated doc block of this component or hook; rows stay for tables that describe no component.
  component?: string;
  rows?: Row[];
}

// Reference table for props, callbacks, blocks, classes and service APIs.
export function Table({ kind, component, rows }: TableProps) {
  const columns = KINDS[kind] ?? ARGS;
  const doc = component ? docs.component(component) : undefined;
  const source: Row[] = component ? ((doc?.[kind as keyof typeof doc] as Row[] | undefined) ?? []) : (rows ?? []);

  return (
    <div
      className="wu-table-scroll woven-doc__table"
      tabIndex={0}
      role="region"
      aria-label="Reference"
      data-test-woven-table={kind}
    >
      <table className="wu-table sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {source.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => {
                const value = row[column.key];
                return (
                  <td key={column.key}>
                    {value ? (
                      column.code ? (
                        <code className="wu-code">{String(value)}</code>
                      ) : (
                        parts(value).map((part, i) =>
                          part.code ? (
                            <code key={i} className="wu-code">
                              {part.text}
                            </code>
                          ) : (
                            part.text
                          ),
                        )
                      )
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
