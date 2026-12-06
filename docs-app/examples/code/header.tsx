import { Button } from '@wovenui/react/components/button';

const CODE = `<Route path="docs" element={<DocsLayout />}>
  <Route path="button" element={<ButtonPage />} />
</Route>`;

export default function HeaderExample() {
  return (
    <div className="wu-code-block">
      <div className="wu-code-block__header">
        <span>src/app.tsx</span>
        <div className="wu-code-block__actions">
          <Button variant="ghost" size="xs" text="Copy" />
        </div>
      </div>
      <pre className="wu-code-block__content">{CODE}</pre>
    </div>
  );
}
