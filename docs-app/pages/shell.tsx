import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

export default function ShellPage() {
  return (
    <Page
      pageTitle="React shell"
      id="shell"
      title="Shell"
      subtitle="Sidebar, sidebar links and topbar: the frame around every authenticated route."
      components="Sidebar, SidebarLink, Topbar"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">Sidebar</code>, <code className="wu-code">SidebarLink</code> and{' '}
          <code className="wu-code">Topbar</code> are the React components of the WovenUI React kit for the app shell: a
          sidebar that collapses to an icon rail and opens as a drawer on small screens, and a topbar with a hamburger
          toggle, brand, actions and user slot. Both render the CSS kit markup (wu-sidebar, wu-topbar); the frame below
          is a live shell, and the buttons under it drive its sidebar.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>Collapsed icon rail: each wu-sidebar-label shows as a tooltip on hover or focus.</span>
          </li>
          <li>
            <span>Mobile drawer dialog: focus trap, Esc and backdrop close.</span>
          </li>
          <li>
            <span>
              Sections with headings, link lists and nested group lists; router links and button links share
              wu-sidebar-link.
            </span>
          </li>
          <li>
            <span>Topbar with toggle, brand, search, end group and user slots.</span>
          </li>
        </ul>
      </Section>
      <Section title="Sidebar" id="sidebar">
        <h3 className="woven-subtitle">Brand, links and footer</h3>
        <p className="woven-note">
          brandTitle and brandSubtitle render the wu-sidebar-header; the children hold wu-sidebar-section groups with a
          wu-sidebar-heading and a wu-sidebar-list. Router links are the router's link elements with the wu-sidebar-link
          class and aria-current="page" on the current one; this frame uses SidebarLink buttons instead. The footer prop
          is pinned to the bottom of the sidebar, for a version, a plan badge or a sign-out.
        </p>
        <ul>
          <li>
            <span>
              collapsed reduces the sidebar to icons. Each wu-sidebar-label is visually hidden and shows as a tooltip on
              hover or focus. Use it on dense screens where the content needs the width.
            </span>
          </li>
          <li>
            <span>
              With dismissible, below the md breakpoint the sidebar renders in a wu-drawer dialog: open shows it, Escape
              and the backdrop call onDismiss, and the topbar's hamburger toggles it. Narrow the window, then press
              Toggle mobile sidebar.
            </span>
          </li>
        </ul>
        <Example layout="block" example="shell/frame" />
        <Example
          title="Brand prop"
          note="The brand prop replaces the title and subtitle with your own markup, for a logo. The navigation stays in the children beside the brand and footer props."
          layout="block"
          example="shell/brand"
        />
        <h3 className="woven-subtitle">Sidebar props</h3>
        <Table kind="args" component="Sidebar" />
        <h3 className="woven-subtitle">Sidebar callbacks</h3>
        <Table kind="callbacks" component="Sidebar" />
        <h3 className="woven-subtitle">Sidebar blocks</h3>
        <Table kind="blocks" component="Sidebar" />
      </Section>
      <Section title="Sidebar link" id="sidebar-link">
        <p className="woven-note">
          A button form of wu-sidebar-link for an action rather than a route transition, with an icon, a label and an
          active flag (aria-current). For routes use the router's link with class wu-sidebar-link so the URL and
          middle-click work. Nesting is structural: put links in a wu-sidebar-list inside a wu-sidebar-group, a details
          element with a wu-sidebar-toggle summary, which indents them. Children replace the label, for a count badge
          beside the text.
        </p>
        <Example layout="block" example="shell/links" />
        <h3 className="woven-subtitle">Sidebar link props</h3>
        <Table kind="args" component="SidebarLink" />
        <h3 className="woven-subtitle">Sidebar link callbacks</h3>
        <Table kind="callbacks" component="SidebarLink" />
        <h3 className="woven-subtitle">Sidebar link blocks</h3>
        <Table kind="blocks" component="SidebarLink" />
      </Section>
      <Section title="Topbar" id="topbar">
        <Example
          title="Toggle, brand, actions, user"
          note="Inline, non-pinned instance. The hamburger renders only because onToggle is passed and shows below md only; userName and userRole render the trailing user slot."
          layout="block"
          example="shell/topbar"
        />
        <Example
          title="Brand prop"
          note="A string brand renders plain text; a node renders as given. Without onToggle there is no hamburger."
          layout="block"
          example="shell/brand-arg"
        />
        <Example
          title="Search slot"
          note="The search prop renders between the brand and the end group, unwrapped."
          layout="block"
          example="shell/search"
        />
        <Example
          title="User prop"
          note="The user prop replaces the name and role text with custom markup such as an avatar."
          layout="block"
          example="shell/user-block"
        />
        <Example
          title="Sticky"
          note="sticky adds the kit pinned modifier: the bar sticks to the top of its scroll container with a shadow once stuck. In an app shell the bar stays in view while the page scrolls."
          layout="block"
          example="shell/sticky-bar"
        />
        <h3 className="woven-subtitle">Topbar props</h3>
        <Table kind="args" component="Topbar" />
        <h3 className="woven-subtitle">Topbar callbacks</h3>
        <Table kind="callbacks" component="Topbar" />
        <h3 className="woven-subtitle">Topbar blocks</h3>
        <Table kind="blocks" component="Topbar" />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The sidebar renders a nav labeled by label (default "Main"); the topbar renders a header. The toggle is a
              button labeled "Toggle navigation".
            </span>
          </li>
          <li>
            <span>
              Mark the current link with aria-current="page". In the collapsed rail the label stays in the accessibility
              tree and shows as a tooltip on hover and focus.
            </span>
          </li>
          <li>
            <span>
              SidebarLink is a native button; router links are anchors with hrefs, so middle-click and copy-link work.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The sidebar is a flex sibling at the inline start, so the whole shell mirrors under dir="rtl". The mobile
              drawer docks to the inline start.
            </span>
          </li>
          <li>
            <span>Rail tooltips and the group chevron are inline-logical and mirror under dir="rtl".</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
