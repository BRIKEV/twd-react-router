// Tests replace the content of the div. It has no heading, so a query such as
// findByRole("heading") cannot match this page before the test has rendered.
export default function TestPage() {
  return (
    <div data-testid="testing-page" className="min-h-screen">
      <p className="p-6 text-muted-foreground">TWD tests render here. Run one from the sidebar.</p>
    </div>
  );
}
