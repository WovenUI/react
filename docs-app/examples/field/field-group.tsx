import { useState } from 'react';
import { FieldGroup } from '@wovenui/react/components/field-group';
import { Radio } from '@wovenui/react/components/radio';

export default function FieldGroupExample() {
  const [paymentMethod, setPaymentMethod] = useState<string>();

  return (
    <FieldGroup
      label="Payment method"
      required
      status={paymentMethod ? undefined : 'error'}
      hint={paymentMethod ? undefined : 'Choose how the tenant pays'}
    >
      <div className="wu-check-group">
        <Radio
          name="woven-pay"
          value="check"
          label="Check"
          checked={paymentMethod === 'check'}
          onChange={setPaymentMethod}
        />
        <Radio
          name="woven-pay"
          value="transfer"
          label="Bank transfer"
          checked={paymentMethod === 'transfer'}
          onChange={setPaymentMethod}
        />
      </div>
    </FieldGroup>
  );
}
