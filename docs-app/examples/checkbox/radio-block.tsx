import { Radio } from '@wovenui/react/components/radio';

export default function RadioBlockExample() {
  return (
    <Radio name="plan" value="growth" checked>
      <strong>Growth</strong> <span className="wu-text sm muted">multi-region</span>
    </Radio>
  );
}
