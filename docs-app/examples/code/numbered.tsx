const LINES = ["import { Button } from '@wovenui/react/components/button';", '', 'export function Example() {}'];

export default function NumberedExample() {
  return (
    <div className="wu-code-block m-numbered">
      <pre className="wu-code-block__content">
        {LINES.map((line, index) => (
          <span key={index} className="wu-code-block__line">
            {line}
          </span>
        ))}
      </pre>
    </div>
  );
}
