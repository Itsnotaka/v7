export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="border-b border-v3-line pb-10">
      <h1 className="text-3xl/tight font-semibold text-v3-fg">{title}</h1>
      {description ? (
        <p className="mt-4 max-w-xl text-xl/[1.6] text-pretty text-v3-ink">{description}</p>
      ) : null}
    </header>
  );
}
