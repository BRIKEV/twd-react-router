import type { Route } from "./+types/home";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "TWD react router example" },
    { name: "description", content: "Welcome to TWD react router example" },
  ];
}

export function loader() {
  return { title: "Welcome to TWD" };
}

const links = [
  { href: "https://twd.dev/", label: "TWD docs" },
  { href: "https://reactrouter.com/", label: "React Router docs" },
  { href: "https://github.com/BRIKEV/twd-react-router", label: "GitHub" },
];

const ideas = [
  {
    title: "Mount one route",
    text: "createRoutesStub renders a route with its params, loader and action, without the rest of the app.",
  },
  {
    title: "Pick the data",
    text: "Return an object from the stubbed loader, or run the real loader against a mocked API.",
  },
  {
    title: "Watch it run",
    text: "Tests click through the page in your browser, next to the code you are writing.",
  },
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const { title } = loaderData;
  const [count, setCount] = useState(0);

  return (
    <>
      <section className="bg-linear-to-b from-hero to-background px-6 pt-20 pb-16 text-center">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
        <p className="mx-auto mt-6 max-w-xl text-xl text-muted-foreground">
          A React Router app in framework mode, tested in the browser while you develop it.
        </p>
        <ul className="mx-auto mt-10 flex max-w-xl flex-col divide-y overflow-hidden rounded-lg border bg-card sm:flex-row sm:divide-x sm:divide-y-0">
          {links.map(({ href, label }) => (
            <li key={href} className="flex-1">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-4 py-5 font-medium transition-colors hover:bg-accent"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="text-center text-3xl font-semibold tracking-tight">How the tests work</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {ideas.map((idea) => (
            <li key={idea.title} className="rounded-lg border bg-card p-6">
              <h3 className="text-xl font-semibold">{idea.title}</h3>
              <p className="mt-3 text-muted-foreground">{idea.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/todos">Open the todos</Link>
          </Button>
          <Button variant="outline" size="lg" onClick={() => setCount((count) => count + 1)}>
            Count is {count}
          </Button>
        </div>
      </section>
    </>
  );
}
