import data from '../../generated/components.json';

// Generated doc block data (pnpm run docs) for the reference tables: the one reader of components.json.
export type DocEntry = (typeof data.components)[number];

const byName = new Map<string, DocEntry>(data.components.map((entry) => [entry.name, entry]));

export const docs = {
  list: data.components,
  component: (name: string) => byName.get(name),
};
