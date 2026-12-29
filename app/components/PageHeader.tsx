interface PageHeaderProps {
  /** URL pattern of the route, shown above the title. */
  path: string;
  title: string;
  children?: React.ReactNode;
}

export default function PageHeader({ path, title, children }: PageHeaderProps) {
  return (
    <div className="bg-linear-to-b from-hero to-background">
      <div className="mx-auto max-w-5xl px-6 pt-10 pb-8">
        <p className="font-mono text-sm text-link">{path}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </div>
  );
}
