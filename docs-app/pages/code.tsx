import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const CLASSES = [
  { name: 'wu-code', description: 'Inline code span on the alternate background.' },
  { name: 'wu-code.m-{variant}', description: 'Tinted inline code in any of the six variants.' },
  {
    name: 'wu-code-block',
    description:
      'Bordered block container; its content is pinned to LTR because source never reflows with the page direction.',
  },
  { name: 'wu-code-block__header', description: 'Optional caption bar with a label and actions.' },
  { name: 'wu-code-block__actions', description: 'Trailing controls inside the header.' },
  {
    name: 'wu-code-block__content',
    description: 'The pre element: monospace, preserved whitespace, horizontal scroll.',
  },
  { name: 'wu-code-block.m-scrollable', description: 'Caps the content height at 20rem with vertical scroll.' },
  { name: 'wu-code-block__line', description: 'Wrap each line in this span to opt into line numbering.' },
  { name: 'wu-code-block.m-numbered', description: 'Numbers every __line with a CSS counter.' },
  { name: 'wu-clipboard-copy', description: 'Inline input-plus-button group for copyable values.' },
  {
    name: 'wu-clipboard-copy__input / __button / __feedback',
    description: 'The read-only value, the copy control, and the success text.',
  },
  { name: 'wu-clipboard-copy.is-copied', description: 'Colors the button with the feedback color after a copy.' },
];

export default function CodePage() {
  return (
    <Page
      pageTitle="React code"
      id="code"
      title="Code"
      subtitle="Inline code, code blocks and a clipboard-copy control, as raw markup classes."
      components="code-block.scss"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          The WovenUI React kit ships stylesheet-only classes for code: inline code, code blocks and a clipboard-copy
          control, written as plain markup in JSX. They come from the React styles, not the CSS kit, so they keep their
          own naming: m- modifiers and __ parts instead of the CSS kit's bare modifiers and wu-name-part classes. Code
          content is pinned to left-to-right inside the block because source never reflows with the page direction.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Inline code with six tinted variants.</span>
          </li>
          <li>
            <span>Block with optional header and actions, scroll cap, and opt-in line numbers.</span>
          </li>
          <li>
            <span>Clipboard-copy group with a copied state and feedback slot.</span>
          </li>
        </ul>
      </Section>
      <Section title="Inline code" id="inline">
        <Example
          title="Default"
          note="A code span inside prose for commands, paths and identifiers."
          example="code/inline"
        />
        <h3 className="woven-subtitle">Variants</h3>
        <p className="woven-note">A variant tints the span:</p>
        <ul>
          <li>
            <span><strong>m-brand</strong>: a highlighted token such as the current value.</span>
          </li>
          <li>
            <span><strong>m-secondary</strong>: a second neutral tone.</span>
          </li>
          <li>
            <span><strong>m-success</strong>: a value that passed, such as a matching checksum.</span>
          </li>
          <li>
            <span><strong>m-warning</strong>: a deprecated flag.</span>
          </li>
          <li>
            <span><strong>m-danger</strong>: an invalid token or a failing command.</span>
          </li>
          <li>
            <span><strong>m-info</strong>: an identifier or a reference.</span>
          </li>
        </ul>
        <Example example="code/inline-variants" />
      </Section>
      <Section title="Code block" id="block">
        <Example
          title="Plain block"
          note="A bordered container around a pre element; whitespace is preserved and long lines scroll sideways."
          layout="block"
          example="code/block"
        />
        <Example
          title="Header with actions"
          note="A caption bar names the file and holds controls. The button here is static; wire it to your own copy action."
          layout="block"
          example="code/header"
        />
        <Example
          title="Scrollable"
          note="m-scrollable caps the height at 20rem, for long logs and generated output."
          layout="block"
          example="code/scrollable"
        />
        <Example
          title="Numbered lines"
          note="Wrap each line in wu-code-block__line and add m-numbered; the counter lives on the modifier, so a block without it stays unnumbered."
          layout="block"
          example="code/numbered"
        />
      </Section>
      <Section title="Clipboard copy" id="clipboard">
        <Example
          title="Copy a value"
          note="A read-only input beside a copy button; writes to the clipboard through navigator.clipboard and shows the copied state for a moment. For keys, ids and links."
          example="code/copy"
        />
      </Section>
      <Section title="Classes" id="classes">
        <Table kind="classes" rows={CLASSES} />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              Use a real pre element for block content so whitespace is preserved for assistive technology too.
            </span>
          </li>
          <li>
            <span>The copy button is icon-only; give it an aria-label and announce the copied feedback in text.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              wu-code-block__content sets direction: ltr and text-align: start, so code reads correctly inside an RTL
              page while the surrounding header still mirrors.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
