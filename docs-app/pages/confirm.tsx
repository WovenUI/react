import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import { Example } from '../components/docs/example';
import { Table } from '../components/docs/table';

const SERVICE_ROWS = [
  {
    name: 'dialogs.confirm',
    signature: '(options) => Promise<boolean>',
    description:
      'Opens a confirm dialog through DialogHost; resolves true on confirm, false on dismiss. Rejects if a dialog is already open.',
  },
  {
    name: 'dialogs.alert',
    signature: '(options) => Promise<boolean>',
    description: 'confirm() with confirmText "OK" and no cancel button.',
  },
  {
    name: 'options',
    signature:
      '{ title, subtitle, message, confirmText, cancelText, confirmingText, confirmVariant, showCancel, onConfirm }',
    description:
      'Same names as the component props. onConfirm may return a promise; while pending the dialog is busy, and a rejection keeps it open.',
  },
  { name: 'dialogs.isOpen', signature: 'boolean', description: 'True while a service dialog is showing.' },
];

export default function ConfirmPage() {
  return (
    <Page
      pageTitle="React confirm dialog"
      id="confirm"
      title="Confirm dialog"
      subtitle="Yes/no alert dialog on the kit confirm modal, as a component or through the dialogs service."
      components="ConfirmModal, DialogHost"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          <code className="wu-code">ConfirmModal</code> is the React component for a yes or no question in a dialog. Use
          it instead of the browser's native confirm(), which cannot be styled and blocks the main thread. The component
          owns the action buttons, so pass text and variant as props; the actions prop replaces them only when a caller
          needs its own buttons. For one-off questions from application code, the{' '}
          <code className="wu-code">useDialogs</code> service opens the same dialog through the host and resolves a
          boolean. Reach for the component when the dialog needs extra body content; reach for the service when the
          calling code just needs an answer. It renders the CSS kit <code className="wu-code">wu-confirm-modal</code> on
          a native dialog with its own <code className="wu-code">wu-layer</code>, like Modal.
        </p>
      </Section>
      <Section title="Features" id="features">
        <ul>
          <li>
            <span>
              Confirm and cancel labels, confirm variant (danger strengthens the message), optional subject line and
              extra body. No close button: cancel, Escape and a click outside dismiss it.
            </span>
          </li>
          <li>
            <span>Pending state with spinner text; every dismiss path is blocked mid-request.</span>
          </li>
          <li>
            <span>Alert form with a single button.</span>
          </li>
          <li>
            <span>
              Promise-based service API; an async onConfirm keeps the dialog busy and a rejection keeps it open.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="Component: variants" id="variants">
        <Example
          title="Default"
          note="A primary confirm for an ordinary yes/no such as publishing. The cancel label defaults to a friendly phrase."
          example="confirm/basic"
        />
        <Example
          title="Danger with custom cancel"
          note="confirmVariant danger for destructive actions; cancelText names the safe way out so the two buttons cannot be confused."
          example="confirm/danger"
        />
        <Example
          title="Subject line"
          note="subtitle names the record the action applies to, between the title and the message."
          example="confirm/subtitle"
        />
        <Example
          title="Extra body"
          note="Children render after the message, for a reason or a checkbox that goes with the answer. The dialog does not validate it; check the value in onConfirm."
          example="confirm/body"
        />
        <Example
          title="Alert (no cancel)"
          note="showCancel false leaves one button, for a message the user only needs to acknowledge."
          example="confirm/alert"
        />
      </Section>
      <Section title="Component: pending state" id="pending">
        <Example
          title="Async confirm"
          note="While isConfirming is true the confirm button shows confirmingText with a spinner and both buttons are disabled. Your close handler must also ignore calls for the same duration."
          example="confirm/busy"
        />
        <h3 className="woven-subtitle">Props</h3>
        <Table kind="args" component="ConfirmModal" />
        <h3 className="woven-subtitle">Callbacks</h3>
        <Table kind="callbacks" component="ConfirmModal" />
        <h3 className="woven-subtitle">Blocks</h3>
        <Table kind="blocks" component="ConfirmModal" />
      </Section>
      <Section title="Service" id="service">
        <Example
          title="Confirm"
          note="dialogs.confirm resolves true or false; DialogHost renders it. One dialog at a time: a second call while one is open rejects."
          example="confirm/service"
        />
        <Example
          title="Async onConfirm"
          note="An onConfirm that returns a promise keeps the dialog busy until it settles. This demo resolves; a rejection would keep the dialog open so the user can retry or cancel."
          example="confirm/service-async"
        />
        <Example
          title="Alert"
          note="dialogs.alert is confirm with an OK button and no cancel."
          example="confirm/service-alert"
        />
        <Table kind="api" rows={SERVICE_ROWS} />
      </Section>
      <Section title="Accessibility" id="accessibility">
        <ul>
          <li>
            <span>
              A native dialog with role="alertdialog", labeled by the title and described by the message; the modal's
              focus trap and scroll lock; the first focused control is the cancel button when shown.
            </span>
          </li>
          <li>
            <span>
              While confirming, the confirm button is disabled through the loading state and the close paths are
              switched off, so the dialog cannot vanish under a pending request.
            </span>
          </li>
        </ul>
      </Section>
      <Section title="RTL" id="rtl">
        <ul>
          <li>
            <span>Action buttons sit at the inline end, so cancel and confirm mirror with the reading direction.</span>
          </li>
        </ul>
      </Section>
    </Page>
  );
}
