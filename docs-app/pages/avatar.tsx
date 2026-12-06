import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function AvatarPage() {
  return (
    <Page
      pageTitle="React Avatar component"
      id="avatar"
      title="Avatar"
      subtitle="Image, initials or icon representing a person, with an optional status dot."
      components="Avatar, AvatarGroup"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Avatar</code> is the React component for a person or an entity shown as a picture.
          It picks its content by precedence: image, then initials, then icon, so one invocation can be given all three
          and degrade on its own. It renders the CSS kit <code className="wu-code">wu-avatar</code>; AvatarGroup renders{' '}
          <code className="wu-code">wu-avatar-group</code>, which overlaps a run of avatars into one stack for assignees
          and participants. AvatarGroup takes no props.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Image, initials and icon sources with a fixed precedence.</span>
          </li>
          <li>
            <span>Three sizes (sm, default, lg); circle or square tile.</span>
          </li>
          <li>
            <span>Kit status dot: online, away, busy or offline.</span>
          </li>
          <li>
            <span>Stacked groups with a ring between avatars.</span>
          </li>
        </ul>
      </Section>
      <Section title="Sources" id="sources">
        <Example
          title="Image"
          note="A photo wins over every other source. Always pass alt; an empty alt is right only when the name is already visible beside it."
          example="avatar/image"
        />
        <Example
          title="Initials"
          note="Two letters on the kit avatar surface when there is no photo. The usual default for people records."
          example="avatar/initials"
        />
        <Example
          title="Icon"
          note="A glyph when neither photo nor initials exist: an anonymous user, a system actor, a placeholder before data loads."
          example="avatar/icon"
        />
      </Section>
      <Section title="Shape" id="shape">
        <Example
          title="Square"
          note="Rounded square instead of a circle. Use it for organizations and properties so they read differently from people."
          example="avatar/square"
        />
      </Section>
      <Section title="Sizes" id="sizes">
        <ul>
          <li>
            <span><strong>Small (sm)</strong>: table cells, list rows and activity feeds. The xs size also renders small.</span>
          </li>
          <li>
            <span><strong>Default (md)</strong>: cards and headers.</span>
          </li>
          <li>
            <span><strong>Large (lg)</strong>: profile panels and detail headers. The xl size also renders large.</span>
          </li>
        </ul>
        <Example example="avatar/sizes" />
      </Section>
      <Section title="Status" id="status">
        <p className="woven-note">
          The status prop sets the kit presence word on data-status, and the kit draws a different dot shape for
          each, so presence never relies on color alone.
        </p>
        <ul>
          <li>
            <span><strong>Online (success)</strong>: a solid dot. Online or available.</span>
          </li>
          <li>
            <span><strong>Away (warning)</strong>: a half-filled dot. Away or idle.</span>
          </li>
          <li>
            <span><strong>Busy (danger)</strong>: a filled dot with a bar. Busy, do not disturb.</span>
          </li>
          <li>
            <span><strong>Offline (secondary)</strong>: a hollow ring. The brand and info values render the same.</span>
          </li>
        </ul>
        <Example example="avatar/statuses" />
      </Section>
      <Section title="Groups" id="groups">
        <Example
          title="Stacked"
          note="Overlaps avatars into one row for assignees or participants. Order them by relevance; the first stays fully visible."
          example="avatar/group"
        />
        <Example
          title="Overflow count"
          note="Put the overflow count in a last avatar as real text. Give the group role group and a label so the stack reads as one unit."
          example="avatar/group-overflow"
        />
      </Section>
      <Section title="Props" id="props">
        <h3 className="woven-subtitle">Avatar</h3>
        <Table kind="args" component="Avatar" />
        <p className="woven-note">
          AvatarGroup takes no props; attributes pass through to the wu-avatar-group element.
        </p>
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The accessible name is the person's name plus the presence word, such as "Nina Petrova, online": the image
              alt with src, otherwise an aria-label on a root with role="img".
            </span>
          </li>
          <li>
            <span>
              The name comes from alt, falling back to initials when there is no image, so pass alt with the full name
              wherever you can. The icon fallback is hidden from assistive technology.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The status dot and the group overlap use logical insets and margins, so the stack mirrors with the reading
              direction.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
