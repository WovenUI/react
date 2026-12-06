import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function BadgePage() {
  return (
    <Page
      pageTitle="React Badge component"
      id="badge"
      title="Badge"
      subtitle="Inline status label, standalone count bubble, or a corner bubble anchored to wrapped content."
      components="Badge"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Badge</code> is the React component for counts and short status labels. The same
          component renders three shapes decided by how it is invoked: a pill when standing alone, a count bubble with{' '}
          <code className="wu-code">count</code>, and a fixed corner bubble when it wraps children. A numeric{' '}
          <code className="wu-code">max</code> caps the display at "max+". It renders the CSS kit{' '}
          <code className="wu-code">wu-badge</code> (or <code className="wu-code">wu-dot</code> for dots). Use a badge
          for counts; use a Tag for status words and categories.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Five role colors plus a neutral default; secondary renders the neutral badge.</span>
          </li>
          <li>
            <span>Tinted by default, solid for emphasis; one size, no outline, pill or quiet style in the kit.</span>
          </li>
          <li>
            <span>Dot form for presence without a value.</span>
          </li>
          <li>
            <span>Overflow cap: value 120 with max 99 renders 99+.</span>
          </li>
          <li>
            <span>Zero displays; null and undefined hide a corner bubble.</span>
          </li>
        </ul>
      </Section>
      <Section title="Variants" id="variants">
        <ul>
          <li>
            <span>
              <strong>Default (no variant)</strong>: neutral gray for a plain count that carries no judgment. The secondary variant
              renders the same.
            </span>
          </li>
          <li>
            <span><strong>Brand</strong>: the count the user is looking for, such as new or assigned to me.</span>
          </li>
          <li>
            <span><strong>Success</strong>: completed, paid, active. Green means the thing is in the state you want.</span>
          </li>
          <li>
            <span><strong>Warning</strong>: attention soon, such as expiring, pending or due this week.</span>
          </li>
          <li>
            <span><strong>Danger</strong>: overdue, failed, blocked. Red is for states that need action now.</span>
          </li>
          <li>
            <span><strong>Info</strong>: informational context such as a source or a channel; blue without urgency.</span>
          </li>
        </ul>
        <Example example="badge/variants" />
      </Section>
      <Section title="Styles" id="styles">
        <Example
          title="Solid"
          note="Kit solid modifier: filled with the role color and inverted text, gray without a role. Higher contrast for a badge that must be read at a glance, such as a status column."
          example="badge/solid"
        />
        <Example
          title="Text alias"
          note="The text prop is an alias of value that reads naturally for labels; value wins when both are given."
          example="badge/text"
        />
      </Section>
      <Section title="Values" id="values">
        <Example
          title="Zero"
          note="0 is a real value and displays. On a corner bubble only null or undefined hides it, so an empty count never renders an empty bubble; an inline badge always renders, so leave it out when there is nothing to show."
          example="badge/zero"
        />
        <Example
          title="Overflow cap"
          note="The max prop caps a numeric value at max+. Use it for unread counts and anything that can grow past two digits."
          example="badge/max"
        />
        <Example
          title="Dot"
          note="Presence without a number: online, has unread, needs attention. Renders a kit wu-dot, never hidden for lacking a value."
          example="badge/dot"
        />
      </Section>
      <Section title="Count bubbles" id="counts">
        <Example
          title="Standalone count"
          note="The count prop renders the round bubble inline, without an anchor. For tab labels and list rows that show a number beside text."
          example="badge/count"
        />
        <Example title="Count with cap" note="The same overflow rule applies to bubbles." example="badge/count-max" />
        <Example
          title="Count dot"
          note="A bubble reduced to a dot, for a compact unread marker."
          example="badge/count-dot"
        />
      </Section>
      <Section title="Wrapped content" id="wrapped">
        <Example
          title="Corner count"
          note="Children are wrapped in kit wu-badge-host and pins a solid corner badge to its corner. The classic unread marker on an icon button."
          example="badge/wrapped"
        />
        <Example
          title="Corner dot"
          note="Presence on a control without a number: a kit wu-dot corner."
          example="badge/wrapped-dot"
        />
        <Example
          title="Corner zero"
          note="Zero still renders on a wrapped badge, so a count that dropped to none stays visible as 0 until you hide it."
          example="badge/wrapped-zero"
        />
        <Example
          title="Hidden"
          note="The hidden prop removes the bubble but keeps the wrapped control in place, so the layout does not shift when a count clears."
          example="badge/hidden"
        />
      </Section>
      <Section title="Props" id="props">
        <Table kind="args" component="Badge" />
      </Section>
      <Section title="Blocks" id="blocks">
        <Table kind="blocks" component="Badge" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>The badge is a plain span; it carries no role and is read as part of the surrounding text.</span>
          </li>
          <li>
            <span>A dot badge has no text. Convey the state in the wrapped control's label or a tooltip.</span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The kit pins a corner badge to the top inline-end corner, so it stays on the trailing corner under
              dir="rtl".
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
