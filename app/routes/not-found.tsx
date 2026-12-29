import { data, Link } from "react-router";
import PageHeader from "~/components/PageHeader";

// Answers any other URL, with a 404 status when the server renders it.
export const loader = () => data(null, { status: 404 });

export function meta() {
  return [{ title: "Page not found" }];
}

export default function NotFound() {
  return (
    <>
      <PageHeader path="404" title="Page not found" />
      <div className="mx-auto max-w-5xl px-6 pb-12">
        <Link to="/" className="font-medium text-link underline underline-offset-4">
          Back to the home page
        </Link>
      </div>
    </>
  );
}
