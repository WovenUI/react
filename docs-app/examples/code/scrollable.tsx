const LINES = Array.from({ length: 30 }, (_, index) => `line ${index + 1}`);

export default function ScrollableExample() {
  return (
    <div className="wu-code-block m-scrollable">
      <pre className="wu-code-block__content">{LINES.join('\n')}</pre>
    </div>
  );
}
