const CODE = `<Route path="docs" element={<DocsLayout />}>
  <Route path="button" element={<ButtonPage />} />
</Route>`;

export default function BlockExample() {
  return (
    <div className="wu-code-block">
      <pre className="wu-code-block__content">{CODE}</pre>
    </div>
  );
}
