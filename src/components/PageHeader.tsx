export default function PageHeader({
  emoji,
  title,
  subtitle,
}: {
  emoji?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="px-5 pb-1 pt-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">
        {emoji && <span className="mr-1.5">{emoji}</span>}
        {title}
      </h1>
      {subtitle && <p className="mt-0.5 text-[14px] text-ink-soft">{subtitle}</p>}
    </header>
  );
}
