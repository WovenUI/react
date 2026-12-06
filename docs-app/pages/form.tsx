import { Page } from '../components/docs/page';
import { Section } from '../components/docs/section';
import FullForm from '../examples/form/full-form';
import Statuses from '../examples/form/statuses';
import Floating from '../examples/form/floating';
import Horizontal from '../examples/form/horizontal';
import Combobox from '../examples/form/combobox';

// Each demo renders bare, without an example frame or listing.

export default function FormPage() {
  return (
    <Page
      pageTitle="React Form components"
      id="form"
      title="Form"
      subtitle="Every form state on one page: spacing, validation, floating labels, horizontal and custom controls."
      components="Field, FieldGroup, Input, Select, Textarea"
    >
      <Section title="Overview" id="overview">
        <p className="woven-doc__intro">
          This page shows the React form components working together: <code className="wu-code">Field</code>,{' '}
          <code className="wu-code">FieldGroup</code> and the control components in whole forms, with spacing,
          validation, floating labels, horizontal fields and custom controls. Each part has its own page.
        </p>
      </Section>
      <Section title="Full form" id="full-form">
        <p className="woven-doc__intro">
          A New Property form inside the app wu-form container: fields are one space step apart and other children get
          section spacing. The reserve-space modifier on the form reserves a message line under every field, so the
          fields are evenly spaced and an error never moves the layout. Press Save with the form empty to see every
          error at once: focus moves to the first invalid field, and typing in a field clears its own error.
        </p>
        <FullForm />
      </Section>
      <Section title="Statuses" id="statuses">
        <p className="woven-doc__intro">
          Error, warning, success, a plain hint, and a field without hint, which reserves no message line.
        </p>
        <Statuses />
      </Section>
      <Section title="Floating labels" id="floating">
        <p className="woven-doc__intro">
          Fill sets every value in code and Clear empties them. Each label rises once its control has a value, typed or
          set in code, and settles back inside the control when it is empty.
        </p>
        <Floating />
      </Section>
      <Section title="Horizontal" id="horizontal">
        <p className="woven-doc__intro">Label and control side by side, with one error.</p>
        <Horizontal />
      </Section>
      <Section title="Dropdown and autocomplete in a Field" id="dropdown">
        <p className="woven-doc__intro">
          Combobox controls take the Field label, message and status like native inputs.
        </p>
        <Combobox />
      </Section>
    </Page>
  );
}
