import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const CLASSES = [
  { name: 'text-start', description: 'text-align: start.' },
  { name: 'text-end', description: 'text-align: end.' },
  { name: 'ms-{n} / me-{n}', description: 'margin-inline-start / margin-inline-end on the spacing scale.' },
  { name: 'ps-{n} / pe-{n}', description: 'padding-inline-start / padding-inline-end on the spacing scale.' },
  {
    name: 'flip-rtl',
    description:
      'Mirrors the element with scaleX(-1) under dir="rtl". Icon adds it to icons named left or right.',
  },
];

const SPACING = [
  ['0', '0', '0'],
  ['1', '0.25rem', '4px'],
  ['2', '0.5rem', '8px'],
  ['3', '0.75rem', '12px'],
  ['4', '1rem', '16px'],
  ['5', '1.25rem', '20px'],
  ['6', '1.5rem', '24px'],
  ['8', '2rem', '32px'],
  ['10', '2.5rem', '40px'],
  ['12', '3rem', '48px'],
  ['16', '4rem', '64px'],
  ['20', '5rem', '80px'],
  ['24', '6rem', '96px'],
  ['32', '8rem', '128px'],
  ['40', '10rem', '160px'],
  ['48', '12rem', '192px'],
  ['56', '14rem', '224px'],
  ['64', '16rem', '256px'],
].map(([name, signature, description]) => ({ name, signature, description }));

export default function UtilitiesPage() {
  return (
    <Page
      pageTitle="React utilities"
      id="utilities"
      title="Utilities"
      subtitle="Logical-direction classes from core, plus the kit's mirror class."
      components="utilities.scss"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          These are the direction-aware classes used with the WovenUI React kit. Core ships logical alignment, margin
          and padding classes that follow the reading direction. The kit adds only flip-rtl, a mirror class for glyphs.
          Use these in new markup instead of text-left or ml-*. Switch the page to RTL while reading this page to see
          each one mirror.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Logical text alignment.</span>
          </li>
          <li>
            <span>Inline-start and inline-end margin and padding on the core spacing scale.</span>
          </li>
          <li>
            <span>A mirror class for glyphs that the font does not bidi-mirror.</span>
          </li>
          <li>
            <span>Unlayered, so a utility wins over a kit component's own alignment.</span>
          </li>
        </ul>
      </Section>
      <Section title="Text alignment" id="alignment">
        <p className="woven-note">
          text-start aligns to the reading start: left in LTR, right in RTL, the default for prose and labels. text-end
          aligns to the reading end, for numbers and amounts in a column. Center needs no logical twin, so text-center
          is the class to use.
        </p>
        <Example layout="block" example="utilities/alignment" />
      </Section>
      <Section title="Inline margin" id="margin">
        <p className="woven-note">
          ms-{'{'}n{'}'} sets margin-inline-start, for indenting from the reading edge such as a nested item. me-{'{'}n
          {'}'} sets margin-inline-end, for spacing before a trailing control.
        </p>
        <Example layout="block" example="utilities/margin" />
      </Section>
      <Section title="Inline padding" id="padding">
        <p className="woven-note">
          ps-{'{'}n{'}'} sets padding-inline-start, for content that must clear a leading icon or rail. pe-{'{'}n{'}'}{' '}
          sets padding-inline-end, for content that must clear a trailing control.
        </p>
        <Example layout="block" example="utilities/padding" />
      </Section>
      <Section title="Mirrored glyphs" id="flip">
        <Example
          title="flip-rtl on a glyph"
          note="A plain span with a glyph the font does not mirror; the class flips it with scaleX(-1) under RTL so it keeps pointing along the reading direction."
          example="utilities/flip-glyph"
        />
        <Example
          title="Automatic on icons"
          note="Icon adds flip-rtl to any icon named left or right, so this arrow mirrors with no extra class."
          example="utilities/flip-icon"
        />
      </Section>
      <Section title="Classes" id="classes">
        <Table kind="classes" rows={CLASSES} />
      </Section>
      <Section title="Spacing scale" id="scale">
        <p className="woven-note">
          Keys for <code>ms-</code>, <code>me-</code>, <code>ps-</code> and <code>pe-</code>, straight from core's
          spacing map.
        </p>
        <Table kind="api" rows={SPACING} />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>These classes affect layout only; they carry no semantics and need no ARIA.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              These classes exist for RTL. Reach for them instead of text-left, text-right, ml-* or mr-* whenever the
              side depends on reading direction.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
