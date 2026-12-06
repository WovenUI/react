import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function TypographyPage() {
  return (
    <Page
      pageTitle="React typography"
      id="typography"
      title="Typography"
      subtitle="Headings and body text on the kit's type scale."
      components="Title, Text"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Title</code> and <code className="wu-code">Text</code> are the React components of
          the WovenUI React kit for headings and body text. Title renders the CSS kit{' '}
          <code className="wu-code">wu-title</code> and separates the heading level from the visual size, so the
          document outline stays correct while the design picks the step. Text renders{' '}
          <code className="wu-code">wu-text</code> on a paragraph or span with size, weight, color, truncation and line
          clamp; the xs and xl sizes, role colors, weight, subtle, truncation and clamp are core utilities.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Heading tag independent of size; four kit title steps, five text sizes.</span>
          </li>
          <li>
            <span>Four weights; muted, subtle and role colors.</span>
          </li>
          <li>
            <span>Single-line truncation and two- or three-line clamp.</span>
          </li>
        </ul>
      </Section>
      <Section title="Title: tag and size" id="title-sizes">
        <Example
          title="Tag independent of size"
          note="The tag comes from the outline, the size from the design: an h2 and an h4 can share a size without lying to assistive technology."
          layout="block"
          example="typography/tag"
        />
        <h3 className="woven-subtitle">Sizes</h3>
        <p className="woven-note">The size is named by rendered font size:</p>
        <ul>
          <li>
            <span><strong>sm</strong>: kit sm (lg font size), for card, panel and section titles. xs, md and lg render the same.</span>
          </li>
          <li>
            <span><strong>xl</strong>: no kit modifier (xl font size), for page titles in a detail view.</span>
          </li>
          <li>
            <span><strong>2xl</strong>: kit lg (2xl font size), for dashboard headings. Also the look when size is omitted.</span>
          </li>
          <li>
            <span><strong>3xl</strong>: kit xl (3xl font size), for a hero heading.</span>
          </li>
        </ul>
        <Example layout="block" example="typography/title-sizes" />
      </Section>
      <Section title="Title: weight, truncation, block" id="title-styles">
        <Example
          title="Weight"
          note="Weights apply to titles as to text; semibold is the usual step down from a bold page title."
          layout="block"
          example="typography/title-weight"
        />
        <Example
          title="Truncate"
          note="One line with an ellipsis, for record names in fixed-width headers. The full text stays in the DOM."
          layout="block"
          example="typography/title-truncate"
        />
        <Example
          title="Block content"
          note="Children replace text, for an icon before the heading."
          layout="block"
          example="typography/title-block"
        />
        <h3 className="woven-subtitle">Title props</h3>
        <Table kind="args" component="Title" />
      </Section>
      <Section title="Text: sizes" id="text-sizes">
        <ul>
          <li>
            <span><strong>xs</strong>: core text-xs utility, for fine print and dense metadata.</span>
          </li>
          <li>
            <span><strong>sm</strong>: kit sm, for table cells, hints and secondary copy.</span>
          </li>
          <li>
            <span><strong>md</strong>: no modifier, body text and the default.</span>
          </li>
          <li>
            <span><strong>lg</strong>: kit lg, for lead paragraphs.</span>
          </li>
          <li>
            <span><strong>xl</strong>: core text-xl utility, for a short emphasized statement.</span>
          </li>
        </ul>
        <Example example="typography/text-sizes" />
        <Example
          title="Inline span"
          note="tag span renders inline, for a value inside a sentence or a cell."
          example="typography/text-span"
        />
      </Section>
      <Section title="Text: weights" id="text-weights">
        <p className="woven-note">
          Normal is the body weight, medium adds a little emphasis for labels, semibold marks headings inside body text,
          and bold is strong emphasis, used sparingly.
        </p>
        <Example example="typography/text-weights" />
      </Section>
      <Section title="Text: colors" id="text-colors">
        <h3 className="woven-subtitle">Role colors</h3>
        <p className="woven-note">Each variant adds a core text color utility:</p>
        <ul>
          <li>
            <span><strong>brand</strong>: core text-brand, a brand-colored value or highlight.</span>
          </li>
          <li>
            <span><strong>secondary</strong>: core text-gray, as on Tag.</span>
          </li>
          <li>
            <span><strong>success</strong>: core text-success, a confirmed or positive result.</span>
          </li>
          <li>
            <span><strong>warning</strong>: core text-warning, something that needs a look.</span>
          </li>
          <li>
            <span><strong>danger</strong>: core text-danger, an inline error such as a failed upload.</span>
          </li>
          <li>
            <span><strong>info</strong>: core text-info, neutral guidance.</span>
          </li>
        </ul>
        <Example example="typography/text-colors" />
        <Example
          title="Muted"
          note="Secondary copy that should not compete with the main text: timestamps, hints."
          layout="block"
          example="typography/muted"
        />
        <Example
          title="Subtle"
          note="Lighter still, for placeholders and decoration. Its contrast is below the text minimum, so never use it for content that must be read."
          layout="block"
          example="typography/subtle"
        />
      </Section>
      <Section title="Text: truncation and clamp" id="text-clamp">
        <p className="woven-note">
          truncate keeps one line with an ellipsis, for descriptions in table cells. clamp 2 shows two lines then an
          ellipsis, for card previews; clamp 3 gives list descriptions a little more room.
        </p>
        <Example layout="stack" example="typography/text-clamp" />
        <h3 className="woven-subtitle">Text props</h3>
        <Table kind="args" component="Text" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Title" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>Choose tag by outline position, never by appearance; one h1 per page.</span>
          </li>
          <li>
            <span>
              Truncated and clamped text is cut visually only; the full string stays in the DOM and is read in full.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              Alignment is inherited from the page direction; the ellipsis of truncated text appears at the inline end.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
