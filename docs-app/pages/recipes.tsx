import { Outlet } from 'react-router';
import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Alert } from '@wovenui/react/components/alert';
import { Text } from '@wovenui/react/components/text';
import { CellText } from '@wovenui/react/components/cell-text';
import { CellMuted } from '@wovenui/react/components/cell-muted';
import { CellLink } from '@wovenui/react/components/cell-link';
import { CellPerson } from '@wovenui/react/components/cell-person';
import { CellTag } from '@wovenui/react/components/cell-tag';
import { CellNumber } from '@wovenui/react/components/cell-number';
import { CellEmpty } from '@wovenui/react/components/cell-empty';

export default function RecipesPage() {
  return (
    <Page
      pageTitle="React page recipes"
      id="recipes"
      title="Page recipes"
      subtitle="List and detail page recipes with the declared table cells."
      components="ListPage, DetailPage, Cell*"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">ListPage</code> and <code className="wu-code">DetailPage</code> are the React page
          recipes, and the <code className="wu-code">Cell*</code> components the table cells they use. A recipe owns the
          order, spacing and Options slot of a page, so pages pass words and nodes instead of composing the parts by
          hand. A table column declares its cell once in the column definitions, so every row of that column has one
          shape.
        </p>
        <Outlet />
      </Section>
      <Section title="List page, full" id="list-page">
        <Example
          title="Every slot"
          note="Header with one action, switcher Tabs with counts, a toolbar with a Segmented, search and Filters on the left, sort and Options on the right, a table body with declared cells, and the range-only pager. The buttons switch the table rows between states."
          layout="block"
          example="recipes/list-page"
        />
        <Example
          title="Declared columns"
          note="Each dispatched column names its cell component and static cellArgs. Only the Actions column keeps the children path."
          layout="block"
          example="recipes/columns"
        >
          <Text size="sm" muted text="The table above is rendered from these definitions." />
        </Example>
      </Section>
      <Section title="List page, minimal" id="list-page-minimal">
        <Example
          title="No switcher, no filters"
          note="The toolbar row always renders: with no toolbar props it holds Options on the right."
          layout="block"
          example="recipes/minimal"
        />
      </Section>
      <Section title="Detail page" id="detail-page">
        <Example
          title="Crumbs, meta and actions"
          note="Parent-only crumbs, never a Back button. Tags go in meta, record actions in actions, cards in the body."
          layout="block"
          example="recipes/detail"
        />
        <Example
          title="Title fallback"
          note="A record with no name still gets an h1: titleFallback is used when title is empty."
          layout="block"
          example="recipes/detail-fallback"
        />
      </Section>
      <Section title="Cell vocabulary" id="cells">
        <p className="woven-note">
          Every cell renders "-" for null, undefined or an empty string. Kit cells carry no business words; your own
          cells format money, dates and enum labels.
        </p>
        <div className="wu-table-scroll woven-doc__table" tabIndex={0} role="region" aria-label="Cell vocabulary">
          <table className="wu-table sm">
            <thead>
              <tr>
                <th scope="col">Cell</th>
                <th scope="col">Layer</th>
                <th scope="col">Props</th>
                <th scope="col">Value</th>
                <th scope="col">Empty</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code className="wu-code">CellText</code>
                </td>
                <td>kit</td>
                <td>
                  <code className="wu-code">value</code>
                </td>
                <td>
                  <CellText value="Unit 101" />
                </td>
                <td>
                  <CellText value={null} />
                </td>
              </tr>
              <tr>
                <td>
                  <code className="wu-code">CellMuted</code>
                </td>
                <td>kit</td>
                <td>
                  <code className="wu-code">value</code>
                </td>
                <td>
                  <CellMuted value="Secondary note" />
                </td>
                <td>
                  <CellMuted value="" />
                </td>
              </tr>
              <tr>
                <td>
                  <code className="wu-code">CellLink</code>
                </td>
                <td>kit</td>
                <td>
                  <code className="wu-code">value href fallback</code> (cellArgs{' '}
                  <code className="wu-code">href fallback</code>)
                </td>
                <td>
                  <CellLink value="L-1001" href="/react/docs/recipes/1" />
                </td>
                <td>
                  <CellLink value={null} href="/react/docs/recipes/1" />
                </td>
              </tr>
              <tr>
                <td>
                  <code className="wu-code">CellPerson</code>
                </td>
                <td>kit</td>
                <td>
                  <code className="wu-code">name initials</code> (or <code className="wu-code">value</code>)
                </td>
                <td>
                  <CellPerson name="Jane Doe" />
                </td>
                <td>
                  <CellPerson name={null} />
                </td>
              </tr>
              <tr>
                <td>
                  <code className="wu-code">CellTag</code>
                </td>
                <td>kit</td>
                <td>
                  <code className="wu-code">label variant</code> (cellArgs <code className="wu-code">variant</code>)
                </td>
                <td>
                  <CellTag label="Residential" variant="info" />
                </td>
                <td>
                  <CellTag label={null} />
                </td>
              </tr>
              <tr>
                <td>
                  <code className="wu-code">CellNumber</code>
                </td>
                <td>kit</td>
                <td>
                  <code className="wu-code">value locale</code>
                </td>
                <td>
                  <CellNumber value={12450} />
                </td>
                <td>
                  <CellNumber value={null} />
                </td>
              </tr>
              <tr>
                <td>
                  <code className="wu-code">CellEmpty</code>
                </td>
                <td>kit</td>
                <td>none</td>
                <td>
                  <CellEmpty />
                </td>
                <td>
                  <CellEmpty />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Stacked mode" id="stacked">
        <Alert
          variant="info"
          title="Narrow the window below the sm breakpoint"
          description="Tables with the stacked prop turn each row into a card. Dispatched columns print their column name as a label before the value; columns with stackedLabel false (Reference) and children-path columns (Actions) do not. The Actions cell moves to the card's first line through its wu-table-actions wrapper."
        />
      </Section>
    </Page>
  );
}
