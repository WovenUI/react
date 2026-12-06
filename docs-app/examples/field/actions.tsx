import { FormActions } from '@wovenui/react/components/form-actions';
import { Button } from '@wovenui/react/components/button';

export default function ActionsExample() {
  return (
    <>
      <FormActions>
        <Button variant="brand" text="Save" />
        <Button text="Cancel" />
      </FormActions>
      <FormActions align="end">
        <Button text="Cancel" />
        <Button variant="brand" text="Save" />
      </FormActions>
      <FormActions align="between">
        <Button variant="ghost" text="Delete" />
        <Button variant="brand" text="Save changes" />
      </FormActions>
    </>
  );
}
