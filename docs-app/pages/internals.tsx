import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example, Listing } from '../components/docs/example';
import { Table } from '../components/docs/table';
import { Dropdown } from '@wovenui/react/components/dropdown';
import { Text } from '@wovenui/react/components/text';

const HOSTS = [
  {
    name: 'ToastRegion',
    signature: 'position',
    description:
      'Renders notifications.toasts as role="log" aria-live="polite". Position: top-start, top-end, bottom-start, bottom-end. Sits at the toast z-index, above everything.',
  },
  {
    name: 'LayerHost',
    signature: '',
    description:
      'A zero-size fixed div (.wu-layer) at the modal z-index that registers itself with the layer service. Dropdown menus and popovers render into it.',
  },
  {
    name: 'TooltipHost',
    signature: '',
    description:
      'Installs delegated document listeners and renders one .wu-tooltip only while a tooltip is visible, into the layer nearest its trigger.',
  },
  {
    name: 'DialogHost',
    signature: '',
    description: "Renders ConfirmModal from the dialogs service's current dialog.",
  },
];

const ANCHOR_WRITES = [
  { name: 'dir', description: 'Copied from the trigger.' },
  {
    name: 'position, inset, margin, transform',
    description: 'fixed, auto, 0, none; then left and top in px after clamping to the viewport with an 8px edge.',
  },
  {
    name: 'position-try-fallbacks',
    description: 'none, so the CSS anchor fallbacks on kit menus and popovers cannot flip the computed coordinates.',
  },
  { name: 'min-inline-size', description: 'The trigger width with matchWidth, else cleared.' },
  { name: 'data-placement', description: 'Physical side after flip: top, bottom, left or right.' },
  {
    name: '--wu-anchor--ArrowX / --wu-anchor--ArrowY',
    description: 'Trigger center relative to the element, in px. No current panel draws an arrow.',
  },
];

const INTEGRATION = [
  {
    name: 'Nearest dialog layer',
    signature: 'layer.elementFor(trigger)',
    description:
      'An overlay renders into the layer of the open dialog that contains its trigger, else the body layer, resolved when it opens.',
  },
  {
    name: 'Kit script not loaded',
    signature: '@wovenui/components/js',
    description:
      'Components own state and set aria-selected, aria-current, aria-expanded, hidden and open themselves; two owners of one attribute fight.',
  },
  {
    name: 'Bundle entry',
    signature: '@use "@wovenui/components" with ($components: ...)',
    description:
      '@wovenui/react/styles/index.scss loads the kit bundle once with unused components switched off; never mix it with per-component entries.',
  },
  {
    name: 'hidden on a kit part',
    signature: '[hidden] { display: none !important }',
    description: 'Core base hides every [hidden] element except hidden="until-found", so no display rule can show one.',
  },
  {
    name: 'Menus close after item handlers',
    signature: 'Dropdown menu',
    description:
      "The menu closes on bubbling after the item's own click handlers, so a router link item still navigates.",
  },
];

const DEPENDENCIES = [
  {
    name: 'react, react-dom',
    signature: 'createPortal, useSyncExternalStore',
    description: 'Peer dependencies: menus, popovers and tooltips render through portals into the layer.',
  },
  {
    name: '@tanstack/react-table',
    signature: 'useTable',
    description: 'The table model behind DataTable: sorting, pinning, sizing, ordering and row expansion.',
  },
  {
    name: '@dnd-kit/react, @dnd-kit/helpers',
    signature: 'DragDropProvider, useDraggable, useDroppable',
    description: 'Column and row drag in DataTable.',
  },
  {
    name: '@wovenui/components',
    signature: '@use "@wovenui/components"',
    description: 'The CSS kit the components render.',
  },
];

export default function InternalsPage() {
  return (
    <Page
      pageTitle="React hosts and services"
      id="internals"
      title="Hosts and services"
      subtitle="Everything behind the components: the four hosts, the services they drive, and the hooks that position and trap."
      components="LayerHost, TooltipHost, DialogHost, ToastRegion"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          This page covers the internals of the WovenUI React kit. Three floating mechanisms exist: tooltip, anchored
          layer (menus and popovers) and dialogs (modal, drawer, confirm). Each is one host, one service and one or two
          private hooks. WovenProvider creates the services and renders the hosts. Toasts are a fourth host driven by
          the notifications service. Nothing else floats; do not add a fifth. The one exception is the Field help
          popover, a native <code className="wu-code">popover</code> in the browser top layer. The integration rules
          every wrapper follows are listed under Integration rules below.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>One mount contract: four hosts, once, in a fixed order.</span>
          </li>
          <li>
            <span>A layer service and anchor hook that position any body-level panel.</span>
          </li>
          <li>
            <span>A tooltip service, host and fit helper driven by data attributes.</span>
          </li>
          <li>
            <span>
              A dialog focus util plus dialog and dialog-transition hooks shared by modal, confirm modal and drawer.
            </span>
          </li>
          <li>
            <span>A notifications service with typed toasts and a positioned region.</span>
          </li>
        </ul>
      </Section>
      <Section title="Mount contract" id="mount">
        <div className="woven-example">
          <h3 className="woven-subtitle">The four hosts</h3>
          <p className="woven-note">
            Once, after the app content, in this order: WovenProvider renders them. The tooltip renders into the layer,
            appended after any open menu, so a tooltip on a menu item paints above the menu. With hosts set to false the
            app renders the same four hosts itself, in the same order.
          </p>
          <div className="woven-example__preview m-block has-code">
            <Table kind="api" rows={HOSTS} />
          </div>
          <Listing example="index/application" />
        </div>
        <div className="woven-example">
          <h3 className="woven-subtitle">The styles they need</h3>
          <p className="woven-note">
            Core with utility classes on and its CSS tooltips off, so only the tooltip host draws tooltips, then the
            React styles once. Import the stylesheet once from the app entry.
          </p>
          <Listing example="index/styles" />
        </div>
      </Section>
      <Section title="Anchored layer" id="layer">
        <Example
          title="Hosting a panel on the layer"
          note="A panel renders into the layer with createPortal while open and positions itself with the private anchor hook. A portal appends to the layer, so every other open panel stays in place. The dropdown and popover on this site are live examples."
          layout="block"
          example="internals/anchor"
        >
          <Dropdown options={['Villa', 'Apartment', 'Townhouse']} placeholder="A menu hosted on the layer" />
        </Example>
        <h3 className="woven-subtitle">layer service</h3>
        <Table kind="methods" component="useLayer" />
        <h3 className="woven-subtitle">layer state</h3>
        <Table kind="states" component="useLayer" />
        <h3 className="woven-subtitle">anchor hook options</h3>
        <p className="woven-note">
          The anchor hook is private: placement, align, gap and matchWidth set the position, onDismiss runs once the
          trigger leaves the viewport or a clipping ancestor.
        </p>
        <h3 className="woven-subtitle">What it writes on the element</h3>
        <Table kind="classes" rows={ANCHOR_WRITES} />
        <h3 className="woven-subtitle">Rules for a hosted panel</h3>
        <ul>
          <li>
            <span>Click-outside checks both the component root and the panel.</span>
          </li>
          <li>
            <span>Bind keydown on the panel too; events do not bubble to the root.</span>
          </li>
          <li>
            <span>Escape stops propagation so a drawer underneath stays open.</span>
          </li>
          <li>
            <span>close() returns focus to the trigger when focus was inside the panel.</span>
          </li>
          <li>
            <span>
              Query panel children through the panel element, never the root. Tests select the panel from document.
            </span>
          </li>
          <li>
            <span>aria-controls keeps working across the portal; do not add aria-owns.</span>
          </li>
        </ul>
      </Section>
      <Section title="Tooltip internals" id="tooltip-internals">
        <p className="woven-note">
          The host listens on the document for mouseover, mouseout, focusin, focusout, keydown (Escape) and touchstart,
          and on the window for scroll (capture) and resize, which hide rather than reposition. See the Tooltip page for
          the trigger API and live examples.
        </p>
        <h3 className="woven-subtitle">tooltip service</h3>
        <Table kind="methods" component="useTooltip" />
        <h3 className="woven-subtitle">tooltip state</h3>
        <Table kind="states" component="useTooltip" />
        <h3 className="woven-subtitle">tooltip-fit helper</h3>
        <p className="woven-note">
          A private function the host calls on each show: it keeps the tooltip inside the viewport and flips it to the
          other side when there is no room.
        </p>
      </Section>
      <Section title="Dialogs" id="dialogs">
        <p className="woven-note">
          Modal, ConfirmModal and Drawer render a native <code>dialog</code> with the private <code>dialog</code> hook
          on it and an empty <code>.wu-layer</code> as its last child. A modal dialog makes everything outside it inert,
          so <code>layer.elementFor(trigger)</code> sends menus, popovers and tooltips whose trigger sits in an open
          dialog to that dialog's layer, else to the body layer. The drawer adds the <code>dialog-transition</code> hook
          on an always-rendered marker to stay mounted through the leave animation. The <code>dialogs</code> service and{' '}
          <code>DialogHost</code> are documented with live examples on the Confirm dialog page.
        </p>
        <h3 className="woven-subtitle">dialog-focus util</h3>
        <Table kind="methods" component="dialog-focus" />
        <ul>
          <li>
            <span>
              The Tab trap only intercepts Tab, so a panel hosted on the layer can take focus by click; on Tab inside
              such a panel the panel closes itself and refocuses its trigger.
            </span>
          </li>
          <li>
            <span>Positive tabindex inside a dialog is not supported: tab order is document order.</span>
          </li>
          <li>
            <span>
              Detached dialogs are swept from the stack so a dialog removed without releasing never holds the scroll
              lock.
            </span>
          </li>
        </ul>
        <div className="woven-example">
          <h3 className="woven-subtitle">dialog hook</h3>
          <p className="woven-note">
            On the native dialog: showModal() while open, close() when the open flag turns false. Locks scroll, traps
            Tab, focuses the first control, registers the dialog's layer, cancels the cancel event (Escape) and reports
            it through onClose, and closes on a click outside the dialog box. Options are read at event time.
          </p>
          <Listing example="internals/dialog" />
        </div>
        <div className="woven-example">
          <h3 className="woven-subtitle">dialog-transition hook</h3>
          <p className="woven-note">
            On an always-rendered marker beside the drawer: enter and leave run on timers so tests can await them, with
            a style flush before the reveal and the dialog's computed transition-duration (durationFrom) timing
            onHidden.
          </p>
          <Listing example="internals/transition" />
        </div>
      </Section>
      <Section title="Toasts" id="toasts">
        <p className="woven-note">
          The region is mounted by this site's WovenProvider, so these fire for real. Success, info and warning toasts
          disappear after four seconds: success for a completed action (saved, sent, paid), info for neutral feedback
          such as a sync starting, warning for something to check that did not block the action. An error toast is
          sticky until dismissed, so a failure is never missed.
        </p>
        <Example title="Toast types" example="internals/toasts" />
        <Example
          title="Sticky with manual removal"
          note="add with duration 0 keeps a toast until remove is called with its id, for progress that ends on its own."
          example="internals/toast-sticky"
        />
        <Example
          title="Clear all"
          note="clear dismisses every toast at once, for a route change or a sign-out."
          example="internals/toast-clear"
        />
        <Example
          title="Region position"
          note="The region takes a corner; this site mounts it at the default. Bottom corners suit apps with a top bar full of actions."
          layout="block"
          example="internals/toast-position"
        >
          <Text size="sm" muted text="Positions: top-start, top-end, bottom-start, bottom-end." />
        </Example>
        <h3 className="woven-subtitle">notifications service</h3>
        <Table kind="methods" component="useNotifications" />
        <h3 className="woven-subtitle">notifications state</h3>
        <Table kind="states" component="useNotifications" />
      </Section>
      <Section title="Icons" id="icons">
        <p className="woven-note">
          Icon renders the Phosphor web font. Names matching left or right get the flip-rtl class, so switch the page to
          RTL and the first arrow mirrors. flip false keeps a directional icon fixed, as on the second arrow, for an
          arrow that points at something physical such as a map edge.
        </p>
        <Example title="Directional icons" example="internals/icon-direction" />
        <Example
          title="Size and color"
          note="size sets the font size and color the glyph color; both default to inheriting from the text."
          example="internals/icon-size"
        />
        <Table kind="args" component="Icon" />
      </Section>
      <Section title="Integration rules" id="integration">
        <p className="woven-note">
          How the React kit wraps the CSS kit. The same rules apply to a port to another framework.
        </p>
        <Table kind="api" rows={INTEGRATION} />
      </Section>
      <Section title="Dependencies and test hooks" id="dependencies">
        <Table kind="api" rows={DEPENDENCIES} />
        <ul>
          <li>
            <span>
              Component roots and interactive children carry data-test-* attributes: data-test-wu-* on most components,
              data-test-toast* on the toast region and data-test-data-table-* on the data table. Tests must not rely on
              any other attribute.
            </span>
          </li>
          <li>
            <span>
              The hooks ship in production builds, as empty data attributes; React needs the empty string value to
              render them.
            </span>
          </li>
          <li>
            <span>
              The VARIANTS constant in utils/constants.ts mirrors $wu-variants in the kit's _var.scss; keep both lists
              in sync.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              The toast region is role="log" with aria-live="polite", so new toasts are announced without interrupting.
            </span>
          </li>
          <li>
            <span>
              The tooltip host owns role="tooltip" and aria-describedby; the dialog util owns the focus trap and
              restore. Components never duplicate either.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>
              The anchor hook resolves start and end against the trigger's computed direction and copies dir onto the
              panel; the tooltip host resolves once per show from the html dir.
            </span>
          </li>
          <li>
            <span>
              The icon component mirrors left and right names automatically; the flip rule and the name regex are the
              only two places to touch when the icon set changes.
            </span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
